from fastapi import FastAPI, HTTPException, UploadFile, File, Request
from pydantic import BaseModel
from typing import Optional, Dict
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pathlib import Path
import os, json, uuid, shutil
from datetime import datetime

from scoring_engine import calculate_score  # ✅ Your scoring engine module

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === PDF storage (does not affect grading flow) ===
BASE_DIR = Path(__file__).resolve().parent          # /backend
ROOT_DIR = BASE_DIR.parent                          # /LLM
PDF_UPLOAD_DIR = ROOT_DIR / "pdf"                   # /LLM/pdf
PDF_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


class EssayRequest(BaseModel):
    text: str
    policy: Optional[Dict[str, float]] = None  # frontend must send all keys


REQUIRED_KEYS = ["grammar", "sw", "ieee", "structureCritical", "structureWarning"]

REMOVED_LOG_PATH = Path("output/removed_feedback.json")



def coerce_nonneg_float(val) -> float:
    """Accept int/float/str representations; raise ValueError for invalid or negative."""
    if isinstance(val, (int, float)):
        f = float(val)
    elif isinstance(val, str):
        s = val.strip()
        try:
            f = float(s)
        except Exception:
            raise ValueError("not a number")
    else:
        raise ValueError("unsupported type")
    if f < 0:
        raise ValueError("negative number")
    return f


@app.post("/api/analyze")
async def analyze_essay(request: EssayRequest):
    # 1) Validate presence
    if request.policy is None:
        raise HTTPException(status_code=400, detail={
            "message": "Policy is required.",
            "missing": REQUIRED_KEYS
        })

    missing = [k for k in REQUIRED_KEYS if k not in request.policy]
    if missing:
        raise HTTPException(status_code=400, detail={
            "message": "Missing required policy fields.",
            "missing": missing
        })

    # 2) Validate numeric, non-negative
    errors = {}
    cleaned_policy: Dict[str, float] = {}
    for k in REQUIRED_KEYS:
        try:
            cleaned_policy[k] = coerce_nonneg_float(request.policy[k])
        except ValueError as e:
            errors[k] = f"Invalid value: {request.policy[k]!r} ({e})"

    if errors:
        raise HTTPException(status_code=400, detail={
            "message": "Invalid policy values.",
            "errors": errors
        })

    # 3) Build full scoring policy
    policy = {
        "base_score": 100,
        "grammar_deduction": cleaned_policy["grammar"],
        "style_deduction": {
            "S&W": cleaned_policy["sw"],
            "IEEE": cleaned_policy["ieee"]
        },
        "structure_deduction": {
            "❌": cleaned_policy["structureCritical"],
            "⚠️": cleaned_policy["structureWarning"]
        },
        "adjustments": {
            "readability": 0,
            "organization": 0,
            "coherence": 0
        },
        "max_deductions": {
            "grammar": 15,
            "S&W": 20,
            "IEEE": 10,
            "structure": 20
        }
    }

    print("✅ Custom policy used for scoring:\n", json.dumps(policy, indent=2))

    try:
        scoring_summary = calculate_score(policy)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoring calculation failed: {str(e)}")

    # === Load local files ===
    essay_path = os.path.join("..", "essay", "student_essay.txt")
    grammar_and_stylistic_path = os.path.join("..", "output", "combined", "combined_feedback.json")
    section_path = os.path.join("..", "output", "paper_structure", "result", "structure_whitesides.json")
    overall_summary_path = os.path.join("..", "summary", "overall_summary.txt")

    try:
        with open(essay_path, "r", encoding="utf-8") as f:
            essay_text = f.read()
    except FileNotFoundError:
        essay_text = ""

    try:
        with open(grammar_and_stylistic_path, "r", encoding="utf-8") as f:
            grammar_and_stylistic_issues = json.load(f)
    except FileNotFoundError:
        grammar_and_stylistic_issues = []

    try:
        with open(section_path, "r", encoding="utf-8") as f:
            section_feedback = json.load(f)
    except FileNotFoundError:
        section_feedback = []

    try:
        with open(overall_summary_path, "r", encoding="utf-8") as f:
            overall_summary = f.read().strip()
    except FileNotFoundError:
        overall_summary = "No overall summary available."

    return {
        "content": essay_text,
        "grammarIssues": grammar_and_stylistic_issues,
        "sectionFeedback": section_feedback,
        "scoringSummary": scoring_summary,
        "overallSummary": overall_summary,   # ✅ Added
        "policyUsed": policy
    }


@app.get("/api/markdown/{filename}")
def get_markdown_file(filename: str):
    base_path = os.path.dirname(__file__)
    parent_dir = os.path.abspath(os.path.join(base_path, ".."))
    file_path = os.path.join(parent_dir, f"{filename}.md")

    if os.path.exists(file_path):
        return FileResponse(path=file_path, media_type='text/markdown')
    return {"error": f"Markdown file '{filename}.md' not found."}


@app.post("/api/upload/pdf", status_code=201)
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only .pdf files are allowed.")
    if file.content_type not in ("application/pdf", "application/x-pdf", "application/octet-stream"):
        raise HTTPException(status_code=415, detail="Unsupported media type; expected a PDF upload.")

    stored_name = f"{uuid.uuid4().hex}.pdf"
    dest_path = PDF_UPLOAD_DIR / stored_name

    try:
        with dest_path.open("wb") as out:
            shutil.copyfileobj(file.file, out)
    finally:
        await file.close()

    return {
        "message": "PDF stored successfully.",
        "id": stored_name,
        "relative_path": f"uploads/pdfs/{stored_name}",
        "size_bytes": dest_path.stat().st_size
    }

@app.post("/api/record_removed_feedback")
async def record_removed_feedback(request: Request):
    data = await request.json()

    # Load & append removed feedback
    REMOVED_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    if REMOVED_LOG_PATH.exists():
        try:
            existing = json.loads(REMOVED_LOG_PATH.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            existing = []
    else:
        existing = []

    entry = {
        "essay_id": data.get("essay_id"),
        "issue_id": data.get("issue_id"),
        "type": data.get("type"),
        "line_text": data.get("line_text"),
        "mistake_text": data.get("mistake_text"),
        "index": data.get("index"),
        "timestamp": data.get("timestamp", datetime.utcnow().isoformat())
    }
    existing.append(entry)
    REMOVED_LOG_PATH.write_text(json.dumps(existing, indent=2, ensure_ascii=False), encoding="utf-8")

    # ✅ Normalize policy before scoring
    def normalize_policy(policy):
        if not policy:
            raise ValueError("Policy missing in request.")
        return {
            "base_score": 100,
            "grammar_deduction": policy.get("grammar", 1.2),
            "style_deduction": {
                "S&W": policy.get("sw", 1.2),
                "IEEE": policy.get("ieee", 2.0)
            },
            "structure_deduction": {
                "❌": policy.get("structureCritical", 3.0),
                "⚠️": policy.get("structureWarning", 1.5)
            },
            "max_deductions": {
                "grammar": 15,
                "S&W": 20,
                "IEEE": 10,
                "structure": 20
            }
        }

    try:
        normalized_policy = normalize_policy(data.get("policy"))
        scoring_summary = calculate_score(normalized_policy)
        return {
            "status": "success",
            "message": "Removed feedback recorded and score recalculated.",
            "scoring_summary": scoring_summary
        }
    except Exception as e:
        print(f"❌ Error recalculating score: {e}")
        return {"status": "error", "message": str(e)}

@app.get("/api/get_removed_feedback")
async def get_removed_feedback():
    if REMOVED_LOG_PATH.exists():
        try:
            data = json.loads(REMOVED_LOG_PATH.read_text(encoding="utf-8"))
            return data
        except json.JSONDecodeError:
            return []
    return []

@app.post("/api/save_history")
async def save_history(payload: dict):
    history_path = Path("output/history.json")
    try:
        existing = []
        if history_path.exists():
            existing = json.loads(history_path.read_text(encoding="utf-8"))
        existing.insert(0, payload)
        history_path.write_text(json.dumps(existing, indent=2, ensure_ascii=False), encoding="utf-8")
        return {"status": "success", "message": "History saved successfully"}
    except Exception as e:
        print(f"❌ Failed to save history: {e}")
        return {"status": "error", "message": str(e)}