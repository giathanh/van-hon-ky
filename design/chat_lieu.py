"""Ground materials cut from the user's terrain sheet (design/mau-dia-hinh.webp, issue #52) and the brushes that join them.

`cloth(name, w, h)` grows a small clean patch into a whole map by image quilting: square pieces of the patch are laid
in overlapping rows and cut along the path where both agree, so no grid and no straight seam is left."""
import math
import pathlib
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = pathlib.Path(__file__).resolve().parent
SHEET = Image.open(HERE / 'mau-dia-hinh.webp').convert('RGB')
PATCH = {
    'grass': (915, 590, 1120, 735), 'leaves': (332, 792, 520, 1000), 'dirt': (1560, 1185, 1745, 1290), 'snow': (215, 190, 340, 300),
    'stone': (372, 520, 612, 612), 'water': (1400, 262, 1660, 412), 'rock': (880, 1180, 1060, 1252),
}
PIECE, LAP = 56, 18


def grade(im, dark, mid, light, keep=0.0):
    """Repaints a material by brightness (dark, middle, light), so a new region keeps the drawn detail. `keep` holds back old colour."""
    a = np.asarray(im.convert('RGB'), float)
    lum = a @ (.3, .59, .11)
    lo, hi = np.percentile(lum, (2, 98))
    t = np.clip((lum - lo) / max(1, hi - lo), 0, 1)[..., None]
    d, m, l = (np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) for c in (dark, mid, light))
    out = np.where(t < .5, d + (m - d) * t * 2, m + (l - m) * (t * 2 - 1))
    return Image.fromarray((out * (1 - keep) + a * keep).clip(0, 255).astype('uint8'))


def cut(cost):
    """Cheapest top-to-bottom path through a cost picture; True to the right of it."""
    best = cost.copy()
    for y in range(1, len(best)):
        up = np.pad(best[y - 1], 1, constant_values=1e18)
        best[y] += np.minimum(np.minimum(up[:-2], up[1:-1]), up[2:])
    mask = np.zeros(cost.shape, bool)
    x = int(best[-1].argmin())
    for y in range(len(best) - 1, -1, -1):
        mask[y, x:] = True
        if y:
            lo = max(0, x - 1)
            x = lo + int(best[y - 1, lo:x + 2].argmin())
    return mask


_cache = {}


def cloth(name, w=1600, h=1100, seed=1, tries=70):
    if (name, w, h) in _cache:
        return _cache[name, w, h].copy()
    src = np.asarray(SHEET.crop(PATCH[name]), float)
    rng = random.Random(f'{name}{seed}')
    out = np.zeros((h + PIECE, w + PIECE, 3))
    step = PIECE - LAP
    for y in range(0, h, step):
        for x in range(0, w, step):
            best = None
            for _ in range(tries if x or y else 1):
                sy, sx = rng.randrange(src.shape[0] - PIECE + 1), rng.randrange(src.shape[1] - PIECE + 1)
                p = src[sy:sy + PIECE, sx:sx + PIECE]
                if name not in ('dirt', 'stone', 'rock') and rng.random() < .5:  # lit or slanted detail must keep its direction
                    p = p[:, ::-1]
                e = 0
                if x:
                    e += ((out[y:y + PIECE, x:x + LAP] - p[:, :LAP]) ** 2).mean()
                if y:
                    e += ((out[y:y + LAP, x:x + PIECE] - p[:LAP]) ** 2).mean()
                if best is None or e < best[0]:
                    best = e, p
            p = best[1]
            keep = np.ones((PIECE, PIECE), bool)  # True: take the new piece
            if x:
                keep[:, :LAP] &= cut(((out[y:y + PIECE, x:x + LAP] - p[:, :LAP]) ** 2).sum(2))
            if y:
                keep[:LAP] &= cut(((out[y:y + LAP, x:x + PIECE] - p[:LAP]) ** 2).sum(2).T).T
            out[y:y + PIECE, x:x + PIECE][keep] = p[keep]
    _cache[name, w, h] = Image.fromarray(out[:h, :w].astype('uint8'))
    return _cache[name, w, h].copy()


class Canvas:
    """A map being painted. Every edge is cut along noise, so two grounds blend like trodden grass instead of meeting in a line."""

    def __init__(self, base, seed):
        self.im = base.convert('RGB')
        self.w, self.h = base.size
        self.rnd = random.Random(seed).random
        g = np.random.default_rng(abs(hash(seed)) % 1000 if isinstance(seed, int) else sum(map(ord, seed)))
        noise = lambda cell: np.asarray(Image.fromarray(g.integers(0, 256, (self.h // cell + 2, self.w // cell + 2), 'uint8')).resize((self.w, self.h), Image.BICUBIC), float) - 128
        self.fine, self.wide = noise(4), noise(38)

    def mask(self, draw, fray=.55, sway=.5, grow=0):
        """draw(ImageDraw) fills the shape. fray: ragged pixels at the edge, sway: slow bends of the edge, grow: wider by so many pixels."""
        m = Image.new('L', (self.w, self.h))
        draw(ImageDraw.Draw(m))
        for _ in range(abs(int(grow)) // 6):
            m = m.filter(ImageFilter.MaxFilter(13) if grow > 0 else ImageFilter.MinFilter(13))
        ys, xs = np.mgrid[0:self.h, 0:self.w]  # the outline wanders with slow noise, then its last pixels fray
        bend = self.wide * sway * .42
        px = np.asarray(m)[np.clip(ys + bend, 0, self.h - 1).astype(int), np.clip(xs + np.roll(bend, 300, 1), 0, self.w - 1).astype(int)]
        soft = np.asarray(Image.fromarray(px).filter(ImageFilter.GaussianBlur(12)), float)
        return soft + self.fine * fray * np.clip(np.minimum(soft, 255 - soft) / 40, 0, 1)

    def lay(self, tex, field, level=128, blur=.8, rim=None, rim_width=8, rim_power=.6):
        """Pastes a material where the field is above the level; rim is a shade of contact around it."""
        m = Image.fromarray(np.where(field > level, 255, 0).astype('uint8'))
        if rim:
            shade = m.filter(ImageFilter.GaussianBlur(rim_width)).point(lambda v: int(min(255, v * 1.4) * rim_power))
            self.im.paste(Image.new('RGB', self.im.size, rim), (0, 3), shade)
        self.im.paste(tex, (0, 0), m.filter(ImageFilter.GaussianBlur(blur)))
        return np.asarray(m) > 0

    def band(self, colour, field, low, high, power):
        """A coloured ribbon along the edge of a field, between two levels: wet sand, foam, glowing rim."""
        inside = ((field > low) & (field <= high)) * 255
        m = Image.fromarray(inside.astype('uint8')).filter(ImageFilter.GaussianBlur(.7)).point(lambda v: int(v * power))
        self.im.paste(Image.new('RGB', self.im.size, colour), (0, 0), m)

    def tint(self, colour, x, y, rx, ry, power):
        m = Image.new('L', self.im.size)
        ImageDraw.Draw(m).ellipse((x - rx, y - ry, x + rx, y + ry), fill=255)
        self.im.paste(Image.new('RGB', self.im.size, colour), (0, 0), m.filter(ImageFilter.GaussianBlur(min(rx, ry) * .45)).point(lambda v: int(v * power)))

    # ---- shapes
    def blob(self, d, x, y, a, b, jitter=.12):
        k = [1 + (self.rnd() - .5) * jitter for _ in range(24)]
        d.polygon([(x + math.cos(i / 24 * math.tau) * a * k[i], y + math.sin(i / 24 * math.tau) * b * k[i]) for i in range(24)], fill=255)

    def road(self, d, width, *points):
        """A path through the given points, bent smoothly (Catmull-Rom)."""
        p = [points[0], *points, points[-1]]
        for a, b, c, e in zip(p, p[1:], p[2:], p[3:]):
            n = max(8, int(math.dist(b, c) / 9))
            for i in range(n + 1):
                t = i / n
                x, y = (.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3) for j in (0, 1))
                r = width * (.92 + self.rnd() * .16)
                d.ellipse((x - r, y - r * .8, x + r, y + r * .8), fill=255)

    def shore(self, field, tex, bank, wet, foam, deep, level=128, bank_level=26):
        """Bank, wet line, liquid, foam, and a darker bed away from the edge. Returns where the liquid is."""
        self.lay(bank, field, bank_level, blur=1.2, rim='#2a2a18', rim_power=.35)
        self.band(wet, field, level - 26, level, .55)
        inside = self.lay(tex, field, level, .7)
        depth = Image.fromarray((inside * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(26))
        core = np.clip((np.asarray(depth, float) - 150) * 2.0, 0, 150).astype('uint8')
        self.im.paste(Image.new('RGB', self.im.size, deep), (0, 0), Image.fromarray(core))
        self.band(foam, field, level, level + 9, .95)
        self.band(foam, field + self.fine * .5, level + 24, level + 31, .5)
        return inside

    def cliff(self, field, rock, void, height, level=128, lip='#6f8a34'):
        """Ground ends here: below the edge hangs a rock face, below that the void. field is high on the void."""
        gone = field > level
        self.im.paste(void, (0, 0), Image.fromarray((gone * 255).astype('uint8')))
        ground, face = ~gone, np.zeros_like(gone)
        for dy in range(1, height):
            reach = np.zeros_like(gone)
            reach[dy:] = ground[:-dy]
            limit = height * (.72 + self.wide / 460)  # the rock hangs down to an uneven hem
            face |= reach & gone & (dy < limit)
        self.im.paste(rock, (0, 0), Image.fromarray((face * 255).astype('uint8')))
        depth = np.zeros(gone.shape)
        for dy in range(1, height, 3):
            reach = np.zeros_like(gone)
            reach[dy:] = ground[:-dy]
            depth += ~reach & face
        fade = Image.fromarray(np.clip(depth * 255 / (height / 3) * .85, 0, 215).astype('uint8')).filter(ImageFilter.GaussianBlur(2))
        self.im.paste(void, (0, 0), fade)
        edge = np.zeros_like(gone)
        edge[4:] = ground[:-4]
        self.im.paste(Image.new('RGB', self.im.size, lip), (0, 0), Image.fromarray(((edge & gone) * 230).astype('uint8')))
        return gone
