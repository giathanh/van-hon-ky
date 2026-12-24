import test from 'node:test';
import assert from 'node:assert/strict';
import { HeldKeys } from '../src/client/held-keys.ts';

/** A page with real event dispatch, so the listeners are tested too. */
function page() {
  const win = new EventTarget(), doc = new EventTarget(), keys = new HeldKeys().listen(win, doc);
  const fire = (target, type, props = {}) => target.dispatchEvent(Object.assign(new Event(type), props));
  return { keys, win, doc, fire, down: (code, props) => fire(win, 'keydown', { code, ...props }), up: (code, props) => fire(win, 'keyup', { code, ...props }) };
}
const STILL = { x: 0, y: 0 }, UP = { x: 0, y: -1 };

test('WASD move while held, and opposite keys cancel out', () => {
  const { keys, down, up } = page();
  down('KeyW'); assert.deepEqual(keys.axis(), UP);
  down('KeyD'); assert.deepEqual(keys.axis(), { x: 1, y: -1 });
  down('KeyS'); assert.deepEqual(keys.axis(), { x: 1, y: 0 });
  up('KeyW'); up('KeyD'); assert.deepEqual(keys.axis(), { x: 0, y: 1 });
  up('KeyS'); assert.deepEqual(keys.axis(), STILL);
});

test('macOS: W released while Cmd is held sends no keyup, yet the hero stops', () => {
  const { keys, down, up } = page();
  down('KeyW'); down('MetaLeft', { metaKey: true });
  assert.deepEqual(keys.axis(), STILL);
  down('KeyW', { metaKey: true, repeat: true }); // auto-repeat must not start the walk again
  assert.deepEqual(keys.axis(), STILL);
  up('MetaLeft'); assert.deepEqual(keys.axis(), STILL);
  down('KeyW', { repeat: true }); assert.deepEqual(keys.axis(), UP); // still held after Cmd: walk on
});

test('losing the keyboard lets go of every key', () => {
  for (const [on, type] of [['win', 'blur'], ['win', 'contextmenu'], ['doc', 'visibilitychange']]) {
    const p = page();
    p.down('KeyW'); p.down('KeyA'); p.fire(p[on], type);
    assert.deepEqual(p.keys.axis(), STILL, type);
  }
});

test('an input method that changes key and keyCode does not leave the key down', () => {
  const { keys, down, up } = page();
  down('KeyW', { key: 'w', keyCode: 87 }); up('KeyW', { key: 'ư', keyCode: 229 });
  assert.deepEqual(keys.axis(), STILL);
});
