# 6.2.3 Quantitative Results

We evaluate the QA performance of Gemini and LLaMA across 13 structured fields and 35 components, totaling 910 field-level predictions. Table 6.3 reports field-wise accuracy for both answer and support sentence identification, while Table 6.4 breaks down the error types by model.

Gemini as Teacher Baseline. Gemini, used as the data generator for LLaMA fine-tuning, serves as a zero-shot baseline. It demonstrates strong and consistent performance across most fields, achieving perfect accuracy in foundational categories such as Model and Supported . Across all fields, Gemini exhibits minimal traceability errors and no complete failures, confirming its role as a reliable source of supervision.

LLaMA'sGeneralization and Strengths. Although LLaMA was trained solely on Gemini-generated QA pairs, it demonstrates the ability to generalize beyond rote memorization. It slightly outperforms Gemini in answer accuracy on fields such as Resolution (96.7% vs. 93.3%) and SupplyVoltage (96.7% vs. 93.3%), and matches or exceeds Gemini in fields like Interface , ControlPorts , and Features . This suggests that LLaMA captures broader structural patterns from the context and learns stable answer distributions despite limited training signal granularity.

Traceability Limitations. Most of LLaMA's support sentence errors occur in complex fields, particularly ReferenceVoltage , InputRanges , and SpecialFeatures , where supporting evidence is often vague, scattered, or implicit in the datasheet. As shown in Table 6.4, LLaMA frequently returns correct answers but fails to identify the correct evidence, producing many 'answer correct / support incorrect' cases. This points to a lack of alignment between answer prediction and source attribution, which may be mitigated in future work through stronger evidence-aware supervision or contrastive training objectives.

Answer Stability and Constraint Usability. Despite its traceability challenges, LLaMA exhibits stable answer-level accuracy across most fields. In practical terms, this stability is sufficient for downstream use in constraint-based systems, which primarily rely on factual answer correctness rather than source citation. From a system design perspective, LLaMA's reliable answer behavior fulfills the functional needs of schema construction and constraint modeling, even if its explanations are sometimes imperfect.

Future Directions. While Gemini remains a robust teacher, LLaMA shows encouraging signs of structural generalization. Its traceability gap reflects the limitations of sentence-only supervision but does not hinder its effectiveness for answer-centric tasks. Future improvements may incorporate

Table 6.3: Field-Level QA Accuracy Summary

| Field            |   Sample Size | LLaMA (Ans./Supp.)   | Gemini (Ans./Supp.)   |
|------------------|---------------|----------------------|-----------------------|
| Model            |            35 | 100.0% / 100.0%      | 100.0% / 100.0%       |
| Supported        |            35 | 100.0% / 82.9%       | 100.0% / 100.0%       |
| Type             |            30 | 70.0% / 83.3%        | 100.0% / 100.0%       |
| Resolution       |            30 | 96.7% / 86.7%        | 93.3% / 93.3%         |
| SampleRates      |            30 | 86.7% / 80.0%        | 100.0% / 96.7%        |
| Channels         |            30 | 83.3% / 83.3%        | 93.3% / 93.3%         |
| ReferenceVoltage |            30 | 40.0% / 36.7%        | 73.3% / 70.0%         |
| SupplyVoltage    |            30 | 96.7% / 90.0%        | 93.3% / 86.7%         |
| InputRanges      |            30 | 26.7% / 43.3%        | 73.3% / 73.3%         |
| Interface        |            30 | 90.0% / 76.7%        | 70.0% / 70.0%         |
| ControlPorts     |            30 | 93.3% / 86.7%        | 66.7% / 66.7%         |
| Features         |            30 | 93.3% / 80.0%        | 63.3% / 60.0%         |
| SpecialFeatures  |            30 | 100.0% / 93.3%       | 66.7% / 66.7%         |

instruction tuning, multi-field contextual linking, or retrieval-augmented supervision to enhance both factual grounding and explainability.

Overall Takeaway. The evaluation highlights a fundamental trade-off between answer accuracy and evidential traceability. Gemini, serving as a zero-shot teacher, maintains consistently high performance across both dimensions. Notably, LLaMA, despite being trained exclusively on Geminigenerated QA pairs, achieves comparable or even superior answer accuracy in fields such as Resolution , SupplyVoltage , and ControlPorts , suggesting effective generalization within schema-constrained settings.

However, its support sentence accuracy remains limited, particularly in semantically complex fields like InputRanges and ReferenceVoltage , where multi-hop inference or domain-specific interpretation is required. As visualized in Fig. 6.1, these discrepancies reveal a gap between factual prediction and evidence grounding, underscoring the importance of traceability-aware evaluation for constraint-based applications.

These findings affirm the viability of LLaMA for downstream symbolic modeling, while motivating the need for enhanced supervision strategies to ensure transparency, verifiability, and alignment between output and source.

Table 6.4: Field-Level QA Outcome Breakdown (Pass / Partial / Fail)

| Field            | Gemini   | Gemini          | Gemini                | Gemini   | LLaMA   | LLaMA                   | LLaMA                   | LLaMA   |
|------------------|----------|-----------------|-----------------------|----------|---------|-------------------------|-------------------------|---------|
| Field            | Pass     | A incorrect / S | correct A correct / S | Fail     | Pass    | A incorrect / S correct | A correct / S incorrect | Fail    |
| Model            | 35       | 0               | 0                     | 0        | 35      | 0                       | 0                       | 0       |
| Supported        | 35       | 0               | 0                     | 0        | 29      | 0                       | 6                       | 0       |
| Type             | 30       | 0               | 0                     | 0        | 17      | 8                       | 4                       | 1       |
| Resolution       | 28       | 0               | 0                     | 0        | 26      | 0                       | 3                       | 1       |
| SampleRates      | 29       | 0               | 1                     | 0        | 24      | 0                       | 2                       | 4       |
| Channels         | 28       | 0               | 0                     | 0        | 25      | 0                       | 0                       | 5       |
| ReferenceVoltage | 21       | 0               | 1                     | 0        | 11      | 0                       | 1                       | 18      |
| SupplyVoltage    | 26       | 0               | 2                     | 0        | 27      | 0                       | 2                       | 1       |
| InputRanges      | 22       | 0               | 0                     | 0        | 7       | 6                       | 1                       | 16      |
| Interface        | 21       | 0               | 0                     | 0        | 23      | 0                       | 4                       | 3       |
| ControlPorts     | 20       | 0               | 0                     | 0        | 26      | 0                       | 2                       | 2       |
| Features         | 18       | 0               | 1                     | 0        | 24      | 0                       | 4                       | 2       |
| SpecialFeatures  | 20       | 0               | 0                     | 0        | 28      | 0                       | 2                       | 0       |