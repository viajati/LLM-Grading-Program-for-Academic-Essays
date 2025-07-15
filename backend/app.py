from fastapi import FastAPI, Request
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import os
import json

app = FastAPI()

# Allow frontend to access backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; replace with your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic model for request body
class EssayRequest(BaseModel):
    text: str

# ✅ API to analyze essay
@app.post("/api/analyze")
async def analyze_essay(request: EssayRequest):
    essay_path = os.path.join("..", "essay", "student_essay.txt")
    grammar_and_stylistic_path = os.path.join("grammar_and_stylistic_issues.json")
    section_path = "section_feedback.json"

    # Load essay content
    if not os.path.exists(essay_path):
        return {"error": "Essay file not found"}

    with open(essay_path, "r", encoding="utf-8") as f:
        essay_text = f.read()

    # Load grammar/style issues
    try:
        with open(grammar_and_stylistic_path, "r", encoding="utf-8") as f:
            grammar_and_stylistic_issues = json.load(f)
    except FileNotFoundError:
        grammar_and_stylistic_issues = []

    # Load section feedback
    try:
        with open(section_path, "r", encoding="utf-8") as f:
            section_feedback = json.load(f)
    except FileNotFoundError:
        section_feedback = []

    # Return everything to frontend
    return {
        "content": essay_text,
        "grammarIssues": grammar_and_stylistic_issues,
        "sectionFeedback": section_feedback,
        "overallScore": 82  # You can change this to a calculated score later
    }

# ✅ Optional: Check if essay file is available
@app.get("/api/check-file")
def check_file():
    filepath = os.path.join("essay", "student_essay.txt")
    if os.path.exists(filepath):
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        return {
            "status": "✅ File Found",
            "length": len(content),
            "preview": content[:200]
        }
    else:
        return {
            "status": "❌ File Not Found",
            "path": filepath
        }
