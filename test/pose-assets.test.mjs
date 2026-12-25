// The checks that design/chuan-hoa-sprite.py --check and design/dong-atlas.py ran by hand, so a bad frame or a list that drifted fails before merge.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { CLIPS, DRAWN, frameAt, frameFor, framesOf } from '../src/client/poses.ts';

const root = new URL('../', import.meta.url), client = (p) => new URL(`src/client/${p}`, root);
const read = (p) => fs.readFileSync(client(p), 'utf8');
const atlas = JSON.parse(read('atlas/atlas.json'));
const POSES = Object.keys(CLIPS);
const DIRS = ['down', 'left', 'right', 'up'];
const range = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}-${i}`);
const walk = (who) => DIRS.flatMap((d) => range(`${who}-${d}`, 4));

/** The art names the game really plays hand-drawn clips for. */
const FIGURES = ['char-down-0', 'char-left-0', 'char-right-0', 'char-up-0', 'char-down-3', 'mob-fox', 'mob-rabbit', 'charf-left-0', 'boss2-0'];

test('frame lookup never leaves the clip, even if a drawn clip is shorter or longer than the default', () => {
  for (const art of FIGURES) for (const pose of POSES) {
    const n = framesOf(art, pose).length;
    for (const i of [-Infinity, -3, -0.5, 0, 1, 1.9, n - 1, n, n + 5, 1e6, Infinity, NaN]) {
      const f = frameFor(art, pose, i);
      assert.ok(f && typeof f.shape === 'object', `${art} ${pose} ${i}`);
    }
    for (const ms of [0, 50, 500, 1e5]) assert.ok(frameFor(art, pose, frameAt(pose, ms, 1)), `${art} ${pose} at ${ms}`);
  }
  assert.equal(frameFor('mob-fox', 'walk', 99), framesOf('mob-fox', 'walk').at(-1));
  assert.equal(frameFor('mob-fox', 'walk', -5), framesOf('mob-fox', 'walk')[0]);
});

test('every hand-drawn clip in DRAWN has exactly as many frames as the default clip it replaces', () => {
  assert.ok(DRAWN.length > 0);
  for (const [re, clips] of DRAWN) for (const [pose, frames] of Object.entries(clips)) {
    assert.equal(frames.length, CLIPS[pose].frames.length, `${re}/${pose}: drawn clip length differs from the default`);
  }
});

test('no sprite key appears in more than one atlas group', () => {
  const owner = new Map();
  for (const [name, { frames }] of Object.entries(atlas)) {
    for (const key of Object.keys(frames)) {
      assert.ok(!owner.has(key), `${key} is in both ${owner.get(key)} and ${name}`);
      owner.set(key, name);
    }
  }
});

test('the map atlas list in atlas.ts matches the atlases and the regions', async () => {
  const { REGIONS } = await import('../src/client/region.ts');
  const maps = read('atlas.ts').match(/const MAPS = new Set\(\[([^\]]*)\]/)[1].match(/'([^']+)'/g).map((s) => s.slice(1, -1));
  assert.equal(new Set(maps).size, maps.length, 'a map is listed twice');
  for (const m of maps) assert.ok(Object.hasOwn(atlas, m), `${m} is listed in atlas.ts but has no atlas`);
  const expected = [...Object.keys(REGIONS), 'village', 'nongtrai', 'bicanh'].sort();
  assert.deepEqual([...maps].sort(), expected, 'MAPS in atlas.ts drifted from REGIONS + village/nongtrai/bicanh');
});

test('the 12 Đạo Ảnh forms agree in main.ts, in the sprite list and in the atlases', () => {
  const main = read('main.ts'), block = main.slice(main.indexOf('const DAO_ANH_FORMS = ['), main.indexOf('];', main.indexOf('const DAO_ANH_FORMS = [')));
  const runtime = [...block.matchAll(/anim:\s*'(\w+)',\s*cast:\s*'(\w+)'/g)].map((m) => [m[1], m[2]]);
  assert.equal(runtime.length, 12);
  const lister = fs.readFileSync(new URL('design/liet-ke-sprite.mjs', root), 'utf8'), list = lister.slice(lister.indexOf('const FORMS = ['), lister.indexOf(']]; //') + 2);
  const design = [...list.matchAll(/\['(\w+)', '(\w+)'\]/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(design, runtime, 'FORMS in design/liet-ke-sprite.mjs drifted from DAO_ANH_FORMS in main.ts');
  assert.equal(new Set(runtime.map(([anim]) => anim)).size, 12, 'two forms share a walk set');
  for (const [anim, cast] of runtime) {
    const group = atlas[`dao-${cast}`]; assert.ok(group, `no atlas for ${cast}`);
    const want = [...walk(`anim-${anim}`), ...['attack', 'cast', 'meditate', 'life'].flatMap((p) => range(`cast-${cast}-${p}`, 4))].sort();
    assert.deepEqual(Object.keys(group.frames).sort(), want, `dao-${cast}`);
  }
});

test('normalized figures in the atlases keep their feet on the bottom edge and one canvas per set', () => {
  let sets = 0;
  for (const [name, { frames }] of Object.entries(atlas)) {
    const bySet = Map.groupBy(Object.entries(frames).filter(([k]) => /^(charf?|anim-\w+)-(down|up|left|right)-\d$|^cast-\w+-(attack|cast|meditate|life)-\d$/.test(k)), ([k]) => k.replace(/-\w+-\d$/, ''));
    for (const [who, list] of bySet) {
      sets++;
      for (const [key, [, , , w, h, ox, oy, W, H]] of list) {
        assert.ok(H - (oy + h) <= 6, `${name}/${key}: feet are ${H - (oy + h)} px above the bottom edge`);
        assert.ok(h >= 1 && w >= 1 && ox >= 0 && ox + w <= W, `${name}/${key}: cut leaves its canvas`);
      }
      assert.equal(new Set(list.map(([, f]) => `${f[7]}x${f[8]}`)).size, 1, `${name}/${who}: frames use different canvases`);
    }
  }
  assert.ok(sets >= 25, `only ${sets} figure sets were checked`);
});

/** PNG files of src/client/son-thon and quai as RGBA, with zlib only (8-bit, no interlace). */
function png(file) {
  const b = fs.readFileSync(file), width = b.readUInt32BE(16), height = b.readUInt32BE(20), type = b[25];
  assert.ok(b[24] === 8 && b[28] === 0 && (type === 6 || type === 2), `${file}: unsupported PNG`);
  const idat = []; for (let i = 8; i < b.length;) { const n = b.readUInt32BE(i), kind = b.toString('latin1', i + 4, i + 8); if (kind === 'IDAT') idat.push(b.subarray(i + 8, i + 8 + n)); i += n + 12; }
  const raw = zlib.inflateSync(Buffer.concat(idat)), bpp = type === 6 ? 4 : 3, stride = width * bpp, out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0, up = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
      const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c);
      out[y * stride + x] = (line[x] + [0, a, up, (a + up) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? up : c][f]) & 255;
    }
  }
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) data.set([out[i * bpp], out[i * bpp + 1], out[i * bpp + 2], bpp === 4 ? out[i * bpp + 3] : 255], i * 4);
  return { data, width, height };
}
/** What design/chuan-hoa-sprite.py `measure` reads: height, feet, and how much of the edge is still chroma-key colour. */
function measure({ data, width: w, height: h }) {
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 110;
  let top = h, bottom = -1, edge = 0, key = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!on(x, y)) continue;
    top = Math.min(top, y); bottom = Math.max(bottom, y);
    let near = true; // inside the figure by at least 3 px in the four directions
    for (let d = 1; d <= 3 && near; d++) near = on(x - d, y) && on(x + d, y) && on(x, y - d) && on(x, y + d);
    if (near) continue;
    edge++;
    const i = (y * w + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2], low = Math.min(r, b);
    if (low - g > 14 && b > r * 0.72 && (g < low * 0.6 || Math.max(r, b) < 130)) key++;
  }
  return { high: bottom - top + 1, feet: h - 1 - bottom, fringe: edge ? key / edge : 0, canvas: `${w}x${h}` };
}
const SETS = {
  'char walk': [walk('char'), 'son-thon'], 'charf walk': [walk('charf'), 'son-thon'],
  'char hurt': [range('char-hurt', 3), 'son-thon', true], 'char death': [range('char-death', 3), 'son-thon', true],
  'mob fox': [['mob-fox', 'mob-fox-run', 'mob-fox-attack-0', 'mob-fox-attack-1'], 'son-thon'],
  'village figures': [['npc3-sect-10', 'npc3-sect-12', 'npc3-town-10', 'npc3-town-9', 'donghua-nu-9', 'mob-rabbit'].map((k) => [k]), 'son-thon'],
  bosses: [range('boss2', 16).map((k) => [k]), 'quai'],
  'mobs and mounts': [['mob-element-0', 'mob-element-4', 'mob-butterfly', 'mob4-ghost-6', 'mob4-ghost-8', 'mount-crane', 'mount-fox', 'mount-phoenix', 'mount-dragon'].map((k) => [k]), 'quai'],
};

test('cleaned figures in git have standing height, feet on the bottom edge and no chroma-key fringe', () => {
  const dirs = { 'son-thon': 'son-thon/', quai: 'quai/' };
  for (const [label, [names, dir, bent = false]] of Object.entries(SETS)) {
    const groups = Array.isArray(names[0]) ? names : [names];
    for (const group of groups) {
      const rows = group.map((n) => [n, measure(png(client(`${dirs[dir]}${n}.png`)))]);
      for (const [n, m] of rows) {
        assert.ok(m.feet <= 6, `${n}: feet are ${m.feet} px above the bottom edge`);
        assert.ok(m.fringe <= 0.02, `${n}: ${(m.fringe * 100).toFixed(1)}% of its edge is still chroma-key purple`);
        assert.ok(m.high <= 246, `${n}: ${m.high} px high`);
      }
      const tallest = Math.max(...rows.map(([, m]) => m.high));
      if (bent) assert.ok(tallest <= 243, `${label}: tallest crouched frame is ${tallest} px`);
      else assert.ok(Math.abs(tallest - 240) <= 3, `${label}/${group[0]}: tallest frame is ${tallest} px, standing figures are 240`);
      assert.equal(new Set(rows.map(([, m]) => m.canvas)).size, 1, `${label}: frames of ${group[0]} use different canvases`);
    }
  }
});
