import { Button, Popover, Switch } from "liquent";
import { useState } from "react";

export default function Example() {
  const [shared, setShared] = useState(true);
  return (
    <Popover aria-label="Share album" trigger={<Button>Share album</Button>}>
      <div style={{ display: "grid", gap: 12, width: 240 }}>
        <strong>Share album</strong>
        <span style={{ opacity: 0.7 }}>Anyone with the link can see these photos.</span>
        <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          Public link
          <Switch checked={shared} onCheckedChange={setShared} />
        </label>
      </div>
    </Popover>
  );
}
