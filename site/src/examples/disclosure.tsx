import { Card, Disclosure, Slider, Switch } from "liquent";
import { useState } from "react";

export default function Example() {
  const [bold, setBold] = useState(false);
  const [size, setSize] = useState(50);
  return (
    <Card style={{ width: 300, paddingBlock: 6 }}>
      <Disclosure label="Text options">
        <div style={{ display: "grid", gap: 14, paddingBottom: 8 }}>
          <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            Bold Text
            <Switch checked={bold} onCheckedChange={setBold} />
          </label>
          <Slider aria-label="Text size" value={size} onValueChange={setSize} />
        </div>
      </Disclosure>
    </Card>
  );
}
