import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { Card, CardFooter, CardHeader, CardTitle, Disclosure, Gauge, List, ListItem, NavigationBar, Switch } from "../src";

afterEach(cleanup);

test("List names its rows by its header, and a row that acts is a button with a chevron", () => {
  const open = vi.fn();
  render(
    <List header="Network" footer="Ask before joining">
      <ListItem label="Wi-Fi" detail="Home" onClick={open} />
      <ListItem label="Bluetooth" accessory={<Switch aria-label="Bluetooth" checked onCheckedChange={() => {}} />} />
      <ListItem label="Help" href="/help" />
    </List>,
  );
  const list = screen.getByRole("list", { name: "Network" });
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  const wifi = screen.getByRole("button", { name: /Wi-Fi/ });
  expect(wifi.textContent).toContain("Home");
  expect(wifi.querySelector(".lq-list-chevron")).toBeTruthy();
  fireEvent.click(wifi);
  expect(open).toHaveBeenCalledOnce();
  // A row with a control of its own has no chevron, and isn't a button.
  expect(screen.getByRole("switch", { name: "Bluetooth" })).toBeTruthy();
  expect(list.querySelectorAll(".lq-list-chevron")).toHaveLength(2);
  expect(screen.getByRole("link", { name: /Help/ }).getAttribute("href")).toBe("/help");
  expect(screen.getByText("Ask before joining")).toBeTruthy();
});

test("A chosen row shows a check, and a destructive one is marked", () => {
  render(
    <List aria-label="Sort">
      <ListItem label="Name" accessory="check" />
      <ListItem label="Sign Out" destructive onClick={() => {}} accessory="none" />
    </List>,
  );
  expect(screen.getAllByRole("listitem")[0]!.querySelector(".lq-list-check")).toBeTruthy();
  const out = screen.getByRole("button", { name: "Sign Out" });
  expect(out.hasAttribute("data-destructive")).toBe(true);
  expect(out.querySelector(".lq-list-chevron")).toBeNull();
});

test("Card is glass with a widget's size and its parts", () => {
  render(
    <Card size="small" role="group" aria-label="Weather">
      <CardHeader icon={<svg />}>
        <CardTitle>Tehran</CardTitle>
      </CardHeader>
      <CardFooter>Sunny</CardFooter>
    </Card>,
  );
  const card = screen.getByRole("group", { name: "Weather" });
  expect(card.classList.contains("lq-glass")).toBe(true);
  expect(card.getAttribute("data-size")).toBe("small");
  expect(screen.getByRole("heading", { name: "Tehran" })).toBeTruthy();
});

test("Gauge is a meter, clamped to its range", () => {
  const { rerender } = render(<Gauge aria-label="Battery" value={40} />);
  const meter = screen.getByRole("meter", { name: "Battery" });
  expect(meter.getAttribute("aria-valuenow")).toBe("40");
  expect(meter.style.getPropertyValue("--lq-gauge")).toBe("0.4");
  expect(meter.textContent).toBe("40");
  rerender(<Gauge aria-label="Battery" value={140} variant="linear" label="Full" />);
  expect(meter.style.getPropertyValue("--lq-gauge")).toBe("1");
  expect(meter.textContent).toBe("Full");
});

test("Disclosure opens and closes, and is out of reach closed", () => {
  const change = vi.fn();
  render(
    <Disclosure label="Advanced" onOpenChange={change}>
      <button type="button">Reset</button>
    </Disclosure>,
  );
  const toggle = screen.getByRole("button", { name: "Advanced" });
  const panel = document.getElementById(toggle.getAttribute("aria-controls")!)!;
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(panel.inert).toBe(true);
  fireEvent.click(toggle);
  expect(change).toHaveBeenCalledWith(true);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(panel.inert).toBe(false);
  expect(screen.getByRole("region", { name: "Advanced" })).toBe(panel);
});

test("NavigationBar has one heading, the large title, and its buttons", () => {
  render(
    <div>
      <NavigationBar title="Inbox" subtitle="Updated just now" trailing={<button type="button">Edit</button>} />
      <p>Mail</p>
    </div>,
  );
  expect(screen.getAllByRole("heading")).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Inbox");
  expect(screen.getByRole("button", { name: "Edit" })).toBeTruthy();
  expect(screen.getByText("Updated just now")).toBeTruthy();
});

test("A NavigationBar without a large title has its title in the bar", () => {
  const { container } = render(<NavigationBar title="Settings" large={false} />);
  const bar = container.querySelector("header")!;
  expect(bar.hasAttribute("data-collapsed")).toBe(true);
  expect(bar.querySelector("h1")?.textContent).toBe("Settings");
});
