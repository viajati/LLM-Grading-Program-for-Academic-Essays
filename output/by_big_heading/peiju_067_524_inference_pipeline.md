# 5.2.4 Inference Pipeline

The final deployment pipeline consists of two inference stages corresponding to the two-stage LLaMA

model architecture:

(1) QA-LLaMA for field-specific answer extraction from datasheets, and (2)

JSON-LLaMA for structured output generation based on the extracted field values.

Stage 1: QA-LLaMA Inference.

section-is parsed into text using

Given a datasheet PDF, the first page-typically the pdfplumber

Overview

. For each field in the schema (e.g., resolution, reference voltage, interface), a corresponding field-specific question is asked using a unified prompt template:

SYSTEM:

Use

You are

an

AI

assistant for

extracting only explicitly stated information.

USER:

[Field Query]

ASSISTANT: [Field Answer]

The QA-LLaMA model, fine-tuned for factual and concise answering, is queried sequentially for each field. The model output is parsed, and all field-answer pairs are saved as a JSON list with three

keys:

field

,

question

, and answer

.

These results are saved to disk using filenames that match the input datasheet, allowing for traceable data processing.

Stage 2: JSON-LLaMA Inference.

In the second stage, the field-level QA output is passed to the

JSON-LLaMA model, which has been trained to generate complete JSON representations based on structured context. The full prompt is formatted as follows:

```
SYSTEM: [Field QA JSON] USER: [Schema-level instruction ASSISTANT: [Generated JSON]
```

prompt]

The model outputs a full schema-aligned JSON object, which is stored as plain text for validation and inspection.

At this stage, no additional datasheet text is used-the model's output is purely a synthesis task conditioned on previously inferred values.

42

ADC

parameters from

datasheets.

and coverage of required

Output Validation. To ensure the reliability of final outputs, we implement a post-processing validation step after JSON generation. This validation checks for:

- Type correctness : Ensures that each field conforms to its expected data type (e.g., list, string, boolean).
- Schema compliance : Verifies that all required keys are present and properly nested according to the defined JSON schema.
- Fallback enforcement : Confirms that missing or unspecified fields are represented as "Unknown" , null , or [] as per specification.
- Basic factual plausibility : Applies light sanity checks (e.g., voltages within expected ranges) to filter obviously erroneous outputs before downstream consumption.

While this stage does not guarantee semantic correctness (e.g., the exact value being correct), it significantly reduces structurally invalid or hallucinated responses, thereby enhancing the reliability of the overall inference pipeline.

This two-stage inference pipeline decouples field extraction and structured synthesis, allowing for interpretable, modular, and high-precision datasheet parsing. Fig. 5.3 summarizes the overall workflow.