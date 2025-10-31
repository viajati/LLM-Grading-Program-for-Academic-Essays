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

        # Normalize section feedback (dict → list)
        if isinstance(section_feedback, dict):
            section_feedback = [
                {"title": title, "rules": data.get("rules", [])}
                for title, data in section_feedback.items()
            ]

        # 2️⃣ Build payload (raw data, no filtering here)
        payload = {
            "user": user,
            "essay_id": essay_id,
            "score": overall_score,
            "overallSummary": overall_summary,
            "policy": policy,
            "grammarIssues": grammar_issues,
            "sectionFeedback": section_feedback,
            "timestamp": datetime.utcnow().isoformat(),
        }

        # 3️⃣ Delegate filtering + saving to history_manager
        result = process_history_action("save", payload)
        print(f"✅ Saved history entry for essay: {essay_id}")
        return result

    except Exception as e:
        print(f"❌ Error saving history: {e}")
        return {"status": "error", "message": str(e)}




@app.get("/api/get_history")
async def get_history():
    """Return the full list of saved history entries."""
    history_path = Path("output/history.json")
    if not history_path.exists():
        return {"status": "empty", "data": []}

    try:
        with open(history_path, "r", encoding="utf-8") as f:
            history_data = json.load(f)
        return {"status": "success", "data": history_data}
    except Exception as e:
        print(f"❌ Error reading history file: {e}")
        return {"status": "error", "message": str(e)}


@app.get("/api/get_history_list")
async def get_history_list():
    """List all saved history files (with metadata)."""
    history_dir = Path("output/history")
    if not history_dir.exists():
        return {"status": "empty", "data": []}

    entries = []
    for file in sorted(history_dir.glob("*.json"), reverse=True):
        try:
            data = json.loads(file.read_text(encoding="utf-8"))
            entries.append({
                "essay_id": data.get("essay_id", "Untitled Essay"),
                "timestamp": data.get("timestamp", ""),
                "file_name": file.name
            })
        except Exception as e:
            print(f"⚠️ Failed to read {file.name}: {e}")
            continue

    return {"status": "success", "data": entries}

@app.get("/api/get_history_entry/{filename}")
async def get_history_entry(filename: str):
    """Return a single saved feedback file for detailed view."""
    file_path = Path("output/history") / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="History file not found")

    try:
        data = json.loads(file_path.read_text(encoding="utf-8"))
        return {"status": "success", "data": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading file: {e}")

# ===============================================================
# 🗑️ Delete History Entry (with strong debugging + file removal)
# ===============================================================
from fastapi import Request
import re

def _dbg(msg: str):
    print(f"[DELETE_HISTORY] {msg}")

@app.delete("/api/delete_history_entry")
async def delete_history_entry(request: Request):
    """
    Deletes a history entry by index from output/history.json AND
    removes its corresponding per-entry files from output/history/ and summary/.
    """

    try:
        data = await request.json()
        index = data.get("index")
        print("\n==================== 🗑️ DELETE HISTORY DEBUG ====================")
        print(f"Incoming delete request for index: {index}")

        # 1️⃣ Ensure index is valid
        if index is None:
            print("❌ Missing index parameter")
            return {"status": "error", "message": "Missing index parameter"}

        # 2️⃣ Resolve key paths
        OUTPUT_DIR = BASE_DIR / "output"
        HISTORY_JSON = OUTPUT_DIR / "history.json"
        HISTORY_DIR = OUTPUT_DIR / "history"
        SUMMARY_DIR = BASE_DIR.parent / "summary"

        print(f"📁 BASE_DIR: {BASE_DIR}")
        print(f"📁 HISTORY_JSON: {HISTORY_JSON}")
        print(f"📁 HISTORY_DIR: {HISTORY_DIR}")
        print(f"📁 SUMMARY_DIR: {SUMMARY_DIR}")

        # 3️⃣ Load history.json
        if not HISTORY_JSON.exists():
            print("❌ No history.json found.")
            return {"status": "error", "message": "No history file found"}

        try:
            with open(HISTORY_JSON, "r", encoding="utf-8") as f:
                history_data = json.load(f)
        except Exception as e:
            print(f"❌ Error reading history.json: {e}")
            return {"status": "error", "message": "Failed to read history.json"}

        print(f"📊 Found {len(history_data)} entries in history.json")

        # 4️⃣ Pop target entry
        if not isinstance(index, int) or index < 0 or index >= len(history_data):
            print(f"❌ Index {index} is out of range")
            return {"status": "error", "message": "Index out of range"}

        deleted_entry = history_data.pop(index)
        essay_id = deleted_entry.get("essay_id", "Unknown")
        timestamp = deleted_entry.get("timestamp", "").replace(":", "-")
        file_name = deleted_entry.get("file_name")
        summary_file = deleted_entry.get("summary_file")

        print(f"🧾 Deleting entry #{index}: essay_id={essay_id}")
        print(f"⏰ Timestamp: {timestamp}")
        print(f"📄 file_name: {file_name}")
        print(f"📝 summary_file: {summary_file}")

        # 5️⃣ Save updated history.json
        try:
            with open(HISTORY_JSON, "w", encoding="utf-8") as f:
                json.dump(history_data, f, indent=2, ensure_ascii=False)
            print(f"✅ Updated history.json (remaining {len(history_data)} entries)")
        except Exception as e:
            print(f"❌ Failed to write updated history.json: {e}")
            return {"status": "error", "message": "Failed to update history.json"}

        # 6️⃣ Delete per-entry JSON from /output/history
        deleted_files = []
        if HISTORY_DIR.exists():
            if file_name:
                file_path = HISTORY_DIR / file_name
                if file_path.exists():
                    file_path.unlink()
                    deleted_files.append(file_path.name)
                    print(f"🗑️ Deleted specific history file: {file_path}")
                else:
                    print(f"⚠️ File not found for deletion: {file_path}")
            else:
                print("⚠️ No 'file_name' in entry, scanning folder for pattern match.")
                for p in HISTORY_DIR.glob("*.json"):
                    if essay_id in p.name or timestamp in p.name:
                        p.unlink()
                        deleted_files.append(p.name)
                        print(f"🗑️ Deleted matching file: {p}")

        else:
            print("⚠️ HISTORY_DIR does not exist, skipping file deletion.")

        # 7️⃣ Delete Markdown from /summary
        if SUMMARY_DIR.exists():
            if summary_file:
                s_path = SUMMARY_DIR / summary_file
                if s_path.exists():
                    s_path.unlink()
                    deleted_files.append(s_path.name)
                    print(f"🗑️ Deleted summary file: {s_path}")
                else:
                    print(f"⚠️ Summary file not found: {s_path}")
            else:
                print("⚠️ No 'summary_file' in entry, scanning for pattern match.")
                for p in SUMMARY_DIR.glob("*.md"):
                    if essay_id in p.name or timestamp in p.name:
                        p.unlink()
                        deleted_files.append(p.name)
                        print(f"🗑️ Deleted matching summary: {p}")

        else:
            print("⚠️ SUMMARY_DIR not found, skipping markdown deletion.")

        print(f"✅ Deleted files: {deleted_files}")
        print("============================================================\n")

        return {
            "status": "success",
            "message": f"Entry '{essay_id}' deleted successfully.",
            "deleted_files": deleted_files,
        }

    except Exception as e:
        print(f"❌ UNHANDLED ERROR during deletion: {e}")
        print("============================================================\n")
        return {"status": "error", "message": str(e)}