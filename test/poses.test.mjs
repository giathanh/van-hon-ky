// Animation frames are computed from one still image, so what must hold for every figure is checked here once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BOSS_SLOW, CLIPS, bake, clipMs, facing, frameAt, framesOf, isStill, roomFor } from '../src/client/poses.ts';

const W = 60, H = 100;
/** A solid figure that fills its file, with no key colour in it. */
const figure = () => {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) data.set([40, 160, 80, 255], i * 4);
  return { data, width: W, height: H };
};
const solid = (p, y) => { const xs = []; for (let x = 0; x < p.width; x++) if (p.data[(y * p.width + x) * 4 + 3] > 127) xs.push(x); return xs; };
const area = (p) => { let n = 0; for (let i = 3; i < p.data.length; i += 4) n += p.data[i] > 127; return n; };

test('every frame of every pose shares one canvas and keeps the feet on one spot', () => {
  const { side, top } = roomFor(H);
  for (const [pose, { frames }] of Object.entries(CLIPS)) for (const [i, shape] of frames.entries()) for (const way of [1, -1]) {
    const p = bake(figure(), shape, way), name = `${pose} ${i}`;
    assert.deepEqual([p.width, p.height], [W + side * 2, H + top], name);
    if (shape.gone > 0.5) continue; // little is left to stand on
    const row = solid(p, p.height - 1);
    assert.ok(row.length > 0, `${name}: the feet left the ground`);
    if (!shape.step && !shape.gone) assert.ok(Math.abs((row[0] + row.at(-1)) / 2 - (p.width - 1) / 2) <= 1.5, `${name}: the feet slid sideways`);
  }
});

test('no frame paints the magenta key colour', () => {
  for (const { frames } of Object.values(CLIPS)) for (const shape of frames) {
    const { data } = bake(figure(), shape);
    for (let i = 0; i < data.length; i += 4) assert.ok(!data[i + 3] || Math.min(data[i], data[i + 2]) - data[i + 1] <= 40);
  }
});

test('a lean follows the direction, and transparent pixels do not darken the edge', () => {
  const [right, left] = [1, -1].map((way) => solid(bake(figure(), { lean: 0.2 }, way), roomFor(H).top + 2));
  assert.ok(right[0] > left[0] + 30);
  const { data } = bake(figure(), { lean: 0.2 });
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 8) assert.ok(data[i + 1] > 140, 'dark fringe');
});

test('death removes more of the body with every frame until almost nothing is left', () => {
  const left = CLIPS.death.frames.map((shape) => area(bake(figure(), shape)));
  for (let i = 1; i < left.length; i++) assert.ok(left[i] < left[i - 1], `frame ${i}: ${left}`);
  assert.ok(left.at(-1) < left[0] * 0.15, `${left}`);
});

test('loops go round, single clips stay on the last frame', () => {
  assert.equal(frameAt('idle', clipMs('idle')), 0);
  assert.equal(frameAt('death', 1e6), CLIPS.death.frames.length - 1);
  assert.equal(frameAt('hurt', -5), 0);
  assert.equal(frameAt('attack', CLIPS.attack.ms, 2), 0, 'slow bosses hold each frame longer');
});

test('hand-drawn frames exist in git, and only the default male and the fox have them', () => {
  const drawn = ['char-left-0', 'mob-fox'].flatMap((art) => Object.keys(CLIPS).flatMap((pose) => framesOf(art, pose))).filter((f) => f.art);
  assert.ok(drawn.length >= 8);
  for (const { art } of drawn) assert.ok(fs.existsSync(new URL(`../src/client/son-thon/${art}.png`, import.meta.url)), art);
  assert.ok(framesOf('charf-left-0', 'death').every((f) => !f.art));
  assert.equal(facing('mob-fox'), 1); assert.equal(facing('boss2-6'), -1); assert.equal(facing('char-down-0'), 0);
  assert.ok(isStill({}) && !isStill({ sy: 1 }));
});

test('monsters, bosses and mounts use the cleaned art in git', () => {
  const quai = fs.readdirSync(new URL('../src/client/quai', import.meta.url));
  for (let i = 0; i < 16; i++) assert.ok(quai.includes(`boss2-${i}.png`));
  for (const key of ['mount-crane', 'mount-fox', 'mount-phoenix', 'mount-dragon', 'mob4-ghost-6', 'mob4-ghost-8', 'mob-element-0', 'mob-element-4', 'mob-butterfly']) assert.ok(quai.includes(`${key}.png`), key);
});

test('a slowed boss pose lasts clip duration times the slow factor, so hurt, death and attack finish before idle or walk', () => {
  for (const pose of ['hurt', 'death', 'attack']) {
    const base = CLIPS[pose].ms * CLIPS[pose].frames.length;
    assert.equal(clipMs(pose), base, `${pose} normal`);
    assert.equal(clipMs(pose, BOSS_SLOW), base * BOSS_SLOW, `${pose} slowed`);
    const last = CLIPS[pose].frames.length - 1;
    assert.equal(frameAt(pose, clipMs(pose, BOSS_SLOW) - 1, BOSS_SLOW), last, `${pose} still on its last frame just before the end`);
    assert.ok(frameAt(pose, clipMs(pose) - 1, BOSS_SLOW) < last, `${pose}: a normal-length hold would cut the slowed clip short`);
  }
});
