import os
import re
import json
from collections import defaultdict, Counter

def calculate_score(
    policy, 
    grammar_log_path="../output/grammar/grammar_mistakes_log.txt",
    stylistic_path="../output/stylistic/result/stylistic_feedback.json",
    structure_path="../output/paper_structure/result/structure_whitesides.json",
    removed_feedback_path="output/removed_feedback.json"
):
    # === Load files ===
    with open(grammar_log_path, "r", encoding="utf-8") as f:
        grammar_log = f.read()

    with open(stylistic_path, "r", encoding="utf-8") as f:
        stylistic_data = json.load(f)

    with open(structure_path, "r", encoding="utf-8") as f:
        lines = f.readlines()
        if lines[0].strip().startswith("```"): 
            lines = lines[1:]
        if lines[-1].strip().startswith("```"): 
            lines = lines[:-1]
        structure_data = json.loads("".join(lines))

    # === Load removed feedback file ===
    removed_entries = []
    if os.path.exists(removed_feedback_path):
        try:
            with open(removed_feedback_path, "r", encoding="utf-8") as f:
                removed_entries = json.load(f)
        except json.JSONDecodeError:
            print("⚠️ Warning: removed_feedback.json corrupted or empty.")
    else:
        removed_entries = []

    print(f"🧹 Loaded {len(removed_entries)} removed feedback entries")
    if removed_entries:
        for i, e in enumerate(removed_entries):
            print(f"  [{i}] {e}")

    # === Parse grammar log ===
    grammar_dict = defaultdict(list)
    grammar_blocks = grammar_log.split("Paragraph:")
    for block in grammar_blocks:
        original_match = re.search(r"Original:\s*(.+)", block)
        issue_match = re.search(r"Issue:\s*(.+)", block)
        if original_match and issue_match:
            original = original_match.group(1).strip()
            issue = issue_match.group(1).strip()
            formatted = f"[Grammar]: {issue}"
            grammar_dict[original].append(formatted)

    grammar_count = sum(len(v) for v in grammar_dict.values())

    # === Parse stylistic feedback (S&W + IEEE) ===
    sw_dict = defaultdict(list)
    ieee_dict = defaultdict(list)

    if stylistic_data:
        print(f"🧩 Sample stylistic entry: {stylistic_data[0] if stylistic_data else 'EMPTY'}")

    for entry in stylistic_data:
        sentence = entry.get("Sentence") or entry.get("sentence") or ""
        ruleset = entry.get("Ruleset") or (
            "S&W" if "S&W" in entry else "IEEE" if "IEEE" in entry else ""
        )
        rule_title = entry.get("Rule Title") or entry.get("rule_title") or "Unnamed Rule"
        explanation = entry.get("Explanation") or entry.get("explanation") or ""
        suggestion = entry.get("Suggestion") or entry.get("suggestion") or ""

        formatted = f"[{rule_title}]: {explanation}"
        if suggestion:
            formatted += f" Suggestion: {suggestion}"

        if ruleset == "S&W":
            sw_dict[sentence].append(formatted)
        elif ruleset == "IEEE":
            ieee_dict[sentence].append(formatted)

    sw_count = sum(len(v) for v in sw_dict.values())
    ieee_count = sum(len(v) for v in ieee_dict.values())

    # === Whitesides structure ===
    structure_dict = defaultdict(list)
    status_counter = Counter()
    for section_name, section_data in structure_data.items():
        for rule in section_data.get("rules", []):
            status = rule.get("status", "Unknown")
            explanation = rule.get("explanation", "")
            rule_text = rule.get("rule", "")
            status_counter[status] += 1
            if status in {"❌", "⚠️"}:
                formatted = f"[{rule_text}]: {explanation}"
                structure_dict[section_name].append(formatted)

    structure_count_critical = status_counter["❌"]
    structure_count_warning = status_counter["⚠️"]

    # === 🧮 NEW: Adjust counts based on removed feedback ===
    removed_by_type = Counter([e.get("type") for e in removed_entries])

    print("\n📊 Applying removal-based recalculation:")
    for t, n in removed_by_type.items():
        print(f"  Removed {n} {t} issue(s)")

    grammar_count -= removed_by_type.get("grammar", 0)
    sw_count -= removed_by_type.get("S&W", 0)
    ieee_count -= removed_by_type.get("IEEE", 0)

    # Ensure no negative counts
    grammar_count = max(grammar_count, 0)
    sw_count = max(sw_count, 0)
    ieee_count = max(ieee_count, 0)

    print(f"\n🧮 Adjusted Counts:")
    print(f"  Grammar after removal: {grammar_count}")
    print(f"  S&W after removal: {sw_count}")
    print(f"  IEEE after removal: {ieee_count}")
    print("=========================================\n")

    # === Scoring ===
    def soft_decay_penalty(n, w, cap, decay=0.9):
        if n == 0:
            return 0.0
        raw = w * (1 - decay ** n) / (1 - decay)
        return min(raw, cap)

    grammar_penalty = soft_decay_penalty(grammar_count, policy["grammar_deduction"], policy["max_deductions"]["grammar"])
    sw_penalty = soft_decay_penalty(sw_count, policy["style_deduction"]["S&W"], policy["max_deductions"]["S&W"])
    ieee_penalty = soft_decay_penalty(ieee_count, policy["style_deduction"]["IEEE"], policy["max_deductions"]["IEEE"])
    structure_critical_pen = soft_decay_penalty(structure_count_critical, policy["structure_deduction"]["❌"], policy["max_deductions"]["structure"])
    structure_warning_pen = soft_decay_penalty(structure_count_warning, policy["structure_deduction"]["⚠️"], policy["max_deductions"]["structure"])
    structure_penalty = min(structure_critical_pen + structure_warning_pen, policy["max_deductions"]["structure"])

    total_deduction = grammar_penalty + sw_penalty + ieee_penalty + structure_penalty
    final_score = max(0, policy["base_score"] - total_deduction)

    # === Debug summary ===
    print("\n========== DEBUG COUNTS ==========")
    print(f"Grammar issues: {grammar_count}")
    print(f"Strunk & White issues: {sw_count}")
    print(f"IEEE issues: {ieee_count}")
    print(f"Structure ❌ count: {structure_count_critical}")
    print(f"Structure ⚠️ count: {structure_count_warning}")
    print("==================================\n")

    print("🧠 Scoring Engine Called with Policy:")
    for k, v in policy.items():
        print(f"  {k}: {v}")

    print(f"\n✅ Final Score: {round(final_score, 1)}")
    print(f"   Total Deductions: {round(total_deduction, 1)}")
    print("==================================\n")

    # === Return results ===
    return {
        "final_score": round(final_score, 1),
        "deductions": {
            "grammar": round(grammar_penalty, 1),
            "S&W": round(sw_penalty, 1),
            "IEEE": round(ieee_penalty, 1),
            "structure": round(structure_penalty, 1)
        },
        "total_deductions": round(total_deduction, 1),
        "raw_counts": {
            "grammar": grammar_count,
            "S&W": sw_count,
            "IEEE": ieee_count,
            "structure_❌": structure_count_critical,
            "structure_⚠️": structure_count_warning
        },
        "policy_used": policy
    }
