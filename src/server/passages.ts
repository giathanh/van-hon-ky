// How close a player has to be to leave a map. Pure rules shared by the room, the client and the tests. Imports nothing.

type Point = { x: number; y: number };
/** Reach of an ordinary gate, from its centre. */
export const GATE_REACH = 120;
/** A figure's position is its centre; its feet are this much lower (FOOT in client/fx.ts). */
const FEET = 42;

/** Passages without a gate: walking onto this ground is enough. Corners in map coordinates, by portal id. */
export const GROUNDS: Record<string, [number, number][]> = {
  'p-village-farm': [[228, 758], [492, 742], [482, 892], [210, 906]], // the field painted by design/dung-son-thon.py
};
export const hasGate = (portal: { id: string }) => !Object.hasOwn(GROUNDS, portal.id);

/** The painted edge of a ground is ragged, so a step beside it still counts. */
const EDGE = 16;

/** Ray casting: a point is inside when a line to the right crosses the outline an odd number of times. */
function inside(corners: [number, number][], x: number, y: number) {
  let odd = false;
  corners.forEach(([ax, ay], i) => {
    const [bx, by] = corners[(i + 1) % corners.length];
    if (ay > y !== by > y && x < ax + (y - ay) / (by - ay) * (bx - ax)) odd = !odd;
  });
  return odd;
}
function toOutline(corners: [number, number][], x: number, y: number) {
  return Math.min(...corners.map(([ax, ay], i) => {
    const [bx, by] = corners[(i + 1) % corners.length], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(ax + t * dx - x, ay + t * dy - y);
  }));
}
function onGround(corners: [number, number][], x: number, y: number) { return inside(corners, x, y) || toOutline(corners, x, y) < EDGE; }
/** May somebody standing here take this passage? Both must be on the same map already. */
export const canTake = (portal: Point & { id: string }, who: Point) =>
  hasGate(portal) ? Math.hypot(portal.x - who.x, portal.y - who.y) < GATE_REACH : onGround(GROUNDS[portal.id], who.x, who.y + FEET);
