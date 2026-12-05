import { createContext, Fragment, useContext, type ReactNode } from "react";


/** The languages the site is written in. English is the source; the rest are translations of it. */
export type Lang = "en" | "fa" | "ru" | "de";

export const LANGS: Record<Lang, { name: string; dir: "ltr" | "rtl"; html: string }> = {
  en: { name: "English", dir: "ltr", html: "en" },
  fa: { name: "فارسی", dir: "rtl", html: "fa" },
  ru: { name: "Русский", dir: "ltr", html: "ru" },
  de: { name: "Deutsch", dir: "ltr", html: "de" },
};

export const LANG_LIST = Object.keys(LANGS) as Lang[];

// Each translation, keyed by the English it translates. What one lacks shows
// in English. Each comes apart from the site, once a page in it is opened
// (loadLanguage), so English readers never fetch them.
type Other = Exclude<Lang, "en">;
const LOADERS: Record<Other, () => Promise<{ default: Record<string, string> }>> = {
  // Persian brings its font: the only one the site's Latin and Cyrillic pages don't need.
  fa: () => Promise.all([import("./fa"), import("@fontsource-variable/vazirmatn")]).then(([words]) => words),
  ru: () => import("./ru"),
  de: () => import("./de"),
};
const DICTIONARIES: Partial<Record<Other, Record<string, string>>> = {};
const loading = new Map<Lang, Promise<void>>();

/** Fetches a language's words, once. The page shows it only after: see navigate and main.tsx. */
export function loadLanguage(lang: Lang): Promise<void> {
  if (lang === "en") return Promise.resolve();
  let found = loading.get(lang);
  if (!found) {
    found = LOADERS[lang]().then((module) => {
      DICTIONARIES[lang] = module.default;
    });
    // A failed fetch can be tried again.
    found.catch(() => loading.delete(lang));
    loading.set(lang, found);
  }
  return found;
}

/** A path's language, from its first segment, and the path without it. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const [, first, ...rest] = pathname.split("/");
  if (first && first !== "en" && first in LANGS) return { lang: first as Lang, path: `/${rest.join("/")}`.replace(/\/+$/, "") || "/" };
  return { lang: "en", path: pathname };
}

/** A path in a language: English's as it is, the others' under their own segment. */
export const localize = (path: string, lang: Lang): string => (lang === "en" ? path : `/${lang}${path === "/" ? "" : path}`);

const Current = createContext<Lang>("en");
export const LangProvider = Current.Provider;
export const useLang = (): Lang => useContext(Current);

/** A string in a language, from its English. */
export function translate(english: string, lang: Lang): string {
  if (lang === "en") return english;
  const found = DICTIONARIES[lang]?.[english];
  if (found === undefined) (globalThis as { __missing?: Set<string> }).__missing?.add(english);
  return found ?? english;
}

/** Translates into the page's language. */
export function useT(): (english: string) => string {
  const lang = useLang();
  return (english) => translate(english, lang);
}

// What a line of the docs may mark: `code`, [a link](/path) and **strong**.
const MARKS = /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g;

/**
 * A line of the docs, translated, with its marks drawn. Links to the site's
 * own pages go through `link`, so they stay in the page's language.
 */
export function Md({ text, link }: { text: string; link?: (href: string, label: ReactNode) => ReactNode }): ReactNode {
  const lang = useLang();
  const parts = translate(text, lang).split(MARKS);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    const linked = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linked) {
      const [, label, href] = linked as unknown as [string, string, string];
      if (href.startsWith("/") && link) return <Fragment key={index}>{link(href, label)}</Fragment>;
      return (
        <a key={index} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}
