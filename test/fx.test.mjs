import test from 'node:test';
import assert from 'node:assert/strict';
import { HIT_FX, flightAngle, flightMs, hitFx, walkFrame } from '../src/client/fx.ts';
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
