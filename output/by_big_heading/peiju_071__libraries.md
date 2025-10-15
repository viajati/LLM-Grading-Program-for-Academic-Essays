# • Libraries:

- torch 2.3.0, transformers 4.42.4

- peft 0.11.1, unsloth 2024.7

- pdfplumber 0.11.6 for text extraction from PDFs

- sentence-transformers 3.0.1, faiss 1.7.2 for optional retrieval modules

transformers

4.42.4, along

Figure 5.4: Translation from structured JSON outputs to symbolic components in Sysmaker. The extracted features (e.g., HasMux , MuxInputCount , ControlPorts ) are mapped to symbolic parameters and constraint connections.

<!-- image -->

All training and inference scripts were executed in a controlled Conda environment with pinned dependencies to ensure reproducibility across runs.

Training Efficiency. Thanks to the use of LoRA parameter-efficient fine-tuning and 4-bit quantized loading via Unsloth, both QA-LLaMA and JSON-LLaMA models were fine-tuned within a single session on the RTX 4090 GPU. Each phase of fine-tuning (Phase 1 and Phase 2) completed in under one hour, showcasing the efficiency of the pipeline and its feasibility for local deployment without requiring multi-GPU or distributed infrastructure.