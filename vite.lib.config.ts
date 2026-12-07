import { defineConfig } from "vite";

// Builds the npm package into dist-lib. Type declarations are emitted
// separately by `tsc -p tsconfig.lib.json`.
export default defineConfig({
  // public/ holds the GitHub Pages favicon
  publicDir: false,
  build: {
    outDir: "dist-lib",
    emptyOutDir: true,
    sourcemap: true,
    // Leave the code readable for hosts; they minify when they bundle
    minify: false,
    lib: {
      entry: {
        index: "src/lib/index.ts",
        "model/index": "src/lib/model/index.ts",
      },
      formats: ["es"],
    },
    rollupOptions: {
      // Crank is a peer dependency and the d3 modules are dependencies, so
      // the host's bundler resolves them
      external: [/^@b9g\/crank(\/|$)/, /^d3-/],
    },
  },
});
