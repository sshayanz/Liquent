// Tells the site's worker a page was seen (see worker/index.ts). Only on the
// site itself, not while it's worked on, and never the stats page.
let last = "";
let first = true;

export function tally(path: string, lang: string): void {
  if (import.meta.env.DEV || location.hostname !== "liquent.cc.cd" || path === "/stats") return;
  const page = `${lang}${path}`;
  if (page === last) return;
  last = page;
  // Where the visitor came from: on the first page only, and only another site's name.
  let ref: string | null = null;
  if (first && document.referrer) {
    try {
      const host = new URL(document.referrer).hostname;
      if (host !== location.hostname) ref = host;
    } catch {
      // A referrer that isn't a URL: none.
    }
  }
  first = false;
  const body = JSON.stringify({ path, lang, ref });
  try {
    if (navigator.sendBeacon?.("/api/hit", body)) return;
  } catch {
    // Some browsers refuse a beacon: fetch instead.
  }
  void fetch("/api/hit", { method: "POST", body, keepalive: true }).catch(() => {});
}
