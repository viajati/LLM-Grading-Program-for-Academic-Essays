# 4.1 Problem Definition

Automated extraction of component specifications from datasheets remains a fundamental yet unresolved challenge in EDA. Datasheets, although authoritative sources of technical information, are often long, unstandardized documents characterized by inconsistent formatting, varied terminology, and heterogeneous structures across manufacturers and device families.

This study focuses on the structured extraction of constraint-aware, semantically meaningful representations from such unstructured datasheet content. In particular, we target two highinformation-density sectionsOverview and Key Features -as the primary input sources. These sections are typically designed to summarize the core capabilities of the component and frequently encapsulate critical electrical and functional specifications in a condensed textual format.

Several challenges emerge in this context:

- Format and linguistic variability : Different vendors employ diverse layouts and terminolo-

gies, even for components with similar functions.

- Limitations of traditional parsing and LLM-only approaches : Rule-based extraction methods often fail due to a lack of structural regularity, while purely generative LLM approaches tend to overfit, generate hallucinated values, or struggle with aligning field-specific outputs to grounded context.

To address these challenges, we formulate the task as a semantic parsing problem: the goal is to extract structured key-value representations aligned with a predefined JSON schema from selected portions of the datasheet.

- Input : A chunk of text extracted from the Overview and Key Features sections of a datasheet.
- Output : A structured JSON object describing technical fields such as ADC resolution, power supply range, or SPI configuration.

The design requirements guiding this task are as follows:

- No hallucination : Only explicitly stated information should appear in the output.
- Field-specific precision : Each output field must be accurately mapped to the corresponding technical concept in the text.
- Constraint compatibility : The resulting representation must support downstream integration with constraint solvers and symbolic reasoning engines.