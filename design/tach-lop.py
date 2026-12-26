"""Fashion layers (issue #54).
1. src/client/lop/<frame>.png: which layer every pixel of a default walk frame belongs to
   (40 hair, 80 robe, 120 belt, 160 boots, 200 weapon over the body, 220 weapon over empty ground, 240 skin, 0 left alone). Same canvas as the frame, so nothing can jump.
2. src/client/trang-suc/*.webp: loose pieces cut from the user's sheet (design/mau-thoi-trang.webp)."""
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

HERE = pathlib.Path(__file__).resolve().parent
CLIENT = HERE.parent / 'src/client'
HAIR, ROBE, BELT, BOOTS, WEAPON, LOOSE, SKIN = 40, 80, 120, 160, 200, 220, 240

# Areas on the 178x246 (male) and 192x246 (female) canvas. The four steps of a direction share them.
# `weapon` is the drawn weapon, `behind` the part of it that has the body behind it.
AREAS = {
    'char-down': dict(hair=[(38, 4, 112, 60), (38, 50, 66, 96)], belt=[(66, 99, 112, 121), (96, 118, 114, 160)], boots=218, weapon=[],
                      face=[(76, 34, 104, 62)], hand=[(44, 128, 62, 148), (114, 126, 130, 150)]),
    'char-left': dict(hair=[(52, 8, 145, 110)], belt=[(54, 101, 76, 126)], boots=218, weapon=[[(110, 24), (136, 24), (136, 70), (116, 68), (104, 66), (99, 52)], [(94, 78), (104, 78), (104, 90), (94, 90)],
                              [(4, 194), (4, 176), (56, 130), (53, 150), (46, 166), (22, 194)], [(116, 142), (128, 142), (166, 180), (164, 194), (148, 192), (122, 160)], [(136, 152), (168, 152), (168, 176), (146, 176)]],
                      behind=[[(94, 48), (108, 52), (116, 68), (116, 92), (90, 92)]],
                      face=[(56, 34, 82, 64)], hand=[(66, 136, 84, 156)]),
    'char-right': dict(hair=[(34, 8, 126, 110)], belt=[(104, 101, 124, 126)], boots=218, weapon=[[(76, 78), (88, 78), (88, 102), (76, 102)], [(16, 194), (18, 176), (36, 162), (58, 160), (57, 168), (47, 178), (36, 191), (24, 194)]],
                       behind=[[(76, 78), (88, 78), (88, 102), (76, 102)]],
                       face=[(98, 34, 126, 64)], hand=[(98, 136, 114, 158)]),
    'char-up': dict(hair=[(38, 4, 112, 118)], belt=[(68, 101, 114, 128)], boots=212, weapon=[[(104, 46), (112, 46), (120, 20), (138, 20), (144, 40), (144, 74), (126, 74), (120, 62), (115, 74), (107, 90), (90, 114), (76, 138), (68, 154), (62, 170), (52, 177), (42, 174), (44, 160), (54, 146), (66, 127), (78, 109), (87, 94), (93, 80), (99, 70), (99, 50)]],
                    behind=[[(99, 44), (104, 62), (122, 64), (122, 90), (60, 180), (38, 180), (38, 150)]],
                    face=[], hand=[(130, 138, 146, 156)]),
    'charf-down': dict(hair=[(24, 4, 156, 150)], belt=[(76, 101, 114, 122)], boots=218, weapon=[[(4, 118), (30, 118), (38, 128), (52, 128), (51, 184), (4, 184)]],
                       behind=[[(52, 126), (52, 184), (25, 184), (34, 170), (43, 154), (46, 140)]],
                       face=[(80, 40, 110, 66)], hand=[(38, 124, 54, 146), (132, 128, 152, 150)]),
    'charf-left': dict(hair=[(48, 4, 172, 168)], belt=[(56, 101, 80, 122)], boots=222, weapon=[[(4, 118), (34, 118), (42, 126), (52, 126), (50, 184), (4, 184)]],
                       behind=[[(49, 124), (54, 124), (54, 186), (47, 186)]],
                       face=[(58, 36, 82, 70)], hand=[(44, 126, 56, 144), (72, 144, 86, 160)]),
    'charf-right': dict(hair=[(14, 4, 136, 168)], belt=[(108, 101, 128, 122)], boots=222, weapon=[[(126, 90), (186, 90), (186, 174), (164, 174), (160, 143), (124, 143)]],
                        behind=[[(120, 88), (128, 88), (131, 112), (131, 134), (137, 137), (137, 146), (120, 146)]],
                        face=[(108, 36, 134, 70)], hand=[(126, 122, 146, 140)]),
    'charf-up': dict(hair=[(26, 4, 124, 168)], belt=[(94, 101, 118, 122)], boots=222, weapon=[], face=[], hand=[]),
}


def boxes(shape, rects):
    m = np.zeros(shape, bool)
    for x0, y0, x1, y1 in rects:
        m[y0:y1, x0:x1] = True
    return m


def polygons(shape, areas):
    m = Image.new('L', shape[::-1])
    for p in areas:
        ImageDraw.Draw(m).polygon(p, fill=1)
    return np.asarray(m).astype(bool)


def layers(frame, kind):
    a = np.asarray(Image.open(CLIENT / 'son-thon' / f'{frame}.png').convert('RGBA')).astype(int)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    lum, shape, area = (r * 3 + g * 6 + b) / 10, al.shape, AREAS[kind]
    yy = np.arange(shape[0])[:, None].repeat(shape[1], 1)
    out = np.where(al > 40, ROBE, 0)
    skin = (r > 150) & (r - b > 28) & (g > b + 6) & (r - g > 12) & (r - g < 95)
    hair = boxes(shape, area['hair']) & (lum < (88 if kind.startswith('char-') else 72)) & (b < 120)
    hair = ndimage.binary_opening(hair, np.ones((2, 2))) | (hair & ndimage.binary_dilation(ndimage.binary_opening(hair, np.ones((3, 3))), iterations=2))
    lab, n = ndimage.label(hair)
    if n:
        size = ndimage.sum(hair, lab, range(1, n + 1))
        hair = np.isin(lab, [i + 1 for i in range(n) if size[i] > 60])
    belt = boxes(shape, area['belt'])
    if kind.startswith('char-'):
        belt &= ((b - r > 30) & (lum < 150)) | ((r - b > 25) & (g > b + 10)) | (lum < 105)
    else:
        belt &= (r - g > 45) & (r > 120)
    boots = (yy >= area['boots']) & (al > 40)
    boots &= (lum < 120) | (yy > 228) if kind.startswith('char-') else (yy > 224)
    ornament = np.zeros(shape, bool)
    if not kind.startswith('char-'):  # the flower and its pins stay as drawn
        top = np.zeros(shape, bool); top[:80] = True
        ornament = top & (lum > 90) & ndimage.binary_dilation(hair, iterations=9) & ~boxes(shape, area['face'])
    out[ornament] = 0
    out[hair & (al > 40)] = HAIR
    if kind.startswith('char-'):  # crown and pin above the hairline
        out[(yy < 32) & (lum >= 88) & (al > 40)] = 0
    out[belt & (al > 40)] = BELT
    out[boots] = BOOTS
    held = polygons(shape, area['weapon']) & (al > 40)
    if kind == 'char-left':  # hair in front of the hilt; the end of the ribbon hangs on the scabbard and goes with it
        held &= ~(hair & (yy > 66))
    if kind == 'char-right':  # sleeve and ribbon are pale
        held &= (lum < 150) | (r - b > 40) | (yy > 168)
    out[held] = LOOSE
    out[held & polygons(shape, area.get('behind', []))] = WEAPON
    if held.any():  # scraps that only the weapon joined to the body
        lab, n = ndimage.label((al > 40) & (out != LOOSE), np.ones((3, 3)))
        size = ndimage.sum(lab > 0, lab, range(1, n + 1))
        out[np.isin(lab, [i + 1 for i in range(n) if size[i] < 90]) & ndimage.binary_dilation(out == LOOSE, iterations=12)] = LOOSE
    if not kind.startswith('char-'):  # the ribs of the fan are as brown as a hand in shadow
        skin &= (r > 200) | boxes(shape, area['face'])
    out[skin & boxes(shape, area['face'] + area['hand'])] = SKIN
    return out.astype('uint8')


SHEET = Image.open(HERE / 'mau-thoi-trang.webp').convert('RGB')
BACK = np.array([172, 35, 118], float)


def piece(box, name, width, glow=False, bright=0):
    """Takes the magenta ground out. `glow`: soft light, whose alpha follows its distance from the ground colour."""
    a = np.asarray(SHEET.crop(box), float)
    far = np.sqrt(((a - BACK) ** 2).sum(axis=2))
    # green is what the magenta lacks, so it tells light from ground even where both mix
    alpha = np.clip((a[..., 1] - 48) / 120, 0, 1) if glow else np.clip((far - 46) / 30, 0, 1)
    if bright:  # the hair the crown sits on
        alpha = np.where(ndimage.median_filter(a.max(axis=2), 3) < bright, 0, alpha)
    rgb = np.clip((a - BACK * (1 - alpha[..., None])) / np.maximum(alpha[..., None], .12), 0, 255)
    if not glow:  # no magenta rim: red may not lead green by more than gold does
        rgb[..., 0] = np.minimum(rgb[..., 0], rgb[..., 1] + 60)
        rgb[..., 2] = np.minimum(rgb[..., 2], rgb[..., 1] + 70)
    im = Image.fromarray(np.dstack([rgb, alpha * 255]).astype('uint8'), 'RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    if not glow:  # the dark outline every figure has
        ink = Image.new('RGBA', im.size, (36, 24, 36, 0))
        ink.putalpha(im.getchannel('A').point(lambda v: 255 if v > 110 else 0).filter(ImageFilter.MaxFilter(3)))
        im = Image.alpha_composite(ink, im)
        a = np.asarray(im).copy()  # sparks around the blade would get an outline of their own
        lab, n = ndimage.label(a[..., 3] > 90, np.ones((3, 3)))
        keep = ndimage.binary_dilation(lab == 1 + int(np.argmax(ndimage.sum(lab > 0, lab, range(1, n + 1)))), iterations=1)
        a[..., 3] = np.where(keep, a[..., 3], 0)
        im = Image.fromarray(a, 'RGBA')
    im.save(CLIENT / f"{name if '/' in name else 'trang-suc/' + name}.webp", quality=90, method=6)
    print(name, im.size)


def treasure(source, name, height=96):
    """A treasure the game already had as a sprite, without the magenta ground left around and inside it."""
    a = np.asarray(Image.open(HERE.parent / f'public/assets/{source}.png').convert('RGBA')).copy()
    r, g, b = (a[..., i].astype(int) for i in range(3)); low = np.minimum(r, b)
    a[(low - g > 14) & (g < low * .72) | (r - g > 55) & (b > g * .7), 3] = 0  # fire has hardly any blue
    lab, n = ndimage.label(a[..., 3] > 110, np.ones((3, 3)))
    a[..., 3] = np.where(lab == 1 + int(np.argmax(ndimage.sum(lab > 0, lab, range(1, n + 1)))), 255, 0)
    im = Image.fromarray(a, 'RGBA'); im = im.crop(im.getchannel('A').getbbox())
    im = im.convert('RGBa').resize((round(im.width * height / im.height), height), Image.LANCZOS).convert('RGBA')
    im.save(CLIENT / f'trang-suc/{name}.webp', quality=90, method=6)
    print(name, im.size)


if __name__ == '__main__':
    (CLIENT / 'lop').mkdir(exist_ok=True); (CLIENT / 'trang-suc').mkdir(exist_ok=True)
    for kind in AREAS:
        for i in range(4):
            Image.fromarray(layers(f'{kind}-{i}', kind), 'L').save(CLIENT / 'lop' / f'{kind}-{i}.png', optimize=True)
    piece((735, 222, 838, 290), 'ngoc-quan', 58, bright=88)
    piece((640, 715, 895, 1155), 'bach-ngoc-kiem', 118)
    piece((910, 735, 1068, 1065), 'canh-trai', 120, True)
    piece((1076, 735, 1235, 1065), 'canh-phai', 120, True)
    piece((1255, 795, 1455, 1075), 'linh-chau', 90, True)
    piece((1462, 840, 1788, 1015), 'phap-tran', 260, True)
    treasure('icon-ding', 'tu-kim-dinh')
    treasure('fx-icelotus', 'bang-tam-lien')
    piece((372, 1192, 458, 1258), 'dau-chan', 40, True)
    piece((920, 218, 1282, 692), 'menu/thoi-trang', 82)
