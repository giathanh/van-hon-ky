import test from 'node:test';
import assert from 'node:assert/strict';
import { HIT_FX, flightAngle, flightMs, hitFx, standFrame, walkFrame } from '../src/client/fx.ts';
import { SKILLS } from '../dist-server/rules.js';

test('every weapon has fixed hit art for each attacking skill', () => {
  assert.deepEqual(Object.keys(HIT_FX).sort(), Object.keys(SKILLS).sort());
  for (const weapon of Object.keys(SKILLS)) {
    const keys = ['normal', 'q', 'w', 'r'].map((skill) => hitFx(weapon, skill));
    assert.equal(new Set(keys).size, 4, `${weapon} reuses hit art`);
  }
  assert.equal(hitFx('constructor', 'toString'), HIT_FX['Kiếm'].normal);
});

test('a flying sword leads with its tip', () => {
  const tip = (dx, dy) => { // direction of the drawn tip (-150 degrees) after rotating the sprite
    const a = (flightAngle('fx-sword', dx, dy) - 150) * Math.PI / 180;
    return [Math.round(Math.cos(a) * 100), Math.round(Math.sin(a) * 100)];
  };
  assert.deepEqual(tip(200, 0), [100, 0]);
  assert.deepEqual(tip(0, 300), [0, 100]);
});

test('projectiles land within 160 ms', () => {
  assert.equal(flightMs(0, 0), 80);
  assert.equal(flightMs(260, 0), 160);
});

test('the default male walk never shows the frame that faces left', () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => walkFrame('char', 'right', i)), [0, 1, 0, 3]);
  assert.deepEqual([0, 1, 2, 3].map((i) => walkFrame('charf', 'right', i)), [0, 1, 2, 3]);
});

test('monsters, props and players share one Y depth scale on every map', async () => {
  const { depthAt, monsterDepth, BUBBLE_DEPTH, FOOT } = await import('../src/client/fx.ts');
  assert.ok(monsterDepth(700) > monsterDepth(300), 'south is in front');
  assert.equal(monsterDepth(500), depthAt(500));
  // a monster standing south of a prop's foot is drawn in front of it, north of it behind
  assert.ok(monsterDepth(620) > depthAt(600 - FOOT) && monsterDepth(400) < depthAt(600 - FOOT));
  assert.ok(monsterDepth(1100) < 8, 'never above the light layer');
});

test('farm bubbles sit above the light (8) and weather (8.2) layers but under names (8.4)', async () => {
  const { BUBBLE_DEPTH } = await import('../src/client/fx.ts');
  assert.ok(BUBBLE_DEPTH > 8.2 && BUBBLE_DEPTH < 8.4);
  const fs = await import('node:fs');
  assert.match(fs.readFileSync(new URL('../src/client/farm.ts', import.meta.url), 'utf8'), /setDepth\(BUBBLE_DEPTH\)/);
});

test('tooltips stay under the open System panel and popovers close when the connection is lost', async () => {
  const fs = await import('node:fs');
  const css = fs.readFileSync(new URL('../src/client/hud.css', import.meta.url), 'utf8');
  const z = (sel) => Number(css.match(new RegExp(`${sel}\\{[^}]*?z-index:(\\d+)`))[1]);
  assert.ok(z('\\.giai') < z('#system'));
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const handler = html.match(/'cuutieu-lost',e=>\{(.+?)\}\);/s)[1];
  assert.ok(handler.indexOf('hidePopover') >= 0 && handler.indexOf('hidePopover') < handler.indexOf("'lost').hidden=false"));
});

test('spirit forms stand with their feet together, everyone else in the still image', () => {
  assert.equal(standFrame('anim-chudat2-left-0'), 'anim-chudat2-left-1');
  for (const look of ['char-down-0', 'donghua3-hero-0', 'lop/char-down-0']) assert.equal(standFrame(look), look);
});
