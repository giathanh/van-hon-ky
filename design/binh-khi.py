"""Weapons the default figures hold: src/client/trang-suc/binh-khi/*.webp.
Cut from the weapon icons in public/assets (drawn at 45 degrees, with glow and ribbons around them):
turned upright, the glow taken off, the poles made as long as a person. Sizes are pixels of the 246 px high walk frames,
so src/client/wardrobe.ts draws them unscaled. Needs public/assets (scripts/fetch-assets.sh)."""
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/client/trang-suc/binh-khi'
INK = (38, 24, 32)  # the outline of design/chuan-phong-cach.md
W, H = 220, 340     # the upright icon; its axis stands at x = 110


def upright(name, *keep):
    """The icon turned upright, only inside the `keep` polygons, without loose sparks."""
    im = Image.open(ROOT / 'public/assets' / f'{name}.png').convert('RGBA').rotate(45, expand=True, resample=Image.BICUBIC)
    x, y = im.width // 2 - W // 2, im.height // 2 - H // 2
    im = im.crop((x, y, x + W, y + H))
    inside = Image.new('L', (W, H))
    for polygon in keep:
        ImageDraw.Draw(inside).polygon(polygon, fill=1)
    a = np.asarray(im).copy()
    solid = (a[..., 3] > 110) & (np.asarray(inside) > 0)
    lab, n = ndimage.label(solid, np.ones((3, 3)))
    if n > 1:
        solid = lab == 1 + int(np.argmax(ndimage.sum(solid, lab, range(1, n + 1))))
    a[..., 3] = np.where(solid, 255, 0)
    rgb = a[..., :3].astype(int)  # what is left of the magenta ground along the edge
    fringe = solid & ~ndimage.binary_erosion(solid, iterations=5) & (np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] > 22)
    a[fringe, 3] = 0
    return Image.fromarray(a, 'RGBA')


def box(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def pole(head, cut, wood, butt, length):
    """`head` down to row `cut`, then the piece `wood` back and forth, then `butt`, until it is `length` rows long."""
    out = Image.new('RGBA', (W, length))
    y, turn = cut, False
    while y < length - butt.height:
        out.paste(wood.transpose(Image.FLIP_TOP_BOTTOM) if turn else wood, (0, y))
        y, turn = y + wood.height, not turn
    out.paste(Image.new('RGBA', (W, cut)), (0, 0))
    out.alpha_composite(head)
    out.paste(butt, (0, length - butt.height))
    return out


def rows(im, y0, y1, right=0):
    """A slice of the icon, moved to the right by `right`."""
    out = Image.new('RGBA', (W, y1 - y0))
    out.paste(im.crop((0, y0, W, y1)), (right, 0))
    return out


def save(name, im, high):
    im = im.crop(im.getbbox())
    im = im.resize((max(1, round(im.width * high / im.height)), high), Image.LANCZOS)
    im = Image.fromarray(np.pad(np.asarray(im), ((2, 2), (2, 2), (0, 0))), 'RGBA')
    ink = Image.new('RGBA', im.size, INK + (0,))
    ink.putalpha(im.getchannel('A').point(lambda v: 255 if v > 110 else 0).filter(ImageFilter.MaxFilter(3)))
    im = Image.alpha_composite(ink, im)
    im.save(OUT / f'{name}.webp', lossless=True, method=6)
    print(name, im.size)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    save('kiem', upright('weapon4-0', [(105, 2), (92, 34), (88, 60), (91, 130), (90, 172), (98, 200), (62, 224), (68, 236), (98, 238), (98, 296), (90, 308), (108, 332),
                                       (127, 306), (119, 296), (119, 238), (158, 226), (158, 208), (124, 206), (126, 172), (124, 100), (128, 58)]), 150)
    save('dao', upright('weapon4-1', [(86, 18), (100, 50), (98, 100), (108, 120), (106, 176), (112, 194), (98, 194), (82, 198), (78, 226), (92, 241), (108, 240), (110, 294), (98, 298), (108, 320),
                                      (134, 320), (141, 300), (134, 290), (134, 244), (158, 244), (171, 222), (166, 200), (150, 192), (142, 190), (152, 100), (140, 58), (116, 28)]), 140)
    spear = Image.new('RGBA', (W, H))  # the tassel hangs down along the pole
    spear.paste(upright('weapon4-2', box(124, 138, 219, 212)).crop((124, 138, 219, 212)).transpose(Image.ROTATE_270), (98, 166))
    spear.alpha_composite(upright('weapon4-2', box(60, 0, 162, 136), box(102, 130, 124, 214)))
    plain = upright('weapon3-2', box(102, 190, 123, 306), box(98, 304, 128, 339))
    save('thuong', pole(spear, 208, rows(plain, 218, 246, 3), rows(plain, 250, 339, 3), 600), 226)
    staff = upright('weapon3-3', [(97, 38), (80, 44), (64, 58), (55, 78), (45, 90), (54, 108), (78, 122), (84, 134), (100, 150), (100, 298), (91, 316), (109, 336), (126, 314), (117, 298), (117, 150), (128, 132), (134, 122),
                                      (154, 108), (164, 84), (151, 86), (150, 62), (138, 46), (114, 38)])
    save('truong', pole(staff.crop((0, 0, W, 250)), 250, rows(staff, 196, 250), rows(staff, 262, 338), 560), 220)
    save('cung', upright('weapon4-4', box(56, 0, 128, 338)), 150)
    save('quat', upright('weapon4-5', [(34, 60), (160, 46), (162, 170), (176, 180), (182, 292), (140, 292), (140, 210), (96, 304), (30, 250)]), 78)
    save('but', upright('weapon4-6', [(82, 40), (100, 52), (100, 84), (93, 110), (103, 132), (103, 144), (112, 160), (110, 300), (108, 308), (119, 334), (134, 306), (134, 296), (131, 290), (130, 160), (142, 142), (142, 130), (153, 106), (142, 70), (118, 44), (98, 38)]), 120)
