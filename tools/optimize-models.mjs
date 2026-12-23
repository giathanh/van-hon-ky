// Nén model gốc trong assets/ (~156MB, 5 triệu tam giác) xuống bản dùng cho web.
// Chạy: npm run models. Kết quả game/dist/models/*.js là GLB dạng base64 để mở index.html trực tiếp (file://) vẫn chạy.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, textureCompress, meshopt, prune, dedup } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Không tham số: mỗi file một tiến trình, tối đa 2 cùng lúc (mỗi tiến trình ngốn vài GB RAM).
if (!process.argv[2]) {
  const queue = fs.readdirSync('assets').filter((f) => f.endsWith('.glb'));
  const run = async () => { for (let f; (f = queue.shift());) await new Promise((ok, no) => execFile(process.execPath, [fileURLToPath(import.meta.url), f], (e, out, err) => { process.stdout.write(out); if (e) { process.stderr.write(err); no(e); } else ok(); })); };
  await Promise.all([run(), run()]);
  process.exit();
}

const TRIANGLES = 40000, TEXTURE = 1024, OUT = 'game/dist/models';
await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
fs.mkdirSync(OUT, { recursive: true });
const count = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((n, p) => n + (p.getIndices() ?? p.getAttribute('POSITION')).getCount() / 3, 0);

// Lưới Tripo có hàng chục nghìn mảng UV nên phải cho phép gộp qua đường nối ('Permissive').
// Tam giác nào vì thế bị vắt qua hai mảng (texture lem) thì gán lại UV theo mảng gần tâm nó nhất trên lưới gốc.
const reduce = (doc) => {
  for (const mesh of doc.getRoot().listMeshes()) for (const prim of mesh.listPrimitives()) {
    const [pos, nor, uv] = ['POSITION', 'NORMAL', 'TEXCOORD_0'].map((k) => prim.getAttribute(k).getArray()), n = pos.length / 3;
    const src = new Uint32Array(prim.getIndices().getArray()), attr = new Float32Array(n * 5);
    for (let i = 0; i < n; i++) { attr.set(nor.subarray(i * 3, i * 3 + 3), i * 5); attr.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
    const [index, error] = MeshoptSimplifier.simplifyWithAttributes(src, pos, 3, attr, 5, [0.3, 0.3, 0.3, 8, 8], null, TRIANGLES * 3, 1, ['Permissive', 'Prune']);

    const parent = new Uint32Array(n).map((_, i) => i), chart = (i) => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
    for (let i = 0; i < src.length; i += 3) { const r = chart(src[i]); parent[chart(src[i + 1])] = r; parent[chart(src[i + 2])] = r; }
    const cells = new Map(), members = new Map(), S = 60, key = (x, y, z) => (x + 200) * 160000 + (y + 200) * 400 + z + 200;
    const push = (m, k, v) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
    for (let i = 0; i < n; i++) { push(members, chart(i), i); push(cells, key(Math.floor(pos[i * 3] * S), Math.floor(pos[i * 3 + 1] * S), Math.floor(pos[i * 3 + 2] * S)), i); }
    const nearest = (list, x, y, z, nn) => { let best = -1, bd = Infinity; for (const i of list) { if (nn && nor[i * 3] * nn[0] + nor[i * 3 + 1] * nn[1] + nor[i * 3 + 2] * nn[2] < 0.3) continue; const d = (pos[i * 3] - x) ** 2 + (pos[i * 3 + 1] - y) ** 2 + (pos[i * 3 + 2] - z) ** 2; if (d < bd) { bd = d; best = i; } } return best; };

    const P = [], N = [], U = [], out = [], seen = new Map(); let fixed = 0;
    const vert = (v, u) => { const k = v * 4194304 + u; let id = seen.get(k); if (id === undefined) { seen.set(k, (id = P.length / 3)); for (let a = 0; a < 3; a++) { P.push(pos[v * 3 + a]); N.push(nor[v * 3 + a]); } U.push(uv[u * 2], uv[u * 2 + 1]); } return id; };
    for (let i = 0; i < index.length; i += 3) {
      const t = [index[i], index[i + 1], index[i + 2]]; let us = t;
      if (chart(t[0]) !== chart(t[1]) || chart(t[0]) !== chart(t[2])) {
        const mid = [0, 1, 2].map((a) => (pos[t[0] * 3 + a] + pos[t[1] * 3 + a] + pos[t[2] * 3 + a]) / 3), nn = [0, 1, 2].map((a) => (nor[t[0] * 3 + a] + nor[t[1] * 3 + a] + nor[t[2] * 3 + a]) / 3);
        const [x, y, z] = mid.map((q) => Math.floor(q * S)), around = [];
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const q of cells.get(key(x + a, y + b, z + c)) || []) if (members.get(chart(q)).length > 40) around.push(q);
        const c = nearest(around, ...mid, nn);
        if (c >= 0) { const list = members.get(chart(c)); us = t.map((v) => (chart(v) === chart(c) ? v : nearest(list, pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]))); fixed++; }
      }
      out.push(vert(t[0], us[0]), vert(t[1], us[1]), vert(t[2], us[2]));
    }
    prim.getAttribute('POSITION').setArray(new Float32Array(P)); prim.getAttribute('NORMAL').setArray(new Float32Array(N)); prim.getAttribute('TEXCOORD_0').setArray(new Float32Array(U));
    prim.getIndices().setArray(new Uint32Array(out));
    console.log('  sai số', error.toFixed(4), 'sửa UV', fixed, 'tam giác');
  }
};

{
  const file = process.argv[2];
  const doc = await io.read(path.join('assets', file)), before = count(doc);
  await doc.transform(
    weld(),
    reduce,
    prune(), dedup(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [TEXTURE, TEXTURE], quality: 82 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  const glb = await io.writeBinary(doc), id = path.basename(file, '.glb');
  fs.writeFileSync(path.join(OUT, `${id}.js`), `(globalThis.PT_MODELS??={})[${JSON.stringify(id)}]="${Buffer.from(glb).toString('base64')}";\n`);
  console.log(id, before, '->', count(doc), 'tam giác,', (glb.length / 1024).toFixed(0), 'KB');
}
