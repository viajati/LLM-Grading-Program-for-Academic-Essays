"""
controller.py
Coordinates upload and analysis of an essay (PDF or text).
"""

from pathlib import Path
from upload_helper import upload_and_register_essay

def run_pipeline(entry_name: str, essay_path: str):
    """
    Runs the entire essay analysis pipeline.
    For now:
      1. Detect and validate the uploaded file.
      2. Upload to Gemini and register in manifest.
      3. (Future) Add structure, grammar, and style checks.
    """

    file_path = Path(essay_path)
    if not file_path.exists():
        raise FileNotFoundError(f"❌ Essay file not found: {file_path.resolve()}")
    if file_path.stat().st_size == 0:
        raise ValueError(f"❌ Essay file is empty: {file_path.resolve()}")

    # Detect MIME type based on extension
    if file_path.suffix.lower() == ".pdf":
        mime_type = "application/pdf"
    elif file_path.suffix.lower() in [".docx", ".doc"]:
        mime_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    else:
        mime_type = "text/plain"

    print(f"📄 Detected essay: {file_path.name} ({mime_type})")
    print("🚀 Uploading to Gemini...")

    manifest = upload_and_register_essay(entry_name, str(file_path), mime_type)

    # === Future placeholders ===
    # structure_feedback = analyze_structure(file_uri)
    # grammar_feedback = analyze_grammar(file_uri)
    # style_feedback = analyze_style(file_uri)

    print("\n✅ Upload complete. Manifest entry created.")
    return manifest
