# 1.1.3 Overview-Driven Semantic Extraction

Akey observation motivating this research is that many COTS datasheets present a concentrated summary of functional and electrical characteristics in the 'Overview' or 'Key Features' section, typically located on the first page. This section often encapsulates critical semantic information-such as voltage levels, supported interfaces, signal types, and usage constraints-that are otherwise dispersed throughout the document.

Leveraging this high-density semantic anchor, this thesis proposes a semantic extraction pipeline

tailored for constraint-aware modeling. Instead of employing a retriever-based architecture, our method adopts a fixed-context design in which the entire Overview page serves as the sole input for all downstream predictions. A LLM is used to answer field-specific questions directly from this context, producing both concise answers and their corresponding support sentences. These results are then structured into schema-conformant JSON representations by a second-stage model trained to generate structured outputs aligned with the defined schema.

By transforming high-level natural language descriptions into formal, machine-usable constraints, this pipeline bridges the gap between unstructured datasheet documentation and symbolic design automation workflows. The resulting outputs are directly consumable by constraint modeling frameworks such as Sysmaker, enabling scalable, verifiable integration of COTS components into embedded system design processes.