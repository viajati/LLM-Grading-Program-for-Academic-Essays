from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
import json

from scoring_engine import calculate_score  # ✅ Your scoring engine module

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class EssayRequest(BaseModel):
    text: str
    policy: Optional[Dict[str, float]] = None  # frontend must send all keys

REQUIRED_KEYS = ["grammar", "sw", "ieee", "structureCritical", "structureWarning"]

def coerce_nonneg_float(val) -> float:
    """
    Accept int/float/str representations; raise ValueError for invalid or negative.
    """
    if isinstance(val, (int, float)):
        f = float(val)
    elif isinstance(val, str):
        # trim spaces; allow standard float representations like "1.2", "0", "3"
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

    # 3) Build full scoring policy (no silent defaults)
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
        # you can leave these adjustable if needed later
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

    # Load local files (same as before)
    essay_path = os.path.join("..", "essay", "student_essay.txt")
    grammar_and_stylistic_path = os.path.join("sentence_feedback.json")
    section_path = "section_feedback.json"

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

    return {
        "content": essay_text,
        "grammarIssues": grammar_and_stylistic_issues,
        "sectionFeedback": section_feedback,
        "scoringSummary": scoring_summary,
        "policyUsed": policy
    }

@app.get("/api/markdown/{filename}")
def get_markdown_file(filename: str):
    base_path = os.path.dirname(__file__)  # /backend
    parent_dir = os.path.abspath(os.path.join(base_path, ".."))  # go to root
    file_path = os.path.join(parent_dir, f"{filename}.md")

    if os.path.exists(file_path):
        return FileResponse(path=file_path, media_type='text/markdown')
    return {"error": f"Markdown file '{filename}.md' not found."}
