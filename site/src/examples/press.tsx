import { Button } from "liquent";
import type { CSSProperties } from "react";

export default function Example() {
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
      <Button>Normal</Button>
      <Button style={{ "--lq-press-stretch": "none" } as CSSProperties}>None</Button>
    </div>
  );
}
