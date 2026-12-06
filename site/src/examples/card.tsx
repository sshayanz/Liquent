import { Card, CardFooter, CardTitle } from "liquent";

const here = (
  <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden>
    <path d="M14.6 1.4 1.9 6.6c-.6.3-.6 1.2.1 1.4l5 1.6 1.6 5c.2.7 1.1.7 1.4.1l5.2-12.7c.2-.5-.3-.9-.6-.6z" />
  </svg>
);

const cloud = (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style={{ color: "var(--lq-foreground)" }} aria-hidden>
    <path d="M7 19a5 5 0 0 1-.6-10A6.5 6.5 0 0 1 19 9.8 4.6 4.6 0 0 1 18 19z" />
  </svg>
);

export default function Example() {
  return (
    <Card size="small" role="group" aria-label="Weather in New York" style={{ gap: 4 }}>
      <CardTitle style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span>New York</span>
        {here}
      </CardTitle>
      <span style={{ fontSize: 46, fontWeight: 300, lineHeight: 1, letterSpacing: "-0.02em" }}>16°</span>
      <CardFooter style={{ flexDirection: "column", alignItems: "flex-start", gap: 0, lineHeight: 1.25 }}>
        {cloud}
        <span style={{ color: "var(--lq-foreground)", fontSize: 14, fontWeight: 600 }}>Cloudy</span>
        <span style={{ fontWeight: 600 }}>H:19° L:15°</span>
      </CardFooter>
    </Card>
  );
}
