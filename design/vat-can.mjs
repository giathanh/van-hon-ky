// Writes src/server/scenery.ts: what stands where on every map, and which part of it nobody walks through.
// Run after changing village.json, farm.json, region.ts, world.ts or a sprite: node design/vat-can.mjs   (needs public/assets)
// test/terrain.test.mjs fails when it was forgotten.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { REGIONS, dress } from '../src/client/region.ts';
import { DUNGEON, MONSTERS, NPCS, PORTALS } from '../src/server/world.ts';

const root = new URL('../', import.meta.url), OUT = new URL('src/server/scenery.ts', root);
const json = (path) => JSON.parse(fs.readFileSync(new URL(path, root), 'utf8'));

/** Solid base of each kind of art, first match wins. Every part is an ellipse: [offset from the middle, half width, depth, height above the foot], in widths of the sprite. */
const SOLID = [
  [/^(village\/)?(tree4-7|tree3-11|prop3-15)$|^(boat|bridge|flowers|herbs|npc|donghua|char|beast)/, []], // afloat, flat on the ground, or alive
  [/^(gate|building4-14)$/, [[-0.33, 0.12, 0.2, 0], [0.33, 0.12, 0.2, 0]]], // people pass between the pillars
  [/building|^house$|pavilion/, [[0, 0.47, 0.42, 0]]],
  [/thac-nuoc/, [[0, 0.42, 0.3, 0]]],
  [/den-long/, [[-0.29, 0.08, 0.12, 0]]], // the post stands at the left, the lantern hangs at the right
  [/prop3-11$/, [[-0.38, 0.1, 0.2, 0.32], [-0.13, 0.1, 0.2, 0.22], [0.13, 0.1, 0.2, 0.11], [0.38, 0.1, 0.2, 0]]], // the bamboo fence runs down to the right
  [/prop(2-10|3-1|3-7|3-10|4-10)$/, [[0, 0.09, 0.12, 0]]], // signpost, banners, scarecrow
  [/village\/tree3-14$|tree(2-11|2-12|2-14|3-10|3-12|3-15|4-8|4-15)$/, [[0, 0.32, 0.34, 0]]], // bushes, crystals, mushrooms, pots
  [/bamboo|tree(3-5|4-5)$/, [[0, 0.24, 0.24, 0]]],
  [/tree4-10$/, [[0, 0.24, 0.2, 0]]], // the banyan and its roots
  [/tree/, [[0, 0.11, 0.14, 0]]], // the trunk only: people walk under the crown
  [/^/, [[0, 0.38, 0.4, 0]]],
];

/** Everything renderScatter() in main.ts used to place by itself, for the ten regions, the cave and the secret realm. */
function scatter(map) {
  const theme = map === 'bicanh' ? 'lathien' : map, wet = json('src/client/nen/nen.json')[theme];
  const isWet = (x, y) => wet?.[Math.floor(y / 50)]?.[Math.floor(x / 50)] === '1';
  const isCosmic = ['thienvan', 'lathien', 'dapthien', 'dongphugioi'].includes(theme), out = [];
  const clear = [{ x: 800, y: 620 }, { x: 800, y: 240 }, ...(map === 'bicanh' ? [DUNGEON.arrival, ...DUNGEON.monsters] : [...PORTALS, ...NPCS, ...MONSTERS].filter((o) => o.map === map))];
  // Roads stay free, and nothing hides a gate, a person or a monster.
  const onPath = (x, y) => (theme === 'sect' || theme === 'cave') && (Math.abs(x - 800) < 105 || Math.abs(y - 606) < 88);
  const isClear = (x, y, pad = 115) => !onPath(x, y) && !isWet(x, y) && clear.every((p) => Math.hypot(p.x - x, p.y - y) >= pad);
  const put = (x, y, key, scale) => out.push([key === 'rock' ? 'village/rock' : key, x, y, scale]);
  let seed = map.length * 7919 + 13;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

  if (theme === 'sect') { // symmetric stone courts
    put(800, 210, 'gate', 0.9); put(420, 310, 'pavilion', 0.72); put(1180, 310, 'pavilion', 0.72);
    for (const [x, y] of [[680, 290], [920, 290], [680, 680], [920, 680], [680, 900], [920, 900]]) if (isClear(x, y, 70)) put(x, y, 'lantern', 0.34);
    if (isClear(620, 490, 90)) put(620, 490, 'stele', 0.42);
    if (isClear(980, 490, 90)) put(980, 490, 'furnace', 0.42);
    for (let x = 60; x <= 1540; x += 96) if (Math.abs(x - 800) > 150) {
      put(x, 120 + (x % 24), x % 192 === 0 ? 'tree-peach' : 'tree-pine', 0.56);
      put(x, 1055, x % 192 === 0 ? 'bamboo' : 'tree-pine', 0.56);
    }
    for (let y = 200; y <= 980; y += 110) {
      if (isClear(65, y, 100)) put(65, y, y % 220 === 0 ? 'bamboo' : 'tree-pine', 0.55);
      if (isClear(1535, y, 100)) put(1535, y, y % 220 === 0 ? 'tree-peach' : 'tree-pine', 0.55);
    }
    for (let i = 0; i < 16; i++) { const x = 140 + rnd() * 1320, y = 140 + rnd() * 820; if (isClear(x, y, 95)) put(x, y, i % 2 ? 'flowers' : 'herbs', 0.24); }
  } else if (theme === 'sea') { // beach with rocks and boats
    for (let i = 0; i < 18; i++) { const x = 100 + rnd() * 1400, y = 160 + rnd() * 800; if (isClear(x, y, 120)) put(x, y, i % 4 === 0 ? 'stele' : 'rock', 0.45 + rnd() * 0.2); }
    put(360, 150, 'boat', 0.5); put(1290, 1010, 'boat', 0.5); // afloat in the two bays
    if (isClear(310, 340, 120)) put(310, 340, 'pavilion', 0.68);
    for (const [x, y] of [[340, 620], [1220, 420]]) if (isClear(x, y, 100)) put(x, y, 'lantern', 0.34);
  } else if (theme === 'cave') {
    put(800, 310, 'house', 0.85); put(1180, 860, 'bridge', 0.72);
    for (const [x, y] of [[1020, 740], [1340, 740], [1020, 960], [1340, 960]]) put(x, y, 'tree-willow', 0.58);
    for (let i = 0; i < 12; i++) { const x = 90 + rnd() * 1420, y = 130 + rnd() * 840; if (isClear(x, y, 130)) put(x, y, i % 3 === 0 ? 'tree-peach' : 'bamboo', 0.52); }
  } else {
    const props = isCosmic ? ['stele', 'rock', 'lantern'] : { tuyetvuc: ['tree-pine', 'rock'], chutuoc: ['tree-autumn', 'rock'], battlefield: ['tree-autumn', 'rock', 'stele'], tiencuong: ['stele', 'rock', 'lantern'] }[theme];
    const any = () => props[Math.floor(rnd() * props.length)];
    for (let x = 90; x <= 1510; x += 150) { if (isClear(x, 125, 110)) put(x, 125, any(), 0.52); if (isClear(x, 1055, 110)) put(x, 1055, any(), 0.52); } // a thin frame
    for (let y = 240; y <= 940; y += 170) { if (isClear(70, y, 110)) put(70, y, any(), 0.5); if (isClear(1530, y, 110)) put(1530, y, any(), 0.5); }
    for (let i = 0, placed = 0; i < 36 && placed < 4; i++) {
      const x = 160 + rnd() * 1280, y = 180 + rnd() * 760;
      if (isClear(x, y, 150)) { put(x, y, any(), 0.44 + rnd() * 0.12); placed++; }
    }
    if (isClear(800, 320, 140) && !isCosmic && theme !== 'tuyetvuc') put(800, 320, 'pavilion', 0.68);
  }
  // Homes, trees, people and spirit animals of the region.
  for (const { key, x, y, scale } of dress(theme, clear, (x, y) => !onPath(x, y) && !isWet(x, y))) put(x, y, key, scale);
  return out.map(([key, x, y, scale]) => [key, Math.round(x), Math.round(y), Number(scale.toFixed(3))]);
}

/** Map -> [art, x, foot, scale, mirrored?]. */
export function layout() {
  const maps = { village: json('src/client/village.json').scenery.map(([key, ...at]) => [`village/${key}`, ...at]), nongtrai: json('src/client/farm.json').scenery };
  for (const map of [...Object.keys(REGIONS), 'bicanh']) maps[map] = scatter(map);
  return maps;
}
/** Solid parts of every sprite in use, in its own pixels. */
export function solids(maps) {
  const out = {};
  for (const key of [...new Set(Object.values(maps).flat().map(([k]) => k))].sort()) {
    const parts = SOLID.find(([match]) => match.test(key))[1]; if (!parts.length) continue;
    let width = 80; // tree-autumn is drawn by sprites.ts and has no file
    if (key !== 'tree-autumn') width = fs.readFileSync(new URL(key.startsWith('village/') ? `src/client/son-thon/${key}.png` : `public/assets/${key}.png`, root)).readUInt32BE(16);
    out[key] = parts.map((p) => p.map((v) => Math.round(v * width)));
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const maps = layout(), rows = (list) => list.map((r) => `    ${JSON.stringify(r)},\n`).join('');
  fs.writeFileSync(OUT, `// Generated by design/vat-can.mjs, do not edit.
export type Piece = readonly [art: string, x: number, foot: number, scale: number, mirrored?: boolean];
/** What stands on each map. The client draws the regions from this list; Sơn Thôn and the farm are drawn from their own files. */
export const SCENERY: Record<string, readonly Piece[]> = {
${Object.entries(maps).map(([map, list]) => `  ${map}: [\n${rows(list)}  ],\n`).join('')}};
/** Solid ellipses of a sprite before scaling: offset from its middle, half width, depth, height above the foot. */
export const SOLID: Record<string, readonly (readonly [offset: number, half: number, depth: number, lift: number])[]> = {
${Object.entries(solids(maps)).map(([key, parts]) => `  ${JSON.stringify(key)}: ${JSON.stringify(parts)},\n`).join('')}};
`);
  console.log(Object.entries(maps).map(([map, list]) => `${map} ${list.length}`).join(', '));
}
