"""
grammar_checker.py
✅ Grammar checking module using the new google-genai client.
Compatible with the current main.py pipeline.

Steps:
1. Load essay URI from manifest.
2. Send essay to Gemini with grammar-checking prompt.
3. Parse response into: corrected essay, mistakes log, and grammar summary.
4. Save results into /essay, /output/grammar, /summary folders.
"""

import os
import json
import time
from pathlib import Path
from google.genai.types import Content, Part



# =========================
# CONSTANTS
# =========================
MANIFEST_PATH = Path("manifest/essay_manifest.json")

# output directories
ESSAY_DIR = Path("essay")
GRAMMAR_OUTPUT_DIR = Path("output/grammar")
SUMMARY_DIR = Path("summary")

for folder in [ESSAY_DIR, GRAMMAR_OUTPUT_DIR, SUMMARY_DIR]:
    folder.mkdir(parents=True, exist_ok=True)


# =========================
# MANIFEST HELPERS
# =========================
def load_manifest() -> dict:
    """Load the essay manifest safely."""
    if not MANIFEST_PATH.exists() or MANIFEST_PATH.stat().st_size == 0:
        raise FileNotFoundError(f"❌ Manifest not found: {MANIFEST_PATH}")
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


# =========================
# GRAMMAR CHECKING LOGIC
# =========================
def analyze_grammar(client, essay_key="essay1"):
    """
    Perform grammar checking on an uploaded essay (by URI).
    Args:
        client: an initialized google.genai.Client() from main.py
        essay_key: key name in manifest (default: "essay1")
    """

    # 1️⃣ Load essay URI and MIME type from manifest
    manifest = load_manifest()
    if essay_key not in manifest:
        raise KeyError(f"❌ Essay '{essay_key}' not found in manifest.")
    essay_uri = manifest[essay_key].get("uri")
    essay_mime = manifest[essay_key].get("mime")

    print(f"📘 Analyzing grammar for essay → {essay_key}")
    print(f"  URI : {essay_uri}")
    print(f"  MIME: {essay_mime}")

    # 2️⃣ Define grammar prompt
    prompt = """
You are an expert writing assistant.

Task:
1) Identify and correct ONLY grammar, punctuation, and minor sentence-structure mistakes.
2) Do NOT paraphrase; keep original wording unless a small change is required to fix grammar.
3) Preserve vocabulary, tone, and phrasing.

Output format (exactly):

=== Corrected Essay ===
<Title>
<full corrected essay text; no omissions; no ellipses>

=== List of Grammar Mistakes ===
For each issue, include:
Paragraph: <number>
Sentence: <number>
Original: <FULL sentence exactly as it appears in the essay; NO ellipses and NO truncation>
Corrected: <FULL corrected sentence; NO ellipses and NO truncation>
Issue: <short explanation>
<blank line>
(next mistake follows in the same format)

=== Grammar Summary ===
Write one short paragraph (3–4 sentences max) summarizing the most common grammar problems in the essay, where they occur most often, and one or two overall recommendations for improvement. 
Do not restate the essay. Do not list every mistake; just give a concise overview.

Hard requirements:
- Do NOT use "..." (ellipsis) anywhere in Original/Corrected fields. Never truncate.
- Return the entire sentence text exactly as in the source for "Original".
- If multiple issues are in one sentence, list them as separate entries but repeat the FULL sentence each time.
- Keep the format strict. No bullet points, no emojis, no extra symbols.
"""

    # 3️⃣ Send request to Gemini
    print("🚀 Sending grammar analysis request to Gemini...")
    file_ref = client.files.get(name=essay_uri)

    response = client.models.generate_content(
        model="gemini-2.5-pro",
        # ✅ Correct structure: text string + File reference object
        contents=[prompt, file_ref],
        config={"temperature": 0.0},
    )

    if not hasattr(response, "text") or not response.text:
        raise RuntimeError("❌ Gemini returned an empty response.")

    raw_text = response.text

    # 4️⃣ Split into sections
    corrected, mistakes, summary = extract_sections(raw_text)

    # 5️⃣ Save outputs
    corrected_path = ESSAY_DIR / "corrected_essay.txt"
    mistakes_path = GRAMMAR_OUTPUT_DIR / "grammar_mistakes_log.txt"
    summary_path = SUMMARY_DIR / "grammar_summary.txt"

    corrected_path.write_text(corrected, encoding="utf-8")
    mistakes_path.write_text(mistakes, encoding="utf-8")
    summary_path.write_text(summary, encoding="utf-8")

    print("\n✅ Grammar correction complete.")
    print(f"Corrected essay saved   → {corrected_path}")
    print(f"Mistakes log saved      → {mistakes_path}")
    print(f"Grammar summary saved   → {summary_path}")

    return {
        "corrected_path": str(corrected_path),
        "mistakes_path": str(mistakes_path),
        "summary_path": str(summary_path),
    }


# =========================
# RESPONSE PARSER
# =========================
def extract_sections(response_text: str):
    """Split Gemini output into Corrected Essay, Mistakes, and Summary."""
    normalized = (
        response_text
        .replace("=== Corrected Essay ===", "<<CORRECTED>>")
        .replace("=== List of Grammar Mistakes ===", "<<MISTAKES>>")
        .replace("=== Grammar Summary ===", "<<SUMMARY>>")
    )

    if "<<CORRECTED>>" not in normalized or "<<MISTAKES>>" not in normalized or "<<SUMMARY>>" not in normalized:
        snippet = normalized[:400]
        raise ValueError(f"Missing expected section markers. First 400 chars:\n{snippet}")

    corrected_part, rest = normalized.split("<<MISTAKES>>", 1)
    mistakes_part, summary_part = rest.split("<<SUMMARY>>", 1)

    corrected_essay = corrected_part.replace("<<CORRECTED>>", "").strip()
    mistakes_list = mistakes_part.strip()
    grammar_summary = summary_part.strip()

    return corrected_essay, mistakes_list, grammar_summary
