// The examples in English, the site's own: loaded apart from the page, as
// each other language's are (see examples-i18n), so the site opens without
// them and they come once a page that shows one is opened.
import type { ComponentType } from "react";

const found = import.meta.glob<{ default: ComponentType }>("./examples/*.tsx", { eager: true });
const raw = import.meta.glob<string>("./examples/*.tsx", { eager: true, query: "?raw", import: "default" });
const nameOf = (path: string) => path.slice("./examples/".length, -".tsx".length);

export const modules: Record<string, ComponentType> = Object.fromEntries(Object.entries(found).map(([path, module]) => [nameOf(path), module.default]));
export const sources: Record<string, string> = Object.fromEntries(Object.entries(raw).map(([path, text]) => [nameOf(path), text]));
