import { Progress } from "liquent";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 20, width: 280 }}>
      <Progress aria-label="Uploading" value={0.4} />
      <Progress aria-label="Connecting" />
    </div>
  );
}
