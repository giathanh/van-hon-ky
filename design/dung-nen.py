"""Paints the ground of the ten maps beside Sơn Thôn into src/client/nen/<map>.webp, and nen.json: where the liquid is.
Run: python3 design/dung-nen.py [map ...]   (needs Pillow and numpy; the materials come from design/chat_lieu.py)

The page used to lay 64 px squares, so water, roads and snow met in straight steps. Here each region is a frayed mask."""
import json
import pathlib
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from chat_lieu import Canvas, cloth, grade

OUT = pathlib.Path(__file__).resolve().parent.parent / 'src/client/nen'
OUT.mkdir(exist_ok=True)
W, H = 1600, 1100
CELL = 50  # nen.json: one character per 50 px, '1' where the ground is liquid or missing


def soft_spots(c, colours, n=26, power=.2):
    for i in range(n):
        r = 90 + c.rnd() * 170
        c.tint(colours[i % len(colours)], c.rnd() * W, c.rnd() * H, r, r * .75, power)


def patches(c, tex, n, size, seed_box=(60, 60, W - 60, H - 60), rim=None):
    def draw(d):
        for _ in range(n):
            r = size * (.5 + c.rnd())
            c.blob(d, seed_box[0] + c.rnd() * (seed_box[2] - seed_box[0]), seed_box[1] + c.rnd() * (seed_box[3] - seed_box[1]), r, r * .7)
    c.lay(tex, c.mask(draw, 1.1, .7), rim=rim, rim_power=.3)


def crumbs(c, field, tones, low, high, n=500):
    """Loose stones or tufts along the edge of a road."""
    d = ImageDraw.Draw(c.im)
    ys, xs = np.nonzero((field > low) & (field < high))
    for i in (int(c.rnd() * len(xs)) for _ in range(min(n, len(xs)))):
        x, y, s = int(xs[i]), int(ys[i]), 2 + int(c.rnd() * 4)
        d.ellipse((x - s, y - s * .7 + 1, x + s, y + s * .7 + 2), fill=tones[0])
        d.ellipse((x - s, y - s * .7, x + s - 1, y + s * .7), fill=tones[1 + int(c.rnd() * (len(tones) - 1))])


def frame(c, colour, power=.55):
    edge = Image.new('L', (W, H), 255)
    ImageDraw.Draw(edge).rounded_rectangle((90, 80, W - 90, H - 80), 170, fill=0)
    c.im.paste(Image.new('RGB', (W, H), colour), (0, 0), edge.filter(ImageFilter.GaussianBlur(60)).point(lambda v: int(v * power)))


def night(seed, low, high, nebula):
    """Star field for the maps that float in space."""
    g = np.random.default_rng(seed)
    big = lambda cell: np.asarray(Image.fromarray(g.integers(0, 256, (H // cell + 2, W // cell + 2), 'uint8')).resize((W, H), Image.BICUBIC), float) / 255
    t = (big(260) * .6 + big(90) * .3 + big(30) * .1)[..., None]
    a, b, n = (np.array([int(x[i:i + 2], 16) for i in (1, 3, 5)], float) for x in (low, high, nebula))
    px = a + (b - a) * t + n * np.clip(t - .55, 0, 1) * 1.3
    im = Image.fromarray(px.clip(0, 255).astype('uint8'))
    d = ImageDraw.Draw(im)
    r = random.Random(seed)
    for _ in range(1500):
        x, y, v = r.randrange(W), r.randrange(H), r.randrange(120, 256)
        d.point((x, y), fill=(v, v, 255))
        if r.random() < .06:
            d.line((x - 3, y, x + 3, y), fill=(190, 210, 255)); d.line((x, y - 3, x, y + 3), fill=(190, 210, 255)); d.point((x, y), fill='#ffffff')
    return im


def edges(c, d, top=0, bottom=0, left=0, right=0, reach=46):
    """The outer rim of a floating map, wavy."""
    if top: d.rectangle((0, 0, W, top), fill=255)
    if bottom: d.rectangle((0, H - bottom, W, H), fill=255)
    if left: d.rectangle((0, 0, left, H), fill=255)
    if right: d.rectangle((W - right, 0, W, H), fill=255)
    for x, y in ((0, 0), (W, 0), (0, H), (W, H)):
        c.blob(d, x, y, 170 + reach, 130 + reach)


STONE = lambda *g: grade(cloth('stone'), *g)
CREAM = ('#6b5638', '#b39a6c', '#dcc592')
ROAD_WE = ((-40, 850), (120, 850), (300, 800), (470, 770), (640, 660), (800, 610))
ROAD_NE = ((800, 610), (940, 560), (1090, 470), (1230, 340), (1340, 260), (1450, 225), (1640, 200))


def sect():
    c = Canvas(grade(cloth('grass'), '#3d6b33', '#6e9a3c', '#a5bf52', .35), 'sect')
    soft_spots(c, ('#c7c65a', '#35663c'))
    patches(c, grade(cloth('leaves'), '#7a4a52', '#d08a92', '#f7cfd0', .1), 9, 46)  # fallen peach petals
    pond = c.mask(lambda d: (c.blob(d, 255, 860, 170, 84), c.blob(d, 1345, 880, 175, 88)), .35)
    wet = c.shore(pond, grade(cloth('water'), '#17706f', '#2ba79c', '#a6ead8', .4), grade(cloth('dirt'), '#a87c42', '#dcb476', '#f3dba4'), '#8d6a3c', '#eefcf4', '#10575c')
    way = c.mask(lambda d: (c.road(d, 58, (800, 90), (800, 330), (800, 610), (800, 860), (800, 1140)), c.road(d, 44, (-30, 606), (380, 612), (800, 606), (1230, 600), (1630, 606)),
                            c.road(d, 34, (800, 420), (1040, 400), (1250, 350), (1450, 300), (1630, 290)), d.rounded_rectangle((560, 300, 1040, 470), 60, fill=255), c.blob(d, 800, 606, 190, 118)), .5, .25)
    c.lay(grade(cloth('dirt'), '#7a6440', '#b7985e', '#dcc48a'), way, 74, rim='#33451f')
    c.lay(STONE(*CREAM), way, 128, rim='#4b3d28')
    crumbs(c, way, ('#4b4a30', '#b9a67c', '#d8c596', '#94845e'), 40, 84)
    frame(c, '#1f4a31')
    return c, wet


def battlefield():
    c = Canvas(grade(cloth('dirt'), '#6b4326', '#a8743c', '#d0a05a', .2), 'battlefield')
    soft_spots(c, ('#5c3626', '#d9a65c'), 30, .25)
    patches(c, cloth('leaves'), 20, 74, rim='#4a2b18')
    patches(c, grade(cloth('grass'), '#5e5a26', '#8d8434', '#b9aa4e', .1), 12, 60)
    scar = c.mask(lambda d: (c.road(d, 22, (330, 90), (300, 240), (360, 330), (250, 420)), c.road(d, 20, (1180, 1010), (1010, 930), (900, 960), (740, 900)), c.road(d, 18, (1330, 200), (1420, 330), (1370, 450))))
    gone = c.cliff(scar, grade(cloth('rock'), '#24140e', '#5c3a26', '#93643c'), Image.new('RGB', (W, H), '#1a0d0c'), 26, lip='#7c5128')
    way = c.mask(lambda d: (c.road(d, 40, (-30, 550), (100, 550), (330, 560), (560, 560), (800, 610), (1080, 760), (1300, 830), (1480, 850), (1640, 860)), c.road(d, 34, (800, 210), (790, 400), (800, 610))), .7, .5)
    c.lay(grade(cloth('dirt'), '#86592c', '#c8975a', '#ecc88c'), way, 84, rim='#4a2b18')
    c.lay(STONE('#5d4530', '#a3845c', '#cdb084'), way + c.wide * .5, 150)
    crumbs(c, way, ('#4a2f1c', '#a3845c', '#cdb084'), 30, 84)
    frame(c, '#3a1e16')
    return c, gone


def sea():
    c = Canvas(grade(cloth('dirt'), '#9c5f45', '#cf946a', '#efc79a'), 'sea')
    soft_spots(c, ('#8a3e3a', '#f3cf9e'), 28, .2)
    patches(c, grade(cloth('grass'), '#5b3a34', '#8c5548', '#bb7f62'), 10, 52)
    blood = c.mask(lambda d: (d.rectangle((0, 0, W, 86), fill=255), c.blob(d, 360, 90, 330, 120), c.blob(d, 1060, 70, 300, 90), d.rectangle((0, H - 92, W, H), fill=255),
                              c.blob(d, 1290, 1010, 330, 170), c.blob(d, 300, 1070, 260, 90), c.blob(d, 1640, 640, 190, 170)))
    wet = c.shore(blood, grade(cloth('water'), '#5e0f1f', '#a81f2c', '#f08a72'), grade(cloth('dirt'), '#b0765a', '#e3b088', '#f8dcb4'), '#7a2a2a', '#ffd9c8', '#3c0a18')
    way = c.mask(lambda d: c.road(d, 34, (-40, 850), (120, 850), (330, 800), (560, 700), (800, 620), (980, 500), (1180, 340), (1320, 250), (1450, 220), (1640, 210)), .8, .5)
    c.lay(STONE('#4c2c2c', '#94655a', '#c9a088'), way, 120, rim='#6a3530')
    crumbs(c, way, ('#4c2c2c', '#94655a', '#c9a088'), 30, 100)
    frame(c, '#3a0f1c', .35)
    return c, wet


def chutuoc():
    c = Canvas(grade(cloth('dirt'), '#3c1c18', '#7a3f2a', '#b0683c'), 'chutuoc')
    soft_spots(c, ('#2a1214', '#c0703c'), 30, .25)
    patches(c, grade(cloth('leaves'), '#5c1c12', '#b8401c', '#f39a3c', .25), 14, 62)
    lava = c.mask(lambda d: (c.road(d, 40, (-40, 130), (220, 190), (420, 130), (640, 150), (820, 90), (1100, 110), (1240, -40)), c.blob(d, 250, 180, 130, 66),
                             c.road(d, 34, (1640, 980), (1420, 960), (1200, 1010), (980, 980), (760, 1040), (640, 1140)), c.blob(d, 1390, 960, 140, 62)))
    hot = grade(cloth('water'), '#b02808', '#ff7a1c', '#ffe88a')
    wet = c.shore(lava, hot, grade(cloth('rock'), '#1c0c0c', '#4a241c', '#8a4a2c'), '#ff9a30', '#fff0a0', '#c43408')
    way = c.mask(lambda d: (c.road(d, 40, *ROAD_WE), c.road(d, 38, *ROAD_NE), c.blob(d, 800, 612, 170, 96)), .6, .4)
    c.lay(STONE('#3c2420', '#8c5c44', '#c79466'), way, 118, rim='#1c0c0c')
    crumbs(c, way, ('#1c0c0c', '#8c5c44', '#c79466'), 30, 96)
    frame(c, '#1c0a0c')
    return c, wet


def tuyetvuc():
    c = Canvas(grade(cloth('snow'), '#bfd1e4', '#e4ecf4', '#fffdf6'), 'tuyetvuc')
    soft_spots(c, ('#a9c4e0', '#fff4dc'), 26, .25)
    patches(c, grade(cloth('grass'), '#4c6a44', '#86985a', '#c3cd9a', .2), 9, 44)
    ice = c.mask(lambda d: (c.blob(d, 300, 330, 190, 96), c.blob(d, 1330, 930, 220, 92), c.road(d, 26, (1330, 930), (1120, 1010), (980, 980), (840, 1130))))
    wet = c.shore(ice, grade(cloth('water'), '#5f9dc4', '#a5d6ea', '#f4ffff'), grade(cloth('snow'), '#86a8ca', '#c3d8ea', '#eef6fb'), '#7fa6c8', '#ffffff', '#4a86b4')
    way = c.mask(lambda d: (c.road(d, 40, *ROAD_WE), c.road(d, 38, *ROAD_NE), c.blob(d, 800, 612, 160, 90)), .9, .8)
    c.lay(STONE('#5a6a80', '#9fadbd', '#d3dde6'), way, 124, rim='#7d97b5')
    c.lay(grade(cloth('snow'), '#b4cbe0', '#e8f0f6', '#ffffff'), c.wide + c.fine * .8 + 20, 104)  # drifts over the paving
    crumbs(c, way, ('#6f86a2', '#9fadbd', '#c5d2de'), 30, 90, 300)
    frame(c, '#5d82ad', .4)
    return c, wet


def space(name, seed, floor, moss, void, rock, lip, stone, pools=None):
    c = Canvas(floor, name)
    soft_spots(c, moss[1], 26, .22)
    patches(c, moss[0], 13, 58)
    wet = None
    if pools:
        wet = c.shore(c.mask(pools[0]), pools[1], pools[2], *pools[3])
    way = c.mask(lambda d: (c.road(d, 42, *ROAD_WE), c.road(d, 40, *ROAD_NE), c.blob(d, 800, 612, 180, 104)), .5, .35)
    c.lay(stone, way, 118, rim='#120c24')
    crumbs(c, way, ('#171030', *lip[1]), 30, 96, 420)
    rim = c.mask(lambda d: edges(c, d, 96, 70, 34, 34), .25, 1.0)
    gone = c.cliff(rim, rock, void, 66, lip=lip[0])
    return c, gone if wet is None else gone | wet


def thienvan():
    return space('thienvan', 3, grade(cloth('grass'), '#2c2456', '#514590', '#8d82cc'), (grade(cloth('leaves'), '#40306e', '#8a6cc0', '#e6c8ff'), ('#241c4c', '#8478d0')),
                 night(3, '#0c0a24', '#33246a', '#5a4a90'), grade(cloth('rock'), '#120e2c', '#3c3270', '#7a6cb4'), ('#8d82cc', ('#7a70b4', '#b4a8e0')), STONE('#3a3266', '#8278b0', '#c8c0e6'))


def lathien():
    return space('lathien', 5, grade(cloth('dirt'), '#1c2c54', '#3c5690', '#7c9acc'), (grade(cloth('grass'), '#1c4a62', '#3a8494', '#8ed8cc'), ('#141e44', '#6a90d0')),
                 night(5, '#050a20', '#1c3a72', '#3c6aa0'), grade(cloth('rock'), '#0a1230', '#2c4272', '#6484b8'), ('#7c9acc', ('#6c86b4', '#a8c0e6')), STONE('#283a64', '#7088b4', '#c0d2ee'))


def dongphugioi():
    pools = (lambda d: (d.ellipse((190, 250, 460, 400), fill=255), d.ellipse((1180, 880, 1450, 1010), fill=255)), grade(cloth('water'), '#3a2470', '#7a58c8', '#e8d0ff'),
             STONE('#3a2c50', '#8a7494', '#cdb8cc'), ('#4a3470', '#f4e4ff', '#241450'))
    return space('dongphugioi', 7, grade(cloth('stone'), '#3a2c4c', '#6a5680', '#94809c'), (grade(cloth('grass'), '#2c4a44', '#4c7a5c', '#94b47a'), ('#2c2040', '#d8b070')),
                 night(7, '#0e081c', '#3a2454', '#6a4a80'), grade(cloth('rock'), '#1a1028', '#4c3860', '#8c749c'), ('#94809c', ('#8a7494', '#c4aec4')), STONE('#5a4636', '#b8986a', '#ecd6a0'), pools)


def tiencuong():
    pools = (lambda d: (d.ellipse((180, 240, 480, 390), fill=255), d.ellipse((1150, 880, 1470, 1010), fill=255)), grade(cloth('water'), '#3a7a94', '#78c4cc', '#f4fff4'),
             grade(cloth('dirt'), '#b08a6a', '#e8c8a0', '#fff0d0'), ('#a07a64', '#ffffff', '#2c6480'))
    clouds = night(9, '#c8909c', '#ffe4c8', '#402020')
    return space('tiencuong', 9, grade(cloth('grass'), '#7a6a3a', '#b89c56', '#e8d08c', .15), (grade(cloth('leaves'), '#a04a5c', '#e08a94', '#ffd8d0', .1), ('#c87a7c', '#fff0b8')),
                 clouds, grade(cloth('rock'), '#6a3c40', '#b07c70', '#eec4a4'), ('#e8d08c', ('#d8b48c', '#f4dcb4')), STONE('#8a6a54', '#d8b894', '#fff0d4'), pools)


def dapthien():
    c = Canvas(night(11, '#070a1e', '#26305e', '#5a5a90'), 'dapthien')
    c.lay(grade(cloth('snow'), '#20285a', '#3c4a86', '#6a7cb8'), c.wide * 1.3 + c.fine * .4, 70, 9)  # cloud floor under the bridge
    # the bridge itself: nine worn spans of star stone, wide enough that nobody fights on thin air
    deck = c.mask(lambda d: (d.rectangle((-40, 330, W + 40, 960), fill=255), d.rounded_rectangle((560, 110, 1040, 420), 90, fill=255)), .35, .75)
    stone = STONE('#2c3056', '#6a74a6', '#b4c0e2')
    c.im.paste('#04060f', (0, 0), Image.fromarray(np.where(deck > 60, 150, 0).astype('uint8')).filter(ImageFilter.GaussianBlur(16)))
    under = c.im.copy()
    c.lay(stone, deck, 128)
    gone = c.cliff(-deck, grade(cloth('rock'), '#0a0e24', '#343e6c', '#7a88b8'), under, 74, -128, lip='#c8d4f4')
    path = c.mask(lambda d: (c.road(d, 54, (-40, 850), (120, 850), (330, 760), (560, 660), (800, 610), (1120, 600), (1640, 610)), c.road(d, 48, (800, 610), (790, 440), (800, 200))), .4, .3)
    c.lay(STONE('#6a5636', '#c4a468', '#fbe6ac'), path, 124, rim='#10142c')
    crumbs(c, path, ('#10142c', '#8c96c0', '#c4a468'), 30, 96)
    return c, gone


MAPS = dict(sect=sect, battlefield=battlefield, sea=sea, chutuoc=chutuoc, tuyetvuc=tuyetvuc, thienvan=thienvan, lathien=lathien, dongphugioi=dongphugioi, tiencuong=tiencuong, dapthien=dapthien)


def grid(gone):
    return [''.join('1' if gone[y:y + CELL, x:x + CELL].mean() > .5 else '0' for x in range(0, W, CELL)) for y in range(0, H, CELL)]


if __name__ == '__main__':
    record = OUT / 'nen.json'
    wet = json.loads(record.read_text()) if record.exists() else {}
    for name in sys.argv[1:] or MAPS:
        canvas, gone = MAPS[name]()
        canvas.im.save(OUT / f'{name}.webp', quality=80, method=6)
        wet[name] = grid(gone)
        print(name, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')
    record.write_text(json.dumps(dict(sorted(wet.items())), indent=1) + '\n')
