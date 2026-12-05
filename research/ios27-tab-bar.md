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

1. Items are not magnified inside the lens (iOS: 1.2×).
2. A tap slides the capsule; iOS lifts the lens for the move.
3. The bar doesn't grow while held.
4. No accessory capsule above the tab bar.
5. Lens rim outline and dispersion to be compared side by side.
