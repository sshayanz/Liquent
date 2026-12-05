# Roadmap

Liquent's aim is to be the reference implementation of Liquid Glass for the web: every iOS 27 and macOS 26 behaviour, measured from the real thing, light enough to ship on any page, and right in every language, Persian and other right-to-left languages included.

Measurements behind each item are in [research/](research/).

## Where the web stands

Most Liquid Glass libraries for the web are an effect, not a design system:

| Library | What it is | What it lacks |
| --- | --- | --- |
| liquid-glass-react | One React wrapper: SVG displacement, chromatic aberration, elasticity | Safari and Firefox get no refraction; no components |
| liquidGL | WebGL, one shared canvas behind the page | Glass must sit on one layer; no components |
| liquid-dom | WebGPU renderer driven by the DOM | Chrome only; no components |
| liquidglass (ybouane) | WebGL with Fresnel lighting | An effect; no components |
| @ios27_design_system/react | Components styled after iOS 27 | No lens gestures or right-to-left support that we found |

Not one of them has iOS's gestures: a lens you hold and drag, morphs between shapes, a bar that minimises on scroll. Not one of them works right to left, or covers macOS.

What Liquent already has and these don't:

- refraction in every browser, with WebGL drawing for Safari;
- more than 20 components;
- the lens gestures of iOS;
- right-to-left support and Persian search;
- form support and Display P3.

## Known weaknesses

Fixed since 0.2.0:

- Reduce Motion growth, the dark tab bar's rest and held colours, and the segmented control's iOS 27 look and lens.
- **Safari and every browser on iPhone** now bend what's behind a tab bar's or segmented control's lifted lens, drawn with WebGL over a marked picture, matched to Chromium's filter by screenshots of both (`.github/workflows/shots.yml`).
- The segmented control's lens bends its track and the page as the tab bar's does.
- A label the lifted lens passes over is no longer seen twice.
- The switch is mirrored right to left, as iOS's is.
- The docs site is live at liquent.billx.ir, in English, Persian, Russian and German.

Still open:

1. **Over plain page content in Safari** the lens can't bend what's behind it, since a page can't read its own pixels there; it keeps a fill instead. Only a marked picture is bent.
2. **Segmented control's smear:** what crosses its lens's rim is smeared a little narrower and lighter than iOS's. Its dark look isn't measured yet.
3. **Light page bands:** iOS greys the bands a little toward the bar's edge, and Liquent doesn't yet.
4. **Screenshot tests against iOS:** CI compares Chromium with WebKit, not yet with stored iOS references.
5. **Performance on phones:** each frame of a drag rebuilds the label lens's filter. It needs measuring on a mid-range Android phone and an iPhone.

## Next (0.3)

- [x] Tab bar: magnify under the lens, grow while held, carry the lens on a tap.
- [ ] **Tab bar accessory**: a glass capsule above the bar (Now Playing), with the same width and an 8 pt gap.
- [ ] **Minimise on scroll**: the tab bar collapses to a circle showing the selected icon, and the accessory slides into the same row as a compact capsule. Search becomes its own circle. It reverses on scrolling up. All of it morphs; nothing fades.
- [ ] **Search tab**: a circle that morphs into a top search field with a close circle.
- [ ] **Glass morph** (`GlassGroup`): glass shapes that merge and split as they move near each other, like SwiftUI's `GlassEffectContainer`. Menus, the search tab and minimise on scroll are built on it.
- [ ] **Menu grows out of its button** and shrinks back into it. Inline submenus that expand in place, and a segmented header.
- [ ] **Toolbar select mode**: a toolbar that morphs into a different set of actions.
- [ ] Slider and switch lens, matched side by side against Settings: lens size, rim, release timing.

## Then (0.4)

- [ ] **Control Center kit**:
  - module grid;
  - round toggles;
  - tall vertical sliders that fill from the bottom, with rubber-band stretch past either end;
  - media module;
  - open and close animation.
- [ ] Sheet detents with the glass thickening as the sheet rises.
- [ ] Scroll-edge effect: content blurring and fading under bars.
- [ ] Clear and Tinted glass settings, and Reduce Transparency.

## macOS 26 (Tahoe)

- [ ] Window chrome: a toolbar of grouped glass buttons, and a floating glass sidebar inset from the window's edge.
- [ ] macOS-sized controls: smaller hit areas, hover states, and focus rings for keyboard and pointer.
- [ ] Menus and popovers in the macOS style, with keyboard navigation and type-to-select.
- [ ] A Dock and a menu bar for demos and landing pages.
- [ ] `platform="macos"` on `LiquentProvider` to switch sizes and spacing.

## Site and docs

- [ ] A comparison page: the same scene in Liquent and in each library above, with frame time and bundle size.
- [ ] Every component page with a light and a dark demo, an RTL demo, and its measured iOS numbers.
- [x] Deploy to liquent.billx.ir.

## Performance budget

- Nothing animates unless it's touched; no frame runs at rest.
- Each component is tree-shakable; the site lists every component's size.
- Lenses build their filters during idle time, before the first press.
- `prefers-reduced-motion` turns every morph into a cross-fade.
