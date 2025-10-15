# 1.1.1 Unstructured Datasheets and AI Limitations

COTS component datasheets present significant challenges for both human designers and machine learning systems due to their inherently unstructured and vendor-specific nature. Key technical specifications are often distributed across multiple sections, expressed using inconsistent terminology and formatting conventions, thereby requiring manual cross-referencing and expert interpretation even for basic design tasks.

From the perspective of automated processing, these inconsistencies introduce substantial obstacles to reliable information extraction. The absence of standardized semantic markup, combined with long-range contextual dependencies and fragmented descriptions, complicates the application of natural language processing (NLP) techniques. Rule-based approaches are brittle and difficult to generalize, while large language models (LLMs) relying solely on inference frequently produce hal-

lucinated or semantically invalid outputs, particularly in safety- or constraint-critical design contexts.

These limitations highlight a critical gap: the information contained in COTS datasheets, even when successfully extracted, cannot be readily transformed into structured, constraint-aware representations suitable for symbolic modeling or formal reasoning tasks. Addressing this gap is essential for enabling the reliable integration of AI technologies into system-level electronic design workflows.