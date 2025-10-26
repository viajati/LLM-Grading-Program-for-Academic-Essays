from fastapi import FastAPI, HTTPException, UploadFile, File, Request
from pydantic import BaseModel
from typing import Optional, Dict
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pathlib import Path
import os, json, uuid, shutil
from datetime import datetime

# ✅ Internal imports
from scoring_engine import calculate_score                     # Scoring logic
from history_manager import process_history_action, filter_removed_from_issues      # History & filtering logic
from removal_manager import permanently_remove_suggestion  # Removal logic

# ===============================================================
# 🌐 App Initialization & Middleware
# ===============================================================
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Paths
BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent
PDF_UPLOAD_DIR = ROOT_DIR / "pdf"
PDF_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# ===============================================================
# 📘 Request Models & Config
# ===============================================================
class EssayRequest(BaseModel):
    text: str
    policy: Optional[Dict[str, float]] = None  # Frontend must send all keys

REQUIRED_KEYS = ["grammar", "sw", "ieee", "structureCritical", "structureWarning"]
REMOVED_LOG_PATH = Path("output/removed_feedback.json")


# ===============================================================
# ⚙️ Utility Functions
# ===============================================================
def coerce_nonneg_float(val) -> float:
    """Validate and coerce numeric values (non-negative)."""
    if isinstance(val, (int, float)):
        f = float(val)
    elif isinstance(val, str):
        try:
            f = float(val.strip())
        except Exception:
            raise ValueError("not a number")
    else:
        raise ValueError("unsupported type")
    if f < 0:
        raise ValueError("negative number")
    return f


# ===============================================================
# 🧮 Analyze Essay Endpoint
# ===============================================================
@app.post("/api/analyze")
async def analyze_essay(request: EssayRequest):
    """Main endpoint: validate policy, compute score, and return all analysis outputs."""
    # 1️⃣ Validate presence
    if request.policy is None:
        raise HTTPException(status_code=400, detail={
            "message": "Policy is required.",
            "missing": REQUIRED_KEYS
        })

    # 2️⃣ Check for missing fields
    missing = [k for k in REQUIRED_KEYS if k not in request.policy]
    if missing:
        raise HTTPException(status_code=400, detail={
            "message": "Missing required policy fields.",
            "missing": missing
        })

    # 3️⃣ Validate numeric, non-negative
    cleaned_policy: Dict[str, float] = {}
    for k in REQUIRED_KEYS:
        cleaned_policy[k] = coerce_nonneg_float(request.policy[k])

    # 4️⃣ Build final scoring policy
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

    # 5️⃣ Run scoring engine
    try:
        scoring_summary = calculate_score(policy)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scoring calculation failed: {str(e)}")

    # 6️⃣ Load local feedback files
    essay_path = Path("../essay/student_essay.txt")
    grammar_path = Path("../output/combined/combined_feedback.json")
    section_path = Path("../output/paper_structure/result/structure_whitesides.json")
    overall_path = Path("../summary/overall_summary.txt")

    essay_text = essay_path.read_text(encoding="utf-8") if essay_path.exists() else ""
    grammar_issues = json.loads(grammar_path.read_text(encoding="utf-8")) if grammar_path.exists() else []
    section_feedback = json.loads(section_path.read_text(encoding="utf-8")) if section_path.exists() else []
    overall_summary = overall_path.read_text(encoding="utf-8").strip() if overall_path.exists() else "No overall summary available."

    return {
        "content": essay_text,
        "grammarIssues": grammar_issues,
        "sectionFeedback": section_feedback,
        "scoringSummary": scoring_summary,
        "overallSummary": overall_summary,
        "policyUsed": policy
    }


# ===============================================================
# 📄 Upload & Markdown Routes
# ===============================================================
@app.get("/api/markdown/{filename}")
def get_markdown_file(filename: str):
    """Serve markdown file from parent directory."""
    base_path = os.path.dirname(__file__)
    parent_dir = os.path.abspath(os.path.join(base_path, ".."))
    file_path = os.path.join(parent_dir, f"{filename}.md")
    if os.path.exists(file_path):
        return FileResponse(path=file_path, media_type='text/markdown')
    return {"error": f"Markdown file '{filename}.md' not found."}


@app.post("/api/upload/pdf", status_code=201)
async def upload_pdf(file: UploadFile = File(...)):
    """Upload and store PDF files."""
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only .pdf files are allowed.")

    stored_name = f"{uuid.uuid4().hex}.pdf"
    dest_path = PDF_UPLOAD_DIR / stored_name
    with dest_path.open("wb") as out:
        shutil.copyfileobj(file.file, out)
    await file.close()

    return {
        "message": "PDF stored successfully.",
        "id": stored_name,
        "relative_path": f"uploads/pdfs/{stored_name}",
        "size_bytes": dest_path.stat().st_size
    }


# ===============================================================
# 🗑️ Record Removed Feedback
# ===============================================================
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


# ===============================================================
# 🧾 HISTORY MANAGEMENT ROUTES
# ===============================================================

@app.post("/api/save_history")
async def save_history(request: Request):
    """
    Save filtered essay results into history.json.
    Backend handles all filtering using history_manager logic.
    """
    try:
        data = await request.json()
        essay_id = data.get("essay_id", "untitled")
        user = data.get("user", "guest")
        policy = data.get("policy", {})
        overall_score = data.get("score", 100)
        overall_summary = data.get("overallSummary", "")

        # 1️⃣ Load original feedback from disk
        grammar_path = Path("../output/combined/combined_feedback.json")
        section_path = Path("../output/paper_structure/result/structure_whitesides.json")

        grammar_issues = json.loads(grammar_path.read_text(encoding="utf-8")) if grammar_path.exists() else []
        section_feedback = json.loads(section_path.read_text(encoding="utf-8")) if section_path.exists() else []

        print(f"📂 Loaded {len(grammar_issues)} grammar issues and {len(section_feedback)} section feedbacks from source files.")

        # 2️⃣ Apply backend filtering logic (block removed feedback)
        filtered_grammar, filtered_section = filter_removed_from_issues(grammar_issues, section_feedback)

        # 3️⃣ Build history payload
        payload = {
            "user": user,
            "essay_id": essay_id,
            "score": overall_score,
            "overallSummary": overall_summary,
            "policy": policy,
            "grammarIssues": filtered_grammar,
            "sectionFeedback": filtered_section,
            "timestamp": datetime.utcnow().isoformat(),
        }

        # 4️⃣ Save to history.json using process_history_action
        result = process_history_action("save", payload)
        print(f"✅ Saved history entry for essay: {essay_id}")
        return result

    except Exception as e:
        print(f"❌ Error saving history: {e}")
        return {"status": "error", "message": str(e)}


@app.get("/api/debug_history")
async def debug_history():
    """Return the latest saved history entry."""
    return process_history_action("debug")


@app.post("/api/filter_removed_feedback")
async def filter_removed_feedback(payload: dict):
    """Return feedback after filtering out removed suggestions."""
    return process_history_action("filter", payload)


# ===============================================================
# 🗑️ Optional: Delete History Entry
# ===============================================================
@app.delete("/api/delete_history_entry")
async def delete_history_entry(request: Request):
    """Delete a specific history entry by index."""
    try:
        data = await request.json()
        index = data.get("index", 0)
        history_path = Path("output/history.json")
        if not history_path.exists():
            return {"status": "error", "message": "No history file found"}
        existing = json.loads(history_path.read_text(encoding="utf-8"))
        if index >= len(existing):
            return {"status": "error", "message": "Index out of range"}
        deleted = existing.pop(index)
        history_path.write_text(json.dumps(existing, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"🗑️ Deleted history entry for essay: {deleted.get('essay_id', 'Unknown')}")
        return {"status": "success", "message": "History entry deleted successfully"}
    except Exception as e:
        print(f"❌ Failed to delete history entry: {e}")
        return {"status": "error", "message": str(e)}
