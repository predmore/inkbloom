# What a finished page looks like

The standard for every drawing: a page an art director would print in a commercial coloring book for older children and
adults without asking for a change. Judge the blank line art at the size it is colored at, not the colors.

| | What is asked | Typical faults |
|---|---|---|
| **Drawing** (30%) | The subject is recognized at once without its title. Anatomy, structure and perspective hold: limbs grow out of the body and carry it, joints bend, faces look at something, things stand on something. | box bodies with stick legs, heads stuck on, hands like mittens, melted or folded shapes, wheels that are not round |
| **Composition** (25%) | One clear subject that fills about two thirds of the page; overlap gives a front, middle and back; the eye is led; the page is full where it should be and calm where it should be. | small things scattered on an empty page, rows of the same stamp, floating objects, the subject cut off by chance, great empty fields |
| **Line** (20%) | Heavy contour around the subject, middle lines for parts, fine lines for texture. Curves are smooth, corners meant, ends meet. | one hairline everywhere, stray or open lines, lines that touch by accident (tangents), shapes sticking out of others, black clots |
| **Richness** (15%) | Details that belong to the subject and are pleasant to color: feathers, folds, bark, pattern, tiles. Even an easy page is designed, not empty. | large blank bodies, generic filler, decoration without reason |
| **Colorability** (10%) | Closed areas of comfortable size, a good mix of large and small; no slivers. | crumbs, needles, mazes |

The scale, in whole or half points. **10** a page to put on the cover. **9** professional: print it as it is. **8** good, with a flaw
an art director would send back once. **7** decent, clearly not finished. **5-6** amateur: right idea, weak drawing.
**3-4** clip-art parts put side by side. **1-2** broken. One serious fault in the drawing of the subject keeps a page at 7 or below,
whatever else is good.

## Sections

Every tap fills one area, so the areas must be the things a person sees. `tools/areas.py` shows them. A page with one of
these faults in a place that is noticed is at most an 8, however well it is drawn:

- **Joined**: one area runs over two things that would have different colors, because the line between them is missing or
  ends too early: a sleeve and the hand, a cup and its saucer, two hills, a roof and the wall.
- **Lost**: a part was too thin to be an area and was left out, or is only a line, so it takes the color of what lies
  behind it: a handle, a stalk, a table leg, a rope.
- **Swallowed**: a part one would color by itself, a button, a drawer pull, the center of a flower, belongs to the area
  around it or to something elsewhere.
- **Cut without reason**: a line, an overlap or a leftover divides one thing into pieces that are nothing: half a wall in
  another area than the other half with nothing between them, crumbs of floor.
- **Wrong color**: by numbers, two things that touch and should differ have the same color, or a part has the color of
  something else.

Not faults: the background seen through a small gap, planks and tiles that are areas each, folds and strokes of texture
that end inside an area on purpose.

# How to get there

`scene('wolf', ...)` in `art/scenes/wildlife.mjs` is a worked example. Read `art/kit.mjs`, and the files it names, for the language. `tools/draft.sh wildlife wolf`
builds and shows one drawing in a second; `CELL=1000` shows it larger.

- **Plan the page first**: one subject, large, its silhouette readable as a black shape; what overlaps it in front, what lies behind.
- **Construct, then decorate.** A body is one flowing outline (`B`, `O`, or `FUR` for a furry edge) from the neck over the back to
  the rump, not parts stuck together. Joints: elbow, wrist, hock. Legs carry weight and end in paws, hooves or toes. Draw the far legs
  first, then the body, then the near legs whose tops run open into the body. A head goes in its own `at()` so it can be turned.
- **Line has three weights.** `pen(4, ...)` for what is far, 6 for the subject's inner parts, `bold(() => { ... }, 4 to 6)` around the
  subject as a whole; texture lines 4. Bold only the subject and perhaps one thing in front, never everything, never thin things.
- **Cut instead of guessing.** `within(outline, () => ...)` cuts stripes, tiles, patterns, scales, shadows and landscapes in windows
  to the shape, so nothing sticks out and no sliver stays. Use the very same outline for the shape and for the cut.
- **A line either divides or does not.** A line that divides ends on another line at both ends. A line that is only texture stops
  clearly before every edge: `short(outline, () => ...)` ends veins, folds and grain 18 units before the outline. Do the same
  with all things of a kind: all leaves of a plant are whole, or all are halved along the midrib.
- **Texture follows form**: `ticks` along the fur, bark lines along the trunk, veins from the midrib, folds from where cloth hangs.
- **No stamps.** The motifs of the kit are for far and small things. What stands in front is drawn for the page; when a thing
  occurs several times, vary its size, turn, stage and overlap: a bud, a side view, one half hidden.
- **Everything stands, hangs or grows** from something that can be seen. A pole, a cord, a stem is a thin area or an ink line of
  6 to 10, not a black bar.
- **Edges**: let things leave the page boldly or stay well inside; nothing just touches the frame or another outline.
- **Look, then correct.** Look at the picture large after each version and compare it with the table above as a stranger would. Two to
  four rounds are normal. The builder leaves out areas too small to tap ("left out ..."): make them larger or draw them as ink.
- **Then look at the areas.** `DRAFT=wildlife .deps/venv/bin/python tools/areas.py OUT wolf` after `tools/draft.sh wildlife wolf`
  shows what each tap fills, and lists what is joined, connected through a narrow opening, or left out.
- **Keep the ids of a released drawing.** A save knows an area by its id, `a-12`: the group and the count in it. Give a new
  shape a group of its own, `at('handle', 0, 0, 1, 0, () => r(...))`, instead of counting the others up, and
  change a color or an outline in place. A page drawn anew gets new group names, so that old colors do not land anywhere.
