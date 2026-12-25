"""Checks the motion frames that design/cat-sprite.py cut from the raw sheets.
Run: python design/kiem-khung.py DIR     (needs Pillow and numpy)

Every anim-* and cast-* sheet of the manifests must be there. Every set (anim-* walks, cast-* actions) must hold its 16 frames on ONE canvas no shorter than MIN_H, with something drawn in each frame.
The game draws frames centred on the canvas, so a frame of another size makes the character jump.
The frames the game ships are checked by dong-atlas.py --check. Exits 1 and names the frames that drift."""
import collections, importlib, pathlib, re, sys
import numpy as np
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).parent))
cat = importlib.import_module('cat-sprite')
MIN_H = cat.MIN_H
FRAME = re.compile(r'(anim|cast)-([a-z0-9]+)-([a-z]+)-(\d)')

def main(folder):
    sets = collections.defaultdict(list)
    for f in sorted(folder.glob('*.png')):
        if m := FRAME.fullmatch(f.stem): sets[f'{m[1]}-{m[2]}'].append(f)
    bad = [f'{k}: not cut' for k in cat.SHEETS if k.startswith(('anim-', 'cast-')) and k not in sets]
    if not sets: bad.append(f'no motion frames in {folder}')
    for name, files in sets.items():
        sizes = collections.Counter(Image.open(f).size for f in files)
        if len(files) != 16: bad.append(f'{name}: {len(files)} frames, expected 16')
        if len(sizes) > 1: bad.append(f'{name}: frames on {len(sizes)} canvases {dict(sizes)}')
        for f in files:
            im = Image.open(f).convert('RGBA')
            if im.height < MIN_H: bad.append(f'{f.stem}: canvas {im.width}x{im.height} is shorter than {MIN_H}')
            if not (np.asarray(im)[..., 3] > 60).any(): bad.append(f'{f.stem}: empty frame')
    print(f'{len(sets)} sets checked in {folder}')
    for line in bad: print('  BAD', line)
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main(pathlib.Path(sys.argv[1])) if len(sys.argv) == 2 else sys.exit(__doc__))
