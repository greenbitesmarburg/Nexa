// Bundles src/widget/embed.ts into one dependency-free IIFE script a host
// site can drop in with a single <script> tag. The React/Next entry point
// (src/widget/react.tsx) is published as an ES module instead — see package
// "exports" once this is wired to a publishable package in Phase 2.
import * as esbuild from "esbuild";

await esbuild.build({
  entryPoints: ["src/widget/embed.ts"],
  bundle: true,
  minify: true,
  format: "iife",
  outfile: "dist/nexa-widget.js",
  loader: { ".css": "text" },
  define: { "process.env.NODE_ENV": '"production"' },
  target: ["es2019"],
});

console.log("Built dist/nexa-widget.js");
