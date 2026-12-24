"""Brings the characters and monsters of the first map to one standard (rules and scores: design/chuan-phong-cach.md).
Run: python design/chuan-hoa-sprite.py [--out DIR] [set ...]   (needs Pillow, numpy, scipy and public/assets)
     python design/chuan-hoa-sprite.py --check   scores what is already in src/client/son-thon

Per frame: remove the purple chroma-key fringe, then draw one dark outline of fixed width.
Per set: one scale and one canvas, body on the centre line, feet on the bottom edge.
It cannot change proportions: chibi art has to be drawn again, not run through here."""
import argparse, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC, OUT = ROOT / 'public/assets', ROOT / 'src/client/son-thon'
INK = (38, 24, 32)   # warm near-black, shared by every outline
LINE = 3             # outline width in file pixels, one pixel on screen at the 0.34 scale
BODY, HIGH = 240, 246  # tallest figure of a set, canvas height: feet stay 42 px below the centre on screen (FOOT in fx.ts)
DIRS = ['down', 'left', 'right', 'up']
WALK = lambda who: [f'{who}-{d}-{i}' for d in DIRS for i in range(4)]
SETS = {'char': WALK('char'), 'charf': WALK('charf'), **{k: [k] for k in
        ('npc3-sect-10', 'npc3-sect-12', 'npc3-town-10', 'npc3-town-9', 'donghua-nu-9', 'mob-rabbit', 'mob-fox')}}

def key_colour(px):
    """Magenta backdrop, pure or mixed into a dark edge. Pink cloth has red far above blue, pale ribbons keep plenty of green."""
    r, g, b = (px[..., i].astype(int) for i in range(3)); low = np.minimum(r, b)
    return (low - g > 14) & (b > r * .72) & ((g < low * .6) | (np.maximum(r, b) < 130))

def clean(px):
    """Drop crumbs of neighbouring cells, then replace fringe pixels with the nearest colour from inside the figure."""
    a = px[..., 3] > 110
    lab, n = nd.label(a, np.ones((3, 3))); size = nd.sum_labels(a, lab, range(n + 1)); box = nd.find_objects(lab)
    for i in range(1, n + 1):
        ys = box[i - 1][0]
        if size[i] < 12 or size[i] < size.max() * .1 and (ys.start == 0 or ys.stop == len(px)): a[lab == i] = False
    depth = nd.distance_transform_edt(np.pad(a, 1))[1:-1, 1:-1]
    fringe = a & (depth <= 4) & key_colour(px)
    keep = a & ~fringe
    iy, ix = nd.distance_transform_edt(~keep, return_distances=False, return_indices=True)
    rgb = px[..., :3][iy, ix]
    thin = fringe & (depth <= 1.5)  # the outermost ring is only key colour: cut it, the outline takes its place
    return np.dstack([rgb, np.where(a & ~thin, 255, 0)]).astype('uint8')

def outline(px):
    a = px[..., 3] > 0; far, (iy, ix) = nd.distance_transform_edt(~a, return_indices=True)
    out = px.copy(); ring = ~a & (far <= LINE)
    out[ring] = (*INK, 255)
    return out

def build(names):
    frames = [clean(np.asarray(Image.open(SRC / f'{n}.png').convert('RGBA'))) for n in names]
    boxes = [Image.fromarray(f).getbbox() for f in frames]
    k = (BODY - 2 * LINE) / max(b[3] - b[1] for b in boxes); made = []
    for f, (x0, y0, x1, y1) in zip(frames, boxes):
        im = Image.fromarray(f[y0:y1, x0:x1]).convert('RGBa').resize((round((x1 - x0) * k), round((y1 - y0) * k)), Image.LANCZOS).convert('RGBA')
        px = np.array(im); px[..., 3] = np.where(px[..., 3] > 127, 255, 0)
        wide = np.zeros((HIGH, 480, 4), 'uint8'); mass = px[..., 3].sum(axis=0); cx = round((mass * np.arange(len(mass))).sum() / mass.sum())
        top = HIGH - LINE - len(px); wide[top:HIGH - LINE, 240 - cx:240 - cx + px.shape[1]] = px
        made.append(outline(wide))
    half = max(max(240 - np.nonzero(m[..., 3])[1].min(), np.nonzero(m[..., 3])[1].max() - 239) for m in made)
    return [Image.fromarray(m[:, 240 - half:240 + half]) for m in made]

def measure(im):
    """What the standard asks of a file, as numbers."""
    px = np.asarray(im.convert('RGBA')); a = px[..., 3] > 110; ys, xs = np.nonzero(a)
    edge = a & ~nd.binary_erosion(np.pad(a, 1), iterations=LINE)[1:-1, 1:-1]
    return {'vien_tim': float((edge & key_colour(px)).sum() / edge.sum()),
            'net_vien': float((edge & (px[..., :3].max(axis=2) < 60)).sum() / edge.sum()),
            'cao': int(ys.max() - ys.min() + 1), 'chan': int(len(px) - 1 - ys.max()), 'canvas': im.size}

def score(names, folder):
    """100 points: fringe 30, outline 30, height 15, feet 15, one canvas 10. The gate is 95."""
    rows = [measure(Image.open(folder / f'{n}.png')) for n in names]
    s = 30 * max(0, 1 - np.mean([r['vien_tim'] for r in rows]) / .1)
    s += 30 * min(1, np.mean([r['net_vien'] for r in rows]) / .9)
    s += 15 * (abs(max(r['cao'] for r in rows) - BODY) <= 3) + 15 * all(r['chan'] <= 6 for r in rows) + 10 * (len({r['canvas'] for r in rows}) == 1)
    return round(float(s), 1)

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('sets', nargs='*'); p.add_argument('--out', type=pathlib.Path, default=OUT); p.add_argument('--check', action='store_true')
    args = p.parse_args(); args.out.mkdir(parents=True, exist_ok=True); low = []
    for who in args.sets or SETS:
        names = SETS.get(who) or WALK(who)
        if not args.check:
            for n, im in zip(names, build(names)): im.save(args.out / f'{n}.png', optimize=True)
        now = score(names, args.out); low += [who] * (now < 95)
        print(f'{who:14} {score(names, SRC):5} -> {now}')
    sys.exit(f'below 95: {low}' if low else 0)
