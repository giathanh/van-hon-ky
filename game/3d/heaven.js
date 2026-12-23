// Tiên cảnh trên cao: Đài Phong Thần lơ lửng, đảo bay có thác nước, đàn tiên hạc. Chỉ để ngắm, không va chạm.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from './style.js';
import { FOG } from './sky.js';
import { boardCanvas, seeded } from './textures.js';

const TAU = Math.PI * 2;
// Tâm mặt đài. Vị trí thay đổi: khi viên mãn, đài rời tầng mây hạ xuống phía bắc vòng độ kiếp.
export const HIGH = new THREE.Vector3(1350, 400, -260), LOW = new THREE.Vector3(1960, 335, 480), DAI = HIGH.clone();
export const DAI_TOP = new THREE.Vector3(DAI.x, DAI.y + 118, DAI.z + 6); // tâm Bảng Phong Thần, nơi linh khí tụ về
const std = (color, o, look) => surface(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.9 }, o)), Object.assign({ contact: 0 }, look));
const add = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };

// Đảo đá: mặt trên phẳng, đáy thon nhọn và lởm chởm.
function islandGeo(R, H, seed) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 40, 14), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 0.5, q = Math.hypot(p.getX(i), p.getZ(i)), a = Math.atan2(p.getZ(i), p.getX(i));
    const fold = 1 + 0.13 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 7 + seed * 3 + y * 4) + 0.05 * Math.sin(a * 13 + y * 11), k = q * R * y ** 0.62 * fold;
    p.setXYZ(i, Math.cos(a) * k, (y - 1) * H * (1 + 0.12 * Math.sin(a * 5 + seed)), Math.sin(a) * k);
  }
  g.computeVertexNormals(); return g;
}

export function buildHeaven(scene, calm) {
  const r = seeded(577), t = { value: 0 }, fogC = { value: new THREE.Color(FOG) };
  const rock = std('#8b9088', {}, { grain: 0.5, scale: 0.02, bump: 0.6, moss: 0.95, mossColor: '#54763a' }), jade = std('#cfd6cc', { roughness: 0.6 }, { grain: 0.2, scale: 0.04, bump: 0.3 });
  const gold = std('#e6b552', { metalness: 0.65, roughness: 0.35, emissive: '#7a4c08', emissiveIntensity: 0.5 }, { grain: 0 }), leaf = std('#3f6b3c', {}, { grain: 0.5, scale: 0.06 });
  const bob = [], falls = [];

  // ---- Đài Phong Thần ----
  const dai = new THREE.Group(); dai.position.copy(DAI); scene.add(dai);
  add(dai, islandGeo(165, 210, 2), rock, 0, -2, 0);
  for (let i = 0; i < 3; i++) { add(dai, new THREE.CylinderGeometry(118 - i * 28, 124 - i * 28, 15, 8), jade, 0, 6 + i * 15, 0); add(dai, new THREE.CylinderGeometry(119.5 - i * 28, 119.5 - i * 28, 2.5, 8), gold, 0, 13 + i * 15, 0); }
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; add(dai, new THREE.CylinderGeometry(4.5, 5.5, 62, 10), jade, Math.cos(a) * 104, 42, Math.sin(a) * 104); add(dai, new THREE.OctahedronGeometry(6.5), gold, Math.cos(a) * 104, 80, Math.sin(a) * 104); }
  for (let i = 0; i < 9; i++) add(dai, new THREE.BoxGeometry(44, 5, 9), jade, 0, 44 - i * 5, 62 + i * 8);
  // Bảng Phong Thần: cuộn bảng vàng treo giữa hai trục
  const tex = new THREE.CanvasTexture(boardCanvas()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const board = new THREE.Group(); board.position.set(0, 118, 0); dai.add(board);
  add(board, new THREE.PlaneGeometry(62, 116), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, color: new THREE.Color(1, 0.96, 0.88) }));
  for (const y of [-60, 60]) { add(board, new THREE.CylinderGeometry(4.5, 4.5, 78, 12).rotateZ(Math.PI / 2), gold, 0, y, 0); for (const s of [-1, 1]) add(board, new THREE.SphereGeometry(6.5, 12, 10), gold, s * 41, y, 0); }
  const halo = [92, 106].map((q, i) => { const m = add(dai, new THREE.TorusGeometry(q, i ? 1.1 : 2, 6, 72), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc95a').multiplyScalar(1.5) }), 0, 118, -14); return m; });

  // ---- Đảo bay ----
  const fallMat = (seed) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t, s: { value: seed }, fogC },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t, s; uniform vec3 fogC; varying vec2 u; void main(){ float k = .55 + .25 * sin(u.x * 31. + s + sin(u.y * 9. + t * 5.)) + .2 * sin(u.y * 46. + t * 9. + u.x * 13.);
      gl_FragColor = vec4(mix(fogC, vec3(1.), .55 + k * .3), k * smoothstep(0., .45, u.y) * smoothstep(0., .22, u.x) * smoothstep(1., .78, u.x) * .85);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
  [[330, 470, -420, 74], [860, 560, -620, 96], [1960, 500, -470, 92], [2480, 400, -330, 66], [2900, 590, -640, 104], [-330, 430, 420, 78], [3420, 450, 620, 84]].forEach(([x, y, z, R], i) => {
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); bob.push([g, y, i * 1.7 + 1]); add(g, islandGeo(R, R * 1.35, i * 2.3 + 5), rock);
    for (let k = 0; k < 7; k++) { const a = r() * TAU, q = R * 0.72 * Math.sqrt(r()), s = R * (0.2 + r() * 0.14); for (let j = 0; j < 3; j++) add(g, new THREE.SphereGeometry(s * (0.9 - j * 0.22), 9, 6).scale(1, 0.42, 1), leaf, Math.cos(a) * q + j * s * 0.18, s * (0.55 + j * 0.5), Math.sin(a) * q); }
    const w = R * 0.36, h = R * 2.5, f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fallMat(i * 3)); f.position.set((i % 2 ? 1 : -1) * R * 0.3, -h / 2, R * 0.93); f.renderOrder = 1; g.add(f); falls.push(f);
  });

  // ---- Tiên hạc: bay vòng, vỗ cánh trong shader ----
  const tri = (pts, c, w) => { const g = new THREE.BufferGeometry(), n = pts.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('tone', new THREE.Float32BufferAttribute(Array(n).fill(c), 1)); g.setAttribute('wing', new THREE.Float32BufferAttribute(pts.map((v, i) => (i % 3 ? null : w * Math.abs(v))).filter((v) => v !== null), 1)); return g; };
  const parts = [tri([-1.6, 0, 6, 1.6, 0, 6, 0, 0, -8, -0.6, 0.6, 20, 0.6, 0.6, 20, 0, 0, 4], 1, 0), tri([-0.5, 0.4, -7, 0.5, 0.4, -7, 0, 0.4, -19], 0.1, 0)];
  for (const s of [-1, 1]) parts.push(tri([0, 0, 5, 0, 0, -4, s * 13, 0, 3, 0, 0, -4, s * 13, 0, -5, s * 13, 0, 3], 1, 1), tri([s * 13, 0, 3, s * 13, 0, -5, s * 24, 0, -4], 0.12, 1));
  const src = mergeGeometries(parts), cg = new THREE.InstancedBufferGeometry(); for (const k in src.attributes) cg.setAttribute(k, src.attributes[k]);
  const orbit = [], phase = [];
  [[1350, 520, -240, 250, 0.09], [620, 330, -40, 330, -0.07], [2350, 360, -60, 360, 0.06]].forEach(([x, y, z, R, sp], f) => { for (let i = 0; i < 6; i++) { orbit.push(x, y + (i % 3) * 13, z, R + Math.ceil(i / 2) * 24 * (i % 2 ? 1 : -1)); phase.push(f * 2 - Math.sign(sp) * Math.ceil(i / 2) * 0.13, sp); } });
  cg.setAttribute('iO', new THREE.InstancedBufferAttribute(new Float32Array(orbit), 4)); cg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(phase), 2)); cg.instanceCount = phase.length / 2;
  const cranes = new THREE.Mesh(cg, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { t, fogC },
    vertexShader: `attribute float tone, wing; attribute vec4 iO; attribute vec2 iP; uniform float t; varying float k, d;
      void main(){ k = tone; float a = iP.x + t * iP.y, s = sign(iP.y); vec3 p = position; p.y += wing * sin(t * 4.2 + iP.x * 9. - wing * .06) * .55;
        vec3 f = vec3(-sin(a) * s, 0., cos(a) * s), q = vec3(f.z, 0., -f.x); vec3 w = iO.xyz + vec3(cos(a) * iO.w, sin(a * 2.) * 16., sin(a) * iO.w * .55) + q * p.x + f * p.z + vec3(0., p.y, 0.);
        vec4 m = viewMatrix * vec4(w, 1.); d = -m.z; gl_Position = projectionMatrix * m; }`,
    fragmentShader: 'uniform vec3 fogC; varying float k, d; void main(){ gl_FragColor = vec4(mix(vec3(k), fogC, smoothstep(950., 3300., d)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  })); cranes.frustumCulled = false; scene.add(cranes);

  return { update(time, down = 0) {
    const k = THREE.MathUtils.smootherstep(down, 0, 1); DAI.lerpVectors(HIGH, LOW, k); DAI_TOP.set(DAI.x, DAI.y + 118, DAI.z + 6); dai.position.set(DAI.x, DAI.y + (calm ? 0 : Math.sin(time * 0.45) * 7 * (1 - k * 0.6)), DAI.z);
    t.value = calm ? 0 : time; for (const [g, y, s] of bob) g.position.y = y + (calm ? 0 : Math.sin(time * 0.45 + s) * 7); if (!calm) { halo[0].rotation.z = time * 0.1; board.rotation.y = Math.sin(time * 0.3) * 0.22; } } };
}

// Tia sét: dải gấp khúc từ trời xuống đất, luôn quay mặt về camera. strike() rồi gọi update() mỗi khung hình.
export function createBolts(scene) {
  const MAX = 14, SEG = 15, pos = new Float32Array(MAX * SEG * 18), col = new Float32Array(MAX * SEG * 18), g = new THREE.BufferGeometry(), live = [], c = new THREE.Color();
  for (const [k, a] of [['position', pos], ['color', col]]) g.setAttribute(k, new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage));
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); mesh.frustumCulled = false; mesh.renderOrder = 6; scene.add(mesh);
  return {
    clear() { live.length = 0; },
    strike(x, z, color, w = 7, life = 0.32) {
      if (live.length >= MAX) live.shift(); const pts = []; let dx = (Math.random() - 0.5) * 160, dz = (Math.random() - 0.5) * 90;
      for (let i = 0; i <= SEG; i++) { const k = 1 - i / SEG; pts.push([x + dx * k + (i && i < SEG ? (Math.random() - 0.5) * 46 : 0), k * 760, z + dz * k + (i && i < SEG ? (Math.random() - 0.5) * 30 : 0)]); } live.push({ pts, color, w, life, t: 0 });
    },
    update(dt, camera) {
      let n = 0; const e = camera.matrixWorld.elements, rx = e[0], rz = e[2];
      for (const b of live) { b.t += dt; const k = Math.max(0, 1 - b.t / b.life); c.set(b.color).lerp(new THREE.Color('#fff'), 0.45).multiplyScalar(k * 2.4);
        for (let i = 0; i < SEG; i++) { const [p, q] = [b.pts[i], b.pts[i + 1]], w = b.w * (0.35 + 0.65 * i / SEG) * (0.4 + k); for (const [o, s] of [[p, -1], [p, 1], [q, 1], [p, -1], [q, 1], [q, -1]]) { pos.set([o[0] + rx * w * s * 0.5, o[1], o[2] + rz * w * s * 0.5], n * 3); col.set([c.r, c.g, c.b], n * 3); n++; } } }
      for (let i = live.length - 1; i >= 0; i--) if (live[i].t >= live[i].life) live.splice(i, 1);
      g.setDrawRange(0, n); mesh.visible = n > 0; g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
    },
  };
}
