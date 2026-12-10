import { SegmentedControl } from "liquent";
import { useEffect, useState, type CSSProperties } from "react";

import { LANGS, useLang, useT, type Lang } from "../i18n";
import { Page } from "../ui/page";

// What the worker answers at /api/stats (see worker/index.ts).
interface Row {
  name: string;
  views: number;
  visitors: number;
}
interface Day {
  day: string;
  value: number;
}
interface Stats {
  days: number;
  today: string;
  site: {
    views: number;
    visitors: number;
    ever: number;
    since: string | null;
    daily: { day: string; views: number; visitors: number }[];
    pages: Row[];
    countries: Row[];
    referrers: Row[];
    languages: Row[];
    devices: Row[];
  };
  npm: { total: number; week: number; month: number; range: number; since: string | null; daily: { day: string; downloads: number }[] } | null;
  github: { stars: number; forks: number; watchers: number; issues: number } | null;
}

const RANGES = ["7", "30", "90"];

/** Every day of the range, the ones with nothing on them too. */
function everyDay(today: string, days: number, found: Map<string, number>): Day[] {
  const end = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: days }, (_, index) => {
    const day = new Date(end - (days - 1 - index) * 86_400_000).toISOString().slice(0, 10);
    return { day, value: found.get(day) ?? 0 };
  });
}

function useNumber() {
  const lang = useLang();
  const format = new Intl.NumberFormat(LANGS[lang].html);
  return (value: number) => format.format(value);
}

function useDate() {
  const lang = useLang();
  const format = new Intl.DateTimeFormat(LANGS[lang].html, { month: "short", day: "numeric", timeZone: "UTC" });
  return (day: string) => format.format(new Date(`${day}T00:00:00Z`));
}

function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="stats-tile">
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </div>
  );
}

/** Bars, one a day, each saying its day and value when pointed at or focused. */
function Daily({ title, days, unit }: { title: string; days: Day[]; unit: string }) {
  const number = useNumber();
  const date = useDate();
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(1, ...days.map((each) => each.value));
  const shown = at === null ? null : days[at];
  return (
    <figure className="stats-chart">
      <figcaption>
        <span>{title}</span>
        <span className="stats-chart-read" aria-live="polite">
          {shown ? `${date(shown.day)}: ${number(shown.value)} ${unit}` : `${number(most)} ${unit} ↑`}
        </span>
      </figcaption>
      <div className="stats-bars" style={{ "--count": days.length } as CSSProperties} onPointerLeave={() => setAt(null)}>
        {days.map((each, index) => (
          <button
            key={each.day}
            type="button"
            className="stats-bar"
            data-on={at === index || undefined}
            aria-label={`${date(each.day)}: ${number(each.value)} ${unit}`}
            onPointerEnter={() => setAt(index)}
            onFocus={() => setAt(index)}
            onBlur={() => setAt(null)}
          >
            <span style={{ height: `${(each.value / most) * 100}%` }} />
          </button>
        ))}
      </div>
      <div className="stats-axis" aria-hidden>
        <span>{days[0] && date(days[0].day)}</span>
        <span>{days.at(-1) && date(days.at(-1)!.day)}</span>
      </div>
    </figure>
  );
}

/** The most seen of something, longest first, each with a bar for its share. */
function Ranked({ title, rows, name }: { title: string; rows: Row[]; name?: (row: Row) => string }) {
  const T = useT();
  const number = useNumber();
  const most = Math.max(1, ...rows.map((row) => row.views));
  return (
    <section className="stats-list">
      <h3>{title}</h3>
      {rows.length ? (
        <ol>
          {rows.map((row) => (
            <li key={row.name}>
              <span className="stats-list-bar" style={{ width: `${(row.views / most) * 100}%` }} />
              <span className="stats-list-name" dir="auto">
                {name ? name(row) : row.name}
              </span>
              <span className="stats-list-value">{number(row.views)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="stats-none">{T("Nothing yet.")}</p>
      )}
    </section>
  );
}

const flag = (code: string) =>
  /^[A-Z]{2}$/.test(code) && code !== "XX" ? String.fromCodePoint(...[...code].map((letter) => 0x1f1a5 + letter.charCodeAt(0))) : "🌐";

export default function StatsPage() {
  const T = useT();
  const lang = useLang();
  const number = useNumber();
  const date = useDate();
  const [range, setRange] = useState("30");
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let wanted = true;
    setFailed(false);
    fetch(`/api/stats?days=${range}`)
      .then((answer) => (answer.ok ? (answer.json() as Promise<Stats>) : Promise.reject(new Error(String(answer.status)))))
      .then((found) => wanted && setStats(found))
      .catch(() => wanted && setFailed(true));
    return () => {
      wanted = false;
    };
  }, [range]);

  const regions = new Intl.DisplayNames([LANGS[lang].html], { type: "region" });
  const country = (row: Row) => {
    let named = T("Unknown");
    try {
      if (row.name !== "XX") named = regions.of(row.name) ?? row.name;
    } catch {
      named = row.name;
    }
    return `${flag(row.name)} ${named}`;
  };
  const language = (row: Row) => LANGS[row.name as Lang]?.name ?? row.name;
  const device = (row: Row) => T(row.name === "mobile" ? "Phone or tablet" : "Computer");

  const days = Number(range);
  const views = stats ? everyDay(stats.today, stats.days, new Map(stats.site.daily.map((each) => [each.day, each.views]))) : [];
  const downloads = stats?.npm ? everyDay(stats.today, stats.days, new Map(stats.npm.daily.map((each) => [each.day, each.downloads]))) : [];

  return (
    <Page title={T("Statistics")} lead={T("Who's visiting the site, and how often the package is downloaded from npm. Not linked from the site.")}>
      <div className="stats-range">
        <SegmentedControl
          aria-label={T("Range")}
          items={RANGES.map((value) => ({ value, label: T(`${value} days`) }))}
          value={range}
          onValueChange={setRange}
        />
      </div>

      {failed && <p className="stats-none">{T("The numbers couldn't be fetched. Try again in a moment.")}</p>}
      {!stats && !failed && <p className="stats-none">{T("Loading…")}</p>}

      {stats && (
        <div className="stats" data-loading={String(stats.days) !== range || undefined}>
          <h2>{T("The site")}</h2>
          <div className="stats-tiles">
            <Tile label={T("Page views")} value={number(stats.site.views)} />
            <Tile label={T("Visitors")} value={number(stats.site.visitors)} note={T("Each counted once a day")} />
            <Tile
              label={T("All views so far")}
              value={number(stats.site.ever)}
              note={stats.site.since ? `${T("Since")} ${date(stats.site.since)}` : undefined}
            />
          </div>
          <Daily title={T("Page views a day")} days={views} unit={T("views")} />
          <div className="stats-lists">
            <Ranked title={T("Pages")} rows={stats.site.pages} />
            <Ranked title={T("Countries")} rows={stats.site.countries} name={country} />
            <Ranked title={T("Came from")} rows={stats.site.referrers} />
            <Ranked title={T("Languages")} rows={stats.site.languages} name={language} />
            <Ranked title={T("Devices")} rows={stats.site.devices} name={device} />
          </div>

          <h2>{T("npm")}</h2>
          {stats.npm ? (
            <>
              <div className="stats-tiles">
                <Tile label={T(`Downloads in ${days} days`)} value={number(stats.npm.range)} />
                <Tile label={T("Last week")} value={number(stats.npm.week)} />
                <Tile
                  label={T("All downloads")}
                  value={number(stats.npm.total)}
                  note={stats.npm.since ? `${T("Since")} ${date(stats.npm.since)}` : undefined}
                />
              </div>
              <Daily title={T("Downloads a day")} days={downloads} unit={T("downloads")} />
              <p className="stats-note">{T("npm counts every install, by people and by build servers alike, and adds a day once it's over.")}</p>
            </>
          ) : (
            <p className="stats-none">{T("npm didn't answer. Try again in a moment.")}</p>
          )}

          <h2>{T("GitHub")}</h2>
          {stats.github ? (
            <div className="stats-tiles">
              <Tile label={T("Stars")} value={number(stats.github.stars)} />
              <Tile label={T("Forks")} value={number(stats.github.forks)} />
              <Tile label={T("Watching")} value={number(stats.github.watchers)} />
              <Tile label={T("Open issues")} value={number(stats.github.issues)} />
            </div>
          ) : (
            <p className="stats-none">{T("GitHub didn't answer. Try again in a moment.")}</p>
          )}

          <p className="stats-note">{T("Visits are counted on the site's own worker on Cloudflare. No cookies, and nothing that names a visitor is kept.")}</p>
        </div>
      )}
    </Page>
  );
}
