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
});
