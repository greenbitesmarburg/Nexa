import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Admin dashboard build. Outputs a standalone SPA (dist-admin/) that can
// also be mounted as a route inside an existing dashboard app — see
// IMPLEMENTATION.md "Embedding the admin dashboard".
export default defineConfig({
  root: "src/admin",
  plugins: [react()],
  build: {
    outDir: "../../dist-admin",
    emptyOutDir: true,
  },
  resolve: {
    alias: [
      // We only need the plain WASM backend (fileExtract.ts self-hosts the
      // WASM binary and runs single-threaded, no WebGPU/WebGL) — the
      // default "onnxruntime-web/webgpu" entry @huggingface/transformers
      // imports pulls in several unused backends' code and WASM binaries.
      { find: "onnxruntime-web/webgpu", replacement: "onnxruntime-web/wasm" },
    ],
    // Picks the "extern wasm" build (WASM binary fetched at runtime via
    // wasmPaths, matching our self-hosted /onnxruntime/ setup) instead of
    // the default build, which inlines/bundles the WASM binary itself —
    // that's what was pulling a 26MB dead asset into the build.
    conditions: ["onnxruntime-web-use-extern-wasm"],
  },
});
