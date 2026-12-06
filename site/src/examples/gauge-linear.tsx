import { Gauge } from "liquent";

export default function Example() {
  return (
    <Gauge
      aria-label="Temperature"
      variant="linear"
      value={21}
      min={12}
      max={27}
      label="21°"
      minLabel="12°"
      maxLabel="27°"
      tint="linear-gradient(to right, #5ac8fa, #ffcc00, #ff9500)"
      style={{ width: 240 }}
    />
  );
}
