# 3.1.1 Motivation and Design Objectives

Although traditional Electronic Design Automation (EDA) tools have made significant progress in supporting IC and field-programmable gate array (FPGA) workflows, they remain limited in addressing the specific challenges of embedded system development that rely on COTS components. In particular, the lack of formal and machine-readable descriptions for such components results in a

heavy dependence on manual interpretation of datasheets and ad hoc design practices.

Conventional schematic capture tools typically operate at the graphical or netlist level, without incorporating semantic understanding of component functionality. As a result, they do not enforce compatibility checks beyond the constraints of basic electrical rules. This places a considerable cognitive burden on designers, who must ensure that the behavioral, electrical, and protocol-level requirements of heterogeneous components are satisfied throughout the design process.

Recent developments in generative AI and natural language interfaces have enabled new forms of design interaction. However, these models are generally inference-based and operate without formal grounding, which limits their ability to guarantee the functional correctness or safety of generated designs. For embedded systems, correctness is a fundamental requirement that must precede any optimization efforts related to performance, energy, or cost.

The Sysmaker framework is designed in response to these observations. Its architectural principles emphasize the following objectives:

- Correctness : All generated designs should be verifiable against symbolic representations of logical and physical constraints derived from the component documentation.
- Explainability : The system must provide transparent reasoning paths that justify design decisions, enabling traceability and post-hoc analysis.
- Human-in-the-loop : Rather than fully automating the design process, the framework supports interactive workflows that allow designers to guide, inspect, and refine system architectures incrementally.

By integrating retrieval-augmented language models with constraint-aware symbolic representations, Sysmaker aims to establish a bridge between unstructured datasheet content and verifiable design artifacts. This enables systematic reasoning about component selection, functional matching, and configuration validation, laying a foundation for simulation, verification, and design space exploration in COTS-based embedded systems.