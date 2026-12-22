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
      // @huggingface/transformers (lazy-loaded audio/video transcription,
      // src/intelligence/fileExtract.ts) pulls in onnxruntime-web, whose
      // own code contains a `new URL("ort.wasm.min.mjs", import.meta.url)`
      // fallback — dead code, since fileExtract.ts always sets wasmPaths
      // before calling it — that Next.js's Turbopack statically analyses
      // as an asset reference and hard-fails the whole build on when it
      // can't resolve it, for ANY page that imports AdminApp, whether or
      // not transcription is ever used. That's dead code inside someone
      // else's unmodified published package, not something patchable at
      // a source level that survives this build's pipeline, so for this
      // one entry point only, swap it for a stub that throws a clear
      // error if actually called. The standalone dist-admin build
      // (vite.admin.config.ts has no such alias) keeps full support —
      // see transformersStub.ts and IMPLEMENTATION.md's ingestion section.
      target === "admin"
        ? { find: "@huggingface/transformers", replacement: resolve(__dirname, "src/admin/transformersStub.ts") }
        : null,
    ].filter((a): a is { find: string; replacement: string } => a !== null),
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
      // themselves. tesseract.js is only ever dynamically imported
      // (src/intelligence/fileExtract.ts), so Rollup already code-splits
      // it into its own chunk that only loads if OCR ingestion is
      // actually used.
      external: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
      output: {
        // Both components use hooks and browser-only effects (state,
        // localStorage, speech APIs). Next.js App Router server-renders
        // any component by default unless the module's own first line
        // marks it a client component — our own source files carry no
        // "use client" directive (they're also compiled by esbuild for
        // the standalone widget/admin bundles, where it's meaningless),
        // so it's added at this output boundary instead.
        banner: '"use client";',
      },
    },
  },
});
