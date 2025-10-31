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


# history_manager.py

def filter_removed_from_issues(grammar_issues, section_feedback):
    """Filter out issues and section rules that match removed feedback entries, with detailed debug logging."""
    removed_list = load_removed_feedback()
    print(f"🧹 Filtering {len(removed_list)} removed feedback entries...")

    # Normalize helper
    def normalize(text):
        text = re.sub(r"[.,!?;:'\"()\[\]]", "", text.lower())
        text = re.sub(r"\s+", " ", text).strip()
        return text

    def word_overlap(a, b):
        """Rough similarity score (0.0–1.0) between two strings."""
        set_a, set_b = set(a.split()), set(b.split())
        if not set_a or not set_b:
            return 0
        return len(set_a & set_b) / min(len(set_a), len(set_b))

    def match_removed(entry_type, line_text, mistake_text="", issue_id=None):
        """Return True if this issue or feedback matches an entry in removed_feedback.json."""
        for r in removed_list:
            if r.get("type") != entry_type:
                continue

            removed_line = normalize(r.get("line_text", ""))
            removed_mistake = normalize(r.get("mistake_text", ""))
            current_line = normalize(line_text or "")
            current_mistake = normalize(mistake_text or "")

            # Direct ID match
            if issue_id and r.get("issue_id") == issue_id:
                print(f"✅ Direct ID match ({entry_type}) → {issue_id}")
                return True

            # Compare both directions + fuzzy overlap
            line_match = (
                removed_line in current_line
                or current_line in removed_line
                or word_overlap(removed_line, current_line) >= 0.6
            )
            mistake_match = (
                not removed_mistake
                or not current_mistake
                or removed_mistake in current_mistake
                or current_mistake in removed_mistake
                or word_overlap(removed_mistake, current_mistake) >= 0.5
            )

            if line_match and mistake_match:
                print(f"🔍 Matched removed {entry_type}:")
                print(f"   ↳ line: {r.get('line_text', '')[:60]}...")
                if mistake_text:
                    print(f"   ↳ mistake: {r.get('mistake_text', '')[:80]}...")
                return True
        return False

    # =============================
    # 🧩 Grammar & Stylistic Filtering
    # =============================
    filtered_grammar = []
    removed_grammar_count = 0
    removed_sw_count = 0
    removed_ieee_count = 0

    for issue in grammar_issues:
        issue_id = issue.get("id", "")
        text = issue.get("text", "")

        if isinstance(issue.get("grammar"), list):
            original_grammar = len(issue["grammar"])
            kept_grammar = []
            for g in issue["grammar"]:
                if match_removed("grammar", text, g, issue_id=issue_id):
                    print(f"🚫 Removed grammar suggestion → {g[:90]}...")
                    removed_grammar_count += 1
                else:
                    kept_grammar.append(g)
            issue["grammar"] = kept_grammar


        # --- Filter S&W ---
        if isinstance(issue.get("S&W"), list):
            original_sw = len(issue["S&W"])
            kept_sw = []
            for s in issue["S&W"]:
                if match_removed("S&W", text, s, issue_id=issue_id):
                    print(f"🚫 Removed S&W suggestion → {s[:90]}...")
                    removed_sw_count += 1
                else:
                    kept_sw.append(s)
            issue["S&W"] = kept_sw

        # --- Filter IEEE ---
        if isinstance(issue.get("IEEE"), list):
            original_ieee = len(issue["IEEE"])
            kept_ieee = []
            for s in issue["IEEE"]:
                if match_removed("IEEE", text, s, issue_id=issue_id):
                    print(f"🚫 Removed IEEE suggestion → {s[:90]}...")
                    removed_ieee_count += 1
                else:
                    kept_ieee.append(s)
            issue["IEEE"] = kept_ieee

        # --- Mark empty issue
        if not issue.get("grammar") and not issue.get("S&W") and not issue.get("IEEE"):
            issue["removed"] = True

        filtered_grammar.append(issue)

    # =============================
    # 🧩 Structure Feedback Filtering
    # =============================
    filtered_section = []
    removed_structure_count = 0
    for section in section_feedback:
        title = section.get("title", "")
        rules = section.get("rules", [])
        kept_rules = []
        for rule in rules:
            if match_removed("structure", title, rule.get("explanation", "")):
                print(f"🚫 Removed structure rule → {rule.get('rule', '')[:80]}...")
                removed_structure_count += 1
            else:
                kept_rules.append(rule)
        section["rules"] = kept_rules
        filtered_section.append(section)

    print("🧾 Filter summary:")
    print(f"   • Grammar issues removed: {removed_grammar_count}")
    print(f"   • S&W suggestions removed: {removed_sw_count}")
    print(f"   • IEEE suggestions removed: {removed_ieee_count}")
    print(f"   • Structure rules removed: {removed_structure_count}")

    metrics = {
        "issues_removed": removed_grammar_count,
        "sw_removed": removed_sw_count,
        "ieee_removed": removed_ieee_count,
        "structure_removed": removed_structure_count,
    }
    return filtered_grammar, filtered_section, metrics



def save_history_entry(payload: dict):
    """Save filtered essay feedback as an individual file (not append to one big JSON)."""
    import copy
    from datetime import datetime

    # Deep copy
    gg = copy.deepcopy(payload.get("grammarIssues", []) or [])
    ss = copy.deepcopy(payload.get("sectionFeedback", []) or [])
    filtered_grammar, filtered_section, metrics = filter_removed_from_issues(gg, ss)

    # Write filtered payload
    payload["grammarIssues"] = filtered_grammar
    payload["sectionFeedback"] = filtered_section
    payload["timestamp"] = payload.get("timestamp", datetime.utcnow().isoformat())

    # Make filename safe
    essay_id = payload.get("essay_id", "untitled").replace(" ", "_").replace("/", "_")
    timestamp_str = datetime.utcnow().strftime("%Y-%m-%dT%H-%M-%S")

    # Save directory: /output/history/
    history_dir = Path("output/history")
    history_dir.mkdir(parents=True, exist_ok=True)
    file_path = history_dir / f"{essay_id}_{timestamp_str}.json"

    # Save entry as its own file
    file_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"✅ Saved individual history file: {file_path.name}")

    # (Optional) also append metadata into history.json for index use
    index_path = Path("output/history_index.json")
    index = load_json_file(index_path, default=[])
    index.insert(0, {"essay_id": essay_id, "file": file_path.name, "timestamp": payload["timestamp"]})
    save_json_file(index_path, index)

    # Clean up blacklist
    clear_removed_feedback()

    return {"status": "success", "message": f"Saved {file_path.name}"}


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
            grammar = payload.get("grammarIssues", [])
            section = payload.get("sectionFeedback", [])
            filtered_grammar, filtered_section, metrics = filter_removed_from_issues(grammar, section)
            return {
                "status": "success",
                "filteredGrammar": filtered_grammar,
                "filteredSection": filtered_section,
                "metrics": metrics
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
