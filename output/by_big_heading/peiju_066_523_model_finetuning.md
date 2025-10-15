# 5.2.3 Model Fine-Tuning

This section details the fine-tuning procedure for the two-stage LLaMA pipeline introduced in Chapter 4. The goal is to train (1) QA-LLaMA for field-level information extraction and (2) JSON-LLaMA for structured JSON synthesis, using a combination of general-purpose and domain-specific supervision. The fine-tuning process adopts the unsloth implementation of LLaMA-3 8B, with LoRA (Low-Rank Adaptation) for efficient training on consumer-grade GPUs.

Base Model and Library. The base model is LLaMA-3 8B, loaded through the unsloth framework with 4-bit quantization and bfloat16 support. All experiments are conducted on a single NVIDIA RTX 4090 GPU with 24GB VRAM. LoRA modules are applied to attention and feedforward layers, with configuration:

- LoRA rank: 32, alpha: 8, dropout: 0.1 · Target modules: q\_proj , k\_proj , v\_proj , o\_proj , gate\_proj , up\_proj , down\_proj · Training: Learning rate = 2e-4, gradient accumulation = 8, batch size = 1-2

Phase 1 - QA-LLaMA Fine-Tuning. QA-LLaMA is trained to answer field-specific technical questions extracted from datasheet text. The training corpus is composed of QA pairs generated via Gemini, each containing a question (e.g., 'What is the ADC resolution?'), a text context (typically the overview section), and a factual answer.

Training begins with initialization on the SQuAD v2 dataset, enabling the model to learn concise, non-hallucinated responses. The second stage of fine-tuning uses the Gemini-generated QA dataset described in Section 5.2.2, enforcing fallback behavior and grounding answers in explicit datasheet content.

Phase 2 - JSON-LLaMA Fine-Tuning. The JSON-LLaMA model generates full structured JSON outputs based on schema-aligned prompts and partial field context. Each training instance consists of a synthetic context (constructed from field-level QA results) and a supervision target in the form of a complete JSON object.

Like QA-LLaMA, the JSON model is first exposed to the SQuAD dataset to establish instructionfollowing patterns. It is then trained on Gemini-synthesized JSON records to learn schema formatting, data typing, and structural alignment.

Data Distribution and Bias Mitigation. An important observation during training was a tendency to overpredict ADC.Supported: true , due to the predominance of ADC-enabled components in the dataset. To counteract this, a curated set of non-ADC components was introduced, and their entries were oversampled to improve balance. This correction significantly reduced false positives and improved support field accuracy.

Two-Stage Fine-Tuning Strategy. Both QA-LLaMA and JSON-LLaMA follow the same twophase fine-tuning strategy:

1. Stage 1: Train on the SQuAD v2 dataset to encourage concise, factual response patterns and prevent hallucination.
2. Stage 2: Fine-tune on custom Gemini-generated data to adapt to the domain of electronic component datasheets.

This design decouples language modeling from domain-specific reasoning, allowing each model to first learn universal QA behavior before specializing in schema-bound inference.

Evaluation During Training. Model performance is assessed using held-out datasheets with known ground truth. For QA-LLaMA, we compute exact match accuracy and compare support sentences.

For JSON-LLaMA, we evaluate schema compliance, type correctness, fields.

This setup enables both models to generalize reliably while adhering strictly to the structured representations required for symbolic constraint modeling.