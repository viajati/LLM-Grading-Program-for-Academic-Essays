# 5.2.2 Training Data Construction

To supervise the two-stage LLaMA pipeline, we construct two complementary datasets using Gemini as a structured data oracle. These datasets correspond to:

1. Fieldwise QA generation for fine-tuning the QA-LLaMA model.
2. Full-schema JSON generation for training the JSON-LLaMA model.

Both datasets are derived from datasheet PDFs through image-based prompting, structured output parsing, and strict fallback policies to ensure annotation quality.

Phase 1 - Fieldwise QA Generation. Each datasheet is first converted into a high-resolution JPEG image by extracting the first page - typically the Overview section - and rendering it at 300 DPI. We then issue a set of predefined, schema-aligned queries to gemini-2.0-flash . These queries are crafted with strict fallback policies. For example:

```
What is the ADC resolution in bits? If unspecified, reply with "Unknown".
```

Gemini is instructed to return structured outputs that separate the justification from the final value, in the following format:

| Response Format                                         |
|---------------------------------------------------------|
| [SENTENCES] <supporting sentence(s) from the datasheet> |
| [ANSWER] <final field value>                            |

Each response is split into two QA records:

- Support QA : Captures the source sentence(s) used as evidence for the field value.
- Answer QA : Contains the query, textual context, and Gemini's extracted answer.

All records are serialized in JSONL format using a SQuAD-style schema:

- question : Field-specific query.
- context : Text extracted from the PDF using pdfplumber .

- answer : Either the support sentence(s) or extracted field value.

The QA generation process is automated via a Python script that iterates through a corpus of PDF files, performs image conversion, submits field queries, parses Gemini responses, and enforces a 30-second interval between requests to avoid throttling.

Phase 2 - Structured JSON Generation. To train the JSON-LLaMA model, we reorganize the QA results as inputs for JSON supervision. Field-level answers are collated into a structured context, paired with a schema instruction prompt, and submitted to Gemini for synthesis. A typical prompt appears as follows:

- Task: Extract ADC-related information and return a structured JSON. Context: -Model: MCP3422 -Resolution: 18 -Interface: I2C -SpecialFeatures: AutoZero, OffsetCalibration

Gemini returns a full JSON object that aligns with the predefined schema. An example output