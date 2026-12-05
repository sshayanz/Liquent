import { Input } from "liquent";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 12, width: 240 }}>
      <Input aria-label="Width" defaultValue="240" inputMode="numeric" trailing="px" />
      <Input aria-label="Name" defaultValue="Sara" clearable />
    </div>
  );
}
