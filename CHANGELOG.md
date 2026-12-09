# Changelog

## 0.5.6 (2026-12-08)

### Docs

- The README says what the library costs: nothing at rest, its work up front, and its size (about 67 kB of script and 25 kB of styles compressed with every component; a `Switch` alone about 20 kB of script). It says which phones it runs best on, and how it compares with other Liquid Glass libraries.
- The roadmap's comparison is brought up to date (December 2026), and its open issues with it.

### Site

- The first page's picture is asked for in the page itself, so it loads alongside the scripts rather than after them.
- The pictures on the first page are given their sizes, so nothing moves as they load.
- "In every browser" no longer says Chrome and Safari are compared on every change: they're compared in screenshots of both.

## 0.5.5 (2026-12-08)

### Segmented control

- Held on a plain light page, its lens is opaque white. It's wider and taller than the track, and through 0.5.4's lighter fill the track's round end showed inside it, a grey pill in the lens.

## 0.5.4 (2026-12-08)

### Segmented control

- 0.5.3's light-page look is kept to plain pages, with nothing marked behind the control (`data-plain`): over a picture on a light page the lens bends the track and the picture again, as in 0.5.2.
- Settled, the selected label on a light page is drawn in full again: 0.5.3 left the lens's white fill over it, greying it.
- Whether it's on a plain page is read as it mounts and after each render, so the track's tint is right before the first hold.

## 0.5.3 (2026-12-08)

### Light mode

- A segmented control's track is tinted grey on a light page, as UIKit's is: clear, it was lost on a white page, with only its labels left.
- Held on a light page, a segmented control's lens is a brighter bubble over the track, in every browser. Bending the grey track in from past its rim showed a grey pill inside a white ring.

### Site

- The first page and the installation page say what the glass asks of a phone: it runs best on an iPhone 11 or newer, or a phone of the same class.

## 0.5.2 (2026-12-08)

### Light mode

- A held tab bar's or segmented control's lens on a light page with nothing marked behind it is clear glass in Safari and every iPhone browser, as iOS 27's is over a light bar. It drew the bar and the page round it, bent, which read as a grey ring round a pill inside the lens.
- A lifted lens splits its labels into colours by iOS's own 2 to 3px, not twice that: the fringe at its rim is faint, not a rainbow.

### Site

- The first page is laid out as Apple's product pages are: the headline centred over the picture with the glass live under it, large centred section headings and pictures on soft tiles.

## 0.5.1 (2026-12-06)

### Speed

- Glass drawn with WebGL, over a picture or a video and, in Safari and every iPhone browser, a held tab bar's or segmented control's lens, is handed to its canvas whole each frame instead of being read back from the GPU and copied. Where the browser can't (Safari before 17), it's copied as before.
- A held tab bar or segmented control, a pressed button and a switch paint once a frame, not once for each spring moving them.
- In Chrome and Android, a moving lens keeps its filter and changes it in place, rather than having a new one built each frame.
- A button no longer lays the page out each time it renders: its width is watched, and read only when what it shows changes.
- Rehearsals of a first lift wait while the page is scrolled.

## 0.5.0 (2026-12-06)

### Safari

- A held tab bar's or segmented control's lens bends on any page in Safari and every iPhone browser, not only over a marked picture: it draws the page round the control (its colour, boxes, text and pictures) and bends that, as Chrome bends the page itself.
- `liquent/styles.css` is finished as the stylesheet inside the JavaScript is, with the prefixes Safari needs: imported on its own, glass had no frost in Safari before 18.

### Speed

- A control's first lift is rehearsed once for as long as the page is open, not again each time it's mounted: an app changing screens no longer draws dozens of frames as each one opens.
- Glass over a picture stops being redrawn each frame once the page is still, and starts again at a scroll, a touch, a key, an animation or any change: a page left alone draws nothing.

## 0.4.1 (2026-12-05)

- **Card**: what's in it keeps its height, so in one of a widget's fixed sizes its title no longer gives way to nothing.
- **Card** and **NavigationBar**: their titles and lines keep their own margins on a page whose headings and paragraphs have margins of their own.

## 0.4.0 (2026-12-05)

### New components

- **List** and **ListItem**: iOS's inset grouped list, as in Settings. A heading and a note, hairlines that start where the text does, an icon on a tinted square, a value at the row's end, and a chevron, a check or a control of its own. A row with `href` is a link, with `onClick` a button.
- **NavigationBar**: iOS's bar at the top of a page. Buttons at its ends, and a large title under it that becomes the bar's own title as it scrolls up under it. The bar is clear over the top of the page and turns to glass once anything is under it.
- **Card**, with **CardHeader**, **CardTitle**, **CardDescription** and **CardFooter**: a card of glass with a widget's corners and iOS's widget sizes (`size="small" | "medium" | "large"`). With `interactive` it answers a press.
- **Gauge**: SwiftUI's gauge. An open ring with the value in it, or a bar with a dot, whose tint can be a gradient. Read as a meter.
- **Disclosure**: SwiftUI's DisclosureGroup. A row whose chevron turns down as what's under it grows into place; closed, what's under it can't be reached.
- **Popover**: a card of glass that grows out of its trigger, as iOS's does, and opens on the side with room.
- **Tooltip**: macOS's help tag, a few words in a capsule of glass, for the pointer and the keyboard but not a touch.
- **Toast** (`toast()` and `Toaster`): a glass banner that drops in from the top, as an iOS notification does, with an optional action; a push up dismisses it, and the pointer on it holds it.
- **PageControl**: iOS's page dots on a capsule of glass; the arrow keys run the way the text does.
- **Badge**: a count or a word in a frosted or filled capsule.

### Site

- The docs moved to [liquent.cc.cd](https://liquent.cc.cd).

### Right to left

- The switch is mirrored, as iOS's is: on is its left end, and a drag runs that way.

### Languages

- `LiquentProvider` speaks German (`locale="de"`) and Russian (`locale="ru"`) too.
- Search (`foldText`) matches German and Russian however they're typed: Latin accents, ß as ss, ё as е.

### Segmented control, iOS 27

- Its lifted lens bends the track and the page behind it as the tab bar's does: the track looks thinner through it, the page shows along its top and bottom, and its end curves in from the rim. In Safari and on iPhone too, over a marked picture. `--lq-segment-backdrop-bend` and `--lq-segment-backdrop-dispersion` tune it.
- On a panel of glass over a picture (the first page's opening), its lifted lens in Safari and on iPhone drew the bare picture, as if the panel weren't there, which read as a hole cut through it. There it now keeps its clear fill. A slider's lifted thumb on such a panel no longer draws the bare picture either.
- In Safari the lens no longer bends in the page from past its rim, which drew the track as a thin pill inside it. It looks as it does in Chrome.
- On a light page it looks as iOS 27.2's does in Music and Photos: clear glass, the selected segment a grey pill (`--lq-segment-thumb`), and while held a whitened track (`--lq-segment-held`) under a clear lens with a hairline and a shadow. Set `--lq-segment-track` and `--lq-segment-thumb` for the classic grey track and white thumb.
- Its lens bends the labels as iOS 27's does: no larger, but what crosses the rim is drawn out along it into a soft dark smear, split into colours. `--lq-segment-bend` and `--lq-segment-dispersion` tune it.

### Tab bar

- The lifted lens cuts away the labels under it, so a label it passes over is no longer seen twice, once as it is and once magnified in the lens.
- In Safari, and every browser on iPhone, the held lens now bends the bar and the picture behind it as in Chrome: the bar looks thinner through it, the picture shows along its top and bottom, and the bar's end curves in from its rim. Over a marked picture (`data-liquent-backdrop`), where the bar draws its whole face, the lens draws the bend itself with WebGL; over anything else it keeps its fill.
- On a dark page the bar is darker at rest and lighter while held, and the selected tab's well is darker, as in iOS 27.2's Music: 29, 47 and 12 over black.
- With Reduce Motion the bar no longer grows while held.

## 0.2.0 (2026-12-05)

### Tab bar and segmented control, closer to iOS 27.2

- What's under a tab bar's lifted lens is drawn 1.2× larger (`--lq-lens-magnify`), in a lighter accent on a dark bar (`--lq-tab-lit`).
- Held, a tab bar grows 4 % and a segmented control 8 % (`--lq-press-grow`). The growth uses the `scale` property, so your own `transform` on the bar is kept. A drag still follows the finger exactly while the bar grows.
- A tap lifts the lens fully and carries it to the new tab before it settles, as iOS does, instead of sliding the resting capsule.
- The lifted lens bends the bar and page behind it on light and dark pages, as iOS 27's does, fitted to iOS 27.2's screenshots by least squares:
  - Through the lens the bar looks about a tenth thinner.
  - The bar's edge runs straight across the lens's middle and curves smoothly down from where the rim crosses it.
  - The page shows as bands along the lens's top and bottom, tapering to a point at each end.
  - Over the end of the bar, the bar's end is drawn in from the rim.
  - The bar's edge is fringed blue on the band's side.
  - Nothing is drawn from past the lens, so no colour stripes appear at its rim.
  - A slight blur, across only, smooths the steps Chrome leaves along a bent edge, without softening the edge (`blurAcross`).
  - `--lq-tab-backdrop-bend` and `--lq-tab-backdrop-dispersion` tune it.
- The lens's edge, as iOS's:
  - a dark hairline round it (`--lq-lens-outline`);
  - on a dark page, a halo along its top and bottom only: a greenish line with a warm glow inside, brighter along the bottom (`--lq-tab-rim-shine`);
  - no light up its round ends;
  - no fill of its own.
- Lens size and growth matched to Music:
  - the bar grows 4 % while held;
  - the lens is 26 px wider and 16 px taller than its tab;
  - a tab bar with icons is 62 px tall (`--lq-tab-height: 54px`);
  - labels under icons are semibold.

### Clear to tinted glass

- `--lq-glass-tint` sets how see-through all glass is, as iOS's Liquid Glass setting does: `0` clear, `0.5` iOS's default (and Liquent's look so far), `1` tinted. The levels are measured from iOS 27.2 over the same photo.
- `<LiquentProvider glass="clear" | "tinted" | number>` sets it for everything inside, without adding anything to your layout.

## 0.1.0 (2026-12-04)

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
