<div dir="rtl" align="right">

<p align="center">
  <img src=".github/assets/hero-fa.jpg" alt="Liquent، جلوه‌ی شیشه‌ی مایع برای React" width="100%" />
</p>

<h1 align="center">Liquent</h1>

<p align="center">
  <b>جلوه‌ی شیشه‌ی مایع (Liquid Glass) برای React</b><br />
  کامپوننت‌هایی که از ابتدا برای فارسی و راست‌به‌چپ طراحی شده‌اند.
</p>

<p align="center">
  <a href="https://liquent.billx.ir"><b>مستندات و نمونه‌های زنده</b></a>
  &nbsp;·&nbsp;
  <a href="https://www.npmjs.com/package/liquent">npm</a>
  &nbsp;·&nbsp;
  <a href="README.md">English</a>
</p>

<br />

## شیشه، همان‌طور که باید باشد

شیشه‌ی Liquent نور را مانند شیشه‌ی واقعی می‌شکند: پس‌زمینه را در لبه‌ها خم می‌کند، در میانه مات می‌کند و لبه‌هایش برق می‌زند. کنترلی را که نگه دارید به عدسی تبدیل می‌شود و با رها کردنش، نرم به جای خود برمی‌گردد. این جلوه در Chrome و Safari، روی عکس، ویدیو و محتوای زنده‌ی صفحه یکسان دیده می‌شود.

## برای فارسی ساخته شده

پشتیبانی از راست‌به‌چپ در هسته‌ی کتابخانه است، نه وصله‌ای روی آن. همه‌ی کامپوننت‌ها در صفحه‌ی راست‌به‌چپ درست چیده می‌شوند، درست حرکت می‌کنند و به کلیدهای جهت‌نما درست پاسخ می‌دهند. حروف فارسی حتی زیر شیشه هم پیوسته می‌مانند.

<p align="center">
  <img src=".github/assets/rtl-fa.jpg" alt="مقایسه‌ی کنترل‌ها در صفحه‌ی راست‌به‌چپ" width="100%" />
</p>

## کامپوننت‌ها

<table>
  <tr>
    <td align="center" width="50%">
      <img src=".github/assets/components/tabbar-fa.jpg" alt="نوار تب" width="100%" /><br />
      <b>نوار تب</b><br /><code>TabBar</code>
    </td>
    <td align="center" width="50%">
      <img src=".github/assets/components/segmented-fa.jpg" alt="کنترل چندگزینه‌ای" width="100%" /><br />
      <b>کنترل چندگزینه‌ای</b><br /><code>SegmentedControl</code>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src=".github/assets/components/switches-fa.jpg" alt="کلید و شمارنده" width="100%" /><br />
      <b>کلید و شمارنده</b><br /><code>Switch · Stepper</code>
    </td>
    <td align="center" width="50%">
      <img src=".github/assets/components/slider-fa.jpg" alt="لغزنده" width="100%" /><br />
      <b>لغزنده</b><br /><code>Slider</code>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src=".github/assets/components/toolbar-fa.jpg" alt="نوار ابزار و جستجو" width="100%" /><br />
      <b>نوار ابزار و جستجو</b><br /><code>Toolbar · SearchField</code>
    </td>
    <td align="center" width="50%">
      <img src=".github/assets/components/menu-fa.jpg" alt="منو" width="100%" /><br />
      <b>منو</b><br /><code>Menu</code>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src=".github/assets/components/sheet-fa.jpg" alt="برگه" width="100%" /><br />
      <b>برگه</b><br /><code>Sheet</code>
    </td>
    <td align="center" width="50%">
      <img src=".github/assets/components/dialog-fa.jpg" alt="هشدار" width="100%" /><br />
      <b>هشدار</b><br /><code>Dialog</code>
    </td>
  </tr>
</table>

<br />

| دسته | کامپوننت‌ها |
| --: | --: |
| **سطح‌ها** | <code>Glass</code> · <code>Sheet</code> · <code>Dialog</code> · <code>Modal</code> · <code>ScrollArea</code> |
| **ناوبری** | <code>TabBar</code> · <code>Toolbar</code> · <code>Sidebar</code> · <code>SegmentedControl</code> |
| **فرمان‌ها** | <code>Button</code> · <code>Menu</code> · <code>ContextMenu</code> |
| **ورودی** | <code>Input</code> · <code>SearchField</code> · <code>Combobox</code> · <code>Select</code> |
| **انتخاب** | <code>Switch</code> · <code>Checkbox</code> · <code>RadioGroup</code> · <code>Slider</code> · <code>Stepper</code> |
| **وضعیت** | <code>Progress</code> · <code>Spinner</code> |

## نصب و شروع

</div>

```bash
npm install liquent
```

```tsx
import { Button, Switch } from "liquent";

export function Settings() {
  return (
    <>
      <Switch aria-label="Wi-Fi" defaultChecked />
      <Button variant="filled">Continue</Button>
    </>
  );
}
```

<div dir="rtl" align="right">

استایل‌ها همراه کامپوننت‌ها بارگذاری می‌شوند. در پروژه‌هایی که رندر سمت سرور دارند، فایل `liquent/styles.css` را هم در layout اصلی import کنید.

### فارسی و راست‌به‌چپ

</div>

```tsx
import { LiquentProvider } from "liquent";

// <html lang="fa" dir="rtl">
export default function Root({ children }) {
  return <LiquentProvider locale="fa">{children}</LiquentProvider>;
}
```

<div dir="rtl" align="right">

با `LiquentProvider` متن‌های پیش‌فرض کامپوننت‌ها فارسی می‌شوند؛ مثل نام دکمه‌ی پاک کردن، متن راهنمای جستجو و پیام «نتیجه‌ای پیدا نشد». متنی که خودتان در props بدهید همیشه اولویت دارد.

## ویژگی‌ها

- **فرم‌های معمولی:** کافی است به `Switch` و `SegmentedControl` یک `name` بدهید تا مقدارشان همراه فرم ارسال شود.
- **جستجوی فارسی:** `Combobox` تفاوت «ي» و «ی»، «ك» و «ک»، نیم‌فاصله و ارقام فارسی، عربی و لاتین را نادیده می‌گیرد. تابع `foldText` برای جستجوی سمت سرور هم در دسترس است.
- **رنگ دقیق:** شیشه در حالت عادی هاله‌ی رنگی نمی‌سازد و روی نمایشگرهای P3 رنگ تصاویر پشتش حفظ می‌شود.
- **منوی هوشمند:** منویی که کنار لبه‌ی پنجره باز شود، خودبه‌خود به سمت مقابل باز می‌شود.
- **دسترس‌پذیری:** کنترل‌های بومی فرم و dialog مرورگر، پشتیبانی کامل از صفحه‌کلید، و رعایت تنظیمات کاهش حرکت، کاهش شفافیت و افزایش کنتراست سیستم.
- **قابل شخصی‌سازی:** حالت روشن و تیره، و تنظیم ظاهر با متغیرهای CSS.

## توسعه

</div>

```bash
npm install
npm test
cd site && npm install && npm run dev   # http://localhost:5199
```

<div dir="rtl" align="right">

## مجوز

منتشرشده با مجوز [MIT](LICENSE). اطلاعیه‌های مربوط به کد شخص ثالث در فایل [NOTICE](NOTICE) آمده است.

<sub>Liquid Glass زبان طراحی شرکت Apple است. Liquent پروژه‌ای مستقل است و هیچ وابستگی یا تأییدی از سوی Apple ندارد.</sub>

</div>
