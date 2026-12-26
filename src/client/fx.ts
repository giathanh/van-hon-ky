// No Phaser import here: test/fx.test.mjs loads this file directly.

export const FOOT = 42; // a character's feet are this far below its centre
export const FIGURE_SCALE = 0.34; // every figure frame is drawn at this scale, whatever pose it shows
export const WALK_CANVAS_H = 246; // walk frames share this canvas height, feet on its bottom edge
/** Vertical origin of a figure frame. Đạo Ảnh cast frames sit on taller canvases than walk frames, so the origin
 *  moves to keep their feet exactly where the walk frames' feet are (WALK_CANVAS_H / 2 below the centre). */
export const figureOriginY = (key: string, canvasH: number) => key.startsWith('cast-') && canvasH > 0 ? 1 - WALK_CANVAS_H / 2 / canvasH : 0.5;
export const depthAt = (y: number) => 5 + y / 1000;
/** Draw order of a monster whose centre is at `y`: the same Y scale as props, NPCs and players on every map. */
export const monsterDepth = (y: number) => depthAt(y);
/** Farm speech bubbles sit above the light layer (8) and the weather (8.2), just under names (8.4), so they read at night. */
export const BUBBLE_DEPTH = 8.3;

/** Art shown where a skill lands. Fixed per weapon and skill, so a move always looks the same. */
export const HIT_FX: Record<string, { normal: string; q: string; w: string; r: string }> = {
  'Kiếm': { normal: 'fxwater-11', q: 'fxdark-15', w: 'fxdark-4', r: 'fx-swordarray' },
  'Đao': { normal: 'fxfire-10', q: 'fxfire-1', w: 'fxfire-7', r: 'fx-meteor' },
  'Trượng': { normal: 'fxwater-4', q: 'fxwater-1', w: 'fxwater-9', r: 'fx-waterdragon' },
  'Quyền': { normal: 'fxfire-9', q: 'fxfire-8', w: 'fx-earthspike', r: 'fx-palm' },
  'Cung': { normal: 'fxwater-7', q: 'fxdark-2', w: 'fxwater-5', r: 'fx-phoenix' },
  'Quạt': { normal: 'fxwater-2', q: 'fxwater-13', w: 'fxwater-15', r: 'fx-tornado' },
  'Thương': { normal: 'fxdark-4', q: 'fxfire-4', w: 'fxfire-15', r: 'fxfire-11' },
  'Bút': { normal: 'fxdark-1', q: 'fxdark-3', w: 'fxdark-5', r: 'fx-void' },
};
export function hitFx(weapon: string, skill: string): string {
  const set = Object.hasOwn(HIT_FX, weapon) ? HIT_FX[weapon] : HIT_FX['Kiếm'];
  return Object.hasOwn(set, skill) ? set[skill as keyof typeof set] : set.normal;
}

// Which way the art points as drawn, in degrees (0 = right, -90 = up).
const ART_HEADING: Record<string, number> = { 'fx-sword': -150, 'fx-ice': -90 };
/** Sprite angle that makes the art's tip lead along (dx, dy). */
export const flightAngle = (key: string, dx: number, dy: number) => Math.atan2(dy, dx) * 180 / Math.PI - (ART_HEADING[key] ?? 0);

/** Short enough that the hit still answers the key press, longer for a farther target. */
export const flightMs = (dx: number, dy: number) => Math.round(Math.min(160, Math.max(80, Math.hypot(dx, dy) * 0.8)));

/** The still image of a figure. Spirit forms are drawn mid-stride in frame 0, so they stand in frame 1, where the feet are together. */
export const standFrame = (look: string) => look.replace(/^(anim-.+)-0$/, '$1-1');

/** Walk frame 0..3. char-right-2.png faces left, so frame 0 stands in until the art is fixed. */
export function walkFrame(prefix: string, dir: string, step: number): number {
  return prefix === 'char' && dir === 'right' && step === 2 ? 0 : step;
}
