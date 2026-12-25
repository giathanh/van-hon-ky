import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bodyPlan, castFrameAllowed, needsRepaint } from '../src/client/pose-guard.ts';

test('dying wins over rage, rage over a drawn cast frame', () => {
  assert.equal(bodyPlan({ dead: true, raging: true, casting: true }), 'death');
  assert.equal(bodyPlan({ dead: false, raging: true, casting: true }), 'shadow');
  assert.equal(bodyPlan({ dead: false, raging: false, casting: true }), 'cast');
  assert.equal(bodyPlan({ dead: false, raging: false, casting: false }), 'living');
});

test('reviving during Hắc Long Nộ repaints the shadow on the first update', () => {
  const dying = bodyPlan({ dead: true, raging: true, casting: false });
  assert.equal(needsRepaint('shadow', dying), false);
  const revived = bodyPlan({ dead: false, raging: true, casting: false });
  assert.equal(needsRepaint(dying, revived), true);
  assert.equal(needsRepaint(revived, revived), false); // and only once
});

test('reviving outside rage drops the death frame, staying alive repaints nothing', () => {
  assert.equal(needsRepaint('death', 'living'), true);
  assert.equal(needsRepaint('death', 'cast'), true);
  assert.equal(needsRepaint('living', 'living'), false);
  assert.equal(needsRepaint('cast', 'living'), false);
  assert.equal(needsRepaint(undefined, 'living'), false);
  assert.equal(needsRepaint(undefined, 'shadow'), true); // rage began
});

test('the outfit replaces the shadow once the rage is over', () => {
  assert.equal(needsRepaint('shadow', 'living'), true);
  assert.equal(needsRepaint('shadow', 'cast'), true);
  assert.equal(needsRepaint('shadow', 'shadow'), false);
});

const frame = (over = {}) => ({ now: 100, castUntil: 500, rageUntil: 0, meditating: false, castId: 3, liveId: 3, castedAs: 'daoanh:0', wearing: 'daoanh:0', ...over });
test('a cast frame shows only while its own cast runs in its own outfit', () => {
  assert.equal(castFrameAllowed(frame()), true);
  assert.equal(castFrameAllowed(frame({ wearing: 'daoanh:1' })), false, 'cycled Đạo Ảnh');
  assert.equal(castFrameAllowed(frame({ wearing: 'default' })), false, 'changed outfit');
  assert.equal(castFrameAllowed(frame({ liveId: 4 })), false, 'cancelled or superseded');
  assert.equal(castFrameAllowed(frame({ now: 500 })), false, 'cast ended');
  assert.equal(castFrameAllowed(frame({ castUntil: 0 })), false, 'died mid-cast');
  assert.equal(castFrameAllowed(frame({ rageUntil: 200 })), false, 'rage running');
  assert.equal(castFrameAllowed(frame({ meditating: true })), false);
});

test('the scene asks the guard instead of deciding on its own', () => {
  const main = fs.readFileSync(new URL('../src/client/main.ts', import.meta.url), 'utf8');
  for (const call of ['bodyPlan(', 'needsRepaint(', 'castFrameAllowed(']) assert.ok(main.includes(call), `main.ts never calls ${call})`);
});
