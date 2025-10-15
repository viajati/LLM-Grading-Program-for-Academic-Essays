# 6.2 QA-Model Evaluation

This section evaluates the QA stage of our system, which is responsible for extracting field-level answers and their supporting evidence from datasheet overviews. Unlike the downstream JSON-schema

generation, this evaluation isolates the QA component to assess two key dimensions: (1) factual accuracy of extracted values and (2) traceability of supporting sentences. By comparing LLaMA (finetuned) with Gemini (teacher baseline), we aim to understand both the strengths and limitations of answer correctness and evidence alignment under diverse documentation conditions.