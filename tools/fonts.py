"""Makes the two typefaces in ui/fonts from their open sources (SIL Open Font License, ui/fonts/OFL.txt): one weight each,
Latin letters only, and names of their own, so they never meet a font of the tablet.
  uv run --with fonttools python tools/fonts.py YoungSerif-Regular.ttf 'SourceSans3[wght].ttf'      both from github.com/google/fonts"""
import pathlib, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
OUT = pathlib.Path(__file__).resolve().parent.parent / "ui/fonts"
LATIN = [*range(0x20, 0x7f), *range(0xa0, 0x250), *range(0x1e00, 0x1f00), *range(0x2010, 0x2027), 0x20ac, 0x2122]
def make(source, weight, family, style, name):
    f = TTFont(source, recalcTimestamp=False)
    if weight: f = instancer.instantiateVariableFont(f, {"wght": weight})
    for t in f["cmap"].tables:          # figures as high as capitals: a name may end in one ("Artist 1")
        for c in range(0x30, 0x3a):
            if t.cmap.get(c, "") + ".lf" in f.getGlyphOrder(): t.cmap[c] += ".lf"
    o = subset.Options(); o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.layout_features = ["kern", "mark", "mkmk", "ccmp", "locl", "liga"]; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=LATIN); s.subset(f)
    bold = style == "Bold"; full = f"{family} {style}"
    for n in list(f["name"].names):
        text = {1: family, 2: style, 3: full, 4: full, 6: full.replace(" ", "")}.get(n.nameID)
        if text: f["name"].setName(text, n.nameID, n.platformID, n.platEncID, n.langID)
    f["OS/2"].usWeightClass = 700 if bold else 400
    f["OS/2"].fsSelection = f["OS/2"].fsSelection & ~0x61 | (0x20 if bold else 0x40); f["head"].macStyle = int(bold)
    f.save(OUT / name); print(name, (OUT / name).stat().st_size)
OUT.mkdir(exist_ok=True)
make(sys.argv[1], None, "InkBloom Serif", "Regular", "serif.ttf")
make(sys.argv[2], 500, "InkBloom Sans", "Regular", "sans.ttf")
make(sys.argv[2], 700, "InkBloom Sans", "Bold", "sans-bold.ttf")
