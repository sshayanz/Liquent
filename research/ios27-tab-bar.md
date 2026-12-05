# iOS 27.2 tab bar, measured

Source: screen recording of Apple Music (iOS 27.2, dark mode), 1170×2532 at 3x, about 55 fps; three screenshots of a lens mid-drag. Numbers are in points (px ÷ 3) unless marked.

## At rest

- Bar: 61 pt tall, full width less ~20 pt margins, capsule.
- Selected item: a capsule 95 × 52 pt, inset ~4 pt from the bar, *darker* than the bar on a dark page (and on a light page). Its icon and label take the accent colour.
- A separate glass capsule above the bar (Now Playing accessory), same width, ~47 pt tall, ~8 pt gap.

## Press

- The lens appears almost at once: its height grows from the bar's to its full size in ~120–150 ms (10–90 %), with no visible overshoot.
- Full lens: ~115 × 73 pt, about 1.2× the selected capsule's width and 1.2× the bar's height, so it sticks out above, below and past the bar's end.
- The bar itself grows ~5 % while held.
- Under the lens the items are drawn **1.2× larger** and in a lighter accent (cyan on dark), as one with the lens; at the lens's rim, neighbouring icons and labels are bent and split into colours.
- Rim: thin dark outline outside, bright edge, coloured fringe (dispersion) along top and bottom.

## Drag

- The lens follows the finger continuously between items, and can be dragged past the bar's ends (rubber band, see video 01).
- Items the lens passes over light up in the accent as they enter it.

## Tap without drag

- The lens lifts at the old item, travels to the new one and settles there: a tap animates through the lens, not as a plain slide of the capsule.

## Release

- The lens shrinks into the resting capsule in ~100 ms (video 01) and the item settles to the normal accent.

## Gaps in Liquent 0.1

1. ~~Items are not magnified inside the lens (iOS: 1.2×).~~ Done: `--lq-lens-magnify`, lighter accent `--lq-tab-lit`.
2. ~~A tap slides the capsule; iOS lifts the lens for the move.~~ Done: a tap carries the fully lifted lens.
3. ~~The bar doesn't grow while held.~~ Done: `--lq-press-grow` (tab bar 1.05, segmented control 1.08).
4. No accessory capsule above the tab bar. See ROADMAP.md.
5. Lens rim outline and dispersion to be compared side by side.

## The bar through the lens (screenshots, light and dark)

- Through the lifted lens the bar looks **thinner**: 163 px against 184 px beside it (×0.89), with its own bright rim kept crisp. The lens draws what's behind it smaller toward its rim, up and down only, evenly across its middle and less and less over its round ends. So the bar's edge inside it runs straight across the middle and curves out to meet the rim at the ends, and the bands of page above and below taper to nothing there. At the lens's sides the bar runs right up to the rim.
- So the page above and below the bar shows inside the lens as a band ~20 px tall at its top and bottom. On a dark page these bands are black, with coloured glints where they end. On a light page they are faint grey.
- The lens adds no tint: inside it the bar is exactly its own grey (dark 47–49, the same as beside it) or white (light 255).
- Edge: a hairline, dark (≈22 on a 48 bar) on a dark page and grey (≈210) on a light one. On a light page there is also a soft shadow below (≈10 levels deep, ~40 px).
- Size held: lens 348 × 214 px at 3x (116 × 71 pt) over 90 pt slots. The bar grows from 350 to 362 pt across (+3.5 %) and from 62 to 65 pt tall.
- Accent under the lens: rgb(81 171 250) dark, rgb(62 139 246) light.

## Liquid Glass setting (Clear ↔ Tinted)

Settings › Display & Brightness › Liquid Glass. A slider with three detents. The same search field over the same photo lays this share of its colour over what's behind it:

| Clear | Default (middle) | Tinted |
| --- | --- | --- |
| 37 % | 52 % | 70 % |

Liquent: `--lq-glass-tint` 0 / 0.5 / 1 scales every glass fill's alpha by 0.68 / 1 / 1.32.

## The bend behind the lens, fitted (screenshots, dark and light)

Fitted by least squares to the Radio, Search and Home screenshots, using every pixel of the bands near both ends of the lens. The bar's own edge, seen through the lens, gives the pull at each distance from the rim. Distances are in px at 3x, for a lens 218.5 px (72.8 pt) tall.

| From the rim | 0 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 28 | 34 | 40 | 46 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pulled out (px) | 0 | 1.7 | 3.4 | 5.0 | 6.6 | 8.0 | 9.2 | 10.1 | 10.6 | 11.0 | 11.0 | 10.5 | 8 | 4 | 0 |

- **Direction:** straight out through the nearest rim, and round its ends. At the end of the bar, the bar's end is drawn in about 6–7 px.
- **Shape of the curve:** it rises evenly, then more and more slowly, and never faster than 0.85 px per px, so nothing folds. A curve that rises slowly near the rim and then fast leaves a kink where the bar's edge meets the rim. Pulling in near the rim leaves a hook. iOS shows neither.
- **Through the lens:** the bar's edge sits 11.0 px in from where it is beside the lens (11.1 at the bottom). It leaves the rim in a smooth curve and is within half a px of that by 18 px along.
- **Colour split:** red is pulled furthest, so the bar's edge has a blue fringe about 2 px wide on the band's side.
- **Halo along the top and bottom, dark page:**
  - a line just inside the edge, greenish white, about (78, 84, 63) at the top and (98, 106, 82) at the bottom;
  - inside it, a warm glow that's gone about 6 px in;
  - nothing up the round ends, where only a dark outline, about 1 pt, edges the lens.
- **Light page:**
  - the lens has a grey hairline (≈ 207–219) with a white line just inside it;
  - the bands show the page, greying a little toward the bar's edge;
  - a soft shadow falls below the lens.
- **Smoothing in Chromium:** `feDisplacementMap` copies whole pixels, so a nearly level edge it bends comes out in steps. A Gaussian blur across only (σ ≈ 1.4 device px, `blurAcross`) smooths the steps and leaves the edge as sharp as before (9 → 37 → 74, matching iOS's 7 → 38 → 82).
