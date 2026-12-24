#!/usr/bin/env python3
"""Pixel Art Studio build script for Cửu Tiêu Tiên Cảnh — Nông Trại.

Source of truth for every farm sprite (crops, animals, product icons, soil, fence post).
Run from anywhere: python3 pixel-art/nong-trai/build.py
Outputs:
  - pixel-art/nong-trai/masters/<name>.png   (1x master PNGs)
  - pixel-art/nong-trai/preview.png          (labeled 4x contact sheet)
  - pixel-art/nong-trai/silhouettes.png      (silhouette readability sheet)
  - pixel-art/nong-trai/swatch.png           (palette swatch)
  - pixel-art/nong-trai/ingame-mock.png      (mock scene on real Sơn Thôn grass/dirt tones)
  - src/client/farm/<name>.png               (integer nearest-neighbor exports used by client)
"""
from __future__ import annotations

import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SKILL_SCRIPTS = Path.home() / ".agents/skills/pixel-art-studio/scripts"
sys.path.insert(0, str(SKILL_SCRIPTS))
from pixelstudio import Sprite, NEAREST  # noqa: E402

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
MASTERS = HERE / "masters"
OUT = ROOT / "src/client/farm"

# --- Shared warm 16-bit Sơn Thôn farm palette (hue-shifted ramps, zero near-duplicates) ---
OUTLINE = "#1e1016"   # cool dark plum-brown (selout & silhouette)
SPEC = "#fffdf0"      # crisp warm specular glint

# Earth / soil / wood (cool shadow -> warm sunlit highlight)
SOIL_0, SOIL_1, SOIL_2, SOIL_3, SOIL_4 = "#3c2118", "#57321f", "#7a4a2b", "#a36d3e", "#cf9961"
WOOD_0, WOOD_1, WOOD_2, WOOD_3 = "#422419", "#6e4026", "#a36a3b", "#d19b5e"

# Foliage / cabbage / husks
LEAF_0, LEAF_1, LEAF_2, LEAF_3, LEAF_4 = "#193826", "#29602e", "#499433", "#7ec444", "#c5eb73"

# Gold / rice / corn / brass bell
GOLD_0, GOLD_1, GOLD_2, GOLD_3 = "#734218", "#b87a20", "#eab633", "#ffe878"

# Carrot orange
CAR_0, CAR_1, CAR_2, CAR_3 = "#7d2c18", "#c75220", "#f2882a", "#ffc25e"

# Pig / snout / udder
PIG_0, PIG_1, PIG_2, PIG_3 = "#783244", "#be5b6e", "#eb93a4", "#fccad2"

# Pork meat
MEAT_0, MEAT_1, MEAT_2 = "#661b2a", "#b83a44", "#e66b6e"

# Cream / cow / goat / milk
CREAM_0, CREAM_1, CREAM_2, CREAM_3 = "#6b6169", "#a39991", "#d6ccb8", "#eee5d1"

# Cow patches / dark hooves / horns
SPOT_0, SPOT_1, SPOT_2 = "#3b231b", "#6e4128", "#ba965f"

# Collar & milk label accents
TEAL_0, TEAL_1, TEAL_2 = "#1f4a63", "#3d82a3", "#90cbe0"
RED_0, RED_1 = "#6e1f24", "#bd3c30"

PALETTE = [
    OUTLINE, SPEC,
    SOIL_0, SOIL_1, SOIL_2, SOIL_3, SOIL_4,
    WOOD_0, WOOD_1, WOOD_2, WOOD_3,
    LEAF_0, LEAF_1, LEAF_2, LEAF_3, LEAF_4,
    GOLD_0, GOLD_1, GOLD_2, GOLD_3,
    CAR_0, CAR_1, CAR_2, CAR_3,
    PIG_0, PIG_1, PIG_2, PIG_3,
    MEAT_0, MEAT_1, MEAT_2,
    CREAM_0, CREAM_1, CREAM_2, CREAM_3,
    SPOT_0, SPOT_1, SPOT_2,
    TEAL_0, TEAL_1, TEAL_2,
    RED_0, RED_1,
]


def new(w: int, h: int) -> Sprite:
    return Sprite(w, h, palette=PALETTE, snap=True)


def px(s: Sprite, x: int, y: int, c: str):
    if 0 <= x < s.w and 0 <= y < s.h:
        s.px(x, y, c)


def put_pixels(s: Sprite, ox: int, oy: int, rows: list[str], key: dict[str, str], flip_x: bool = False):
    w = max((len(r) for r in rows), default=0)
    for dy, row in enumerate(rows):
        for dx, ch in enumerate(row):
            c = key.get(ch)
            if not c:
                continue
            tx = ox + (w - 1 - dx if flip_x else dx)
            px(s, tx, oy + dy, c)


def stamp_crop_sheet(draw_one, h: int = 44, foot_rows: tuple[int, int] = (18, 36)) -> Sprite:
    """Place 6 plants (2 neat rows of 3) aligned cleanly with the 2 raised soil ridges."""
    s = new(58, h)
    xs_back = [12, 29, 46]
    xs_front = [11, 29, 47]
    for i, cx in enumerate(xs_back):
        draw_one(s, cx, foot_rows[0], flip=(i % 2 == 1), variant=i)
    for i, cx in enumerate(xs_front):
        draw_one(s, cx, foot_rows[1], flip=(i % 2 == 0), variant=i + 3)
    return s


def shadow_pad(s: Sprite, cx: int, fy: int, rx: int = 5):
    for dx in range(-rx, rx + 1):
        px(s, cx + dx, fy + 1, SOIL_0)
    for dx in range(-rx + 1, rx):
        px(s, cx + dx, fy, SOIL_0)


# ---------------- CROPS ----------------

def draw_mam(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    shadow_pad(s, cx, fy, rx=4)
    art = [
        ".hH..HH.",
        "hHLl.HLh",
        ".lLlLLh.",
        "..oLlo..",
        "...Lo...",
        "...oo...",
    ]
    if variant % 3 == 1:
        art = [
            "..HH..l.",
            ".HLhlLLl",
            "..hLLlL.",
            "..oLlo..",
            "...Lo...",
            "...oo...",
        ]
    key = {"o": OUTLINE, "l": LEAF_1, "L": LEAF_2, "H": LEAF_3, "h": LEAF_4}
    put_pixels(s, cx - 4, fy - 5, art, key, flip_x=flip)
    px(s, cx - 2, fy + 1, SOIL_2)


def draw_rau_lon(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    shadow_pad(s, cx, fy, rx=6)
    art = [
        "...hHHl...",
        "..hHLLll..",
        ".HHLLlLLl.",
        "hHLlHHlLLo",
        "HLLlHLlLlo",
        "lLllLLlllo",
        ".ollllllo.",
        "..oooooo..",
    ]
    key = {"o": OUTLINE, "l": LEAF_1, "L": LEAF_2, "H": LEAF_3, "h": LEAF_4}
    put_pixels(s, cx - 5, fy - 7, art, key, flip_x=flip)


def draw_rau_chin(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    shadow_pad(s, cx, fy, rx=7)
    # Lush ripe cabbage with bright pale-lime curly heart wrapped in ruffled emerald outer leaves
    art = [
        "....oHHHo....",
        "..oHHhhhHHo..",
        ".oHhhLLhhLLo.",
        "oHLhHHLLhLllo",
        "oHhHLhLLhlllo",
        "oLLhLHHLLLLoo",
        "olLLlLLllLlo.",
        ".olLllllLLo..",
        "..oolllloo...",
        "...oooooo....",
    ]
    key = {"o": OUTLINE, "l": LEAF_0, "L": LEAF_1, "H": LEAF_2, "h": LEAF_3}
    put_pixels(s, cx - 6, fy - 9, art, key, flip_x=flip)
    # Crisp bright cabbage heart highlight cluster
    hx = cx - 2 if not flip else cx - 1
    for dx, dy, c in [
        (0, -8, LEAF_4), (1, -8, LEAF_4), (2, -8, LEAF_4),
        (-1, -7, LEAF_4), (0, -7, LEAF_4), (1, -7, LEAF_4), (2, -7, LEAF_3),
        (-2, -6, LEAF_4), (-1, -6, LEAF_3),
    ]:
        px(s, hx + dx, fy + dy, c)


def draw_carot_lon(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    shadow_pad(s, cx, fy, rx=5)
    art = [
        "..h...H...",
        ".hH..hHL..",
        ".HL.hHLl..",
        "..LLHLll.l",
        "...LLLllLl",
        "lL..LLlllo",
        ".olLLlllo.",
        "..oLlllo..",
        "...oooo...",
    ]
    key = {"o": OUTLINE, "l": LEAF_1, "L": LEAF_2, "H": LEAF_3, "h": LEAF_4}
    put_pixels(s, cx - 5, fy - 8, art, key, flip_x=flip)


def draw_carot_chin(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    shadow_pad(s, cx, fy, rx=6)
    art = [
        "..h...H..l.",
        ".hH..hH.lL.",
        ".HLL.HLlLl.",
        "..lLLLLllo.",
        "...oLLllo..",
        "..oWCCcco..",
        ".oWWCCccCo.",
        ".oWCCCcccO.",
        "..sSCCCCss.",
        "..osssssso.",
    ]
    key = {
        "o": OUTLINE,
        "l": LEAF_1, "L": LEAF_2, "H": LEAF_3, "h": LEAF_4,
        "W": CAR_3, "C": CAR_2, "c": CAR_1, "O": CAR_0,
        "s": SOIL_1, "S": SOIL_2,
    }
    put_pixels(s, cx - 5, fy - 9, art, key, flip_x=flip)
    px(s, cx - 3, fy, SOIL_3)


def draw_lua_lon(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    shadow_pad(s, cx, fy, rx=5)
    art = [
        "h...h.....h.",
        "HL..H....HL.",
        ".HL.HL..HLl.",
        ".lLlHLlHLl..",
        "..lLLlLLll..",
        "..olLLlllo..",
        "...oLLllo...",
        "...olLLlo...",
        "....olLo....",
        "....oooo....",
    ]
    key = {"o": OUTLINE, "l": LEAF_1, "L": LEAF_2, "H": LEAF_3, "h": LEAF_4}
    put_pixels(s, cx - 6, fy - 9, art, key, flip_x=flip)


def draw_lua_chin(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    """Lush golden rice paddy clump: airy green-gold stems crowned with drooping golden grain ears."""
    shadow_pad(s, cx, fy, rx=6)
    art = [
        "...gGG...GGg...",
        ".gGYgG..gGgYGg.",
        "gGYg..Y..g..GYg",
        "gGo..GYY.G...Gg",
        ".o..H.YG.H...o.",
        "...hH.HL.H.....",
        "...HL.HL.HL....",
        "....H.HL.l.....",
        "....lLHLlL.....",
        "....olLLlo.....",
        ".....oLLo......",
        ".....oooo......",
    ]
    key = {
        "o": OUTLINE,
        "l": LEAF_1, "L": LEAF_2, "H": LEAF_3, "h": LEAF_4,
        "g": GOLD_0, "G": GOLD_2, "Y": GOLD_3,
    }
    put_pixels(s, cx - 7, fy - 11, art, key, flip_x=flip)


def draw_bap_lon(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    shadow_pad(s, cx, fy, rx=5)
    art = [
        ".....hH.....",
        ".....HL.....",
        ".hhH.HL.....",
        "hHLLlHL.HH..",
        "lLllLHLlHHL.",
        ".oollHLllLL.",
        "...ooHLlloo.",
        "....oHLlo...",
        "....olLlo...",
        "....olLlo...",
        "....olLlo...",
        ".....ooo....",
    ]
    key = {"o": OUTLINE, "l": LEAF_1, "L": LEAF_2, "H": LEAF_3, "h": LEAF_4}
    put_pixels(s, cx - 6, fy - 11, art, key, flip_x=flip)


def draw_bap_chin(s: Sprite, cx: int, fy: int, flip: bool = False, variant: int = 0):
    """Tall tasseled cornstalk with prominent plump golden cob peeking out of green husk."""
    shadow_pad(s, cx, fy, rx=6)
    art = [
        "....g..Y..g...",
        "....gG.Y.Gg...",
        ".....gHLg.....",
        ".hhH.oHLo.....",
        "hHLLloHLl.HH..",
        "lLllloYYGoHLL.",
        ".oooolGYGoLLo.",
        "...ooHYYgoLo..",
        "....oHGGgLo...",
        "...hLLGggLlo..",
        "..hLLlLLllo...",
        "..ooolLlloo...",
        ".....oLlo.....",
        ".....oLlo.....",
        ".....olLo.....",
        "......oo......",
    ]
    key = {
        "o": OUTLINE,
        "l": LEAF_1, "L": LEAF_2, "H": LEAF_3, "h": LEAF_4,
        "g": GOLD_0, "G": GOLD_2, "Y": GOLD_3,
    }
    put_pixels(s, cx - 7, fy - 15, art, key, flip_x=flip)


# ---------------- ANIMALS (facing right, warm top-left sunlight, NO baked shadow slab) ----------------

def draw_heo() -> Sprite:
    s = new(38, 28)
    # Far legs (darker pink-brown)
    s.rect(12, 18, 15, 24, PIG_0)
    s.rect(24, 18, 27, 24, PIG_0)
    # Curly tail on left
    for tx, ty, c in [
        (5, 11, PIG_1), (4, 10, PIG_2), (4, 9, PIG_3), (5, 8, PIG_3), (6, 9, PIG_2), (6, 12, PIG_1),
    ]:
        px(s, tx, ty, c)
    # Body silhouette (shifted-shape cel shading)
    s.ellipse(6, 7, 28, 20, PIG_1)
    s.ellipse(6, 7, 27, 18, PIG_2, only="opaque")
    s.ellipse(8, 7, 24, 14, PIG_3, only="opaque")
    # Head mass on right
    s.ellipse(21, 5, 34, 18, PIG_1)
    s.ellipse(21, 5, 33, 16, PIG_2, only="opaque")
    s.ellipse(22, 6, 31, 12, PIG_3, only="opaque")
    # Back ear
    s.polygon([(22, 2), (26, 5), (22, 7)], PIG_1)
    px(s, 23, 4, PIG_2)
    # Near legs + dark trotters
    s.rect(9, 18, 12, 23, PIG_2)
    s.rect(10, 18, 11, 21, PIG_3)
    s.rect(9, 23, 12, 24, SPOT_0)
    s.rect(21, 18, 24, 23, PIG_2)
    s.rect(22, 18, 23, 21, PIG_3)
    s.rect(21, 23, 24, 24, SPOT_0)
    # Far leg hooves
    s.rect(12, 23, 15, 24, SPOT_0)
    s.rect(24, 23, 27, 24, SPOT_0)
    # Front ear (cute flop forward)
    s.polygon([(27, 3), (32, 4), (30, 8), (27, 7)], PIG_2)
    px(s, 28, 4, PIG_3)
    px(s, 29, 4, PIG_3)
    # Plump snout on right edge
    s.ellipse(30, 10, 36, 16, PIG_1)
    s.ellipse(30, 10, 35, 14, PIG_2, only="opaque")
    px(s, 31, 11, PIG_3)
    px(s, 32, 11, PIG_3)
    px(s, 32, 13, PIG_0)
    px(s, 34, 13, PIG_0)
    # Crisp eye + white glint + rosy cheek + tiny smile
    s.rect(27, 9, 28, 10, OUTLINE)
    px(s, 27, 9, SPEC)
    px(s, 25, 12, PIG_1)
    px(s, 26, 12, PIG_1)
    px(s, 29, 16, PIG_0)
    # Outer crisp colored outline
    s.outline(OUTLINE, where="outside")
    # Warm selout lift on lit back ridge
    for x in range(11, 20):
        if s.get(x, 6) == OUTLINE and s.get(x, 7) != (0, 0, 0, 0):
            px(s, x, 6, PIG_0)
    return s


def draw_de() -> Sprite:
    s = new(42, 36)
    # Far legs (cool shaded cream)
    s.rect(12, 22, 14, 30, CREAM_0)
    s.rect(24, 22, 26, 30, CREAM_0)
    # Fluffy tail tip left
    s.polygon([(4, 15), (9, 13), (9, 18), (6, 19)], CREAM_2)
    px(s, 6, 15, CREAM_3)
    # Torso (shifted-shape cel shading)
    s.ellipse(7, 13, 29, 24, CREAM_1)
    s.ellipse(7, 13, 28, 22, CREAM_2, only="opaque")
    s.ellipse(9, 13, 25, 18, CREAM_3, only="opaque")
    # Swept curved horns with clear gap between them so the goat silhouette reads cleanly
    for hx, hy, c in [
        (27, 6, SPOT_2), (26, 4, SPOT_2), (25, 3, SPOT_2), (23, 2, SPOT_1), (22, 3, SPOT_1),
        (31, 6, SPOT_2), (31, 4, SPOT_2), (30, 2, CREAM_3), (28, 1, SPOT_2), (27, 1, SPOT_1),
    ]:
        px(s, hx, hy, c)
    # 1px thickness on horn bases
    px(s, 26, 5, SPOT_1)
    px(s, 30, 5, SPOT_1)
    # Neck + chest leading smoothly up to head
    s.polygon([(21, 15), (27, 8), (33, 12), (28, 22)], CREAM_2)
    s.polygon([(22, 15), (27, 9), (30, 12), (26, 19)], CREAM_3, only="opaque")
    # Blue collar + golden brass bell
    s.line(23, 17, 29, 20, TEAL_1)
    s.line(23, 18, 29, 21, TEAL_0)
    px(s, 28, 21, GOLD_2)
    px(s, 29, 21, GOLD_3)
    px(s, 28, 22, GOLD_1)
    px(s, 29, 22, GOLD_2)
    # Floppy ear behind horn
    s.polygon([(24, 9), (19, 10), (19, 12), (24, 12)], CREAM_1)
    px(s, 21, 10, CREAM_2)
    px(s, 22, 10, CREAM_2)
    # Goat head facing right
    s.ellipse(26, 6, 38, 15, CREAM_1)
    s.ellipse(26, 6, 37, 13, CREAM_2, only="opaque")
    s.ellipse(27, 6, 35, 11, CREAM_3, only="opaque")
    # Slender muzzle pointing right
    s.rect(35, 10, 39, 14, CREAM_2)
    s.rect(35, 10, 38, 12, CREAM_3)
    px(s, 38, 12, SPOT_0)
    px(s, 36, 14, CREAM_1)
    # Cute beard/goatee under chin
    s.polygon([(33, 15), (36, 15), (35, 20), (33, 19)], CREAM_1)
    px(s, 34, 16, CREAM_2)
    # Near legs + dark hooves
    s.rect(9, 22, 11, 29, CREAM_2)
    s.rect(9, 22, 10, 27, CREAM_3)
    s.rect(9, 29, 11, 31, SPOT_0)
    s.rect(21, 22, 23, 29, CREAM_2)
    s.rect(21, 22, 22, 27, CREAM_3)
    s.rect(21, 29, 23, 31, SPOT_0)
    # Far leg hooves
    s.rect(12, 29, 14, 30, SPOT_0)
    s.rect(24, 29, 26, 30, SPOT_0)
    # Eye + glint
    s.rect(31, 9, 32, 10, OUTLINE)
    px(s, 31, 9, SPEC)
    # Subtle cream wool contour tufts
    px(s, 13, 16, CREAM_1)
    px(s, 14, 16, CREAM_1)
    px(s, 18, 19, CREAM_1)
    px(s, 19, 19, CREAM_1)
    # Crisp dark outline
    s.outline(OUTLINE, where="outside")
    return s


def draw_bo() -> Sprite:
    s = new(56, 44)
    # Tail + dark tuft on left
    s.line(7, 15, 4, 24, CREAM_1)
    s.line(8, 15, 5, 24, CREAM_2)
    s.ellipse(3, 24, 7, 29, SPOT_0)
    px(s, 4, 25, SPOT_1)
    # Far legs (cool shaded)
    s.rect(15, 26, 19, 37, CREAM_0)
    s.rect(32, 26, 36, 37, CREAM_0)
    # Torso mass
    s.ellipse(7, 12, 41, 31, CREAM_1)
    s.ellipse(7, 12, 40, 29, CREAM_2, only="opaque")
    s.ellipse(9, 12, 37, 23, CREAM_3, only="opaque")
    # Warm chestnut-brown cow patches
    s.ellipse(12, 12, 22, 21, SPOT_1, only="opaque")
    s.ellipse(12, 12, 20, 17, SPOT_2, only="opaque")
    s.ellipse(27, 12, 36, 20, SPOT_1, only="opaque")
    s.ellipse(28, 12, 34, 16, SPOT_2, only="opaque")
    s.ellipse(19, 22, 26, 28, SPOT_1, only="opaque")
    # Pink udder tucked slightly further back so legs read cleanly
    s.ellipse(21, 29, 26, 33, PIG_1)
    s.ellipse(22, 29, 25, 31, PIG_2, only="opaque")
    # Near legs + dark hooves
    s.rect(10, 25, 14, 36, CREAM_2)
    s.rect(10, 25, 12, 33, CREAM_3)
    s.rect(10, 36, 14, 38, SPOT_0)
    s.rect(27, 26, 31, 36, CREAM_2)
    s.rect(27, 26, 29, 33, CREAM_3)
    s.rect(27, 36, 31, 38, SPOT_0)
    # Far leg hooves
    s.rect(15, 36, 19, 38, SPOT_0)
    s.rect(32, 36, 36, 38, SPOT_0)
    # Curved ivory-tan horns (saves palette bloat vs gold)
    s.polygon([(38, 7), (35, 3), (38, 2), (41, 7)], SPOT_2)
    s.polygon([(47, 7), (50, 3), (47, 2), (45, 7)], SPOT_2)
    px(s, 36, 3, CREAM_3)
    px(s, 48, 3, CREAM_3)
    # Gently drooping brown ears
    s.polygon([(36, 9), (31, 11), (32, 14), (37, 13)], SPOT_1)
    s.polygon([(48, 9), (53, 11), (52, 14), (47, 13)], SPOT_1)
    # Red collar + golden brass cowbell
    s.rect(37, 24, 46, 26, RED_1)
    s.rect(37, 26, 46, 26, RED_0)
    s.rect(40, 26, 44, 31, GOLD_2)
    s.rect(41, 26, 43, 29, GOLD_3)
    s.rect(40, 30, 44, 31, GOLD_0)
    # Broad square-cute cow head (3/4 front-right facing)
    s.ellipse(35, 7, 49, 25, CREAM_1)
    s.ellipse(35, 7, 48, 23, CREAM_2, only="opaque")
    s.ellipse(36, 7, 46, 19, CREAM_3, only="opaque")
    # Brown forehead blaze patch
    s.ellipse(39, 7, 45, 14, SPOT_1, only="opaque")
    s.ellipse(40, 7, 44, 11, SPOT_2, only="opaque")
    # Soft pink broad muzzle
    s.ellipse(36, 17, 49, 25, PIG_1)
    s.ellipse(36, 17, 48, 23, PIG_2, only="opaque")
    s.ellipse(38, 17, 45, 20, PIG_3, only="opaque")
    px(s, 39, 21, PIG_0)
    px(s, 45, 21, PIG_0)
    # Eyes + crisp glints
    s.rect(38, 14, 39, 15, OUTLINE)
    px(s, 38, 14, SPEC)
    s.rect(45, 14, 46, 15, OUTLINE)
    px(s, 45, 14, SPEC)
    # Crisp dark outline
    s.outline(OUTLINE, where="outside")
    return s


# ---------------- ENVIRONMENT ----------------

def draw_coc() -> Sprite:
    s = new(14, 24)
    s.polygon([(4, 4), (7, 1), (10, 4), (10, 22), (4, 22)], WOOD_1)
    s.rect(4, 4, 6, 22, WOOD_2)
    s.rect(4, 5, 4, 21, WOOD_3)
    s.line(7, 5, 7, 19, WOOD_0)
    s.line(9, 7, 9, 16, WOOD_0)
    px(s, 5, 3, WOOD_3)
    px(s, 6, 2, WOOD_3)
    px(s, 7, 2, WOOD_2)
    px(s, 8, 3, WOOD_1)
    s.outline(OUTLINE, where="outside")
    return s


def draw_soil() -> Sprite:
    """Cozy tilled garden bed (64x48 1x master -> 128x96 @ 2x) with 2 broad raised planting rows."""
    s = new(64, 48)
    s.rect(2, 2, 61, 45, SOIL_0)
    s.ellipse(2, 2, 8, 8, SOIL_0)
    s.ellipse(55, 2, 61, 8, SOIL_0)
    s.ellipse(2, 39, 8, 45, SOIL_0)
    s.ellipse(55, 39, 61, 45, SOIL_0)
    # Base loam trough
    s.rect(4, 4, 59, 43, SOIL_1)
    # Outer beveled rim
    s.line(5, 4, 58, 4, SOIL_3)
    s.line(4, 5, 4, 42, SOIL_3)
    s.line(5, 43, 58, 43, SOIL_0)
    s.line(59, 5, 59, 42, SOIL_0)
    # 2 wide raised planting mounds aligned EXACTLY with the 2 rows of crops!
    # In farm.ts crops anchor at bottom of soil bed (y=44 of 48) with feet at y=18 & y=36
    # Wait: crops are 58x44 centered on bed -> foot y = 4 + 18 = 22 and 4 + 36 = 40 (minus 2px bottom pad)
    for top, bot in [(9, 22), (27, 40)]:
        s.rect(6, top, 57, bot, SOIL_2)
        s.line(7, top, 56, top, SOIL_3)
        s.line(7, top + 1, 56, top + 1, SOIL_3)
        s.line(6, bot, 57, bot, SOIL_0)
        # Subtle mid-ridge highlight furrow
        mid = (top + bot) // 2
        s.line(8, mid, 55, mid, SOIL_3)
    # Subtle clod & pebble texture (deterministic via seed)
    s.noise(7, 9, 56, 40, SOIL_3, density=0.05, seed=11, only=SOIL_2)
    s.noise(7, 9, 56, 40, SOIL_1, density=0.06, seed=29, only=SOIL_2)
    for cx, cy in [(14, 12), (41, 14), (26, 30), (49, 32), (12, 33)]:
        px(s, cx, cy, SOIL_4)
    # Rounded natural worn corners
    for x, y in [(2, 2), (61, 2), (2, 45), (61, 45)]:
        s.px(x, y, None)
    return s


# ---------------- ITEM ICONS (24x24 true-pixel masters -> 72x72 @ 3x) ----------------

def draw_i_rau() -> Sprite:
    s = new(24, 24)
    # Scalloped ruffled outer cabbage leaves for unmistakable veggie silhouette
    s.ellipse(2, 6, 11, 20, LEAF_1)
    s.ellipse(12, 6, 21, 20, LEAF_1)
    s.ellipse(5, 3, 18, 21, LEAF_0)
    s.ellipse(3, 7, 10, 19, LEAF_2, only="opaque")
    s.ellipse(13, 7, 20, 19, LEAF_2, only="opaque")
    # Crisp bright leafy inner dome
    s.ellipse(6, 4, 17, 16, LEAF_2)
    s.ellipse(6, 4, 16, 14, LEAF_3, only="opaque")
    s.ellipse(7, 5, 13, 11, LEAF_4, only="opaque")
    # Little top leaf notches (breaks smooth ball outline!)
    px(s, 3, 11, LEAF_3)
    px(s, 20, 11, LEAF_2)
    # Central pale rib + diagonal leaf veins
    s.line(11, 19, 11, 10, LEAF_4)
    s.line(12, 19, 12, 12, LEAF_3)
    s.line(11, 16, 7, 13, LEAF_3)
    s.line(12, 15, 16, 12, LEAF_2)
    s.outline(OUTLINE, where="outside")
    return s


def draw_i_carot() -> Sprite:
    s = new(24, 24)
    s.polygon([(14, 8), (15, 2), (18, 2), (17, 7)], LEAF_2)
    s.polygon([(16, 8), (20, 3), (22, 6), (17, 10)], LEAF_3)
    s.polygon([(12, 8), (10, 3), (13, 2), (15, 7)], LEAF_3)
    px(s, 11, 4, LEAF_4)
    px(s, 20, 4, LEAF_4)
    s.polygon([(4, 20), (11, 7), (17, 12), (7, 21)], CAR_1)
    s.polygon([(4, 19), (11, 7), (14, 10), (5, 20)], CAR_2, only="opaque")
    s.line(6, 17, 12, 8, CAR_3)
    s.line(7, 16, 11, 10, CAR_3)
    s.line(10, 12, 13, 14, CAR_0)
    s.line(7, 16, 9, 18, CAR_0)
    s.outline(OUTLINE, where="outside")
    return s


def draw_i_lua() -> Sprite:
    """Unmistakable tied sheaf of 3 curving golden rice stalks heavy with grain."""
    s = new(24, 24)
    # 3 fanned golden straw stems at bottom
    s.line(9, 21, 11, 12, GOLD_2)
    s.line(12, 21, 12, 10, GOLD_1)
    s.line(15, 21, 13, 12, GOLD_1)
    # Left arching rice stalk & drooping grain ear
    s.line(11, 12, 8, 6, GOLD_2)
    s.line(8, 6, 4, 8, GOLD_2)
    for gx, gy, c in [
        (7, 5, GOLD_3), (6, 5, GOLD_2), (5, 6, GOLD_3), (4, 7, GOLD_2),
        (6, 7, GOLD_1), (5, 8, GOLD_1), (3, 9, GOLD_1), (4, 10, GOLD_0),
    ]:
        s.rect(gx, gy, gx + 1, gy + 1, c)
    # Right arching rice stalk & drooping grain ear
    s.line(13, 12, 16, 6, GOLD_1)
    s.line(16, 6, 20, 8, GOLD_1)
    for gx, gy, c in [
        (15, 5, GOLD_2), (16, 5, GOLD_3), (17, 6, GOLD_2), (18, 7, GOLD_2),
        (17, 8, GOLD_1), (19, 8, GOLD_1), (19, 9, GOLD_0),
    ]:
        s.rect(gx, gy, gx + 1, gy + 1, c)
    # Tall center arching rice stalk & plump drooping ear
    s.line(12, 11, 12, 3, GOLD_2)
    s.line(12, 3, 15, 4, GOLD_3)
    for gx, gy, c in [
        (11, 2, GOLD_3), (12, 2, SPEC), (13, 3, GOLD_3), (14, 3, GOLD_2),
        (10, 4, GOLD_2), (11, 5, GOLD_1), (13, 5, GOLD_2), (12, 7, GOLD_1),
    ]:
        s.rect(gx, gy, gx + 1, gy + 1, c)
    # Crimson ribbon tie around waist
    s.rect(9, 14, 15, 16, RED_1)
    s.rect(9, 16, 15, 16, RED_0)
    px(s, 10, 14, PIG_2)
    # Ribbon tail knot
    px(s, 16, 15, RED_1)
    px(s, 16, 17, RED_0)
    s.outline(OUTLINE, where="outside")
    return s


def draw_i_bap() -> Sprite:
    s = new(24, 24)
    s.ellipse(6, 2, 17, 17, GOLD_1)
    s.ellipse(6, 2, 16, 15, GOLD_2, only="opaque")
    s.ellipse(7, 3, 13, 13, GOLD_3, only="opaque")
    for y in (5, 8, 11, 14):
        for x in (8, 11, 14):
            if s.get(x, y) != (0, 0, 0, 0):
                px(s, x + 1, y, GOLD_0)
    px(s, 9, 4, SPEC)
    px(s, 9, 7, SPEC)
    s.polygon([(5, 10), (7, 21), (12, 21), (11, 16)], LEAF_1)
    s.polygon([(5, 10), (8, 17), (10, 20), (7, 19)], LEAF_3, only="opaque")
    s.polygon([(18, 10), (16, 21), (11, 21), (12, 16)], LEAF_2)
    s.polygon([(11, 16), (13, 21), (16, 19), (17, 11)], LEAF_1, only="opaque")
    s.rect(10, 19, 13, 21, LEAF_0)
    s.outline(OUTLINE, where="outside")
    return s


def draw_thit_heo() -> Sprite:
    s = new(24, 24)
    # Generous juicy pork chop filling the icon slot nicely
    s.ellipse(2, 4, 21, 20, PIG_3)
    s.ellipse(3, 5, 20, 19, CREAM_3, only="opaque")
    s.ellipse(4, 6, 19, 18, MEAT_0)
    s.ellipse(4, 6, 18, 17, MEAT_1, only="opaque")
    s.ellipse(5, 6, 16, 13, MEAT_2, only="opaque")
    # Crisp round bone + marrow dot
    s.ellipse(7, 9, 11, 13, SPEC)
    s.ellipse(8, 10, 10, 12, CREAM_3, only="opaque")
    px(s, 9, 11, PIG_1)
    # Marbled fat highlight streaks
    s.line(13, 9, 17, 11, PIG_3)
    s.line(11, 14, 16, 15, PIG_3)
    s.outline(OUTLINE, where="outside")
    return s


def draw_milk_bottle(cap_dark: str, cap_mid: str, cap_light: str) -> Sprite:
    s = new(24, 24)
    s.rect(8, 4, 15, 8, TEAL_2)
    s.rect(6, 9, 17, 20, TEAL_2)
    s.ellipse(6, 7, 17, 12, TEAL_2)
    s.ellipse(6, 18, 17, 21, TEAL_2)
    s.rect(7, 10, 16, 19, CREAM_2)
    s.rect(7, 10, 14, 18, CREAM_3)
    s.rect(9, 6, 14, 9, TEAL_1)
    px(s, 10, 7, SPEC)
    s.rect(7, 13, 16, 16, cap_mid)
    s.rect(7, 16, 16, 16, cap_dark)
    px(s, 11, 14, SPEC)
    px(s, 12, 14, SPEC)
    s.rect(7, 2, 16, 5, cap_dark)
    s.rect(7, 2, 15, 4, cap_mid)
    s.rect(8, 2, 12, 3, cap_light)
    s.line(8, 10, 8, 18, SPEC)
    s.outline(OUTLINE, where="outside")
    return s


def draw_ga(old: bool = False) -> Sprite:
    """Cute plump farm hen facing right. Old hen (`old=True`) is dusty silver-gray with droopy comb."""
    s = new(32, 28)
    b0 = CREAM_0 if old else SPOT_1
    b1 = CREAM_1 if old else GOLD_1
    b2 = CREAM_2 if old else GOLD_2
    b3 = CREAM_3 if old else GOLD_3
    wing_d = SPOT_0 if old else WOOD_1
    wing_m = CREAM_0 if old else GOLD_1
    comb_d = PIG_0 if old else RED_0
    comb_m = PIG_1 if old else RED_1
    # Tiny orange legs & claws
    s.line(12, 20, 12, 24, CAR_1)
    s.line(18, 20, 18, 24, CAR_1)
    s.line(11, 24, 14, 24, CAR_1)
    s.line(17, 24, 20, 24, CAR_1)
    # Tail feathers on left (droop slightly when old)
    if old:
        s.polygon([(4, 12), (9, 11), (10, 16), (6, 17)], b0)
        px(s, 6, 13, b1)
    else:
        s.polygon([(3, 9), (8, 7), (11, 13), (7, 16)], b1)
        s.polygon([(4, 10), (8, 8), (10, 12), (7, 13)], b2, only="opaque")
        px(s, 5, 9, b3)
    # Plump hen body (shifted-shape cel shading)
    s.ellipse(6, 10, 23, 22, b0)
    s.ellipse(6, 10, 22, 20, b2, only="opaque")
    s.ellipse(8, 10, 20, 16, b3, only="opaque")
    # Cute rounded wing cluster
    s.ellipse(10, 13, 18, 19, wing_m)
    s.ellipse(10, 13, 16, 17, b2, only="opaque")
    s.line(11, 17, 16, 17, wing_d)
    # Head mass on right
    s.ellipse(17, 5, 26, 14, b1)
    s.ellipse(17, 5, 25, 12, b2, only="opaque")
    s.ellipse(18, 5, 24, 10, b3, only="opaque")
    # Red comb on crown (smaller/droopy when old)
    if old:
        s.rect(19, 4, 23, 5, comb_m)
        px(s, 18, 5, comb_d)
    else:
        s.polygon([(19, 5), (20, 2), (22, 4), (24, 2), (25, 5)], comb_m)
        px(s, 20, 3, MEAT_2)
        px(s, 23, 3, MEAT_2)
    # Pointed orange beak + little wattle
    s.polygon([(25, 9), (29, 10), (25, 12)], CAR_2)
    px(s, 26, 9, CAR_3)
    px(s, 25, 12, comb_d)
    px(s, 25, 13, comb_m)
    # Eye (bright & alert when young, sleepy half-lid when old)
    if old:
        s.line(21, 9, 23, 9, OUTLINE)
        px(s, 22, 8, CREAM_1)
    else:
        s.rect(22, 8, 23, 9, OUTLINE)
        px(s, 22, 8, SPEC)
    # Outer crisp colored outline
    s.outline(OUTLINE, where="outside")
    return s


def draw_i_trung() -> Sprite:
    """Warm cream-gold fresh egg icon (24x24 -> 72x72 @ 3x)."""
    s = new(24, 24)
    s.ellipse(6, 4, 17, 20, CREAM_1)
    s.ellipse(6, 4, 16, 18, CREAM_2, only="opaque")
    s.ellipse(7, 4, 15, 15, CREAM_3, only="opaque")
    s.ellipse(8, 6, 12, 11, SPEC, only="opaque")
    # Warm golden-shell tint along upper rim
    px(s, 10, 5, GOLD_3)
    px(s, 11, 5, GOLD_3)
    px(s, 12, 5, CREAM_3)
    # Subtle speckles on lower side
    px(s, 14, 14, CREAM_1)
    px(s, 12, 16, CREAM_1)
    s.outline(OUTLINE, where="outside")
    return s


def draw_i_nuoc() -> Sprite:
    """Clean blue water droplet icon (24x24 -> 72x72 @ 3x)."""
    s = new(24, 24)
    s.polygon([(12, 3), (6, 13), (18, 13)], TEAL_1)
    s.ellipse(6, 10, 18, 21, TEAL_0)
    s.ellipse(6, 10, 17, 19, TEAL_1, only="opaque")
    s.polygon([(12, 4), (7, 12), (14, 12)], TEAL_2, only="opaque")
    s.ellipse(7, 11, 14, 17, TEAL_2, only="opaque")
    s.ellipse(8, 12, 10, 15, SPEC, only="opaque")
    s.outline(OUTLINE, where="outside")
    return s


def draw_i_phan() -> Sprite:
    """Warm golden fertilizer pouch/sparkle badge (24x24 -> 72x72 @ 3x)."""
    s = new(24, 24)
    # Burlap sack body
    s.ellipse(5, 8, 18, 20, SOIL_1)
    s.ellipse(5, 8, 17, 18, SOIL_2, only="opaque")
    s.ellipse(6, 9, 15, 16, SOIL_3, only="opaque")
    # Tied flared sack neck
    s.polygon([(9, 8), (7, 3), (16, 3), (14, 8)], SOIL_3)
    s.line(8, 8, 15, 8, GOLD_2)
    s.line(8, 9, 15, 9, GOLD_0)
    # Tiny golden sprout emblem on sack front
    s.line(12, 16, 12, 12, GOLD_3)
    s.rect(9, 12, 11, 13, LEAF_3)
    s.rect(13, 12, 15, 13, LEAF_4)
    s.outline(OUTLINE, where="outside")
    return s


def build_all() -> dict[str, tuple[Sprite, int]]:
    return {
        "mam":        (stamp_crop_sheet(draw_mam), 2),
        "rau-lon":    (stamp_crop_sheet(draw_rau_lon), 2),
        "rau-chin":   (stamp_crop_sheet(draw_rau_chin), 2),
        "carot-lon":  (stamp_crop_sheet(draw_carot_lon), 2),
        "carot-chin": (stamp_crop_sheet(draw_carot_chin), 2),
        "lua-lon":    (stamp_crop_sheet(draw_lua_lon), 2),
        "lua-chin":   (stamp_crop_sheet(draw_lua_chin), 2),
        "bap-lon":    (stamp_crop_sheet(draw_bap_lon, h=48, foot_rows=(21, 39)), 2),
        "bap-chin":   (stamp_crop_sheet(draw_bap_chin, h=48, foot_rows=(21, 39)), 2),
        "heo":        (draw_heo(), 2),
        "de":         (draw_de(), 2),
        "bo":         (draw_bo(), 2),
        "ga":         (draw_ga(old=False), 2),
        "ga-gia":     (draw_ga(old=True), 2),
        "coc":        (draw_coc(), 2),
        "soil":       (draw_soil(), 2),
        "i-rau":      (draw_i_rau(), 3),
        "i-carot":    (draw_i_carot(), 3),
        "i-lua":      (draw_i_lua(), 3),
        "i-bap":      (draw_i_bap(), 3),
        "thit-heo":   (draw_thit_heo(), 3),
        "sua-de":     (draw_milk_bottle(TEAL_0, TEAL_1, TEAL_2), 3),
        "sua-bo":     (draw_milk_bottle(SPOT_0, SPOT_1, WOOD_2), 3),
        "i-trung":    (draw_i_trung(), 3),
        "i-nuoc":     (draw_i_nuoc(), 3),
        "i-phan":     (draw_i_phan(), 3),
    }


def make_contact_sheets(assets: dict[str, tuple[Sprite, int]]):
    font = ImageFont.load_default()
    scale = 4
    cols = 5
    cell_w, cell_h = 250, 220
    names = list(assets.keys())
    rows = (len(names) + cols - 1) // cols

    sheet = Image.new("RGBA", (cols * cell_w + 16, rows * cell_h + 16), (34, 62, 34, 255))
    d = ImageDraw.Draw(sheet)
    sil_sheet = Image.new("RGBA", (cols * cell_w + 16, rows * cell_h + 16), (232, 228, 218, 255))
    sd = ImageDraw.Draw(sil_sheet)

    for idx, name in enumerate(names):
        sp, _ = assets[name]
        r, c = divmod(idx, cols)
        x0, y0 = 8 + c * cell_w, 8 + r * cell_h
        is_icon = name.startswith("i-") or name in ("thit-heo", "sua-de", "sua-bo")
        bg_col = (240, 232, 210, 255) if is_icon else (42, 112, 42, 255)
        d.rectangle([x0 + 4, y0 + 4, x0 + cell_w - 5, y0 + cell_h - 5], fill=bg_col, outline=(24, 38, 24, 255))
        im = sp.composite().resize((sp.w * scale, sp.h * scale), NEAREST)
        ix = x0 + (cell_w - im.width) // 2
        iy = y0 + (cell_h - 24 - im.height) // 2
        sheet.alpha_composite(im, (ix, iy))
        st = sp.stats(print_=False)
        label = f"{name} ({sp.w}x{sp.h}) c={st['colors_used']} iso={len(st['isolated_px'])}"
        d.text((x0 + 10, y0 + cell_h - 20), label, fill=(36, 20, 20, 255) if is_icon else (255, 245, 210, 255), font=font)

        sd.rectangle([x0 + 4, y0 + 4, x0 + cell_w - 5, y0 + cell_h - 5], fill=(242, 238, 228, 255), outline=(180, 174, 160, 255))
        raw = sp.composite()
        sil = Image.new("RGBA", raw.size, (0, 0, 0, 0))
        sp_px = raw.load()
        sl_px = sil.load()
        for yy in range(raw.height):
            for xx in range(raw.width):
                if sp_px[xx, yy][3] > 0:
                    sl_px[xx, yy] = (34, 36, 46, 255)
        sil_up = sil.resize((sil.width * scale, sil.height * scale), NEAREST)
        sil_sheet.alpha_composite(sil_up, (ix, iy))
        sd.text((x0 + 10, y0 + cell_h - 20), name, fill=(34, 36, 46, 255), font=font)

    sheet.save(HERE / "preview.png")
    sil_sheet.save(HERE / "silhouettes.png")

    sw = Sprite(len(PALETTE), 1, palette=PALETTE)
    for i, c in enumerate(PALETTE):
        sw.px(i, 0, c)
    sw.save_swatch(str(HERE / "swatch.png"), cell=22)

    # In-game mock showing real grass/dirt tones, soft translucent shadows, fence & bubbles
    mock = Image.new("RGBA", (620, 340), (40, 118, 40, 255))
    md = ImageDraw.Draw(mock, "RGBA")
    md.rectangle([0, 130, 620, 176], fill=(148, 95, 42, 255))
    md.rectangle([20, 200, 600, 325], fill=(118, 102, 48, 255), outline=(47, 74, 28, 255))
    soil_im = assets["soil"][0].composite().resize((128, 96), NEAREST)
    plot_specs = [("rau-chin", 20, 20), ("carot-chin", 170, 20), ("lua-chin", 320, 20), ("bap-chin", 470, 20)]
    for cname, px0, py0 in plot_specs:
        mock.alpha_composite(soil_im, (px0, py0))
        sp, sc = assets[cname]
        cim = sp.composite().resize((sp.w * sc, sp.h * sc), NEAREST)
        mock.alpha_composite(cim, (px0 + (128 - cim.width) // 2, py0 + 88 - cim.height))
    coc_im = assets["coc"][0].composite().resize((28, 48), NEAREST)
    for fx in range(30, 595, 56):
        md.rectangle([fx, 184, fx + 56, 189], fill=(163, 106, 59, 255), outline=(30, 16, 22, 255))
        mock.alpha_composite(coc_im, (fx - 14, 162))
    # Animals with soft translucent ground shadows (matching updated farm.ts!)
    for aname, ax, ay, icon in [("heo", 70, 290, "i-lua"), ("de", 245, 295, "i-rau"), ("bo", 440, 300, "sua-bo")]:
        sp, sc = assets[aname]
        aim = sp.composite().resize((sp.w * sc, sp.h * sc), NEAREST)
        md.ellipse([ax + 8, ay - 14, ax + aim.width - 8, ay - 2], fill=(15, 24, 10, 95))
        mock.alpha_composite(aim, (ax, ay - aim.height))
        isp = assets[icon][0].composite()
        bx, by = ax + aim.width // 2, ay - aim.height - 16
        md.ellipse([bx - 16, by - 16, bx + 16, by + 16], fill=(255, 233, 168, 245), outline=(217, 169, 63, 255), width=2)
        mock.alpha_composite(isp, (bx - 12, by - 12))
    mock.save(HERE / "ingame-mock.png")


def main():
    MASTERS.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    assets = build_all()

    print(f"Building {len(assets)} pixel-art farm assets (palette={len(PALETTE)} colors)...")
    for name, (sp, export_scale) in assets.items():
        sp.save_png(str(MASTERS / f"{name}.png"), scale=1)
        sp.save_png(str(OUT / f"{name}.png"), scale=export_scale)
        st = sp.stats(print_=False)
        warn = ""
        if st["semi_alpha_px"] > 0:
            warn += f" SEMI_ALPHA={st['semi_alpha_px']}"
        if st["near_duplicate_colors"]:
            warn += f" NEAR_DUP={len(st['near_duplicate_colors'])}"
        print(f"  {name:11s} {sp.w:2d}x{sp.h:2d} -> @{export_scale}x ({sp.w*export_scale:3d}x{sp.h*export_scale:2d}) colors={st['colors_used']:2d} iso={len(st['isolated_px']):2d}{warn}")

    make_contact_sheets(assets)
    print(f"Saved previews to {HERE}/preview.png, silhouettes.png, ingame-mock.png, swatch.png")


if __name__ == "__main__":
    main()
