import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ELEMENTS, EffectBudget, LEVELS, elementOf, planFor, secondsLeft, tierOf, warnTitleY } from '../src/client/skill-tiers.ts';
import { SKILLS } from '../dist-server/rules.js';
import { REALMS } from '../dist-server/stats.js';

test('every realm has a tier and tiers never go down', () => {
  const tiers = REALMS.map(tierOf);
  assert.deepEqual(tiers.slice(0, 5), [0, 1, 2, 3, 4]);
  assert.ok(tiers.slice(4).every((t) => t === 4));
  assert.equal(tierOf(undefined), 0); // monsters
});

test('each realm adds its own layer to the ultimate', () => {
  const [a, b, c, d, e] = REALMS.slice(0, 5).map((realm) => planFor('r', realm));
  assert.deepEqual([a.ring, a.phantoms, a.spirit, a.domain], [0, 0, 0, 0]);
  assert.ok(b.ring && !b.phantoms);
  assert.ok(c.phantoms && !c.spirit);
  assert.ok(d.spirit && !d.domain);
  assert.ok(e.domain && e.phantoms > c.phantoms);
});

test('a plain attack stays small at the highest realm', () => {
  const plan = planFor('normal', REALMS.at(-1));
  assert.deepEqual([plan.phantoms, plan.spirit, plan.domain], [0, 0, 0]);
  assert.equal(planFor('constructor', REALMS.at(-1)).tier, 0);
});

test('reduced effects drop the layers of other players first', () => {
  const other = planFor('r', 'Hóa Thần', true, false), own = planFor('r', 'Hóa Thần', true, true);
  assert.ok(other.ring && !other.phantoms && !other.spirit && !other.domain && !other.trail);
  assert.ok(own.spirit && own.domain && !own.rocks && own.phantoms === 3);
});

test('auto turns down in a crowd or at a low frame rate, and recovers', () => {
  const auto = new EffectBudget();
  assert.equal(auto.lean(0, 60, true), false);
  for (let i = 0; i < 9; i++) auto.lean(100 + i, 60, false);
  assert.equal(auto.lean(200, 60, true), true);
  assert.equal(auto.lean(9000, 60, true), false);
  assert.equal(auto.lean(9100, 25, true), true);
  assert.equal(new EffectBudget('full').lean(0, 10, false), false);
  assert.equal(new EffectBudget('lean').lean(0, 60, true), true);
  assert.deepEqual(LEVELS.map((l) => l.id), ['auto', 'full', 'lean']);
});

test('every weapon has an element, and the countdown never shows 0', () => {
  for (const weapon of Object.keys(SKILLS)) assert.ok(ELEMENTS[elementOf(weapon)]);
  assert.equal(new Set(Object.keys(SKILLS).map(elementOf)).size, 4);
  assert.deepEqual([2500, 2000, 900, 0].map(secondsLeft), [3, 2, 1, 1]);
});

test('the skill layers are in the repository', () => {
  for (const name of ['slash', 'sword', 'sigil', 'bolt', 'spirit', 'ring', 'halo', 'warn', 'rock']) assert.ok(existsSync(new URL(`../src/client/chieu/${name}.webp`, import.meta.url)), name);
});

test('the title of a boss warning stays below the boss bar', () => {
  const room = { top: 300, clear: 436 }; // the view starts at 300 and the bar covers 120 of it
  assert.equal(warnTitleY(700, 220, room), 460); // boss in the middle: above its zone, as drawn
  assert.equal(warnTitleY(650, 220, room), 436); // would be behind the bar
  assert.equal(warnTitleY(300, 220, room), 436); // boss at the very top
  assert.equal(warnTitleY(60, 220, room), -180); // zone off the screen: nothing to leave, no title
});
