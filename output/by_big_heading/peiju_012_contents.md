# Contents

| Abstract (Chinese)   | Abstract (Chinese)   | Abstract (Chinese)                                                        | Abstract (Chinese)                                                                                                                                        | i    |
|----------------------|----------------------|---------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|------|
| Abstract             | Abstract             | Abstract                                                                  | Abstract                                                                                                                                                  | ii   |
| Acknowledgments      | Acknowledgments      | Acknowledgments                                                           | Acknowledgments                                                                                                                                           | iii  |
| Contents             | Contents             | Contents                                                                  | Contents                                                                                                                                                  | iv   |
| List of Figures      | List of Figures      | List of Figures                                                           | List of Figures                                                                                                                                           | viii |
| List of Tables       | List of Tables       | List of Tables                                                            | List of Tables                                                                                                                                            | ix   |
| List of Listings     | List of Listings     | List of Listings                                                          | List of Listings                                                                                                                                          | x    |
| 1 Introduction       | 1 Introduction       | 1 Introduction                                                            | 1 Introduction                                                                                                                                            | 1    |
|                      | 1.1                  | Motivation . . . . . . . . . . .                                          | . . . . . . . . . . . . . . . . . . . . . . . . . . . .                                                                                                   | 1    |
|                      |                      | 1.1.1                                                                     | Unstructured Datasheets and AI Limitations . . . . . . . . . . . . . . . . .                                                                              | 1    |
|                      |                      | 1.1.2                                                                     | Gaps in Constraint-Aware Representations . . . . . . . . . . . . . . . . .                                                                                | 2    |
|                      |                      | 1.1.3                                                                     | Overview-Driven Semantic Extraction . . . . . . . . . . . . . . . . . . . .                                                                               | 2    |
|                      |                      | 1.1.4                                                                     | From Heuristics to Semantic Reasoning . . . . . . . . . . . . . . . . . . .                                                                               | 3    |
|                      | 1.2                  | Contributions . . . .                                                     | . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .                                                                                         | 4    |
|                      | 1.3                  | Thesis Organization . . .                                                 | . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .                                                                                             | 5    |
| 2                    | Related Work         | Related Work                                                              | Related Work                                                                                                                                              | 7    |
|                      | 2.1                  | Information Extraction and Semantic Modeling of Electronic Components . . | . . .                                                                                                                                                     | 7    |
|                      |                      | 2.1.1                                                                     | Efficient Design Rule Checking Script Generation via Key Information Ex- traction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . | 8    |
|                      |                      | 2.1.2                                                                     | FASCINET . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .                                                                              | 8    |

| 2.2                                               | LLMs and Contextual Learning in Engineering Domains . . .   | . . . . . . .                                                             |   9 |
|---------------------------------------------------|-------------------------------------------------------------|---------------------------------------------------------------------------|-----|
|                                                   | 2.2.1                                                       | Context-Aware Paradigms for Technical Document Understanding .            |   9 |
|                                                   | 2.2.2                                                       | OpenROAD-Assistant: A RAG-Enhanced LLM for Physical Design                |  10 |
|                                                   | 2.2.3                                                       | Comparison of Proprietary and Open LLMs for Technical Tasks . .           |  11 |
| 2.3                                               | Symbolic Constraint Modeling in System Design               | . . . . . . . . . . . . . .                                               |  12 |
|                                                   | 2.3.1                                                       | Representative Symbolic Modeling Frameworks . . . . . . . . . .           |  12 |
|                                                   | 2.3.2                                                       | Polymorphic Blocks . . . . . . . . . . . . . . . . . . . . . . . . .      |  13 |
| 3 System Overview                                 | 3 System Overview                                           | 3 System Overview                                                         |  14 |
| 3.1                                               | Sysmaker Framework Architecture .                           | . . . . . . . . . . . . . . . . . . . . .                                 |  14 |
|                                                   | 3.1.1                                                       | Motivation and Design Objectives . . . . . . . . . . . . . . . . . .      |  14 |
|                                                   | 3.1.2                                                       | High-Level Architecture of Sysmaker . . . . . . . . . . . . . . . .       |  15 |
|                                                   | 3.1.3                                                       | Deduction-Based Workflow . . . . . . . . . . . . . . . . . . . . .        |  16 |
| 3.2                                               |                                                             | Semantic Extraction Module in the Sysmaker Pipeline . . . . . . . . . . . |  18 |
|                                                   | 3.2.1                                                       | Functional Role of Datasheet-to-Semantic Extraction . . . . . . . .       |  18 |
|                                                   | 3.2.2                                                       | Module Interface and Integration Points . . . . . . . . . . . . . . .     |  19 |
|                                                   | 3.2.3                                                       | Design Principles . . . . . . . . . . . . . . . . . . . . . . . . . . .   |  20 |
| Technical Approach                                | Technical Approach                                          | Technical Approach                                                        |  22 |
|                                                   | 4.1 Problem Definition                                      | . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .               |  22 |
|                                                   | 4.2 Model Selection Rationale                               | . . . . . . . . . . . . . . . . . . . . . . . . . .                       |  23 |
| 4.3                                               | Dual-Model Pipeline Overview .                              | . . . . . . . . . . . . . . . . . . . . . . .                             |  24 |
| 4.4                                               | Semantic JSON Schema Construction .                         | . . . . . . . . . . . . . . . . . . .                                     |  25 |
| 4.5                                               | Model Behavior Control                                      | . . . . . . . . . . . . . . . . . . . . . . . . . . .                     |  26 |
| 4.6 Retrieval-Augmented Foundation Implementation | 4.6 Retrieval-Augmented Foundation Implementation           | 4.6 Retrieval-Augmented Foundation Implementation                         |  30 |
| 5.1                                               | Gemini-Based Pipeline .                                     | . . . . . . . . . . . . . . . . . . . . . . . . . . .                     |  30 |
|                                                   | 5.1.1                                                       | System Overview . . . . . . . . . . . . . . . . . . . . . . . . . . .     |  30 |
|                                                   | 5.1.2                                                       | Datasheet Chunk Extraction . . . . . . . . . . . . . . . . . . . . .      |  32 |
|                                                   | 5.1.3                                                       | Fieldwise Querying . . . . . . . . . . . . . . . . . . . . . . . . . .    |  33 |
| 5.1.4 Two-Round JSON Synthesis                    | 5.1.4 Two-Round JSON Synthesis                              | . . . . . . . . . . . . . . . . . . . . .                                 |  33 |

|              | 5.1.5                              | Output Validation and Inference Flow                                          | 35   |
|--------------|------------------------------------|-------------------------------------------------------------------------------|------|
| 5.2          | LLaMA-Based Pipeline . .           | . . . . . . . . . . . .                                                       | 36   |
|              | 5.2.1                              | System Overview . . . . . . . . .                                             | 36   |
|              | 5.2.2                              | Training Data Construction                                                    | 38   |
|              | 5.2.3                              | Model Fine-Tuning . . . . . . . .                                             | 40   |
|              | 5.2.4                              | Inference Pipeline . . . . . . . .                                            | 42   |
| 5.3          | Integration with Sysmaker          | . . . . . . . .                                                               | 43   |
| 5.4          | Development Environment            | . . . . . . . .                                                               | 46   |
| 5.5          | Comparison of Pipelines .          | . . . . . . . .                                                               | 48   |
| 6            | Evaluation                         | Evaluation                                                                    | 50   |
| 6.1          | Datasets . . . . . . . . . . . . . | . . . . .                                                                     | 50   |
|              |                                    |                                                                               | 50   |
|              | 6.1.1 6.1.2                        | Selection Criteria . . . . . . . . . Categorization for Robustness Evaluation | 51   |
|              | 6.1.3                              | Dataset Distribution . . . . . . .                                            | 51   |
|              |                                    | Evaluation . .                                                                |      |
| 6.2          | QA-Model .                         | . . . . . . . .                                                               | 51   |
|              | 6.2.1                              | Evaluation Setup . . . . . . . . .                                            | 52   |
|              | 6.2.2                              | Scoring Criteria . . . . . . . . . .                                          | 53   |
|              |                                    | .                                                                             | 56   |
|              | 6.2.4                              | Error Case Study . . . . . . . .                                              |      |
| 6.3          | JSON-Schema Model Evaluation .     | . . . .                                                                       | 59   |
|              | 6.3.1                              | Evaluation Setup and Metrics . .                                              | 59   |
|              | 6.3.2                              | Quantitative Results and Analysis                                             | 61   |
|              | 6.3.3                              | Qualitative Error Case Study . . .                                            | 63   |
| 7            | Conclusions and Future Work        | Conclusions and Future Work                                                   | 68   |
| 7.1          | Conclusions . . . . . . .          | . . . . . . . . .                                                             | 68   |
| 7.2          | Future Work . . . .                | . . . . . . . . . . . .                                                       | 69   |
| Bibliography | Bibliography                       | Bibliography                                                                  | 70   |