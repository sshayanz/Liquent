import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Badge, Button, dismissToast, LiquentProvider, PageControl, Popover, toast, Toaster, Tooltip } from "../src";

beforeEach(() => void vi.useFakeTimers());
afterEach(async () => {
  cleanup();
  await act(() => vi.advanceTimersByTimeAsync(2000));
  vi.useRealTimers();
});

test("Popover opens from its trigger, tells it so, and closes on Escape", async () => {
  render(
    <Popover aria-label="Share" trigger={<Button>Share</Button>}>
      <p>Anyone with the link</p>
    </Popover>,
  );
  const trigger = screen.getByRole("button", { name: "Share" });
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(trigger);
  const card = screen.getByRole("dialog", { name: "Share" });
  expect(card.textContent).toContain("Anyone with the link");
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(trigger.getAttribute("aria-controls")).toBe(card.id);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  // It shrinks back into the trigger, then it's gone.
  await act(() => vi.advanceTimersByTimeAsync(300));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("Popover closes on a press outside it", () => {
  render(
    <div>
      <Popover aria-label="Info" defaultOpen trigger={<Button>Info</Button>}>
        Inside
      </Popover>
      <p>Outside</p>
    </div>,
  );
  expect(screen.getByRole("dialog")).toBeTruthy();
  fireEvent.pointerDown(screen.getByText("Outside"));
  expect(screen.getByRole("button", { name: "Info" }).getAttribute("aria-expanded")).toBe("false");
});

test("Tooltip shows after the pointer rests, and describes what it's on", async () => {
  render(
    <Tooltip content="Add to Favourites">
      <Button aria-label="Favourite" />
    </Tooltip>,
  );
  const button = screen.getByRole("button", { name: "Favourite" });
  fireEvent.pointerEnter(button.parentElement!, { pointerType: "mouse" });
  expect(screen.queryByRole("tooltip")).toBeNull();
  await act(() => vi.advanceTimersByTimeAsync(600));
  const tip = screen.getByRole("tooltip");
  expect(tip.textContent).toBe("Add to Favourites");
  expect(button.getAttribute("aria-describedby")).toBe(tip.id);
  fireEvent.pointerLeave(button.parentElement!);
  expect(screen.queryByRole("tooltip")).toBeNull();
});

test("Tooltip isn't shown by a touch", async () => {
  render(
    <Tooltip content="Hidden">
      <Button>Press</Button>
    </Tooltip>,
  );
  fireEvent.pointerEnter(screen.getByRole("button").parentElement!, { pointerType: "touch" });
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(screen.queryByRole("tooltip")).toBeNull();
});

test("toast shows in the Toaster, goes by itself, and can be taken away sooner", async () => {
  render(<Toaster />);
  act(() => void toast("Saved", { description: "To iCloud Drive" }));
  expect(screen.getByRole("status").textContent).toContain("Saved");
  await act(() => vi.advanceTimersByTimeAsync(4400));
  expect(screen.queryByRole("status")).toBeNull();
  let id = 0;
  act(() => void (id = toast("Copied", { duration: Infinity })));
  await act(() => vi.advanceTimersByTimeAsync(10000));
  expect(screen.getByRole("status").textContent).toContain("Copied");
  act(() => dismissToast(id));
  await act(() => vi.advanceTimersByTimeAsync(400));
  expect(screen.queryByRole("status")).toBeNull();
});

test("a toast's action runs and closes it", async () => {
  const undo = vi.fn();
  render(<Toaster />);
  act(() => void toast("Deleted", { action: { label: "Undo", onSelect: undo } }));
  fireEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(undo).toHaveBeenCalledOnce();
  await act(() => vi.advanceTimersByTimeAsync(400));
  expect(screen.queryByRole("status")).toBeNull();
});

test("PageControl marks the current page and turns with the arrows, right to left too", () => {
  const changed = vi.fn();
  const { rerender } = render(<PageControl aria-label="Photos" count={4} defaultValue={1} onValueChange={changed} />);
  const dots = screen.getAllByRole("button");
  expect(dots).toHaveLength(4);
  expect(dots[1]!.getAttribute("aria-current")).toBe("page");
  expect(dots[1]!.getAttribute("aria-label")).toBe("Page 2 of 4");
  fireEvent.keyDown(dots[1]!, { key: "ArrowRight" });
  expect(changed).toHaveBeenLastCalledWith(2);
  rerender(
    <div dir="rtl" style={{ direction: "rtl" }}>
      <LiquentProvider locale="fa">
        <PageControl aria-label="عکس‌ها" count={4} value={1} onValueChange={changed} />
      </LiquentProvider>
    </div>,
  );
  const persian = screen.getAllByRole("button");
  expect(persian[1]!.getAttribute("aria-label")).toBe("صفحه‌ی 2 از 4");
  // Right to left, the left arrow goes forward.
  fireEvent.keyDown(persian[1]!, { key: "ArrowLeft" });
  expect(changed).toHaveBeenLastCalledWith(2);
});

test("Badge takes a tint", () => {
  render(
    <Badge variant="filled" tint="#ff3b30">
      3
    </Badge>,
  );
  const badge = screen.getByText("3");
  expect(badge.dataset.variant).toBe("filled");
  expect(badge.style.getPropertyValue("--lq-badge-tint")).toBe("#ff3b30");
});
