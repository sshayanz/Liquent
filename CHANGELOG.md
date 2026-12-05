# Changelog

## 0.1.0 (unreleased)

First release of Liquent.

### Right to left

- `SegmentedControl` and `TabBar` place, drag and settle their selection correctly under `dir="rtl"`; arrow keys move to the choice on that side.
- `Slider`'s thumb follows the fill from the start edge.
- Menu rows, buttons with an icon, `Select`'s chevron, `Stepper`'s divider and `SidebarTrigger`'s icon follow the page's direction.
- `ContextMenu` opens towards the end of the text.
- Text drawn into glass in Safari keeps Persian and Arabic letters joined, and is placed correctly on right-to-left pages.

### Persian and other languages

- `LiquentProvider` sets the words components carry on their own (`locale="fa"` or `"en"`, or your own `labels`).
- `Combobox` matches Persian however it was typed: Arabic and Persian letter forms, half-spaces, Persian, Arabic and Latin digits. `foldText` is exported for server-side search.

### Forms

- `Switch` and `SegmentedControl` take a `name` and send their value with a native form.

### Glass

- Resting glass splits no colour at its rim by default (`--lq-glass-dispersion: 0`); lifted lenses still do. `--lq-switch-dispersion` and `--lq-slider-dispersion` set the switch's and slider's.
- Glass drawn with WebGL keeps Display P3 colours on wide-gamut screens.
- Menus open the other way, or are nudged inside the window, when they'd run off its edge.

### Naming

- Class names use the `lq-` prefix, custom properties `--lq-*`, attributes `data-liquent-*`.
