import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Features, transform } from "lightningcss";
import { defineConfig, type UserConfig } from "tsdown";

// Bundles `./styles.css?inline` as a minified string, as Vite does, so the
// components can insert their own styles.
const targets = { safari: 16 << 16, chrome: 111 << 16, firefox: 113 << 16 };

// The stylesheet as browsers get it: minified, with the prefixes the named
// browsers need. Both the copy in the JavaScript and dist/styles.css, the file
// an app imports itself, are this.
const finish = (file: string): string =>
  // Naming the browsers keeps -webkit-backdrop-filter, which Safari needed until 18.
  // :dir() is kept as written: for Chrome before 120 it would be rewritten as a list of
  // languages, which a page set right-to-left by its dir attribute alone doesn't match.
  // The stylesheet gives those browsers the dir attribute instead, under @supports.
  transform({ filename: file, code: readFileSync(file), minify: true, targets, exclude: Features.DirSelector }).code.toString();

const inlineCss = {
  name: "inline-css",
  resolveId(source: string, importer: string | undefined) {
    if (source.endsWith(".css?inline") && importer) return resolve(dirname(importer), source);
  },
  load(id: string) {
    if (!id.endsWith(".css?inline")) return;
    return `export default ${JSON.stringify(finish(id.slice(0, -"?inline".length)))};`;
  },
  // dist/styles.css, finished as the copy in the JavaScript is: copied as
  // written, it lacked Safari's prefixes, and glass imported that way had no
  // frost in Safari before 18.
  generateBundle(this: { emitFile(file: { type: "asset"; fileName: string; source: string }): void }) {
    this.emitFile({ type: "asset", fileName: "styles.css", source: finish(resolve("src/styles.css")) });
  },
};

const config: UserConfig = defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  platform: "neutral",
  dts: true,
  hash: false,
  plugins: [inlineCss],
  banner: ({ fileName }) => (/^index\.c?js$/.test(fileName) ? '"use client";' : undefined),
});

export default config;
