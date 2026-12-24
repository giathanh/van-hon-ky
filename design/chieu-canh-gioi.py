"""Skill layers that grow with the realm (issue #53) -> src/client/chieu/*.webp.
Cut from the user's sheet (design/mau-chieu-thuc.webp): slash, sword, sigil, bolt, spirit. Drawn here: ring, halo, warn, rock.
Light layers are saved white with the brightness in the alpha channel, so the game can tint them with the element."""
import math
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'src/client/chieu'
OUT.mkdir(exist_ok=True)
SHEET = Image.open(HERE / 'mau-chieu-thuc.webp').convert('RGB')


def light(box, floor, gain=1.6, feather=14, shape='box'):
    """Brightness above `floor` becomes alpha; the picture turns white. Edges of the cut fade out."""
    a = np.asarray(SHEET.crop(box), float).max(axis=2)
    alpha = np.clip((a - floor) * gain, 0, 255)
    h, w = a.shape
    m = Image.new('L', (w, h))
    d = ImageDraw.Draw(m)
    (d.ellipse if shape == 'oval' else d.rectangle)((feather, feather, w - feather, h - feather), fill=255)
    alpha *= np.asarray(m.filter(ImageFilter.GaussianBlur(feather * .6)), float) / 255
    out = np.full((h, w, 4), 255, 'uint8')
    out[..., 3] = alpha
    return Image.fromarray(out, 'RGBA')


def biggest(im):
    """Only the largest connected shape: neighbours that reached into the cut are dropped."""
    a = np.asarray(im).copy()
    lab, n = ndimage.label(a[..., 3] > 60, np.ones((3, 3)))
    keep = lab == 1 + int(np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))))
    keep = ndimage.binary_dilation(keep, iterations=2)
    a[..., 3] = np.where(keep, a[..., 3], 0)
    return Image.fromarray(a, 'RGBA')


def cover(im, *polys):
    """Clear the hair of the swordsman, which overlaps the lower edge of the light."""
    hole = Image.new('L', im.size, 255)
    for p in polys:
        ImageDraw.Draw(hole).polygon(p, fill=0)
    hole = hole.filter(ImageFilter.GaussianBlur(5))
    im.putalpha(Image.fromarray((np.asarray(im.getchannel('A'), float) * np.asarray(hole) / 255).astype('uint8')))
    return im


def whole(im):
    """The sigil is round, so the part that was cleared is filled from its opposite half."""
    a = np.asarray(im).copy()
    a[..., 3] = np.maximum(a[..., 3], a[::-1, ::-1, 3])
    return Image.fromarray(a, 'RGBA')


def save(im, name, width=None):
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox())
    if width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(OUT / f'{name}.webp', quality=88, method=6, alpha_quality=90)
    print(name, im.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')


def figure(box):
    """The nascent soul keeps its shading in grey, so its face still reads over grass and stone by day."""
    im = light(box, 0, 1, 46, 'oval')
    a = np.asarray(im).astype(float)
    lum = np.clip((np.asarray(SHEET.crop(box), float).max(axis=2) - 95) / 150, 0, 1)
    edge = np.asarray(light(box, -999, 1, 46, 'oval').getchannel('A'), float)  # the oval alone
    a[..., :3] = (70 + 185 * lum)[..., None]
    a[..., 3] = edge * (0.72 + 0.28 * lum)
    return Image.fromarray(a.astype('uint8'), 'RGBA')


def sword():
    """The one sword of the sheet that hangs straight on a plain sky, with the sky taken out by brightness and colour."""
    c = SHEET.crop((1376, 66, 1444, 246))
    a = np.asarray(c, float)
    lum = a.max(axis=2)
    alpha = np.clip((lum - 96) * 4, 0, 255)
    x = np.abs(np.arange(a.shape[1]) - a.shape[1] / 2)[None]
    alpha[(x > 30).repeat(a.shape[0], 0)] = 0
    im = Image.fromarray(np.dstack([a, alpha]).astype('uint8'), 'RGBA')
    ink = im.getchannel('A').point(lambda v: 255 if v > 120 else 0).filter(ImageFilter.MaxFilter(3))
    back = Image.new('RGBA', im.size, (38, 30, 60, 0))
    back.putalpha(ink)
    return biggest(Image.alpha_composite(back, im))


def circle(size, rings, spokes, runes, flat=1.0, star=0):
    s = size * 2
    im = Image.new('L', (s, s))
    d = ImageDraw.Draw(im)
    c = s / 2
    for r, w, v in rings:
        r *= c
        d.ellipse((c - r, c - r, c + r, c + r), outline=v, width=w)
    for i in range(spokes):
        t = i / spokes * math.tau
        d.line((c + math.cos(t) * c * .34, c + math.sin(t) * c * .34, c + math.cos(t) * c * .62, c + math.sin(t) * c * .62), fill=150, width=3)
    for k in range(star):  # two or three turned polygons
        pts = [(c + math.cos((i / 4 + k / (4 * star)) * math.tau) * c * .62, c + math.sin((i / 4 + k / (4 * star)) * math.tau) * c * .62) for i in range(4)]
        d.polygon(pts, outline=190, width=3)
    rnd = np.random.default_rng(5)
    for i in range(runes):  # small strokes between the outer rings, made up and not writing
        t = i / runes * math.tau
        x, y = c + math.cos(t) * c * .79, c + math.sin(t) * c * .79
        for _ in range(3):
            u, v, l = *(rnd.random(2) * 16 - 8), 5 + rnd.random() * 9
            a = t + (0 if rnd.random() < .5 else math.pi / 2)
            d.line((x + u, y + v, x + u + math.cos(a) * l, y + v + math.sin(a) * l), fill=230, width=4)
    glow = im.filter(ImageFilter.GaussianBlur(7)).point(lambda v: min(255, int(v * 1.5)))
    a = np.maximum(np.asarray(im), np.asarray(glow) * .7).astype('uint8')
    out = Image.new('RGBA', (s, s), (255, 255, 255, 0))
    out.putalpha(Image.fromarray(a))
    return out.resize((size, max(1, round(size * flat))), Image.LANCZOS)


def rock():
    im = Image.new('RGBA', (30, 26))
    d = ImageDraw.Draw(im)
    d.polygon([(3, 15), (10, 2), (22, 4), (27, 14), (18, 24), (7, 22)], fill='#1a1722')
    d.polygon([(6, 14), (11, 5), (20, 6), (16, 14)], fill='#6b6478')
    d.polygon([(16, 14), (20, 6), (24, 13), (18, 20)], fill='#453f55')
    d.polygon([(6, 14), (16, 14), (17, 20), (8, 20)], fill='#2f2a3c')
    return im


OUTER = ((.97, 6, 255), (.9, 3, 200), (.68, 4, 230), (.62, 2, 170), (.34, 4, 220))
save(light((262, 412, 484, 574), 78, 1.7, 8), 'slash', 170)
save(sword(), 'sword')
save(whole(cover(light((1336, 392, 1532, 600), 70, 1.5, 12, 'oval'), [(0, 150), (60, 150), (82, 170), (82, 208), (0, 208)])), 'sigil', 170)
save(biggest(light((1398, 14, 1606, 372), 120, 2.1, 10)), 'bolt', 110)
save(figure((1800, 224, 2196, 560)), 'spirit', 300)
save(circle(300, OUTER, 12, 28, .42, 2), 'ring')
save(circle(300, OUTER, 24, 36, 1, 3), 'halo')
save(circle(420, ((.98, 8, 255), (.91, 3, 210), (.5, 4, 200)), 16, 24, 1, 2), 'warn')
save(rock(), 'rock')
