"""Fashion layers (issue #54).
1. src/client/lop/<frame>.png: which layer every pixel of a default walk frame belongs to
   (40 hair, 80 robe, 120 belt, 160 boots, 240 skin, 0 left alone). Same canvas as the frame, so nothing can jump.
2. src/client/trang-suc/*.webp: loose pieces cut from the user's sheet (design/mau-thoi-trang.webp)."""
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

HERE = pathlib.Path(__file__).resolve().parent
CLIENT = HERE.parent / 'src/client'
HAIR, ROBE, BELT, BOOTS, SKIN = 40, 80, 120, 160, 240
INK = (38, 24, 32)  # the outline stays as drawn

# Boxes (x0, y0, x1, y1) on the canvas of the walk frames, where colour alone cannot tell two things apart.
# His belt has the same shadows as his hair. Her skin has the colours of her gown.
BELT_AT = {'char-down': (62, 98, 112, 122), 'char-left': (52, 98, 92, 126), 'char-right': (88, 98, 130, 126), 'char-up': (0, 0, 0, 0),
           'charf-down': (74, 78, 120, 101), 'charf-left': (56, 102, 89, 125), 'charf-right': (104, 103, 137, 126), 'charf-up': (84, 100, 110, 132)}
FACE = {'charf-down': (80, 30, 108, 62), 'charf-left': (58, 42, 82, 72), 'charf-right': (110, 40, 130, 72), 'charf-up': (0, 0, 0, 0)}
# Her hands in each frame: centre and radii.
HANDS = {
    'charf-down-0': [(54, 118, 5, 8), (134, 118, 8, 9)], 'charf-down-1': [(56, 120, 6, 8), (131, 119, 5, 9)], 'charf-down-2': [(55, 116, 8, 9), (134, 118, 5, 7)], 'charf-down-3': [(55, 120, 6, 8), (131, 119, 5, 9)],
    'charf-left-0': [(44, 139, 5, 7), (105, 143, 6, 9)], 'charf-left-1': [(45, 138, 5, 7), (104, 143, 6, 9)], 'charf-left-2': [(46, 138, 5, 7), (108, 143, 6, 9)], 'charf-left-3': [(45, 138, 5, 7), (106, 143, 6, 9)],
    'charf-right-0': [(148, 138, 5, 7), (84, 146, 7, 8)], 'charf-right-1': [(145, 138, 5, 7), (84, 146, 7, 8)], 'charf-right-2': [(148, 138, 5, 7), (82, 146, 7, 8)], 'charf-right-3': [(142, 138, 5, 7), (84, 146, 7, 8)],
    'charf-up-0': [(152, 142, 5, 9), (50, 142, 4, 8)], 'charf-up-1': [(146, 142, 5, 9), (51, 142, 4, 8)], 'charf-up-2': [(150, 142, 5, 9), (52, 142, 4, 8)], 'charf-up-3': [(147, 142, 5, 9), (52, 142, 4, 8)],
}
# Flower, pins and hair ribbons stay as drawn.
PINS_AT = {'charf-down': [(0, 0, 192, 60)], 'charf-left': [(0, 0, 192, 72), (108, 0, 192, 94)], 'charf-right': [(0, 0, 192, 72), (0, 0, 84, 108)], 'charf-up': [(0, 0, 192, 72), (0, 0, 70, 98), (122, 0, 192, 98)]}
# Her shoes in each frame. What is below her skirt and not a shoe is a leg.
BACK_L, BACK_R = [(116, 230), (122, 226), (128, 232), (140, 214), (138, 206), (150, 210), (150, 226), (136, 246), (116, 246)], [(36, 212), (50, 209), (57, 222), (62, 232), (72, 224), (72, 246), (55, 246), (36, 230)]
FRONT_L, FRONT_R = [(8, 214), (24, 213), (28, 226), (44, 229), (50, 230), (48, 246), (8, 246)], [(141, 230), (155, 229), (164, 222), (164, 212), (176, 214), (186, 224), (178, 242), (150, 246), (141, 246)]
UP_L, UP_R = [(33, 220), (46, 209), (54, 222), (58, 230), (69, 228), (69, 246), (45, 246), (33, 232)], [(131, 231), (142, 232), (154, 226), (152, 216), (164, 218), (169, 232), (158, 246), (131, 246)]
SHOES = {
    'charf-down-0': [[(70, 186), (80, 186), (92, 198), (100, 213), (108, 225), (106, 246), (85, 246), (74, 228), (60, 212), (60, 196)], [(96, 178), (118, 178), (118, 194), (96, 194)]],
    'charf-down-1': [[(78, 216), (85, 219), (86, 231), (95, 231), (97, 219), (104, 218), (104, 246), (77, 246)], [(97, 176), (117, 172), (117, 192), (97, 192)]],
    'charf-down-2': [[(119, 186), (125, 200), (124, 213), (112, 228), (105, 246), (80, 246), (80, 226), (87, 212), (95, 203), (108, 190)], [(68, 179), (88, 179), (88, 194), (68, 194)]],
    'charf-down-3': [[(85, 218), (92, 219), (93, 231), (103, 231), (104, 219), (112, 217), (112, 246), (85, 246)], [(72, 172), (92, 176), (92, 192), (72, 192)]],
    'charf-left-0': [FRONT_L, BACK_L], 'charf-left-2': [FRONT_L, BACK_L],
    'charf-left-1': [[(66, 230), (76, 224), (80, 232), (90, 226), (96, 228), (104, 206), (118, 203), (120, 216), (108, 236), (100, 246), (66, 246)]],
    'charf-left-3': [[(65, 232), (74, 220), (82, 232), (92, 226), (95, 218), (100, 212), (112, 222), (106, 234), (94, 246), (65, 246)]],
    'charf-right-0': [BACK_R, FRONT_R], 'charf-right-2': [BACK_R, FRONT_R],
    'charf-right-1': [[(73, 206), (84, 204), (90, 220), (98, 228), (108, 232), (113, 222), (122, 224), (130, 234), (128, 246), (95, 246), (74, 222)]],
    'charf-right-3': [[(76, 214), (88, 210), (92, 228), (102, 233), (110, 226), (122, 230), (122, 246), (92, 246), (78, 228)]],
    'charf-up-0': [UP_L, UP_R], 'charf-up-2': [UP_L, UP_R],
    'charf-up-1': [[(81, 214), (90, 221), (100, 221), (110, 222), (108, 246), (86, 246)]], 'charf-up-3': [[(80, 222), (112, 222), (112, 246), (80, 246)]],
}
LEG_BL, LEG_FL = [(107, 204), (121, 193), (134, 203), (142, 214), (130, 236), (116, 232)], [(46, 183), (62, 189), (62, 200), (50, 234), (26, 234), (36, 215)]
LEG_BR, LEG_FR = [(64, 199), (82, 207), (72, 236), (50, 220)], [(127, 187), (141, 176), (147, 196), (166, 222), (156, 236), (142, 232)]
LEG_UL, LEG_UR = [(64, 191), (79, 198), (66, 236), (52, 220)], [(123, 198), (139, 188), (146, 205), (156, 236), (138, 236)]
LEGS = {
    'charf-down-0': [[(76, 155), (95, 155), (98, 230), (76, 200)], [(98, 170), (113, 170), (113, 180), (98, 180)]],
    'charf-down-1': [[(75, 157), (96, 157), (98, 240), (84, 240)], [(97, 157), (112, 157), (114, 178), (97, 178)]],
    'charf-down-2': [[(92, 155), (113, 155), (112, 200), (90, 230)], [(75, 170), (90, 170), (90, 180), (75, 180)]],
    'charf-down-3': [[(94, 157), (113, 157), (104, 240), (92, 240)], [(77, 157), (93, 157), (93, 178), (75, 178)]],
    'charf-left-0': [LEG_FL, LEG_BL], 'charf-left-2': [LEG_FL, LEG_BL], 'charf-right-0': [LEG_BR, LEG_FR], 'charf-right-2': [LEG_BR, LEG_FR],
    'charf-left-1': [[(76, 201), (92, 198), (99, 205), (108, 206), (108, 236), (74, 236)]], 'charf-left-3': [[(78, 202), (94, 200), (102, 212), (100, 236), (74, 236)]],
    'charf-right-1': [[(94, 206), (104, 197), (127, 187), (124, 200), (112, 236), (90, 232)]], 'charf-right-3': [[(93, 205), (106, 191), (122, 185), (119, 198), (110, 236), (90, 232)]],
    'charf-up-0': [LEG_UL, LEG_UR], 'charf-up-2': [LEG_UL, LEG_UR],
    'charf-up-1': [[(85, 204), (110, 204), (110, 226), (84, 226)]], 'charf-up-3': [[(85, 204), (110, 204), (110, 226), (84, 226)]],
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


def big(mask, least):
    """Without groups of fewer than `least` pixels."""
    lab, n = ndimage.label(mask, np.ones((3, 3)))
    return np.isin(lab, 1 + np.flatnonzero(ndimage.sum(mask, lab, range(1, n + 1)) >= least)) if n else mask


def layers(frame, kind):
    """The garments differ in colour: his robe is white, sash and boots navy; hers is cream and coral over bare legs."""
    a = np.asarray(Image.open(CLIENT / 'son-thon' / f'{frame}.png').convert('RGBA')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; drawn = (a[..., 3] > 40) & (a[..., :3] != INK).any(axis=2)
    lum = (r * 3 + g * 6 + b) / 10; yy = np.arange(len(a))[:, None]; red = (r - g) / np.maximum(r, 1); warm = (r - b) / np.maximum(r, 1)
    out = np.where(drawn, ROBE, 0); shape = out.shape; belt = boxes(shape, [BELT_AT[kind]])
    skin = drawn & (r > 150) & (warm > .19) & (warm < .56) & (red > .06) & (red < .27)
    if kind.startswith('char-'):
        navy = drawn & (b - r > 24) & (lum < 125) & (yy > 95) & (yy < (168 if kind == 'char-down' else 190))  # lower down it is the shadow between the legs
        out[drawn & (yy < 60)] = 0  # crown and tassels
        out[big(navy | belt & (lum < 105), 40)] = BELT
        out[big(drawn & (lum < 105) & ~navy & ~belt & (yy < 140), 60)] = HAIR
        lab, _ = ndimage.label(drawn & ((yy >= 218) | (yy >= 192) & (lum < 130)))  # shadows in the hem do not reach the ground
        out[np.isin(lab, np.setdiff1d(lab[225:], 0))] = BOOTS
        if kind == 'char-up':  # only the edge of the hand shows
            skin |= drawn & boxes(shape, [(132, 134, 148, 152)]) & (warm > .2)
        out[big(skin, 12)] = SKIN
    else:
        out[boxes(shape, PINS_AT[kind]) & drawn] = 0
        out[belt & drawn & (red > .24)] = BELT
        out[big(drawn & (lum < 80) & (yy < 168), 60)] = HAIR
        out[skin & boxes(shape, [FACE[kind]])] = SKIN
        for cx, cy, rx, ry in HANDS[frame]:
            out[drawn & (((np.arange(shape[1]) - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1) & (warm > .19) & (red < .33)] = SKIN
        out[drawn & polygons(shape, LEGS[frame]) & (warm > .17)] = SKIN
        out[drawn & polygons(shape, SHOES[frame])] = BOOTS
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
    for kind in (f'{who}-{way}' for who in ('char', 'charf') for way in ('down', 'left', 'right', 'up')):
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
