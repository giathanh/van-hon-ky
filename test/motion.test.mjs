import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Ambient, Cooldown, cooldownLabel, motionAllowed } from '../src/client/motion.ts';

const fakeTweens = () => {
  const made = [];
  return { made, add: config => { const t = { config, paused: false, gone: false, pause() { this.paused = true; }, resume() { this.paused = false; }, isDestroyed() { return this.gone; } }; made.push(t); return t; } };
};
const fakeQuery = (matches = false) => {
  const fns = new Set();
  return { matches, fns, addEventListener: (_, f) => fns.add(f), removeEventListener: (_, f) => fns.delete(f), flip(v) { this.matches = v; for (const f of [...fns]) f(); } };
};

test('motion is allowed unless reduced motion is on', () => {
  assert.equal(motionAllowed(false), true);
  assert.equal(motionAllowed(true), false);
});

test('a tween made while motion is reduced is frozen at once; one made while allowed runs', () => {
  const tw = fakeTweens(), calm = new Ambient(tw, true), free = new Ambient(tw, false);
  assert.equal(calm.add({}).paused, true);
  assert.equal(free.add({}).paused, false);
});

test('flipping the setting freezes and releases tweens that already run, once per change', () => {
  const tw = fakeTweens(), q = fakeQuery(false), a = new Ambient(tw);
  a.follow(q);
  const [x, y] = [a.add({}), a.add({})];
  q.flip(true);
  assert.deepEqual([x.paused, y.paused], [true, true]);
  assert.equal(a.add({}).paused, true, 'new ones made while reduced are frozen too');
  q.flip(true); // same value again: nothing to do
  q.flip(false);
  assert.ok(tw.made.every(t => !t.paused));
  assert.equal(a.set(false), false);
});

test('follow starts from the current value and stops following on unfollow', () => {
  const tw = fakeTweens(), q = fakeQuery(true), a = new Ambient(tw);
  a.follow(q);
  assert.equal(a.calm, true);
  a.unfollow();
  assert.equal(q.fns.size, 0);
  q.flip(false);
  assert.equal(a.calm, true);
});

test('destroyed tweens are forgotten and clear() drops the rest', () => {
  const tw = fakeTweens(), a = new Ambient(tw);
  const old = a.add({}); old.gone = true;
  a.add({});
  assert.equal(a.size, 1);
  a.clear();
  assert.equal(a.size, 0);
});

const clock = () => {
  let t = 0, id = 0; const jobs = new Map();
  return {
    now: () => t, jobs,
    timers: { set: (fn, ms) => { jobs.set(++id, { fn, at: t + ms }); return id; }, clear: i => jobs.delete(i) },
    advance(ms) {
      const end = t + ms;
      for (;;) {
        const next = [...jobs].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > end) break;
        jobs.delete(next[0]); t = next[1].at; next[1].fn();
      }
      t = end;
    },
  };
};

test('cooldown label counts whole seconds up and is empty for short cooldowns', () => {
  assert.equal(cooldownLabel(8000, 7100), '8');
  assert.equal(cooldownLabel(8000, 100), '1');
  assert.equal(cooldownLabel(1000, 900), '');
});

test('a cooldown paints the time left, then removes its cover and its timer when it ends', () => {
  const c = clock(), seen = []; let finished = 0;
  const cd = new Cooldown(3000, { now: c.now, timers: c.timers, alive: () => true, paint: l => seen.push(l), finish: () => { finished++; } }).start();
  assert.deepEqual(seen, ['3']);
  c.advance(1000); assert.equal(seen.at(-1), '2');
  c.advance(2000);
  assert.equal(finished, 1); assert.equal(cd.done, true); assert.equal(c.jobs.size, 0);
});

test('cancel stops the timer, finishes once and is safe to repeat', () => {
  const c = clock(); let finished = 0, painted = 0;
  const cd = new Cooldown(5000, { now: c.now, timers: c.timers, alive: () => true, paint: () => { painted++; }, finish: () => { finished++; } }).start();
  cd.cancel(); cd.cancel();
  const before = painted;
  c.advance(1000);
  assert.equal(finished, 1); assert.equal(c.jobs.size, 0); assert.equal(painted, before);
});

test('a cover that left the page ends its cooldown instead of counting on', () => {
  const c = clock(); let attached = true, finished = 0, painted = 0;
  new Cooldown(5000, { now: c.now, timers: c.timers, alive: () => attached, paint: () => { painted++; }, finish: () => { finished++; } }).start();
  attached = false;
  c.advance(200);
  assert.equal(finished, 1); assert.equal(c.jobs.size, 0); assert.equal(painted, 1);
});

test('a cooldown that is not a multiple of the tick ends exactly on time', () => {
  const c = clock(); let finishedAt;
  new Cooldown(450, { now: c.now, timers: c.timers, alive: () => true, paint: () => {}, finish: () => { finishedAt = c.now(); } }).start();
  c.advance(449); assert.equal(finishedAt, undefined);
  c.advance(1); assert.equal(finishedAt, 450); assert.equal(c.jobs.size, 0);
});

test('ambient motion follows a media query that nothing else reads', () => {
  const main = fs.readFileSync(new URL('../src/client/main.ts', import.meta.url), 'utf8');
  assert.match(main, /ambient\.follow\(window\.matchMedia\(/);
});
