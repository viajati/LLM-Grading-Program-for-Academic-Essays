# 6.1.1 Selection Criteria

The dataset encompasses components that implement various ADC architectures, such as Successive Approximation Register (SAR) and Delta-Sigma, as well as components that lack any ADC capability. All datasheets are publicly available and follow common documentation conventions in the

Table 6.1: Dataset Distribution by Documentation Condition

| Category     |   Count | Examples                                              |
|--------------|---------|-------------------------------------------------------|
| Explicit-ADC |      15 | AD6645, ADS1118, MAX11410, AD9207, ADS8509, etc.      |
| Implicit-ADC |      15 | AFE4400, MAX86176, MAX30112, AMC6V704, MAX86181, etc. |
| Absent-ADC   |       5 | PCA9555, AT45DB321E, TCA6408A, TCA9554A, TX73H32      |

semiconductor industry. To emulate realistic engineering workflows such as rapid component review and feature identification, we restrict the input context to the first overview page of each datasheet.