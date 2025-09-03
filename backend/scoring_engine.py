import os
import re
import json
from collections import defaultdict, Counter

def calculate_score(policy, 
                    grammar_log_path="../output/grammar/grammar_mistakes_log.txt",
                    cleaned_feedback_path="../output/redundancy_check/cleaned_feedback.txt",
                    structure_path="../output/paper_structure/whitesides_academic_paper_structure.txt"):

    # === Load files ===
    with open(grammar_log_path, "r", encoding="utf-8") as f:
        grammar_log = f.read()

    with open(cleaned_feedback_path, "r", encoding="utf-8") as f:
        cleaned_feedback = f.read()

    with open(structure_path, "r", encoding="utf-8") as f:
        lines = f.readlines()
        if lines[0].strip().startswith("```"): lines = lines[1:]
        if lines[-1].strip().startswith("```"): lines = lines[:-1]
        structure_data = json.loads("".join(lines))

    # === Parse grammar ===
    grammar_dict = defaultdict(list)
    grammar_entries = re.findall(
        r"- 🔍 .*?:\s*\n\s*✘ Original:\s*(.+?)\n\s*✅ Corrected:.*?\n\s*💡 Issue:\s*(.+?)\n",
        grammar_log,
        re.DOTALL
    )
    for original, issue in grammar_entries:
        grammar_dict[original.strip()].append(issue.strip())
    grammar_count = len(grammar_dict)

    # === Parse stylistic feedback ===
    sw_dict = defaultdict(list)
    ieee_dict = defaultdict(list)
    style_blocks = re.findall(
        r'Sentence:\s*“(.+?)”\n((?:\s*•.*\n?)+)',
        cleaned_feedback
    )
    for sentence, block in style_blocks:
        sentence = sentence.strip()
        for line in block.strip().splitlines():
            if "[S&W]" in line:
                rule = re.sub(r"\[S&W\]\s*✅*\s*", "", line).strip()
                sw_dict[sentence].append(rule)
            elif "[IEEE]" in line:
                rule = re.sub(r"\[IEEE\]\s*✅*\s*", "", line).strip()
                ieee_dict[sentence].append(rule)
    sw_count = len(sw_dict)
    ieee_count = len(ieee_dict)

    # === Count structure rule violations ===
    status_counter = Counter()
    for section in structure_data:
        for rule in section.get("rules", []):
            status = rule.get("status", "Unknown")
            status_counter[status] += 1
    structure_count_critical = status_counter["❌"]
    structure_count_warning = status_counter["⚠️"]

    # === Apply scoring policy ===
    grammar_penalty = min(grammar_count * policy["grammar_deduction"], policy["max_deductions"]["grammar"])
    sw_penalty = min(sw_count * policy["style_deduction"]["S&W"], policy["max_deductions"]["S&W"])
    ieee_penalty = min(ieee_count * policy["style_deduction"]["IEEE"], policy["max_deductions"]["IEEE"])
    structure_penalty = min(
        structure_count_critical * policy["structure_deduction"]["❌"] +
        structure_count_warning * policy["structure_deduction"]["⚠️"],
        policy["max_deductions"]["structure"]
    )

    total_deduction = grammar_penalty + sw_penalty + ieee_penalty + structure_penalty
    final_score = max(0, policy["base_score"] - total_deduction)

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
        "policy_used": policy
    }

    print("🧠 Scoring Engine Called with Policy:")
    for k, v in policy.items():
        print(f"  {k}: {v}")



    return scoring_summary
