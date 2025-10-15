# 4.2 Model Selection Rationale

To balance performance, controllability, and cost, we adopt a hybrid LLM strategy: Gemini [TAB + 23] is used for training data generation, while LLaMA [GDJ + 24] is used for downstream deployment.

Gemini, a commercial foundation model, is selected for its accessible and stable API, high accuracy in field-specific QA tasks, and robust instruction adherence. In contrast to other proprietary models such as OpenAI's ChatGPT, Gemini offers a free-tier API with sufficient reliability for largescale automated supervision. This makes it particularly suitable for generating both QA pairs and structured JSON annotations used in downstream fine-tuning, without introducing substantial cost or integration barriers.

Figure 4.1: Overview of the dual-stage inference pipeline. The left pipeline uses Gemini for QA and JSON generation, while the right pipeline uses fine-tuned LLaMA for local inference.

<!-- image -->

In contrast, LLaMA is selected for its openness, fine-tuning flexibility, and low deployment overhead. We fine-tune the unsloth/llama-3-8b-bnb-4bit model using Gemini-generated supervision to enforce domain-specific constraints and reduce hallucination. Its compact memory footprint enables fast, local inference without reliance on external APIs or commercial services.

This design follows a 'distill-and-deploy' paradigm: Gemini serves as a high-quality oracle for bootstrapping supervision, while LLaMA replicates this behavior after fine-tuning. Our strategy is conceptually aligned with the Self-Instruct framework [WKM + 22], which leverages powerful models to guide the adaptation of smaller, controllable models via instruction tuning.