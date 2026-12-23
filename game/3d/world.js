// Cảnh tĩnh: mặt đất, núi, chính điện, tường và cổng sơn môn, cây đá, bia. Tọa độ (x, y) của luật chơi = (x, z) trong 3D.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { altarCanvas, buildGround, glyphCanvas, leafCanvas, seeded, tileCanvas } from './textures.js';
import { buildSky } from './sky.js';
import { surface } from './style.js';
import { HIGH, buildHeaven } from './heaven.js';

const PT = globalThis.PT, W = PT.WORLD, TAU = Math.PI * 2;
// look: tham số vân bề mặt, xem style.js
const std = (color, o, look) => surface(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.9 }, o)), look);
const lamp = (c, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
function add(p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// Mái cong có bờ nóc: đầu mái hất lên ở bốn góc. Nóc chạy theo cạnh dài.
const RIDGE = 5 / 12;
function roofY(x, z, h) { const e = Math.min(1, Math.max((Math.abs(x) - RIDGE) / (1 - RIDGE), Math.abs(z), 0)); return h * (1 - e) ** 1.45 + h * 0.34 * (Math.abs(x) * Math.abs(z)) ** 3; }
function roofGeo(w, d, h) {
  const turn = d > w; if (turn) [w, d] = [d, w];
  let g = new THREE.PlaneGeometry(2, 2, 24, 24).rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, x * w / 2, roofY(x, z, h), z * d / 2); }
  g.computeVertexNormals(); g = g.toNonIndexed(); // tách đỉnh để hàng ngói mỗi mặt chạy đúng chiều dốc
  const q = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < q.count; i += 3) {
    let cx = 0, cz = 0; for (let k = 0; k < 3; k++) { cx += Math.abs(q.getX(i + k)) / w * 2 / 3; cz += Math.abs(q.getZ(i + k)) / d * 2 / 3; }
    const side = (cx - RIDGE) / (1 - RIDGE) > cz; for (let k = 0; k < 3; k++) { const x = q.getX(i + k), z = q.getZ(i + k); uv.setXY(i + k, (side ? z : x) / 44, (side ? x : z) / 44); }
  }
  return turn ? g.rotateY(Math.PI / 2) : g;
}
// Bờ nóc và bốn bờ dải.
function ridgeGeo(w, d, h, r) {
  const turn = d > w; if (turn) [w, d] = [d, w];
  const line = (f) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const [x, z] = f(i / 8); return new THREE.Vector3(x * w / 2, roofY(x, z, h) + r * 0.5, z * d / 2); })), 16, r, 7);
  const parts = [line((t) => [(t * 2 - 1) * (RIDGE + 0.04), 0])]; for (const a of [-1, 1]) for (const b of [-1, 1]) parts.push(line((t) => [a * (RIDGE + (1 - RIDGE) * t), b * t]));
  const g = mergeGeometries(parts); return turn ? g.rotateY(Math.PI / 2) : g;
}
// Tảng đá: quả cầu bị gọt bởi nhiều mặt phẳng ngẫu nhiên.
function rockGeo(r, seed) {
  let g = new THREE.IcosahedronGeometry(1, 7); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3);
  const p = g.attributes.position, v = new THREE.Vector3(), rnd = seeded(Math.floor(Math.abs(seed) * 977) + 13), cuts = Array.from({ length: 16 }, () => [new THREE.Vector3(rnd() * 2 - 1, rnd() * 1.6 - 0.6, rnd() * 2 - 1).normalize(), 0.62 + rnd() * 0.26]);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of cuts) { const k = v.dot(n) - d; if (k > 0) v.addScaledVector(n, -k * 0.94); } v.multiplyScalar(1 + 0.03 * Math.sin(v.x * 9 + seed) * Math.sin(v.z * 8 + v.y * 7)); p.setXYZ(i, v.x * r * 1.25, Math.max(-0.2, v.y) * r * 1.3, v.z * r * 1.15); }
  g.computeVertexNormals(); return g;
}
// Cành cây thon dần về ngọn; end là tỉ lệ bề dày ở ngọn.
function taper(curve, w, end) {
  const g = new THREE.TubeGeometry(curve, 14, w, 9), p = g.attributes.position, o = new THREE.Vector3();
  for (let i = 0; i <= 14; i++) { curve.getPointAt(i / 14, o); const k = 1 - (1 - end) * (i / 14) ** 1.3; for (let j = 0; j < 10; j++) { const n = i * 10 + j; p.setXYZ(n, o.x + (p.getX(n) - o.x) * k, o.y + (p.getY(n) - o.y) * k, o.z + (p.getZ(n) - o.z) * k); } }
  return g;
}
// Tán lá: các tấm lá rải trên mặt cụm, pháp tuyến hướng ra ngoài để bắt sáng mềm.
function leafGeo(blobs, r, size, per) {
  const pos = [], nor = [], uv = [], col = [], idx = [], d = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (const [x, y, z, s] of blobs) for (let i = 0; i < per; i++) {
    const h = r() * 2 - 1, q = r() * TAU, k = Math.sqrt(1 - h * h); d.set(Math.cos(q) * k, h, Math.sin(q) * k); const R = s * (0.5 + 0.5 * Math.sqrt(r()));
    c.set(x + d.x * R, y + d.y * R * 0.55, z + d.z * R); a.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); b.crossVectors(a, d).normalize(); a.crossVectors(b, a).normalize();
    const w = size * (0.7 + r() * 0.6) / 2, tone = 0.62 + 0.3 * (h * 0.5 + 0.5) + r() * 0.16, n0 = pos.length / 3; d.addScaledVector(up, 0.45).normalize();
    for (const [m, n] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(c.x + (a.x * m + b.x * n) * w, c.y + (a.y * m + b.y * n) * w, c.z + (a.z * m + b.z * n) * w); nor.push(d.x, d.y, d.z); uv.push(m / 2 + 0.5, n / 2 + 0.5); col.push(tone, tone, tone); }
    idx.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
  }
  const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); g.setIndex(idx); return g;
}

export function buildWorld(scene, maxAniso, calm) {
  const r = seeded(97), anim = [], faders = [], sky = buildSky(scene, calm), heaven = buildHeaven(scene, calm), wind = { value: 0 }, clear = { value: 0 }; anim.push((t) => (wind.value = calm ? 0 : t));
  const canvasMap = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
  // ---- Mặt đất ----
  const tex = new THREE.CanvasTexture(buildGround()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W.w, W.h), surface(new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 5, roughness: 0.88 }), { grain: 0.3, scale: 0.012, bump: 0.35, contact: 0 })); ground.rotation.x = -Math.PI / 2; ground.position.set(W.w / 2, 0, W.h / 2); ground.receiveShadow = true; scene.add(ground);
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), std('#4c5d3c', {}, { contact: 0, scale: 0.01 })); beyond.rotation.x = -Math.PI / 2; beyond.position.set(W.w / 2, -3, W.h / 2); beyond.receiveShadow = true; scene.add(beyond);

  // ---- Núi ----
  // cột đá vôi: thân dốc đứng, đỉnh tròn, có khe dọc
  const peaks = [], peak = (x, z, w, h) => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 34, 20, true), p = g.attributes.position, q = r() * 9, c = new Float32Array(p.count * 3), lo = new THREE.Color('#4a6440'), hi = new THREE.Color('#a3a79c'), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), fold = 1 + 0.17 * Math.sin(a * 3 + q + y * 1.5) + 0.1 * Math.sin(a * 7 + q * 3 - y * 3) + 0.05 * Math.sin(a * 13 + q * 5 + y * 9), R = w * 0.82 * (1 - y ** 2.2) ** 0.75 * (1.12 - 0.4 * y) * fold;
      p.setXYZ(i, Math.cos(a) * R, y * h * (1 + 0.05 * Math.sin(a * 5 + q)), Math.sin(a) * R); k.copy(lo).lerp(hi, THREE.MathUtils.smoothstep(y + 0.12 * Math.sin(a * 7 + q * 3), 0.1, 0.6)).toArray(c, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.translate(x, -12, z); g.computeVertexNormals(); peaks.push(g);
  };
  for (let x = -500; x < W.w + 600; x += 190) { peak(x + r() * 80, 20 - r() * 40 - (Math.abs(x - 560) < 420 ? 190 : 0), 110 + r() * 40, 90 + r() * 110); peak(x + r() * 120, -330 - r() * 140, 120 + r() * 70, (300 + r() * 330) * (Math.abs(x + 60 - HIGH.x) < 330 ? 0.34 : 1)); peak(x, -800 - r() * 200, 150 + r() * 110, 420 + r() * 560); }
  for (let z = 150; z < W.h + 500; z += 230) for (const s of [-1, 1]) { const X = s < 0 ? -170 : W.w + 170; peak(X + s * r() * 70, z, 150 + r() * 30, 190 + r() * 160); peak(X + s * 330, z + 90, 150 + r() * 80, 320 + r() * 320); }
  const range = new THREE.Mesh(mergeGeometries(peaks), std('#ffffff', { vertexColors: true, roughness: 1 }, { grain: 0.55, scale: 0.012, bump: 0.45, moss: 0.95, mossColor: '#4d6b35', contact: 0.2 })); range.receiveShadow = true; scene.add(range);
  const stoneRock = std('#8d9088', {}, { grain: 0.5, scale: 0.04, bump: 0.8, moss: 0.7 });
  // viền đá thấp phía nam, không che tầm nhìn
  for (let x = 40; x < W.w; x += 105) add(scene, rockGeo(24 + r() * 26, r() * 9), stoneRock, x + r() * 50, 4, W.h + 6 + r() * 50, 0, r() * TAU);

  // ---- Cỏ ----
  const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-1.6, 0, 0, 1.6, 0, 0, 0.8, 13, 2, -4, 0, 1, -1.5, 0, 2, -5, 9, 1, 2, 0, -2, 4.5, 0, -1, 6, 10, -3], 3)); blade.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: 9 }, () => [0, 1, 0]).flat(), 3));
  const grassMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 });
  // gốc cỏ tối, ngọn sáng; pháp tuyến luôn hướng lên để cỏ hòa vào mặt đất
  const upright = (f) => f.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  grassMat.onBeforeCompile = (s) => {
    s.uniforms.uT = wind; s.uniforms.uAltar = clear; s.vertexShader = 'uniform float uT, uAltar; varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vec3 gp = instanceMatrix[3].xyz; vH = position.y / 13.; transformed.x += (sin(uT * 1.8 + gp.x * .02 + gp.z * .03) + .4 * sin(uT * 4.1 + gp.x * .11)) * position.y * .2; if (distance(gp.xz, vec2(${W.altar.x}., ${W.altar.y}.)) < ${W.altar.r + 8}.) transformed *= 1. - uAltar;`);
    s.fragmentShader = 'varying float vH;\n' + upright(s.fragmentShader).replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= .5 + vH * .85;');
  };
  const N = 13000, grass = new THREE.InstancedMesh(blade, grassMat, N), o = new THREE.Object3D(), c = new THREE.Color(), tones = ['#75814a', '#5a7746', '#968c55', '#4a6844', '#66804c'];
  for (let i = 0; i < N; i++) { let x, z; do { x = W.wallX + 40 + r() * (W.w - W.wallX - 60); z = 90 + r() * (W.h - 110); } while (Math.hypot(x - W.lair.x, z - W.lair.y) < W.lair.r); o.position.set(x, 0, z); o.rotation.y = r() * TAU; o.scale.setScalar(0.7 + r() * 0.8); o.updateMatrix(); grass.setMatrixAt(i, o.matrix); grass.setColorAt(i, c.set(tones[(r() * 5) | 0])); }
  grass.receiveShadow = true; scene.add(grass);

  // ---- Chính điện ----
  const tileTex = canvasMap(tileCanvas()); tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  const FINE = { grain: 0.22, scale: 0.05, bump: 0.5, contact: 0.3 }, wood = std('#7a4432', {}, FINE), pillar = std('#b03a2c', { roughness: 0.5 }, FINE), stone = std('#a39d91', {}, { grain: 0.34, bump: 1, moss: 0.25 }), tile = std('#ffffff', { map: tileTex, bumpMap: tileTex, bumpScale: 3, roughness: 0.55, side: THREE.DoubleSide }, { grain: 0.3, scale: 0.02, bump: 0, contact: 0 });
  const ridge = std('#2c4a50', { roughness: 0.6 }, FINE), gold = std('#e0b050', { metalness: 0.7, roughness: 0.35 }, { grain: 0.1, bump: 0, contact: 0 }), win = lamp('#ffb84d', 1.05);
  const roof = (parent, w, d, h, x, y, z, t = 4.5) => { add(parent, roofGeo(w, d, h), tile, x, y, z); add(parent, ridgeGeo(w, d, h, t), ridge, x, y, z); };
  const hall = new THREE.Group(); hall.position.set(560, 0, 135); scene.add(hall);
  add(hall, box(480, 16, 220), stone, 0, 8); add(hall, box(440, 14, 190), stone, 0, 23); for (let i = 0; i < 4; i++) add(hall, box(110, 7 * (4 - i), 14), stone, 0, 3.5 * (4 - i), 117 + i * 14);
  add(hall, box(360, 96, 130), wood, 0, 78, -10); for (const x of [-110, -60, 60, 110]) { add(hall, box(34, 58, 4), win, x, 76, 56).castShadow = false; for (const k of [-9, 0, 9]) add(hall, box(2, 58, 5), wood, x + k, 76, 57); add(hall, box(34, 2, 5), wood, x, 76, 57); }
  add(hall, box(54, 78, 4), std('#2a1a20'), 0, 69, 56); for (const x of [-185, -140, -85, -32, 32, 85, 140, 185]) add(hall, new THREE.CylinderGeometry(6.5, 7.5, 100, 12), pillar, x, 80, 78);
  add(hall, box(400, 9, 6), gold, 0, 126, 80); roof(hall, 500, 260, 84, 0, 124, 0, 5); add(hall, box(210, 40, 80), wood, 0, 196, 0); roof(hall, 300, 160, 66, 0, 212, 0); add(hall, box(120, 7, 8), gold, 0, 276, 0);
  for (const s of [-1, 1]) add(hall, new THREE.ConeGeometry(6, 22, 6), gold, s * 58, 284, 0, 0, 0, -s * 0.4);

  // đấu củng dưới mái và đèn lồng trước hiên
  { const n = 19, geo = mergeGeometries([box(7, 5, 12), box(14, 4, 7).translate(0, 5, 0), box(5, 4, 18).translate(0, 9, 3)]), m = new THREE.InstancedMesh(geo, std('#2f6a66', {}, FINE), n), k = new THREE.Object3D(); for (let i = 0; i < n; i++) { k.position.set((i - 9) * 21, 131, 84); k.updateMatrix(); m.setMatrixAt(i, k.matrix); } m.castShadow = true; hall.add(m); }
  for (const x of [-162, -112, -58, 58, 112, 162]) { add(hall, new THREE.SphereGeometry(8, 16, 12).scale(1, 1.2, 1), lamp('#ff4a26', 1.5), x, 108, 90).castShadow = false; add(hall, new THREE.CylinderGeometry(4, 4, 23, 10), gold, x, 108, 90); }

  // ---- Tường và cổng ----
  const wallM = std('#d3cab8', {}, { grain: 0.26, scale: 0.02, bump: 0.2, moss: 0.1, contact: 0.5 }), cap = std('#35545a', { roughness: 0.6 }, FINE);
  for (const [a, b] of [[60, W.gateY0], [W.gateY1, W.h]]) { const len = b - a; add(scene, box(34, 74, len), wallM, W.wallX, 37, (a + b) / 2); add(scene, new THREE.CylinderGeometry(4, 34, 22, 4, 1).rotateY(Math.PI / 4).scale(1, 1, len / 44), cap, W.wallX, 84, (a + b) / 2); for (let z = a + 40; z < b; z += 90) add(scene, box(40, 74, 12), cap, W.wallX, 37, z); }
  for (const z of [W.gateY0, W.gateY1]) { add(scene, box(44, 14, 44), stone, W.wallX, 7, z); add(scene, new THREE.CylinderGeometry(12, 13, 150, 14), pillar, W.wallX, 82, z); for (const s of [-1, 1]) { add(scene, new THREE.SphereGeometry(9, 12, 10).scale(1, 1.25, 1), lamp('#ff9a3c', 1.7), W.wallX + s * 24, 108, z).castShadow = false; add(scene, box(24, 3, 3), wood, W.wallX + s * 14, 122, z); } const l = new THREE.PointLight('#ff9a4a', 11000, 360, 1.9); l.position.set(W.wallX + 30, 105, z); scene.add(l); }
  const gz = (W.gateY0 + W.gateY1) / 2, gw = W.gateY1 - W.gateY0;
  const tops = [std('#b03a2c', { roughness: 0.5 }, FINE), surface(tile.clone(), { grain: 0.3, scale: 0.02, bump: 0, contact: 0 }), std('#2c4a50', { roughness: 0.6 }, FINE)], sign = std('#1f2c3c', {}, FINE);
  add(scene, box(18, 14, gw + 60), tops[0], W.wallX, 142, gz); add(scene, box(14, 10, gw + 20), tops[0], W.wallX, 118, gz); add(scene, box(8, 26, 70), sign, W.wallX, 130, gz); add(scene, roofGeo(110, gw + 130, 44), tops[1], W.wallX, 148, gz); add(scene, ridgeGeo(110, gw + 130, 44, 4), tops[2], W.wallX, 148, gz);
  faders.push({ gate: true, mats: [...tops, sign], k: 1 });
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(gw - 20, 112), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0.3 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t,a; varying vec2 u; void main(){ float k = .55+.25*sin(u.x*24.+t*1.7+sin(u.y*9.-t*2.)*1.5)+.2*sin(u.y*30.-t*4.); gl_FragColor = vec4(1.,.72,.3, a*k*(1.-u.y*.6)); }' })); veil.position.set(W.wallX, 56, gz); veil.rotation.y = Math.PI / 2; scene.add(veil);
  // đèn đá dọc sân
  for (const [x, z] of [[380, 470], [740, 470], [820, 690], [820, 910], [330, 1060], [790, 1060]]) { add(scene, box(20, 8, 20), stone, x, 4, z); add(scene, box(9, 30, 9), stone, x, 22, z); add(scene, box(15, 14, 15), lamp('#ffc56b', 1.4), x, 44, z).castShadow = false; add(scene, roofGeo(38, 38, 15), cap, x, 51, z); add(scene, new THREE.SphereGeometry(2.6, 10, 8), cap, x, 67, z); }

  // ---- Cây, đá ----
  const petalTex = canvasMap(leafCanvas('hoa')), pineTex = canvasMap(leafCanvas('thong'));
  const leafMat = (pink) => {
    const m = new THREE.MeshStandardMaterial({ map: pink ? petalTex : pineTex, vertexColors: true, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = wind; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += vec3(sin(uT * 1.3 + position.y * .06 + position.z * .05), .4 * sin(uT * 2.1 + position.x * .08), cos(uT * 1.1 + position.x * .05)) * 1.7;');
      s.fragmentShader = upright(s.fragmentShader).replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * .16;\n#include <opaque_fragment>'); // ánh sáng xuyên lá
    };
    return m;
  };
  // Cây trang trí nằm ngoài vùng đi lại nên không cần va chạm.
  const DECOR = [[205, 62, 1.25], [915, 60, 1.3], [1015, 95, 1.1], [95, 100, 1.15], [12, 300, 1.2], [6, 560, 1.05], [14, 850, 1.3], [8, 1130, 1.1], [10, 1400, 1.2]].map(([x, y, k]) => ({ x, y, k, kind: 'pine', pink: true }));
  let pines = 0;
  for (const b of [...PT.OBSTACLES, ...DECOR]) {
    const g = new THREE.Group(); g.position.set(b.x, 0, b.y); g.rotation.y = r() * TAU; scene.add(g);
    if (b.kind === 'rock') { const m = stoneRock; add(g, rockGeo(b.r, b.x), m, 0, b.r * 0.25); add(g, rockGeo(b.r * 0.5, b.y), m, b.r * 0.85, 4, b.r * 0.4); continue; }
    const dead = b.kind === 'dead', pink = b.pink || (!dead && pines++ % 2 === 0), bark = std(dead ? '#7d6a5c' : pink ? '#5a4038' : '#7a5340', {}, { grain: 0.6, scale: 0.09, bump: 1.6, contact: 0.35 }), limb = (pts, w) => add(g, taper(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), w, dead ? 0.12 : 0.45), bark), mats = [bark]; if (b.k) g.scale.setScalar(b.k);
    limb([[0, -4, 0], [-7, 45, 3], [4, 92, 0], [0, 128, -4]], dead ? 6 : 7.5);
    limb([[-4, 52, 2], [-26, 74, 10], [-42, 104, 12]], 3.4); limb([[2, 72, 0], [24, 88, -10], [42, 118, -12]], 3.2); limb([[2, 84, 0], [6, 102, 20], [2, 124, 36]], 2.6);
    if (dead) { limb([[-26, 74, 10], [-44, 80, 0], [-56, 98, -8]], 1.8); limb([[24, 88, -10], [40, 90, 4], [54, 104, 10]], 1.8); limb([[0, 110, 0], [-14, 132, -10], [-12, 150, -16]], 2); }
    else {
      const leaf = leafMat(pink), blobs = [[-40, 108, 12, 34], [42, 122, -12, 36], [2, 130, 36, 31], [0, 146, -4, 44], [-14, 126, -28, 34]]; mats.push(leaf);
      add(g, leafGeo(pink ? blobs.map(([x, y, z, k]) => [x, y, z, k * 1.18]) : blobs, r, pink ? 21 : 25, pink ? 120 : 95), leaf);
    }
    faders.push({ x: b.x, z: b.y, mats, k: 1 });
  }

  // ---- Bia, mạch đá ----
  const props = {}, slab = std('#8f968f', {}, { grain: 0.45, scale: 0.05, bump: 1.4, moss: 0.7 });
  { const g = (props.stele = new THREE.Group()); g.position.set(W.stele.x, 0, W.stele.y); scene.add(g); add(g, box(76, 14, 44), std('#77786f', {}, { grain: 0.4, moss: 0.5 }), 0, 7);
    const s = new THREE.Shape([[-25, 0], [-27, 78], [-9, 92], [2, 70], [14, 78], [26, 52], [24, 0]].map(([x, y]) => new THREE.Vector2(x, y))); add(g, new THREE.ExtrudeGeometry(s, { depth: 14, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 1 }), slab, 0, 14, -7); add(g, rockGeo(12, 3), slab, 50, 4, 14); add(g, rockGeo(7, 6), slab, 40, 3, 26); }
  { const g = (props.retry = new THREE.Group()); g.position.set(W.retry.x, 0, W.retry.y); scene.add(g); add(g, box(66, 13, 42), std('#3b4a66'), 0, 6.5);
    const s = new THREE.Shape(); s.moveTo(-22, 0); s.lineTo(-23, 74); s.quadraticCurveTo(0, 100, 23, 74); s.lineTo(22, 0); add(g, new THREE.ExtrudeGeometry(s, { depth: 12, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 1 }), std('#526a92'), 0, 13, -6);
    const t = new THREE.CanvasTexture(glyphCanvas('再煉', '#ffffff')); t.colorSpace = THREE.SRGBColorSpace; props.glyph = add(g, new THREE.PlaneGeometry(34, 68), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: '#8397b8' }), 0, 53, 8.2); props.glyph.castShadow = false; }
  for (const at of [W.vein, W.seams[0], W.seams[1]]) { const g = new THREE.Group(); g.position.set(at.x, 0, at.y); scene.add(g); const pit = new THREE.Mesh(new THREE.CircleGeometry(46, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#070b10' })); pit.position.y = 1.2; g.add(pit); for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; if (Math.sin(a) > 0.75) continue; add(g, rockGeo(11 + (i % 4) * 5, i * 2), slab, Math.cos(a) * 52, 3, Math.sin(a) * 46); } }

  // vòng độ kiếp, chỉ hiện khi Đài Phong Thần đã hạ xuống
  const altar = new THREE.Mesh(new THREE.CircleGeometry(W.altar.r + 12, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: canvasMap(altarCanvas()), transparent: true, depthWrite: false, opacity: 0 })); altar.position.set(W.altar.x, 1.1, W.altar.y); altar.renderOrder = 1; scene.add(altar);

  const ray = new THREE.Vector3();
  return {
    props,
    update(t, dt, open, camera, px, pz, down = 0, storm = 0) {
      for (const f of anim) f(t);
      heaven.update(t, down); altar.visible = down > 0.02; clear.value = down; altar.material.opacity = down * 0.92; sky.storm(storm); sky.update(t, camera, px, pz > W.h ? 700 : pz);
      veil.material.uniforms.t.value = t; veil.material.uniforms.a.value = open ? 0.12 : 0.62;
      // cây đứng giữa camera và người chơi thì mờ đi
      const reach = Math.hypot(camera.position.x - px, camera.position.z - pz) / Math.max(1, camera.position.y);
      ray.set(camera.position.x - px, 0, camera.position.z - pz).normalize();
      for (const f of faders) { const dx = f.x - px, dz = f.z - pz, along = dx * ray.x + dz * ray.z, off = Math.abs(dx * ray.z - dz * ray.x), hit = f.gate ? Math.abs(px - W.wallX) < 190 && pz > W.gateY0 - 120 && pz < W.gateY1 + 90 : along > -5 && along < 45 + 130 * reach && off < 62, to = hit ? 0.25 : 1; if (Math.abs(to - f.k) < 0.004) continue; f.k += (to - f.k) * Math.min(1, dt * 8); const tr = f.k < 0.98; for (const m of f.mats) { if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = tr ? f.k : 1; } }
    },
  };
}
