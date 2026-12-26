import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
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

test('a robe takes its whole colour: only gold thread keeps its own', () => {
  const px = (rgb) => dress({ width: 1, height: 1, data: new Uint8ClampedArray([...rgb, 255]) }, new Uint8ClampedArray([LAYER.y]), itemsOf('y:y-truc')).data.slice(0, 3);
  for (const coral of [[248, 181, 145], [213, 138, 101], [242, 173, 155]]) { const [r, g] = px(coral); assert.ok(g >= r, `coral ${coral} stayed`); }
  assert.deepEqual([...px([244, 208, 137])], [244, 208, 137]);
});

/** The layer maps are 8-bit grey PNGs. */
const layerMap = (name) => {
  const file = readFileSync(new URL(`../src/client/lop/${name}.png`, import.meta.url)), w = file.readUInt32BE(16), h = file.readUInt32BE(20), parts = [];
  assert.deepEqual([file[24], file[25]], [8, 0], `${name}: 8-bit grey`);
  for (let at = 8; at < file.length; at += 12 + file.readUInt32BE(at)) if (file.toString('latin1', at + 4, at + 8) === 'IDAT') parts.push(file.subarray(at + 8, at + 8 + file.readUInt32BE(at)));
  const raw = inflateSync(Buffer.concat(parts)), out = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const type = raw[y * (w + 1)], a = x ? out[y * w + x - 1] : 0, b = y ? out[(y - 1) * w + x] : 0, c = x && y ? out[(y - 1) * w + x - 1] : 0, p = a + b - c;
    const near = [a, b, c].reduce((best, v) => (Math.abs(p - v) < Math.abs(p - best) ? v : best));
    out[y * w + x] = raw[y * (w + 1) + 1 + x] + [0, a, b, (a + b) >> 1, near][type];
  }
  return { w, h, at: (x, y) => out[y * w + x], count: (layer) => out.reduce((n, v) => n + (v === layer), 0) };
};
test('hair, robe, sash, shoes and skin each have their own layer in every frame, and the fist is on a hand', () => {
  for (const kind of ['char', 'charf']) for (const dir of ['down', 'left', 'right', 'up']) for (let i = 0; i < 4; i++) {
    const name = `${kind}-${dir}-${i}`, map = layerMap(name);
    for (const [slot, layer] of Object.entries(LAYER)) if (slot !== 'skin' || dir !== 'up') assert.ok(map.count(layer) > 60, `${name}: ${slot} ${map.count(layer)}`);
    const [x, y] = FIST[kind][dir].at[i]; let skin = 0;
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) skin += map.at(x + dx, y + dy) === LAYER.skin;
    assert.ok(skin >= 15, `${name}: ${skin} skin pixels at the fist`);
  }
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

test('the figure shows the weapon of the class', () => {
  assert.equal(heldWeapon(figureCode('', 'Thương')), 'Thương');
  for (const weapon of ['Quạt', 'Kiếm']) assert.equal(heldWeapon(figureCode('', weapon)), weapon); // no weapon is part of the drawing
  assert.equal(figureCode('y:y-hong,canh:canh-bach', 'Kiếm'), 'y:y-hong,binhkhi:Kiếm');
  assert.equal(figureCode('vukhi:cung-dao', 'Thương'), 'vukhi:cung-dao'); // a bought weapon goes first
  assert.deepEqual(itemsOf(figureCode('y:y-hong', 'Thương')), itemsOf('y:y-hong'));
  assert.deepEqual(readDressed(dressedKey(figureCode('', 'Thương'), 'charf-up-0')), { code: 'binhkhi:Thương', frame: 'charf-up-0' });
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
