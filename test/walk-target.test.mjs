import test from 'node:test';
import assert from 'node:assert/strict';
import { SteeringFinger, WalkTarget, isWalkClick, pageToMap } from '../src/client/walk-target.ts';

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

test('the left mouse button, a finger and a pen walk; other buttons and Ctrl+click do not', () => {
  const press = (over) => isWalkClick({ pointerType: 'mouse', button: 0, ctrlKey: false, ...over });
  for (const yes of [{}, { pointerType: 'touch' }, { pointerType: 'pen' }]) assert.ok(press(yes), JSON.stringify(yes));
  for (const other of [{ button: 1 }, { button: 2 }, { ctrlKey: true }]) assert.ok(!press(other), JSON.stringify(other));
});

const finger = (clientX, clientY, pointerId = 1, pointerType = 'touch') => ({ clientX, clientY, pointerId, pointerType });

test('a short tap does not steer, a held finger does until it is lifted', () => {
  const f = new SteeringFinger(); f.down(finger(100, 100), 1000);
  assert.equal(f.aim(1100), undefined);
  assert.deepEqual(f.aim(1250), { x: 100, y: 100 }); // held still: the map moves under it
  assert.equal(f.aim(1300), undefined); // not in every frame
  assert.deepEqual(f.aim(1350), { x: 100, y: 100 });
  f.up(finger(100, 100)); assert.equal(f.aim(9000), undefined);
});

test('a dragged finger steers at once, a trembling one waits', () => {
  const f = new SteeringFinger(); f.down(finger(100, 100), 1000);
  f.move(finger(105, 100)); assert.equal(f.aim(1050), undefined);
  f.move(finger(140, 100)); assert.deepEqual(f.aim(1060), { x: 140, y: 100 });
  f.move(finger(200, 100)); assert.equal(f.aim(1076), undefined); // ten times a second at most
  assert.deepEqual(f.aim(1160), { x: 200, y: 100 });
});

test('the newest finger steers and the mouse never does', () => {
  const f = new SteeringFinger(); f.down(finger(10, 10, 1), 0); f.down(finger(50, 50, 2), 0);
  f.move(finger(99, 99, 1)); f.up(finger(99, 99, 1));
  assert.deepEqual(f.aim(300), { x: 50, y: 50 });
  f.drop(); f.down(finger(10, 10, 3, 'mouse'), 400);
  assert.equal(f.aim(9000), undefined);
});
