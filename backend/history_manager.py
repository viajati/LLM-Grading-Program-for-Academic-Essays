# backend/helpers/history_manager.py
from pathlib import Path
import json
import re
from datetime import datetime

# ==============================
# 📁 File paths
# ==============================
REMOVED_LOG_PATH = Path("output/removed_feedback.json")
HISTORY_PATH = Path("output/history.json")


# ==============================
# 🔧 Utility Helpers
# ==============================
def normalize_text(text: str) -> str:
    """Normalize text for case-insensitive and punctuation-agnostic comparison."""
    return re.sub(r"[.,!?;:'\"()]", "", text.lower()).strip()


def load_json_file(path: Path, default=None):
    """Safely load JSON file with error handling.
    ✅ If file doesn't exist or is empty, return default (usually []) without warning.
    ✅ If JSON is invalid (corrupted), print warning and return default.
    """
    if not path.exists():
        return default or []

    try:
        raw = path.read_text(encoding="utf-8").strip()
        if not raw:  # ✅ empty file is fine
            # No feedback removed yet, return empty list silently
            return default or []
        return json.loads(raw)
    except json.JSONDecodeError:
        # Only warn for broken JSON, not empty
        print(f"⚠️ JSON decode failed for {path.name}, returning default.")
        return default or []


def save_json_file(path: Path, data):
    """Write JSON data safely to disk."""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")

def clear_removed_feedback():
    """Clear the removed_feedback.json file after successful save."""
    try:
        if REMOVED_LOG_PATH.exists():
            REMOVED_LOG_PATH.write_text("[]", encoding="utf-8")
            print("🧹 Cleared removed_feedback.json after saving history")
        else:
            REMOVED_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
            REMOVED_LOG_PATH.write_text("[]", encoding="utf-8")
            print("🧩 Created and cleared removed_feedback.json")
    except Exception as e:
        print(f"⚠️ Failed to clear removed_feedback.json: {e}")


# ==============================
# 🧹 Core Logic Functions
# ==============================
def load_removed_feedback():
    """Load removed feedback list from JSON file."""
    return load_json_file(REMOVED_LOG_PATH, default=[])


def filter_removed_from_issues(grammar_issues, section_feedback):
    """Filter out issues and section rules that match removed feedback entries."""
    removed_list = load_removed_feedback()
    print(f"🧹 Filtering {len(removed_list)} removed feedback entries...")

    def match_removed(entry_type, line_text, mistake_text=""):
        for r in removed_list:
            if r.get("type") == entry_type:
                if normalize_text(r.get("line_text", "")) in normalize_text(line_text):
                    if mistake_text:
                        if normalize_text(r.get("mistake_text", "")) in normalize_text(mistake_text):
                            return True
                    else:
                        return True
        return False

    # Filter grammar/stylistic issues
    filtered_grammar = []
    for issue in grammar_issues:
        if match_removed("grammar", issue.get("text", "")):
            continue
        for field in ["S&W", "IEEE"]:
            if isinstance(issue.get(field), list):
                issue[field] = [
                    s for s in issue[field]
                    if not match_removed(field, issue.get("text", ""), s)
                ]
        filtered_grammar.append(issue)

    # Filter structure feedback
    filtered_section = []
    for section in section_feedback:
        filtered_rules = [
            rule for rule in section.get("rules", [])
            if not match_removed("structure", section.get("title", ""), rule.get("explanation", ""))
        ]
        section["rules"] = filtered_rules
        filtered_section.append(section)

    return filtered_grammar, filtered_section


def save_history_entry(payload: dict):
    """Save a new entry to history.json after cleaning removed feedback."""
    history_data = load_json_file(HISTORY_PATH, default=[])

    # Clean data before saving
    grammar_issues = payload.get("grammarIssues", [])
    section_feedback = payload.get("sectionFeedback", [])
    filtered_grammar, filtered_section = filter_removed_from_issues(grammar_issues, section_feedback)

    payload["grammarIssues"] = filtered_grammar
    payload["sectionFeedback"] = filtered_section
    payload["timestamp"] = payload.get("timestamp", datetime.utcnow().isoformat())

    total = len(grammar_issues)
    removed = total - len(filtered_grammar)
    print(f"💾 Saving to history: {len(filtered_grammar)}/{total} grammar issues retained ({removed} removed).")

    history_data.insert(0, payload)
    save_json_file(HISTORY_PATH, history_data)
    print("✅ History saved successfully.")

    
    # ✅ Now clear the removed feedback log
    clear_removed_feedback()

    return {"status": "success", "message": "History saved successfully"}


def debug_latest_history():
    """Return the most recent saved entry."""
    history_data = load_json_file(HISTORY_PATH, default=[])
    if not history_data:
        return {"message": "No history found", "data": []}
    latest = history_data[0]
    print(f"📜 Latest entry: {latest.get('essay_id', 'unknown')} ({len(latest.get('grammarIssues', []))} issues)")
    return latest


# ==============================
# 🚀 Main Unified Function
# ==============================
def process_history_action(action: str, payload: dict = None):
    """
    Central handler for all history-related operations.
    Available actions:
      - 'get_removed': return list of removed feedback
      - 'filter': return filtered grammar + section (non-removed only)
      - 'save': clean + save to history.json
      - 'debug': return latest entry from history
    """
    try:
        if action == "get_removed":
            return load_removed_feedback()

        elif action == "filter":
            if not payload:
                raise ValueError("Payload required for 'filter' action.")
            grammar = payload.get("grammarIssues", [])
            section = payload.get("sectionFeedback", [])
            filtered_grammar, filtered_section = filter_removed_from_issues(grammar, section)
            return {
                "status": "success",
                "filteredGrammar": filtered_grammar,
                "filteredSection": filtered_section
            }

        elif action == "save":
            if not payload:
                raise ValueError("Payload required for 'save' action.")
            return save_history_entry(payload)

        elif action == "debug":
            return debug_latest_history()

        else:
            raise ValueError(f"Unknown action '{action}'")

    except Exception as e:
        print(f"❌ Error in process_history_action({action}): {e}")
        return {"status": "error", "message": str(e)}
