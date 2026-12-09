# Roadmap

Liquent's aim is to be the reference implementation of Liquid Glass for the web: every iOS 27 and macOS 26 behaviour, measured from the real thing, light enough to ship on any page, and right in every language, Persian and other right-to-left languages included.

Measurements behind each item are in [research/](research/).

## Where the web stands

Checked December 2026. Most Liquid Glass libraries for the web are an effect, not a design system:

| Library | What it is | What it lacks |
| --- | --- | --- |
| liquid-glass-react (rdev) | One React wrapper: SVG displacement, chromatic aberration, elasticity. The best known by far (about 6.8k stars, about 12k downloads a week). | Safari and Firefox get no displacement; no components |
| liquid-dom | WebGPU renderer driven by the DOM (about 2.6k stars) | Needs WebGPU; no components |
| liquidGL | WebGL, one shared canvas, a rasterised snapshot of the page | Glass on fixed-position elements; no components |
| liquidglass (ybouane), liquid-glass-js | WebGL with refraction and lighting | An effect; no components |
| Glisse (0kzh) | iOS 26 Liquid Glass for the web, the code Liquent grew from | Fewer components; no right to left |
| @zakisheriff/liquid-glass, glassyui, open-glass-ui and others | React components styled after iOS 26 | SVG filters or blur only: no refraction in Safari, no held lens, no right-to-left work that we found |

Not one of them has iOS's held lens (a selection you hold, drag and let settle), and not one works right to left.

What Liquent has and these don't:

- refraction in Chrome and, drawn with WebGL, in Safari and every iPhone browser;
- 34 components, with forms, keyboard support and native dialogs;
- the lens gestures of iOS, measured from iOS 27 screen recordings;
- right-to-left layout, Persian search and four documented languages;
- Display P3, Reduce Motion, Reduce Transparency and Increase Contrast.

What it doesn't have yet: their reach. liquid-glass-react's downloads come from being first and simple: one wrapper, one prop. Liquent's case has to be made in its docs and demos.

## Known weaknesses

Fixed since 0.2.0:

- Reduce Motion growth, the dark tab bar's rest and held colours, and the segmented control's iOS 27 look and lens.
- **Safari and every browser on iPhone** now bend what's behind a tab bar's or segmented control's lifted lens, drawn with WebGL over a marked picture, matched to Chromium's filter by screenshots of both (`.github/workflows/shots.yml`).
- The segmented control's lens bends its track and the page as the tab bar's does.
- A label the lifted lens passes over is no longer seen twice.
- The switch is mirrored right to left, as iOS's is.
- The docs site is live at liquent.cc.cd, in English, Persian, Russian and German.

Still open:

1. **Over plain page content in Safari** a page can't read its own pixels. A held tab bar or segmented control draws the page round it and bends that (0.5.0); on a plain light page its lens is clear or a bright bubble instead (0.5.2 to 0.5.5). Other glass over unmarked content is frosted, not bent.
2. **Segmented control's smear:** what crosses its lens's rim is smeared a little narrower and lighter than iOS's. Its dark look isn't measured yet.
3. **Light page bands:** iOS greys the bands a little toward the bar's edge, and Liquent doesn't yet.
4. **Screenshot tests against iOS:** CI compares Chromium with WebKit, not yet with stored iOS references.
5. **Performance on phones:** at rest nothing runs (no frames are asked for once the page has settled). The cost is up front: fitting each piece of glass (its shape, rim and maps) and rehearsing the first lift take the main thread for a few seconds after load on a slow phone. It runs best on an iPhone 11 or newer, or a phone of the same class, as the docs say. Measuring on a mid-range Android phone is still to do.
6. **One stylesheet for everything:** the styles (about 25 kB compressed) come whole with any component. Scripts are tree-shaken; styles aren't yet.

## Next

- [x] Tab bar: magnify under the lens, grow while held, carry the lens on a tap.
- [ ] **Tab bar accessory**: a glass capsule above the bar (Now Playing), with the same width and an 8 pt gap.
- [ ] **Minimise on scroll**: the tab bar collapses to a circle showing the selected icon, and the accessory slides into the same row as a compact capsule. Search becomes its own circle. It reverses on scrolling up. All of it morphs; nothing fades.
- [ ] **Search tab**: a circle that morphs into a top search field with a close circle.
- [ ] **Glass morph** (`GlassGroup`): glass shapes that merge and split as they move near each other, like SwiftUI's `GlassEffectContainer`. Menus, the search tab and minimise on scroll are built on it.
- [ ] **Menu grows out of its button** and shrinks back into it. Inline submenus that expand in place, and a segmented header.
- [ ] **Toolbar select mode**: a toolbar that morphs into a different set of actions.
- [ ] Slider and switch lens, matched side by side against Settings: lens size, rim, release timing.

## Then

- [ ] **Control Center kit**:
  - module grid;
  - round toggles;
  - tall vertical sliders that fill from the bottom, with rubber-band stretch past either end;
  - media module;
  - open and close animation.
- [ ] Sheet detents with the glass thickening as the sheet rises.
- [ ] Scroll-edge effect: content blurring and fading under bars.
- [x] Clear and Tinted glass settings, and Reduce Transparency.

## macOS 26 (Tahoe)

- [ ] Window chrome: a toolbar of grouped glass buttons, and a floating glass sidebar inset from the window's edge.
- [ ] macOS-sized controls: smaller hit areas, hover states, and focus rings for keyboard and pointer.
- [ ] Menus and popovers in the macOS style, with keyboard navigation and type-to-select.
- [ ] A Dock and a menu bar for demos and landing pages.
- [ ] `platform="macos"` on `LiquentProvider` to switch sizes and spacing.

## Site and docs

- [ ] A comparison page: the same scene in Liquent and in each library above, with frame time and bundle size.
- [ ] Every component page with a light and a dark demo, an RTL demo, and its measured iOS numbers.
- [x] Deploy to liquent.cc.cd.

## Performance budget

- Nothing animates unless it's touched; no frame runs at rest.
- Each component is tree-shakable; the site lists every component's size.
- Lenses build their filters during idle time, before the first press.
- `prefers-reduced-motion` turns every morph into a cross-fade.
