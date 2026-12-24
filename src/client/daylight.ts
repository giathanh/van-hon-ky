// The light of a moment: colour, sun shadow and lamps from the game clock. Pure numbers, no Phaser (test/daylight.test.mjs).
import type { Season } from '../server/rules';

export type Rgb = [number, number, number];
export type Daylight = {
  /** What the whole map is multiplied by. */
  ambient: Rgb;
  /** 0 at night, 1 in full sun. */
  sun: number;
  /** 0 = lanterns and windows are out, 1 = fully lit. */
  lamp: number;
  /** Shadow tip per pixel of height: `x` sideways (negative = left), `y` up the screen. */
  shadow: { x: number; y: number; alpha: number };
};

// hour, ambient, sun, lamp. The night is blue rather than black: monsters and names have to stay readable.
const KEYS: [number, Rgb, number, number][] = [
  [0, [104, 118, 190], 0, 1], [4.5, [104, 118, 190], 0, 1], [6, [226, 178, 168], 0.45, 0.45], [7.5, [255, 236, 208], 0.9, 0],
  [12, [255, 251, 238], 1, 0], [16, [255, 238, 204], 0.95, 0], [18, [246, 184, 138], 0.55, 0.45], [19.25, [150, 128, 178], 0.1, 0.9],
  [20, [104, 118, 190], 0, 1], [24, [104, 118, 190], 0, 1],
];
const SEASON_TINT: Record<Season, Rgb> = { 'Xuân': [1, 0.985, 0.985], 'Hạ': [0.985, 1, 0.96], 'Thu': [1, 0.955, 0.88], 'Đông': [0.93, 0.965, 1] };
/** What drifts over the village: blossoms, leaves or snow. */
export const SEASON_DRIFT: Record<Season, number> = { 'Xuân': 0xffb7d5, 'Hạ': 0xb9d97a, 'Thu': 0xf0a04a, 'Đông': 0xffffff };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** `hour` is 0-24 with fractions. */
export function daylight(hour: number, season: Season): Daylight {
  const h = ((hour % 24) + 24) % 24;
  const next = KEYS.findIndex(k => k[0] > h), [h0, c0, s0, l0] = KEYS[next - 1], [h1, c1, s1, l1] = KEYS[next];
  const t = (h - h0) / (h1 - h0), tint = SEASON_TINT[season];
  const ambient = c0.map((c, i) => Math.round(mix(c, c1[i], t) * tint[i])) as Rgb;
  const sun = mix(s0, s1, t), lamp = mix(l0, l1, t);
  // The sun crosses from the right (morning) to the left (evening): long shadows at both ends, short at noon.
  const arc = Math.min(1, Math.max(-1, (h - 12) / 6.5));
  const sunShadow = { x: arc * 1.15, y: 0.26 + 0.12 * Math.abs(arc), alpha: 0.5 * sun };
  const moonShadow = { x: 0.45, y: 0.34, alpha: 0.2 * (1 - sun) };
  return { ambient, sun, lamp, shadow: sunShadow.alpha > moonShadow.alpha ? sunShadow : moonShadow };
}

/**
 * A shadow is the figure sheared along the ground: [[1, -x], [0, y]] on points above the feet. Phaser objects cannot shear,
 * but any such matrix is rotate(outer) * scale(sx, sy) * rotate(inner), which a container and its child can do.
 */
export function shearAsRotations(x: number, y: number) {
  const e = (1 + y) / 2, f = (1 - y) / 2, g = -x / 2, h = x / 2;
  const q = Math.hypot(e, h), r = Math.hypot(f, g), a1 = Math.atan2(g, f), a2 = Math.atan2(h, e);
  return { inner: (a2 - a1) / 2, outer: (a2 + a1) / 2, sx: q + r, sy: q - r };
}

/** Lamps painted into the scenery, by art name without its folder: x, y as a fraction of the art, reach in map pixels, colour. */
export type Lamp = [x: number, y: number, reach: number, colour: number];
const WARM = 0xffb45a, RED = 0xff7a3c, FIRE = 0xff8a30;
export const LAMPS: Record<string, Lamp[]> = {
  'den-long': [[0.7, 0.42, 120, RED]],
  'prop3-0': [[0.5, 0.39, 95, WARM]],
  'prop3-14': [[0.5, 0.47, 95, WARM]],
  'building3-0': [[0.5, 0.6, 105, WARM]],
  'building3-1': [[0.15, 0.34, 60, RED], [0.55, 0.43, 80, WARM], [0.88, 0.57, 60, RED], [0.52, 0.72, 120, WARM]],
  'building3-2': [[0.06, 0.4, 60, WARM], [0.44, 0.58, 105, WARM], [0.8, 0.5, 70, WARM]],
  'building3-8': [[0.07, 0.42, 55, WARM], [0.39, 0.62, 125, FIRE]],
  'building3-9': [[0.42, 0.6, 110, WARM], [0.8, 0.55, 60, WARM]],
  'building3-13': [[0.34, 0.68, 85, WARM]],
  'portal': [[0.5, 0.45, 130, 0x5fb8ff]],
  'lantern': [[0.5, 0.37, 105, WARM]],
  'house': [[0.5, 0.6, 130, WARM]], 'pavilion': [[0.5, 0.6, 120, WARM]], 'gate': [[0.5, 0.6, 120, WARM]],
  'furnace': [[0.5, 0.5, 90, FIRE]],
};
/** Texture keys carry the folder of the art and a mark for a late, better version. */
export const lampsOf = (key: string): Lamp[] => LAMPS[key.replace(/^village\/|~hd$/g, '')] ?? [];
