import test from 'node:test';
import assert from 'node:assert/strict';
import { WalkTarget, isWalkClick, pageToMap } from '../src/client/walk-target.ts';

/** Moves the way update() in main.ts does, until the goal is done. */
function walk(target, from, reach = 3.7, maxFrames = 2000) {
  const pos = { ...from }; let frames = 0;
  while (target.goal && frames++ < maxFrames) {
    const way = target.heading(pos, reach);
    pos.x += way.x * reach; pos.y += way.y * reach;
  }
  return { pos, frames };
}
const near = (a, b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-6, `${JSON.stringify(a)} is not ${JSON.stringify(b)}`);

test('the hero walks straight at full speed, lands on the goal and stops', () => {
  const t = new WalkTarget(); t.set({ x: 400, y: 500 });
  assert.deepEqual(t.heading({ x: 100, y: 100 }, 5), { x: 0.6, y: 0.8 });
  const { pos, frames } = walk(t, { x: 100, y: 100 });
  near(pos, { x: 400, y: 500 });
  assert.equal(frames, Math.ceil(500 / 3.7));
  assert.equal(t.heading(pos, 3.7), undefined);
});

test('a click on the spot where the hero stands is done at once', () => {
  const t = new WalkTarget(); t.set({ x: 300, y: 300 });
  assert.deepEqual(t.heading({ x: 300, y: 300 }, 4), { x: 0, y: 0 });
  assert.equal(t.goal, undefined);
});

test('a new click replaces the goal on the way', () => {
  const t = new WalkTarget(); t.set({ x: 900, y: 300 });
  t.heading({ x: 300, y: 300 }, 4);
  t.set({ x: 300, y: 800 });
  assert.deepEqual(t.heading({ x: 300, y: 300 }, 4), { x: 0, y: 1 });
  near(walk(t, { x: 300, y: 300 }).pos, { x: 300, y: 800 });
});

test('a goal outside the walkable box ends at its edge', () => {
  for (const [click, edge] of [[{ x: -50, y: 500 }, { x: 40, y: 500 }], [{ x: 1600, y: 1100 }, { x: 1560, y: 1060 }], [{ x: 700, y: 0 }, { x: 700, y: 40 }]]) {
    const t = new WalkTarget(); assert.deepEqual(t.set(click), edge);
    near(walk(t, { x: 800, y: 620 }).pos, edge);
  }
});

test('a cancelled goal gives no direction any more', () => {
  const t = new WalkTarget(); t.set({ x: 900, y: 300 }); t.cancel();
  assert.equal(t.heading({ x: 300, y: 300 }, 4), undefined);
});

test('a frame without time keeps the goal', () => {
  const t = new WalkTarget(); t.set({ x: 900, y: 300 });
  assert.equal(t.heading({ x: 300, y: 300 }, 0), undefined);
  assert.deepEqual(t.goal, { x: 900, y: 300 });
});

test('page positions follow the camera and the size of the canvas', () => {
  const view = { x: 200, y: 150, width: 1280, height: 800 };
  assert.deepEqual(pageToMap({ x: 640, y: 400 }, { left: 0, top: 0, width: 1280, height: 800 }, view), { x: 840, y: 550 });
  assert.deepEqual(pageToMap({ x: 420, y: 230 }, { left: 100, top: 30, width: 640, height: 400 }, view), { x: 840, y: 550 }); // half size, with bars around it
});

test('only the left mouse button walks', () => {
  const press = (over) => isWalkClick({ pointerType: 'mouse', button: 0, ctrlKey: false, ...over });
  assert.ok(press());
  for (const other of [{ pointerType: 'touch' }, { pointerType: 'pen' }, { button: 1 }, { button: 2 }, { ctrlKey: true }]) assert.ok(!press(other), JSON.stringify(other));
});
