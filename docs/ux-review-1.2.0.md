# UX review for 1.2.0

Why: on a real Paper Pro the 1.1.0 interface looked too large. The review rendered the packaged 1.1.0 app offscreen at
the tablet's 1620 x 2160 (229 ppi, 1 mm = 9 px) and in smaller windows, measured every screen, and read how AppLoad
(rm-appload `df974a6`) sizes an app. The same measurements were taken again after the change.

![Before and after](before-after.png)

## Findings and what changed

| # | Finding in 1.1.0 | In 1.2.0 |
|---|---|---|
| 1 | Heavy type: bold everywhere, up to 84 px (9.3 mm); buttons 130 to 145 px (14 to 16 mm) high with 5 px frames. | Type 22 to 46 px, bold only for titles and numbers. Buttons 76 px high with 3 px frames; the target around them is larger than the frame. |
| 2 | Controls took 15 % of the gallery and 13 % of the coloring screen. | 7 % each. The category screen has one button. |
| 3 | Two rows of large swatches and a tall eraser competed with the picture. | One row of slim swatches with their names, eraser last. Picture 1564 px wide instead of 1500, thumbnails 750 instead of 650. |
| 4 | Six pages in a line: up to five taps to reach a drawing, and no view of the whole. | Categories, drawings, drawing: always two taps. Back goes up one level. |
| 5 | No overall progress; only "n of m" for each mode. | Each category shows a percentage and a bar. |
| 6 | Everything shrank with the window. At 540 x 720, the window AppLoad opens on a long press: type 11 px, targets 35 px (3.9 mm). | Type and controls shrink by the square root of the window, not below 60 %. Same window: targets at least 56 px (6 mm), type at least 13 px. |
| 7 | Wide windows kept the upright page: at 2160 x 1620 the picture was 1125 px, 36 % of the screen, between empty sides. | The colors stand beside the picture: 1480 px, 63 %. Categories in three columns. |
| 8 | Tall windows (954 x 1696) left bands empty above and below. | The layout uses the whole height; spare room goes between the groups. |
| 9 | In a window, AppLoad lays an invisible 100 x 100 px resize handle over the lower right corner. It took taps meant for Eraser and "By numbers". | No button lies under it when the app does not fill the screen. |
| 10 | "Free color" and "By numbers" were the only way in; the picture itself did nothing. | A tap on the picture goes on in the mode used last. |

Kept on purpose: the middle of the top bar has no buttons, because AppLoad's swipe from the top starts there; black
press feedback without animation; the black and white wipe when a drawing is finished.

## Measurements

Smallest target is the shorter side of the smallest area that answers a finger. Controls are the framed buttons and
swatches as a share of the window. Picture is its width on the coloring screen (free color).

| Window | Smallest target | Controls, coloring | Picture | Before: target, controls, picture |
|---|---|---|---|---|
| 1620 x 2160, full screen | 94 px, 10.4 mm | 7.1 % | 1564 px | 104 px, 13.3 %, 1500 px |
| 2160 x 1620 | 94 px | 5.5 % | 1480 px | 78 px, 7.5 %, 1125 px |
| 954 x 1696 | 72 px | 9.8 % | 911 px | 61 px, 10.0 %, 883 px |
| 540 x 720, AppLoad's window | 56 px, 6.2 mm | 12.7 % | 469 px | 35 px, 13.3 %, 500 px |
| 400 x 533, AppLoad's smallest | 53 px, 5.9 mm | 20.6 % | 225 px | not measured |

The before values for controls and picture were taken with the number palette, which has fewer swatches.

Trade-offs: in the 540 x 720 window the picture is 31 px narrower than before, the price of targets a finger can hit.
Where names would cost picture, swatches stand without them, and the status line names the picked color. In the
smallest windows the mode buttons say "Free" and "Numbers". At 400 x 533 many areas are too small for a finger;
that window is for a look, not for coloring.

## How it is checked

`tests/test_ui.py` measures the packaged app in nine window sizes on every screen: target size, no overlaps, safe
margins, no cut or overflowing text, nothing under the resize handle. It also resizes the window while a drawing is
open. `tools/emulate.py` does the tour in AppLoad's real loader, full screen and in its window.

Not checked: the 1.2.0 screens on a real tablet, and with the tablet's own font. Labels shrink to fit, so another font
cannot run over an edge, but sizes can look different.
