#!/usr/bin/env python3
"""Cuts the living details of Sơn Thôn out of the reference painting of issue #55 (design/mau-cuoc-song.webp).

  python3 design/cat-cuoc-song.py        needs Pillow, numpy and opencv-python-headless

Writes src/client/son-thon/life/: crane-0..3 (one flap of the wings) and boat (a boat with its rower).
Outlines are traced by hand in 3x coordinates of a crop; GrabCut only settles the few pixels next to them.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'src/client/son-thon/life'
PAINTING = np.array(Image.open(HERE / 'mau-cuoc-song.webp').convert('RGB'))[:, :, ::-1].copy()

CRANE = (1105, 30, 1295, 185)
CRANE_OUTLINE = [(112, 96), (180, 106), (204, 110), (224, 135), (240, 170), (256, 205), (320, 212), (350, 180), (380, 135), (430, 100),
    (485, 65), (518, 24), (516, 50), (550, 34), (546, 62), (560, 68), (542, 95), (541, 130), (512, 165), (487, 182), (467, 200), (442, 225), (417, 240), (395, 262),
    (410, 280), (452, 294), (464, 320), (448, 345), (500, 403), (522, 430), (512, 442), (482, 422), (425, 368), (405, 355), (382, 364), (368, 345),
    (342, 322), (312, 312), (290, 327), (240, 337), (190, 335), (140, 347), (100, 342), (58, 325), (40, 300), (18, 262), (60, 256), (100, 262), (150, 245), (200, 237), (256, 246),
    (250, 225), (235, 212), (218, 185), (205, 150), (190, 132), (150, 120)]
UPPER_WING = [(300, 214), (350, 180), (380, 130), (518, 15), (570, 30), (560, 100), (520, 175), (440, 235), (395, 262), (350, 240)]
LOWER_WING = [(10, 250), (150, 235), (256, 240), (312, 290), (300, 330), (190, 345), (60, 350), (10, 300)]
BOAT = (1395, 975, 1600, 1100)
BOAT_OUTLINE = [(38, 262), (155, 200), (250, 145), (256, 122), (228, 100), (174, 42), (182, 28), (262, 90), (290, 84), (284, 45), (325, 31), (346, 45), (356, 90), (366, 94),
    (455, 44), (532, 74), (528, 95), (485, 145), (400, 208), (392, 224), (470, 300), (514, 345), (486, 351), (425, 300), (366, 238), (275, 290), (175, 327), (105, 326), (50, 286)]


def polygon(points, shape):
    mask = np.zeros(shape, np.uint8)
    cv2.fillPoly(mask, [np.round(np.array(points) / 3).astype(int)], 1)
    return mask


def cut(box, outline):
    x0, y0, x1, y1 = box
    art = PAINTING[y0:y1, x0:x1]
    inside = polygon(outline, art.shape[:2])
    near = np.ones((3, 3), np.uint8)
    mask = np.where(inside, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    mask[cv2.erode(inside, near) == 1] = cv2.GC_FGD
    mask[cv2.dilate(inside, near) == 0] = cv2.GC_BGD
    cv2.grabCut(art, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    alpha = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8) * 255
    return np.dstack([art, alpha])


def daylight(art, gain):
    """The painting is a sunset; the game adds its own light, so the art goes back to neutral."""
    out = art.astype(float)
    out[:, :, :3] = np.clip(out[:, :, :3] * np.array(gain[::-1]), 0, 255)
    return out.astype(np.uint8)


def flap(crane, upper, lower):
    """Scales both wings about the shoulders. 1 is the painted pose, negative is below the body."""
    h, w = crane.shape[:2]
    room = 40
    canvas = np.zeros((h + room, w, 4), np.uint8); canvas[:h] = crane
    up, low = (cv2.copyMakeBorder(polygon(p, (h, w)), 0, room, 0, 0, cv2.BORDER_CONSTANT) for p in (UPPER_WING, LOWER_WING))
    body = canvas.copy(); body[(up | low) == 1] = 0
    def wing(mask, shoulder, k):
        part = canvas.copy(); part[mask == 0] = 0
        return cv2.warpAffine(part, np.float32([[1, 0, 0], [0, k, shoulder * (1 - k)]]), (w, h + room), flags=cv2.INTER_AREA)
    out = np.zeros_like(canvas)
    for layer in (wing(up, 80, upper), body, wing(low, 88, lower)):
        out[layer[:, :, 3] > 127] = layer[layer[:, :, 3] > 127]
    _, parts, stats, _ = cv2.connectedComponentsWithStats((out[:, :, 3] > 127).astype(np.uint8), connectivity=8)
    out[stats[parts, cv2.CC_STAT_AREA] < 40] = 0  # crumbs left beside a scaled wing
    return out


def save(name, art):
    Image.fromarray(art[:, :, [2, 1, 0, 3]]).save(OUT / f'{name}.png', optimize=True)


OUT.mkdir(parents=True, exist_ok=True)
crane = daylight(cut(CRANE, CRANE_OUTLINE), (1.0, 1.08, 1.2))
for i, (upper, lower) in enumerate([(1, 1), (0.55, 1.25), (-0.2, 1.5), (0.45, 0.7)]):
    save(f'crane-{i}', flap(crane, upper, lower))
save('boat', daylight(cut(BOAT, BOAT_OUTLINE), (1.0, 1.04, 1.1)))
