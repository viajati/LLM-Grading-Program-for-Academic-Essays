# 5.3 Integration with Sysmaker

The structured JSON outputs produced by our pipeline are designed to be directly consumable by constraint-based engines such as Sysmaker. Each field in the schema-ranging from voltage domains and control interfaces to structural ADC features-is aligned with the parameterized representation used in Sysmaker's component modeling functions.

Specifically, our schema captures not only scalar properties (e.g., Resolution , SupplyVoltage ), but also structural features (e.g., HasMux , SimultaneousSampling , HasMultipleCores ), control behavior (e.g., Convert , Select ), and interface definitions (e.g., Protocol , Domain ). These fields can be systematically mapped into constraint expressions and symbolic definitions inside Sysmaker.

A representative example from the Sysmaker symbolic library is the ADC class, which composes two internal subfeatures: ADC\_Core and ADC\_Controller . This class-based design supports parameter

Figure 5.3: Two-stage LLaMA inference pipeline for datasheet parsing.

<!-- image -->

binding, domain typing, and port-level symbolic reasoning. Each subfeature is explicitly instantiated, connected through symbolic operators, and bound to domain-specific roles.

```
class ADC(FunctionalFeature): _mandatory_params = { 'adc_core': ADC_Core, 'adc_controller': ADC_Controller, } _optional_params = { "resolution": bit, "sampling_rate": mega / second, } def __init__(self, **kwargs): super().__init__( "ADC", number_of_input_ports = 1, ) self._adc_core = (adc_core := kwargs.get('adc_core', ADC_Core())) self._adc_controller = (adc_controller := kwargs.get('adc_controller', ADC_Controller())) PowerRail("Power")(self.input_ports[0]) self >= {adc_core, adc_controller} adc_core >> adc_controller adc_core.output_ports[0] >> adc_controller.input_ports[0] adc_core.input_ports[0] ** self adc_controller.input_ports[1] ** self adc_controller.input_ports[2] ** self adc_controller.input_ports[3] ** self adc_controller.input_ports[4] ** self adc_controller.output_ports[0] ** self
```

Listing 5.2: Class-based symbolic definition of ADC in Sysmaker

Within the proposed framework, each field extracted from our JSON outputs-such as Resolution , SamplingRate , and ControlPorts.Convert -captures essential attributes of the component, including numerical precision, performance constraints, and interface bindings. These fields can then be systematically mapped to parameters or port bindings within the class. For example, Resolution is assigned to the optional resolution parameter, whereas the Convert and Select entries correspond to specific control input ports in the ADC\_Controller subfeature.

This direct mapping enables symbolic instantiation of the component with minimal manual intervention, and allows downstream constraint engines to reason about control signal allocation, dataflow routing, and domain consistency. By aligning JSON field semantics with class attributes and symbolic operations, Sysmaker supports verifiable and programmable integration of datasheet-derived

component models.

While this example focuses on ADC modules, the schema and modeling interface are extensible to other functional domains.

As long as a component's operational semantics are represented in our

JSON schema, the outputs can be translated into symbolic models for use in constraint validation, domain-specific language (DSL) synthesis, or design-space exploration. By separating the concerns

of field-level extraction and symbolic interpretation, this integration enables a modular pipeline for automated design tooling in Sysmaker.

Fig. 5.4 illustrates this end-to-end mapping from structured JSON to symbolic component defini- tion within the Sysmaker engine.