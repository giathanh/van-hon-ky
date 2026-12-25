import test from 'node:test';
import assert from 'node:assert/strict';
import { Transients } from '../src/client/transient.ts';
import { registerHooks } from 'node:module';

// The client source uses bundler-style imports without extensions; resolve them to .ts for this test only.
registerHooks({ resolve(specifier, context, next) {
  if (/^\.\.?\/[\w-]+$/.test(specifier) && context.parentURL?.endsWith('.ts')) return next(`${specifier}.ts`, context);
  return next(specifier, context);
} });
const { SkillFx } = await import('../src/client/skill-fx.ts');

const thing = (log) => { const o = { scene: {}, destroyed: false, destroy() { this.destroyed = true; this.scene = undefined; log?.push('destroy'); }, setDepth: () => o, setScale: () => o, setTint: () => o, setOrigin: () => o, setText: () => o, lineStyle: () => o, strokeCircle: () => o }; return o; };

test('Transients destroys everything alive and forgets what ended on its own', () => {
  const t = new Transients(), a = thing(), b = thing(), c = thing(), killed = [];
  t.add(a); t.add(b); t.add(c); t.release(b); b.destroy();
  t.clear(o => killed.push(o));
  assert.deepEqual([a.destroyed, b.destroyed, c.destroyed], [true, true, true]);
  assert.deepEqual(killed, [a, c]);
  assert.equal(t.size, 0);
  t.clear(); // a second clear touches nothing
});

function fakeScene() {
  const listeners = new Set(), objects = [];
  const make = () => { const o = thing(); objects.push(o); return o; };
  const scene = {
    add: { circle: make, graphics: make, text: make },
    tweens: { add: () => ({}), killTweensOf: () => {} },
    time: { addEvent: () => ({ destroy() {} }) },
    events: { on: (_, f) => listeners.add(f), off: (_, f) => listeners.delete(f) },
  };
  return { scene, listeners, objects };
}

test('logout stops every boss warning and removes its update listener', () => {
  const { scene, listeners, objects } = fakeScene();
  const fx = new SkillFx(scene, () => { const o = thing(); objects.push(o); return o; }, () => {});
  fx.warn(10, 10, 100, 5000, 'a', () => true, true);
  fx.warn(50, 50, 100, 5000, 'b', () => true, true);
  assert.equal(listeners.size, 2);
  fx.endWarning(); // what leaveWorld calls
  assert.equal(listeners.size, 0);
  assert.ok(objects.every(o => o.destroyed));
});

test('a warning whose objects were destroyed by the scene stops instead of touching them', () => {
  const { scene, listeners, objects } = fakeScene();
  const fx = new SkillFx(scene, () => { const o = thing(); objects.push(o); return o; }, () => {});
  fx.warn(10, 10, 100, 5000, 'a', () => true, true);
  const [tick] = [...listeners];
  for (const o of objects) o.destroy(); // children destroyed by the scene, as at logout
  assert.doesNotThrow(() => tick());
  assert.equal(listeners.size, 0);
});
