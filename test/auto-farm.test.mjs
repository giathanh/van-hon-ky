import test from 'node:test';
import assert from 'node:assert/strict';
import { AutoFarm, DEFAULTS, SPOT_RADIUS, chooseHeal, chooseSkill, chooseTarget, clockText, readSettings, stopReason } from '../src/client/auto-farm.ts';
import { COOLDOWN_MS, SKILL_STATS, TOP_LAYER, realmProgress, tribulationReady } from '../dist-server/rules.js';
import { REALMS } from '../dist-server/stats.js';

const hero = (x = 0, more = {}) => ({ x, y: 0, map: 'village', hp: 100, maxHp: 100, mp: 80, ...more });
const mob = (id, x, more = {}) => ({ id, x, y: 0, map: 'village', alive: true, boss: false, ...more });
const set = (more = {}) => ({ ...DEFAULTS, ...more });
const REACH = SKILL_STATS.normal.range, always = () => true;
const target = (me, mobs, s = set(), foes = [], anchor = { x: 0, y: 0 }) => chooseTarget(me, mobs, foes, anchor, s, REACH)?.id;
const start = (me = hero()) => new AutoFarm(me, 0, SKILL_STATS, COOLDOWN_MS);
const view = (me, mobs, now, more = {}) => ({ me, mobs, foes: [], pills: 3, now, steering: false, ...more });

test('target: the nearest living monster of this map, bosses only when asked for', () => {
  const mobs = [mob('dead', 10, { alive: false }), mob('away', 20, { map: 'sea' }), mob('boss', 50, { boss: true }), mob('far', 900), mob('near', 300)];
  assert.equal(target(hero(), mobs), 'near');
  assert.equal(target(hero(), mobs, set({ boss: true })), 'boss');
  assert.equal(target(hero(), []), undefined);
});

test('target: "around my spot" measures from the spot, not from where the hero is now', () => {
  const mobs = [mob('in', SPOT_RADIUS - 10), mob('out', SPOT_RADIUS + 10)];
  assert.equal(target(hero(SPOT_RADIUS + 10), mobs, set({ scope: 'spot' })), 'in');
  assert.equal(target(hero(SPOT_RADIUS + 10), mobs), 'out');
});

test('target: a monster beside somebody we could strike is left alone', () => {
  assert.equal(target(hero(), [mob('a', 100), mob('b', 900)], set(), [{ x: 120, y: 0 }]), 'b');
});

test('skill: the strongest that is allowed, ready, affordable and in reach, otherwise the plain attack', () => {
  const pick = (me, s = set(), ready = always, dist = 100, foe = Infinity) => chooseSkill(me, dist, foe, s, ready, SKILL_STATS);
  assert.equal(pick(hero()), 'r');
  assert.equal(pick(hero(), set({ skills: ['q', 'w'] })), 'q');
  assert.equal(pick(hero(), set({ skills: [] })), 'normal');
  assert.equal(pick(hero(), set(), (k) => k !== 'r' && k !== 'q'), 'w');
  assert.equal(pick(hero(), set(), (k) => k === 'normal'), 'normal');
  assert.equal(pick(hero(0, { mp: 0 })), 'normal');
  assert.equal(pick(hero(0, { mp: 30 })), 'q', 'keeps the 12 MP of the next heal');
  assert.equal(pick(hero(0, { mp: 30 }), set({ healAt: 0 })), 'r');
  assert.equal(pick(hero(), set(), always, 230), 'r');
  assert.equal(pick(hero(), set(), always, 300), undefined);
  assert.equal(pick(hero(), set(), always, 100, 230), 'q', 'the long skill would strike a player');
  assert.equal(pick(hero(), set(), always, 100, 100), undefined);
  assert.equal(pick(hero(), set(), () => false), undefined);
});

test('heal: skill and pill each at their own threshold', () => {
  const heal = (hp, pills = 1, s = set(), more = {}, ready = always) => chooseHeal(hero(0, { hp, ...more }), pills, s, ready, SKILL_STATS);
  assert.equal(heal(50), undefined);
  assert.equal(heal(49), 'e');
  assert.equal(heal(25), 'e');
  assert.equal(heal(24), 'pill');
  assert.equal(heal(24, 0), 'e');
  assert.equal(heal(24, 0, set(), { mp: 0 }), 'no-pill');
  assert.equal(chooseHeal(hero(0, { hp: 24, mp: 0 }), undefined, set(), always, SKILL_STATS), undefined, 'bag not read yet');
  assert.equal(heal(49, 1, set(), {}, () => false), undefined);
  assert.equal(heal(1, 5, set({ healAt: 0, pillAt: 0 })), undefined);
});

test('stop: always when down, at the tribulation only when chosen', () => {
  assert.equal(stopReason(0, false, set()), 'down');
  assert.equal(stopReason(10, true, set()), undefined);
  assert.equal(stopReason(10, true, set({ stopWhenReady: true })), 'ready');
  assert.equal(stopReason(10, false, set({ stopWhenReady: true })), undefined);
});

test('ready for the tribulation means what the HUD says', () => {
  for (const realm of REALMS) for (const layer of [1, TOP_LAYER]) for (const cultivation of [0, 499, 500, 1700, 99999])
    assert.equal(tribulationReady(realm, layer, cultivation), realmProgress(realm, layer, cultivation).goal === 'Đủ tu vi độ kiếp', `${realm} ${layer} ${cultivation}`);
});

test('a run out of spirit power keeps striking and never repeats a skill before its cooldown', () => {
  const run = start(), sent = [];
  for (let now = 0; now < 20_000; now += 16) {
    const { action } = run.step(view(hero(0, { mp: now < 5000 ? 80 : 0 }), [mob('a', 100)], now), set());
    if (action) sent.push([action, now]);
  }
  const last = {};
  sent.forEach(([k, now], i) => {
    if (k in last) assert.ok(now - last[k] >= COOLDOWN_MS[k], `${k} at ${now}`);
    if (i) assert.ok(now - sent[i - 1][1] >= COOLDOWN_MS.normal);
    if (now >= 5000) assert.equal(k, 'normal');
    last[k] = now;
  });
  assert.ok(sent.filter(([, now]) => now >= 5000).length > 20);
});

test('a skill the player used by hand is left alone too', () => {
  const run = start();
  run.used('r', 0);
  assert.equal(run.step(view(hero(), [mob('a', 100)], 10), set()).action, 'q');
});

test('spot: ignores monsters outside and walks back when none are left', () => {
  const run = start(), s = set({ scope: 'spot' });
  const back = run.step(view(hero(300), [mob('out', 900)], 0), s);
  assert.deepEqual([back.dx, back.dy, back.action], [-1, 0, undefined]);
  assert.equal(run.step(view(hero(10), [mob('out', 900)], 10), s).dx, 0);
});

test('a gate taken by the player moves the spot to the new map', () => {
  const run = start(), s = set({ scope: 'spot' });
  assert.equal(run.step(view(hero(1000, { map: 'sect' }), [], 0), s).dx, 0);
});

test('a boss standing nearer is not struck: the hero closes in on the target first', () => {
  const run = start(), mobs = [mob('boss', -60, { boss: true }), mob('a', 100)];
  const step = run.step(view(hero(), mobs, 0), set());
  assert.deepEqual([step.dx, step.action], [1, undefined]);
  assert.ok(run.step(view(hero(50), mobs, 10), set()).action, 'now the target is the nearest');
  assert.match(run.step(view(hero(), [mobs[0]], 2000), set()).note, /boss/);
  assert.ok(run.step(view(hero(), [mobs[0]], 2000), set({ boss: true })).action);
});

test('the player steering pauses everything, letting go resumes', () => {
  const run = start(), me = hero(0, { hp: 10 });
  const held = run.step(view(me, [mob('a', 100)], 0, { steering: true }), set());
  assert.deepEqual([held.dx, held.dy, held.action], [0, 0, undefined]);
  assert.equal(run.step(view(me, [mob('a', 100)], 10), set()).action, 'pill');
});

test('running out of pills is said once, and again only after having had some', () => {
  const run = start(), me = hero(0, { hp: 10, mp: 0 });
  const said = (from, pills) => { let n = 0; for (let now = from; now < from + 4000; now += 100) if (run.step(view(me, [mob('a', 100)], now, { pills }), set()).noPill) n++; return n; };
  assert.equal(said(0, 0), 1);
  assert.equal(said(5000, 0), 0);
  run.step(view(hero(), [], 10_000, { pills: 2 }), set());
  assert.equal(said(20_000, 0), 1);
});

test('totals add up what the server paid', () => {
  const run = start();
  run.gain({ kill: true, stones: 8, cultivation: 35 }); run.gain({ kill: false, stones: 600, cultivation: 300 });
  assert.deepEqual([run.kills, run.stones, run.cultivation, run.perHour(1800_000)], [1, 608, 335, 670]);
  assert.deepEqual([clockText(245_000), clockText(3729_000)], ['4:05', '1:02:09']);
});

test('settings survive a round trip, and damaged ones fall back', () => {
  const mine = { scope: 'spot', boss: true, skills: ['w'], healAt: 0, pillAt: 40, stopWhenReady: true };
  assert.deepEqual(readSettings(JSON.stringify(mine)), mine);
  for (const bad of [null, '', '{', 'null', '7', '{"scope":"all","boss":"yes","skills":3,"healAt":99,"pillAt":"x"}']) assert.deepEqual(readSettings(bad), DEFAULTS);
  assert.deepEqual(readSettings('{"skills":["r","constructor","q"]}').skills, ['q', 'r']);
});

test('with water in between the hero walks where headFor points, not straight at the monster', () => {
  const run = new AutoFarm(hero(0), 0, SKILL_STATS, COOLDOWN_MS), mobs = [mob('a', 600)];
  const view = { me: hero(0), mobs, foes: [], now: 0, steering: false };
  assert.deepEqual([run.step(view, set()).dx, run.step(view, set()).dy], [1, 0]);
  const round = run.step({ ...view, headFor: (to) => ({ x: 0, y: to.y + 50 }) }, set());
  assert.deepEqual([round.dx, round.dy], [0, 1]);
});
