import os
import json

# Load the merged feedback file
with open("final_feedback_structured.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()

summary_lines = []
grammar_count = 0
style_counts = {"🟥": 0, "🟨": 0, "🟩": 0}

current_sentence = ""
current_mistakes = []
in_grammar = False
in_style = False

for line in lines:
    line = line.strip()
    
    if line.startswith("📝 Sentence:"):
        # If we have a current sentence with mistakes, add them to summary
        if current_sentence and current_mistakes:
            summary_lines.append(f"🔸 Sentence: {current_sentence}")
            for m in current_mistakes:
                summary_lines.append(m)
            summary_lines.append("")  # Add empty line between blocks
        current_sentence = line.replace("📝 Sentence:", "").strip()
        current_mistakes = []
        in_grammar = False
        in_style = False
    
    elif line.startswith("🔤 - Grammar:"):
        in_grammar = True
        in_style = False
        if "✅ None" not in line:
            pass  # We'll catch the actual mistakes in the next lines
    
    elif line.startswith("🎭 - Stylistic:"):
        in_grammar = False
        in_style = True
        if "✅ None" not in line:
            pass  # We'll catch the actual mistakes in the next lines
    
    elif in_grammar and line.startswith("🔧"):
        mistake = line.replace("🔧", "").strip()
        current_mistakes.append(f"🟥 Grammar: {mistake}")
        grammar_count += 1
    
    elif in_style and (line.startswith("✍️") or line.startswith("📐")):
        # Parse stylistic feedback
        parts = line.split("•")
        if len(parts) >= 2:
            source = parts[0].strip()
            feedback = parts[1].strip()
            
            # Determine severity based on content
            if "critical" in feedback.lower() or "error" in feedback.lower():
                severity = "🟥"
            elif "minor" in feedback.lower() or "slightly" in feedback.lower():
                severity = "🟩"
            else:
                severity = "🟨"
            
            current_mistakes.append(f"{severity} Style: {source} → {feedback}")
            style_counts[severity] += 1

# Add the last sentence if it exists
if current_sentence and current_mistakes:
    summary_lines.append(f"🔸 Sentence: {current_sentence}")
    for m in current_mistakes:
        summary_lines.append(m)

# Save summary
with open("summary_feedback.txt", "w", encoding="utf-8") as f:
    f.write("\n".join(summary_lines))

# --- Scoring ---
grammar_score = max(100 - grammar_count * 2, 0)
style_penalty = style_counts["🟥"] * 2 + style_counts["🟨"] * 1 + style_counts["🟩"] * 0.5
style_score = max(100 - style_penalty, 0)
overall_score = int(grammar_score * 0.6 + style_score * 0.4)

# Save scoring
with open("final_mistakes_summary.txt", "w", encoding="utf-8") as f:
    f.write("📝 Final Mistakes Summary Report\n")
    f.write("=============================\n\n")
    f.write(f"🔵 Total Grammar Mistakes Found: {grammar_count}\n")
    f.write(f"🔵 Style Mistakes by Severity:\n")
    f.write(f"   🟥 Critical Errors: {style_counts['🟥']}\n")
    f.write(f"   🟨 Style Improvements: {style_counts['🟨']}\n")
    f.write(f"   🟩 Minor Polishes: {style_counts['🟩']}\n\n")
    f.write(f"🎯 Grammar Score: {grammar_score}/100\n")
    f.write(f"🎯 Style Score: {style_score}/100\n")
    f.write(f"🏆 Final Weighted Score: {overall_score}/100\n\n")
    f.write("🔵 Suggestions to Improve:\n")

    if grammar_count > 0:
        f.write("- Focus on subject-verb agreement, article usage, and sentence-level grammar.\n")
    if style_counts["🟥"] > 0:
        f.write("- Fix critical clarity or structural issues in style.\n")
    if style_counts["🟨"] > 0:
        f.write("- Improve sentence tone and precision.\n")
    if style_counts["🟩"] > 0:
        f.write("- Make minor phrasing refinements.\n")
    
    total_issues = grammar_count + style_counts["🟥"] + style_counts["🟨"] + style_counts["🟩"]
    if total_issues <= 5:
        f.write("- Very good! Only minor improvements needed.\n")
    else:
        f.write("- Consider a full review for stronger grammar and style.\n")

print("✅ Summary and scoring files created.")