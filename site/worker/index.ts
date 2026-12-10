// The site's worker. Every page is a static file (see wrangler.jsonc); only
// /api/* comes here:
//   POST /api/hit    a page was seen: counted, with nothing kept that names who saw it.
//   GET  /api/stats  what's been counted, with npm's downloads and GitHub's stars, for /stats.
import { DurableObject } from "cloudflare:workers";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  TALLY: DurableObjectNamespace<Tally>;
}

// The few platform types used here, so the worker needs no type packages.
interface DurableObjectNamespace<T> {
  idFromName(name: string): unknown;
  get(id: unknown): T;
}
interface SqlCursor<Row> {
  toArray(): Row[];
  one(): Row;
}
interface SqlStorage {
  exec<Row = Record<string, string | number | null>>(query: string, ...bindings: unknown[]): SqlCursor<Row>;
}
interface State {
  storage: { sql: SqlStorage };
  blockConcurrencyWhile<T>(run: () => Promise<T>): Promise<T>;
}

const PACKAGE = "liquent";
const REPO = "sshayanz/liquent";
/** How long a visit is kept. */
const KEPT_DAYS = 400;
const RANGES = [7, 30, 90] as const;

/** A day, as UTC writes it: 2026-12-10. */
const dayOf = (at: Date) => at.toISOString().slice(0, 10);
const daysAgo = (days: number) => dayOf(new Date(Date.now() - days * 86_400_000));

// Crawlers, previews and scripts: not visitors.
const BOTS = /bot|crawl|spider|slurp|preview|fetch|curl|wget|python|headless|lighthouse|monitor|scan/i;

export interface Hit {
  path: string;
  lang: string;
  ref: string | null;
  country: string;
  device: "mobile" | "desktop";
  /** Who, only to tell one visitor from another today: mixed with a salt that's thrown away tomorrow. */
  who: string;
}

/** Every visit, in one place: a Durable Object with its own SQLite. */
export class Tally extends DurableObject<Env> {
  private sql: SqlStorage;

  constructor(state: State, env: Env) {
    super(state as never, env);
    this.sql = state.storage.sql;
    void state.blockConcurrencyWhile(async () => {
      this.sql.exec(`CREATE TABLE IF NOT EXISTS hits (
        day TEXT NOT NULL, path TEXT NOT NULL, lang TEXT NOT NULL, ref TEXT,
        country TEXT NOT NULL, device TEXT NOT NULL, visitor TEXT NOT NULL)`);
      this.sql.exec("CREATE INDEX IF NOT EXISTS hits_by_day ON hits (day)");
      this.sql.exec("CREATE TABLE IF NOT EXISTS salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL)");
    });
  }

  /** Today's salt: made on the day's first visit, and the day before's dropped. */
  private salt(day: string): string {
    const found = this.sql.exec<{ salt: string }>("SELECT salt FROM salts WHERE day = ?", day).toArray()[0];
    if (found) return found.salt;
    const salt = crypto.randomUUID();
    this.sql.exec("DELETE FROM salts");
    this.sql.exec("INSERT INTO salts (day, salt) VALUES (?, ?)", day, salt);
    // Once a day, too, visits older than they're kept go.
    this.sql.exec("DELETE FROM hits WHERE day < ?", daysAgo(KEPT_DAYS));
    return salt;
  }

  async hit(hit: Hit): Promise<void> {
    const day = dayOf(new Date());
    const mixed = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${this.salt(day)}|${hit.who}`));
    const visitor = [...new Uint8Array(mixed).slice(0, 12)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    this.sql.exec(
      "INSERT INTO hits (day, path, lang, ref, country, device, visitor) VALUES (?, ?, ?, ?, ?, ?, ?)",
      day,
      hit.path,
      hit.lang,
      hit.ref,
      hit.country,
      hit.device,
      visitor,
    );
  }

  stats(days: number) {
    const since = daysAgo(days - 1);
    const top = (column: string) =>
      this.sql
        .exec<{ name: string; views: number; visitors: number }>(
          `SELECT ${column} AS name, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM hits
           WHERE day >= ? AND ${column} IS NOT NULL GROUP BY ${column} ORDER BY views DESC LIMIT 12`,
          since,
        )
        .toArray();
    const totals = this.sql.exec<{ views: number; visitors: number }>(
      "SELECT COUNT(*) AS views, COUNT(DISTINCT day || visitor) AS visitors FROM hits WHERE day >= ?",
      since,
    ).one();
    const ever = this.sql.exec<{ views: number; first: string | null }>("SELECT COUNT(*) AS views, MIN(day) AS first FROM hits").one();
    return {
      views: totals.views,
      visitors: totals.visitors,
      ever: ever.views,
      since: ever.first,
      daily: this.sql
        .exec<{ day: string; views: number; visitors: number }>(
          "SELECT day, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM hits WHERE day >= ? GROUP BY day ORDER BY day",
          since,
        )
        .toArray(),
      pages: top("path"),
      countries: top("country"),
      referrers: top("ref"),
      languages: top("lang"),
      devices: top("device"),
    };
  }
}

/** A JSON answer that only this site's own pages read. */
const json = (body: unknown, status = 200, cache = "no-store") =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache } });

/** Another site's JSON, kept an hour at the edge, or null if it won't answer. */
async function borrowed<T>(url: string): Promise<T | null> {
  try {
    const answer = await fetch(url, {
      headers: { "user-agent": "liquent.cc.cd stats", accept: "application/json" },
      cf: { cacheTtl: 3600, cacheEverything: true },
    } as RequestInit);
    return answer.ok ? ((await answer.json()) as T) : null;
  } catch {
    return null;
  }
}

/** npm's downloads, day by day, for as long as it keeps them (about a year and a half). */
async function npm(days: number) {
  const found = await borrowed<{ downloads?: { day: string; downloads: number }[] }>(
    `https://api.npmjs.org/downloads/range/${daysAgo(540)}:${daysAgo(0)}/${PACKAGE}`,
  );
  if (!found?.downloads) return null;
  const all = found.downloads;
  // npm counts a day once it's over: its last day may be empty yet.
  const sum = (from: string) => all.filter((each) => each.day >= from).reduce((total, each) => total + each.downloads, 0);
  const firstDay = all.find((each) => each.downloads > 0)?.day ?? null;
  return {
    total: sum("0000"),
    week: sum(daysAgo(7)),
    month: sum(daysAgo(30)),
    range: sum(daysAgo(days - 1)),
    since: firstDay,
    daily: all.filter((each) => each.day >= daysAgo(days - 1)),
  };
}

async function github() {
  const found = await borrowed<{ stargazers_count: number; forks_count: number; subscribers_count: number; open_issues_count: number }>(
    `https://api.github.com/repos/${REPO}`,
  );
  return found && { stars: found.stargazers_count, forks: found.forks_count, watchers: found.subscribers_count, issues: found.open_issues_count };
}

/** A string the page sent, kept to a sane length, or null. */
const clean = (value: unknown, longest: number) => (typeof value === "string" && value.length ? value.slice(0, longest) : null);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const tally = env.TALLY.get(env.TALLY.idFromName("liquent"));

    if (url.pathname === "/api/hit" && request.method === "POST") {
      const agent = request.headers.get("user-agent") ?? "";
      if (!agent || BOTS.test(agent)) return new Response(null, { status: 204 });
      let sent: Record<string, unknown> = {};
      try {
        const text = await request.text();
        if (text.length < 2000) sent = JSON.parse(text) as Record<string, unknown>;
      } catch {
        // Not what the site sends: counted as nothing.
      }
      const path = clean(sent.path, 200);
      if (!path?.startsWith("/")) return new Response(null, { status: 204 });
      const cf = (request as Request & { cf?: { country?: string } }).cf;
      await tally.hit({
        path,
        lang: clean(sent.lang, 8) ?? "en",
        ref: clean(sent.ref, 100)?.toLowerCase().replace(/^www\./, "") ?? null,
        country: cf?.country ?? "XX",
        device: /Mobi|iPhone|iPad|Android/i.test(agent) ? "mobile" : "desktop",
        who: `${request.headers.get("cf-connecting-ip") ?? ""}|${agent}`,
      });
      return new Response(null, { status: 204 });
    }

    if (url.pathname === "/api/stats" && request.method === "GET") {
      const asked = Number(url.searchParams.get("days"));
      const days = (RANGES as readonly number[]).includes(asked) ? asked : 30;
      const [site, downloads, repo] = await Promise.all([tally.stats(days), npm(days), github()]);
      return json({ days, today: daysAgo(0), site, npm: downloads, github: repo }, 200, "private, max-age=60");
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "Not found" }, 404);
    return env.ASSETS.fetch(request);
  },
};
