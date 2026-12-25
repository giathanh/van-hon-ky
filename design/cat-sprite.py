"""Cuts 4x4 character sheets in src/client/assets-raw into public/assets frames.
Run: python design/cat-sprite.py [--out DIR] [--all] [set or file ...]   (needs Pillow, numpy, scipy)
--all cuts every anim-* and cast-* sheet; without it only the walks whose released frames came from this script are cut.
A name from TRIM is an existing frame that only carries slivers of its neighbours: they are erased, its size stays.

Frames are found by shape, not by a fixed 256 px grid: some sheets are spaced unevenly, and a grid cut through them.
All frames of a set share one canvas with the ground on the bottom edge and the body on the centre line,
because the game draws them centred: a canvas that changes size makes the character jump."""
import argparse, json, pathlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT / 'src/client/assets-raw'
ROWS = {'anim': ['down', 'left', 'right', 'up'], 'cast': ['attack', 'cast', 'meditate', 'life']}
MIN_H = 246  # canvas height the 0.34 scale and the 42 px foot offset in main.ts were tuned for

PURPLE = {'liumy'}  # robe close to the backdrop colour: only a thin edge may be transparent
VIOLET = PURPLE | {'donthien', 'thanhthuy', 'thanhthuy2'}  # violet effects: thin strokes keep more purple
SEAMS = {'cast-langhau': [(491, 228), (491, 245), (508, 251), (518, 264)]}  # (x, y) line between two frames that overlap

def key_out(rgb, who):
    """Alpha from the distance to the magenta backdrop, then remove the magenta that bled into the edges."""
    px = rgb.astype(float)
    bg = np.median(np.concatenate([px[:4].reshape(-1, 3), px[-4:].reshape(-1, 3)]), axis=0)
    d = np.linalg.norm(px - bg, axis=2)
    if who in PURPLE:
        back, n = nd.label(d < 38); size = nd.sum_labels(back > 0, back, range(n + 1))
        back = size[back] * (back > 0) > 25  # a small patch of backdrop colour inside a robe is robe
        band = nd.binary_dilation(back, iterations=2) & ~back
        _, (iy, ix) = nd.distance_transform_edt(back | band, return_indices=True)
        a = np.where(back, 0, np.where(band, np.clip((d - 25) / np.maximum(d[iy, ix] * .8 - 25, 10), 0, 1), 1.))
    else: a = np.clip((d - 60) / 70, 0, 1)
    out = np.clip((px - (1 - a[..., None]) * bg) / np.maximum(a, .25)[..., None], 0, 255)
    # An edge pixel may be as purple as the art just inside it, no more.
    inside = nd.binary_erosion(a > .98, iterations=3)
    dist, (iy, ix) = nd.distance_transform_edt(~inside, return_indices=True)
    purple = np.minimum(out[..., 0], out[..., 2]) - out[..., 1]
    allowed = np.where(dist < 7, purple[iy, ix], 90 if who in VIOLET else 25).clip(0) + 8
    excess = np.where(inside, 0, (purple - allowed).clip(0))
    out[..., 0] -= excess; out[..., 2] -= excess
    return np.dstack([out.clip(0, 255), a * 255]).astype('uint8')

def split(px, name):
    """Label every pixel group with the frame (0..15) it belongs to."""
    solid = nd.binary_dilation(px[..., 3] > 60, iterations=2)
    if name in SEAMS:
        line = Image.new('1', solid.shape[::-1]); ImageDraw.Draw(line).line(SEAMS[name], 1, 3); solid &= ~np.asarray(line)
    lab, n = nd.label(solid, np.ones((3, 3)))
    size = nd.sum_labels(px[..., 3] > 60, lab, range(1, n + 1)); box = nd.find_objects(lab)
    big = sorted(np.argsort(size)[::-1][:16], key=lambda i: (box[i][0].start + box[i][0].stop) / 2)
    if len(big) < 16 or size[big].min() < size[big].max() * .2: raise SystemExit(f'{name}: frames touch each other, cut by hand')
    order = [i for r in range(4) for i in sorted(big[r * 4:r * 4 + 4], key=lambda i: box[i][1].start)]
    owner = np.full(n + 1, -1)
    # A loose spark goes to the frame whose pixels are closest.
    near = np.stack([nd.distance_transform_edt(lab != i + 1) for i in order])
    for i in range(n):
        if i in order: owner[i + 1] = order.index(i)
        elif size[i] >= 6: owner[i + 1] = int(near[:, lab == i + 1].min(axis=1).argmin())
    owner = owner[lab]
    if name in SEAMS: # the pixels under the seam go to whichever side is closer
        iy, ix = nd.distance_transform_edt(owner < 0, return_distances=False, return_indices=True)
        owner = np.where(np.asarray(line), owner[iy, ix], owner)
    return owner

def shift_to(ref, img):
    """Horizontal shift that lays img over ref, found on the alpha-weighted picture."""
    ref, img = ref[::4], img[::4]  # every fourth row is plenty for a horizontal shift
    return min(range(-90, 91), key=lambda d: np.abs(ref - np.roll(img, d, 1)).sum())

def cut(name, out):
    kind, _, who = name.partition('-'); px = key_out(np.asarray(Image.open(SHEETS[name]).convert('RGB')), who)
    owner = split(px, name); frames = []
    for r, row in enumerate(ROWS[kind]):
        cells = []
        for c in range(4):
            f = px.copy(); f[owner != r * 4 + c] = 0
            ys, xs = np.nonzero(f[..., 3] > 60); cells.append((f, ys, xs))
        ground = max(ys.max() for _, ys, _ in cells) + 1  # shared by the row, so a leap stays a leap
        ref = None
        for c, (f, ys, xs) in enumerate(cells):
            wide = np.zeros((400, 800, 4), 'uint8')  # ground at the bottom edge, rough centre at x=400
            x0 = int(np.median(xs)); top = max(0, ground - 400)
            part = f[top:ground, max(0, x0 - 400):x0 + 400]; left = 400 - min(x0, 400)
            wide[400 - part.shape[0]:, left:left + part.shape[1]] = part
            small = wide[..., :3].astype(float).mean(2) * .5 * (wide[..., 3] > 60) + (wide[..., 3] > 60) * 128.
            if ref is None: ref = small
            else: wide = np.roll(wide, shift_to(ref, small), 1)
            frames.append((f'{name}-{row}-{c}', wide))
    alpha = [np.nonzero(w[..., 3]) for _, w in frames]
    h = max(MIN_H, max(400 - ys.min() for ys, _ in alpha)); half = max(max(400 - xs.min(), xs.max() + 1 - 400) for _, xs in alpha)
    for key, w in frames: Image.fromarray(w[400 - h:, 400 - half:400 + half]).save(out / f'{key}.png', optimize=True)
    print(f'{name}: 16 frames, {half * 2}x{h}')

TRIM = ['mob-fox', 'mob-rabbit', 'mob-forest-2', 'mob-forest-9', 'fx-formation', 'fx-earthspike', 'fxfire-5', 'fxfire-6', 'fxfire-14']

def trim(name, out):
    px = np.array(Image.open(ROOT / f'public/assets/{name}.png').convert('RGBA')); h, w = px.shape[:2]
    lab, n = nd.label(px[..., 3] > 0, np.ones((3, 3))); size = nd.sum_labels(lab > 0, lab, range(1, n + 1)); gone = 0
    for i, (ys, xs) in enumerate(nd.find_objects(lab)):
        edge = ys.start == 0 and ys.stop < h * .12 or ys.stop == h and ys.start > h * .88 or xs.start == 0 and xs.stop < w * .12 or xs.stop == w and xs.start > w * .88
        if edge and size[i] < size.max() * .1: px[lab == i + 1] = 0; gone += int(size[i])
    Image.fromarray(px).save(out / f'{name}.png', optimize=True); print(f'{name}: {gone} px erased')

SHEETS = {k: RAW / v for f in sorted(RAW.glob('manifest*.json')) for k, v in json.loads(f.read_text('utf8')).items()}
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('sets', nargs='*'); p.add_argument('--all', action='store_true'); p.add_argument('--out', type=pathlib.Path, default=ROOT / 'public/assets')
    args = p.parse_args(); args.out.mkdir(parents=True, exist_ok=True)
    if args.all: args.sets = [*(k for k in SHEETS if k.startswith(('anim-', 'cast-'))), *TRIM]
    for name in args.sets or ['anim-tuyetvu', 'anim-liumy', *sorted(k for k in SHEETS if k.startswith('cast-')), *TRIM]: (trim if name in TRIM else cut)(name, args.out)
