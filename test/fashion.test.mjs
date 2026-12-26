import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { Client } from '@colyseus/sdk';
import { boot, waitFor } from './helpers.mjs';
import { BODY_SLOTS, FASHION, FASHION_SLOTS, bodyCode, figureCode, heldWeapon, itemsOf, lookCode, parseLook } from '../dist-server/fashion-rules.js';
import { BODY_HIGH, FIST, HELD, LAYER, dress, dressedKey, plainFrame, rampAt, readDressed, treasureFor, wingsFor } from '../src/client/wardrobe.ts';

let app;
before(async () => { app = await boot(); });
after(async () => { await app.close(); });

test('a look survives the trip to other players, and junk does not', () => {
  const worn = { canh: 'canh-bach', y: 'y-hong' };
  assert.equal(lookCode(worn), 'y:y-hong,canh:canh-bach');
  assert.deepEqual(parseLook(lookCode(worn)), worn);
  assert.equal(lookCode({ y: 'canh-bach', toc: 'constructor', dai: 5 }), '');
  assert.deepEqual(parseLook('y:canh-bach,__proto__:x,toString:y-hong,,'), {});
  assert.equal(bodyCode('y:y-hong,canh:canh-bach'), 'y:y-hong');
});

test('every slot has a choice, a new drawing or an honest label, and its art', () => {
  for (const slot of Object.keys(FASHION_SLOTS)) assert.ok(Object.values(FASHION).some((f) => f.slot === slot), slot);
  for (const [id, f] of Object.entries(FASHION)) {
    assert.ok(['new', 'tint', 'art'].includes(f.source), id);
    if (f.art?.startsWith('trang-suc/')) assert.ok(existsSync(new URL(`../src/client/${f.art}.webp`, import.meta.url)), id);
    if (BODY_SLOTS.includes(f.slot)) assert.ok(f.ramp || f.art, id);
  }
});

test('each walk frame has a layer map of the same size', () => {
  const size = (file) => { const b = readFileSync(file); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
  const dir = new URL('../src/client/', import.meta.url), maps = readdirSync(new URL('lop/', dir));
  assert.equal(maps.length, 32);
  for (const name of maps) assert.deepEqual(size(new URL('lop/' + name, dir)), size(new URL('son-thon/' + name, dir)), name);
});

test('changing one piece repaints only its layer', () => {
  const w = 8, h = 8, mask = new Uint8ClampedArray(w * h).map((_, i) => (i < 32 ? LAYER.toc : LAYER.y));
  const plain = () => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4).map((_, i) => (i % 4 === 3 ? 255 : 120)) });
  const out = dress(plain(), mask, itemsOf('y:y-hong')).data, was = plain().data;
  assert.deepEqual(out.slice(0, 32 * 4), was.slice(0, 32 * 4));
  assert.notDeepEqual(out.slice(32 * 4), was.slice(32 * 4));
  assert.equal(out.length, was.length);
  assert.deepEqual(rampAt([0x000000, 0x808080, 0xffffff], 1), [255, 255, 255]);
});

test('taking the drawn weapon off leaves cloth or empty ground, never a hole in the layer map', () => {
  const mask = new Uint8ClampedArray(9).fill(LAYER.y); mask[4] = LAYER.vukhi;
  const data = new Uint8ClampedArray(36).map((_, i) => (i % 4 === 3 ? 255 : 200)); data.set([10, 10, 10, 255], 16);
  assert.deepEqual([...dress({ width: 3, height: 3, data }, mask, itemsOf('vukhi:kiem-ngoc')).data.slice(16, 20)], [200, 200, 200, 255]);
});

test('keys of dressed frames read back, and wings stay behind except from the back', () => {
  const key = dressedKey('y:y-hong', 'char-down-0');
  assert.deepEqual(readDressed(key), { code: 'y:y-hong', frame: 'char-down-0' });
  assert.equal(plainFrame(key), 'char-down-0');
  assert.equal(dressedKey('', 'char-down-0'), 'char-down-0');
  assert.deepEqual(['down', 'left', 'right', 'up'].map((d) => wingsFor(d).front), [false, false, false, true]);
});

test('accessories stay small beside the figure, and the treasure keeps clear of body and weapon', () => {
  for (const dir of ['down', 'left', 'right', 'up']) {
    for (const beat of [-9, 0, 9]) { // the widest beat, while walking
      const ys = wingsFor(dir).wings.flatMap((w) => [[0, -0.72], [w.side, -0.72], [0, 0.28], [w.side, 0.28]].map(([x, y]) => {
        const a = (w.angle - beat * w.side) * Math.PI / 180; return w.y + x * w.w * Math.sin(a) + y * w.h * Math.cos(a);
      }));
      assert.ok(Math.max(...ys) - Math.min(...ys) <= BODY_HIGH * 0.6, `wings ${dir} at beat ${beat}`);
    }
    const { x, h } = treasureFor(dir);
    assert.ok(h <= BODY_HIGH * 0.22, dir);
    for (const kind of Object.values(FIST)) assert.equal(Math.sign(x), -kind[dir].side, `${dir}: away from the weapon hand`);
  }
});

test('the figure shows the weapon of the class, for both genders', () => {
  assert.equal(heldWeapon(figureCode('', 'nữ', 'Thương')), 'Thương');
  assert.equal(heldWeapon(figureCode('', 'nam', 'Thương')), 'Thương');
  assert.equal(figureCode('', 'nữ', 'Quạt'), ''); // the fan and the sword are in the drawing itself
  assert.equal(figureCode('', 'nam', 'Kiếm'), '');
  assert.equal(figureCode('y:y-hong,canh:canh-bach', 'nữ', 'Kiếm'), 'y:y-hong,binhkhi:Kiếm');
  assert.equal(figureCode('vukhi:cung-dao', 'nữ', 'Thương'), 'vukhi:cung-dao'); // a bought weapon goes first
  assert.deepEqual(itemsOf(figureCode('y:y-hong', 'nữ', 'Thương')), itemsOf('y:y-hong'));
  assert.deepEqual(readDressed(dressedKey(figureCode('', 'nữ', 'Thương'), 'charf-up-0')), { code: 'binhkhi:Thương', frame: 'charf-up-0' });
});

test('every class weapon has its picture', () => {
  const names = /const WEAPONS = \[(.+)\]/.exec(readFileSync(new URL('../src/server/auth.ts', import.meta.url), 'utf8'))[1].match(/[^', ]+/g);
  assert.deepEqual(Object.keys(HELD).sort(), names.sort());
  for (const [name, { art }] of Object.entries(HELD)) {
    if (name === 'Quyền') assert.equal(art, undefined); // bare hands
    else assert.ok(existsSync(new URL(`../src/client/${art}.webp`, import.meta.url)), name);
  }
  for (const kind of Object.values(FIST)) assert.equal(Object.keys(kind).length, 4);
});

test('buying, wearing and taking off; stats never move', async () => {
  const p = await app.player({ spirit_stones: 200 });
  const wear = (id) => p.post('/api/extras/fashion/wear', { id }), buy = (id) => p.post('/api/extras/fashion/buy', { id });
  assert.equal((await wear('y-hong')).status, 400);
  assert.equal((await buy('constructor')).status, 400);
  const bought = await buy('y-hong');
  assert.deepEqual(bought.data.fashion, { owned: ['y-hong'], worn: { y: 'y-hong' } });
  assert.equal((await buy('y-hong')).status, 400);
  assert.equal((await buy('canh-bach')).status, 400); // too dear
  assert.equal((await p.me()).spirit_stones, 80);
  assert.deepEqual((await wear('y-hong')).data.fashion.worn, {});
});

test('another client sees new clothes at once', async () => {
  const [a, b] = await Promise.all([app.player({ spirit_stones: 900 }), app.player()]);
  const [ra, rb] = [await new Client(app.ws).joinOrCreate('world', { token: a.token }), await new Client(app.ws).joinOrCreate('world', { token: b.token })];
  for (const r of [ra, rb]) r.onMessage('*', () => {});
  const seen = () => rb.state.players?.get(ra.sessionId);
  await waitFor(seen, 'both on the map');
  const before = { hp: seen().maxHp, speed: seen().speed };
  assert.equal(seen().look, '');
  await a.post('/api/extras/fashion/buy', { id: 'canh-bach' });
  ra.send('syncState');
  await waitFor(() => seen().look === 'canh:canh-bach', 'the look on the other client');
  assert.deepEqual({ hp: seen().maxHp, speed: seen().speed }, before);
  await Promise.all([ra.leave(), rb.leave()]);
});
