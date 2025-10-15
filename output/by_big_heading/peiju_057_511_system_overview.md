# 5.1.1 System Overview

The Gemini-based pipeline follows a two-stage inference architecture designed to extract structured component information from unstructured datasheet content. The system takes as input a datasheet image (typically a JPEG file of the Overview or Key Features section) and applies a sequence of field-specific queries to extract targeted answers, as illustrated in Fig. 5.1.

In the first stage, a fixed set of queries is issued to Gemini. These queries correspond to fields in the target JSON schema, such as:

- What is the model name of this component?
- Does this component explicitly support ADC functionality?

Figure 5.1: System overview of the Gemini-based pipeline. Field-level queries are issued to Gemini using a datasheet image as context. Answers are synthesized into structured JSON through a second Gemini stage.

<!-- image -->

- What is the ADC resolution (in bits)?
- What is the power supply voltage range?

Gemini processes each query individually, using the input image as visual context. The answers are collected and cleaned through a lightweight postprocessing pipeline to normalize units and ensure schema compliance.

In the second stage, the set of field-level answers is passed to a second Gemini prompt, which synthesizes a complete JSON object. This prompt follows the structure of the constraint-aware schema described in Chapter 4, including fallback rules for missing values (e.g., returning "Unknown" when information is unspecified).

The final output is a schema-aligned JSON object that can be consumed by downstream tools such as Sysmaker for constraint validation and symbolic reasoning. The two-round structure allows for modular debugging and better interpretability, as each intermediate answer can be evaluated independently.