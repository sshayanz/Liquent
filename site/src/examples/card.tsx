import { Card, CardFooter, CardHeader, CardTitle } from "liquent";

const sun = (
  <svg viewBox="0 0 24 24" fill="none" stroke="#ffcc00" strokeWidth={2} strokeLinecap="round">
    <circle cx="12" cy="12" r="4" fill="#ffcc00" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

export default function Example() {
  return (
    <Card size="small" role="group" aria-label="Weather">
      <CardHeader icon={sun}>
        <CardTitle>Tehran</CardTitle>
      </CardHeader>
      <span style={{ fontSize: 46, fontWeight: 300, lineHeight: 1 }}>24°</span>
      <CardFooter>Sunny · H 27° L 15°</CardFooter>
    </Card>
  );
}
