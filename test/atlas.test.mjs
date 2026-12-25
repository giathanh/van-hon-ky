// Every sprite a map draws must come with the map's atlas, and what the atlases say must match their pages.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { MONSTERS, NPCS, PORTALS } from '../dist-server/world.js';
import { monsterTexKey } from '../src/client/monster-tex.ts';
import { npcArt } from '../src/client/looks.ts';
import { FIGURE_SCALE, figureOriginY } from '../src/client/fx.ts';
import { REGIONS, atlasOfMap, dress } from '../src/client/region.ts';
import { Claims } from '../src/client/atlas-claims.ts';

const root = new URL('../', import.meta.url), folder = new URL('src/client/atlas/', root);
const index = JSON.parse(fs.readFileSync(new URL('atlas.json', folder), 'utf8'));

test('the atlases hold exactly the sprites the game rules ask for', () => {
  const wanted = JSON.parse(execFileSync('node', [fileURLToPath(new URL('design/liet-ke-sprite.mjs', root))], { encoding: 'utf8' }));
  for (const [name, keys] of Object.entries(wanted)) assert.deepEqual(Object.keys(index[name].frames).sort(), keys, `${name}: run design/dong-atlas.py`);
});

test('whoever stands on a map is in its atlas', () => {
  const maps = new Set(['village', 'nongtrai', 'bicanh', ...Object.keys(REGIONS)]);
  const has = (map, key) => Object.entries(index).some(([g, { frames }]) => (g === atlasOfMap(map) || !maps.has(g)) && Object.hasOwn(frames, key));
  for (const n of NPCS) assert.ok(has(n.map, npcArt(n)), n.name);
  for (const m of MONSTERS) assert.ok(has(m.map, monsterTexKey(m)), m.name);
  assert.equal(atlasOfMap('bicanh:abc'), 'bicanh'); assert.equal(atlasOfMap('nongtrai:42'), 'nongtrai');
});

test('frames stay on their page, inside their canvas and apart from each other; pages are powers of two', () => {
  for (const [name, { pages, frames }] of Object.entries(index)) {
    const sizes = pages.map((file) => { // WebP header: VP8L or VP8X
      const b = fs.readFileSync(new URL(file, folder)), kind = b.toString('latin1', 12, 16);
      const bits = b.readUInt32LE(21);
      return kind === 'VP8L' ? [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1] : [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    });
    for (const [w, h] of sizes) assert.ok(Number.isInteger(Math.log2(w)) && Number.isInteger(Math.log2(h)) && w <= 2048 && h <= 2048, `${name} ${w}x${h}`);
    const all = Object.entries(frames);
    for (const [key, [p, x, y, w, h, ox, oy, W, H]] of all) {
      assert.ok(x >= 0 && y >= 0 && x + w <= sizes[p][0] && y + h <= sizes[p][1], `${name}/${key} leaves its page`);
      assert.ok(ox >= 0 && oy >= 0 && ox + w <= W && oy + h <= H, `${name}/${key} leaves its canvas`);
      for (const [other, [q, x2, y2, w2, h2]] of all)
        assert.ok(other === key || p !== q || x + w <= x2 || x2 + w2 <= x || y + h <= y2 || y2 + h2 <= y, `${name}: ${key} overlaps ${other}`);
    }
  }
});

test('walk frames and cast frames of one figure share a canvas, so no step makes it jump', () => {
  for (const { frames } of Object.values(index)) {
    const sets = Map.groupBy(Object.entries(frames).filter(([k]) => /^(charf?|anim-\w+)-(down|up|left|right)-\d$|^cast-/.test(k)), ([k]) => k.replace(/-\w+-\d$/, ''));
    for (const [who, list] of sets) assert.equal(new Set(list.map(([, f]) => `${f[7]}x${f[8]}`)).size, 1, who);
  }
});

test('every Đạo Ảnh frame, walking, casting, meditating or at work, puts the feet on the same line at the same scale', () => {
  // feet = centre + (1 - originY) * canvas height * scale; frame = [page, x, y, w, h, offsetX, offsetY, canvasW, canvasH]
  const feet = (key, f) => { assert.equal(f[6] + f[4], f[8], `${key}: feet are not on the bottom edge of the canvas`); return (1 - figureOriginY(key, f[8])) * f[8] * FIGURE_SCALE; };
  const groups = Object.entries(index).filter(([name]) => name.startsWith('dao-'));
  assert.equal(groups.length, 12);
  for (const [name, { frames }] of groups) {
    const all = Object.entries(frames), walk = all.filter(([k]) => k.startsWith('anim-')), other = all.filter(([k]) => k.startsWith('cast-'));
    assert.equal(walk.length, 16, name); assert.equal(other.length, 16, name);
    const base = feet(walk[0][0], walk[0][1]);
    for (const [key, f] of [...walk, ...other]) assert.ok(Math.abs(feet(key, f) - base) <= 1, `${key}: feet are ${feet(key, f)}px below the centre, walking is ${base}px`);
    assert.equal(new Set(walk.map(([, f]) => f[8])).size, 1, `${name}: walk frames differ in height`);
  }
});

test('the scene draws Đạo Ảnh pose frames at the walking scale', () => {
  const main = fs.readFileSync(new URL('src/client/main.ts', root), 'utf8');
  for (const m of main.matchAll(/`cast-\$\{[^`]*`\s*,\s*([^)]*)\)/g)) assert.equal(m[1].trim(), 'FIGURE_SCALE');
  assert.ok(!/cast-\$\{[^`]*`\s*,\s*0\.\d+/.test(main));
});

test('applyTexture() moves the origin on every path that swaps the texture', () => {
  // main.ts needs Phaser and cannot be loaded here, so its wiring is checked in the source.
  const main = fs.readFileSync(new URL('src/client/main.ts', root), 'utf8'), start = main.indexOf('\n  applyTexture(');
  assert.ok(start > 0);
  const body = main.slice(start, main.indexOf('\n  }\n', start)), swaps = body.match(/\.setTexture\(/g) ?? [];
  assert.equal(swaps.length, 3);
  assert.equal(body.split('.setOrigin(0.5, figureOriginY(key, img.height))').length - 1, swaps.length);
});

test('what a region adds never hides a gate, a person, a monster or the arrival point', () => {
  for (const map of Object.keys(REGIONS)) {
    const points = [{ x: 800, y: 620 }, ...[...PORTALS, ...NPCS, ...MONSTERS].filter((o) => o.map === map)], spots = dress(map, points);
    assert.ok(spots.length >= 10, `${map}: only ${spots.length}`);
    assert.deepEqual(spots, dress(map, points), 'the same map looks the same every time');
    for (const s of spots) for (const p of points) {
      const half = s.key.startsWith('building') ? 105 : s.key.startsWith('tree') ? 80 : 45, high = s.key.startsWith('building') ? 205 : s.key.startsWith('tree') ? 160 : 85;
      assert.ok(!s.covers || Math.abs(p.x - s.x) > half || p.y < s.y - high || p.y > s.y, `${map}: ${s.key} stands on ${p.name ?? p.label}`);
    }
  }
});

test('a sprite key lives in exactly one atlas group', () => {
  const seen = new Map();
  for (const [name, { frames }] of Object.entries(index)) for (const key of Object.keys(frames)) {
    assert.ok(!seen.has(key), `${key} is in both ${seen.get(key)} and ${name}: run design/dong-atlas.py`); seen.set(key, name);
  }
});

// Same bookkeeping as Atlases in atlas.ts, over a fake texture list. The map atlas also holds the shared key here,
// the overlap Claims guards against should a stale atlas ever ship one.
const MAP_GROUPS = new Set(['village', 'nongtrai', 'bicanh', ...Object.keys(REGIONS)]);
function world(shared) {
  const textures = new Set(), claims = new Claims((g) => MAP_GROUPS.has(g), (k) => (k === 'rock' ? shared : undefined));
  const install = (group, keys) => { const made = claims.install(group, keys, (t) => textures.has(t)); for (const [, t] of made) textures.add(t); return made; };
  const release = (group) => { for (const t of claims.release(group)) textures.delete(t); };
  return { textures, claims, install, release };
}

for (const order of ['shared first', 'map first']) test(`a shared key keeps its texture while a map atlas is left and entered again (${order})`, () => {
  const mapOnly = 'building2-5', w = world('canh-chung');
  assert.ok(Object.hasOwn(index.sect.frames, mapOnly) && Object.hasOwn(index['canh-chung'].frames, 'rock') && !Object.hasOwn(index.sect.frames, 'rock'));
  if (order === 'shared first') w.install('canh-chung', ['rock']);
  for (let visit = 0; visit < 3; visit++) {
    const made = w.install('sect', ['rock', mapOnly]);
    assert.deepEqual(made, [[mapOnly, mapOnly]], 'the map atlas never makes the shared key, nor rock~hd');
    if (visit === 0 && order === 'map first') w.install('canh-chung', ['rock']);
    w.release('sect'); // leaving the map
    assert.equal(w.claims.ownerOf('rock'), 'canh-chung', 'still served by the shared atlas');
    assert.ok(w.textures.has('rock') && !w.textures.has('rock~hd') && !w.textures.has(mapOnly));
  }
});

test('a texture made elsewhere is neither claimed nor released by an atlas', () => {
  const w = world(undefined);
  w.textures.add('rock').add('rock~hd'); // a stand-in and a single file loaded before the atlas
  assert.deepEqual(w.install('sect', ['rock']), []);
  assert.equal(w.claims.ownerOf('rock'), undefined);
  w.release('sect');
  assert.ok(w.textures.has('rock~hd'));
});
