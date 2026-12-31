"""Shows which parts of a drawing take color together, to find sections that make no sense.

    python tools/areas.py OUTDIR NAME ...

Writes OUTDIR/<id>.png for each named drawing (or each drawing of a named category): at the left the
page in its own colors, at the right with every area in a color of its own: one tap fills one color. Prints what to look at, with places in the units of the drawing:

    joined   an enclosed white place that is colored together with an area elsewhere
    neck     two wide parts of one area, connected only through a narrow opening: perhaps a line
             that ends too early
    open     two areas without a closed line between them, or a white place without an area: a fault,
             the tests refuse it
    left out a shape that was too small for a finger, so that what lies behind it shows

These are questions, not faults: sky between leaves is joined on purpose. At the right a
circle marks each joined place and a square each neck.

With DRAFT=<category> in the environment it shows the drafts of tools/draft.sh, as tools/render.py
does. Needs numpy and scipy (./build.sh setup test).
"""

import json
import pathlib
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PySide6.QtCore import QPointF, QRectF, Qt
from PySide6.QtGui import QColor, QImage, QPainter, QPen
from scipy import ndimage

import render

GRID = 750  # cells along a side of the page, for measuring
UNIT = render.PAGE / GRID
VIEW = 1000  # pixels along a side of each picture

MIN_JOINED_CELLS = 60  # smaller places are crumbs that nobody sees
MIN_JOINED_RADIUS = 6  # units
MIN_LOBE_RADIUS = 30  # units: what counts as a wide part
MAX_NECK = 0.34  # the opening, compared with the narrower of the two parts
MAX_NECK_RADIUS = 16  # units
CHECK = 1500  # pixels along a side of the page to find open lines; the app shows it about as large
MAX_SLIVER_RADIUS = 15.5  # units; the tests allow 16.5, but every size of the picture differs a little


def paint_flat(drawing, colors, size, smooth=False):
    """The drawing with region i in colors[i]."""
    image = QImage(size, size, QImage.Format_RGB32)
    image.fill(Qt.white)
    painter = QPainter(image)
    painter.setRenderHint(QPainter.Antialiasing, smooth)
    painter.scale(size / render.PAGE, size / render.PAGE)
    color_of = {id(region): color for region, color in zip(drawing["regions"], colors)}
    for item in sorted(drawing["regions"] + drawing["inks"], key=lambda item: item["z"]):
        painter.save()
        path = render.to_painter_path(item["d"])
        if item.get("clip"):
            painter.setClipPath(render.to_painter_path(item["clip"]), Qt.IntersectClip)
        if "id" in item:
            painter.fillPath(path, color_of[id(item)])
        elif item.get("fill"):
            painter.fillPath(path, QColor("black"))
        if item["w"]:
            pen = QPen(Qt.black, item["w"], Qt.SolidLine, Qt.RoundCap, Qt.RoundJoin)
            painter.strokePath(path, pen)
        painter.restore()
    painter.end()
    return image


def owners(drawing):
    """For each cell of the grid the region painted there, or -1 for ink."""
    codes = [QColor((i + 1) // 256, (i + 1) % 256, 255) for i in range(len(drawing["regions"]))]
    image = paint_flat(drawing, codes, GRID)
    pixels = np.frombuffer(image.constBits(), np.uint8).reshape(GRID, GRID, 4)
    code = pixels[..., 2].astype(int) * 256 + pixels[..., 1]
    is_region = (pixels[..., 0] == 255) & (code <= len(codes))  # white is where nothing is painted
    return np.where(is_region, code, 0) - 1


def place(cells_y, cells_x, distance):
    """The middle of some cells, as far from their edge as can be, and its distance to the edge."""
    k = distance[cells_y, cells_x].argmax()
    y, x = cells_y[k], cells_x[k]
    return round((x + 0.5) * UNIT), round((y + 0.5) * UNIT), distance[y, x] * UNIT


def find_joined(owner, regions):
    """Enclosed places that belong to an area but are not where most of it is."""
    found = []
    for i, box in enumerate(ndimage.find_objects(owner + 1, len(regions))):
        if box is None:
            continue
        mask = np.pad(owner[box] == i, 1)
        parts, count = ndimage.label(mask)
        if count < 2:
            continue
        distance = ndimage.distance_transform_edt(mask)
        sizes = np.bincount(parts.ravel())[1:]
        for part in range(1, count + 1):
            if part == sizes.argmax() + 1 or sizes[part - 1] < MIN_JOINED_CELLS:
                continue
            x, y, radius = place(*np.nonzero(parts == part), distance)
            if radius < MIN_JOINED_RADIUS:
                continue
            x += round((box[1].start - 1) * UNIT)
            y += round((box[0].start - 1) * UNIT)
            found.append((round(sizes[part - 1] * UNIT * UNIT), x, y, round(radius), regions[i]))
    return sorted(found, key=lambda f: -f[0])


def find_necks(owner, regions):
    """Openings that are the only way between two wide parts of an area."""
    found = []
    for i, box in enumerate(ndimage.find_objects(owner + 1, len(regions))):
        if box is None:
            continue
        mask = np.pad(owner[box] == i, 1)
        distance = ndimage.distance_transform_edt(mask) * UNIT
        for limit in range(4, MAX_NECK_RADIUS + 1, 4):
            lobes, count = ndimage.label(distance > limit)
            if count < 2:
                continue
            # The parts grow back over the area; where two meet is an opening.
            nearest = ndimage.distance_transform_edt(lobes == 0, return_indices=True)[1]
            grown = np.where(mask, lobes[tuple(nearest)], 0)
            meet = np.zeros_like(mask)
            for a, b, m in (
                (grown[:, 1:], grown[:, :-1], meet[:, 1:]),
                (grown[1:], grown[:-1], meet[1:]),
            ):
                m |= (a != b) & (a > 0) & (b > 0)
            spots, count = ndimage.label(meet, np.ones((3, 3)))
            whole = ndimage.label(mask)[0]
            for spot, place_ in enumerate(ndimage.find_objects(spots), 1):
                ys, xs = np.nonzero(spots[place_] == spot)
                ys, xs = ys + place_[0].start, xs + place_[1].start
                k = distance[ys, xs].argmax()
                y, x = ys[k], xs[k]
                reach = distance[y, x]
                if reach > limit + 2 * UNIT:
                    continue
                # Close it: is the area in two then, both of them wide?
                r = int(reach / UNIT) + 2
                closed = mask & (whole == whole[y, x])
                yy, xx = np.ogrid[: mask.shape[0], : mask.shape[1]]
                closed &= (yy - y) ** 2 + (xx - x) ** 2 > r * r
                parts, n = ndimage.label(closed)
                if n < 2:
                    continue
                wide = sorted(ndimage.maximum(distance, parts, range(1, n + 1)))[-2]
                if wide < max(MIN_LOBE_RADIUS, reach / MAX_NECK):
                    continue
                px = round((x + box[1].start - 0.5) * UNIT)
                py = round((y + box[0].start - 0.5) * UNIT)
                if all(abs(px - f[1]) + abs(py - f[2]) > 40 for f in found):
                    found.append((round(wide), px, py, round(reach), regions[i]))
    return sorted(found, key=lambda f: -f[0])


def find_open(drawing):
    """Enclosed white places of the blank page that hold the numbers of two areas, or of none."""
    image = render.picture(drawing["id"], CHECK)
    pixels = np.frombuffer(image.constBits(), np.uint8).reshape(CHECK, CHECK, 4)
    white = pixels[..., 0] > 128
    places, count = ndimage.label(white)
    scale = CHECK / render.PAGE
    found, owner = [], {}
    for region in drawing["regions"]:
        x, y, _ = region["labels"][0]
        spot = int(places[int(y * scale), int(x * scale)])
        if spot == 0:
            found.append(f"{region['id']} has its number on a line at {round(x)},{round(y)}")
        elif spot in owner:
            found.append(f"{region['id']} at {round(x)},{round(y)} runs into {owner[spot]}")
        owner[spot] = region["id"]
    distance = ndimage.distance_transform_edt(np.pad(white, 1))[1:-1, 1:-1]
    widths = ndimage.maximum(distance, places, range(1, count + 1))
    for spot in range(1, count + 1):
        if spot not in owner and widths[spot - 1] > MAX_SLIVER_RADIUS * scale:
            y, x = np.argwhere(places == spot)[0]
            found.append(f"no area at {round(x / scale)},{round(y / scale)}")
    return found


def distinct_colors(owner, count):
    """A color for each region that differs from those around it."""
    around = [set() for _ in range(count)]
    for dy, dx in ((0, 6), (6, 0), (6, 6), (6, -6)):
        a = owner[: GRID - dy, max(0, -dx) : GRID - max(0, dx)].ravel()
        b = owner[dy:, max(0, dx) : GRID - max(0, -dx)].ravel()
        pairs = np.unique(np.stack([a, b])[:, (a != b) & (a >= 0) & (b >= 0)], axis=1)
        for p, q in pairs.T:
            around[p].add(q)
            around[q].add(p)
    choices = [
        QColor.fromHsv(hue, saturation, value)
        for saturation, value in ((110, 255), (200, 235), (255, 175))
        for hue in range(0, 360, 30)
    ]
    chosen = []
    for i in range(count):
        taken = {chosen[j] for j in around[i] if j < i}
        start = i * 7
        free = (k % len(choices) for k in range(start, start + len(choices)))
        chosen.append(next((k for k in free if k not in taken), start % len(choices)))
    return [choices[k] for k in chosen]


def examine(job):
    out, drawing_id, missed = job
    drawing = render.art(drawing_id)
    regions = drawing["regions"]
    owner = owners(drawing)
    joined = find_joined(owner, regions)
    necks = find_necks(owner, regions)

    page = QImage(VIEW * 2 + 10, VIEW, QImage.Format_RGB32)
    page.fill(QColor("#888888"))
    painter = QPainter(page)
    painter.drawImage(0, 0, render.picture(drawing_id, VIEW, True))
    areas = paint_flat(drawing, distinct_colors(owner, len(regions)), VIEW, True)
    painter.drawImage(VIEW + 10, 0, areas)
    painter.setRenderHint(QPainter.Antialiasing)
    painter.translate(VIEW + 10, 0)
    painter.setPen(QPen(QColor("#e000e0"), 4))
    scale = VIEW / render.PAGE
    for _, x, y, radius, _ in joined:
        painter.drawEllipse(QPointF(x * scale, y * scale), radius * scale + 9, radius * scale + 9)
    for _, x, y, _, _ in necks:
        painter.drawRect(QRectF(x * scale - 11, y * scale - 11, 22, 22))
    painter.end()
    if not page.save(str(out / f"{drawing_id}.png")):
        raise OSError(f"cannot write {out / drawing_id}.png")

    lines = [f"{drawing_id}: {len(regions)} areas"]
    lines += [f"  open    {text}" for text in find_open(drawing)]
    color = lambda region: f"{region['id']} {drawing['key'][region['n'] - 1]}"
    lines += [f"  joined  at {x},{y} r{r} size {s}: with {color(g)}" for s, x, y, r, g in joined[:12]]
    lines += [f"  neck    at {x},{y} r{r} between parts of r{s}+: {color(g)}" for s, x, y, r, g in necks[:12]]
    lines += [f"  left out {name} at {x},{y}" for name, x, y in missed[:15]]
    return "\n".join(lines)


def main(arguments):
    if len(arguments) < 2:
        sys.exit(__doc__)
    out = pathlib.Path(arguments[0])
    out.mkdir(parents=True, exist_ok=True)
    ids, _ = render.select_drawings(arguments[1:])
    report = json.loads((render.ART.parent / "art.json").read_text())
    jobs = [(out, i, report.get(i, {}).get("missed", [])) for i in ids]
    with ProcessPoolExecutor(render.WORKERS) as pool:
        for text in pool.map(examine, jobs):
            print(text)


if __name__ == "__main__":
    main(sys.argv[1:])
