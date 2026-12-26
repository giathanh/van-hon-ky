// What the skill bar, the boss bar and the hot keys promise must match the rules and the panel.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { COOLDOWN_MS, SKILLS, SKILL_STATS } from '../dist-server/rules.js';
import { REALMS, realmOfLevel } from '../dist-server/stats.js';
import { MONSTERS } from '../dist-server/world.js';
const source = (name) => fs.readFileSync(new URL(`../src/client/${name}`, import.meta.url), 'utf8');

test('every weapon has its own row of skill icons and every skill its numbers', () => {
  const rows = source('skill-icons.ts').match(/WEAPON_ROWS = \[(.+?)\]/)[1].split(',').map((x) => x.trim().slice(1, -1));
  assert.deepEqual([...rows].sort(), Object.keys(SKILLS).sort());
  for (const skills of Object.values(SKILLS)) assert.deepEqual(Object.keys(skills), Object.keys(SKILL_STATS));
  for (const [skill, s] of Object.entries(SKILL_STATS)) assert.ok(COOLDOWN_MS[skill] > 0 && (s.damage > 0 || s.heal > 0), skill);
});

test('every monster stands at a realm', () => {
  for (const m of MONSTERS) assert.ok(REALMS.includes(realmOfLevel(m.level)), m.name);
  assert.deepEqual([realmOfLevel(0), realmOfLevel(1), realmOfLevel(2), realmOfLevel(99)], [REALMS[0], REALMS[0], REALMS[1], REALMS.at(-1)]);
});

test('hot keys open panels that exist', () => {
  const opened = [...source('main.ts').matchAll(/panel\.toggle\('(.+?)'\)/g)].map((m) => m[1]);
  assert.ok(['Chợ', 'Thư & bạn', 'Tông & bang', 'Đạo Ảnh'].every((x) => opened.includes(x)));
  for (const tab of opened) assert.ok(source('panel.ts').includes(`'${tab}': async`), tab);
});

test('the touch stick moves by transform only, never by left or top', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const script = html.slice(html.indexOf("getElementById('joy')"), html.indexOf('const upright'));
  assert.match(script, /stick\.style\.transform=/);
  assert.doesNotMatch(script, /stick\.style\.(left|top)/);
});

test('panels put keyboard focus back after a rebuild', () => {
  assert.match(source('keep-focus.ts'), /export function keepFocus/);
  for (const file of ['panel.ts', 'fashion-panel.ts']) assert.match(source(file), /keepFocus\(/, file);
  assert.doesNotMatch(source('panel.ts'), /grid\.children\[i\] as HTMLElement\)\.focus/);
});

test('day and night change every HUD colour in the same frames, and not at all with reduced motion', () => {
  const css = source('hud.css'), night = css.match(/body\.dem\{([^}]+)\}/)[1];
  const changed = [...night.matchAll(/(--[a-z-]+):/g)].map((m) => m[1]);
  assert.ok(changed.length >= 8);
  const moving = css.match(/\nbody\{transition:([^}]+)\}/)[1];
  for (const name of changed) {
    assert.match(css, new RegExp(`@property ${name}\\{syntax:'<color>'`), name);
    assert.ok(moving.includes(`${name} `), name);
  }
  assert.doesNotMatch(css, /\.men,\.do,\.lam,\.bai\{transition/);
  assert.match(css, /prefers-reduced-motion:reduce\)\{body,/);
});

test('on narrow mouse windows the boss bar and the idle strip move clear of the chat and the minimap', () => {
  const css = source('hud.css');
  const phone = '(pointer:coarse) and (orientation:landscape) and (max-height:560px)';
  assert.ok(css.includes(`@media${phone}{`));
  const start = css.indexOf(`@media(max-width:700px) and (not (${phone})){`);
  assert.ok(start >= 0, 'the narrow boss layout must leave phones held sideways alone');
  const narrow = css.slice(start, css.indexOf('\n}\n', start));
  assert.match(narrow, /\.boss\{left:10px;transform:none;width:min\(300px,calc\(100vw - 150px\)\)\}/);
  assert.match(narrow, /\.boss:not\(\[hidden\]\)~:is\(#chattoggle,#chat\)\{top:190px\}/);
  assert.match(narrow, /body:has\(\.boss:not\(\[hidden\]\)\) \.treo\{top:300px\}/);
  assert.match(narrow, /\.thoai:not\(\[hidden\]\)~#chat #chatlog\{display:none\}/);
  assert.equal(css.split('top:190px}').length, 2, 'no second copy of the rules outside that block');
});

test('on desktop the skill bar is exactly as tall as the menu bar and stands on the same line', () => {
  const css = source('hud.css'), start = css.indexOf('@media(min-width:1001px) and (min-height:561px){');
  const desktop = css.slice(start, css.indexOf('\n}\n', start));
  assert.match(desktop, /\.chieu,\.muc\{height:\d+px\}/);
  const bottom = (bar) => desktop.match(new RegExp(`\\n  \\.${bar}\\{bottom:(\\d+px)`))?.[1];
  assert.ok(bottom('chieu'));
  assert.equal(bottom('chieu'), bottom('muc'));
});

test('on a phone held sideways the chat is left, the skills are in the middle and the menu is right', () => {
  const css = source('hud.css'), start = css.indexOf('@media(pointer:coarse) and (orientation:landscape) and (max-height:560px){');
  const phone = css.slice(start, css.indexOf('\n}\n', start));
  assert.match(phone, /#chattoggle\{left:8px;top:auto;bottom:8px\}\s*#chat\{left:8px;right:auto/);
  assert.match(phone, /\.chieu\{left:min\(50%,[^}]*transform:translateX\(-50%\)/);
  assert.match(phone, /\.muc\{left:auto;right:8px;bottom:8px/);
  // the quest strip stays in the map column, so it falls under the map
  assert.match(phone, /\.o-viec\{display:flex;justify-content:flex-end;margin-top:/);
  // panels: a column that leaves the menu free, after the rule that covers other touch screens
  const cover = css.indexOf('@media(pointer:coarse){#system{inset:8px;'), column = css.indexOf('#system{--rong:380px;inset:8px max(178px,');
  assert.ok(cover > 0 && column > cover);
});
