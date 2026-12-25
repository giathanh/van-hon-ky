// Every sprite a map draws must come with the map's atlas, and what the atlases say must match their pages.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { MONSTERS, NPCS, PORTALS } from '../dist-server/world.js';
import { monsterTexKey } from '../src/client/monster-tex.ts';
import { npcArt } from '../src/client/looks.ts';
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

test('a shared key keeps its texture while a map atlas is left and entered again', () => {
  const claims = new Claims(), has = Object.hasOwn;
  assert.equal(claims.take('canh-chung', 'rock'), true); // the shared atlas made it
  for (let visit = 0; visit < 3; visit++) {
    assert.equal(claims.take('sect', 'rock'), false, 'the map atlas must not make a second copy (rock~hd)');
    assert.equal(claims.take('sect', 'tree-pine'), true);
    claims.drop('sect'); // leaving the map
    assert.equal(claims.ownerOf('rock'), 'canh-chung', 'still resolves from the shared atlas');
    assert.equal(claims.ownerOf('tree-pine'), undefined);
  }
  assert.ok(has(index['canh-chung'].frames, 'rock') && !has(index.sect.frames, 'rock'));
});
