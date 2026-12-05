import { Button, Tooltip } from "liquent";

const glyph = (d: string) => (
  <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function Example() {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <Tooltip content="Share">
        <Button aria-label="Share" icon={glyph("M9 11V2.5M6 5l3-3 3 3M4.5 8.5v6h9v-6")} />
      </Tooltip>
      <Tooltip content="Add to Favourites">
        <Button aria-label="Favourite" icon={glyph("M9 14.5S3 11 3 6.8A3.2 3.2 0 0 1 9 5a3.2 3.2 0 0 1 6 1.8C15 11 9 14.5 9 14.5z")} />
      </Tooltip>
      <Tooltip content="Move to Trash" side="bottom">
        <Button aria-label="Delete" icon={glyph("M4 5.5h10M7 5.5V4h4v1.5M5.5 5.5l.5 9h6l.5-9")} />
      </Tooltip>
    </div>
  );
}
