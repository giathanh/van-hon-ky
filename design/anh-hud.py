"""Small WebP copies of the icons the HUD shows. Run from any folder: python design/anh-hud.py"""
from pathlib import Path
import numpy as np
from PIL import Image
from lam_sach import drop_slivers

ASSETS = Path(__file__).resolve().parent.parent / 'public' / 'assets'
WEAPONS = [f'weapon{sheet}-{i}' for sheet in (2, 3, 4) for i in range(7)]
ICONS = WEAPONS + ['icon-quyen', 'armor3-5', 'armor4-5', 'ui4-3', 'ui2-2', 'icon-ding',  # skills
         'ui4-11', 'ui4-7', 'ui4-5', 'ui4-10', 'ui4-13',  # menu
         'item4-0', 'item4-1', 'item2-1', 'item2-0', 'item3-0', 'item4-2', 'item4-5', 'item4-6', 'item4-10',  # bag
         'armor4-2', 'armor3-4', 'armor3-8']
# Buttons of the "Nhiều hơn" grid. These live in git (src/client/menu), so they need no new asset release.
MENU = {'hang-ngay': 'ui4-15', 'dong-phu': 'pavilion', 'nong-trai': 'item4-15', 'dao-anh': 'daoanh-lymouyen', 'thu-cuoi': 'mount-crane', 'cho': 'ui4-6',
        'thu-ban': 'ui4-12', 'tong-bang': 'ui4-3', 'xep-hang': 'ui4-14', 'treo-may': 'ui4-2', 'phim-tat': 'ui4-1', 'tai-khoan': 'item4-9'}
out = ASSETS / 'hud'
menu = ASSETS.parent.parent / 'src' / 'client' / 'menu'
out.mkdir(exist_ok=True)
menu.mkdir(exist_ok=True)
jobs = [(n, 128, out / f'{n}.webp') for n in ICONS] + [(n, 212, out / f'{n}.webp') for n in ('portrait4-0', 'portrait4-1')]
for name, size, target in jobs + [(n, 108, menu / f'{slug}.webp') for slug, n in MENU.items()]:
    px = np.array(Image.open(ASSETS / f'{name}.png').convert('RGBA'))
    drop_slivers(px); drop_slivers(px.transpose(1, 0, 2))  # neighbours in the sheet, on all four sides
    image = Image.fromarray(px)
    image.thumbnail((size, size), Image.LANCZOS)
    image.save(target, quality=86, method=6)
print(sum(f.stat().st_size for f in out.iterdir()) // 1024, 'KB')
