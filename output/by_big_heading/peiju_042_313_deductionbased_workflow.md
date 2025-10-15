# 3.1.3 Deduction-Based Workflow

A central aspect of Sysmaker's design is its reliance on a deduction-based workflow, which emphasizes semantic consistency, symbolic representation, and formal verifiability. In contrast to purely

Figure 3.1: High-level architecture of the Sysmaker framework.

<!-- image -->

inference-driven approaches that operate on statistical correlations, Sysmaker grounds its reasoning in explicit constraints derived from component specifications. This allows the system to make principled decisions that are explainable and formally analyzable.

The workflow begins with the semantic extraction of functional and operational attributes from unstructured datasheets. These attributes are encoded in a schema-aligned format that captures both structural information (such as supported communication protocols or pin configurations) and behavioral constraints (such as voltage ranges, timing parameters, or interrupt capabilities). Each component is thus modeled not just as a schematic symbol, but as a semantic entity equipped with constraintaware metadata.

These symbolic representations are then propagated throughout the system configuration. Rather than selecting a single design instance, the system maintains a symbolic search space of potential configurations, each subject to a set of satisfiability conditions. This enables the system to reason about component compatibility, propagate constraints to infer missing information, and validate partial or complete designs against formal correctness criteria. Moreover, Sysmaker can generate traceable explanations when a design fails verification, highlighting the specific constraint violations or mis-

matches that occur.

The deduction-based workflow also facilitates interactive, human-in-the-loop design exploration. Designers can iteratively refine their intent-through schematic edits, textual queries, or domainspecific constraint languages-and receive immediate feedback grounded in symbolic reasoning. This ensures that all proposed modifications remain semantically consistent with existing design knowledge, thereby reducing the risk of invalid or unexplainable design choices.

By organizing design knowledge in terms of constraints rather than latent features, Sysmaker supports transparent interaction and robust compositional reasoning. This provides a foundation for integrating generative techniques into embedded system workflows while preserving the rigor and traceability expected in engineering practice.