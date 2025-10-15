# 6.1.2 Categorization for Robustness Evaluation

To facilitate a systematic analysis of model performance under different documentation conditions, we introduce a three-tier classification scheme based on the explicitness of ADC-related information within each datasheet:

- Explicit-ADC : The presence of ADC functionality is clearly stated, with explicit references to parameters such as resolution, architecture, and sampling rate (e.g., 12-bit SAR ADC).
- Implicit-ADC : The datasheet suggests the existence of ADC features, but the relevant information is vague, fragmented, or only implied rather than explicitly defined.
- Absent-ADC : The datasheet does not contain any references to ADC-related functionality.

It is important to emphasize that this categorization is employed exclusively for evaluation purposes without loss of generality of the internal modeling process. The underlying system remains constraint-oriented and domain-agnostic, consistent with the foundational philosophy of the Sysmaker framework.