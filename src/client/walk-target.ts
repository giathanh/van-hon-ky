// Where a mouse click sends the hero. No Phaser or DOM at load time: test/walk-target.test.mjs loads this file directly.

export type Point = { x: number; y: number };
/** Where a character's centre may stand. The server clamps `move` to the same box. */
export const WALK_AREA = { left: 40, right: 1560, top: 40, bottom: 1060 };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const clampToWalk = ({ x, y }: Point): Point => ({ x: clamp(x, WALK_AREA.left, WALK_AREA.right), y: clamp(y, WALK_AREA.top, WALK_AREA.bottom) });

type Press = Pick<PointerEvent, 'pointerType' | 'button' | 'ctrlKey'>;
/** Left mouse button only: fingers have the stick, and Ctrl+click opens the context menu on macOS. */
export const isWalkClick = (e: Press) => e.pointerType === 'mouse' && e.button === 0 && !e.ctrlKey;

type Box = { left: number; top: number; width: number; height: number };
/** Page position -> map position. `canvas` is the box on the page, `view` the part of the map the camera shows in it. */
export const pageToMap = (page: Point, canvas: Box, view: { x: number; y: number; width: number; height: number }): Point => ({
  x: view.x + (page.x - canvas.left) / canvas.width * view.width,
  y: view.y + (page.y - canvas.top) / canvas.height * view.height,
});

export class WalkTarget {
  goal?: Point;

  /** A new goal replaces the old one. Outside the walkable box it moves to the edge, so it can always be reached. */
  set(to: Point) { return (this.goal = clampToWalk(to)); }
  cancel() { this.goal = undefined; }

  /**
   * `via` is where to head first when something lies in between (headFor() in terrain.ts); only the goal itself ends the walk.
   * Direction for this frame, or nothing without a goal. `reach` is how far the hero gets in the frame.
   * The last step is shorter than 1, so the hero lands on the goal instead of swinging around it; the goal is then done.
   */
  heading(from: Point, reach: number, via = this.goal): Point | undefined {
    if (!this.goal || !via || !(reach > 0)) return undefined;
    const dx = via.x - from.x, dy = via.y - from.y, d = Math.hypot(dx, dy);
    if (d > reach) return { x: dx / d, y: dy / d };
    if (via.x === this.goal.x && via.y === this.goal.y) this.cancel();
    return { x: dx / reach, y: dy / reach };
  }
}
