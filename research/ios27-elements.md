# iOS 27.2 elements, observed

Source: seven screen recordings (iPhone, 1170×2532 at 3x, 50–60 fps): Clock, Music (two clips), Contacts, Photos, Settings › Display & Brightness, Control Center. Numbers are points (px ÷ 3). Timings are frame counts at the clip's rate, so ±1 frame (~17 ms).

## Tab bar (Clock, Music)

See [ios27-tab-bar.md](ios27-tab-bar.md) for the measured bar, lens and timings. On main, not yet released:

- what's under the lens drawn 1.2× larger, lighter on a dark bar;
- the bar grows ~5 % while held;
- a tap carries a fully lifted lens to its tab.

Clock uses the same bar with four tabs and an orange accent. Its drag behaviour is the same as Music's.

## Minimise on scroll (Music)

Scrolling down a long list collapses the chrome in ~300 ms:

1. The tab bar shrinks into a circle on the left. The circle shows only the selected tab's icon.
2. The accessory (Now Playing) shrinks into a compact capsule (title and play button) and moves down into the same row, between the two circles.
3. Search leaves the bar and becomes its own circle on the right.
4. The large title collapses into an inline title at the top.

Scrolling up reverses all of it. Each shape morphs; nothing fades out and back in.

## Search tab (Music)

- Tapping Search morphs its circle into a full-width field at the top. The keyboard comes up with it.
- A segmented control (Apple Music | Library) sits under the field. It has the same draggable lens as the tab bar, but drawn at the labels' own size.
- A close (×) circle sits beside the field. It morphs back into the tab bar.

## Menus (Contacts, Photos)

- A menu grows out of the button that opens it: the button's glass stretches into the menu's card, and the card shrinks back into the button on close. There is no separate fade.
- Photos uses a large glass menu:
  - a segmented header (Added | Captured);
  - inline submenus (Media Types, View Options) that expand in place and push the rows below them down;
  - checkmarks on the leading side.
- Select mode: the toolbar morphs into a share circle, a "Select Items" title capsule and a trash circle. Done morphs it back.

## Slider and switch (Display & Brightness)

- Slider: pressing the thumb lifts it into a lens wider than the thumb. The track shows through the lens, bent at its rim. Release settles it in ~100 ms.
- Switch: the knob lifts into a lens while held and is dragged across. On a light page the lens is clear with a bright rim; on a dark page it's tinted.
- Both behave the same in light and dark. Only the tint changes.

## Control Center

- Opening: the modules scale up from ~0.9 and fade in from the top. The wallpaper blurs and darkens behind them.
- The modules sit on a grid:
  - 1×1 round toggles;
  - 2×2 groups (connectivity);
  - tall vertical sliders, 1×2 (brightness and volume) that fill from the bottom with a white level and an icon at the foot;
  - a media module.
- Dragging a vertical slider moves its fill with the finger. Past either end the slider stretches (rubber band) instead of stopping.
- A toggle's on state is a solid accent fill inside the glass circle.

## Still needed (recordings)

- Light and dark pairs of Music's minimise on scroll, slowed or at 120 fps if possible.
- Long-press on a Control Center module (expansion into its full panel).
- A sheet pulled through its detents, and a popover/menu on iPad.
- Any app in Persian (RTL) with a tab bar and a menu, to check the mirroring.
- macOS 26 (Tahoe): a window with toolbar and sidebar, a menu, a popover, the Dock. Screenshots at 2x are enough if no video.
