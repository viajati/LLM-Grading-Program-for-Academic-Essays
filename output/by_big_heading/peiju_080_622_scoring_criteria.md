# 6.2.2 Scoring Criteria

To evaluate the QA models in a traceability-aware manner, we adopt a two-dimensional scoring scheme that jointly considers the correctness of the answer and the validity of its supporting evidence. Each field-level response is classified into one of four outcome categories, as shown in Table 6.2.

This classification enables a fine-grained analysis of model behavior, distinguishing between factual inaccuracies and evidence localization failures. For example, a model may correctly infer that a component supports a 12-bit SAR ADC, yet cite an unrelated sentence, suggesting a traceability gap rather than a reasoning error.

For components in the Absent-ADC category, i.e., those that do not include any ADC-related functionality, we restrict evaluation to only two fields: Model and Supported . This reflects the constraintoriented logic of our system: if a component does not support ADC, downstream extraction of ADC parameters is logically and functionally irrelevant. This selective evaluation ensures conceptual consistency while reducing unnecessary annotation overhead.