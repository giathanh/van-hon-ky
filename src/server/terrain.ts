// Where characters may walk: water, houses, trees and other standing things stop them, bridges carry them over water. Pure rules shared by both sides,
// so the client predicts exactly what the room decides. Positions are those of Player.x/y, the middle of a figure.
import { baseMap } from './farm-rules.js';
import { SCENERY, SOLID } from './scenery.js';
import { WATER_CELLS } from './water-map.js';

export type Point = { x: number; y: number };
const CELL = 10, COLS = 160, ROWS = 110;
/** A figure is drawn 42 px above its feet, and it is the feet that get wet. */
const FEET = 42;
const AREA = { left: 40, right: 1560, top: 40, bottom: 1060 };
const START: Point = { x: 800, y: 620 }; // free on every map (test/terrain.test.mjs)
const STRIDE = 5; // shorter than a cell, so no step jumps over an obstacle
/** Straight on, else along the edge. None of them leads backwards, so nobody trembles in a corner. */
const TURNS = [0, Math.PI / 6, -Math.PI / 6, Math.PI / 3, -Math.PI / 3];

const MIN_RADIUS = 7.5; // reaches the middle of a cell wherever the ellipse lies
const SIDESTEPS = [4, 8, 12, -4, -8, -12]; // enough to get round the corner of a cell

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const inArea = ({ x, y }: Point): Point => ({ x: clamp(x, AREA.left, AREA.right), y: clamp(y, AREA.top, AREA.bottom) });
const colOf = (x: number) => clamp(Math.floor(x / CELL), 0, COLS - 1);
const rowOf = (y: number) => clamp(Math.floor((y + FEET) / CELL), 0, ROWS - 1);
const cellOf = (p: Point) => rowOf(p.y) * COLS + colOf(p.x);
const centreOf = (cell: number): Point => inArea({ x: (cell % COLS + 0.5) * CELL, y: (Math.floor(cell / COLS) + 0.5) * CELL - FEET });

const grounds = new Map<string, Uint8Array>();
/** 1 for each cell under water or under the base of something that stands there. */
function closedCells(name: string): Uint8Array {
  const closed = new Uint8Array(COLS * ROWS);
  if (Object.hasOwn(WATER_CELLS, name)) WATER_CELLS[name].forEach((row, r) => {
    for (let c = 0; c < COLS; c++) if (parseInt(row[c >> 2], 16) & (8 >> (c & 3))) closed[r * COLS + c] = 1;
  });
  for (const [art, x, foot, scale, mirrored] of SCENERY[name]) for (const [offset, half, depth, lift] of SOLID[art] ?? []) {
    const cx = x + (mirrored ? -offset : offset) * scale, front = foot - lift * scale, cy = front - depth / 2 * scale;
    const rx = Math.max(half * scale, MIN_RADIUS), ry = Math.max(depth / 2 * scale, MIN_RADIUS); // a thin post still fills a cell
    // Round at the back, straight at the front down to the foot line: whoever stands beside it is drawn in front of it, not behind the wall.
    for (let r = Math.max(0, Math.floor((cy - ry) / CELL)); r < Math.min(ROWS, front / CELL); r++)
      for (let c = Math.max(0, Math.floor((cx - rx) / CELL)); c <= Math.min(COLS - 1, (cx + rx) / CELL); c++)
        if (((c + 0.5) * CELL - cx) ** 2 / rx ** 2 + Math.min(0, (r + 0.5) * CELL - cy) ** 2 / ry ** 2 <= 1) closed[r * COLS + c] = 1;
  }
  return closed;
}
/** 1 for each cell that can be reached on foot. Banks that no bridge leads to and gaps nobody fits into count as closed. Undefined for unknown maps. */
function groundOf(map: string): Uint8Array | undefined {
  const name = map.startsWith('bicanh:') ? 'bicanh' : baseMap(map); // every secret realm looks the same
  const known = grounds.get(name); if (known) return known;
  if (!Object.hasOwn(SCENERY, name)) return undefined;
  const closed = closedCells(name), open = new Uint8Array(COLS * ROWS), queue = [cellOf(START)];
  const left = colOf(AREA.left), right = colOf(AREA.right), top = rowOf(AREA.top), bottom = rowOf(AREA.bottom);
  open[queue[0]] = 1;
  for (const cell of queue) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const c = cell % COLS + dc, r = Math.floor(cell / COLS) + dr, next = r * COLS + c;
    if (c < left || c > right || r < top || r > bottom || open[next] || closed[next]) continue;
    open[next] = 1; queue.push(next);
  }
  grounds.set(name, open);
  return open;
}

export const canStand = (map: string, p: Point) => { const open = groundOf(map); return !open || open[cellOf(p)] === 1; };

/** The point itself when somebody can stand there, otherwise the closest one where that is so. */
export function nearestGround(map: string, p: Point): Point {
  const open = groundOf(map), at = inArea(p);
  if (!open || open[cellOf(at)]) return at;
  let best = Infinity, found = START;
  for (let cell = 0; cell < open.length; cell++) {
    if (!open[cell]) continue;
    const x = cell % COLS * CELL, y = Math.floor(cell / COLS) * CELL - FEET;
    const near = inArea({ x: clamp(at.x, x + 1, x + CELL - 1), y: clamp(at.y, y + 1, y + CELL - 1) }), d = Math.hypot(near.x - at.x, near.y - at.y);
    if (d < best) { best = d; found = near; }
  }
  return found;
}

/** Walks up to `reach` px towards `to`, along the edge of what is in the way, and stops where it cannot get closer. */
export function walk(map: string, from: Point, to: Point, reach: number): Point {
  const open = groundOf(map), goal = inArea(to);
  let at = nearestGround(map, from), left = reach;
  while (left > 0) {
    const dx = goal.x - at.x, dy = goal.y - at.y, d = Math.hypot(dx, dy);
    if (d < 1e-6) break;
    const step = open ? Math.min(STRIDE, left, d) : Math.min(left, d);
    let next: Point | undefined;
    for (const turn of TURNS) {
      const cos = Math.cos(turn), sin = Math.sin(turn), k = step / d * cos;
      const p = inArea({ x: at.x + (dx * cos - dy * sin) * k, y: at.y + (dx * sin + dy * cos) * k });
      if (!open || open[cellOf(p)]) { next = p; break; }
    }
    for (const side of next || !open ? [] : SIDESTEPS) { // facing the corner of a cell: go sideways if the way is free just beyond it
      const ux = dx / d, uy = dy / d, beside = { x: at.x - uy * side, y: at.y + ux * side };
      if (!open![cellOf(beside)] || !open![cellOf({ x: beside.x + ux * STRIDE, y: beside.y + uy * STRIDE })]) continue;
      const k = Math.sign(side) * Math.min(step, Math.abs(side)), p = inArea({ x: at.x - uy * k, y: at.y + ux * k });
      if (open![cellOf(p)]) { next = p; break; }
    }
    if (!next) break;
    at = next; left -= step;
  }
  return at;
}

function isStraight(open: Uint8Array, a: Point, b: Point) {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (STRIDE - 1));
  for (let i = 1; i <= steps; i++) if (!open[cellOf({ x: a.x + (b.x - a.x) * i / steps, y: a.y + (b.y - a.y) * i / steps })]) return false;
  return true;
}

const AROUND = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]] as const; // 7/5 stands for the diagonal
/** Neighbours that can be entered; a diagonal needs both cells beside it, so no path cuts a corner. */
function* exits(open: Uint8Array, cell: number): Generator<[cell: number, cost: number]> {
  for (const [dc, dr, cost] of AROUND) { // the border cells are never open, so an index cannot wrap to the next row
    if (open[cell + dc + dr * COLS] && open[cell + dc] && open[cell + dr * COLS]) yield [cell + dc + dr * COLS, cost];
  }
}
let field: { open: Uint8Array; goal: number; far: Int32Array } | undefined; // the last one: a goal is asked for on every frame
/** Walking distance of every cell to the goal (Dijkstra with one bucket per distance). */
function distances(open: Uint8Array, goal: number): Int32Array {
  if (field?.open === open && field.goal === goal) return field.far;
  const far = new Int32Array(COLS * ROWS).fill(0x7fffffff), buckets: number[][] = [[goal]];
  far[goal] = 0;
  for (let d = 0; d < buckets.length; d++) for (const cell of buckets[d] ?? []) {
    if (far[cell] !== d) continue;
    for (const [next, cost] of exits(open, cell)) if (d + cost < far[next]) { far[next] = d + cost; (buckets[d + cost] ??= []).push(next); }
  }
  field = { open, goal, far };
  return far;
}

/** Where to head now to end up at `to`: the goal itself when the way is free, otherwise the next corner of the shortest way round. */
export function headFor(map: string, from: Point, to: Point): Point {
  const open = groundOf(map); if (!open) return to;
  const goal = nearestGround(map, to), at = nearestGround(map, from);
  if (isStraight(open, at, goal)) return goal;
  const far = distances(open, cellOf(goal));
  let cell = cellOf(at), aim = goal;
  for (let first = true; far[cell] > 0; first = false) {
    for (const [next] of exits(open, cell)) if (far[next] < far[cell]) cell = next;
    const p = centreOf(cell);
    if (!first && !isStraight(open, at, p)) break;
    aim = p;
  }
  return aim;
}
