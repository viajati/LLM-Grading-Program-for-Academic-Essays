# 3.1.2 High-Level Architecture of Sysmaker

Sysmaker is designed as a modular framework that supports the end-to-end process of COTS-based embedded system design, from unstructured datasheets to verifiable and executable system configu-

rations. Its architecture is composed of several interacting modules, each responsible for a specific stage in the design and validation workflow.

- Semantic Extraction Module : This module is responsible for parsing unstructured datasheets and extracting key component characteristics into a structured, constraint-aware representation. It leverages retrieval-augmented language models and symbolic schema alignment to ensure semantic consistency and verifiability.
- Constraint Modeling and Reasoning Module : This module transforms component-level data into symbolic constraints that describe their functional, electrical, and communication properties. Supports formal reasoning about compatibility, requirement satisfaction, and behavioral assumptions between components.
- Simulation Engine : This module enables execution of behavioral models and timing/power simulations based on the extracted constraints. Supports early validation of candidate configurations in domain-specific scenarios.
- Design Space Exploration Engine : Based on the available component models and the systemlevel requirements, this module performs a systematic exploration of feasible design alternatives. Identifies valid configurations and provides recommendations for substitution or optimization.
- User Interaction Layer : This layer supports a human-in-the-loop design workflow. Designers can interact with the system via graphical interfaces or natural language queries to inspect results, refine constraints, and guide component selection.
- Fig. 3.1 illustrates the overall architecture and data flow between modules. The pipeline begins with the ingestion of datasheets, followed by semantic extraction and constraint propagation. These representations are then used to perform verification, simulation, and exploration tasks, which ultimately produce a validated system design.