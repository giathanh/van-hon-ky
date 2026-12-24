// Keeps monster name tags apart when monsters crowd. No Phaser import: test/labels.test.mjs loads this file directly.

/** A tag at its natural place: `x` is its middle, `top` its upper edge, all in world pixels. */
export type Tag = { id: string; x: number; top: number; w: number; h: number };
/** What is remembered per tag between calls, so a crowd does not reshuffle on every step. */
export type Memory = Map<string, { rank: number; shift: number }>;

const GAP = 3;
const RERANK = 24; // a monster has to pass another by this much before their tags trade places
const STICKY = 40; // a tag keeps its last place unless another is closer to home by more than this
const DOWN = 3; // moving down covers the monsters themselves, so it is for the top edge and big crowds

/**
 * Vertical shift of every tag so that none overlap. The monster in front keeps its tag at home and those behind go up,
 * which matches how the bodies overlap. Cheap enough to run several times a second: a map holds at most a few dozen monsters.
 */
export function spreadTags(tags: Tag[], memory: Memory, minTop = 0): Map<string, number> {
  const alive = new Set(tags.map(t => t.id));
  for (const id of memory.keys()) if (!alive.has(id)) memory.delete(id);
  for (const t of tags) {
    const known = memory.get(t.id);
    if (!known) memory.set(t.id, { rank: t.top, shift: 0 });
    else if (Math.abs(t.top - known.rank) > RERANK) known.rank = t.top;
  }
  const order = [...tags].sort((a, b) => memory.get(b.id)!.rank - memory.get(a.id)!.rank || (a.id < b.id ? -1 : 1));
  const placed: Tag[] = [], shifts = new Map<string, number>();
  for (const t of order) {
    const near = placed.filter(p => Math.abs(p.x - t.x) < (p.w + t.w) / 2 + GAP), before = memory.get(t.id)!;
    const free = (top: number) => top >= minTop && near.every(p => top + t.h + GAP <= p.top + 1e-6 || top >= p.top + p.h + GAP - 1e-6);
    let best = t.top, cost = Infinity;
    for (const top of [t.top, ...near.flatMap(p => [p.top - t.h - GAP, p.top + p.h + GAP])]) {
      if (!free(top)) continue;
      const shift = top - t.top, c = (shift > 0 ? shift * DOWN : -shift) - (before.shift && Math.abs(shift - before.shift) < RERANK ? STICKY : 0);
      if (c < cost) { cost = c; best = top; }
    }
    before.shift = best - t.top;
    shifts.set(t.id, before.shift);
    placed.push({ ...t, top: best });
  }
  return shifts;
}
