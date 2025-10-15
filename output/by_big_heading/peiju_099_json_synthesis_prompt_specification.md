# JSON Synthesis Prompt Specification

The following prompt is used to guide Gemini in assembling structured JSON objects from field-wise QA answers. Each field is first queried independently. The answers are then fused using this prompt to generate schema-aligned outputs for training the JSON-LLaMA model.