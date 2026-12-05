import { Badge } from "liquent";

export default function Example() {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
      <Badge>New</Badge>
      <Badge variant="filled">3</Badge>
      <Badge variant="filled" tint="#ff3b30">
        12
      </Badge>
      <Badge tint="#64d2ff">Beta</Badge>
    </div>
  );
}
