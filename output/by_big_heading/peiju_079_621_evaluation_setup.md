# 6.2.1 Evaluation Setup

To assess the performance of the QA models, we evaluate their ability to independently answer fieldspecific questions and identify corresponding support sentences from component datasheets. Two models are considered in this study:

- LLaMA (fine-tuned) : A supervised fine-tuned LLaMA model trained on question-answer (QA) pairs with support sentence annotations.
- Gemini (QA-only stage) : A Gemini-based system that receives the same input prompts as LLaMA, evaluated solely on its QA performance before any downstream JSON generation.

Each datasheet is queried using a dual-query format for every target field:

1. Answer Query: What is the value for a specific technical field (e.g., ADC resolution, interface type)?
2. Support Query: What sentence(s) in the datasheet support or justify the above answer?

Crucially, the answer is generated independently of the support sentence. This design allows us to assess not only factual accuracy, but also the model's ability to identify traceable evidence for each claim.

The evaluation covers 13 structured fields relevant to ADC characterization, including Model , Supported , Type , Resolution , SampleRates , Channels , ReferenceVoltage , SupplyVoltage , InputRanges , Interface , ControlPorts , Features , and SpecialFeatures .

Both models are evaluated on a dataset of 35 real-world datasheets, as detailed in Section 6.1. This evaluation set comprises three documentation categories designed to capture varying levels of ADC-related information explicitness:

- Explicit-ADC (15 components): Datasheets with clearly stated ADC specifications.

Table 6.2: QA Scoring Criteria

| Label                             | Answer Correct?   | Support Sentence Correct?   |
|-----------------------------------|-------------------|-----------------------------|
| Pass                              | Yes               | Yes                         |
| Partial Pass (Evidence correct)   | No                | Yes                         |
| Partial Pass (Traceability issue) | Yes               | No                          |
| Fail                              | No                | No                          |

- Implicit-ADC (15 components): Datasheets that suggest the presence of ADC features but do so in a vague or fragmented manner.
- Absent-ADC (5 components): Datasheets without any mention of ADC functionality.

This categorization enables robustness evaluation under diverse documentation conditions and reflects common real-world ambiguities in datasheet design.