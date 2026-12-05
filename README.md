# Liquent

Liquid Glass components for React: glass that bends, frosts and lights what's behind it, in Chrome and Safari. Built for right-to-left and Persian pages as well as English ones.

**Docs and live examples:** [liquent.billx.ir](https://liquent.billx.ir)

[فارسی](#فارسی)

## Install

```bash
npm install liquent
```

```tsx
import { Button, Switch } from "liquent";

export function Settings() {
  return (
    <div>
      <Switch aria-label="Wi-Fi" defaultChecked />
      <Button variant="filled">Continue</Button>
    </div>
  );
}
```

Styles come with the components. With server rendering, also import `liquent/styles.css` in your root layout.

## Right to left and Persian

Set the page's direction and wrap the app once:

```tsx
import { LiquentProvider } from "liquent";

// <html lang="fa" dir="rtl">
<LiquentProvider locale="fa">
  <App />
</LiquentProvider>;
```

Every component lays out, moves and responds to keys correctly under `dir="rtl"`. The provider sets the words the components carry on their own, such as the name of a field's clear button, a search field's placeholder, or an empty list's text. Text you pass in props always wins.

## Components

Glass · Button · Switch · Slider · Stepper · SegmentedControl · TabBar · Toolbar · Menu · ContextMenu · Sheet · Dialog · Modal · Sidebar · ScrollArea · Input · SearchField · Combobox · Select · Checkbox · RadioGroup · Progress · Spinner

## Develop

```bash
npm install
npm test
cd site && npm install && npm run dev   # http://localhost:5199
```

## License

[MIT](LICENSE). See [NOTICE](NOTICE) for third-party notices.

---

## فارسی

Liquent کتابخانه‌ای از کامپوننت‌های React با افکت Liquid Glass (شیشه‌ی مایع) است. شیشه‌اش پشت خودش را می‌شکند، مات می‌کند و روشن می‌کند. در Chrome و Safari کار می‌کند و از اول برای صفحه‌های راست‌به‌چپ و فارسی ساخته شده است.

**مستندات و نمونه‌های زنده:** [liquent.billx.ir](https://liquent.billx.ir)

### نصب

```bash
npm install liquent
```

### راست‌به‌چپ و فارسی

جهت صفحه را راست‌به‌چپ کن (`<html lang="fa" dir="rtl">`) و برنامه را یک بار داخل `LiquentProvider` بگذار:

```tsx
<LiquentProvider locale="fa">
  <App />
</LiquentProvider>
```

همه‌ی کامپوننت‌ها در راست‌به‌چپ درست چیده می‌شوند، درست حرکت می‌کنند و کلیدهای جهت را درست جواب می‌دهند. متن‌های داخلی هم فارسی می‌شوند، مثل نام دکمه‌ی پاک کردن، متن پیش‌فرض جستجو و پیام «نتیجه‌ای پیدا نشد». جستجو در Combobox (فیلد انتخاب با تایپ) «ي» و «ی»، «ك» و «ک»، نیم‌فاصله و اعداد فارسی و انگلیسی را یکی می‌گیرد.
