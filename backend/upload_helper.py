"""
upload_helper.py
✅ Compatible with the latest `google-genai` SDK.
Handles file upload to Gemini and manifest updates.
"""

import os
import json
from pathlib import Path
import google.genai as genai


# =========================
# CONFIGURATION
# =========================
API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyBcwgBn7KZvgvYwz0daCPrzhb_G1EtUE44")
if not API_KEY or API_KEY == "YOUR_API_KEY_HERE":
    raise RuntimeError("❌ Missing GEMINI_API_KEY. Please set it as an environment variable or paste it directly here.")

client = genai.Client(api_key=API_KEY)
MANIFEST_PATH = Path("manifest/essay_manifest.json")


# =========================
# FILE UPLOAD
# =========================
def upload_file_to_gemini(file_path: str):
    """
    Uploads a file to Gemini File Storage using `client.files.upload`.
    Automatically detects MIME type.
    Returns the uploaded file object.
    """
    essay_file = Path(file_path)
    if not essay_file.exists():
        raise FileNotFoundError(f"❌ File not found: {file_path}")

    print(f"[INFO] Uploading file to Gemini: {essay_file.name}")
    try:
        uploaded_file = client.files.upload(file=str(essay_file))
        print(f"✅ Upload successful → {uploaded_file.name}")
        return uploaded_file
    except Exception as e:
        raise RuntimeError(f"❌ Upload failed: {e}")


# =========================
# MANIFEST MANAGEMENT
# =========================
def load_manifest() -> dict:
    """Load existing manifest or start a new one."""
    if not MANIFEST_PATH.exists() or MANIFEST_PATH.stat().st_size == 0:
        print(f"[INFO] No manifest found at {MANIFEST_PATH}. Starting a new one.")
        return {}
    try:
        return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    except Exception as e:
        backup = f"{MANIFEST_PATH}.corrupt"
        MANIFEST_PATH.rename(backup)
        print(f"[WARN] Corrupt manifest ({e}). Backed up to {backup}. Starting new.")
        return {}


def save_manifest(data: dict):
    """Safely write manifest to disk."""
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False))
    print(f"[INFO] Manifest saved ({len(data)} entries) → {MANIFEST_PATH}")


# =========================
# MAIN UPLOAD FUNCTION
# =========================
def upload_and_register_essay(entry_name: str, essay_path: str) -> dict:
    """
    Uploads an essay to Gemini and records its metadata in the manifest.
    Returns the updated manifest dictionary.
    """
    uploaded = upload_file_to_gemini(essay_path)

    manifest = load_manifest()
    manifest[entry_name] = {
        "uri": uploaded.name,  # Gemini file ID, e.g. "files/abc123xyz"
        "display_name": getattr(uploaded, "display_name", Path(essay_path).name),
        "mime": getattr(uploaded, "mime_type", None),
        "size_bytes": getattr(uploaded, "size_bytes", None),
        "state": getattr(uploaded, "state", None),
    }

    save_manifest(manifest)
    print(f"✅ Essay '{entry_name}' registered successfully in manifest.")
    return manifest
