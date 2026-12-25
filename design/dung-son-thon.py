"""Builds src/client/son-thon/village/ (cleaned sprites + painted ground) from src/client/village.json.
Run: python design/dung-son-thon.py [preview.png] (needs Pillow, numpy, scipy and public/assets). The original art is only read.
The result is kept in git, so a change here does not need a new asset release.
Cast shadows and light are not painted: src/client/lighting.ts draws them from the game clock."""
import json, math, random, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from chat_lieu import cloth, grade
from lam_sach import SRC, clean, seamless

ROOT = SRC.parents[1]
OUT = ROOT / 'src/client/son-thon/village'; OUT.mkdir(parents=True, exist_ok=True)
SCENERY = json.loads((ROOT / 'src/client/village.json').read_text('utf8'))['scenery']
LOTUS = {'tree4-7', 'tree3-11'}
W, H = 1600, 1100
rnd = random.Random(7).random

def drop_specks(im):
    """Clear stray groups of under 60 pixels that float beside the artwork."""
    px = np.array(im); solid = px[..., 3] > 0; seen = ~solid
    for y, x in zip(*np.nonzero(solid)):
        if seen[y, x]: continue
        seen[y, x] = True; group = [(y, x)]
        for cy, cx in group:
            for ny in range(max(cy - 1, 0), min(cy + 2, len(px))):
                for nx in range(max(cx - 1, 0), min(cx + 2, px.shape[1])):
                    if not seen[ny, nx]: seen[ny, nx] = True; group.append((ny, nx))
        if len(group) < 60: px[tuple(zip(*group))] = 0
    return Image.fromarray(px)

def lift_lotus(im):
    """The lotus art carries its own dark blue pool; without it the leaves float on the painted pond."""
    px = np.array(im); r, g, b = (px[..., i].astype(int) for i in range(3))
    dark = np.maximum(np.maximum(r, g), b) < 62 # outline of the pool, once the blue is gone
    px[(b > r + 18) & (b > g + 8) | dark & (b >= g - 6) & (b > r)] = 0
    leaf = nd.binary_opening((px[..., 3] > 0) & (np.maximum(px[..., 0], px[..., 1]) > 72), np.ones((3, 3)))
    px[~nd.binary_dilation(leaf, iterations=3)] = 0 # what is left of the shoreline
    lab, n = nd.label(px[..., 3] > 0, np.ones((3, 3))); size = nd.sum_labels(lab > 0, lab, range(n + 1)); px[size[lab] < 260] = 0
    return Image.fromarray(px)

def lantern_post():
    """Red paper lantern on a wooden post, drawn at half size: one art pixel is two file pixels, like the other props."""
    im = Image.new('RGBA', (56, 118)); d = ImageDraw.Draw(im); ink, wood, lit = '#24150f', '#6b4024', '#9a6236'
    d.rectangle((12, 8, 19, 113), fill=ink); d.rectangle((14, 9, 17, 112), fill=wood); d.line((14, 9, 14, 112), fill=lit)
    d.rectangle((5, 14, 48, 20), fill=ink); d.rectangle((6, 15, 47, 18), fill=wood); d.line((6, 15, 47, 15), fill=lit)
    d.line((18, 34, 32, 20), fill=ink, width=4); d.line((18, 33, 31, 20), fill=wood, width=2)
    d.polygon([(6, 117), (9, 108), (22, 108), (26, 117)], fill=ink); d.polygon([(9, 116), (11, 110), (20, 110), (23, 116)], fill='#74706a'); d.line((11, 110, 20, 110), fill='#a9a294')
    d.line((40, 20, 40, 27), fill=ink, width=2)
    d.ellipse((27, 28, 53, 58), fill=ink); d.ellipse((29, 30, 51, 56), fill='#a81f1a'); d.ellipse((31, 31, 49, 55), fill='#d8372a')
    d.ellipse((34, 34, 46, 53), fill='#ff7a3a'); d.ellipse((37, 38, 43, 50), fill='#ffd873')
    for x in (33, 40, 47): d.line((x, 32, x, 54), fill='#8f1a17')
    for y in (27, 56): d.rectangle((34, y, 46, y + 3), fill=ink); d.rectangle((35, y + 1, 45, y + 2), fill='#e0a83c')
    d.line((40, 60, 40, 72), fill='#c22a20', width=3); d.line((40, 60, 40, 63), fill='#e0a83c', width=3)
    return im.resize((112, 236), Image.NEAREST)

def waterfall():
    """Mossy cliff stacked from the boulder art, with a fall of the pond's own water down the middle."""
    rock = clean('rock'); rock = rock.crop(rock.getbbox()); im = Image.new('RGBA', (330, 440))
    def put(x, foot, w, flip=False, dark=0):
        s = rock.resize((w, round(rock.height * w / rock.width)), Image.LANCZOS)
        if flip: s = s.transpose(Image.FLIP_LEFT_RIGHT)
        if dark: s = Image.merge('RGBA', (*Image.blend(s.convert('RGB'), Image.new('RGB', s.size, '#26303a'), dark).split(), s.getchannel('A')))
        im.alpha_composite(s, (x - w // 2, foot - s.height))
    for x, foot, w, flip, dark in ((165, 200, 180, 0, .4), (95, 235, 170, 1, .3), (235, 240, 170, 0, .3), (165, 300, 190, 1, .45), (75, 330, 150, 0, .15), (258, 335, 142, 1, .15)): put(x, foot, w, flip, dark)
    fall = np.zeros((440, 330, 4), 'uint8'); g = np.random.default_rng(3); streak = np.repeat(g.random(33), 3)
    for y in range(74, 416):
        half = 20 + (y > 190) * 9 + int(4 * math.sin(y / 11) + 3 * math.sin(y / 4.3)) + (y - 74) // 30 - max(0, 90 - y) // 3
        for x in range(165 - half, 165 + half):
            v = streak[(x - 115) % 99] * .7 + .3 * g.random(); foam = y > 392 or 184 < y < 200
            tone = (232, 250, 252) if foam and v > .25 or v > .78 else (150, 222, 232) if v > .45 else (72, 166, 190)
            rim = min(x - 165 + half, 165 + half - x) < 4
            fall[y, x] = (*((46, 112, 138) if rim else tone), 255)
    im.alpha_composite(Image.fromarray(fall))
    for x, foot, w, flip in ((58, 422, 120, 1), (276, 424, 112, 0), (112, 434, 64, 0), (222, 436, 60, 1), (128, 120, 74, 0), (206, 126, 78, 1), (120, 262, 66, 1), (214, 268, 62, 0)): put(x, foot, w, flip)
    return im

MADE = {'den-long': lantern_post, 'thac-nuoc': waterfall}
def sprite(name):
    im = MADE[name]() if name in MADE else drop_specks(clean(name))
    if name in LOTUS: im = drop_specks(lift_lotus(im))
    im = im.crop(im.getbbox()); im.save(OUT / f'{name}.png', optimize=True)
    return im
sprites = {n: sprite(n) for n in sorted({s[0] for s in SCENERY})}

def tiled(name, size, tone=None, mix=0):
    t = Image.fromarray(seamless(np.asarray(Image.open(SRC / f'{name}.png').convert('RGB'), float))).resize((size, size), Image.LANCZOS)
    out = Image.new('RGB', (W, H))
    for x in range(0, W, size):
        for y in range(0, H, size): out.paste(t, (x, y))
    return Image.blend(out, Image.new('RGB', (W, H), tone), mix) if tone else out

def region(ground, tile, draw, blur=2, rim=None):
    """Textured shape with a ragged soft edge, so ground types blend instead of meeting in a straight line."""
    m = Image.new('L', (W, H)); draw(ImageDraw.Draw(m))
    m = m.filter(ImageFilter.GaussianBlur(7)) # then cut along noise: the edge frays like trodden grass
    m = Image.fromarray(np.where(np.asarray(m, float) + NOISE > 128, 255, 0).astype('uint8')).filter(ImageFilter.GaussianBlur(blur))
    if rim: ground.paste(Image.new('RGB', (W, H), rim), (0, 2), m.filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * .7)))
    ground.paste(tile, (0, 0), m)

NOISE = np.asarray(Image.fromarray(np.random.default_rng(7).integers(0, 256, (H // 5, W // 5), 'uint8')).resize((W, H), Image.BICUBIC), float) * .7 - 90

def disc(d, x, y, a, b): d.ellipse((x - a, y - b, x + a, y + b), fill=255)
def road(d, w, *pts):
    """Jittered discs along a cubic Bezier curve."""
    for i in range(121):
        t = i / 120; u = 1 - t; k = (u**3, 3*u*u*t, 3*u*t*t, t**3)
        x, y = (sum(c * p[j] for c, p in zip(k, pts)) for j in (0, 1))
        r = w + rnd() * 9; disc(d, x + rnd() * 8 - 4, y + rnd() * 8 - 4, r, r * .72)
def blob(d, x, y, a, b, jitter=.06):
    d.polygon([(x + math.cos(k) * a * r, y + math.sin(k) * b * r) for i in range(60) for k in [i / 60 * math.tau] for r in [1 + (rnd() - .5) * jitter]], fill=255)

ground = grade(cloth('grass'), '#6f8a2c', '#95a83a', '#b8bf52', .35) # drawn grass of the terrain sheet, in low contrast: characters must win
for i in range(34):
    m = Image.new('L', (W, H)); r = 110 + rnd() * 170; disc(ImageDraw.Draw(m), rnd() * W, rnd() * H, r, r * .8)
    ground.paste(Image.new('RGB', (W, H), '#d0bf62' if i % 2 else '#4a6a34'), (0, 0), m.filter(ImageFilter.GaussianBlur(60)).point(lambda v: int(v * .2)))
edge = Image.new('L', (W, H), 255); ImageDraw.Draw(edge).rounded_rectangle((110, 100, W - 110, H - 80), 160, fill=0) # forest floor
ground.paste(Image.new('RGB', (W, H), '#2a4a2c'), (0, 0), edge.filter(ImageFilter.GaussianBlur(60)).point(lambda v: int(v * .62)))

def dirt(d):
    blob(d, 800, 625, 250, 122)
    road(d, 24, (800, 120), (762, 260), (838, 400), (800, 560))       # portal
    road(d, 24, (800, 700), (850, 830), (750, 960), (800, 1130))      # south gate
    road(d, 20, (600, 640), (500, 720), (300, 590), (-30, 660))       # west
    road(d, 19, (1000, 600), (1160, 600), (1420, 520), (1330, 250))   # shrine
    road(d, 16, (930, 700), (1010, 750), (1050, 830), (1110, 850))    # pond
    road(d, 14, (640, 690), (600, 740), (560, 780), (490, 800))       # field
    road(d, 14, (795, 370), (740, 350), (640, 350), (510, 352))       # north houses
    road(d, 14, (800, 370), (850, 345), (900, 336), (940, 328))
    road(d, 14, (448, 575), (470, 600), (520, 622), (600, 630))       # smithy
    for x, y in ((1040, 690), (1215, 500), (610, 580)): blob(d, x, y, 62, 30) # worn ground at doors
def dirt_edge(d):
    # trodden earth shows past the paving at the plaza and in front of the doors
    blob(d, 800, 628, 278, 140)
    for x, y in ((1040, 690), (1215, 500), (610, 580), (498, 350), (950, 328), (685, 304)): blob(d, x, y, 78, 36)
stone, soil, water, field = grade(cloth('stone'), '#7d6846', '#c2a878', '#e6d09e', .1), grade(cloth('dirt'), '#80592e', '#b98a4c', '#dcb474', .2), cloth('water'), tiled('tile3-4', 96, '#5a4630', .25)
sand = grade(cloth('dirt'), '#b58a50', '#e2bd7e', '#f6e0ac')
def water_shape(d, grow=0):
    blob(d, 1255, 902, 186 + grow, 94 + grow * .8)
    blob(d, 1455, 868, 74 + grow, 44 + grow * .8)                    # basin under the waterfall
    road(d, 21 + grow, (1100, 930), (980, 975), (900, 945), (800, 955)) # brook to the bridge
    road(d, 21 + grow, (800, 955), (730, 962), (712, 1010), (716, 1130))
region(ground, soil, lambda d: dirt_edge(d), 2, '#4a4a26')
region(ground, stone, dirt, 1.2, '#4b3d28')
def shore():
    """Sand, wet line, water, foam: one outline cut at several heights, so the bands follow each other round the pond and the brook."""
    m = Image.new('L', (W, H)); water_shape(ImageDraw.Draw(m), 2)
    near = np.asarray(m.filter(ImageFilter.GaussianBlur(11)), float); field = near + NOISE * .5 * np.clip(np.minimum(near, 255 - near) / 60, 0, 1)
    def lay(tile, low, high=999, blur=.8, power=1):
        part = Image.fromarray((((field > low) & (field <= high)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(blur))
        ground.paste(tile if not isinstance(tile, str) else Image.new('RGB', (W, H), tile), (0, 0), part.point(lambda v: int(v * power)))
    lay('#3a4a26', 6, blur=6, power=.5); lay(sand, 14, blur=1.4); lay('#a07a44', 84, 118, .8, .6); lay(water, 118)
    deep = np.asarray(Image.fromarray(((field > 118) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(24)), float)
    ground.paste(Image.new('RGB', (W, H), '#176c78'), (0, 0), Image.fromarray(np.clip((deep - 170) * 1.6, 0, 105).astype('uint8')))
    lay('#f2fff4', 118, 131, .6, .95); lay('#d8fbf0', 156, 163, .6, .45)
shore()
region(ground, field, lambda d: d.polygon([(228, 758), (492, 742), (482, 892), (210, 906)], fill=255), 1.5, '#26391f')

d = ImageDraw.Draw(ground); open_grass = np.asarray(ground, int); open_grass = open_grass[..., 1] - open_grass[..., [0, 2]].max(axis=2) > 14
for i in range(90): # small flower patches on open grass
    x, y = 130 + rnd() * (W - 260), 130 + rnd() * (H - 230); tone = ('#f3ead0', '#f0c14b', '#e79ab0')[int(rnd() * 3)]
    for j in range(5):
        a, b = int(x + rnd() * 34 - 17), int(y + rnd() * 20 - 10)
        if open_grass[b, a]: d.rectangle((a, b, a + 1, b + 1), fill=tone); d.point((a, b + 2), fill='#2f5c33')

def bridge(d, x=800, y=952, half=41, reach=39):
    """Plank bridge that carries the south road over the brook, painted flat: players walk on it."""
    d.rectangle((x - half - 5, y - reach + 6, x + half + 9, y + reach + 9), fill='#123038')
    for i, top in enumerate(range(y - reach, y + reach, 8)):
        d.rectangle((x - half, top, x + half, top + 7), fill='#3b2314'); d.rectangle((x - half, top, x + half, top + 5), fill=('#a4703c', '#95642f', '#ad7a45')[i * 7 % 3]); d.line((x - half, top, x + half, top), fill='#c9965a')
    for side in (x - half - 5, x + half - 3):
        d.rectangle((side, y - reach - 9, side + 8, y + reach + 3), fill='#2c190e'); d.rectangle((side + 1, y - reach - 8, side + 6, y + reach), fill='#7c4c26'); d.line((side + 2, y - reach - 8, side + 2, y + reach), fill='#b57b43')
        for post in (y - reach - 12, y - 6, y + reach - 6): d.rectangle((side - 2, post, side + 10, post + 13), fill='#2c190e'); d.rectangle((side, post + 1, side + 8, post + 9), fill='#96602f'); d.line((side, post + 1, side + 8, post + 1), fill='#d3a062')
bridge(d)

for name, x, y, s, *_ in SCENERY: # contact shadow only: the sun's shadow moves with the clock
    if name in LOTUS: continue
    w = sprites[name].width * s * .42; m = Image.new('L', (W, H)); disc(ImageDraw.Draw(m), x, y - 5, w * .8, w * .24)
    ground.paste(Image.new('RGB', (W, H), '#0c241a'), (0, 0), m.filter(ImageFilter.GaussianBlur(max(3, w * .1))).point(lambda v: int(v * .5)))
ground.save(OUT / 'ground.jpg', quality=86, optimize=True, progressive=True)

if len(sys.argv) > 1: # quick look without starting the game
    for name, x, y, s, *flip in sorted(SCENERY, key=lambda o: o[2]):
        im = sprites[name].transpose(Image.FLIP_LEFT_RIGHT) if any(flip) else sprites[name]; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        ground.paste(im, (round(x - im.width / 2), y - im.height), im)
    ground.save(sys.argv[1])
print(len(sprites), 'sprites', sum(f.stat().st_size for f in OUT.iterdir()) // 1024, 'KB')
