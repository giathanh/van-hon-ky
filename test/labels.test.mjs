import test from 'node:test';
import assert from 'node:assert/strict';
import { spreadTags } from '../src/client/labels.ts';

const tag = (id, x, top, w = 100, h = 48) => ({ id, x, top, w, h });
const clash = (tags, shifts) => tags.flatMap((a, i) => tags.slice(i + 1).filter((b) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.top + shifts.get(a.id) - b.top - shifts.get(b.id)) < (a.top + shifts.get(a.id) < b.top + shifts.get(b.id) ? a.h : b.h)).map((b) => `${a.id}/${b.id}`));

test('tags with room stay at home', () => {
  const tags = [tag('a', 100, 300), tag('b', 260, 300), tag('c', 100, 400)];
  assert.deepEqual([...spreadTags(tags, new Map()).values()], [0, 0, 0]);
});

test('a crowd with a boss in it never overlaps, and the front monster keeps its tag', () => {
  const tags = [tag('a', 400, 500), tag('b', 410, 505), tag('c', 395, 490), tag('boss', 405, 498, 170, 52), tag('d', 400, 500)];
  const shifts = spreadTags(tags, new Map());
  assert.deepEqual(clash(tags, shifts), []);
  assert.equal(shifts.get('b'), 0);
});

test('tags near the top edge of the map stay on it', () => {
  const tags = [tag('a', 400, 10), tag('b', 400, 12), tag('c', 400, 8)], shifts = spreadTags(tags, new Map());
  assert.deepEqual(clash(tags, shifts), []);
  for (const t of tags) assert.ok(t.top + shifts.get(t.id) >= 0);
});

test('a jostling crowd keeps its order: tags do not trade places on small steps', () => {
  const memory = new Map(); let n = 7;
  const rnd = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648;
  const home = [0, 1, 2, 3, 4].map((i) => ({ id: 'm' + i, x: 400 + i * 12, top: 500 + i * 4 }));
  let last, jumps = 0;
  for (let step = 0; step < 200; step++) {
    const tags = home.map((h) => tag(h.id, h.x + rnd() * 8 - 4, h.top + rnd() * 8 - 4)), shifts = spreadTags(tags, memory);
    assert.deepEqual(clash(tags, shifts), []);
    const now = tags.map((t) => t.top + shifts.get(t.id));
    if (last && now.some((y, i) => Math.abs(y - last[i]) > 40)) jumps++;
    last = now;
  }
  assert.equal(jumps, 0);
});
