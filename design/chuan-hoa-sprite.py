"""Brings the characters and monsters of the first map to one standard (rules and scores: design/chuan-phong-cach.md).
Run: python design/chuan-hoa-sprite.py [--out DIR] [set ...]   (needs Pillow, numpy, scipy and public/assets)
     python design/chuan-hoa-sprite.py --check   scores what is already in src/client/son-thon and src/client/quai

Per frame: remove the purple chroma-key fringe, then draw one dark outline of fixed width.
Per set: one scale and one canvas, body on the centre line, feet on the bottom edge.
It cannot change proportions: chibi art has to be drawn again, not run through here."""
import argparse, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC, OUT = ROOT / 'public/assets', ROOT / 'src/client/son-thon'
MOBS_OUT = ROOT / 'src/client/quai'  # monsters of the other maps, bosses and mounts
SHEET = ROOT / 'design/mau-hanh-dong.png'  # drawn hurt, death and attack frames (issue #46), 4 x 4 on magenta
INK = (38, 24, 32)   # warm near-black, shared by every outline
LINE = 3             # outline width in file pixels, one pixel on screen at the 0.34 scale
BODY, HIGH = 240, 246  # tallest figure of a set, canvas height: feet stay 42 px below the centre on screen (FOOT in fx.ts)
WIDTH = {'char': 180, 'charf': 192}  # canvas of the walks: the fashion layers (src/client/lop, AREAS in tach-lop.py) are drawn on it
DIRS = ['down', 'left', 'right', 'up']
WALK = lambda who: [f'{who}-{d}-{i}' for d in DIRS for i in range(4)]
SETS = {'char': WALK('char'), 'charf': WALK('charf'), **{k: [k] for k in
        ('npc3-sect-10', 'npc3-sect-12', 'npc3-town-10', 'npc3-town-9', 'donghua-nu-9', 'mob-rabbit')}}
MOBS = ['mob-element-0', 'mob-element-4', 'mob-butterfly', 'mob4-ghost-6', 'mob4-ghost-8', *(f'boss2-{i}' for i in range(16)),
        'mount-crane', 'mount-fox', 'mount-phoenix', 'mount-dragon']
SETS |= {k: [k] for k in MOBS}
# Sheet row, frames taken, and the names they get. All frames of a set share one scale, measured on its first row.
DRAWN = {'char-hurt': (1, {0: 'char-hurt-0', 1: 'char-hurt-1', 2: 'char-hurt-2'}), 'char-death': (2, {0: 'char-death-0', 1: 'char-death-1', 2: 'char-death-2'}),
         'mob-fox': (3, {0: 'mob-fox', 1: 'mob-fox-run', 2: 'mob-fox-attack-0', 3: 'mob-fox-attack-1'})}
SETS |= {k: list(names.values()) for k, (_, names) in DRAWN.items()}

def key_colour(px):
    """Magenta backdrop, pure or mixed into a dark edge. Pink cloth has red far above blue, pale ribbons keep plenty of green."""
    r, g, b = (px[..., i].astype(int) for i in range(3)); low = np.minimum(r, b)
    return (low - g > 14) & (b > r * .72) & ((g < low * .6) | (np.maximum(r, b) < 130))

def clean(px):
    """Drop crumbs of neighbouring cells, then replace fringe pixels with the nearest colour from inside the figure."""
    a = px[..., 3] > 110
    lab, n = nd.label(a, np.ones((3, 3))); size = nd.sum_labels(a, lab, range(n + 1)); box = nd.find_objects(lab)
    for i in range(1, n + 1):
        ys, xs = box[i - 1]
        if size[i] < 12 or size[i] < size.max() * .1 and (min(ys.start, xs.start) <= 1 or ys.stop >= len(px) - 1 or xs.stop >= px.shape[1] - 1): a[lab == i] = False
    depth = nd.distance_transform_edt(np.pad(a, 1))[1:-1, 1:-1]
    fringe = a & (depth <= 4) & key_colour(px)
    keep = a & ~fringe
    iy, ix = nd.distance_transform_edt(~keep, return_distances=False, return_indices=True)
    rgb = px[..., :3][iy, ix]
    thin = fringe & (depth <= 1.5)  # the outermost ring is only key colour: cut it, the outline takes its place
    return np.dstack([rgb, np.where(a & ~thin, 255, 0)]).astype('uint8')

def flood_key(px):
    """Clear the magenta backdrop that shows between wings and under feet, however deep, starting from the outside."""
    r, g, b = (px[..., i].astype(int) for i in range(3)); low = np.minimum(r, b)
    backdrop = (low > 50) & (g < low * .42) & (r > b * .8) & (b > r * .55)
    outside = np.pad(px[..., 3] <= 110, 1, constant_values=True); area = np.pad(backdrop, 1) | outside
    px[nd.binary_propagation(outside, mask=area)[1:-1, 1:-1], 3] = 0

def sheet_cell(row, col):
    """One figure of the drawn sheet with the backdrop unmixed, so sparks keep their own colour. Returns pixels and the foot column."""
    px = np.asarray(Image.open(SHEET).convert('RGB')).astype(float); back = px[2, 2]
    empty = (np.abs(px - back).max(axis=2) > 60).sum(axis=1) < 3; gaps, n = nd.label(empty)  # rows of figures are not evenly spaced
    cuts = [round(np.nonzero(gaps == i)[0].mean()) for i in range(1, n + 1) if (gaps == i).sum() > 25]
    band = px[cuts[row]:cuts[row + 1]]; magenta = np.clip((np.minimum(band[..., 0], band[..., 2]) - band[..., 1]) / (min(back[0], back[2]) - back[1]), 0, 1)
    a = np.where(magenta < .08, 1, 1 - magenta); a[a < .12] = 0
    rgb = np.clip((band - (1 - a[..., None]) * back) / np.maximum(a, .01)[..., None], 0, 255)
    body, n = nd.label(a > .5, np.ones((3, 3))); sizes = nd.sum_labels(a > .5, body, range(1, n + 1))
    big = sorted(np.argsort(sizes)[-4:] + 1, key=lambda i: nd.center_of_mass(body == i)[1])  # the four figures, left to right
    centres = [nd.center_of_mass(body == i)[1] for i in big]
    edge = [0, *((x + y) / 2 for x, y in zip(centres, centres[1:])), band.shape[1]]
    x0, x1 = round(edge[col]), round(edge[col + 1]); own = body[:, x0:x1] == big[col]
    ys, xs = np.nonzero(own); feet = xs[ys > ys.max() - (ys.max() - ys.min()) * (.12 if row != 2 else 1)]
    return np.dstack([rgb, a * 255])[:, x0:x1].astype('uint8'), own, (feet.min() + feet.max()) / 2

def build_drawn(who):
    """Frames of the drawn sheet: feet stay on one spot, so nothing jumps when they alternate."""
    row, names = DRAWN[who]; made = []
    _, own, _ = sheet_cell(3 if row == 3 else 0, 0); ys = np.nonzero(own)[0]; k = (BODY - 2 * LINE) / (ys.max() - ys.min() + 1)
    for col in names:
        px, own, foot = sheet_cell(row, col); floor = np.nonzero(own)[0].max() + 1
        im = Image.fromarray(px).convert('RGBa'); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA')
        px = np.array(im)[:round(floor * k)]; px[..., 3] = np.where(px[..., 3] > 127, 255, 0)
        px = clean(px); wide = np.zeros((HIGH, 640, 4), 'uint8'); left = 320 - round(foot * k); high = min(len(px), HIGH - LINE)
        wide[HIGH - LINE - high:HIGH - LINE, left:left + px.shape[1]] = px[-high:]
        made.append(outline(wide))
    half = max(max(320 - np.nonzero(m[..., 3])[1].min(), np.nonzero(m[..., 3])[1].max() - 319) for m in made)
    return [Image.fromarray(m[:, 320 - half:320 + half]) for m in made]

def outline(px):
    a = px[..., 3] > 0; far, (iy, ix) = nd.distance_transform_edt(~a, return_indices=True)
    out = px.copy(); ring = ~a & (far <= LINE)
    out[ring] = (*INK, 255)
    return out

def without_spill(im):
    """Hair strands are thinner than clean() can repair and keep the backdrop's pink. Nothing on these sheets is truly violet, so what red and blue have above green is spill."""
    px = np.array(im); rgb = px[..., :3].astype(int); spill = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    spill[(spill <= 8) | (rgb == INK).all(axis=2)] = 0
    px[..., 0] = rgb[..., 0] - spill; px[..., 2] = rgb[..., 2] - spill
    return Image.fromarray(px)

def head_shift(ref, px):
    """How far to move px sideways so that its head lies over the head of ref. Both share canvas and ground; only the top quarter counts."""
    a, b = (np.where(p[..., 3:] > 0, p[..., :3], 0).astype(int)[:HIGH // 4] for p in (ref, px))
    return min(range(-30, 31), key=lambda d: np.abs(a - np.roll(b, d, 1)).sum())

def build(names, width=0):
    raw = [np.array(Image.open(SRC / f'{n}.png').convert('RGBA')) for n in names]
    for n, px in zip(names, raw):
        if n in MOBS: flood_key(px)
    frames = [clean(px) for px in raw]
    boxes = [Image.fromarray(f).getbbox() for f in frames]
    k = (BODY - 2 * LINE) / max(b[3] - b[1] for b in boxes); made = []
    for f, (x0, y0, x1, y1) in zip(frames, boxes):
        im = Image.fromarray(f[y0:y1, x0:x1]).convert('RGBa').resize((round((x1 - x0) * k), round((y1 - y0) * k)), Image.LANCZOS).convert('RGBA')
        px = np.array(im); px[..., 3] = np.where(px[..., 3] > 127, 255, 0)
        wide = np.zeros((HIGH, 480, 4), 'uint8'); mass = px[..., 3].sum(axis=0); cx = round((mass * np.arange(len(mass))).sum() / mass.sum())
        top = HIGH - LINE - len(px); wide[top:HIGH - LINE, 240 - cx:240 - cx + px.shape[1]] = px
        if width:  # the player is watched all the time: a stride moves the centre of mass, the head must not follow it
            if len(made) % 4 == 0: ref = wide
            wide = np.roll(wide, head_shift(ref, wide), 1)
            wide = np.array(without_spill(wide))
        made.append(outline(wide))
    half = max(max(240 - np.nonzero(m[..., 3])[1].min(), np.nonzero(m[..., 3])[1].max() - 239) for m in made)
    if width:
        if half * 2 > width: raise SystemExit(f'{names[0]}: needs a canvas {half * 2} px wide, the fashion layers are drawn on {width}')
        half = width // 2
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
    high = max(r['cao'] for r in rows); bent = names[0].startswith(('char-hurt', 'char-death'))  # doubled over or lying: only never taller than a standing figure
    s += 15 * (high <= BODY + 3 if bent else abs(high - BODY) <= 3) + 15 * all(r['chan'] <= 6 for r in rows) + 10 * (len({r['canvas'] for r in rows}) == 1)
    return round(float(s), 1)

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('sets', nargs='*'); p.add_argument('--out', type=pathlib.Path); p.add_argument('--check', action='store_true')
    args = p.parse_args(); low = []
    for who in args.sets or SETS:
        names = SETS.get(who) or WALK(who); out = args.out or (MOBS_OUT if who in MOBS else OUT); out.mkdir(parents=True, exist_ok=True)
        if not args.check:
            for n, im in zip(names, build_drawn(who) if who in DRAWN else build(names, WIDTH.get(who, 0))): im.save(out / f'{n}.png', optimize=True)
        now = score(names, out); low += [who] * (now < 95)
        before = f'{score(names, SRC):5} -> ' if all((SRC / f'{n}.png').exists() for n in names) else ''
        print(f'{who:14} {before}{now}')
    sys.exit(f'below 95: {low}' if low else 0)
