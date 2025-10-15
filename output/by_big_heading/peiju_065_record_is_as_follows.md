# record is as follows:

```
{ "question": "<instructional prompt header>", "context": { "Model": "MCP3422", "Resolution": "18", "Interface": "I2C", "SpecialFeatures": ["AutoZero", "OffsetCalibration"] }, "answer": { "Model": "MCP3422", "ADC": { "Supported": true, "Resolution": "18", "Interface": { "Protocol": "I2C", "Domain": "Digital" } } } }
```

Listing 5.1: An example output of JSON object returned by Gemini.

This supervision format enables the model to focus solely on generating type-safe, constraintcompliant outputs without requiring direct textual reasoning.

Prompt Templates and Fallback Enforcement. Each field query is governed by strict fallback rules to prevent hallucination and ensure schema completeness. For example:

- SampleRates : Return an empty list if unspecified.
- ControlPorts : Use null for missing boolean fields.
- String-based values: Default to "Unknown" if not explicitly stated.

All prompt templates, field-specific query mappings, and rule definitions are documented in Appendix A.

Together, these two phases construct a supervision corpus that enables effective fine-tuning of both LLaMA models: one for grounded question answering, and one for structured schema synthesis.