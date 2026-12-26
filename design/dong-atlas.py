"""Packs the sprites of each map into one WebP atlas (src/client/atlas), so a map loads one or two files instead of about seventy.
Run: pnpm run build:server && python design/dong-atlas.py [group ...]      (needs Pillow, numpy, scipy and public/assets)
     python design/dong-atlas.py --check    scores the figures inside the atlases by the rubric of chuan-hoa-sprite.py,
                                           and wants each walk or pose set on one canvas with the feet on the bottom edge

Which sprite goes where comes from liet-ke-sprite.mjs. On the way in, every sprite loses its purple key-colour fringe and stray crumbs;
figures also get one canvas height, feet on the bottom edge and one outline, so a change of pose or of art never jumps.
Pages are powers of two: only then may WebGL 1 use mipmaps, which keep art drawn at a third of its size crisp."""
import json, pathlib, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import importlib
from lam_sach import despill, drop_slivers, seamless
hoa = importlib.import_module('chuan-hoa-sprite')
nd = hoa.nd

ROOT = pathlib.Path(__file__).resolve().parents[1]
CLIENT, OUT = ROOT / 'src/client', ROOT / 'src/client/atlas'
FIGURE = re.compile(r'(mob\d?-|boss|beast|mount[\d-]|npc|donghua|daoanh|char-female2|char3|char4)')
SCENERY = re.compile(r'(tree|building|prop|gate|pavilion|house|lantern|rock|stele|boat|bridge|bamboo|flowers|herbs|furnace|mountains|island|fx|critfx|chest)')
# Pink, purple and red blossom is close to the colour of the backdrop: cleaning it away eats petals and trunks, or turns them black. These only lose stray crumbs.
BLOSSOM = {'tree2-1', 'tree2-2', 'tree2-3', 'tree2-4', 'tree2-12', 'tree3-1', 'tree3-2', 'tree3-4', 'tree3-9', 'tree3-12', 'tree3-15',
           'tree4-2', 'tree4-3', 'tree4-9', 'tree4-11'}
SOFT = re.compile('chieu$|no$|dao-')  # lossy: glowing effects have too many shades for a small palette, and 384 spirit form frames would double the repository
GAP, MAX = 6, 2048  # clear pixels between two sprites, so that a mip level never mixes them

def art(key):
    """The file the game would load by itself: art in git first, then public/assets. True when it is in git and already up to standard."""
    for f in (CLIENT / f'son-thon/{key}.png', CLIENT / f'son-thon/{key}.jpg', CLIENT / f'quai/{key}.png'):
        if f.exists(): return f, True
    return ROOT / f'public/assets/{key}.png', False

def without_crumbs(px):
    """Drops specks that belong to neighbours on the source sheet: small, and against the edge of the file."""
    lab, n = nd.label(px[..., 3] > 60, np.ones((3, 3))); size = nd.sum_labels(px[..., 3] > 60, lab, range(n + 1))
    for i, box in enumerate(nd.find_objects(lab), 1):
        ys, xs = box
        if size[i] < size.max() * .05 and (ys.start <= 2 or ys.stop >= len(px) - 2 or xs.start <= 2 or xs.stop >= px.shape[1] - 2): px[lab == i, 3] = 0

def without_purple_shadow(px):
    """The key colour also lies as a dark puddle under props: clear it from the outside in, on the lower part only, where no roof or blossom is purple."""
    r, g, b = (px[..., i].astype(int) for i in range(3)); low = np.minimum(r, b)
    puddle = (low - g > 18) & (g < low * .7) & (np.abs(r - b) < 80); puddle[:round(len(px) * .7)] = False
    outside = np.pad(px[..., 3] <= 110, 1, constant_values=True)
    px[nd.binary_propagation(outside, mask=np.pad(puddle, 1) | outside)[1:-1, 1:-1], 3] = 0
    # the same shadow seen between the legs of a drum or table is walled in: one flat colour, which drawn cloth never is
    lab, n = nd.label(puddle & (px[..., 3] > 110))
    for i in range(1, n + 1):
        spot = px[lab == i][:, :3].astype(float)
        if len(spot) > 30 and (np.abs(spot - np.median(spot, 0)).max(1) < 16).mean() > .5: px[lab == i, 3] = 0

def without_pink_thread(px):
    """A fishing line is a pixel or two wide, so all of it mixed with the key colour and clean() finds no clean pixel inside it. Green is what magenta lacks: it gives the grey back."""
    solid = px[..., 3] > 40; thin = solid & ~nd.binary_opening(solid, np.ones((5, 5)))
    r, g, b = (px[..., i].astype(int) for i in range(3)); mixed = thin & (np.minimum(r, b) - g > 8)
    px[mixed, 0] = px[mixed, 2] = px[mixed, 1]

def new_fishing_line(px):
    """The sheets draw the line too thin or in dashes, and what is left of it after clean() is a row of specks: hang a whole one from the tip of the rod."""
    lab, n = nd.label(px[..., 3] > 110, np.ones((3, 3))); size = nd.sum_labels(lab > 0, lab, range(n + 1)); body = lab == size.argmax()
    ys, xs = np.nonzero(body); right = xs > xs.min() + (xs.max() - xs.min()) * .7
    y0 = ys[right].min(); x0 = xs[right & (ys == y0)].max(); end = y0 + round((ys.max() - y0) * .72)
    px[(lab > 0) & ~body & (np.arange(px.shape[1]) > x0 - 30), 3] = 0
    for y in range(y0, end):
        x = x0 + round(5 * np.sin((y - y0) / (end - y0) * np.pi)); px[y, max(0, x - 1):x + 1] = (176, 172, 166, 255)

def prepared(key):
    file, ready = art(key); im = Image.open(file).convert('RGBA')
    if ready: return im
    if key.startswith('tile3-'): return im  # the farm paints its ground from the full tile
    px = np.array(im)
    if key.startswith('tile-'):
        px[..., :3] = seamless(px[..., :3].astype(float)); return Image.fromarray(px).resize((128, 128), Image.LANCZOS)
    if key.startswith('bg-'): return im.resize((384, 225), Image.LANCZOS)  # stretched to 512 x 300 behind everything, half see-through
    if FIGURE.match(key):
        hoa.MOBS.append(key)  # build() then clears the backdrop left between legs and wings too
        return hoa.build([key])[0]
    if key.startswith('cast'):
        px = hoa.clean(px)
        if re.search('-life-[01]$', key) and 'lamnghich' not in key: new_fishing_line(px)
        elif '-life-' in key: without_pink_thread(px)  # only there: spells in the other poses are violet on purpose
        return Image.fromarray(px)
    if re.match('rage|black', key): return im
    if SCENERY.match(key):
        drop_slivers(px); without_crumbs(px)
        if key == 'tree2-12': without_purple_shadow(px)  # red petals, but the puddle under the bush is backdrop
        if key in BLOSSOM: return Image.fromarray(px)
        if not key.startswith(('fx', 'critfx')): hoa.flood_key(px); without_purple_shadow(px); despill(px)
        else: hoa.flood_key(px)
    return Image.fromarray(px)

def without_spill(im):
    """Hair strands are thinner than clean() can repair and keep the backdrop's pink. Nothing in these sheets is truly violet, so what red and blue have above green is spill."""
    px = np.array(im); rgb = px[..., :3].astype(int); spill = np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1]
    spill[(spill <= 8) | (rgb == hoa.INK).all(axis=2)] = 0
    px[..., 0] = rgb[..., 0] - spill; px[..., 2] = rgb[..., 2] - spill
    return Image.fromarray(px)

def on_one_canvas(frames):
    """Attack and sitting frames keep their drawn size, but share one canvas: feet on the bottom edge, legs on the centre line."""
    cuts = []
    for im in frames:
        a = np.asarray(im.getchannel('A')) > 110; ys, xs = np.nonzero(a); legs = xs[ys > ys.max() - (ys.max() - ys.min()) * .3]
        cuts.append((im, round(legs.mean()), ys.max() + 1, ys.min(), xs.min(), xs.max() + 1))
    half = max(max(c - x0, x1 - c) for _, c, _, _, x0, x1 in cuts) + 2; high = max(max(b - t for _, _, b, t, *_ in cuts), 246); out = []
    for im, c, bottom, *_ in cuts:
        page = Image.new('RGBA', (2 * half, high)); page.paste(im, (half - c, high - bottom)); out.append(page)
    return out

def spirit_form(keys):
    """The frames of one Đạo Ảnh: walking by the figure standard, everything else on one canvas."""
    walk, cast = [k for k in keys if k.startswith('anim')], [k for k in keys if k.startswith('cast')]
    frames = hoa.build(walk) + on_one_canvas([prepared(k) for k in cast])
    return dict(zip(walk + cast, map(without_spill, frames)))

def few_colours(im):
    """128 colours per sprite. Lossless WebP then costs little more than lossy, and lossy smears purple back into the dark outlines."""
    alpha = im.getchannel('A').point(lambda a: round(a / 17) * 17)
    out = im.convert('RGB').quantize(128, dither=Image.Dither.NONE).convert('RGBA'); out.putalpha(alpha)
    return out

def shelves(sizes, width):
    """Tallest first, left to right in rows. Returns the places and the height used."""
    x = y = GAP // 2; row = 0; at = {}
    for key, (w, h) in sorted(sizes.items(), key=lambda s: (-s[1][1], s[0])):
        if x + w + GAP // 2 > width: x, y, row = GAP // 2, y + row, 0
        at[key] = (x, y); x += w + GAP; row = max(row, h + GAP)
    return at, y + row

def pages(sizes):
    """Fewest pages, then the smallest power-of-two page."""
    for area, w, h in sorted((w * h, w, h) for w in (512, 1024, 2048) for h in (256, 512, 1024, 2048)):
        if w < max(s[0] for s in sizes.values()) + GAP: continue
        at, used = shelves(sizes, w)
        if used <= h: return [(at, w, h)]
    first, rest = {}, dict(sizes)
    for key in sorted(sizes, key=lambda k: (-sizes[k][1], k)):
        trial = first | {key: sizes[key]}
        if shelves(trial, MAX)[1] <= MAX: first = trial; del rest[key]
    return [(shelves(first, MAX)[0], MAX, MAX), *pages(rest)]

def pack(job):
    name, keys = job; made, sizes, boxes = {}, {}, {}
    forms = spirit_form(keys) if name.startswith('dao-') else {}
    for key in keys:
        im = forms.get(key) or prepared(key)
        if not SOFT.match(name): im = few_colours(im)
        box = im.getchannel('A').point(lambda a: 255 * (a > 2)).getbbox() or (0, 0, 1, 1)
        made[key], boxes[key] = im, box; sizes[key] = (box[2] - box[0], box[3] - box[1])
    files, frames = [], {}
    for n, (at, w, h) in enumerate(pages(sizes)):
        sheet = Image.new('RGBA', (w, h))
        for key, (x, y) in at.items():
            im, (x0, y0, x1, y1) = made[key], boxes[key]
            cut = im.crop(boxes[key])
            if key.startswith('tile'): # its own edge again all around, or filtering lets a line of nothing in between two tiles
                e = GAP // 2; cut = Image.fromarray(np.pad(np.asarray(cut), ((e, e), (e, e), (0, 0)), mode='edge')); sheet.paste(cut, (x - e, y - e))
            else: sheet.paste(cut, (x, y))
            frames[key] = [n, x, y, x1 - x0, y1 - y0, x0, y0, *im.size]
        file = f'{name}-{n}.webp'; sheet.save(OUT / file, method=6, **(dict(quality=90) if SOFT.match(name) else dict(lossless=True, quality=100))); files.append(file)
    return name, {'pages': files, 'frames': dict(sorted(frames.items()))}

ICONS = ['armor2-3', 'armor3-3', 'armor2-4', 'armor4-4', 'armor4-10', 'armor3-10', 'beast4-5', 'beast2-11']  # shown by the panel, not on the map
def icons():
    folder = CLIENT / 'icon'; folder.mkdir(exist_ok=True)
    for key in ICONS:
        px = np.array(Image.open(art(key)[0]).convert('RGBA')); drop_slivers(px); without_crumbs(px); hoa.flood_key(px)
        im = Image.fromarray(px); im = im.crop(im.getbbox()); im.thumbnail((128, 128), Image.LANCZOS); im.save(folder / f'{key}.webp', quality=88, method=6)

MOTION = re.compile(r'(charf?|anim-\w+)-(?:down|left|right|up)-\d|(cast-\w+)-(?:attack|cast|meditate|life)-\d')
def check():
    low, drift = [], []
    index = json.loads((OUT / 'atlas.json').read_text())
    for name, group in index.items():
        sheets = [Image.open(OUT / f).convert('RGBA') for f in group['pages']]
        sets = {}
        for key, (n, x, y, w, h, ox, oy, W, H) in group['frames'].items():
            if m := MOTION.fullmatch(key):
                sets.setdefault(m[1] or m[2], []).append((W, H))
                rows = np.nonzero((np.asarray(sheets[n].crop((x, y, x + w, y + h)).getchannel('A')) > 110).any(axis=1))[0]
                if not len(rows): drift.append(f'{name}/{key}: empty frame')
                elif H - (oy + rows[-1] + 1) > 6 or oy + h > H: drift.append(f'{name}/{key}: feet are not on the bottom edge')
                if ox + w > W: drift.append(f'{name}/{key}: leaves its canvas')
            if not FIGURE.match(key): continue
            im = Image.new('RGBA', (W, H)); im.paste(sheets[n].crop((x, y, x + w, y + h)), (ox, oy))
            im.save(tmp := pathlib.Path('/tmp') / f'atlas-{key}.png'); s = hoa.score([tmp.stem], tmp.parent); tmp.unlink()
            if s < 95: low.append((name, key, s))
        for who, sizes in sets.items():
            if len(sizes) != 16: drift.append(f'{name}/{who}: {len(sizes)} frames, expected 16')
            if len(set(sizes)) > 1: drift.append(f'{name}/{who}: frames on different canvases {sorted(set(sizes))}')
    print('below 95:', low or 'none'); print('motion frames that drift:', drift or 'none'); return bool(low or drift)

if __name__ == '__main__':
    if '--check' in sys.argv: sys.exit(check())
    groups = json.loads(subprocess.run(['node', ROOT / 'design/liet-ke-sprite.mjs'], capture_output=True, text=True, check=True).stdout)
    icons(); OUT.mkdir(exist_ok=True); file = OUT / 'atlas.json'; only = sys.argv[1:]
    index = json.loads(file.read_text()) if only else {}
    with ProcessPoolExecutor() as pool: index |= dict(pool.map(pack, [(k, v) for k, v in groups.items() if v and (not only or k in only)]))
    file.write_text('{\n' + ',\n'.join(f'"{k}":{json.dumps(index[k], separators=(",", ":"))}' for k in groups if k in index) + '\n}\n')
    keep = {f for g in index.values() for f in g['pages']}
    for f in OUT.glob('*.webp'): f.name in keep or f.unlink()
    for k, g in index.items(): print(f"{k:16} {len(g['frames']):3} sprites {sum((OUT / f).stat().st_size for f in g['pages']) / 1024:6.0f} KB  {[Image.open(OUT / f).size for f in g['pages']]}")
