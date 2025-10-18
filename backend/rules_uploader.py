"""
rules_uploader.py
✅ Automatically uploads Whitesides / IEEE / Strunk & White rule files.
Reuses existing URIs if still active, reuploads if expired or missing.
Client is passed from main.py (no internal API setup).
"""

import json
from pathlib import Path


# =========================
# MANIFEST HELPERS
# =========================
RULES_MANIFEST_PATH = Path("manifest/rules_manifest.json")
RULES_MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)


def load_rules_manifest() -> dict:
    """Load existing rules manifest from disk, or start a new one."""
    if not RULES_MANIFEST_PATH.exists() or RULES_MANIFEST_PATH.stat().st_size == 0:
        print(f"[INFO] No rules manifest found. Starting fresh.")
        return {}
    try:
        return json.loads(RULES_MANIFEST_PATH.read_text(encoding="utf-8"))
    except Exception as e:
        backup = f"{RULES_MANIFEST_PATH}.corrupt"
        RULES_MANIFEST_PATH.rename(backup)
        print(f"[WARN] Corrupt rules manifest ({e}). Backed up to {backup}. Starting fresh.")
        return {}


def save_rules_manifest(data: dict):
    """Save rules manifest to disk."""
    RULES_MANIFEST_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[INFO] Rules manifest saved ({len(data)} entries) → {RULES_MANIFEST_PATH}")


# =========================
# FILE STATUS CHECKER
# =========================
def check_file_valid(client, file_uri: str) -> bool:
    """
    Check if a given file still exists and is active in Gemini.
    Returns True if valid, False if expired or missing.
    """
    try:
        file_info = client.files.get(name=file_uri)
        if getattr(file_info, "state", None) == "ACTIVE":
            print(f"[INFO] File {file_uri} is still active.")
            return True
        else:
            print(f"[WARN] File {file_uri} is not active (state={file_info.state}).")
            return False
    except Exception:
        print(f"[WARN] File {file_uri} not found or expired.")
        return False


# =========================
# MAIN RULE UPLOADER
# =========================
def ensure_rule_uploaded(client, category: str, filename: str, filepath: str):
    """
    Ensures a rule file is uploaded and valid.
    - If existing file in manifest is still active → reuse URI
    - Otherwise, reupload and update manifest
    Returns: URI of the valid file in Gemini
    """
    manifest = load_rules_manifest()
    filepath = Path(filepath)
    if not filepath.exists():
        raise FileNotFoundError(f"❌ Rule file not found: {filepath}")

    # 1️⃣ Check if we already have an entry for this rule
    if category in manifest and filename in manifest[category]:
        uri = manifest[category][filename].get("uri")
        if uri and check_file_valid(client, uri):
            print(f"✅ Reusing existing URI for {filename} → {uri}")
            return uri
        else:
            print(f"[INFO] Existing file expired or invalid. Reuploading...")

    # 2️⃣ Upload new file if missing or expired
    print(f"[INFO] Uploading rule file: {filepath.name}")
    uploaded = client.files.upload(file=str(filepath))
    uri = uploaded.name
    print(f"✅ Upload successful → {uri}")

    # 3️⃣ Update manifest
    if category not in manifest:
        manifest[category] = {}
    manifest[category][filename] = {
        "file": str(filepath),
        "uri": uri,
        "mime": getattr(uploaded, "mime_type", None),
        "state": getattr(uploaded, "state", None)
    }
    save_rules_manifest(manifest)

    print(f"✅ Rule '{filename}' registered under category '{category}' → {uri}")
    return uri
