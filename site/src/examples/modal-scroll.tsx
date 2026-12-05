import { Button, Modal } from "liquent";
import { type CSSProperties, useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Release notes…</Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Release notes"
        action={<Button onClick={() => setOpen(false)}>Done</Button>}
        style={{ "--lq-modal-width": "440px", "--lq-modal-height": "420px" } as CSSProperties}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} style={{ margin: "0 0 12px" }}>
            Version 1.{12 - i}: glass that bends what's behind it, a lens that lifts as it's held, and springs that take up where a drag
            lets go.
          </p>
        ))}
      </Modal>
    </>
  );
}
