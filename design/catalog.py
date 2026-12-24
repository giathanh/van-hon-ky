"""Rebuilds the sprite catalog of portal/index.html: where every sprite of public/assets stands today.
Run: python design/catalog.py    (after design/dong-atlas.py; needs Pillow, numpy, scipy and public/assets)

Status   game      an atlas or the interface shows it
         catalog   sound, but nothing uses it yet: kept in the asset archive, left out of dist (vite.config.ts)
         bo        dropped: cut off at the edge of its file, so it cannot be used without drawing it again. Also left out of dist
Kind     goc       drawn once            khung     one frame of a movement
         lat       mirror image of another    mau      same drawing in other colours    trung    same drawing again"""
import collections, json, pathlib, re, subprocess
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[1]; SRC = ROOT / 'public/assets'
CATS = [('Bối cảnh', r'tile|tree|building|prop|bg|village|gate|house|pavilion|rock|bridge|boat|bamboo|flowers|herbs|island|mountains|lily|lantern|fence|stall|stele|portal|mushroom|campfire|chest|furnace'),
        ('Quái · Boss', r'mob|boss|black-dragon'), ('Skill · FX', r'fx|critfx|rage'), ('Đạo Ảnh · Tạo hình', r'anim|cast|daoanh|donghua'),
        ('Linh thú · Thú cưỡi', r'beast|mount'), ('Nhân vật', r'char'), ('NPC', r'npc'), ('Trang bị · Pháp bảo', r'armor|weapon|artifact')]
FRAME = re.compile(r'anim-|cast-|charf?-(down|up|left|right)|rage-face|critfx')
THUMB, COLS = 72, 40

def cut_off(a):
    """Share of a side the drawing runs into. A whole figure ends in a point or in feet; a cut one meets the edge along a line."""
    h, w = a.shape
    sides = [a[:, 0].sum() / h, a[:, -1].sum() / h, a[0].sum() / w]  # the bottom edge is the ground, everything stands on it
    return max(sides)

def look(im):
    im = im.crop(im.getchannel('A').getbbox() or (0, 0, 1, 1)).resize((32, 32), Image.BILINEAR); px = np.asarray(im, float)
    return px[..., 3] > 110, px[..., :3]

def same(p, q):
    (a, x), (b, y) = p, q; both = a & b
    if both.sum() < .9 * (a | b).sum(): return None
    grey = np.corrcoef(x[both].mean(1), y[both].mean(1))[0, 1]
    return None if not grey > .8 else 'trung' if np.abs(x[both] - y[both]).mean() < 20 else 'mau'

if __name__ == '__main__':
    use = json.loads(subprocess.run(['node', ROOT / 'design/sprite-dung.mjs'], capture_output=True, text=True, check=True).stdout); game = set(use['game'])
    keys = sorted((f.stem for f in SRC.glob('*.png')), key=lambda k: [int(t) if t.isdigit() else t for t in re.split(r'(\d+)', k)])
    sheet = Image.new('RGBA', (COLS * THUMB, -(-len(keys) // COLS) * THUMB)); rows, looks = [], collections.defaultdict(list)
    for i, key in enumerate(keys):
        im = Image.open(SRC / f'{key}.png').convert('RGBA'); cat = next((c for c, r in CATS if re.match(r, key)), 'Vật phẩm · UI')
        kind, of = ('khung', None) if FRAME.match(key) else ('goc', None)
        if kind == 'goc' and not key.startswith(('tile', 'bg')):
            mine = look(im)
            for other, seen in looks[cat]:
                for flip, view in ((False, mine), (True, (mine[0][:, ::-1], mine[1][:, ::-1]))):
                    if found := same(view, seen): kind, of = ('lat' if flip and found == 'trung' else found), other; break
                if of: break
            else: looks[cat].append((key, mine))
        broken = not key.startswith(('tile', 'bg')) and cut_off(np.asarray(im.getchannel('A')) > 110) > .3
        rows.append([key, cat, 'game' if key in game else 'bo' if broken else 'catalog', kind, *([of] if of else [])])
        im.thumbnail((THUMB - 4, THUMB - 4), Image.LANCZOS); sheet.paste(im, (i % COLS * THUMB + (THUMB - im.width) // 2, i // COLS * THUMB + (THUMB - im.height) // 2))
    sheet.save(ROOT / 'portal/catalog.webp', quality=55, alpha_quality=50, method=6)
    (ROOT / 'portal/catalog.json').write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]\n')
    page = ROOT / 'portal/index.html'; html = page.read_text()
    html = re.sub(r'(?s)const DATA=.*?\];', lambda _: 'const DATA=' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ';', html, count=1); page.write_text(html)
    print(len(keys), collections.Counter(r[2] for r in rows), collections.Counter(r[3] for r in rows))
