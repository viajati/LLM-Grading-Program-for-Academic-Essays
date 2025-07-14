from fastapi import FastAPI, Request
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import os
import json

app = FastAPI()

# Allow frontend to access backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development. You can specify your frontend URL here
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic model for POST request body
class EssayRequest(BaseModel):
    text: str

# ✅ Mock /api/analyze endpoint
@app.post("/api/analyze")
async def analyze_essay(request: EssayRequest):
    # Load actual essay content (just to confirm the file works)
    essay_path = os.path.join("..", "essay", "student_essay.txt")
    if not os.path.exists(essay_path):
        return {"error": "Essay file not found"}

    with open(essay_path, "r", encoding="utf-8") as f:
        essay_text = f.read()

    # Mock grammar/style issues
    grammar_issues = [
        {
            "id": "1",
            "text": "In recent years, digital tools and platforms have revolutionized",
            "feedback": "Use a clearer timeframe like 'Over the past decade'.",
            "type": "style",
            "startIndex": 56,
            "endIndex": 119,
            "removed": False
        },
        {
            "id": "2",
            "text": "Students can now access vast amounts of information instantly",
            "feedback": "Add a comma after 'now' for better flow.",
            "type": "grammar",
            "startIndex": 180,
            "endIndex": 240,
            "removed": False
        }
    ]

    # Load section feedback
    try:
        with open(os.path.join("section_feedback.json"), "r", encoding="utf-8") as f:
            section_feedback = json.load(f)
    except FileNotFoundError:
        section_feedback = []

    return {
        "content": essay_text,
        "grammarIssues": grammar_issues,
        "sectionFeedback": section_feedback,
        "overallScore": 82
    }

# ✅ Check if essay file is accessible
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
