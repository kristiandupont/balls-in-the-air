import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// Builds the GitHub Pages app. The library build is in vite.lib.config.ts.
export default defineConfig({
  base: "/balls-in-the-air/",
  resolve: {
    // The app imports the library by its package name, like other hosts do
    alias: [
      {
        find: /^balls-in-the-air\/model$/,
        replacement: fileURLToPath(
          new URL("./src/lib/model/index.ts", import.meta.url),
        ),
      },
      {
        find: /^balls-in-the-air$/,
        replacement: fileURLToPath(
          new URL("./src/lib/index.ts", import.meta.url),
        ),
      },
    ],
  },
});
