"use client";
const e = {
  allowRemoteModels: !1,
  allowLocalModels: !1,
  localModelPath: "",
  backends: { onnx: { wasm: { wasmPaths: "", numThreads: 1 } } }
};
function n() {
  throw new Error(
    `Audio/video transcription isn't available when AdminApp is installed as a component (@topintech/nexa-widget/admin) — it needs a dependency (onnxruntime-web) that breaks Next.js/Turbopack builds. Use the standalone admin dashboard (dist-admin/, see IMPLEMENTATION.md "Standalone / self-hosted") for this one ingestion type; every other knowledge type (PDF, DOCX, Excel, image OCR, website pages) works the same either way.`
  );
}
export {
  e as env,
  n as pipeline
};
