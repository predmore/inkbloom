"""How alike are the drawings?   python tools/similar.py [SHEET.png]
Looks: the blank line art of each, blurred, compared with every other one, also mirrored (1 = the same picture).
Shapes: the share of areas whose outline, whatever its place, size, turn or mirroring, also occurs in the other drawing.
Prints the closest pairs; tests/art.test.mjs has the limit for shared shapes, this file the one for looks."""
import os, sys
os.environ["NUMPY_MADVISE_HUGEPAGE"] = "0"
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import gaussian_filter
from render import catalog, picture, sheet
LIMIT = .8
def look(i):
    m = picture(i, 128); a = 255 - np.frombuffer(bytes(m.constBits()), np.uint8).reshape(128, 128, 4)[:, :, 0].astype(float)
    g = gaussian_filter(a, 2.2); return [((v - v.mean()) / v.std()).ravel() for v in (g, g[:, ::-1])]
if __name__ == "__main__":
    ids = [r[0] for r in catalog()[0]]
    with ProcessPoolExecutor(min(24, os.cpu_count())) as pool: v = list(pool.map(look, ids, chunksize=8))
    a, b = np.array([x[0] for x in v]), np.array([x[1] for x in v]); n = a.shape[1]
    s = np.maximum(a @ a.T, a @ b.T) / n; np.fill_diagonal(s, 0); s = np.triu(s)
    top = sorted(((s[i, j], ids[i], ids[j]) for i, j in np.argwhere(s > np.partition(s.ravel(), -12)[-12])), reverse=True)
    print(f"{len(ids)} drawings, {len(ids) * (len(ids) - 1) // 2} pairs; closest looks: " + ", ".join(f"{p}/{q} {x:.2f}" for x, p, q in top))
    if len(sys.argv) > 1: sheet(sys.argv[1], 250, 8, "blank", [i for _, p, q in top for i in (p, q)])
    assert top[0][0] < LIMIT, "two drawings look alike"
