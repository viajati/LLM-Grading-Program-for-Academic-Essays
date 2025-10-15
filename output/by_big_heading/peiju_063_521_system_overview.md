# 5.2.1 System Overview

To support controllable, constraint-aware extraction of component specifications, we design a twostage multi-model pipeline using LLaMA-based models. This pipeline serves as a trainable alternative to the Gemini inference system, offering full offline deployability and customizable behavior. We decouple the information extraction task into two distinct sub-problemsfield-specific answer retrieval and structured output synthesis -and train a dedicated model for each.

Fig. 5.2 illustrates the system architecture. The pipeline begins with data construction , where we leverage gemini-2.0-flash to generate high-quality supervision data. Given a datasheet overview image and a set of field-level queries, Gemini produces question-answer (QA) pairs along with sentencelevel evidence. These answers are subsequently converted into schema-aligned JSON objects using a second Gemini pass. Importantly, Gemini is used here only as a data generator; it is not involved in model inference.

The constructed dataset supports two fine-tuning stages:

- QA-LLaMA : This model is fine-tuned on Gemini-generated field-specific QA pairs. It learns to answer technical questions. For example, 'What is the ADC resolution?' with short, grounded, and factual responses. This model is responsible for extracting the correct values from the datasheet context.

Figure 5.2: Overview of the LLaMA fine-tuning pipeline. Gemini is used as a data source to generate QA pairs and structured JSON examples. Two independent LLaMA models are trained for QA and schema generation, respectively.

<!-- image -->

- JSON-LLaMA : This model is fine-tuned on the JSON outputs derived from QA answers. Rather than learning to extract values from raw text, it focuses on composing a complete, type-safe JSON object from a set of given answers. By using only answer-level inputs, the model learns how to assemble well-structured schema-conforming outputs, delegating factual correctness to the QA model.

This separation of concerns enhances interpretability and modularity. By training QA-LLaMA to perform accurate field extraction and JSON-LLaMA to generate structurally valid outputs, each model can be optimized independently. Errors in one stage can be isolated and diagnosed without interfering with the other.

Overall, this constitutes a multi-model architecture : each model has its own training objective, parameter set, and inference behavior. This design differs from multi-task approaches that share a common backbone, and is better suited for structured domains with strict output constraints, such as hardware datasheet parsing.