<p align="center">
  <img src=".github/assets/hero-en.jpg" alt="Liquent: Liquid Glass for React" width="100%" />
</p>

<h1 align="center">Liquent</h1>

<p align="center">
  <b>Liquid Glass for the web.</b><br />
  iOS 26 and iOS 27 style glass components for React: glass that bends, frosts and catches the light, in every direction you write.
</p>

<p align="center">
  <a href="https://liquent.cc.cd"><b>Docs and live demos</b></a>
  &nbsp;·&nbsp;
  <a href="https://www.npmjs.com/package/liquent">npm</a>
  &nbsp;·&nbsp;
  <a href="README.fa.md">فارسی</a>
</p>

<p align="center">
  <a href="https://github.com/sshayanz/Liquent/actions/workflows/ci.yml"><img src="https://github.com/sshayanz/Liquent/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://www.npmjs.com/package/liquent"><img src="https://img.shields.io/npm/v/liquent?color=0a84ff&label=npm" alt="npm version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-34c759" alt="MIT license" /></a>
</p>

<br />

## Glass that feels real.

Liquent's glass refracts whatever sits behind it: it bends it at the rim, frosts it in the middle, and catches the light along its edge. Hold a control and its selection lifts into a lens. Let go and it settles like liquid.

It looks right in Chrome and in Safari, and on photos, video and live page content.

## Built for every direction.

Right to left is part of the design, not an afterthought. Tab bars, segmented controls, sliders, menus and sidebars lay out, move and respond to the keyboard correctly under `dir="rtl"`. Persian and Arabic text stays joined, even inside the glass.

<p align="center">
  <img src=".github/assets/rtl-en.jpg" alt="Right-to-left controls before and after" width="100%" />
</p>

## Every control you need.

<table>
  <tr>
    <td align="center" width="50%">
      <img src=".github/assets/components/tabbar-en.jpg" alt="Tab Bar" width="100%" /><br />
      <b>Tab Bar</b><br /><code>TabBar</code>
    </td>
    <td align="center" width="50%">
      <img src=".github/assets/components/segmented-en.jpg" alt="Segmented Control" width="100%" /><br />
      <b>Segmented Control</b><br /><code>SegmentedControl</code>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src=".github/assets/components/switches-en.jpg" alt="Switch and Stepper" width="100%" /><br />
      <b>Switch and Stepper</b><br /><code>Switch · Stepper</code>
    </td>
    <td align="center" width="50%">
      <img src=".github/assets/components/slider-en.jpg" alt="Slider" width="100%" /><br />
      <b>Slider</b><br /><code>Slider</code>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src=".github/assets/components/toolbar-en.jpg" alt="Toolbar and Search" width="100%" /><br />
      <b>Toolbar and Search</b><br /><code>Toolbar · SearchField</code>
    </td>
    <td align="center" width="50%">
      <img src=".github/assets/components/menu-en.jpg" alt="Menu" width="100%" /><br />
      <b>Menu</b><br /><code>Menu</code>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src=".github/assets/components/sheet-en.jpg" alt="Sheet" width="100%" /><br />
      <b>Sheet</b><br /><code>Sheet</code>
    </td>
    <td align="center" width="50%">
      <img src=".github/assets/components/dialog-en.jpg" alt="Alert" width="100%" /><br />
      <b>Alert</b><br /><code>Dialog</code>
    </td>
  </tr>
</table>

<br />

| Category | Components |
| :-- | :-- |
| **Surfaces** | `Glass` · `Card` · `Sheet` · `Dialog` · `Modal` · `Popover` · `ScrollArea` |
| **Navigation** | `TabBar` · `NavigationBar` · `Toolbar` · `Sidebar` · `SegmentedControl` · `PageControl` |
| **Lists** | `List` · `ListItem` · `Disclosure` |
| **Actions** | `Button` · `Menu` · `ContextMenu` |
| **Input** | `Input` · `SearchField` · `Combobox` · `Select` |
| **Choice** | `Switch` · `Checkbox` · `RadioGroup` · `Slider` · `Stepper` |
| **Status** | `Progress` · `Spinner` · `Gauge` · `Badge` · `Toast` · `Tooltip` |

## Get started.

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

That's it. Styles ship with the components. With server rendering, also add `import "liquent/styles.css"` to your root layout.

### In Persian, or any right-to-left language

```tsx
import { LiquentProvider } from "liquent";

// <html lang="fa" dir="rtl">
export default function Root({ children }) {
  return <LiquentProvider locale="fa">{children}</LiquentProvider>;
}
```

The provider sets the words components carry on their own: the clear button's name, the search placeholder, the empty-list message. Anything you pass as a prop still wins.

### Clear or tinted

Like iOS's Liquid Glass setting, you choose how see-through the glass is:

```tsx
<LiquentProvider glass="clear">…</LiquentProvider>   // "clear", "tinted", or 0 to 1
```

Or set `--lq-glass-tint` in CSS: `0` is clear, `0.5` is iOS's default, `1` is tinted.

### A picture behind the glass

Mark the picture, video or `<canvas>` your glass sits over, and every browser bends it as the docs site does, Safari and every iPhone browser included:

```tsx
<img src="/wallpaper.jpg" alt="" data-liquent-backdrop />
```

Chrome bends anything behind glass, marked or not. Safari can't bend a page's own content, so there glass over unmarked content is frosted, and a held tab bar or segmented control draws the page round it into its lens and bends that. On a plain light page, as iOS's own look there, a held tab bar's lens is clear glass and a segmented control's a bright bubble over a grey track. A canvas you draw on is followed frame by frame.

### Performance

At rest nothing runs: once the page has settled, no frames are asked for. The work comes first: each piece of glass is fitted (its shape, rim and maps) and the first lift is rehearsed while the page is idle, so the first press is smooth. Bending and frosting what's behind glass on every frame of a drag takes real processing, so it runs best on an iPhone 11 or newer, or a phone of the same class; older or low-end phones may not keep up.

With every component, the library is about 67 kB of script and 25 kB of styles, compressed. Bundlers keep only the components you import: a `Switch` alone is about 20 kB of script. The styles come whole.

## Why Liquent.

Most Liquid Glass libraries for the web are one effect in one wrapper, and most of those show no refraction at all in Safari. Liquent is a component library: 34 controls that bend what's behind them in Chrome and, drawn with WebGL, in Safari and every iPhone browser; the held lens of iOS's tab bar, segmented control, switch and slider, measured from iOS 27 recordings; and right-to-left layout throughout. See [ROADMAP.md](ROADMAP.md) for how it compares and what's still missing.

## Thoughtful details.

- **The iOS 27 tab bar, measured.** Hold a tab and the lens lifts and magnifies what's under it. The bar behind it bends thinner, with iOS's curve, bands and halo, all fitted to iOS 27.2 screenshots.
- **Forms, natively.** `Switch` and `SegmentedControl` take a `name` and submit with a plain `<form>`.
- **Search that understands Persian.** `Combobox` matches «ي» and «ی», «ك» and «ک», half-spaces, and Persian, Arabic or Latin digits. `foldText` is exported for your server.
- **True colour.** Resting glass adds no colour fringe, and on wide-gamut screens Display P3 photos stay vivid behind it.
- **Edge aware.** Menus near the side of the window open the other way.
- **Accessible.** Real form controls and native `<dialog>`, keyboard support throughout, and respect for Reduce Motion, Reduce Transparency and Increase Contrast.
- **Themeable.** Light and dark out of the box, tuned with `--lq-*` custom properties.

## Develop.

```bash
npm install
npm test
cd site && npm install && npm run dev   # http://localhost:5199
```

## License.

[MIT](LICENSE) © sshayanz. Third-party notices are in [NOTICE](NOTICE).

<sub>Liquid Glass is a design language by Apple Inc. Liquent is an independent open-source project, not affiliated with or endorsed by Apple.</sub>
