# backend/helpers/removal_manager.py
import json
from pathlib import Path
from datetime import datetime

# ====================================
# 🧹 Removal Logic for Feedback Items
# ====================================

REMOVED_LOG_PATH = Path("output/removed_feedback.json")

def permanently_remove_suggestion(data):
    """Log the removed suggestion without modifying source files."""
    if not data:
        print("⚠️ Missing removal data.")
        return

    REMOVED_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
    print(f"🧾 Writing to: {REMOVED_LOG_PATH.resolve()}")

    try:
        existing = []
        if REMOVED_LOG_PATH.exists():
            raw = REMOVED_LOG_PATH.read_text(encoding="utf-8").strip()
            if raw:  # ✅ only parse if not empty
                existing = json.loads(raw)
            else:
                print("⚠️ removed_feedback.json is empty, initializing new list.")
        else:
            print("🧩 No removed_feedback.json found, will create new one.")

    except Exception as e:
        print(f"❌ Error reading removed_feedback.json: {e}")
        existing = []


def remove_from_grammar_log(issue_id: str, mistake_text: str):
    path = Path("../output/grammar/grammar_mistakes_log.txt")
    if not path.exists():
        return
    try:
        content = path.read_text(encoding="utf-8")
        lines = content.split("\n")
        new_lines, skip = [], False
        for line in lines:
            if skip:
                skip = False
                continue
            if mistake_text and mistake_text in line and "Issue:" in line:
                skip = True
                continue
            new_lines.append(line)
        path.write_text("\n".join(new_lines), encoding="utf-8")
        print("✅ Removed grammar suggestion from grammar log")
    except Exception as e:
        print(f"❌ Failed to remove from grammar log: {e}")


def remove_from_stylistic_feedback(issue_id: str, suggestion_type: str, mistake_text: str, index: int):
    path = Path("../output/stylistic/result/stylistic_feedback.json")
    if not path.exists():
        return
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)

        for entry in data:
            if entry.get("Sentence") == issue_id or entry.get("sentence") == issue_id:
                if suggestion_type == "S&W" and "S&W" in entry:
                    if 0 <= index < len(entry["S&W"]):
                        entry["S&W"].pop(index)
                        print(f"✅ Removed S&W suggestion #{index}")
                elif suggestion_type == "IEEE" and "IEEE" in entry:
                    if 0 <= index < len(entry["IEEE"]):
                        entry["IEEE"].pop(index)
                        print(f"✅ Removed IEEE suggestion #{index}")
                break

        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        print(f"✅ Removed {suggestion_type} suggestion from stylistic feedback")
    except Exception as e:
        print(f"❌ Failed to remove from stylistic feedback: {e}")


def remove_from_structure_feedback(issue_id: str, mistake_text: str):
    path = Path("../output/paper_structure/result/structure_whitesides.json")
    if not path.exists():
        return
    try:
        with open(path, "r", encoding="utf-8") as f:
            lines = f.readlines()
            if lines and lines[0].strip().startswith("```"): lines = lines[1:]
            if lines and lines[-1].strip().startswith("```"): lines = lines[:-1]
            data = json.loads("".join(lines))

        for section_name, section_data in data.items():
            if "rules" in section_data:
                original = section_data["rules"]
                section_data["rules"] = [
                    rule for rule in original if mistake_text not in rule.get("explanation", "")
                ]
                if len(section_data["rules"]) < len(original):
                    print(f"✅ Removed structure suggestion from section '{section_name}'")

        with open(path, "w", encoding="utf-8") as f:
            f.write("```json\n")
            json.dump(data, f, indent=2, ensure_ascii=False)
            f.write("\n```")
    except Exception as e:
        print(f"❌ Failed to remove from structure feedback: {e}")


def update_history_entries(issue_id: str, suggestion_type: str, mistake_text: str):
    path = Path("output/history.json")
    if not path.exists():
        return
    try:
        with open(path, "r", encoding="utf-8") as f:
            history = json.load(f)
        updated = False
        for entry in history:
            if "grammarIssues" in entry:
                for issue in entry["grammarIssues"]:
                    if issue.get("id") == issue_id:
                        if suggestion_type == "grammar" and "grammar" in issue:
                            issue["grammar"] = [g for g in issue["grammar"] if mistake_text not in g]
                        elif suggestion_type == "S&W" and "S&W" in issue:
                            issue["S&W"] = [s for s in issue["S&W"] if mistake_text not in s]
                        elif suggestion_type == "IEEE" and "IEEE" in issue:
                            issue["IEEE"] = [i for i in issue["IEEE"] if mistake_text not in i]
                        if all(not issue.get(k) for k in ["grammar", "S&W", "IEEE"]):
                            issue["removed"] = True
                        updated = True
                        break
        if updated:
            path.write_text(json.dumps(history, indent=2, ensure_ascii=False), encoding="utf-8")
            print(f"✅ Updated history for removed {suggestion_type}")
    except Exception as e:
        print(f"❌ Failed to update history entries: {e}")
