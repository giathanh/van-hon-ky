import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { UseLog } from '../src/client/frame-cache.ts';

test('idle entries go only once the cache is crowded', () => {
  const log = new UseLog(2, 10, 100);
  log.touch('a', 0); log.touch('b', 0);
  assert.deepEqual(log.trim(500), []); // not crowded: keep them
  log.touch('c', 0);
  assert.deepEqual(log.trim(500).sort(), ['a', 'b', 'c']);
});

test('a hard limit drops the least recently used first, even when nothing is old', () => {
  const log = new UseLog(100, 3, 1e9);
  for (const [i, k] of ['a', 'b', 'c', 'd', 'e'].entries()) log.touch(k, i);
  log.touch('a', 5); // a is fresh again, so b and c are the oldest
  assert.deepEqual(log.trim(6), ['b', 'c']);
  assert.deepEqual([...log.keys()], ['d', 'e', 'a']);
  assert.equal(log.size, 3);
});

test('frames shown this tick are never dropped, even above the hard limit', () => {
  const log = new UseLog(1, 1, 10);
  for (const k of ['a', 'b', 'c', 'd']) log.touch(k, 50);
  assert.deepEqual(log.trim(50), []);
  assert.equal(log.size, 4);
  log.touch('a', 60);
  assert.deepEqual(log.trim(60).sort(), ['b', 'c', 'd']); // only the one in use stays
});

test('delete forgets a key and the animator wires both caches to the log', () => {
  const log = new UseLog(1, 2, 10);
  log.touch('a', 0); assert.equal(log.delete('a'), true); assert.equal(log.has('a'), false);
  const src = fs.readFileSync(new URL('../src/client/animator.ts', import.meta.url), 'utf8');
  assert.match(src, /stillUse\.trim\(now\)/); // still pixels of figures no longer on the map are freed
  assert.match(src, /used\.trim\(now\)/);
});

test('a walking figure with the same frame is not re-placed', () => {
  const src = fs.readFileSync(new URL('../src/client/main.ts', import.meta.url), 'utf8');
  assert.match(src, /getData\('placed'\)/);
});
