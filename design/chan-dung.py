"""Dialogue portraits (issue #51): one bust per character and mood, written to src/client/chan-dung/<slug>-<mood>.webp.

Three sources, listed honestly in design/chuan-phong-cach.md:
  * uyen-nhi: six drawn panels of the user's reference sheet (chan-dung-mau/uyen-nhi.webp).
  * CAST:     the bust of the character's own map sprite, enlarged, with brows, eyes and mouth painted per mood.
  * MINOR:    the bust of the map sprite as it is, one calm face for every mood.

The bust always comes from the sprite that stands on the map, so hair, crown and robe match by construction.
Run: python3 design/chan-dung.py   (needs public/assets, see README)
"""
import math
import pathlib
import random

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/client/chan-dung'
W, H = 160, 190          # final art pixels; the page shows them 1:1 or at whole steps
CROP_W, CROP_H = 64, 76  # sprite pixels that fill the frame
K = 10                   # paint scale: sprite pixel -> paint pixels
MOODS = ['vui', 'gian', 'buon', 'ngacnhien', 'lanh', 'ngodao']

# brow, eye and mouth centres in pixels of the source sprite (left and right as seen on screen), measured by hand.
# iris: eye colour. male: narrower eyes and thicker brows. beard: the mouth is hidden, only brows and eyes speak.
CAST = {
    'lam-nghich':     dict(art='daoanh-vuonglam', l=(73.3, 36.6), r=(84.6, 36.4), brow=-2.6, m=(78.3, 47.2), iris='#3a3038', male=True, hair='#1b1a20'),
    'nam-cung-liet':  dict(art='daoanh-tudonam', l=(80.2, 43.6), r=(89.4, 43.4), brow=-2.4, m=(86, 52.2), iris='#b8401c', male=True, hair='#21140f'),
    'diep-vu':        dict(art='daoanh-hongdiep', l=(63.6, 39), r=(76.2, 38.8), brow=-3.2, m=(69.2, 48.9), iris='#4a86c4', hair='#7f7c98'),
    'thanh-loi':      dict(art='daoanh-thanhthuy', l=(71, 45.4), r=(80.6, 45.2), brow=-2.5, m=(75.6, 54.2), iris='#5a48c8', male=True, hair='#17131c'),
    'thien-co-tu':    dict(art='daoanh-thienvantu', l=(79, 37.3), r=(89.4, 37.2), brow=-3, m=(84, 47), iris='#3c5a8c', male=True, beard=True, hair='#b8b0a8'),
    'tu-mi-nhi':      dict(art='daoanh-lieumi', l=(76.4, 45.3), r=(88, 45), brow=-3.2, m=(82, 54.6), iris='#8a3cb0', purple=True, hair='#2a1230'),
    'bach-kiem-sinh': dict(art='daoanh-chudat', l=(75.6, 38.7), r=(86.2, 38.6), brow=-2.7, m=(81, 48.1), iris='#46506a', male=True, hair='#1c1a1c'),
    'tuyet-vu-dao':   dict(art='daoanh-dieutichthuyet', l=(70.2, 43.4), r=(83, 43.4), brow=-3.4, m=(76.8, 53), iris='#6a78c0', hair='#8a869e'),
    'anh-vo-tung':    dict(art='daoanh-donthien', l=(77, 39.4), r=(85.4, 39.4), brow=0, m=(81, 45), iris='#c880ff', purple=True, hood=True),
    'cu-nham':        dict(art='daoanh-thacsam', l=(71.8, 35), r=(80.6, 34.2), brow=-2.6, m=(74, 47), iris='#7a4a1c', male=True, beard=True, hair='#1e1610'),
    'kim-giap-hau':   dict(art='daoanh-langthienhau', l=(86.4, 47.2), r=(96, 47.2), brow=-2, m=(90.4, 55.6), iris='#8a5a1c', male=True, hair='#2c1a10'),
    'truong-thon':    dict(art='npc3-sect-10', l=(50.8, 44.8), r=(63.4, 44.8), brow=-3, m=(57, 56), iris='#4a3a30', male=True, beard=True, hair='#8f867c'),
    'diep-thanh-hoa': dict(art='npc3-sect-12', l=(84.2, 46.6), r=(97.2, 46.6), brow=-3.6, m=(90, 57), iris='#4c7a4a', hair='#33241c'),
    'tho-ren':        dict(art='npc3-town-10', l=(86, 41.8), r=(98.2, 41.4), brow=-3.2, m=(94, 53.8), iris='#5a3418', male=True, hair='#22130e'),
    'lao-nong':       dict(art='npc3-town-9', l=(84.8, 43.4), r=(99, 43.4), brow=-4.4, m=(92, 55.6), wide=2.3, iris='#4a2c18', male=True, hair='#2a1a12'),
    'tan-hon':        dict(art='donghua-nu-9', l=(73, 39.2), r=(82.8, 38.8), brow=-2.8, m=(80, 50), iris='#4a6a8c', male=True, beard=True, hair='#a8a4a4'),
}
# People with one calm face: sprite, middle of the face, and how many sprite pixels fill the frame across.
MINOR = {
    'ma-tieu-quy': ('donghua-nu-7', (74, 42), 76), 'ton-thai': ('donghua-huyen-5', (90, 46), 96),
    'ly-nguyen-phong': ('donghua-huyen-11', (92, 59), 96), 'thanh-lam': ('donghua-huyen-8', (124, 47), 96),
    'tran-dao': ('donghua-huyen-1', (122, 60), 96), 'chuong-ton': ('donghua-huyen-7', (85, 48), 96),
    'moc-bang-mi': ('donghua-huyen-6', (81, 57), 96), 'that-thai': ('donghua-huyen-14', (107, 64), 96),
    'lao-nhan': ('donghua-huyen-15', (100, 50), 96),
}
# top colour, bottom colour, glow colour
SKY = {
    'vui': ('#f6c0a4', '#fbe3c0', '#fff2cf'), 'gian': ('#6e2230', '#c0563c', '#ff9a5c'), 'buon': ('#6f7c90', '#aeb0b4', '#d6dbe2'),
    'ngacnhien': ('#f0cf96', '#fbecc6', '#ffffff'), 'lanh': ('#8fb4ac', '#d5e3d8', '#eef6ee'), 'ngodao': ('#27304f', '#7a6a86', '#ffe08a'),
}


def rgb(code):
    return tuple(int(code[i:i + 2], 16) for i in (1, 3, 5))


def mix(a, b, t):
    return tuple(int(x + (y - x) * t) for x, y in zip(a, b))


def load(name, purple=False):
    for path in (ROOT / f'src/client/son-thon/{name}.png', ROOT / f'public/assets/{name}.png'):
        if path.exists():
            return defringe(Image.open(path).convert('RGBA'), purple)
    raise SystemExit(f'missing sprite {name}')


def defringe(im, keep_purple=False):
    """Drops the magenta the old background left on the outline: saturated purple within two pixels of the edge.
    People dressed in purple keep it, a rule on colour alone would eat their clothes."""
    a = np.asarray(im).astype(int).copy()
    solid = Image.fromarray(((a[..., 3] > 128) * 255).astype('uint8'))
    core = np.asarray(solid.filter(ImageFilter.MinFilter(5))) > 0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    purple = (np.minimum(r, b) > g * 1.35 + 10) & (abs(r - b) < 90)
    edge = purple & ~core
    if not keep_purple:
        a[edge, 3] = 0
    a[..., 3] = np.where(a[..., 3] > 128, 255, 0)
    a[~main_part(a[..., 3] > 0), 3] = 0
    return fill_holes(Image.fromarray(a.astype('uint8'), 'RGBA'))


def main_part(solid):
    """The largest connected shape: loose pixels of ribbons and sparks look like dirt at portrait size."""
    best, seen = np.zeros_like(solid), np.zeros_like(solid)
    h, w = solid.shape
    for sy, sx in zip(*np.nonzero(solid)):
        if seen[sy, sx]:
            continue
        part, stack = [], [(sy, sx)]
        seen[sy, sx] = True
        while stack:
            y, x = stack.pop()
            part.append((y, x))
            for ny in range(max(0, y - 1), min(h, y + 2)):
                for nx in range(max(0, x - 1), min(w, x + 2)):
                    if solid[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        if len(part) > best.sum():
            best = np.zeros_like(solid)
            best[tuple(np.array(part).T)] = True
    return best


def fill_holes(im):
    """Closes small see-through spots inside the figure (the hooded one has two in the eyes)."""
    a = np.asarray(im).copy()
    clear = a[..., 3] == 0
    seen = np.zeros_like(clear)
    h, w = clear.shape
    for sy, sx in zip(*np.nonzero(clear)):
        if seen[sy, sx]:
            continue
        part, stack = [], [(sy, sx)]
        seen[sy, sx] = True
        while stack:
            y, x = stack.pop()
            part.append((y, x))
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < h and 0 <= nx < w and clear[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        if len(part) <= 24:
            a[tuple(np.array(part).T)] = (*a[sy, max(0, sx - 1)][:3], 255)
    return Image.fromarray(a, 'RGBA')


def backdrop(mood, seed):
    top, bottom, glow = map(rgb, SKY[mood])
    rnd = random.Random(f'{seed}{mood}')
    im = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        d.line((0, y, W, y), fill=mix(top, bottom, (y // 4 * 4) / H))  # stepped bands, as in the reference
    light = Image.new('L', (W, H))
    ld = ImageDraw.Draw(light)
    if mood == 'ngodao':  # a halo with rays behind the head
        for i in range(24):
            t = i * math.pi / 12
            ld.line((80, 62, 80 + math.cos(t) * 130, 62 + math.sin(t) * 130), fill=70, width=3)
        for r, v in ((66, 110), (58, 0), (54, 170), (50, 40)):
            ld.ellipse((80 - r, 62 - r, 80 + r, 62 + r), fill=v)
    else:
        ld.ellipse((20, 5, 150, 135), fill=120)
        light = light.filter(ImageFilter.GaussianBlur(26))
    im.paste(Image.new('RGB', (W, H), glow), (0, 0), light)
    d = ImageDraw.Draw(im)
    for _ in range(26):
        x, y, s = rnd.randrange(W), rnd.randrange(H), rnd.choice((1, 1, 2))
        if mood == 'vui':
            d.ellipse((x, y, x + 2 * s, y + s + 1), fill=mix(top, (255, 120, 150), .55))
        elif mood == 'gian':
            d.rectangle((x, y, x + s - 1, y + s), fill=(255, 176, 90))
        elif mood == 'buon':
            d.line((x, y, x - 2, y + 9), fill=mix(bottom, (255, 255, 255), .25))
        elif mood == 'ngodao':
            d.point((x, y), fill=(255, 236, 170))
        elif mood == 'lanh':
            d.point((x, y), fill=(255, 255, 255))
    return im


def curve(d, points, fill, width):
    """A round-capped stroke through the quadratic curve of three points."""
    (x0, y0), (x1, y1), (x2, y2) = points
    for i in range(33):
        t = i / 32
        x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2
        y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * y1 + t * t * y2
        w = width * (.55 + .45 * math.sin(math.pi * min(1, t * 1.1 + .05))) / 2
        d.ellipse((x - w, y - w, x + w, y + w), fill=fill)


def skin_at(im, x, y, r=1.2):
    """Median colour around a point of the sprite."""
    box = np.asarray(im.crop((round(x - r), round(y - r), round(x + r) + 1, round(y + r) + 1)).convert('RGB')).reshape(-1, 3)
    return tuple(int(v) for v in np.median(box, axis=0))


class Face:
    def __init__(self, sprite, spec, origin, big):
        self.s, self.spec, self.im, self.mask = sprite, spec, big.convert('RGB'), big.getchannel('A')
        at = lambda p: ((p[0] + .5 - origin[0]) * K, (p[1] + .5 - origin[1]) * K)
        self.l, self.r, self.m = at(spec['l']), at(spec['r']), at(spec['m'])
        self.u = self.r[0] - self.l[0]
        self.male = spec.get('male', False)
        self.brow = spec['brow'] * K
        lx, ly = spec['l']; rx, ry = spec['r']; mx, my = spec['m']
        self.cheek = skin_at(sprite, rx - 1.5, ry + (my - ry) * .5)
        self.fore = skin_at(sprite, (lx + rx) / 2 + 1, min(ly, ry) + spec['brow'] - 2.2) if not spec.get('hood') else (20, 10, 30)
        self.dark = mix(self.cheek, (60, 16, 20), .62)
        self.ink = mix(rgb(spec.get('hair', '#201018')), (24, 10, 14), .45)

    def patch(self, box, top, bottom, blur):
        """Paints skin over a feature, feathered so that the light on the face stays."""
        x0, y0, x1, y1 = (int(v) for v in box)
        grad = Image.new('RGB', (1, y1 - y0))
        for y in range(y1 - y0):
            grad.putpixel((0, y), mix(top, bottom, y / (y1 - y0)))
        mask = Image.new('L', self.im.size)
        ImageDraw.Draw(mask).ellipse((x0, y0, x1, y1), fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(blur))
        layer = self.im.copy()
        layer.paste(grad.resize((x1 - x0 + 60, y1 - y0)), (x0 - 30, y0))
        self.im.paste(layer, (0, 0), ImageChops.multiply(mask, self.mask))

    def paint(self, mood):
        u = self.u
        for side, (x, y) in ((-1, self.l), (1, self.r)):
            rx = u * (.27 if side < 0 else .3)
            self.patch((x - rx, y + self.brow - u * .1, x + rx, y + u * .2), self.fore, self.cheek, 9)
        if not self.spec.get('beard'):
            (mx, my), wide = self.m, self.spec.get('wide', 1)
            self.patch((mx - u * .3 * wide, my - u * .13 * wide, mx + u * .3 * wide, my + u * .15 * wide), self.cheek, self.cheek, 9)
        d = ImageDraw.Draw(self.im, 'RGBA')
        for side, (x, y) in ((-1, self.l), (1, self.r)):
            self.eye(d, mood, side, x, y)
        if not self.spec.get('beard'):
            self.mouth(d, mood)
        if mood == 'vui' or (mood == 'ngacnhien' and not self.male):
            blush = Image.new('L', self.im.size)
            bd = ImageDraw.Draw(blush)
            for x, y in (self.l, self.r):
                bd.ellipse((x - u * .2, y + u * .22, x + u * .2, y + u * .42), fill=70 if self.male else 120)
            blush = ImageChops.multiply(blush.filter(ImageFilter.GaussianBlur(10)), self.mask)
            self.im.paste(Image.new('RGB', self.im.size, (240, 104, 96)), (0, 0), blush)
        if mood == 'buon':
            for side, (x, y) in ((-1, self.l), (1, self.r)):
                tx = x + side * u * .1
                d.line((tx, y + u * .1, tx + side * 3, y + u * .42), fill=(222, 240, 255, 190), width=7)
                d.ellipse((tx - 7, y + u * .38, tx + 9, y + u * .52), fill=(236, 248, 255, 235))
        if mood == 'gian':  # the crease between the brows
            cx = (self.l[0] + self.r[0]) / 2 - u * .04
            for s in (-1, 1):
                d.line((cx + s * u * .06, self.l[1] + self.brow - u * .02, cx + s * u * .045, self.l[1] + self.brow + u * .16), fill=(*self.dark, 170), width=6)
        if mood == 'ngodao':  # the mark of insight on the forehead
            cx, cy = (self.l[0] + self.r[0]) / 2 - u * .02, min(self.l[1], self.r[1]) + self.brow - u * .22
            for r, a in ((26, 60), (18, 90)):
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 226, 130, a))
            d.polygon([(cx, cy - 17), (cx + 8, cy), (cx, cy + 17), (cx - 8, cy)], fill=(255, 250, 214, 255), outline=(224, 150, 40, 255))

    def eye(self, d, mood, side, x, y):
        u, far = self.u, .88 if side < 0 else 1
        w = u * (.21 if self.male else .24) * far
        h = u * {'vui': .1, 'gian': .1, 'buon': .11, 'ngacnhien': .2, 'lanh': .09, 'ngodao': 0}[mood] * (.82 if self.male else 1.15)
        ink = self.ink
        # brow: inner end (towards the nose) and outer end move apart or together
        inner, outer, arch, up = {'vui': (0, .02, -.1, -.03), 'gian': (.1, -.09, 0, .03), 'buon': (-.1, .07, -.01, -.02),
                                  'ngacnhien': (-.02, .0, -.12, -.13), 'lanh': (.02, -.02, -.03, .01), 'ngodao': (-.01, .03, -.06, -.02)}[mood]
        by = y + self.brow + up * u
        bw = w * 1.18
        curve(d, [(x - side * bw, by + inner * u), (x, by + (arch + (inner + outer) / 2) * u), (x + side * bw * 1.05, by + outer * u)],
              (*mix(ink, self.cheek, .12 if self.male else .3), 255), 15 if self.male else 9)
        if mood == 'ngodao' or (mood == 'vui' and not self.male):  # closed: a lash line that bows down in calm, up in joy
            bow = .11 if mood == 'ngodao' else -.12
            base = y + (0 if mood == 'ngodao' else u * .06)
            curve(d, [(x - w, base), (x, base + bow * u * 1.6), (x + w, base)], (*ink, 255), 10)
            if not self.male:
                d.line((x + side * w, base, x + side * (w + 9), base - 6), fill=(*ink, 255), width=5)
            return
        tilt = {'gian': .07, 'buon': -.05, 'lanh': .025}.get(mood, 0) * u * side  # the outer corner rises when it is positive
        top = lambda t: y - tilt * t - h * (1 - t * t) - h * .1
        low = lambda t: y - tilt * t + h * .8 * (1 - t * t)
        ts = [i / 12 - 1 for i in range(25)]
        shape = [(x + t * w, top(t)) for t in ts] + [(x + t * w, low(t)) for t in reversed(ts)]
        white = Image.new('L', self.im.size)
        ImageDraw.Draw(white).polygon(shape, fill=255)
        ball = Image.new('RGB', self.im.size, (250, 244, 240))
        bd = ImageDraw.Draw(ball)
        r = min(w * .56, u * .125) * (.8 if mood == 'ngacnhien' else 1)
        cx = x - u * .015
        iris = rgb(self.spec['iris'])
        bd.ellipse((cx - r, y - r * 1.15, cx + r, y + r * 1.15), fill=(*mix(iris, (20, 8, 12), .35), 255))
        bd.ellipse((cx - r * .8, y - r * .5, cx + r * .8, y + r * 1.05), fill=(*iris, 255))
        bd.ellipse((cx - r * .4, y - r * .5, cx + r * .4, y + r * .5), fill=(20, 10, 14, 255))
        bd.ellipse((cx - r * .7, y - r * .85, cx - r * .05, y - r * .2), fill=(255, 255, 255, 255))
        self.im.paste(ball, (0, 0), ImageChops.multiply(white, self.mask))
        lid = 9 if self.male else 11
        curve(d, [(x - w, top(-1)), (x, top(0) - h * .8), (x + w, top(1))], (*ink, 255), lid)
        curve(d, [(x - w * .7, low(-.7)), (x, low(0) + h * .3), (x + w * .8, low(.8))], (*mix(self.dark, self.cheek, .35), 255), 4)
        if not self.male:
            d.line((x + side * w, top(side), x + side * (w + 10), top(side) - 8), fill=(*ink, 255), width=6)

    def mouth(self, d, mood):
        (x, y), u = self.m, self.u
        w = u * (.17 if self.male else .15)
        lip = mix(self.dark, (170, 40, 44), .2 if self.male else .55)
        if mood == 'ngacnhien':
            d.ellipse((x - w * .55, y - w * .5, x + w * .55, y + w * .85), fill=(*mix(lip, (50, 6, 12), .55), 255), outline=(*lip, 255), width=4)
            d.ellipse((x - w * .32, y + w * .25, x + w * .32, y + w * .75), fill=(216, 104, 100, 255))
            return
        bow = {'vui': .1, 'gian': -.09, 'buon': -.07, 'lanh': 0, 'ngodao': .035}[mood] * u
        wide = w * {'vui': 1.25, 'gian': 1.05, 'ngodao': .95}.get(mood, .9)
        curve(d, [(x - wide, y - bow), (x, y + bow), (x + wide, y - bow)], (*lip, 255), 7)
        if not self.male:
            curve(d, [(x - w * .45, y + bow * .5 + 8), (x, y + bow * .5 + 12), (x + w * .45, y + bow * .5 + 8)], (*mix(lip, self.cheek, .5), 255), 5)

    def glow_eyes(self, mood):
        """A hood shows two lights only: their shape and colour carry the mood."""
        u = self.u
        for x, y in (self.l, self.r):
            self.patch((x - u * .42, y - u * .42, x + u * .42, y + u * .42), (14, 6, 22), (8, 4, 14), 12)
        colour = {'vui': (255, 196, 120), 'gian': (255, 80, 70), 'buon': (120, 160, 255), 'ngacnhien': (246, 226, 255), 'lanh': (200, 128, 255), 'ngodao': (255, 226, 130)}[mood]
        shape = Image.new('L', self.im.size)
        d = ImageDraw.Draw(shape)
        for side, (x, y) in ((-1, self.l), (1, self.r)):
            w = u * .2
            if mood in ('vui', 'ngodao'):
                bow = -.16 if mood == 'vui' else .16
                curve(d, [(x - w, y), (x, y + bow * 2 * u), (x + w, y)], 255, 13)
            elif mood == 'ngacnhien':
                d.ellipse((x - w * .9, y - w * .9, x + w * .9, y + w * .9), fill=255)
            else:
                t = {'gian': .15, 'buon': -.13, 'lanh': .03}[mood] * u * side
                d.polygon([(x - w, y + t), (x + w, y - t), (x + w * .5, y + u * .13), (x - w * .5, y + u * .13)], fill=255)
        halo = shape.filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, v * 2))
        self.im.paste(Image.new('RGB', self.im.size, mix(colour, (60, 10, 90), .4)), (0, 0), halo)
        self.im.paste(Image.new('RGB', self.im.size, colour), (0, 0), shape)


def frame_origin(spec):
    """The crop keeps the face a little above the middle, whatever the sprite's own canvas is."""
    cx = (spec['l'][0] + spec['r'][0]) / 2 + 2
    cy = (spec['l'][1] + spec['r'][1]) / 2
    return round(cx - CROP_W / 2), round(cy - CROP_H * .43)


def bust(sprite, origin, wide=CROP_W):
    x, y = origin
    part = Image.new('RGBA', (wide, round(wide * H / W)))
    part.paste(sprite, (-x, -y))
    colour = bleed(part)  # colours run under the edge, so the smooth enlargement has no dark rim
    big = colour.resize((CROP_W * K, CROP_H * K), Image.LANCZOS)
    alpha = part.getchannel('A').resize(big.size, Image.BICUBIC).point(lambda v: 255 if v > 118 else 0)
    big.putalpha(alpha)
    return big


def bleed(im):
    out = im.convert('RGB')
    solid = im.getchannel('A')
    for _ in range(4):
        grown = out.filter(ImageFilter.MedianFilter(3))
        ring = ImageChops.subtract(solid.filter(ImageFilter.MaxFilter(3)), solid)
        out.paste(grown, (0, 0), ring)
        solid = ImageChops.add(solid, ring)
    return out


def finish(big, mood, slug):
    small = big.resize((W, H), Image.BOX).convert('RGBA')
    rgbs = small.convert('RGB').filter(ImageFilter.UnsharpMask(1.4, 90, 2))
    alpha = small.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    ink = ImageChops.subtract(alpha.filter(ImageFilter.MaxFilter(3)), alpha)
    im = backdrop(mood, slug)
    im.paste((44, 24, 30), (0, 0), ink)  # the one-pixel outline of the house style
    im.paste(rgbs, (0, 0), alpha)
    return im


def save(im, slug, mood):
    im.save(OUT / f'{slug}-{mood}.webp', quality=82, method=6)


def from_sheet():
    """The user's six panels. The sixth is shy, not enlightened: it gets closed calm light and the halo colours."""
    sheet = Image.open(ROOT / 'design/chan-dung-mau/uyen-nhi.webp').convert('RGB')
    cells = {'lanh': (0, 0), 'vui': (1, 0), 'ngacnhien': (2, 0), 'buon': (0, 1), 'gian': (1, 1), 'ngodao': (2, 1)}
    for mood, (cx, cy) in cells.items():
        x, y = (32, 555, 1077)[cx], (34, 814)[cy]
        cell = sheet.crop((x + 8, y + 10, x + 8 + 480, y + 10 + 570)).resize((W, H), Image.BOX)
        if mood == 'ngodao':
            warm = Image.new('RGB', cell.size, (255, 226, 140))
            light = Image.new('L', cell.size)
            ImageDraw.Draw(light).ellipse((20, -20, 150, 110), fill=90)
            cell = Image.composite(ImageChops.screen(cell, Image.new('RGB', cell.size, (46, 34, 6))), cell, light.filter(ImageFilter.GaussianBlur(24)))
            d = ImageDraw.Draw(cell)
            d.polygon([(97, 59), (100, 66), (97, 73), (94, 66)], fill=(255, 250, 214), outline=(224, 150, 40))
        save(cell, 'uyen-nhi', mood)


def main_part(solid):
    """The largest connected shape: loose pixels of ribbons and sparks look like dirt at portrait size."""
    best, seen = np.zeros_like(solid), np.zeros_like(solid)
    h, w = solid.shape
    for sy, sx in zip(*np.nonzero(solid)):
        if seen[sy, sx]:
            continue
        part, stack = [], [(sy, sx)]
        seen[sy, sx] = True
        while stack:
            y, x = stack.pop()
            part.append((y, x))
            for ny in range(max(0, y - 1), min(h, y + 2)):
                for nx in range(max(0, x - 1), min(w, x + 2)):
                    if solid[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        if len(part) > best.sum():
            best = np.zeros_like(solid)
            best[tuple(np.array(part).T)] = True
    return best


def fill_holes(im):
    """Closes small see-through spots inside the figure (the hooded one has two in the eyes)."""
    a = np.asarray(im).copy()
    clear = a[..., 3] == 0
    seen = np.zeros_like(clear)
    h, w = clear.shape
    for sy, sx in zip(*np.nonzero(clear)):
        if seen[sy, sx]:
            continue
        part, stack = [], [(sy, sx)]
        seen[sy, sx] = True
        while stack:
            y, x = stack.pop()
            part.append((y, x))
            for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= ny < h and 0 <= nx < w and clear[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        if len(part) <= 24:
            a[tuple(np.array(part).T)] = (*a[sy, max(0, sx - 1)][:3], 255)
    return Image.fromarray(a, 'RGBA')


def backdrop(mood, seed):
    top, bottom, glow = map(rgb, SKY[mood])
    rnd = random.Random(f'{seed}{mood}')
    im = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        d.line((0, y, W, y), fill=mix(top, bottom, (y // 4 * 4) / H))  # stepped bands, as in the reference
    light = Image.new('L', (W, H))
    ld = ImageDraw.Draw(light)
    if mood == 'ngodao':  # a halo with rays behind the head
        for i in range(24):
            t = i * math.pi / 12
            ld.line((80, 62, 80 + math.cos(t) * 130, 62 + math.sin(t) * 130), fill=70, width=3)
        for r, v in ((66, 110), (58, 0), (54, 170), (50, 40)):
            ld.ellipse((80 - r, 62 - r, 80 + r, 62 + r), fill=v)
    else:
        ld.ellipse((20, 5, 150, 135), fill=120)
        light = light.filter(ImageFilter.GaussianBlur(26))
    im.paste(Image.new('RGB', (W, H), glow), (0, 0), light)
    d = ImageDraw.Draw(im)
    for _ in range(26):
        x, y, s = rnd.randrange(W), rnd.randrange(H), rnd.choice((1, 1, 2))
        if mood == 'vui':
            d.ellipse((x, y, x + 2 * s, y + s + 1), fill=mix(top, (255, 120, 150), .55))
        elif mood == 'gian':
            d.rectangle((x, y, x + s - 1, y + s), fill=(255, 176, 90))
        elif mood == 'buon':
            d.line((x, y, x - 2, y + 9), fill=mix(bottom, (255, 255, 255), .25))
        elif mood == 'ngodao':
            d.point((x, y), fill=(255, 236, 170))
        elif mood == 'lanh':
            d.point((x, y), fill=(255, 255, 255))
    return im


def curve(d, points, fill, width):
    """A round-capped stroke through the quadratic curve of three points."""
    (x0, y0), (x1, y1), (x2, y2) = points
    for i in range(33):
        t = i / 32
        x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2
        y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * y1 + t * t * y2
        w = width * (.55 + .45 * math.sin(math.pi * min(1, t * 1.1 + .05))) / 2
        d.ellipse((x - w, y - w, x + w, y + w), fill=fill)


def skin_at(im, x, y, r=1.2):
    """Median colour around a point of the sprite."""
    box = np.asarray(im.crop((round(x - r), round(y - r), round(x + r) + 1, round(y + r) + 1)).convert('RGB')).reshape(-1, 3)
    return tuple(int(v) for v in np.median(box, axis=0))


class Face:
    def __init__(self, sprite, spec, origin, big):
        self.s, self.spec, self.im, self.mask = sprite, spec, big.convert('RGB'), big.getchannel('A')
        at = lambda p: ((p[0] + .5 - origin[0]) * K, (p[1] + .5 - origin[1]) * K)
        self.l, self.r, self.m = at(spec['l']), at(spec['r']), at(spec['m'])
        self.u = self.r[0] - self.l[0]
        self.male = spec.get('male', False)
        self.brow = spec['brow'] * K
        lx, ly = spec['l']; rx, ry = spec['r']; mx, my = spec['m']
        self.cheek = skin_at(sprite, rx - 1.5, ry + (my - ry) * .5)
        self.fore = skin_at(sprite, (lx + rx) / 2 + 1, min(ly, ry) + spec['brow'] - 2.2) if not spec.get('hood') else (20, 10, 30)
        self.dark = mix(self.cheek, (60, 16, 20), .62)
        self.ink = mix(rgb(spec.get('hair', '#201018')), (24, 10, 14), .45)

    def patch(self, box, top, bottom, blur):
        """Paints skin over a feature, feathered so that the light on the face stays."""
        x0, y0, x1, y1 = (int(v) for v in box)
        grad = Image.new('RGB', (1, y1 - y0))
        for y in range(y1 - y0):
            grad.putpixel((0, y), mix(top, bottom, y / (y1 - y0)))
        mask = Image.new('L', self.im.size)
        ImageDraw.Draw(mask).ellipse((x0, y0, x1, y1), fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(blur))
        layer = self.im.copy()
        layer.paste(grad.resize((x1 - x0 + 60, y1 - y0)), (x0 - 30, y0))
        self.im.paste(layer, (0, 0), ImageChops.multiply(mask, self.mask))

    def paint(self, mood):
        u = self.u
        for side, (x, y) in ((-1, self.l), (1, self.r)):
            rx = u * (.27 if side < 0 else .3)
            self.patch((x - rx, y + self.brow - u * .1, x + rx, y + u * .2), self.fore, self.cheek, 9)
        if not self.spec.get('beard'):
            (mx, my), wide = self.m, self.spec.get('wide', 1)
            self.patch((mx - u * .3 * wide, my - u * .13 * wide, mx + u * .3 * wide, my + u * .15 * wide), self.cheek, self.cheek, 9)
        d = ImageDraw.Draw(self.im, 'RGBA')
        for side, (x, y) in ((-1, self.l), (1, self.r)):
            self.eye(d, mood, side, x, y)
        if not self.spec.get('beard'):
            self.mouth(d, mood)
        if mood == 'vui' or (mood == 'ngacnhien' and not self.male):
            blush = Image.new('L', self.im.size)
            bd = ImageDraw.Draw(blush)
            for x, y in (self.l, self.r):
                bd.ellipse((x - u * .2, y + u * .22, x + u * .2, y + u * .42), fill=70 if self.male else 120)
            blush = ImageChops.multiply(blush.filter(ImageFilter.GaussianBlur(10)), self.mask)
            self.im.paste(Image.new('RGB', self.im.size, (240, 104, 96)), (0, 0), blush)
        if mood == 'buon':
            for side, (x, y) in ((-1, self.l), (1, self.r)):
                tx = x + side * u * .1
                d.line((tx, y + u * .1, tx + side * 3, y + u * .42), fill=(222, 240, 255, 190), width=7)
                d.ellipse((tx - 7, y + u * .38, tx + 9, y + u * .52), fill=(236, 248, 255, 235))
        if mood == 'gian':  # the crease between the brows
            cx = (self.l[0] + self.r[0]) / 2 - u * .04
            for s in (-1, 1):
                d.line((cx + s * u * .06, self.l[1] + self.brow - u * .02, cx + s * u * .045, self.l[1] + self.brow + u * .16), fill=(*self.dark, 170), width=6)
        if mood == 'ngodao':  # the mark of insight on the forehead
            cx, cy = (self.l[0] + self.r[0]) / 2 - u * .02, min(self.l[1], self.r[1]) + self.brow - u * .22
            for r, a in ((26, 60), (18, 90)):
                d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 226, 130, a))
            d.polygon([(cx, cy - 17), (cx + 8, cy), (cx, cy + 17), (cx - 8, cy)], fill=(255, 250, 214, 255), outline=(224, 150, 40, 255))

    def eye(self, d, mood, side, x, y):
        u, far = self.u, .88 if side < 0 else 1
        w = u * (.21 if self.male else .24) * far
        h = u * {'vui': .1, 'gian': .1, 'buon': .11, 'ngacnhien': .2, 'lanh': .09, 'ngodao': 0}[mood] * (.82 if self.male else 1.15)
        ink = self.ink
        # brow: inner end (towards the nose) and outer end move apart or together
        inner, outer, arch, up = {'vui': (0, .02, -.1, -.03), 'gian': (.1, -.09, 0, .03), 'buon': (-.1, .07, -.01, -.02),
                                  'ngacnhien': (-.02, .0, -.12, -.13), 'lanh': (.02, -.02, -.03, .01), 'ngodao': (-.01, .03, -.06, -.02)}[mood]
        by = y + self.brow + up * u
        bw = w * 1.18
        curve(d, [(x - side * bw, by + inner * u), (x, by + (arch + (inner + outer) / 2) * u), (x + side * bw * 1.05, by + outer * u)],
              (*mix(ink, self.cheek, .12 if self.male else .3), 255), 15 if self.male else 9)
        if mood == 'ngodao' or (mood == 'vui' and not self.male):  # closed: a lash line that bows down in calm, up in joy
            bow = .11 if mood == 'ngodao' else -.12
            base = y + (0 if mood == 'ngodao' else u * .06)
            curve(d, [(x - w, base), (x, base + bow * u * 1.6), (x + w, base)], (*ink, 255), 10)
            if not self.male:
                d.line((x + side * w, base, x + side * (w + 9), base - 6), fill=(*ink, 255), width=5)
            return
        tilt = {'gian': .07, 'buon': -.05, 'lanh': .025}.get(mood, 0) * u * side  # the outer corner rises when it is positive
        top = lambda t: y - tilt * t - h * (1 - t * t) - h * .1
        low = lambda t: y - tilt * t + h * .8 * (1 - t * t)
        ts = [i / 12 - 1 for i in range(25)]
        shape = [(x + t * w, top(t)) for t in ts] + [(x + t * w, low(t)) for t in reversed(ts)]
        white = Image.new('L', self.im.size)
        ImageDraw.Draw(white).polygon(shape, fill=255)
        ball = Image.new('RGB', self.im.size, (250, 244, 240))
        bd = ImageDraw.Draw(ball)
        r = min(w * .56, u * .125) * (.8 if mood == 'ngacnhien' else 1)
        cx = x - u * .015
        iris = rgb(self.spec['iris'])
        bd.ellipse((cx - r, y - r * 1.15, cx + r, y + r * 1.15), fill=(*mix(iris, (20, 8, 12), .35), 255))
        bd.ellipse((cx - r * .8, y - r * .5, cx + r * .8, y + r * 1.05), fill=(*iris, 255))
        bd.ellipse((cx - r * .4, y - r * .5, cx + r * .4, y + r * .5), fill=(20, 10, 14, 255))
        bd.ellipse((cx - r * .7, y - r * .85, cx - r * .05, y - r * .2), fill=(255, 255, 255, 255))
        self.im.paste(ball, (0, 0), ImageChops.multiply(white, self.mask))
        lid = 9 if self.male else 11
        curve(d, [(x - w, top(-1)), (x, top(0) - h * .8), (x + w, top(1))], (*ink, 255), lid)
        curve(d, [(x - w * .7, low(-.7)), (x, low(0) + h * .3), (x + w * .8, low(.8))], (*mix(self.dark, self.cheek, .35), 255), 4)
        if not self.male:
            d.line((x + side * w, top(side), x + side * (w + 10), top(side) - 8), fill=(*ink, 255), width=6)

    def mouth(self, d, mood):
        (x, y), u = self.m, self.u
        w = u * (.17 if self.male else .15)
        lip = mix(self.dark, (170, 40, 44), .2 if self.male else .55)
        if mood == 'ngacnhien':
            d.ellipse((x - w * .55, y - w * .5, x + w * .55, y + w * .85), fill=(*mix(lip, (50, 6, 12), .55), 255), outline=(*lip, 255), width=4)
            d.ellipse((x - w * .32, y + w * .25, x + w * .32, y + w * .75), fill=(216, 104, 100, 255))
            return
        bow = {'vui': .1, 'gian': -.09, 'buon': -.07, 'lanh': 0, 'ngodao': .035}[mood] * u
        wide = w * {'vui': 1.25, 'gian': 1.05, 'ngodao': .95}.get(mood, .9)
        curve(d, [(x - wide, y - bow), (x, y + bow), (x + wide, y - bow)], (*lip, 255), 7)
        if not self.male:
            curve(d, [(x - w * .45, y + bow * .5 + 8), (x, y + bow * .5 + 12), (x + w * .45, y + bow * .5 + 8)], (*mix(lip, self.cheek, .5), 255), 5)

    def glow_eyes(self, mood):
        """A hood shows two lights only: their shape and colour carry the mood."""
        u = self.u
        for x, y in (self.l, self.r):
            self.patch((x - u * .42, y - u * .42, x + u * .42, y + u * .42), (14, 6, 22), (8, 4, 14), 12)
        colour = {'vui': (255, 196, 120), 'gian': (255, 80, 70), 'buon': (120, 160, 255), 'ngacnhien': (246, 226, 255), 'lanh': (200, 128, 255), 'ngodao': (255, 226, 130)}[mood]
        shape = Image.new('L', self.im.size)
        d = ImageDraw.Draw(shape)
        for side, (x, y) in ((-1, self.l), (1, self.r)):
            w = u * .2
            if mood in ('vui', 'ngodao'):
                bow = -.16 if mood == 'vui' else .16
                curve(d, [(x - w, y), (x, y + bow * 2 * u), (x + w, y)], 255, 13)
            elif mood == 'ngacnhien':
                d.ellipse((x - w * .9, y - w * .9, x + w * .9, y + w * .9), fill=255)
            else:
                t = {'gian': .15, 'buon': -.13, 'lanh': .03}[mood] * u * side
                d.polygon([(x - w, y + t), (x + w, y - t), (x + w * .5, y + u * .13), (x - w * .5, y + u * .13)], fill=255)
        halo = shape.filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, v * 2))
        self.im.paste(Image.new('RGB', self.im.size, mix(colour, (60, 10, 90), .4)), (0, 0), halo)
        self.im.paste(Image.new('RGB', self.im.size, colour), (0, 0), shape)


def frame_origin(spec):
    """The crop keeps the face a little above the middle, whatever the sprite's own canvas is."""
    cx = (spec['l'][0] + spec['r'][0]) / 2 + 2
    cy = (spec['l'][1] + spec['r'][1]) / 2
    return round(cx - CROP_W / 2), round(cy - CROP_H * .43)


def bust(sprite, origin, wide=CROP_W):
    x, y = origin
    part = Image.new('RGBA', (wide, round(wide * H / W)))
    part.paste(sprite, (-x, -y))
    colour = bleed(part)  # colours run under the edge, so the smooth enlargement has no dark rim
    big = colour.resize((CROP_W * K, CROP_H * K), Image.LANCZOS)
    alpha = part.getchannel('A').resize(big.size, Image.BICUBIC).point(lambda v: 255 if v > 118 else 0)
    big.putalpha(alpha)
    return big


def bleed(im):
    out = im.convert('RGB')
    solid = im.getchannel('A')
    for _ in range(4):
        grown = out.filter(ImageFilter.MedianFilter(3))
        ring = ImageChops.subtract(solid.filter(ImageFilter.MaxFilter(3)), solid)
        out.paste(grown, (0, 0), ring)
        solid = ImageChops.add(solid, ring)
    return out


def finish(big, mood, slug):
    small = big.resize((W, H), Image.BOX).convert('RGBA')
    rgbs = small.convert('RGB').filter(ImageFilter.UnsharpMask(1.4, 90, 2))
    alpha = small.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    ink = ImageChops.subtract(alpha.filter(ImageFilter.MaxFilter(3)), alpha)
    im = backdrop(mood, slug)
    im.paste((44, 24, 30), (0, 0), ink)  # the one-pixel outline of the house style
    im.paste(rgbs, (0, 0), alpha)
    return im


def save(im, slug, mood):
    im.save(OUT / f'{slug}-{mood}.webp', quality=82, method=6)


def from_sheet():
    """The user's six panels. The sixth is shy, not enlightened: it gets closed calm light and the halo colours."""
    sheet = Image.open(ROOT / 'design/chan-dung-mau/uyen-nhi.webp').convert('RGB')
    cells = {'lanh': (0, 0), 'vui': (1, 0), 'ngacnhien': (2, 0), 'buon': (0, 1), 'gian': (1, 1), 'ngodao': (2, 1)}
    for mood, (cx, cy) in cells.items():
        x, y = (32, 555, 1077)[cx], (34, 814)[cy]
        cell = sheet.crop((x + 8, y + 10, x + 8 + 480, y + 10 + 570)).resize((W, H), Image.BOX)
        if mood == 'ngodao':
            warm = Image.new('RGB', cell.size, (255, 226, 140))
            light = Image.new('L', cell.size)
            ImageDraw.Draw(light).ellipse((20, -20, 150, 110), fill=90)
            cell = Image.composite(ImageChops.screen(cell, Image.new('RGB', cell.size, (46, 34, 6))), cell, light.filter(ImageFilter.GaussianBlur(24)))
            d = ImageDraw.Draw(cell)
            d.polygon([(97, 59), (100, 66), (97, 73), (94, 66)], fill=(255, 250, 214), outline=(224, 150, 40))
        save(cell, 'uyen-nhi', mood)


def head_origin(sprite):
    x0, y0, x1, y1 = sprite.getbbox()
    top = sprite.crop((x0, y0, x1, y0 + 46)).getchannel('A')
    cols = np.asarray(top).sum(axis=0)
    centre = x0 + int((cols * np.arange(len(cols))).sum() / max(1, cols.sum()))
    return centre - CROP_W // 2, y0 - 4


def main():
    OUT.mkdir(exist_ok=True)
    from_sheet()
    for slug, spec in CAST.items():
        sprite, origin = load(spec['art'], spec.get('purple', False)), frame_origin(spec)
        for mood in MOODS:
            big = bust(sprite, origin)
            face = Face(sprite, spec, origin, big)
            face.glow_eyes(mood) if spec.get('hood') else face.paint(mood)
            face.im.putalpha(face.mask)
            save(finish(face.im, mood, slug), slug, mood)
    for slug, (art, (cx, cy), wide) in MINOR.items():
        origin = round(cx - wide / 2), round(cy - wide * H / W * .43)
        save(finish(bust(load(art), origin, wide), 'lanh', slug), slug, 'lanh')


if __name__ == '__main__':
    main()
