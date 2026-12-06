// Builds the consumer page against the package as npm ships it: dist/ and
// dist/styles.css, not the source the docs site uses.
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: at("."),
  plugins: [react()],
  resolve: {
    // The package's own import of React must be the page's.
    dedupe: ["react", "react-dom"],
    alias: [
      { find: /^liquent\/styles\.css$/, replacement: at("../../dist/styles.css") },
      { find: /^liquent$/, replacement: at("../../dist/index.js") },
    ],
  },
  // Unminified, so what asks for frames can be told by name.
  build: { outDir: at("../../out-consumer"), emptyOutDir: true, minify: false },
});
