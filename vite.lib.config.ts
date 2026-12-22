import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import { resolve } from "node:path";

// Builds AdminApp and NexaAssistant as installable, pre-compiled components
// (dist-lib/admin, dist-lib/react) instead of raw TSX — most bundlers
// (Next.js, CRA) don't transpile a dependency's source by default, so a
// package consumers "npm install" and import directly needs to ship
// already-compiled JS + types. See IMPLEMENTATION.md "Embedding the admin
// dashboard". Select which with LIB_TARGET=admin|react.
const ENTRIES = {
  admin: resolve(__dirname, "src/admin/lib.ts"),
  react: resolve(__dirname, "src/widget/react.tsx"),
} as const;

const target = process.env.LIB_TARGET as keyof typeof ENTRIES | undefined;
if (!target || !(target in ENTRIES)) {
  throw new Error('Set LIB_TARGET=admin or LIB_TARGET=react before running this config.');
}

export default defineConfig({
  plugins: [
    react(),
    dts({
      outDir: `dist-lib/${target}`,
      rollupTypes: true,
      insertTypesEntry: true,
      tsconfigPath: resolve(__dirname, "tsconfig.json"),
    }),
  ],
  resolve: {
    alias: [
      // Same WASM-only backend as the standalone admin build (vite.admin.config.ts)
      // — keeps the lazy-loaded transcription chunk from pulling in unused
      // onnxruntime-web backends for every consumer of this package.
      { find: "onnxruntime-web/webgpu", replacement: "onnxruntime-web/wasm" },
    ],
    conditions: ["onnxruntime-web-use-extern-wasm"],
  },
  build: {
    outDir: `dist-lib/${target}`,
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: ENTRIES[target],
      formats: ["es"],
      fileName: () => "index.js",
    },
    rollupOptions: {
      // Host app's own React/ReactDOM is reused (never bundle a second
      // copy — that breaks hooks); everything else (fuse.js, mammoth,
      // pdfjs-dist, read-excel-file) ships inside the package since
      // consumers shouldn't need to install NEXA's own parsing deps
      // themselves. tesseract.js and @huggingface/transformers are only
      // ever dynamically imported (src/intelligence/fileExtract.ts), so
      // Rollup already code-splits them into separate chunks that only
      // load if OCR/transcription ingestion is actually used.
      external: ["react", "react-dom", "react/jsx-runtime"],
    },
  },
});
