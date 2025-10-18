import os
import google.genai as genai
from upload_helper import upload_and_register_essay
from rules_uploader import ensure_rule_uploaded
from grammar_checker import analyze_grammar


# =========================
# CONFIGURATION
# =========================
API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyBcwgBn7KZvgvYwz0daCPrzhb_G1EtUE44")
MODEL_NAME = "gemini-2.5-pro"

# Initialize Gemini client once
client = genai.Client(api_key=API_KEY)
print(f"✅ Gemini client initialized with model: {MODEL_NAME}")

# =========================
# MAIN PIPELINE
# =========================
if __name__ == "__main__":
    try:
        # 1️⃣ Upload or verify the Whitesides rules first
        print("\n📘 Checking Whitesides rule file...")
        whiteside_uri = ensure_rule_uploaded(
            client,
            category="whitesides",
            filename="whitesides_rules.txt",
            filepath="../rules/whitesides_rules.txt"
        )

        print(f"🎯 Whitesides rule ready → {whiteside_uri}")

        # 2️⃣ Once rules are confirmed, upload the essay
        print("\n📝 Uploading essay to Gemini...")
        essay_path = "../essay/student_essay.txt"
        entry_name = "essay1"

        upload_and_register_essay(entry_name, essay_path)
        print("\n🎉 Both Whitesides rule and essay uploaded successfully!")

                # 3️⃣ Run grammar analysis
        print("\n🔍 Starting grammar analysis...")
        analyze_grammar(client, essay_key="essay1")


    except Exception as e:
        print(f"❌ Pipeline failed: {e}")
