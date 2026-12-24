import test from 'node:test';
import assert from 'node:assert/strict';
import { KEYS, KEY_ACTIONS } from '../src/client/keys.ts';

const NAMES = { SPACE: 'Space', ONE: '1', TWO: '2', THREE: '3', FOUR: '4', ESC: 'Esc' };

test('the key list names every bound key with the action it really runs', () => {
  const listed = Object.fromEntries(KEYS.filter((r) => r.action).map((r) => [r.key, r.action]));
  const bound = Object.fromEntries(Object.entries(KEY_ACTIONS).map(([key, action]) => [NAMES[key] ?? key, action]));
  assert.deepEqual(listed, bound);
  assert.ok(KEYS.some((r) => r.key === 'W A S D'));
  assert.ok(KEYS.some((r) => r.key === 'Chuột trái' && !r.touch)); // listed for the mouse, not in the touch guide
});

test('the touch guide offers each action once and never mentions a key', () => {
  const guide = KEYS.filter((r) => r.touch);
  assert.deepEqual(guide.map((r) => r.action), ['interact', 'outfit', 'meditate', 'farm', 'pvp', 'boss', 'char', 'bag', 'cultivate', 'quest', 'map', 'music', 'effects']);
  for (const { touch } of guide) assert.doesNotMatch(touch, /phím|\((?:[A-Z]|Space|Esc)\)/);
});
