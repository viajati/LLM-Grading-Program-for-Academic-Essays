# 5.5 Comparison of Pipelines

To evaluate the relative merits of the two implemented inference pipelines-Gemini-based synthesis and LLaMA-based generation-we compare them across five key dimensions: openness and deployment feasibility, inference stability, controllability, computational cost, and long-term adaptability.

The LLaMA-based approach offers an open-source, fully deployable pipeline with complete control over training and inference behavior. Once fine-tuned, it produces deterministic, schema-aligned outputs without hallucinations. However, its output stability can be sensitive to subtle variations in input format, and model tuning is required to adapt to new domains or schema changes.

In contrast, the Gemini-based pipeline relies on API access to proprietary models hosted by Google. It does not require local training and exhibits consistent stability and reliability even on ambiguous or loosely structured datasheets. While Gemini's behavior improves over time as the model evolves, it introduces external dependency, limits reproducibility, and cannot be self-hosted for privacy-critical applications.

As shown in Table 5.2, the LLaMA pipeline excels in controllability and long-term cost-efficiency, while Gemini offers superior stability and zero-maintenance adaptability. This trade-off between controllability and convenience reflects a broader tension between open-source autonomy and APIdriven usability.

In summary, the LLaMA-based pipeline is ideal for scenarios demanding full control, cost-efficiency, and self-hosted deployment. On the other hand, Gemini offers a fast and reliable solution suitable for prototyping and production environments where model upkeep is offloaded to the provider. Depending on application priorities such as privacy, cost, or ease of use, either method may be preferable.

Table 5.2: Comparison of Gemini and LLaMA Inference Pipelines

| Dimension                 | LLaMA-Based Inference                                                                                      | Gemini-Based Synthesis                                                               |
|---------------------------|------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------|
| Openness and Deploy- ment | Fully open-source; supports on- premise deployment and model customization.                                | Proprietary model; requires Google API and internet access. Cannot be self-hosted.   |
| Inference Stability       | High accuracy with precise schema alignment. May be less robust to noisy or ambiguous inputs.              | Highly stable across various in- put qualities; graceful handling of uncertainty.    |
| Controllability           | Fully controllable via prompt de- sign and training data. Fine- tuned to conform to strict output schemas. | Controllable through prompt en- gineering, but behavior may vary with model updates. |
| Computation and Cost      | Trained in under 1 hour on a sin- gle RTX 4090 GPU; inference incurs no cost.                              | No training required, but incurs per-query cost and potential rate limits.           |
| Adaptability Over Time    | Static unless re-trained; requires manual updates to adapt to new formats or tasks.                        | Automatically benefits from upstream model improvements without retraining.          |

Figure 5.5: Qualitative radar plot comparing Gemini and LLaMA pipelines across five dimensions. Scores are based on implementation experience.

<!-- image -->