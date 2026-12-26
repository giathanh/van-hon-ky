import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Transients } from '../src/client/transient.ts';
import { registerHooks } from 'node:module';
import { ELEMENTS, elementOf } from '../src/client/skill-tiers.ts';
import { depthAt } from '../src/client/fx.ts';
import { SKILLS } from '../dist-server/rules.js';

// Phaser needs a browser, so WeatherView gets the few helpers it calls.
const PHASER = `export default { BlendModes: { ADD: 1 }, Math: { Between: (a) => a, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } } } };`;

// The client source uses bundler-style imports without extensions; resolve them to .ts for this test only.
registerHooks({ resolve(specifier, context, next) {
  if (specifier === 'phaser') return { url: `data:text/javascript,${encodeURIComponent(PHASER)}`, shortCircuit: true };
  // Shared server modules use .js extensions for files that are .ts in the source tree.
  if (/^\.\.?\//.test(specifier) && context.parentURL?.endsWith('.ts')) return next(`${specifier.replace(/\.js$/, '')}.ts`, context);
  return next(specifier, context);
} });
const { SkillFx } = await import('../src/client/skill-fx.ts');
const { WeatherView } = await import('../src/client/weather-view.ts');

const thing = (log) => { const o = { scene: {}, destroyed: false, destroy() { this.destroyed = true; this.scene = undefined; log?.push('destroy'); }, setDepth: () => o, setScale: () => o, setTint: () => o, setOrigin: () => o, setText: () => o, setY(y) { this.y = y; return o; }, lineStyle: () => o, strokeCircle: () => o }; return o; };

test('Transients destroys everything alive and forgets what ended on its own', () => {
  const t = new Transients(), a = thing(), b = thing(), c = thing(), killed = [];
  t.add(a); t.add(b); t.add(c); t.release(b); b.destroy();
  t.clear(o => killed.push(o));
  assert.deepEqual([a.destroyed, b.destroyed, c.destroyed], [true, true, true]);
  assert.deepEqual(killed, [a, c]);
  assert.equal(t.size, 0);
  t.clear(); // a second clear touches nothing
});

const room = () => ({ top: 0, clear: 0 });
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
  fx.warn(10, 10, 100, 5000, 'a', () => true, true, room);
  fx.warn(50, 50, 100, 5000, 'b', () => true, true, room);
  assert.equal(listeners.size, 2);
  fx.endWarning(); // what leaveWorld calls
  assert.equal(listeners.size, 0);
  assert.ok(objects.every(o => o.destroyed));
});

test('a warning whose objects were destroyed by the scene stops instead of touching them', () => {
  const { scene, listeners, objects } = fakeScene();
  const fx = new SkillFx(scene, () => { const o = thing(); objects.push(o); return o; }, () => {});
  fx.warn(10, 10, 100, 5000, 'a', () => true, true, room);
  const [tick] = [...listeners];
  for (const o of objects) o.destroy(); // children destroyed by the scene, as at logout
  assert.doesNotThrow(() => tick());
  assert.equal(listeners.size, 0);
});

/** A WeatherView over a fake scene, with one splash, one lightning (bolt and glow) and one star in flight. */
function stormyView() {
  const objects = [], killed = new Set();
  const make = () => {
    const o = thing(), self = () => o;
    for (const m of ['setStrokeStyle', 'setScrollFactor', 'setBlendMode', 'strokePoints', 'fillGradientStyle', 'fillRect', 'fillStyle', 'fillCircle', 'setRotation']) o[m] = self;
    objects.push(o); return o;
  };
  const view = new WeatherView({
    add: { ellipse: make, graphics: make, rectangle: make },
    tweens: { add: () => ({}), killTweensOf: o => killed.add(o) },
    cameras: { main: { width: 800, height: 600, scrollX: 0, scrollY: 0 } },
    reducedMotion: { matches: false }, textures: { exists: () => true }, time: { now: 0 },
  });
  view.now = 'giong'; view.update(10000, 0.016);
  view.now = 'saobang'; view.update(20000, 0.016);
  assert.equal(objects.length, 4);
  return { view, objects, killed };
}

for (const [name, leave] of [['a map change', view => view.enter('village', 0)], ['logout', view => view.forget()]]) {
  test(`${name} destroys every splash, bolt and star and kills its tweens`, () => {
    const { view, objects, killed } = stormyView(), old = [...objects];
    leave(view);
    assert.ok(old.every(o => o.destroyed && killed.has(o)));
  });
}

// main.ts needs a browser and a running room, so the wiring is checked in its source.
test('leaveWorld stops warnings and weather before it destroys the scene children', () => {
  const main = fs.readFileSync(new URL('../src/client/main.ts', import.meta.url), 'utf8');
  const body = main.slice(main.indexOf('async leaveWorld()'), main.indexOf('void this.connect();', main.indexOf('async leaveWorld()')));
  const destroy = body.indexOf('this.children.getAll()');
  assert.ok(destroy > 0);
  for (const call of ['this.skillFx.endWarning()', 'this.sky.forget()']) {
    const at = body.indexOf(call);
    assert.ok(at >= 0 && at < destroy, call);
  }
});

test('healing takes the colours of the weapon and keeps its light behind the caster (issue #154)', () => {
  for (const weapon of Object.keys(SKILLS)) {
    const drawn = [], { main, pale } = ELEMENTS[elementOf(weapon)], y = 400;
    const img = (_x, _y, key) => { const o = { key, setDepth: (d) => (o.depth = d, o), setTint: (...t) => (o.tint = t, o), setScale: () => o, setDisplaySize: () => o, destroy: () => { o.gone = true; } }; drawn.push(o); return o; };
    const tweens = [];
    new SkillFx({ tweens: { add: (t) => tweens.push(t) } }, img, () => {}).heal({ x: 0, y, tx: 0, ty: y, main, pale, phantom: '' });
    assert.deepEqual(new Set(drawn.flatMap((o) => o.tint)), new Set([main, pale]), weapon);
    assert.ok(drawn.every((o) => SkillFx.ART.includes(o.key)), 'loaded before the first cast');
    assert.ok(drawn.filter((o) => o.key !== 'chieu/ring').every((o) => o.depth < depthAt(y)), 'only thin rings pass in front');
    assert.ok(tweens.every((t) => t.y < y), 'everything rises, unlike a hit');
    tweens.forEach((t) => t.onComplete()); assert.ok(drawn.every((o) => o.gone));
  }
});
