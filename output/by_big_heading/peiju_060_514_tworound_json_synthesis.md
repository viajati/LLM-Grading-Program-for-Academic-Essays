# 5.1.4 Two-Round JSON Synthesis

In the second stage of the Gemini pipeline, we synthesize a complete schema-compliant JSON object using only the field-specific evidence obtained from the first round of queries. This approach enables interpretable, constraint-aligned generation while preserving traceability to the original datasheet.

Each field query in the first round yields one or more supporting sentences from the datasheet image. These sentences are aggregated into a structured block of text, grouped by field, and inserted into a second Gemini prompt. The prompt begins with a task instruction that defines the expected output format, fallback rules, and typing constraints (see Appendix A). It then presents the model name and all collected field-wise evidence under a clearly marked Context section.

The second Gemini call is responsible for synthesizing a complete JSON object that adheres to the

Table 5.1: Schema fields and their associated natural language queries.

| Field            | Query                                                                                             |
|------------------|---------------------------------------------------------------------------------------------------|
| Model            | What is the component model name (It may be more than one, return all)?                           |
| Type             | What is the ADC architecture or type (e.g., SAR, Delta- Sigma)?                                   |
| Resolution       | What is the ADC resolution, in bits, used by this device?                                         |
| SampleRates      | What sampling rate(s) are supported by the ADC, and at what resolutions?                          |
| Channels         | How many analog input channels does the ADC support?                                              |
| ReferenceVoltage | What reference voltage values are supported by this device?                                       |
| SupplyVoltage    | What supply voltage range(s) are required for the ADC to op- erate?                               |
| InputRanges      | What analog input voltage ranges are supported by the ADC?                                        |
| Interface        | What digital interface protocol does the device use (e.g., SPI, I2C)?                             |
| ControlPorts     | Which control pins are used for conversion, selection, or clock triggering?                       |
| Features         | What are the structural features of the ADC (e.g., MUX, mul- tiple cores, simultaneous sampling)? |
| SpecialFeatures  | List any additional special ADC-related features that are em- phasized.                           |

schema introduced in Chapter 4. The model is explicitly instructed to use only the evidence provided, avoid guessing, and return Unknown or null when the context lacks a complete specification-that is, a clearly stated value or type, such as '2-channel ADC' or '12-bit resolution.' This conservative strategy ensures traceability and prevents hallucination. This stage is critical for aligning the model's output with downstream requirements, including symbolic constraint evaluation and schema validation.

```
input: Datasheet image I , Field query list Q output: Validated JSON object J 1 F ←{} ; 2 foreach q ∈ Q do 3 Sq ← ASKGEMINI ( I , q ) ; 4 F [ q ] ← Sq ; 5 end 6 if ¬ CHECKADCSUPPORTED ( I ) then 7 return JSON object with ADC.Supported = false 8 end 9 Build prompt P using:; 10 · Task instruction header; 11 · Model name; 12 · Field-wise evidence F ; 13 J ← ASKGEMINI ( P ) ; 14 return cleaned and validated JSON object J ;
```

Algorithm 1: Two-Round Gemini JSON Synthesis Pipeline

```
/* initialize field-evidence map */ ;
```

The output of this stage is a complete JSON object containing fields such as Type , Resolution , SampleRates , and ControlPorts , with appropriate data types and fallback defaults. The design ensures that even when the input datasheet is partially specified, the resulting output remains robust, interpretable, and schema-conformant.