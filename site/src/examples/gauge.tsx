import { Gauge } from "liquent";
import type { CSSProperties } from "react";

export default function Example() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
      <Gauge aria-label="Battery" value={72} tint="#34c759" />
      <Gauge aria-label="Air quality" value={38} max={150} minLabel="0" maxLabel="150" tint="#ffcc00" style={{ "--lq-gauge-size": "80px" } as CSSProperties} />
    </div>
  );
}
