// Writes each example out again in the site's other languages, its words
// swapped for their translations in src/i18n/demo/<lang>.json, to
// src/examples-i18n/<lang>/. The code shown beside an example is then the
// code that draws it, in that language. With --extract, lists the words the
// examples hold that a translation lacks.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const examples = join(site, "src/examples");
const out = join(site, "src/examples-i18n");
const LANGS = ["fa", "ru", "de"];

// Words: a string in double quotes, or the text between two tags. Paths,
// identifiers and CSS are left alone: words have a letter and a space or a
// capital, and aren't an SVG path.
const STRING = /"((?:[^"\\\n]|\\.)*)"/g;
// Text between tags may run over lines, as a formatter breaks it.
const TEXT = />([^<>{}]*[\p{L}][^<>{}]*)</gu;
const wordy = (text) => /\p{L}/u.test(text) && !/^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/.test(text) && (/\s/.test(text.trim()) || /^\p{Lu}/u.test(text.trim()));
const IGNORED = new Set(["react", "liquent", "use client"]);

function words(source) {
  const found = new Set();
  for (const [, text] of source.matchAll(STRING)) if (wordy(text) && !IGNORED.has(text)) found.add(text);
  for (const [, text] of source.matchAll(TEXT)) if (wordy(text.trim()) && !/=>|[;=]/.test(text)) found.add(text.trim());
  return found;
}

function translate(source, dictionary) {
  return source
    .replace(STRING, (whole, text) => (dictionary[text] !== undefined ? JSON.stringify(dictionary[text]) : whole))
    .replace(TEXT, (whole, text) => {
      const word = text.trim();
      if (/=>|[;=]/.test(text) || dictionary[word] === undefined) return whole;
      return `>${text.replace(word, dictionary[word])}<`;
    });
}

const files = readdirSync(examples).filter((name) => name.endsWith(".tsx"));
if (process.argv.includes("--extract")) {
  const all = new Set();
  for (const file of files) for (const word of words(readFileSync(join(examples, file), "utf8"))) all.add(word);
  for (const lang of LANGS) {
    let dictionary = {};
    try {
      dictionary = JSON.parse(readFileSync(join(site, `src/i18n/demo/${lang}.json`), "utf8"));
    } catch {}
    const missing = [...all].filter((word) => dictionary[word] === undefined);
    console.log(`${lang}: ${missing.length} missing`);
    if (process.argv.includes("--list")) console.log(JSON.stringify(missing, null, 1));
  }
} else {
  rmSync(out, { recursive: true, force: true });
  for (const lang of LANGS) {
    const dictionary = JSON.parse(readFileSync(join(site, `src/i18n/demo/${lang}.json`), "utf8"));
    mkdirSync(join(out, lang), { recursive: true });
    for (const file of files) writeFileSync(join(out, lang, file), translate(readFileSync(join(examples, file), "utf8"), dictionary));
    // One module that holds them all, so a language's examples load together, and only once it's opened.
    const names = files.map((file) => file.slice(0, -4));
    writeFileSync(
      join(out, lang, "index.ts"),
      [
        'import type { ComponentType } from "react";',
        ...names.map((name, i) => `import m${i} from "./${name}";\nimport s${i} from "./${name}.tsx?raw";`),
        `export const modules: Record<string, ComponentType> = { ${names.map((name, i) => `${JSON.stringify(name)}: m${i}`).join(", ")} };`,
        `export const sources: Record<string, string> = { ${names.map((name, i) => `${JSON.stringify(name)}: s${i}`).join(", ")} };`,
        "",
      ].join("\n"),
    );
  }
}
