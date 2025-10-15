# 6.2.4 Error Case Study

Although both models were evaluated under the same framework, this error analysis focuses exclusively on LLaMA. Gemini, serving as the zero-shot teacher in our training pipeline, is not expected to be flawless; as observed in Section 6.1 and Fig. 6.1, it exhibits a small number of imperfect predictions, particularly in complex fields such as InputRanges or ReferenceVoltage . However, its overall behavior remains stable, accurate, and traceable, fulfilling its role as a reliable supervision source. In contrast, LLaMA presents a broader spectrum of errors that reveal valuable insights into generalization dynamics and constraint-sensitive failure patterns.

To gain a deeper understanding of LLaMA's limitations, we conducted a qualitative analysis of incorrect predictions across the 35-component evaluation set. Each error was manually categorized based on its root cause. Our goal was to identify recurring failure modes and assess their potential impact on downstream constraint modeling.

Error Taxonomy. Table 6.5 summarizes the six major error categories identified in the study. These categories provide a conceptual framework for analyzing the model's behavior across fields and components.

Representative Cases. Several patterns emerged during our analysis:

- In MAX86181 , the model misinterpreted the analog input current limit ( ± 900 nA) as the InputRanges , which expects a voltage range. This highlights the model's difficulty in differentiating between current and voltage domains.

Table 6.5: Taxonomy of LLaMA QA Errors

| Error Type                 | Description                                                                                                                                                                                   |
|----------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Hallucination              | The model generates a value that does not appear anywhere in the datasheet and cannot be inferred from the surround- ing context. Common in fields such as InputRanges and ReferenceVoltage . |
| Semantic Misinterpretation | The model misinterprets the functional role of information, e.g., mistaking supply voltage ( VDD ) for reference voltage, or confusing GPIO channels with ADC inputs.                         |
| Traceability Error         | The model produces a correct answer but fails to cite a valid support sentence, making verification impossible. Often seen as 'Not mentioned' support.                                        |
| Incomplete Answer          | The model replies conservatively with Unknown despite con- textual cues (e.g., ADC type implied by block diagram or architectural hints).                                                     |
| Formatting Error           | Output does not conform to the expected JSON schema. For instance, using a string instead of an empty list for InputRanges .                                                                  |
| Over-interpretation        | The model infers a feature or capability (e.g., OffsetCalibration ) based on vague or indirect phras- ing, without direct evidence.                                                           |

LLaMA Answer LLaMA Support Gemini Answer Gemini Support

Figure 6.1: Field-Level QA Accuracy Comparison: LLaMA vs Gemini

<!-- image -->

- In MSPM0G3519 , the InputRanges field was hallucinated as 0-4095 analogValue , likely inferred from a 12-bit resolution. While the guess may be statistically plausible, it lacks textual grounding and violates traceability principles.
- In STM32C051C6 , the model incorrectly predicted a SampleRates value of 0.4 SPS, with no supporting sentence and an obviously incorrect unit. This reflects both hallucination and formatting issues.
- In ADC122S706 , the model predicted the Type as 'SAR' despite no such keyword appearing in the datasheet. The answer may reflect naming convention intuition, but lacks evidence, thus breaking traceability.
- For TCA9554A and other non-ADC components, the model correctly outputs Supported = false and marks the support as 'Not mentioned.' This behavior follows training guidance but suggests an area for improvement: future versions could distinguish between 'irrelevant field' and 'undocumented value' to enhance transparency.
- In ADC084S021 , the model misinterpreted pin names such as IN1 or IN4 as numerical voltage ranges for InputRanges , demonstrating semantic role confusion and an inability to distinguish naming from quantity.
- In MAX30112 , the ReferenceVoltage was hallucinated from an unrelated LED voltage, showcasing the model's tendency to overgeneralize electrical roles.
- In AD9207 , several values including ReferenceVoltage and InputRanges were fabricated despite no supporting information, and the model provided specific numbers (e.g., ± 2.5 V) with no textual basis, leading to critical hallucinations.

Impact on Constraint Modeling. While many of these errors may be acceptable in general-purpose QA systems, they present risks in constraint-driven environments. Hallucinated values or misattributions can introduce invalid assumptions in downstream symbolic modeling. Additionally, traceability errors compromise the transparency and verifiability that are crucial for engineering and certification use cases.

Implications for Future Work. To improve reliability and traceability, we suggest the following enhancements:

- Trace-aware Supervision: Ensure that each predicted answer is explicitly anchored to a valid support sentence during training.
- Multi-hop QA or Retrieval-Augmented Inference: Enable the model to reason across multiple supporting spans to validate and cross-check outputs.
- Schema-Aware Output Constraints: Enforce strict adherence to output schema (e.g., list types, valid ranges) at both training and inference stages.
- Fine-Grained Support Classification: Move beyond binary 'mentioned/not mentioned' to more expressive evidence types such as 'irrelevant,' 'structurally implied,' or 'explicitly absent.'

These improvements would help bridge the gap between answer correctness and evidential alignment, enabling better integration with constraint-aware systems like Sysmaker.