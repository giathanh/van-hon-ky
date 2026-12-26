// Dresses the default figures: numbers and pixels only, no Phaser or DOM. test/fashion.test.mjs loads this file directly.
import type { Items } from '../server/fashion-rules';

/** Values of the layer maps made by design/tach-lop.py. */
export const LAYER: Record<'toc' | 'y' | 'dai' | 'giay' | 'skin', number> = { toc: 40, y: 80, dai: 120, giay: 160, skin: 240 };
export type Dir = 'down' | 'left' | 'right' | 'up';
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Colour at t (0 to 1) between dark, middle and light. */
export function rampAt(ramp: [number, number, number], t: number): [number, number, number] {
  const [from, to, k] = t < 0.5 ? [ramp[0], ramp[1], t * 2] : [ramp[1], ramp[2], t * 2 - 1];
  return [16, 8, 0].map(s => Math.round(mix(from >> s & 255, to >> s & 255, k))) as [number, number, number];
}
const lum = (d: Uint8ClampedArray, i: number) => (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10;

/** Recolours each worn layer in place. Light and shadow stay, so the drawing stays; the size never changes, so nothing jumps. */
export function dress(px: Pixels, mask: Uint8ClampedArray, items: Items): Pixels {
  const { data, width, height } = px;
  for (const slot of ['toc', 'y', 'dai', 'giay'] as const) {
    const item = items[slot];
    if (!item?.ramp) continue;
    const at: number[] = [];
    for (let i = 0; i < mask.length; i++) if (mask[i] === LAYER[slot] && data[i * 4 + 3] > 40) at.push(i);
    if (!at.length) continue;
    const bright = at.map(i => lum(data, i * 4)).sort((a, b) => a - b)[Math.floor(at.length * 0.96)] || 1; // each layer uses its whole ramp
    for (const i of at) {
      const o = i * 4, l = lum(data, o);
      const gold = slot === 'y' && data[o] - data[o + 2] > 72 && data[o + 1] - data[o + 2] > data[o] - data[o + 1] && l > 90; // cream cloth is paler, a coral hem redder
      if (gold) continue; // embroidery and cords stay gold
      let [r, g, b] = rampAt(item.ramp, Math.min(1, l / bright));
      const x = i % width, y = (i - x) / width;
      if (item.hem !== undefined && l > 78 && y > height * 0.45 && atEdge(data, width, height, x, y)) {
        const k = 0.45 + 0.55 * l / bright; r = (item.hem >> 16) * k; g = (item.hem >> 8 & 255) * k; b = (item.hem & 255) * k;
      } else if (item.stars && y > height * 0.4 && l > 60 && (x * 31 + y * 57) % 149 < 2) { r = 255; g = 255; b = 255; }
      data[o] = r; data[o + 1] = g; data[o + 2] = b;
    }
  }
  return px;
}
/** Close to the empty ground around the figure, just inside its dark outline. */
function atEdge(d: Uint8ClampedArray, w: number, h: number, x: number, y: number) {
  for (const [dx, dy] of [[6, 0], [-6, 0], [0, 6], [4, 4], [-4, 4]]) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= w || ny >= h || d[(ny * w + nx) * 4 + 3] < 40) return true;
  }
  return false;
}

/** Where a picture sits on the figure's own canvas: centre and height in its pixels. `under`: behind the body. */
export type Spot = { x: number; y: number; h: number; angle: number; flip?: boolean; under: boolean };
export const WEAPON_SPOT: Record<Dir, Spot> = {
  down: { x: 0.54, y: 0.4, h: 0.74, angle: 0, under: true },
  left: { x: 0.52, y: 0.44, h: 0.74, angle: 8, under: true },
  right: { x: 0.48, y: 0.44, h: 0.74, angle: -8, flip: true, under: true },
  up: { x: 0.52, y: 0.42, h: 0.7, angle: 0, under: false },
};

/** Pictures made by design/binh-khi.py, upright, in pixels of the walk frames. `grip`: the point in the fist, as fractions of the picture. */
export type Held = { art?: string; grip: [x: number, y: number]; tilt: number };
export const HELD: Record<string, Held> = {
  'Kiếm': { art: 'trang-suc/binh-khi/kiem', grip: [0.5, 0.84], tilt: 14 },
  'Đao': { art: 'trang-suc/binh-khi/dao', grip: [0.46, 0.84], tilt: 14 },
  'Thương': { art: 'trang-suc/binh-khi/thuong', grip: [0.5, 0.56], tilt: 5 },
  'Trượng': { art: 'trang-suc/binh-khi/truong', grip: [0.53, 0.56], tilt: 5 },
  'Quyền': { grip: [0, 0], tilt: 0 }, // bare hands
  'Cung': { art: 'trang-suc/binh-khi/cung', grip: [0.3, 0.5], tilt: 6 },
  'Quạt': { art: 'trang-suc/binh-khi/quat', grip: [0.8, 0.58], tilt: 0 },
  'Bút': { art: 'trang-suc/binh-khi/but', grip: [0.5, 0.72], tilt: 14 },
};
/** The fist that holds the weapon in the four steps, in pixels of the figure's canvas. `side`: -1 leans to the left, by `lean` degrees more than the weapon does itself. From the back the body hides the hand. */
export type Fist = { at: [x: number, y: number][]; side: 1 | -1; lean?: number; under: boolean };
export const FIST: Record<'char' | 'charf', Record<Dir, Fist>> = {
  char: {
    down: { at: [[48, 139], [56, 139], [62, 138], [57, 139]], side: -1, under: false }, left: { at: [[67, 143], [71, 143], [71, 143], [70, 143]], side: -1, lean: 14, under: false },
    right: { at: [[109, 144], [111, 144], [111, 144], [113, 144]], side: 1, lean: 14, under: false }, up: { at: [[141, 146], [140, 146], [138, 146], [140, 146]], side: 1, under: true },
  },
  charf: {
    down: { at: [[54, 119], [56, 120], [56, 117], [55, 120]], side: -1, under: false }, left: { at: [[44, 139], [45, 138], [46, 138], [45, 138]], side: -1, under: false },
    right: { at: [[148, 139], [145, 139], [148, 139], [142, 139]], side: 1, under: false }, up: { at: [[152, 143], [146, 143], [150, 143], [147, 143]], side: 1, under: true },
  },
};

export const CROWN_SPOT: Record<'char' | 'charf', Record<Dir, Spot>> = {
  char: {
    down: { x: 0.49, y: 0.055, h: 0.12, angle: 0, under: false }, left: { x: 0.52, y: 0.06, h: 0.12, angle: 0, under: false },
    right: { x: 0.5, y: 0.06, h: 0.12, angle: 0, flip: true, under: false }, up: { x: 0.5, y: 0.065, h: 0.12, angle: 0, flip: true, under: false },
  },
  charf: {
    down: { x: 0.49, y: 0.05, h: 0.12, angle: 0, under: false }, left: { x: 0.47, y: 0.05, h: 0.12, angle: 0, under: false },
    right: { x: 0.5, y: 0.05, h: 0.12, angle: 0, flip: true, under: false }, up: { x: 0.5, y: 0.05, h: 0.12, angle: 0, flip: true, under: false },
  },
};
/** Height of a standing figure on the map, hair to feet, without crown or weapon. Accessories are sized against it. */
export const BODY_HIGH = 80;
/** Wings in map pixels from the figure's centre. `side` picks the drawing: 1 opens to the right. Even at the widest beat they stay under 60% of BODY_HIGH. */
export type WingSpot = { side: 1 | -1; x: number; y: number; w: number; h: number; angle: number };
export function wingsFor(dir: Dir): { front: boolean; wings: WingSpot[] } {
  if (dir === 'left' || dir === 'right') { // seen from the side both wings open away from the face
    const s = dir === 'left' ? 1 : -1;
    return { front: false, wings: [{ side: s as 1 | -1, x: 4 * s, y: -8, w: 18, h: 38, angle: 26 * s }, { side: s as 1 | -1, x: 7 * s, y: -8, w: 15, h: 32, angle: 48 * s }] };
  }
  return { front: dir === 'up', wings: [{ side: -1, x: -5, y: -7, w: 22, h: 44, angle: 0 }, { side: 1, x: 5, y: -7, w: 22, h: 44, angle: 0 }] };
}
/** The floating treasure: centre in map pixels from the figure's centre, and height. It keeps to the side away from the weapon hand (FIST), clear of the sleeves, so it never covers face or weapon. */
export function treasureFor(dir: Dir): { x: number; y: number; h: number } {
  return { x: 36 * -FIST.char[dir].side, y: -22, h: 17 };
}

/** Texture key of a dressed frame: the body slots, then the key of the plain frame. */
export const dressedKey = (code: string, frame: string) => (code ? `ao|${code}|${frame}` : frame);
export function readDressed(key: string): { code: string; frame: string } | undefined {
  const [mark, code, frame] = key.split('|');
  return mark === 'ao' && frame ? { code, frame } : undefined;
}
export const plainFrame = (key: string) => readDressed(key)?.frame ?? key;
