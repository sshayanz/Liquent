import { List, ListItem, Switch } from "liquent";
import { useState } from "react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Example() {
  const [airplane, setAirplane] = useState(false);
  return (
    <List header="Connections" footer="Wi-Fi joins known networks by itself." style={{ width: 340 }}>
      <ListItem
        label="Airplane Mode"
        icon={icon("M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z")}
        iconTint="#ff9500"
        accessory={<Switch aria-label="Airplane Mode" checked={airplane} onCheckedChange={setAirplane} />}
      />
      <ListItem label="Wi-Fi" detail="Home" icon={icon("M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01")} iconTint="#0088ff" onClick={() => {}} />
      <ListItem label="Bluetooth" detail="On" icon={icon("m7 7 10 10-5 5V2l5 5L7 17")} iconTint="#0088ff" onClick={() => {}} />
    </List>
  );
}
