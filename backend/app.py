from fastapi import FastAPI, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import Optional, Dict
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pathlib import Path
import os, json, uuid, shutil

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


# === Trial endpoint to recompute score from current files and provided policy ===
class RecalculateTrialRequest(BaseModel):
    policy: Dict[str, float]
    counts: Optional[Dict[str, int]] = None  # optional client-provided remaining counts


@app.post("/api/score/recalculate-trial")
async def recalculate_trial(request: RecalculateTrialRequest):
    missing = [k for k in REQUIRED_KEYS if k not in request.policy]
    if missing:
        raise HTTPException(status_code=400, detail={
            "message": "Missing required policy fields.",
            "missing": missing
        })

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

    # If client provided counts, compute using same decay and caps, without re-reading files
    if request.counts is not None:
        # Normalize keys that may come from frontend
        n_grammar = int(request.counts.get("grammar", 0))
        n_sw = int(request.counts.get("S&W", request.counts.get("sw", 0)))
        n_ieee = int(request.counts.get("IEEE", request.counts.get("ieee", 0)))
        n_struct_crit = int(request.counts.get("structure_❌", request.counts.get("structureCritical", 0)))
        n_struct_warn = int(request.counts.get("structure_⚠️", request.counts.get("structureWarning", 0)))

        def soft_decay_penalty(n: int, w: float, cap: float, decay: float = 0.9) -> float:
            if n <= 0:
                return 0.0
            raw = w * (1 - decay ** n) / (1 - decay)
            return min(raw, cap)

        grammar_penalty = soft_decay_penalty(n_grammar, policy["grammar_deduction"], policy["max_deductions"]["grammar"]) 
        sw_penalty = soft_decay_penalty(n_sw, policy["style_deduction"]["S&W"], policy["max_deductions"]["S&W"]) 
        ieee_penalty = soft_decay_penalty(n_ieee, policy["style_deduction"]["IEEE"], policy["max_deductions"]["IEEE"]) 
        structure_crit_pen = soft_decay_penalty(n_struct_crit, policy["structure_deduction"]["❌"], policy["max_deductions"]["structure"]) 
        structure_warn_pen = soft_decay_penalty(n_struct_warn, policy["structure_deduction"]["⚠️"], policy["max_deductions"]["structure"]) 
        structure_penalty = min(structure_crit_pen + structure_warn_pen, policy["max_deductions"]["structure"]) 

        total_deduction = grammar_penalty + sw_penalty + ieee_penalty + structure_penalty
        final_score = max(0, policy["base_score"] - total_deduction)

        scoring_summary = {
            "final_score": round(final_score, 1),
            "deductions": {
                "grammar": round(grammar_penalty, 1),
                "S&W": round(sw_penalty, 1),
                "IEEE": round(ieee_penalty, 1),
                "structure": round(structure_penalty, 1),
            },
            "total_deductions": round(total_deduction, 1),
            "raw_counts": {
                "grammar": n_grammar,
                "S&W": n_sw,
                "IEEE": n_ieee,
                "structure_❌": n_struct_crit,
                "structure_⚠️": n_struct_warn,
            },
            "policy_used": policy,
        }

        return {"scoringSummary": scoring_summary}

    # Otherwise, compute from files for current data on server
    try:
        scoring_summary = calculate_score(policy)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoring calculation failed: {str(e)}")

    return {"scoringSummary": scoring_summary}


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
