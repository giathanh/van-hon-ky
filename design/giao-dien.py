#!/usr/bin/env python3
"""Builds the art of the interface in src/client/giao-dien/ (issue #56).

  python3 design/giao-dien.py       needs Pillow, numpy, opencv-python-headless and public/assets

  khung.webp   wood frame with cloud corners, a nine-slice for border-image; cut from design/mau-giao-dien.webp
  boss.webp    the dragon frame of the boss bar, with a hole where the blood shows; same source
  chieu.webp   skill icons, one row per weapon (normal, 1, 2, 3, 4) and a last row with the artifact and the pill;
               composed from effects and weapons of public/assets
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'src/client/giao-dien'; OUT.mkdir(parents=True, exist_ok=True)
ASSETS = HERE.parent / 'public/assets'
SAMPLE = np.array(Image.open(HERE / 'mau-giao-dien.webp').convert('RGB'))


def cut(outline, holes=(), band=2):
    """Cuts a traced shape; GrabCut settles only the pixels within `band` of the line. Returns RGBA and its origin."""
    pts = np.array(outline, float)
    x0, y0 = np.floor(pts.min(0)).astype(int) - 4; x1, y1 = np.ceil(pts.max(0)).astype(int) + 4
    x0, y0 = max(0, x0), max(0, y0)
    art = SAMPLE[y0:y1, x0:x1].copy(); inside = np.zeros(art.shape[:2], np.uint8)
    cv2.fillPoly(inside, [np.round(pts - (x0, y0)).astype(int)], 1)
    near = np.ones((band * 2 + 1,) * 2, np.uint8)
    mask = np.where(inside, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    mask[cv2.erode(inside, near) == 1] = cv2.GC_FGD; mask[cv2.dilate(inside, near) == 0] = cv2.GC_BGD
    cv2.grabCut(art, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    alpha = (((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)) * 255).astype(np.uint8)
    for hole in holes:
        cv2.fillPoly(alpha, [np.round(np.array(hole) - (x0, y0)).astype(int)], 0)
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    return Image.fromarray(np.dstack([art, alpha])), (x0, y0)


def frame():
    size, corner = 220, 90
    top = SAMPLE[431:446, 1755:1815].astype(float).mean(1)  # colour of the wood across the bar, light edge to dark edge
    out = np.zeros((size, size, 4), np.uint8); depth = len(top)
    grain = np.random.default_rng(56).normal(0, 5, size)
    grain = np.convolve(np.r_[grain, grain], np.ones(9) / 9, 'same')[size // 2:size // 2 + size]
    grain[corner:size - corner] = 0  # this part is stretched by the browser
    for d in range(depth):
        a, b = 6 + d, size - 7 - d
        line = np.clip(top[d][None] + grain[a:b + 1, None], 0, 255)
        for index in ((a, slice(a, b + 1)), (b, slice(a, b + 1)), (slice(a, b + 1), a), (slice(a, b + 1), b)):
            out[index][..., :3] = line; out[index][..., 3] = 255
    art = Image.fromarray(out)
    cloud, _ = cut([(1642, 445), (1645, 428), (1658, 418), (1690, 420), (1706, 428), (1724, 428), (1742, 436), (1722, 444), (1704, 448), (1690, 456), (1683, 468),
                    (1674, 474), (1674, 488), (1666, 497), (1655, 492), (1650, 474), (1646, 462)])
    swirl, _ = cut([(1650, 808), (1658, 814), (1662, 830), (1674, 838), (1692, 839), (1703, 846), (1706, 860), (1719, 866), (1720, 874), (1712, 881), (1694, 884),
                    (1684, 890), (1664, 890), (1646, 880), (1642, 866), (1646, 846), (1652, 832)])
    cloud.thumbnail((84, 84), Image.LANCZOS); swirl.thumbnail((74, 74), Image.LANCZOS)
    for image, bottom in ((cloud, False), (swirl, True)):
        for flip in (False, True):
            piece = image.transpose(Image.FLIP_LEFT_RIGHT) if flip else image
            art.alpha_composite(piece, (size - piece.width if flip else 0, size - piece.height if bottom else 0))
    art.save(OUT / 'khung.webp', quality=90, method=6)


def boss():
    # traced on a view of the sample at 1.7699x that starts at x = 460
    real = lambda pts: [(460 + x / 1.7699, y / 1.7699) for x, y in pts]
    outline = real([(12, 238), (30, 213), (75, 193), (108, 192), (108, 165), (145, 148), (190, 138), (205, 118), (250, 105), (268, 84), (287, 105), (330, 122), (352, 112), (385, 108), (355, 98), (380, 82), (392, 48),
        (420, 28), (455, 22), (468, 6), (492, 22), (520, 26), (520, 3), (545, 22), (562, 45), (592, 58), (605, 85), (632, 122), (652, 112), (652, 88), (672, 72), (682, 95), (665, 128), (640, 147), (612, 152), (607, 177), (680, 177),
        (700, 153), (740, 143), (790, 123), (840, 128), (860, 118), (885, 118), (900, 98), (930, 93), (945, 65), (973, 48), (968, 33), (1000, 12), (1032, 33), (1027, 48), (1055, 68), (1070, 93), (1097, 98), (1112, 118), (1130, 118),
        (1160, 128), (1200, 118), (1250, 138), (1290, 153), (1322, 177), (1400, 177), (1370, 152), (1345, 137), (1324, 100), (1335, 78), (1352, 85), (1347, 110), (1370, 130), (1395, 108), (1400, 58), (1440, 36), (1475, 6), (1483, 28),
        (1525, 6), (1538, 30), (1580, 48), (1628, 58), (1617, 90), (1650, 78), (1690, 68), (1720, 88), (1780, 105), (1802, 150), (1840, 168), (1862, 200), (1920, 193), (1962, 218), (1982, 245), (1960, 267), (1900, 267), (1882, 287),
        (1892, 310), (1850, 342), (1790, 332), (1750, 347), (1700, 337), (1640, 352), (1560, 347), (1500, 347), (1480, 337), (1420, 342), (1340, 312), (1310, 288), (1100, 287), (1060, 302), (1030, 312), (1000, 327), (970, 307), (900, 287),
        (730, 288), (722, 307), (640, 312), (600, 337), (520, 347), (440, 337), (400, 352), (330, 332), (290, 352), (250, 352), (200, 337), (150, 342), (108, 322), (83, 287), (45, 272)])
    hole = real([(442, 199), (985, 199), (1000, 209), (1015, 199), (1628, 199), (1640, 212), (1630, 235), (1642, 258), (1630, 269), (1016, 269), (1000, 263), (984, 269), (432, 269), (440, 235)])
    art, origin = cut(outline, [hole])
    left, right = 460 + 432 / 1.7699 - origin[0], 460 + 1642 / 1.7699 - origin[0]
    print('boss bar', art.size, 'hole %:', round(left / art.width * 100, 1), round((1 - right / art.width) * 100, 1), round((199 / 1.7699 - origin[1]) / art.height * 100, 1), round((1 - (269 / 1.7699 - origin[1]) / art.height) * 100, 1))
    art.save(OUT / 'boss.webp', quality=88, method=6)


CELL = 112
TONES = {'kiem': (46, 92, 190), 'lua': (176, 52, 20), 'loi': (92, 60, 200), 'bang': (28, 120, 176), 'kim': (176, 122, 24), 'moc': (30, 128, 72), 'phong': (28, 138, 128), 'mac': (86, 52, 140), 'huyet': (140, 22, 36)}
# rows follow WEAPON_ROWS in src/client/skill-icons.ts; each icon: tone, effect, weapon drawn over it
ICONS = [
    [('kiem', 'fx4-thunder-7', 'weapon4-0'), ('kiem', 'fx3-ice-14', None), ('kiem', 'fxwater-2', 'weapon3-0'), ('kim', 'fxdark-15', None), ('huyet', 'fx3-dark-7', 'weapon2-0')],
    [('lua', 'fxfire-10', 'weapon4-1'), ('lua', 'fxfire-3', 'weapon2-1'), ('lua', 'fx3-fire-13', 'weapon2-1'), ('lua', 'fx3-fire-10', None), ('lua', 'fxfire-2', None)],
    [('loi', 'fxfire-13', 'weapon4-2'), ('kim', 'fx4-light-7', None), ('loi', 'fx4-thunder-3', 'weapon3-2'), ('kim', 'fx4-light-6', None), ('kim', 'fx4-light-13', 'weapon2-2')],
    [('bang', 'fxwater-10', 'weapon4-3'), ('bang', 'fxwater-1', None), ('phong', 'fxwater-9', None), ('bang', 'fx3-ice-9', None), ('bang', 'fxwater-0', 'weapon2-3')],
    [('loi', 'fx4-thunder-11', None), ('lua', 'fxfire-8', None), ('lua', 'fx3-fire-7', None), ('kim', 'fx4-light-9', 'armor4-5'), ('huyet', 'fx3-dark-4', 'icon-quyen')],
    [('moc', 'fx4-nature-3', 'weapon4-4'), ('moc', 'fx4-nature-12', 'weapon3-4'), ('bang', 'fxwater-5', None), ('phong', 'fx3-ice-6', None), ('kim', 'fx4-light-8', 'weapon2-4')],
    [('phong', 'fx4-nature-1', 'weapon4-5'), ('phong', 'fx3-ice-2', None), ('huyet', 'fx4-nature-5', 'weapon2-5'), ('moc', 'fxwater-7', None), ('loi', 'fx4-thunder-5', 'weapon3-5')],
    [('mac', 'fxdark-1', 'weapon4-6'), ('huyet', 'fx3-dark-3', None), ('moc', 'ui4-8', 'weapon3-6'), ('mac', 'fx3-dark-15', None), ('mac', 'fxdark-14', 'weapon2-6')],
    [('kim', 'fx4-light-9', 'icon-ding'), ('moc', 'fx4-nature-9', 'item4-0')],
]


def sprite(name, size):
    px = np.array(Image.open(ASSETS / f'{name}.png').convert('RGBA'))
    # fragments of the neighbouring sprite at the edge of the sheet
    count, parts, stats, _ = cv2.connectedComponentsWithStats((px[:, :, 3] > 40).astype(np.uint8), connectivity=8)
    h, w = px.shape[:2]
    for i in range(1, count):
        x, y, pw, ph, area = stats[i]
        if area < h * w * 0.01 and (x == 0 or y == 0 or x + pw == w or y + ph == h): px[parts == i] = 0
    # the purple chroma key left on the outline
    r, g, b = (px[:, :, i].astype(int) for i in range(3))
    edge = cv2.dilate((px[:, :, 3] < 40).astype(np.uint8), np.ones((5, 5), np.uint8)) == 1
    px[edge & (r - g > 60) & (b - g > 60) & (abs(r - b) < 90)] = 0
    image = Image.fromarray(px); image = image.crop(image.getbbox())
    k = size / max(image.size)
    return image.resize((round(image.width * k), round(image.height * k)), Image.LANCZOS)


def tile(tone, effect, weapon):
    yy, xx = np.mgrid[0:CELL, 0:CELL]; far = np.hypot(xx - CELL * 0.5, yy - CELL * 0.45) / (CELL * 0.72)
    light = np.clip(1.15 - far, 0.12, 1)[..., None]
    out = Image.fromarray(np.dstack([(np.array(TONES[tone]) * light).astype(np.uint8), np.full((CELL, CELL), 255, np.uint8)]))
    art = sprite(effect, CELL * (1 if weapon else 0.94))
    if weapon: art = ImageEnhance.Brightness(art).enhance(0.82)
    out.alpha_composite(art, ((CELL - art.width) // 2, (CELL - art.height) // 2) if art.width <= CELL and art.height <= CELL else (0, 0))
    if weapon:
        w = sprite(weapon, CELL * 0.86); at = ((CELL - w.width) // 2, (CELL - w.height) // 2)
        shade = Image.new('RGBA', out.size); shade.paste((6, 10, 20, 210), at, w.split()[3])
        out.alpha_composite(shade.filter(ImageFilter.GaussianBlur(4))); out.alpha_composite(w, at)
    return out


def skills():
    sheet = Image.new('RGBA', (CELL * 5, CELL * len(ICONS)))
    for y, row in enumerate(ICONS):
        for x, icon in enumerate(row): sheet.paste(tile(*icon), (x * CELL, y * CELL))
    sheet.convert('RGB').save(OUT / 'chieu.webp', quality=84, method=6)


frame(); boss(); skills()
for f in sorted(OUT.iterdir()): print(f.name, f.stat().st_size // 1024, 'KB')
