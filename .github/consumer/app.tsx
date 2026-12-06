// A page as an app builds one with Liquent from npm: the built package and
// its stylesheet file, a flat page with long content scrolling under a tab bar,
// and the controls an app has. ?picture adds a marked picture behind it all;
// ?fa lays it out in Persian, right to left.
import { Button, LiquentProvider, Menu, Progress, SegmentedControl, Sheet, Slider, Switch, TabBar } from "liquent";
import "liquent/styles.css";
import { useState } from "react";
import { createRoot } from "react-dom/client";

const params = new URLSearchParams(location.search);
const picture = params.has("picture");
const fa = params.has("fa");

const dot = (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
    <circle cx="12" cy="12" r="7" />
  </svg>
);

function App() {
  // A new screen, as an app's router mounts one: every control afresh.
  const [screen, setScreen] = useState(0);
  (window as unknown as { remount: () => void }).remount = () => setScreen((n) => n + 1);
  const [tab, setTab] = useState("today");
  const [view, setView] = useState("month");
  const [on, setOn] = useState([true, false, true]);
  const [level, setLevel] = useState(40);
  const [sheet, setSheet] = useState(false);
  return (
    <LiquentProvider locale={fa ? "fa" : "en"}>
      {picture && (
        <img
          data-liquent-backdrop=""
          alt=""
          src={new URL("./picture.webp", import.meta.url).href}
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: -1 }}
        />
      )}
      <main key={screen} style={{ padding: "16px 16px 140px", display: "grid", gap: 14, fontFamily: "system-ui", color: picture ? "#fff" : "#111" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Button aria-label="Back" icon={dot} />
          <strong>Calendar</strong>
          <span style={{ display: "flex", gap: 8 }}>
            <Menu aria-label="More" items={[{ label: "Share" }, { label: "Copy" }, "separator", { label: "Delete", destructive: true }]} />
            <Button id="open-sheet" onClick={() => setSheet(true)}>
              Edit
            </Button>
          </span>
        </header>
        <Sheet open={sheet} onOpenChange={setSheet} title="Details">
          <p style={{ margin: 0 }}>A sheet, as a day's details open in a calendar.</p>
        </Sheet>
        <div id="segment">
          <SegmentedControl aria-label="View" value={view} onValueChange={setView} items={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]} />
        </div>
        {on.map((value, i) => (
          <label key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            Setting {i + 1}
            <Switch checked={value} onCheckedChange={(next) => setOn(on.map((v, j) => (j === i ? next : v)))} />
          </label>
        ))}
        <div dir="ltr">
          <Slider aria-label="Level" value={level} onValueChange={setLevel} />
        </div>
        <Progress value={level} aria-label="Done" />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {Array.from({ length: 16 }, (_, i) => (
            <Button key={i} variant={i % 4 === 0 ? "filled" : undefined}>
              Button {i + 1}
            </Button>
          ))}
        </div>
        {Array.from({ length: 40 }, (_, i) => (
          <p key={i} style={{ margin: 0, padding: 14, borderRadius: 18, background: picture ? "rgb(0 0 0 / 0.25)" : i % 3 ? "#e8e8ee" : "#ffd60a" }}>
            Row {i + 1}: long content that scrolls under the tab bar, as a list of days or occasions does.
          </p>
        ))}
      </main>
      <div id="bar" key={`bar-${screen}`} style={{ position: "fixed", insetInline: 16, bottom: 20, display: "flex", justifyContent: "center" }}>
        <TabBar
          aria-label="Sections"
          value={tab}
          onValueChange={setTab}
          items={[
            { value: "today", label: "Today", icon: dot },
            { value: "calendar", label: "Calendar", icon: dot },
            { value: "tools", label: "Tools", icon: dot },
            { value: "settings", label: "Settings", icon: dot },
          ]}
        />
      </div>
    </LiquentProvider>
  );
}

document.documentElement.lang = fa ? "fa" : "en";
document.documentElement.dir = fa ? "rtl" : "ltr";
document.body.style.margin = "0";
document.body.style.background = picture ? "#000" : "#f2f2f7";
createRoot(document.getElementById("root")!).render(<App />);
