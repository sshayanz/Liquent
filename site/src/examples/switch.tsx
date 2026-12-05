import { Switch } from "liquent";
import { useState } from "react";

export default function Example() {
  const [on, setOn] = useState(true);
  return <Switch aria-label="Wi-Fi" checked={on} onCheckedChange={setOn} />;
}
