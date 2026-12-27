# UX notes for 1.3.0

From 24 drawings to 521, and from one person to several. The sizes, the light frames and the free middle of the top bar
come from the [review for 1.2.0](ux-review-1.2.0.md) and hold as before.

| Question | Decision |
|---|---|
| Where does one start with 521 pictures? | The categories stay first. Twenty covers fit one page at full size, each with its percentage and bar. Above them one row: Continue, and five other ways in. |
| Two mode buttons for each picture would double the controls of a list. | A tap opens the mode used last; the switch is beside the picture while coloring. A list shows nine pictures instead of four. |
| How to find something to color, and not only look? | Surprise opens an unfinished picture and avoids the last three. Inside a list it picks from what the filters leave. Picks are eight sets for a mood. Level and state filters are always in sight, not in a menu. |
| Getting lost | Back goes up one step and finds the same page and filters. A heart taken back in Favorites leaves the picture in its place until the list is opened again. |
| E-ink | Pages instead of scrolling, no spinner, no fade. A screen is complete when it first appears. Nothing is drawn while nothing happens. |
| Whose picture is it? | The name is always on the first screen. Switching goes to the first screen, so nothing of the person before stays in sight. The active person is black in the list. |
| Typing a name | AppLoad apps have no system keyboard, so the screen brings its keys: a typewriter layout where ten keys of 10 mm fit, else the alphabet in fewer columns. A connected keyboard works too. Names are labels only and can change. |
| Small windows | The five ways in move below Continue, categories get pages, filters become two buttons that go round. Nothing lies under AppLoad's resize handle. |

## Loading and saving

- In memory: the index of all drawings (24 KB), the active person's index, and at most twelve drawings.
- A list shows ready-made blank pictures; only drawings the active person has colored are read and painted.
- A tap writes one file of one drawing. The person's index is written when the drawing is put away; after a crash the
  drawing opened last is counted again from its own file.

Measured with the package on a PC, software rendering, a person with 200 colored drawings: home with 20 covers 72 ms, a
page of nine colored pictures 56 to 64 ms, a drawing of 204 areas 49 ms, a tap 3 ms without and about 20 ms with the disk.
Memory: 77 MB above an empty Qt process at the start, 137 MB after turning all 58 pages. None of this is measured on a
tablet yet.
