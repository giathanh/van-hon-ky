// Water, houses and trees stop everybody and only bridges lead across water, yet every place that matters can still be reached on foot.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { DUNGEON, MAPS, MONSTERS, NPCS, PORTALS } from '../dist-server/world.js';
import { PLACES } from '../dist-server/village-life.js';
import { canStand, headFor, nearestGround, walk } from '../dist-server/terrain.js';
import { SCENERY, SOLID } from '../dist-server/scenery.js';
import { PENS, PLOTS } from '../dist-server/farm-rules.js';
import { layout, solids } from '../design/vat-can.mjs';
import { WalkTarget } from '../src/client/walk-target.ts';
import { boot, sleep, waitFor } from './helpers.mjs';

const { player, ws, close } = await boot();
after(close);
const FEET = 42, feet = (x, y) => ({ x, y: y - FEET });
const NORTH = feet(960, 880), SOUTH = feet(960, 1030); // the two banks of the brook in Sơn Thôn
const onBridge = (p) => p.x >= 760 && p.x < 840;

/** Follows headFor() the way main.ts does; returns every position on the way. */
function travel(map, from, to, reach = 4) {
  const target = new WalkTarget(), path = [from]; target.set(nearestGround(map, to));
  while (target.goal && path.length < 3000) {
    const at = path.at(-1), way = target.heading(at, reach, headFor(map, at, target.goal));
    path.push(walk(map, at, { x: at.x + way.x * reach, y: at.y + way.y * reach }, reach * Math.hypot(way.x, way.y)));
  }
  assert.equal(target.goal, undefined, `${map}: stuck at ${JSON.stringify(path.at(-1))}`);
  return path;
}

test('gates, arrivals, people and monsters of every map can be reached from the spawn point', () => {
  for (const map of [...Object.keys(MAPS), 'bicanh:x']) {
    const places = [...PORTALS, ...NPCS, ...MONSTERS].filter((o) => o.map === map).concat(PORTALS.filter((p) => p.to === map).map((p) => ({ x: p.tx, y: p.ty })));
    if (map === 'village') places.push(...Object.values(PLACES).map(([x, y]) => feet(x, y)));
    if (map === 'nongtrai') places.push(...[...PLOTS, ...Object.values(PENS)].map(({ x, y }) => feet(x, y)));
    if (map === 'bicanh:x') places.push(DUNGEON.arrival, ...DUNGEON.monsters);
    assert.ok(canStand(map, { x: 800, y: 620 }), `${map}: spawn`);
    for (const { x, y } of places) {
      assert.ok(canStand(map, { x, y }), `${map} ${x},${y} is blocked`);
      const end = travel(map, { x: 800, y: 620 }, { x, y }).at(-1);
      assert.ok(Math.hypot(end.x - x, end.y - y) < 1e-6, `${map} ${x},${y}`);
    }
  }
});

test('Sơn Thôn: the banks meet on the bridge and nowhere else', () => {
  for (const [from, to] of [[NORTH, SOUTH], [SOUTH, NORTH]]) {
    const path = travel('village', from, to);
    assert.ok(path.every((p) => canStand('village', p)));
    const crossing = path.filter((p) => p.y + FEET > 940 && p.y + FEET < 970);
    assert.ok(crossing.length && crossing.every(onBridge), 'crossed beside the bridge');
  }
  // With the bridge taken away no cell of the south bank is connected to the north any more.
  const shut = (c, r) => (c >= 76 && c < 84 && r >= 90 && r < 101) || !canStand('village', feet(c * 10 + 5, r * 10 + 5));
  const seen = new Set(['80,66']);
  for (const cell of seen) {
    const [c, r] = cell.split(',').map(Number);
    for (const [x, y] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) if (x >= 4 && x <= 156 && y >= 8 && y < 110 && !shut(x, y)) seen.add(`${x},${y}`);
  }
  assert.ok(!seen.has('96,103'), 'there is a way around the bridge');
});

test('walking straight at a river stops at the bank, whatever the direction and the length of the step', () => {
  for (const reach of [1, 4, 40, 400]) for (const [from, to] of [[NORTH, SOUTH], [SOUTH, NORTH]]) {
    let at = from;
    for (let i = 0; i < 400; i++) at = walk('village', at, { x: at.x, y: to.y }, reach);
    assert.ok(canStand('village', at));
    assert.ok(from === NORTH ? at.y + FEET < 940 : at.y + FEET > 970, `reach ${reach} got to ${at.y + FEET}`);
  }
});

test('along a slanted shore the hero slides on instead of sticking', () => {
  let at = feet(1040, 850); // only the right key is held, and the pond bulges up in front
  for (let i = 0; i < 120; i++) at = walk('village', at, { x: at.x + 4, y: at.y }, 4);
  assert.ok(at.x > 1250 && canStand('village', at), JSON.stringify(at));
});

test('scenery.ts was written again after the last change of the layout or of a sprite (node design/vat-can.mjs)', () => {
  const maps = layout();
  assert.deepEqual(SCENERY, maps);
  assert.deepEqual(SOLID, solids(maps));
});

test('nobody walks through a house or a trunk, but people pass behind roofs and under crowns', () => {
  for (const [map, rows] of Object.entries(SCENERY)) for (const [key, x, foot, scale] of rows) {
    if (x < 60 || x > 1540 || foot > 1050 || foot < 200) continue; // the rim of the map
    const base = SOLID[key]; if (!base || base.length > 1) continue;
    const [offset, half, depth] = base[0], cx = x + offset * scale;
    assert.ok(!canStand(map, feet(cx, foot - depth * scale / 2)), `${map}: ${key} at ${x},${foot} is not solid`);
    if (!/building|house|pavilion/.test(key)) continue;
    let at = nearestGround(map, feet(cx, foot + 30)); // straight at the front door
    for (let i = 0; i < 100; i++) at = walk(map, at, { x: at.x, y: at.y - 4 }, 4);
    assert.ok(canStand(map, at) && at.y + FEET >= foot - 1e-6, `${map}: ${key} at ${x},${foot} lets people in at ${at.x},${at.y + FEET}`);
  }
  const [, x, foot, scale] = SCENERY.village.find(([key]) => key === 'village/tree4-10'); // the banyan on the square
  assert.ok(canStand('village', feet(x + 80 * scale, foot - 20)), 'the crown must not block');
});

test('a click on a lake leads to its shore; an unknown map has no obstacles', () => {
  const shore = nearestGround('village', feet(1255, 902));
  assert.ok(canStand('village', shore) && Math.hypot(shore.x - 1255, shore.y + FEET - 902) < 120);
  assert.deepEqual(walk('nowhere', { x: 100, y: 100 }, { x: 130, y: 140 }, 25), { x: 115, y: 120 });
  assert.deepEqual(walk('nowhere', { x: 100, y: 100 }, { x: -50, y: 100 }, 500), { x: 40, y: 100 });
  assert.ok(canStand('__proto__', { x: 800, y: 620 }));
});

test('room: riders are stopped too, and a position saved in the middle of the pond is moved to dry ground', async () => {
  const { Client } = await import('@colyseus/sdk');
  const join = async (set, state) => {
    const room = await new Client(ws).joinOrCreate('world', { token: (await player(set, state)).token });
    for (const type of ['vfx', 'toast', 'result', 'chat', 'syncState', 'gain']) room.onMessage(type, () => {});
    const me = () => room.state?.players?.get(room.sessionId);
    await waitFor(me, 'state sync');
    return { room, me };
  };
  const [swimmer, rider] = await Promise.all([join({ x: 1255, y: 860 }), join({ x: SOUTH.x, y: SOUTH.y }, { activeMount: 'Tiên Hạc', activeWing: 'Hỏa Diễm Chi Dực' })]);
  assert.ok(canStand('village', swimmer.me()));
  assert.ok(rider.me().mount);
  for (let i = 0; i < 30; i++) { rider.room.send('move', NORTH); await sleep(40); }
  assert.ok(canStand('village', rider.me()) && rider.me().y + FEET > 970, `rider got to ${rider.me().y + FEET}`);
  await Promise.all([swimmer.room.leave(), rider.room.leave()]);
});
