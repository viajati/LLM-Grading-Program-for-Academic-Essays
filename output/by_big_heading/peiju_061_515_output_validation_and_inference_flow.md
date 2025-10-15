# 5.1.5 Output Validation and Inference Flow

The full Gemini-based inference pipeline is implemented as a batch-processing system that operates over a folder of datasheet images. Each image corresponds to a single component's Overview or Features section and serves as the visual context for two-stage structured extraction.

At runtime, the system performs the following steps:

1. Image Loading and Preprocessing : All JPEG files within a designated input directory are loaded and sorted. Each image is opened using PIL.Image and passed to the Gemini API.
2. Stage 1 - Fieldwise Extraction : For each field in the schema, a corresponding query is issued to Gemini. The model returns source-level evidence in the form of supporting sentences. If the component is determined to lack ADC functionality (via a separate binary query), a minimal fallback JSON is immediately produced.
3. Stage 2 - JSON Synthesis : If the component supports ADC, the collected fieldwise evidence is compiled into a prompt and passed to Gemini for schema-aligned JSON generation. The response is postprocessed to remove markdown artifacts and parsed into a structured dictionary.
4. Output Saving : The resulting JSON object is written to an output file using the same stem name as the input image. All results are saved in UTF-8 encoding with indentation for readability.
5. Error Handling and Retry : All operations are wrapped in a try-except block to catch runtime errors. Failed items are logged along with the error message. To prevent rate-limiting by the Gemini API, a 60-second delay is inserted between each request. This self-imposed throttling ensures stable performance during long batch runs and avoids service disruptions.
6. Inference Summary : Upon completion, a summary is printed indicating the number of successful and failed inferences. This log is used to identify components requiring reprocessing or manual review.

This inference flow supports large-scale processing of datasheet images while maintaining robustness against API timeouts, malformed responses, and document variability. Although the current implementation uses a static folder-based input mechanism, the architecture is compatible with pipeline integration and frontend interfaces for interactive use.