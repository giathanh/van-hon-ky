// Animation frames of every figure. No Phaser import here: test/poses.test.mjs loads this file directly.
//
// A few figures have frames drawn by hand (DRAWN). All others get theirs by bending their one still image, so a new
// monster is animated as soon as its file exists. Every frame keeps the feet on the same spot.

export type Pose = 'idle' | 'walk' | 'attack' | 'cast' | 'hurt' | 'charge' | 'death' | 'bend' | 'sit';
/** How one frame differs from the still image. Lengths are fractions of the figure's height, measured up from the feet. */
export type Shape = {
  sx?: number; sy?: number; // stretch around the feet
  lean?: number;            // the head moves this far forward, the feet stay
  step?: number;            // > 0 lifts the left leg, < 0 the right one
  sway?: number;            // cloth, tails and wings ripple
  sit?: number;             // the legs shrink to this fraction
  glow?: [r: number, g: number, b: number, amount: number];
  gone?: number;            // 0..1 of the body already turned into light
};
export type Frame = { art?: string; shape: Shape };
type Clip = { ms: number; loop?: boolean; frames: Shape[] };

const WHITE = [255, 255, 255] as const, RED = [255, 70, 50] as const, EMBER = [255, 130, 40] as const, JADE = [150, 240, 255] as const;
export const CLIPS: Record<Pose, Clip> = {
  idle: { ms: 260, loop: true, frames: [{}, { sy: 1.012, sway: 0.005 }, { sy: 1.022, sx: 0.994, sway: 0.008 }, { sy: 1.01, sway: 0.004 }] },
  walk: { ms: 130, loop: true, frames: [{ step: 0.1, lean: 0.03, sway: 0.01 }, { sy: 1.025, lean: 0.045 }, { step: -0.1, lean: 0.03, sway: -0.01 }, { sy: 1.025, lean: 0.045 }] },
  attack: { ms: 90, frames: [{ sx: 1.04, sy: 0.93, lean: -0.1 }, { sx: 1.03, lean: 0.24, step: 0.06 }, { sx: 1.07, sy: 0.94, lean: 0.2 }, { lean: 0.07 }] },
  cast: { ms: 95, frames: [{ sx: 1.03, sy: 0.95 }, { sy: 1.05, sway: 0.012, glow: [...JADE, 0.22] }, { sy: 1.06, sway: -0.012, glow: [...JADE, 0.35] }, { sy: 1.02, glow: [...JADE, 0.12] }] },
  hurt: { ms: 80, frames: [{ sx: 1.04, sy: 0.95, lean: -0.17, glow: [...WHITE, 0.6] }, { sy: 0.96, lean: -0.13, glow: [...RED, 0.35] }, { lean: -0.05 }] },
  charge: { ms: 110, loop: true, frames: [{ sx: 1.05, sy: 0.92, lean: -0.03, glow: [...EMBER, 0.12] }, { sx: 1.07, sy: 0.9, lean: 0.01, glow: [...EMBER, 0.28] }, { sx: 1.06, sy: 0.91, lean: -0.01, glow: [...EMBER, 0.42] }] },
  death: { ms: 150, frames: [{ sy: 0.94, lean: -0.14, glow: [...WHITE, 0.45] }, { sx: 1.04, sy: 0.84, lean: -0.2, gone: 0.08 }, { sx: 1.05, sy: 0.76, lean: -0.22, gone: 0.24 },
    { sx: 1.05, sy: 0.74, lean: -0.22, gone: 0.42 }, { sx: 1.04, sy: 0.76, lean: -0.2, gone: 0.62 }, { sy: 0.8, lean: -0.18, gone: 0.82 }] },
  bend: { ms: 190, frames: [{ sy: 0.93, lean: 0.1 }, { sx: 1.03, sy: 0.82, lean: 0.24 }, { sx: 1.03, sy: 0.8, lean: 0.26 }, { sx: 1.03, sy: 0.82, lean: 0.23 }, { sy: 0.94, lean: 0.08 }] },
  sit: { ms: 620, loop: true, frames: [{ sit: 0.34, sx: 1.05 }, { sit: 0.34, sx: 1.05, sy: 1.015, sway: 0.004 }] },
};

/** Frames drawn by hand, cut from design/mau-hanh-dong.png by design/chuan-hoa-sprite.py. */
export const DRAWN: readonly [RegExp, Partial<Record<Pose, Frame[]>>][] = [
  [/^char-(down|left|right|up)-\d$/, {
    hurt: [{ art: 'char-hurt-0', shape: {} }, { art: 'char-hurt-1', shape: {} }, { art: 'char-hurt-2', shape: {} }],
    death: [{ art: 'char-death-0', shape: {} }, { art: 'char-death-1', shape: {} }, { art: 'char-death-2', shape: {} },
      { art: 'char-death-2', shape: { gone: 0.25 } }, { art: 'char-death-2', shape: { gone: 0.5 } }, { art: 'char-death-2', shape: { gone: 0.76 } }],
  }],
  [/^mob-fox$/, {
    walk: [{ shape: { step: 0.11, lean: 0.02 } }, { art: 'mob-fox-run', shape: { sy: 1.03, lean: 0.03 } }, { art: 'mob-fox-run', shape: { step: -0.11, lean: 0.02 } }, { shape: { sy: 1.03, lean: 0.03 } }],
    attack: [{ shape: { sy: 0.94, lean: -0.05 } }, { art: 'mob-fox-attack-0', shape: {} }, { art: 'mob-fox-attack-1', shape: {} }, { art: 'mob-fox-attack-1', shape: { sy: 0.98 } }],
  }],
];
export function framesOf(art: string, pose: Pose): Frame[] {
  return DRAWN.find(([re]) => re.test(art))?.[1][pose] ?? CLIPS[pose].frames.map(shape => ({ shape }));
}
/** Frame `i` of a figure's clip. The index comes from the default clip, so a hand-drawn clip with fewer or more frames is clamped, never undefined. */
export function frameFor(art: string, pose: Pose, i: number): Frame {
  const frames = framesOf(art, pose);
  return frames[Math.max(0, Math.min(Math.trunc(i) || 0, frames.length - 1))] ?? { shape: {} };
}
/** Drawn figures seen from the side, and the way they face. Everyone else looks at the player and is never mirrored. */
const FACING: [RegExp, 1 | -1][] = [[/^mob-fox$/, 1], [/^mob-rabbit$/, 1], [/^char-(hurt|death)-/, 1], [/^boss2-[56]$/, -1]];
export const facing = (art: string): 1 | -1 | 0 => FACING.find(([re]) => re.test(art))?.[1] ?? 0;

/** Bosses play every pose this many times slower than ordinary figures. */
export const BOSS_SLOW = 1.5;
/** How long a pose lasts on screen; `slow` must match the one given to `frameAt` so the pose is held until its last frame ends. */
export const clipMs = (pose: Pose, slow = 1) => CLIPS[pose].ms * CLIPS[pose].frames.length * slow;
/** Frame shown `elapsed` ms after the start; a clip that does not loop stays on its last frame. */
export function frameAt(pose: Pose, elapsed: number, slow = 1): number {
  const { ms, loop, frames } = CLIPS[pose], i = Math.max(0, Math.floor(elapsed / (ms * slow)));
  return loop ? i % frames.length : Math.min(i, frames.length - 1);
}

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };
export type Room = { side: number; top: number };
/** Free space around the figure, the same for all of its frames, so that a leaning head is not cut off. */
export const roomFor = (height: number): Room => ({ side: Math.ceil(height * 0.28), top: Math.ceil(height * 0.08) });
export const isStill = (s: Shape) => Object.keys(s).length === 0;

const LEGS = 0.3; // the legs end here
const noise = (x: number, y: number) => { // blocks of 5 px, so the body breaks into flakes instead of single dots
  const n = Math.sin((x / 5 | 0) * 127.1 + (y / 5 | 0) * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
/** Draws one frame. `way` is 1 to lean right and -1 to lean left. */
export function bake(src: Pixels, shape: Shape, way: 1 | -1 = 1): Pixels {
  const { data: from, width: w, height: h } = src, { side, top } = roomFor(h), width = w + side * 2, height = h + top;
  const data = new Uint8ClampedArray(width * height * 4);
  const { sx = 1, sy = 1, lean = 0, step = 0, sway = 0, sit = 1, glow, gone = 0 } = shape;
  const legs = LEGS * h, cut = legs * (1 - sit);
  const at = (x: number, y: number, c: number) => x < 0 || y < 0 || x >= w || y >= h ? 0 : from[(y * w + x) * 4 + c];
  for (let oy = 0; oy < height; oy++) {
    let up = (height - 1 - oy) / sy; // height above the feet in the still image
    up = up < legs * sit ? up / sit : up + cut;
    const bent = (lean * way * (up / h) ** 1.4 + sway * Math.sin(up / h * 7)) * h;
    for (let ox = 0; ox < width; ox++) {
      const x = (ox - width / 2 + 0.5 - bent) / sx + w / 2 - 0.5;
      if (x < -1 || x > w) continue;
      let y = h - 1 - up;
      if (step && up < legs) { // one leg rises, most at the foot; the middle of the figure blends the two halves
        const half = Math.max(-1, Math.min(1, (x - w / 2) / (w * 0.12))), lifted = Math.max(0, step > 0 ? -half : half);
        y += Math.abs(step) * h * lifted * (1 - up / legs);
      }
      if (y < -1 || y > h) continue;
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      const w00 = (1 - fx) * (1 - fy) * at(x0, y0, 3), w10 = fx * (1 - fy) * at(x0 + 1, y0, 3), w01 = (1 - fx) * fy * at(x0, y0 + 1, 3), w11 = fx * fy * at(x0 + 1, y0 + 1, 3);
      let a = w00 + w10 + w01 + w11; if (a < 1) continue; // weights carry alpha, so transparent pixels do not tint the edge
      const i = (oy * width + ox) * 4;
      for (let c = 0; c < 3; c++) data[i + c] = (w00 * at(x0, y0, c) + w10 * at(x0 + 1, y0, c) + w01 * at(x0, y0 + 1, c) + w11 * at(x0 + 1, y0 + 1, c)) / a;
      if (glow) for (let c = 0; c < 3; c++) data[i + c] += (glow[c] - data[i + c]) * glow[3];
      if (gone) { // the head goes first; flakes about to leave shine
        const left = noise(x0, y0) * 0.6 + (1 - up / h) * 0.4 - gone;
        if (left < 0) a = 0;
        else if (left < 0.07) { data[i] = 255; data[i + 1] = 240; data[i + 2] = 190; }
      }
      data[i + 3] = a;
    }
  }
  return { data, width, height };
}
