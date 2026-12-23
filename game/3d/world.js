// Cảnh tĩnh: mặt đất, núi, chính điện, tường và cổng sơn môn, cây đá, bia. Tọa độ (x, y) của luật chơi = (x, z) trong 3D.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildGround, glyphCanvas, seeded } from './textures.js';

const PT = globalThis.PT, W = PT.WORLD, TAU = Math.PI * 2;
const std = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.9, flatShading: true }, o));
const lamp = (c, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
function add(p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// Mái cong: đầu mái hất lên ở bốn góc.
function roofGeo(w, d, h, over = 0.16) {
  const g = new THREE.PlaneGeometry(2, 2, 24, 24).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.max(Math.abs(x) ** 1.1 * 0.82, Math.abs(z)), s = 1 - e; p.setXYZ(i, x * w / 2, h * s ** 1.45 + h * over * 2 * (Math.abs(x) * Math.abs(z)) ** 3, z * d / 2); }
  g.computeVertexNormals(); return g;
}
function rockGeo(r, seed) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.86 + 0.24 * Math.sin(x * 5 + seed) * Math.sin(y * 4 + seed * 2) * Math.sin(z * 6 + seed) + 0.1 * Math.sin(x * 3 - z * 4 + seed); p.setXYZ(i, x * k * r * 1.1, Math.max(-0.2, y * k) * r * 1.15, z * k * r); }
  g.computeVertexNormals(); return g;
}

export function buildWorld(scene, maxAniso) {
  const r = seeded(97), anim = [], faders = [];
  // ---- Mặt đất ----
  const tex = new THREE.CanvasTexture(buildGround()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(W.w, W.h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, color: '#ffffff' })); ground.rotation.x = -Math.PI / 2; ground.position.set(W.w / 2, 0, W.h / 2); ground.receiveShadow = true; scene.add(ground);
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), std('#1b2826')); beyond.rotation.x = -Math.PI / 2; beyond.position.set(W.w / 2, -3, W.h / 2); beyond.receiveShadow = true; scene.add(beyond);

  // ---- Núi ----
  const peaks = [], peak = (x, z, w, h) => { const g = new THREE.ConeGeometry(w, h, 9, 5).toNonIndexed(), p = g.attributes.position, s = r() * 9; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.22 * Math.sin(p.getX(i) * 0.02 + s) * Math.cos(p.getZ(i) * 0.023 + s * 2); if (y < h / 2 - 1) p.setXYZ(i, p.getX(i) * k, y + Math.sin(p.getX(i) * 0.03 + s) * h * 0.05, p.getZ(i) * k); }
    const c = new Float32Array(p.count * 3), a = new THREE.Color('#25333a'), b = new THREE.Color('#5c6f86'), q = new THREE.Color(); for (let i = 0; i < p.count; i++) q.copy(a).lerp(b, THREE.MathUtils.clamp(p.getY(i) / h + 0.45, 0, 1) ** 1.6).toArray(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.rotateY(r() * TAU); g.translate(x, h / 2 - 12, z); g.computeVertexNormals(); peaks.push(g); };
  for (let x = -500; x < W.w + 600; x += 190) { peak(x + r() * 80, 20 - r() * 40 - (Math.abs(x - 560) < 420 ? 190 : 0), 120 + r() * 40, 150 + r() * 130); peak(x + r() * 120, -330 - r() * 140, 230 + r() * 90, 360 + r() * 330); peak(x, -800 - r() * 200, 330 + r() * 120, 640 + r() * 480); }
  for (let z = 150; z < W.h + 500; z += 230) for (const s of [-1, 1]) { const X = s < 0 ? -170 : W.w + 170; peak(X + s * r() * 70, z, 150 + r() * 30, 190 + r() * 160); peak(X + s * 330, z + 90, 260 + r() * 80, 380 + r() * 300); }
  const range = new THREE.Mesh(mergeGeometries(peaks), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); range.receiveShadow = true; scene.add(range);
  // viền đá thấp phía nam, không che tầm nhìn
  for (let x = 40; x < W.w; x += 105) add(scene, rockGeo(24 + r() * 26, r() * 9), std('#3a464c'), x + r() * 50, 4, W.h + 6 + r() * 50, 0, r() * TAU);

  // ---- Cỏ ----
  const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-1.6, 0, 0, 1.6, 0, 0, 0.8, 13, 2, -4, 0, 1, -1.5, 0, 2, -5, 9, 1, 2, 0, -2, 4.5, 0, -1, 6, 10, -3], 3)); blade.computeVertexNormals();
  const grassMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 }), wind = { value: 0 };
  grassMat.onBeforeCompile = (s) => { s.uniforms.uT = wind; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 gp = instanceMatrix[3].xyz; transformed.x += sin(uT * 1.8 + gp.x * .02 + gp.z * .03) * position.y * .22;'); };
  const N = 3400, grass = new THREE.InstancedMesh(blade, grassMat, N), o = new THREE.Object3D(), c = new THREE.Color(), tones = ['#7c7a4c', '#4c6a50', '#96834e', '#3b5a49'];
  for (let i = 0; i < N; i++) { let x, z; do { x = W.wallX + 40 + r() * (W.w - W.wallX - 60); z = 90 + r() * (W.h - 110); } while (Math.hypot(x - W.lair.x, z - W.lair.y) < W.lair.r); o.position.set(x, 0, z); o.rotation.y = r() * TAU; o.scale.setScalar(0.7 + r() * 0.8); o.updateMatrix(); grass.setMatrixAt(i, o.matrix); grass.setColorAt(i, c.set(tones[(r() * 4) | 0])); }
  grass.receiveShadow = true; scene.add(grass); anim.push((t) => (wind.value = t));

  // ---- Chính điện ----
  const wood = std('#5a3634'), pillar = std('#a8423a'), stone = std('#6d7893'), tile = std('#34546e', { flatShading: false, roughness: 0.6, side: THREE.DoubleSide }), gold = std('#d8ae55', { metalness: 0.6, roughness: 0.4 }), win = lamp('#ffb84d', 1.25);
  const hall = new THREE.Group(); hall.position.set(560, 0, 135); scene.add(hall);
  add(hall, box(480, 16, 220), stone, 0, 8); add(hall, box(440, 14, 190), stone, 0, 23); for (let i = 0; i < 4; i++) add(hall, box(110, 7 * (4 - i), 14), stone, 0, 3.5 * (4 - i), 117 + i * 14);
  add(hall, box(360, 96, 130), wood, 0, 78, -10); for (const x of [-110, -60, 60, 110]) { add(hall, box(34, 58, 4), win, x, 76, 56).castShadow = false; for (const k of [-9, 0, 9]) add(hall, box(2, 58, 5), wood, x + k, 76, 57); add(hall, box(34, 2, 5), wood, x, 76, 57); }
  add(hall, box(54, 78, 4), std('#2a1a20'), 0, 69, 56); for (const x of [-185, -140, -85, -32, 32, 85, 140, 185]) add(hall, new THREE.CylinderGeometry(6.5, 7.5, 100, 12), pillar, x, 80, 78);
  add(hall, box(400, 9, 6), gold, 0, 126, 80); add(hall, roofGeo(500, 260, 84), tile, 0, 124, 0); add(hall, box(210, 40, 80), wood, 0, 196, 0); add(hall, roofGeo(300, 160, 66), tile, 0, 212, 0); add(hall, box(120, 7, 8), gold, 0, 276, 0);
  for (const s of [-1, 1]) add(hall, new THREE.ConeGeometry(6, 22, 6), gold, s * 58, 284, 0, 0, 0, -s * 0.4);

  // ---- Tường và cổng ----
  const wallM = std('#66718e'), cap = std('#3a5170');
  for (const [a, b] of [[60, W.gateY0], [W.gateY1, W.h]]) { const len = b - a; add(scene, box(34, 74, len), wallM, W.wallX, 37, (a + b) / 2); add(scene, new THREE.CylinderGeometry(4, 34, 22, 4, 1).rotateY(Math.PI / 4).scale(1, 1, len / 44), cap, W.wallX, 84, (a + b) / 2); for (let z = a + 40; z < b; z += 90) add(scene, box(40, 74, 12), cap, W.wallX, 37, z); }
  for (const z of [W.gateY0, W.gateY1]) { add(scene, box(44, 14, 44), stone, W.wallX, 7, z); add(scene, new THREE.CylinderGeometry(12, 13, 150, 14), pillar, W.wallX, 82, z); for (const s of [-1, 1]) { add(scene, new THREE.SphereGeometry(9, 12, 10).scale(1, 1.25, 1), lamp('#ff9a3c', 1.7), W.wallX + s * 24, 108, z).castShadow = false; add(scene, box(24, 3, 3), wood, W.wallX + s * 14, 122, z); } const l = new THREE.PointLight('#ff9a4a', 26000, 360, 1.9); l.position.set(W.wallX + 30, 105, z); scene.add(l); }
  const gz = (W.gateY0 + W.gateY1) / 2, gw = W.gateY1 - W.gateY0;
  const tops = [pillar, tile].map((m) => m.clone()), sign = std('#23304a');
  add(scene, box(18, 14, gw + 60), tops[0], W.wallX, 142, gz); add(scene, box(14, 10, gw + 20), tops[0], W.wallX, 118, gz); add(scene, box(8, 26, 70), sign, W.wallX, 130, gz); add(scene, roofGeo(110, gw + 130, 44), tops[1], W.wallX, 148, gz);
  faders.push({ gate: true, mats: [tops[0], tops[1], sign], k: 1 });
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(gw - 20, 112), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0.3 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t,a; varying vec2 u; void main(){ float k = .55+.25*sin(u.x*24.+t*1.7+sin(u.y*9.-t*2.)*1.5)+.2*sin(u.y*30.-t*4.); gl_FragColor = vec4(1.,.72,.3, a*k*(1.-u.y*.6)); }' })); veil.position.set(W.wallX, 56, gz); veil.rotation.y = Math.PI / 2; scene.add(veil);
  // đèn đá dọc sân
  for (const [x, z] of [[380, 470], [740, 470], [820, 690], [820, 910], [330, 1060], [790, 1060]]) { add(scene, box(20, 8, 20), stone, x, 4, z); add(scene, box(9, 30, 9), stone, x, 22, z); add(scene, box(15, 14, 15), lamp('#ffc56b', 1.4), x, 44, z).castShadow = false; add(scene, new THREE.ConeGeometry(17, 13, 4).rotateY(Math.PI / 4), cap, x, 57, z); }

  // ---- Cây, đá ----
  for (const b of PT.OBSTACLES) {
    const g = new THREE.Group(); g.position.set(b.x, 0, b.y); g.rotation.y = r() * TAU; scene.add(g);
    if (b.kind === 'rock') { const m = std('#66727c'); add(g, rockGeo(b.r, b.x), m, 0, b.r * 0.25); add(g, rockGeo(b.r * 0.5, b.y), m, b.r * 0.85, 4, b.r * 0.4); continue; }
    const dead = b.kind === 'dead', bark = std(dead ? '#6a5850' : '#7a5340'), limb = (pts, w) => add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 8, w, 6), bark), mats = [bark];
    limb([[0, -4, 0], [-7, 45, 3], [4, 92, 0], [0, 128, -4]], dead ? 6 : 7.5);
    limb([[-4, 52, 2], [-26, 74, 10], [-42, 104, 12]], 3.4); limb([[2, 72, 0], [24, 88, -10], [42, 118, -12]], 3.2); limb([[2, 84, 0], [6, 102, 20], [2, 124, 36]], 2.6);
    if (dead) { limb([[-26, 74, 10], [-44, 80, 0], [-56, 98, -8]], 1.8); limb([[24, 88, -10], [40, 90, 4], [54, 104, 10]], 1.8); limb([[0, 110, 0], [-14, 132, -10], [-12, 150, -16]], 2); }
    else { const leaf = [std('#2f6650'), std('#417e62')]; mats.push(...leaf); for (const [x, y, z, s] of [[-40, 108, 12, 34], [42, 122, -12, 36], [2, 130, 36, 30], [0, 142, -4, 44], [-14, 122, -28, 32]]) { const m = add(g, new THREE.IcosahedronGeometry(1, 2), leaf[(r() * 2) | 0], x, y, z); m.scale.set(s, s * 0.42, s * 0.9); } }
    faders.push({ x: b.x, z: b.y, mats, k: 1 });
  }

  // ---- Bia, mạch đá ----
  const props = {}, slab = std('#75828e');
  { const g = (props.stele = new THREE.Group()); g.position.set(W.stele.x, 0, W.stele.y); scene.add(g); add(g, box(76, 14, 44), std('#48525d'), 0, 7);
    const s = new THREE.Shape([[-25, 0], [-27, 78], [-9, 92], [2, 70], [14, 78], [26, 52], [24, 0]].map(([x, y]) => new THREE.Vector2(x, y))); add(g, new THREE.ExtrudeGeometry(s, { depth: 14, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 1 }), slab, 0, 14, -7); add(g, rockGeo(12, 3), slab, 50, 4, 14); add(g, rockGeo(7, 6), slab, 40, 3, 26); }
  { const g = (props.retry = new THREE.Group()); g.position.set(W.retry.x, 0, W.retry.y); scene.add(g); add(g, box(66, 13, 42), std('#3b4a66'), 0, 6.5);
    const s = new THREE.Shape(); s.moveTo(-22, 0); s.lineTo(-23, 74); s.quadraticCurveTo(0, 100, 23, 74); s.lineTo(22, 0); add(g, new THREE.ExtrudeGeometry(s, { depth: 12, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 1 }), std('#526a92'), 0, 13, -6);
    const t = new THREE.CanvasTexture(glyphCanvas('再煉', '#ffffff')); t.colorSpace = THREE.SRGBColorSpace; props.glyph = add(g, new THREE.PlaneGeometry(34, 68), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: '#8397b8' }), 0, 53, 8.2); props.glyph.castShadow = false; }
  { const g = new THREE.Group(); g.position.set(W.vein.x, 0, W.vein.y); scene.add(g); const pit = new THREE.Mesh(new THREE.CircleGeometry(46, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#070b10' })); pit.position.y = 1.2; g.add(pit); for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; if (Math.sin(a) > 0.75) continue; add(g, rockGeo(11 + (i % 4) * 5, i * 2), slab, Math.cos(a) * 52, 3, Math.sin(a) * 46); } }

  const ray = new THREE.Vector3();
  return {
    props,
    update(t, dt, open, camera, px, pz) {
      for (const f of anim) f(t);
      veil.material.uniforms.t.value = t; veil.material.uniforms.a.value = open ? 0.12 : 0.62;
      // cây đứng giữa camera và người chơi thì mờ đi
      const reach = Math.hypot(camera.position.x - px, camera.position.z - pz) / Math.max(1, camera.position.y);
      ray.set(camera.position.x - px, 0, camera.position.z - pz).normalize();
      for (const f of faders) { const dx = f.x - px, dz = f.z - pz, along = dx * ray.x + dz * ray.z, off = Math.abs(dx * ray.z - dz * ray.x), hit = f.gate ? Math.abs(px - W.wallX) < 190 && pz > W.gateY0 - 120 && pz < W.gateY1 + 90 : along > -5 && along < 45 + 130 * reach && off < 62, to = hit ? 0.25 : 1; if (Math.abs(to - f.k) < 0.004) continue; f.k += (to - f.k) * Math.min(1, dt * 8); const tr = f.k < 0.98; for (const m of f.mats) { if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = tr ? f.k : 1; } }
    },
  };
}
