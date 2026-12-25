import test from 'node:test';
import assert from 'node:assert/strict';
import { FarmSync } from '../src/client/farm-sync.ts';

const farmOf = tag => ({ tag });
const late = () => { let done; const promise = new Promise(r => { done = r; }); return { promise, done }; };

test('a /farm answer that lands after forget() is ignored', async () => {
  const sync = new FarmSync(), req = late();
  const pending = sync.refresh(() => req.promise);
  sync.reset(); // logout
  req.done({ farm: farmOf('previous player'), now: 1 });
  assert.equal(await pending, false);
  assert.equal(sync.farm, undefined);
});

test('a /farm answer that lands after leaving the map is ignored', async () => {
  const sync = new FarmSync(), req = late();
  const pending = sync.refresh(() => req.promise);
  sync.invalidate(); // leave()
  req.done({ farm: farmOf('old'), now: 1 });
  assert.equal(await pending, false);
  assert.equal(sync.farm, undefined);
});

test('after a stale race the next visit loads the current player\'s farm', async () => {
  const sync = new FarmSync(), stale = late();
  const first = sync.refresh(() => stale.promise);
  sync.reset(); // logout, then the next player logs in and enters the farm
  const second = sync.refresh(async () => ({ farm: farmOf('current player'), now: Date.now() }));
  assert.equal(await second, true);
  stale.done({ farm: farmOf('previous player'), now: Date.now() }); // arrives last
  assert.equal(await first, false);
  assert.deepEqual(sync.farm, farmOf('current player'));
});

test('an answer with nothing invalidating it is applied', async () => {
  const sync = new FarmSync();
  assert.equal(await sync.refresh(async () => ({ farm: farmOf('mine'), now: Date.now() + 5000 })), true);
  assert.deepEqual(sync.farm, farmOf('mine'));
  assert.ok(sync.skew > 4000);
});

test('an older overlapping refresh() does not overwrite a newer one', async () => {
  const sync = new FarmSync(), first = late(), second = late();
  const p1 = sync.refresh(() => first.promise);
  const p2 = sync.refresh(() => second.promise);
  second.done({ farm: farmOf('newer'), now: Date.now() });
  assert.equal(await p2, true);
  first.done({ farm: farmOf('older'), now: Date.now() });
  assert.equal(await p1, false);
  assert.deepEqual(sync.farm, farmOf('newer'));
});

test('an older in-flight refresh() does not overwrite a completed apply()', async () => {
  const sync = new FarmSync(), slow = late();
  const pending = sync.refresh(() => slow.promise);
  assert.equal(sync.apply({ farm: farmOf('mutated'), now: Date.now() }), true);
  slow.done({ farm: farmOf('stale snapshot'), now: Date.now() });
  assert.equal(await pending, false);
  assert.deepEqual(sync.farm, farmOf('mutated'));
});
