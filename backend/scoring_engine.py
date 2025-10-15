import os
import re
import json
from collections import defaultdict, Counter

def calculate_score(policy, 
                    grammar_log_path="../output/grammar/grammar_mistakes_log.txt",
                    stylistic_path="../output/stylistic/result/stylistic_feedback.json",
                    structure_path="../output/paper_structure/result/structure_whitesides.json"):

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

    # === Parse stylistic feedback ===
    sw_dict = defaultdict(list)
    ieee_dict = defaultdict(list)
    for entry in stylistic_data:
        sentence = entry.get("Sentence", "").strip()
        ruleset = entry.get("Ruleset", "")
        rule_title = entry.get("Rule Title", "")
        explanation = entry.get("Explanation", "")
        suggestion = entry.get("Suggestion", "")

        formatted = f"[{rule_title}]: {explanation}"
        if suggestion:
            formatted += f" Suggestion: {suggestion}"

        if ruleset == "S&W":
            sw_dict[sentence].append(formatted)
        elif ruleset == "IEEE":
            ieee_dict[sentence].append(formatted)

    sw_count = sum(len(v) for v in sw_dict.values())
    ieee_count = sum(len(v) for v in ieee_dict.values())

    # === Parse Whitesides structure feedback ===
    structure_dict = defaultdict(list)
    status_counter = Counter()
    for section_name, section_data in structure_data.items():
        for rule in section_data.get("rules", []):
            status = rule.get("status", "Unknown")
            explanation = rule.get("explanation", "")
            rule_text = rule.get("rule", "")
            status_counter[status] += 1

            if status in {"❌", "⚠️"}:  # only violations
                formatted = f"[{rule_text}]: {explanation}"
                structure_dict[section_name].append(formatted)

    structure_count_critical = status_counter["❌"]
    structure_count_warning = status_counter["⚠️"]

    # === Apply scoring policy (soft decay + cap) ===
    def soft_decay_penalty(n, w, cap, decay=0.9):
        """Compute decayed penalty with category cap."""
        if n == 0:
            return 0.0
        raw = w * (1 - decay ** n) / (1 - decay)
        return min(raw, cap)

    # Grammar
    grammar_penalty = soft_decay_penalty(
        grammar_count,
        policy["grammar_deduction"],
        policy["max_deductions"]["grammar"]
    )

    # Strunk & White
    sw_penalty = soft_decay_penalty(
        sw_count,
        policy["style_deduction"]["S&W"],
        policy["max_deductions"]["S&W"]
    )

    # IEEE
    ieee_penalty = soft_decay_penalty(
        ieee_count,
        policy["style_deduction"]["IEEE"],
        policy["max_deductions"]["IEEE"]
    )

    # Structure (combine ❌ and ⚠️ using same decay, then apply total cap)
    structure_critical_pen = soft_decay_penalty(
        structure_count_critical,
        policy["structure_deduction"]["❌"],
        policy["max_deductions"]["structure"]
    )
    structure_warning_pen = soft_decay_penalty(
        structure_count_warning,
        policy["structure_deduction"]["⚠️"],
        policy["max_deductions"]["structure"]
    )
    structure_penalty = min(
        structure_critical_pen + structure_warning_pen,
        policy["max_deductions"]["structure"]
    )

    total_deduction = grammar_penalty + sw_penalty + ieee_penalty + structure_penalty
    final_score = max(0, policy["base_score"] - total_deduction)

    # === 🧠 Debug printing section ===
    print("\n========== DEBUG COUNTS ==========")
    print(f"Grammar issues: {grammar_count}")
    for i, (sent, issues) in enumerate(grammar_dict.items()):
        print(f"  {i+1}. {sent[:80]}... ({len(issues)} issues)")
    print()

    print(f"Strunk & White issues: {sw_count}")
    for i, (sent, issues) in enumerate(sw_dict.items()):
        print(f"  {i+1}. {sent[:80]}... ({len(issues)} issues)")
    print()

    print(f"IEEE issues: {ieee_count}")
    for i, (sent, issues) in enumerate(ieee_dict.items()):
        print(f"  {i+1}. {sent[:80]}... ({len(issues)} issues)")
    print()

    print(f"Structure ❌ count: {structure_count_critical}")
    print(f"Structure ⚠️ count: {structure_count_warning}")
    for sec, issues in structure_dict.items():
        print(f"  Section: {sec} ({len(issues)} issues)")
    print("==================================\n")

    # === Format result ===
    scoring_summary = {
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
        "policy_used": policy,
        "violations": {
            "grammar": grammar_dict,
            "S&W": sw_dict,
            "IEEE": ieee_dict,
            "structure": structure_dict
        }
    }

    print("🧠 Scoring Engine Called with Policy:")
    for k, v in policy.items():
        print(f"  {k}: {v}")

    print(f"\n✅ Final Score: {scoring_summary['final_score']}")
    print(f"   Total Deductions: {scoring_summary['total_deductions']}")
    print("==================================\n")

    return scoring_summary
