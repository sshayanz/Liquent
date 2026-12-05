import { Button, toast, Toaster } from "liquent";

const check = (
  <svg viewBox="0 0 22 22" fill="none" stroke="#30d158" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="11" cy="11" r="9" />
    <path d="m7 11.3 2.6 2.6L15 8.5" />
  </svg>
);

export default function Example() {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <Toaster />
      <Button onClick={() => toast("Saved", { description: "To iCloud Drive", icon: check })}>Save</Button>
      <Button destructive onClick={() => toast("Moved to Trash", { action: { label: "Undo", onSelect: () => toast("Restored") } })}>
        Delete
      </Button>
    </div>
  );
}
