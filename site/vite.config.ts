import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Features } from "lightningcss";
import { defineConfig } from "vite";

// The site runs against the library's source, so a change to the glass shows here at once.
export default defineConfig({
  // The version of the library the site is built from, shown by its name until npm says what the latest is.
  define: { __LIQUENT_VERSION__: JSON.stringify(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version) },
  plugins: [
    react(),
    {
      // The first page's picture is what's painted largest: asked for in the
      // page itself, it loads alongside the scripts rather than after them.
      // The same set and sizes as the page asks for (see wallpaper.tsx), so
      // it's fetched once.
      name: "hero-preloaded",
      apply: "build",
      transformIndexHtml: {
        order: "post",
        handler(html, { bundle }) {
          const names = Object.keys(bundle ?? {});
          const small = names.find((name) => /\/ocean-1280-[\w-]+\.webp$/.test(name));
          const large = names.find((name) => /\/ocean-[\w-]+\.webp$/.test(name) && !/-1280-|-thumb-/.test(name));
          if (!small || !large) return html;
          const link = `<link rel="preload" as="image" type="image/webp" imagesrcset="/${small} 1280w, /${large} 1920w" imagesizes="100vw" fetchpriority="high" />`;
          return html.replace("</head>", `    ${link}\n  </head>`);
        },
      },
    },
    {
      // The library adds its styles as it's imported. A build that has shaken that out as unused shows bare controls.
      name: "styles-kept",
      apply: "build",
      generateBundle(_, bundle) {
        const kept = Object.values(bundle).some((file) => file.type === "chunk" && file.code.includes(".lq-glass"));
        if (!kept) this.error("The library's styles are missing from the build.");
      },
    },
  ],
  resolve: {
    alias: { liquent: fileURLToPath(new URL("../src/index.ts", import.meta.url)) },
    dedupe: ["react", "react-dom"],
  },
  // As the library's own build does (see tsdown.config.ts): :dir() rewritten as a list of
  // languages isn't matched by a page set right-to-left by its dir attribute alone.
  css: { lightningcss: { exclude: Features.DirSelector } },
  server: { port: 5199, host: true, fs: { allow: [".."] } },
  preview: { port: 5199 },
});
