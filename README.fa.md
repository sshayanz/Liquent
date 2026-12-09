<div dir="rtl" align="right">

<p align="center">
  <img src=".github/assets/hero-fa.jpg" alt="Liquent، Liquid Glass برای React" width="100%" />
</p>

<h1 align="center">Liquent</h1>

<p align="center">
  <b>Liquid Glass برای React</b><br />
  کامپوننت‌هایی که از اول با فارسی و راست‌به‌چپ هم درست کار می‌کنند.
</p>

<p align="center">
  <a href="https://liquent.cc.cd"><b>مستندات و نمونه‌های زنده</b></a>
  &nbsp;·&nbsp;
  <a href="https://www.npmjs.com/package/liquent">npm</a>
  &nbsp;·&nbsp;
  <a href="README.md">English</a>
</p>

<br />

## شیشه‌ای که واقعی به نظر می‌رسد

شیشه‌ی Liquent مثل یک شیشه‌ی واقعی رفتار می‌کند: پشت خودش را در لبه‌ها کج می‌کند، وسطش کمی مات است و لبه‌هایش برق می‌زند. وقتی انگشتتان را روی یک کنترل نگه دارید، به یک عدسی کوچک تبدیل می‌شود و وقتی رها کنید، نرم سر جایش برمی‌گردد. در Chrome و Safari هم یکسان دیده می‌شود.

## با فارسی مشکلی ندارد

راست‌به‌چپ از اول در خود کتابخانه در نظر گرفته شده. همه‌ی کامپوننت‌ها در صفحه‌ی فارسی درست چیده می‌شوند، درست حرکت می‌کنند و با کلیدهای جهت‌نما هم درست کار می‌کنند. حروف فارسی حتی زیر شیشه هم به هم چسبیده می‌مانند.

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
| **پنل‌ها** | <code>Glass</code> · <code>Card</code> · <code>Sheet</code> · <code>Dialog</code> · <code>Modal</code> · <code>Popover</code> · <code>ScrollArea</code> |
| **ناوبری** | <code>TabBar</code> · <code>NavigationBar</code> · <code>Toolbar</code> · <code>Sidebar</code> · <code>SegmentedControl</code> · <code>PageControl</code> |
| **لیست‌ها** | <code>List</code> · <code>ListItem</code> · <code>Disclosure</code> |
| **دکمه‌ها و منوها** | <code>Button</code> · <code>Menu</code> · <code>ContextMenu</code> |
| **ورودی** | <code>Input</code> · <code>SearchField</code> · <code>Combobox</code> · <code>Select</code> |
| **انتخاب** | <code>Switch</code> · <code>Checkbox</code> · <code>RadioGroup</code> · <code>Slider</code> · <code>Stepper</code> |
| **وضعیت** | <code>Progress</code> · <code>Spinner</code> · <code>Gauge</code> · <code>Badge</code> · <code>Toast</code> · <code>Tooltip</code> |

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

استایل‌ها خودشان همراه کامپوننت‌ها می‌آیند و لازم نیست کار دیگری بکنید. فقط اگر پروژه‌تان رندر سمت سرور (SSR) دارد، فایل `liquent/styles.css` را هم در layout اصلی import کنید.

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

با `LiquentProvider` متن‌هایی که خود کامپوننت‌ها دارند فارسی می‌شوند؛ مثل دکمه‌ی پاک کردن، کلمه‌ی «جستجو» در فیلد جستجو و پیام «نتیجه‌ای پیدا نشد». اگر خودتان متنی بدهید، همان نمایش داده می‌شود.

### شفاف یا مات

مثل تنظیم Liquid Glass در iOS، خودتان انتخاب می‌کنید شیشه چقدر شفاف باشد:

</div>

```tsx
<LiquentProvider glass="clear">…</LiquentProvider>   // "clear"، "tinted" یا عددی از 0 تا 1
```

<div dir="rtl" align="right">

یا در CSS مقدار `--lq-glass-tint` را بدهید: `0` شفاف، `0.5` حالت پیش‌فرض iOS و `1` مات.

### عکس پشت شیشه

روی عکس، ویدیو یا `<canvas>`ی که شیشه رویش قرار می‌گیرد `data-liquent-backdrop` بگذارید تا همه‌ی مرورگرها، از جمله Safari و همه‌ی مرورگرهای آیفون، آن را مثل سایت خم کنند:

</div>

```tsx
<img src="/wallpaper.jpg" alt="" data-liquent-backdrop />
```

<div dir="rtl" align="right">

Chrome هر چیزی را که پشت شیشه باشد خم می‌کند، چه علامت داشته باشد چه نه. Safari نمی‌تواند خود محتوای صفحه را خم کند؛ آنجا شیشه روی محتوای بدون علامت مات می‌شود، و لنز تب‌بار یا سگمنت وقتی نگه داشته شود، صفحه‌ی اطرافش را خودش می‌کشد و خم می‌کند. روی صفحه‌ی ساده و روشن، مثل خود iOS، لنز تب‌بار یک شیشه‌ی شفاف است و لنز سگمنت یک حباب روشن روی ریلِ طوسی. اگر روی canvas نقاشی کنید، شیشه فریم‌به‌فریم دنبالش می‌کند.

### سرعت و عملکرد

وقتی به چیزی دست نمی‌زنید، هیچ کاری در پس‌زمینه انجام نمی‌شود. کار اصلی اول انجام می‌شود: شکل، لبه و نقشه‌های هر شیشه ساخته می‌شود و اولین بالا آمدن لنز وقتی صفحه بیکار است یک بار تمرین می‌شود تا اولین لمس روان باشد. خم و مات کردن پشت شیشه در هر فریمِ کشیدن پردازش زیادی می‌خواهد؛ برای همین بهترین عملکرد روی آیفون ۱۱ و جدیدتر، یا گوشی‌های هم‌رده‌ی آن است و گوشی‌های قدیمی یا ضعیف ممکن است روان نباشند.

همه‌ی کامپوننت‌ها با هم حدود ۶۷ کیلوبایت اسکریپت و ۲۵ کیلوبایت استایل (فشرده) هستند. باندلرها فقط کامپوننت‌هایی را که import کرده‌اید نگه می‌دارند؛ مثلاً `Switch` به‌تنهایی حدود ۲۰ کیلوبایت اسکریپت است. استایل‌ها یک‌جا می‌آیند.

## چرا Liquent؟

بیشتر کتابخانه‌های Liquid Glass برای وب فقط یک افکت در یک کامپوننت هستند و اغلبشان در Safari اصلاً شیشه را خم نمی‌کنند. Liquent یک کتابخانه‌ی کامل است: ۳۴ کامپوننت که در Chrome و (با WebGL) در Safari و همه‌ی مرورگرهای آیفون پشتشان را خم می‌کنند، لنزی که مثل iOS نگه می‌دارید و می‌کشید و از روی ضبط صفحه‌ی iOS 27 اندازه گرفته شده، و راست‌به‌چپِ درست در همه‌جا. مقایسه با بقیه و کارهای باقی‌مانده در [ROADMAP.md](ROADMAP.md) است.

## ویژگی‌ها

- **تب‌بار iOS 27، اندازه‌گیری‌شده:** انگشت را روی تب نگه دارید تا لنز بالا بیاید و زیرش را بزرگ‌تر نشان دهد. نوار پشت لنز با همان منحنی، نوارهای تیره و هاله‌ی iOS باریک‌تر دیده می‌شود. همه از روی اسکرین‌شات‌های iOS 27.2 اندازه گرفته شده‌اند.
- **فرم:** به `Switch` و `SegmentedControl` یک `name` بدهید تا مقدارشان با فرم ارسال شود.
- **جستجوی فارسی:** در `Combobox` فرقی نمی‌کند کاربر «ي» تایپ کند یا «ی»، «ك» یا «ک»، با نیم‌فاصله یا بدون آن، یا عدد را فارسی بنویسد یا انگلیسی؛ همه پیدا می‌شوند.
- **رنگ درست:** شیشه دور خودش هاله‌ی رنگی نمی‌اندازد و رنگ عکس‌های پشتش را خراب نمی‌کند.
- **منوی باهوش:** اگر منو کنار لبه‌ی صفحه باشد، خودش به طرف دیگر باز می‌شود.
- **برای همه:** با صفحه‌کلید کار می‌کند و تنظیمات دسترس‌پذیری سیستم مثل کاهش حرکت و کاهش شفافیت را رعایت می‌کند.
- **تم روشن و تیره:** هر دو آماده‌اند و ظاهر را می‌شود با متغیرهای CSS تغییر داد.

## توسعه

</div>

```bash
npm install
npm test
cd site && npm install && npm run dev   # http://localhost:5199
```

<div dir="rtl" align="right">

## مجوز

با مجوز [MIT](LICENSE) منتشر شده و استفاده از آن آزاد است. توضیح کدهایی که از پروژه‌های دیگر آمده در فایل [NOTICE](NOTICE) است.

<sub>Liquid Glass طراحی شرکت Apple است. Liquent یک پروژه‌ی مستقل است و ربطی به Apple ندارد.</sub>

</div>
