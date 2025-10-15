# 6.3.3 Qualitative Error Case Study

To further examine the behavior of our JSON-schema models beyond aggregate metrics, we conducted a qualitative error analysis of all incorrect predictions made by LLaMA and Gemini. Each erroneous output was manually reviewed and categorized into one of six error types, as summarized in Table 6.8.

Error Taxonomy. We adopt a content-based classification scheme to distinguish the root causes of failure:

LLaMA Error Patterns. LLaMA exhibited 20 total errors across 13 components. The most common error type was Omission (12 cases), followed by Truncation (5 cases) and Misinterpretation (3 cases). Omission typically involved partial Model or Interface fields, especially when multiple variants or domain qualifiers were expected. For instance, in the MSPM0L2228-Q1 entry, only one model was retained in JSON despite the QA correctly listing all family variants. Similarly, Interface fields often dropped domain annotations (e.g., Digital vs. Analog), leading to semantic under-specification.

Truncation errors were concentrated in a single component ( ADS8509 ), where multiple fields, namely InputRanges , Interface , ControlPorts , Features , and SpecialFeatures , were either incomplete or entirely missing from the generated JSON. Upon inspection, we observed that the QA answer for the InputRanges field was unusually long, resulting in a prompt that likely exceeded LLaMA's decoding window or internal handling capacity. As a consequence, the model failed to continue generating the remaining fields.

Interestingly, Gemini was able to gracefully handle the same input without exhibiting any truncation behavior. This contrast highlights a notable robustness gap: Gemini appears more resilient in processing verbose or structurally deep answers within limited context budgets, possibly due to superior internal compression or reranking mechanisms. From a system design perspective, this example suggests that efficient handling of long or dense input contexts, particularly in schema-constrained generation, is an area where LLaMA could benefit from architectural or prompt-level improvements inspired by Gemini's behavior.

Gemini Error Patterns. Gemini exhibited 13 total errors, spanning a broader distribution of types. In contrast to LLaMA, Gemini's dominant error types were more evenly split: Omission (4), Misinterpretation (3), Hallucination (2), QA Fault (2), and Schema Violation (1). This reflects its robustness in structure, but increased vulnerability to semantic generalization or unsupported inference.

Hallucination occurred in components such as AD9207 , where fabricated ReferenceVoltage values were generated without grounding. Misinterpretation often involved Interface or SampleRates , where fallback heuristics led to lossy simplifications. Notably, Gemini's QA-generated answers occasionally contained errors ( QAFault ), which were faithfully copied into JSON (e.g., MAX86181 missing reference voltage).

Comparative Insight. While both models demonstrate high structural validity, their semantic vulnerabilities differ. LLaMA tends to omit fine-grained structural distinctions (e.g., domains, model variants), likely due to its decoding and copying strategies under schema constraints. Gemini, by contrast, occasionally hallucinates plausible-looking values or generalizes beyond evidence, reflecting the trade-offs of its zero-shot inference behavior.

These observations support a multi-pronged refinement strategy: schema-aware enforcement for

Figure 6.3: Distribution of Error Types for LLaMA and Gemini

<!-- image -->

LLaMA, and evidence-anchored supervision for Gemini. Representative examples of each error type are discussed below.

To better illustrate the qualitative differences between the two models, we plot the distribution of error types in Fig. 6.3. LLaMA exhibits a high concentration of Omission and Truncation errors, often failing to reproduce answers when QA inputs are excessively long or semantically fragmented. This is particularly evident in components like ADS8509 , where the model fails to output several fields after encountering a long InputRanges answer.

In contrast, Gemini shows a wider spread of error types. While its JSON outputs are structurally more stable (fewer truncations), it suffers from Hallucination and QA Fault , where unsupported information is introduced or QA responses deviate from ground truth. These errors reflect Gemini's tendency to overgeneralize or infer beyond textual evidence, which, while beneficial in fluent text generation, can lead to subtle inaccuracies in constrained tasks.