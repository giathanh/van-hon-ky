// Light by the game clock: pure numbers, plus the lamps that must match real art.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LAMPS, SEASON_DRIFT, daylight, shearAsRotations } from '../src/client/daylight.ts';
import { SEASONS, seasonAt } from '../dist-server/rules.js';

const sum = (rgb) => rgb[0] + rgb[1] + rgb[2];
const root = new URL('../', import.meta.url);

test('lamps burn at night only, and the night is blue but not black', () => {
  for (const h of [0, 3, 21, 23.99]) {
    const { ambient, lamp, sun } = daylight(h, 'Xuân');
    assert.equal(lamp, 1); assert.equal(sun, 0);
    assert.ok(ambient[2] > ambient[0] * 1.5, 'blue'); assert.ok(Math.min(...ambient) >= 85, 'readable');
  }
  for (const h of [8, 12, 16]) assert.equal(daylight(h, 'Xuân').lamp, 0);
});

test('light never jumps from one minute to the next, midnight included', () => {
  for (const season of SEASONS) for (let m = 0; m < 1440; m++) {
    const a = daylight(m / 60, season), b = daylight((m + 1) / 60, season);
    assert.ok(a.ambient.every((c, i) => Math.abs(c - b.ambient[i]) <= 4), `${season} ${m}`);
    assert.ok(Math.abs(a.lamp - b.lamp) < 0.03 && Math.abs(a.shadow.alpha - b.shadow.alpha) < 0.03, `${season} ${m}`);
  }
});

test('the shadow is long in the morning and evening, on opposite sides, and short at noon', () => {
  const [morning, noon, evening] = [7, 12, 17].map((h) => daylight(h, 'Hạ').shadow);
  assert.ok(morning.x < -0.5 && evening.x > 0.5 && Math.abs(noon.x) < 0.05);
  assert.ok(noon.alpha > daylight(22, 'Hạ').shadow.alpha, 'moonlight is weaker than the sun');
});

test('two rotations and a scale rebuild the shear of the shadow', () => {
  for (const [x, y] of [[0, 0.3], [-1.15, 0.38], [1.15, 0.38], [0.45, 0.34]]) {
    const { inner, outer, sx, sy } = shearAsRotations(x, y);
    const at = (px, py) => {
      const u = (px * Math.cos(inner) - py * Math.sin(inner)) * sx, v = (px * Math.sin(inner) + py * Math.cos(inner)) * sy;
      return [u * Math.cos(outer) - v * Math.sin(outer), u * Math.sin(outer) + v * Math.cos(outer)];
    };
    const near = (got, want) => got.forEach((g, i) => assert.ok(Math.abs(g - want[i]) < 1e-9, `${got} is not ${want}`));
    near(at(1, 0), [1, 0]); near(at(0, -1), [x, -y]); // the feet line stays, a point above the feet lands at the tip
  }
});

test('each season has its colour and what falls from the sky, and lasts a week', () => {
  assert.equal(new Set(SEASONS.map((s) => sum(daylight(12, s).ambient))).size, 4);
  assert.deepEqual(Object.keys(SEASON_DRIFT), [...SEASONS]);
  const week = 7 * 86400_000;
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => seasonAt(i * week)), ['Xuân', 'Hạ', 'Thu', 'Đông', 'Xuân']);
});

test('every lamp belongs to a file that exists, and sits on the art', () => {
  for (const [key, lamps] of Object.entries(LAMPS)) {
    assert.ok([`src/client/son-thon/village/${key}.png`, `public/assets/${key}.png`].some((f) => fs.existsSync(new URL(f, root))), key);
    for (const [x, y, reach] of lamps) assert.ok(x > 0 && x < 1 && y > 0 && y < 1 && reach > 0, key);
  }
});

test('characters of the first map share one canvas height and one canvas per walking set', () => {
  const size = (key) => { const png = fs.readFileSync(new URL(`src/client/son-thon/${key}.png`, root)); return [png.readUInt32BE(16), png.readUInt32BE(20)]; };
  for (const who of ['char', 'charf']) {
    const all = ['down', 'left', 'right', 'up'].flatMap((d) => [0, 1, 2, 3].map((i) => size(`${who}-${d}-${i}`).join('x')));
    assert.equal(new Set(all).size, 1, `${who} changes canvas and would jump while walking`);
  }
  for (const key of ['char-down-0', 'charf-down-0', 'npc3-sect-10', 'npc3-sect-12', 'npc3-town-10', 'npc3-town-9', 'donghua-nu-9', 'mob-rabbit', 'mob-fox'])
    assert.equal(size(key)[1], 246, key);
});
