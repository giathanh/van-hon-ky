// Where a click or a finger sends the hero. No Phaser or DOM at load time: test/walk-target.test.mjs loads this file directly.

export type Point = { x: number; y: number };
/** Where a character's centre may stand. The server clamps `move` to the same box. */
export const WALK_AREA = { left: 40, right: 1560, top: 40, bottom: 1060 };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const clampToWalk = ({ x, y }: Point): Point => ({ x: clamp(x, WALK_AREA.left, WALK_AREA.right), y: clamp(y, WALK_AREA.top, WALK_AREA.bottom) });

type Press = Pick<PointerEvent, 'button' | 'ctrlKey'>;
/** A finger, a pen or the left mouse button. Ctrl+click opens the context menu on macOS. */
export const isWalkClick = (e: Press) => e.button === 0 && !e.ctrlKey;

type Touch = Pick<PointerEvent, 'pointerId' | 'pointerType' | 'clientX' | 'clientY'>;
/** A finger that stays on the ground steers: the map moves under it, so its spot is read again and again. A short tap only sets a goal. */
export class SteeringFinger {
  static readonly HOLD_MS = 250; static readonly SLIP_PX = 12; static readonly EVERY_MS = 100;
  private held?: { id: number; from: Point; at: Point; nextAim: number; aimed: number };

  /** The newest finger steers. A mouse only clicks. */
  down(e: Touch, now: number) {
    if (e.pointerType === 'mouse') return;
    const at = { x: e.clientX, y: e.clientY };
    this.held = { id: e.pointerId, from: at, at, nextAim: now + SteeringFinger.HOLD_MS, aimed: -Infinity };
  }
  move(e: Touch) {
    const h = this.held; if (h?.id !== e.pointerId) return;
    h.at = { x: e.clientX, y: e.clientY };
    if (Math.hypot(h.at.x - h.from.x, h.at.y - h.from.y) > SteeringFinger.SLIP_PX) h.nextAim = Math.min(h.nextAim, h.aimed + SteeringFinger.EVERY_MS); // a drag needs no hold first
  }
  up(e: Pick<Touch, 'pointerId'>) { if (this.held?.id === e.pointerId) this.held = undefined; }
  drop() { this.held = undefined; }
  /** The page position to walk to now, or nothing while there is no new one to take. */
  aim(now: number): Point | undefined {
    const h = this.held; if (!h || now < h.nextAim) return undefined;
    h.aimed = now; h.nextAim = now + SteeringFinger.EVERY_MS;
    return h.at;
  }
}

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
