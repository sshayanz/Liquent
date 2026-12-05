import { Button, Glass, SegmentedControl, Slider, Switch, TabBar } from "liquent";
import { useState } from "react";

import { Wallpaper } from "../backdrops/wallpaper";
import { localize, useLang, useT } from "../i18n";
import { navigate } from "../router";

const glyph = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/**
 * The first page's opening: the material itself. A picture, the headline on
 * it, and Liquent's own glass over it, live: every piece can be pressed,
 * dragged and held.
 */
export function Hero() {
  const T = useT();
  const lang = useLang();
  const [range, setRange] = useState("week");
  const [wifi, setWifi] = useState(true);
  const [focus, setFocus] = useState(false);
  const [level, setLevel] = useState(64);
  const [tab, setTab] = useState("home");
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText("npm install liquent");
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Only a secure page may write to the clipboard.
    }
  };
  return (
    <section className="hero" data-theme="dark">
      <Wallpaper name="ocean" className="hero-backdrop" data-liquent-backdrop="" />
      <div className="hero-copy">
        <h1>{T("Liquid Glass for the web")}</h1>
        <p>{T("React components whose glass bends, frosts and lights what's behind it, measured from iOS 27. In every browser, in every direction.")}</p>
        <div className="hero-actions">
          <Button variant="filled" onClick={() => navigate(localize("/docs/installation", lang))}>
            {T("Get started")}
          </Button>
          <Button onClick={() => void copy()} aria-label={T("Copy the install command")}>
            <code>{copied ? T("Copied") : "npm install liquent"}</code>
          </Button>
        </div>
      </div>
      <Glass className="hero-panel" role="group" aria-label={T("Try the controls")}>
        <SegmentedControl
          aria-label={T("Range")}
          items={[
            { value: "day", label: T("Day") },
            { value: "week", label: T("Week") },
            { value: "month", label: T("Month") },
          ]}
          value={range}
          onValueChange={setRange}
        />
        <label className="hero-row">
          <span>Wi-Fi</span>
          <Switch checked={wifi} onCheckedChange={setWifi} />
        </label>
        <label className="hero-row">
          <span>{T("Focus")}</span>
          <Switch checked={focus} onCheckedChange={setFocus} />
        </label>
        <Slider aria-label={T("Brightness")} value={level} onValueChange={setLevel} />
      </Glass>
      <TabBar
        className="hero-tabs"
        aria-label={T("Sections")}
        items={[
          { value: "home", label: T("Home"), icon: glyph("M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z") },
          { value: "search", label: T("Search"), icon: glyph("M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm5-2 4 4") },
          { value: "library", label: T("Library"), icon: glyph("m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5") },
        ]}
        value={tab}
        onValueChange={setTab}
      />
    </section>
  );
}
