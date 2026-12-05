import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Combobox, foldText, Input, LiquentProvider, SearchField, SegmentedControl, Spinner, Stepper, Switch } from "../src";

beforeEach(() => void vi.useFakeTimers());
afterEach(async () => {
  cleanup();
  await act(() => vi.advanceTimersByTimeAsync(2000));
  vi.useRealTimers();
});

test("LiquentProvider names the built-in buttons and texts in Persian", () => {
  render(
    <LiquentProvider locale="fa">
      <Input aria-label="نام" defaultValue="شایان" clearable />
      <Stepper aria-label="تعداد" />
      <Spinner />
      <SearchField aria-label="جستجو در کتابخانه" />
    </LiquentProvider>,
  );
  expect(screen.getByRole("button", { name: "پاک کردن" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "کم کردن" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "زیاد کردن" })).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "در حال بارگذاری" })).toBeTruthy();
  expect((screen.getByRole("searchbox") as HTMLInputElement).placeholder).toBe("جستجو");
});

test("labels given to the provider, and text given in props, win", () => {
  render(
    <LiquentProvider locale="fa" labels={{ clear: "حذف متن" }}>
      <Input aria-label="نام" defaultValue="x" clearable />
      <SearchField aria-label="جستجو" placeholder="شعر یا شاعر" />
    </LiquentProvider>,
  );
  expect(screen.getByRole("button", { name: "حذف متن" })).toBeTruthy();
  expect((screen.getByRole("searchbox") as HTMLInputElement).placeholder).toBe("شعر یا شاعر");
});

test("without a provider the words are English, as before", () => {
  render(<Input aria-label="Name" defaultValue="x" clearable />);
  expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
});

test("a named Switch sends its value with its form only while on", () => {
  render(
    <form data-testid="form">
      <Switch aria-label="Notify" name="notify" defaultChecked />
      <Switch aria-label="Dark" name="dark" value="yes" />
    </form>,
  );
  const sent = () => [...new FormData(screen.getByTestId("form") as HTMLFormElement).entries()];
  expect(sent()).toEqual([["notify", "on"]]);
  fireEvent.click(screen.getByRole("switch", { name: "Dark" }));
  expect(sent()).toEqual([
    ["notify", "on"],
    ["dark", "yes"],
  ]);
});

test("a named SegmentedControl sends the selected value with its form", () => {
  render(
    <form data-testid="form">
      <SegmentedControl
        aria-label="Density"
        name="density"
        defaultValue="comfy"
        items={[
          { value: "compact", label: "Compact" },
          { value: "comfy", label: "Comfortable" },
        ]}
      />
    </form>,
  );
  expect([...new FormData(screen.getByTestId("form") as HTMLFormElement).entries()]).toEqual([["density", "comfy"]]);
});

test("foldText matches Persian however it was typed", () => {
  expect(foldText("كتاب")).toBe(foldText("کتاب"));
  expect(foldText("ميخواهم")).toBe(foldText("می‌خواهم"));
  expect(foldText("۱۲۳")).toBe("123");
  expect(foldText("١٢٣")).toBe("123");
  expect(foldText("  Apple ")).toBe("apple");
});

test("foldText matches German and Russian however they were typed", () => {
  expect(foldText("Müller")).toBe(foldText("muller"));
  expect(foldText("Straße")).toBe(foldText("strasse"));
  expect(foldText("Ёлка")).toBe(foldText("елка"));
  // Й is its own letter in Russian, not и with a mark.
  expect(foldText("Йошкар")).not.toBe(foldText("Иошкар"));
});

test("LiquentProvider names the built-in buttons in German and Russian", () => {
  const { unmount } = render(
    <LiquentProvider locale="de">
      <Input aria-label="Name" defaultValue="x" clearable />
    </LiquentProvider>,
  );
  expect(screen.getByRole("button", { name: "Löschen" })).toBeTruthy();
  unmount();
  render(
    <LiquentProvider locale="ru">
      <Stepper aria-label="Количество" />
    </LiquentProvider>,
  );
  expect(screen.getByRole("button", { name: "Увеличить" })).toBeTruthy();
});

test("Combobox finds a Persian item typed on an Arabic keyboard", () => {
  render(<Combobox aria-label="شهر" items={[{ value: "کرمان" }, { value: "یزد" }]} />);
  const field = screen.getByRole("combobox", { name: "شهر" });
  fireEvent.change(field, { target: { value: "كرمان" } });
  expect(screen.queryAllByRole("option").map((option) => option.textContent)).toEqual(["کرمان"]);
});

test("LiquentProvider sets how see-through the glass inside is, and lays nothing out to do it", () => {
  const { container, rerender } = render(<LiquentProvider glass="clear"><span id="in" /></LiquentProvider>);
  const box = container.querySelector<HTMLElement>("[data-liquent-glass]")!;
  expect(box.style.display).toBe("contents");
  expect(box.style.getPropertyValue("--lq-glass-tint")).toBe("0");
  rerender(<LiquentProvider glass={2}><span id="in" /></LiquentProvider>);
  expect(container.querySelector<HTMLElement>("[data-liquent-glass]")!.style.getPropertyValue("--lq-glass-tint")).toBe("1");
  rerender(<LiquentProvider><span id="in" /></LiquentProvider>);
  expect(container.querySelector("[data-liquent-glass]")).toBeNull();
  expect(container.querySelector("#in")).not.toBeNull();
});
