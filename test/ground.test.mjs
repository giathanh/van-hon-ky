// Painted grounds: every map has one, and nobody spawns, talks or fights on water, lava or thin air.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS, MONSTERS, NPCS, PORTALS } from '../dist-server/world.js';

const dir = new URL('../src/client/nen/', import.meta.url);
const grid = JSON.parse(fs.readFileSync(new URL('nen.json', dir), 'utf8'));
const outside = Object.keys(MAPS).filter((m) => !['village', 'nongtrai', 'cave'].includes(m)); // these are laid out elsewhere

test('each map outside the village has a painted ground of the full map size', () => {
  assert.deepEqual(Object.keys(grid).sort(), [...outside].sort());
  for (const map of outside) {
    const file = fs.readFileSync(new URL(`${map}.webp`, dir));
    assert.equal(file.toString('latin1', 12, 16), 'VP8 ', map); // lossy WebP: size sits at byte 26
    assert.deepEqual([file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff], [1600, 1100], map);
    assert.ok(file.length < 420_000, `${map} weighs ${file.length} bytes`);
    assert.equal(grid[map].length, 22); assert.ok(grid[map].every((row) => row.length === 32), map);
  }
});

test('spawns, gates, people and monsters stand on dry ground', () => {
  for (const map of outside) {
    const points = [{ name: 'spawn', x: 800, y: 620 }, ...[...PORTALS, ...NPCS, ...MONSTERS].filter((o) => o.map === map)];
    for (const p of points) assert.equal(grid[map][Math.floor((p.y + 42) / 50)]?.[Math.floor(p.x / 50)], '0', `${map}: ${p.name ?? p.label}`);
  }
});
