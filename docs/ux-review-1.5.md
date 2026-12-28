# UX notes for 1.5.0

The same app, made to look like the book it is. The ways through the library come from the [notes for 1.3](ux-review-1.3.md),
the sizes from the [review for 1.2.0](ux-review-1.2.0.md); both hold as before.

| Library, 1.4 and 1.5 | Coloring, 1.4 and 1.5 | People, 1.4 and 1.5 |
|---|---|---|
| ![Library before and after](before-after-1.5/library.png) | ![Coloring before and after](before-after-1.5/coloring.png) | ![People before and after](before-after-1.5/people.png) |

## What was wrong in 1.4

Everything stood in the same black box: a button, a filter, a way into the library and a color looked alike, so nothing led
the eye. The type was whatever the tablet fell back to. The only color was in the pictures, and the picture one was working on
was 100 px wide on a screen of 1620.

## Decisions

| Question | Decision |
|---|---|
| Where may color be? | In the pictures first. Elsewhere only the fourteen colors people paint with, flat and with a black contour: they were chosen for the panel. No tints, no gradients, no gray but for what cannot be tapped. |
| What is the one thing to remember? | The color bar, which printers leave on the edge of a sheet. The whole paint box runs below the title; the bar of a drawing fills with the colors used in it, in proportion; the bar of a category fills with the color of that category. Where nothing is colored yet there is no bar, and a zero is never written: a book, not a list of debts. |
| Which type? | Young Serif for titles and names: inky and sturdy, near the heavy contour of the drawings, and without hairlines that break up on the panel. Source Sans for all that is a control, a number or a note. Both come with the app. |
| How does one tell a button from a picture? | Pictures are square, buttons are round at the ends. One of several stands in a common frame. The one thing to do is black. What cannot be tapped has no frame. |
| What is first on the first screen? | The picture on the easel, 468 px wide, with its title, its colors and Continue. The five other ways in stand beside it in one frame, each with a small drawing. All twenty categories still fit below, now with square covers that show the whole drawing. |
| A new person has nothing colored. | The picture offered to start with is shown half colored. The words beside it say that theirs starts blank. It is gone with the first color of their own. |
| Whose picture is it? | Everyone has a medal, a color with their first letter. The list of people is a wall with the latest picture of each; an empty frame waits for the next person. Where a picture has no room it is a list of names, as before. |
| What does a finished picture get? | By numbers nothing is left to pick, so the plaque takes the place of the palette: a seal, who colored it in how many colors, and a way to another picture. In free color one may always go on, so the palette stays and the seal stands above it. |
| Fourteen colors and an eraser | Two rows of seven, edge to edge with the picture. The eraser is no color and stands apart. A picked color has a black ring with white between, which holds on black and on white too. By numbers a color with nothing left has a check. Fewer colors take the room of two rows, so the picture does not move when the mode changes. |
| Start over | Stands at the left end of the row below the picture, because the wrist of a right hand rests at the right (found by a reader on a real tablet). It asks first, in a card on the picture. Cancel is the black one and on the side of the wrist; a tap beside the two answers does nothing, and every other control takes the question away. On its side the controls all stand right of the picture; there it is the leftmost of its row. |
| Picks | Three pictures of a set instead of one, to show a mood and not a drawing. |
| An empty list | Says how it fills and leads to all pictures, without filters that have nothing to filter. |

## E-ink

- Still no animation, no idle timer and no redraw while nothing happens. Tests hold this.
- A tap on the picture draws that area, the line of text and the color bar below it, nothing else.
- The new marks are drawn once when a screen opens. The typefaces are 154 KB and are read from the package at the start.
- Lines are 3 px and more at full size, separators in the bars and between the ways 2 px (0.2 mm).

## Trade-offs

- On the coloring screen the controls stand on the edges of the picture, 28 px from the edge of the screen instead of 44. The picture
  itself keeps its 1564 px: a little smaller, and lines of two drawings ran together.
- The covers are 279 px wide instead of 362, but nearly as high as before, and square: less of each drawing is cut off.
- Everyone who opens the list of people sees the latest picture of the others. Nothing was private before either; now it is in sight.

## Review

A second pair of eyes looked at every screen before the release. Taken from it: no zeros on the first screen, the frame around the five ways,
the picture that stays in its place, the seal in free color, one message instead of three on a finished page, more air above the titles.
Not taken: percentages leave the category covers altogether (they are how one sees at a glance where one has been), and long titles
in small windows end in dots (they shrink instead, so every title can be read).

Not checked: the new screens on a real tablet. Colors and the weight of the type may want another look there.
