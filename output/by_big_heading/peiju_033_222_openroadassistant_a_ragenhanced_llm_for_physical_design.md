# 2.2.2 OpenROAD-Assistant: A RAG-Enhanced LLM for Physical Design

OpenROAD-Assistant [SWK + 24] is an open-source, RAG-enhanced language model designed to assist with physical design automation in integrated circuits. Built to operate within the OpenROAD ecosystem, the model integrates a structured retrieval database with adapter-based fine-tuning to support tasks such as design rule interpretation and script generation. To further align retrieved context with model output, OpenROAD-Assistant incorporates RAFT, allowing it to achieve high performance in domain-specific question answering and code generation, even under limited training data and computational resources.

While OpenROAD-Assistant is tailored to EDA workflows and focuses on generating tool-specific scripts, it exemplifies the broader potential of RAG-based LLMs in engineering domains. In contrast, our study adopts the underlying principle of RAFT-contextual grounding-while applying it to

COTS component datasheets, aiming not to generate scripts but to construct symbolic, constraintaware representations of component behavior. These representations support downstream tasks such as feature modeling, semantic querying, and system-level reasoning.

OpenROAD-Assistant thus serves as a compelling proof-of-concept for the viability of RAG architectures in domain-specific, data-scarce settings, and informs our own application of RAG toward structured abstraction and constraint modeling in hardware design.