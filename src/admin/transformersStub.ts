// Stand-in for "@huggingface/transformers" in the compiled admin component
// build only (aliased in vite.lib.config.ts) — not used by the standalone
// dist-admin build (vite.admin.config.ts), which keeps full transcription
// support. Reason: @huggingface/transformers pulls in onnxruntime-web,
// which contains dead code (a WASM-asset URL fallback, never reached at
// runtime — fileExtract.ts always sets wasmPaths before calling it) that
// Next.js's Turbopack statically analyses and hard-fails the whole build
// on, even for a page that never calls audio/video transcription. Since
// that's someone else's unmodified published code, not something this
// repo can patch at a source level that survives the compiled component's
// build pipeline, excluding it from this one entry point's dependency
// graph is the fix that needs no configuration from the consumer.
export const env = {
  allowRemoteModels: false,
  allowLocalModels: false,
  localModelPath: "",
  backends: { onnx: { wasm: { wasmPaths: "", numThreads: 1 } } },
};

export function pipeline(): never {
  throw new Error(
    "Audio/video transcription isn't available when AdminApp is installed as a component " +
      "(@topintech/nexa-widget/admin) — it needs a dependency (onnxruntime-web) that breaks " +
      "Next.js/Turbopack builds. Use the standalone admin dashboard (dist-admin/, see " +
      "IMPLEMENTATION.md \"Standalone / self-hosted\") for this one ingestion type; every other " +
      "knowledge type (PDF, DOCX, Excel, image OCR, website pages) works the same either way."
  );
}
