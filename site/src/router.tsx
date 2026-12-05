import { createContext, useContext, useEffect, useLayoutEffect, useState, type AnchorHTMLAttributes, type ReactNode } from "react";

import { LANGS, LangProvider, loadLanguage, localize, splitPath, useLang, type Lang } from "./i18n";

const Path = createContext("/");

/** The page's path, without its language. */
export const usePath = () => useContext(Path);

const trim = (path: string) => path.replace(/\/+$/, "") || "/";

export function navigate(to: string): void {
  if (trim(to) === trim(location.pathname) && !to.includes("?")) return;
  // A page in another language opens once that language's words are here.
  const go = () => {
    history.pushState(null, "", to);
    dispatchEvent(new PopStateEvent("popstate"));
    scrollTo(0, 0);
  };
  loadLanguage(splitPath(new URL(to, location.href).pathname).lang).then(go, go);
}

// Pages that were folded into another: old links to them still land on what they held.
const MOVED: Record<string, string> = { "/docs/backdrops": "/docs/components/glass#backdrops" };

function settle(): string {
  const { lang, path } = splitPath(trim(location.pathname));
  const moved = MOVED[path];
  if (moved) history.replaceState(null, "", localize(moved, lang));
  return trim(location.pathname);
}

export function Router({ children }: { children: ReactNode }) {
  const [whole, setWhole] = useState(settle);
  const { lang, path } = splitPath(whole);
  // A link to a section opens at it.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [whole]);
  useEffect(() => {
    // Back and forward may cross into a language not yet fetched.
    const read = () => {
      const show = () => setWhole(settle());
      loadLanguage(splitPath(location.pathname).lang).then(show, show);
    };
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  // The document takes the page's language and its direction, so the whole site runs right to left in Persian.
  useLayoutEffect(() => {
    document.documentElement.lang = LANGS[lang].html;
    document.documentElement.dir = LANGS[lang].dir;
  }, [lang]);
  return (
    <LangProvider value={lang}>
      <Path.Provider value={path}>{children}</Path.Provider>
    </LangProvider>
  );
}

/** A link. One to the site's own page stays in the page's language, unless `lang` says another. */
export function Link({ href, lang: to, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; lang?: Lang }) {
  const path = usePath();
  const lang = useLang();
  const own = href.startsWith("/");
  const [bare, hash = ""] = href.split("#");
  const target = own ? localize(bare || "/", to ?? lang) + (hash ? `#${hash}` : "") : href;
  return (
    <a
      href={target}
      hrefLang={to ? LANGS[to].html : undefined}
      aria-current={own && !to && path === trim(bare || "/") ? "page" : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (!own || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (props.target === "_blank" || props.download !== undefined) return;
        event.preventDefault();
        navigate(target);
      }}
      {...props}
    />
  );
}
