// Tà Linh, linh thú và hình nhân gỗ: dựng bằng hình khối, mặt hướng +Z. Muốn thay bằng GLB: sửa các hàm make*.
import * as THREE from 'three';
import { rimLight } from './style.js';
import { scaleCanvas } from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const std = (color, o = {}) => rimLight(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75, flatShading: true }, o)), 0.7);
const lit = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
function add(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m;
}
export function disposeTree(root) { root.removeFromParent(); root.traverse((o) => { if (o.isMesh) { if (!o.geometry.userData.shared) o.geometry.dispose(); o.material.dispose(); } }); }
const shared = (g) => { g.userData.shared = true; return g; };
const BALL = shared(new THREE.IcosahedronGeometry(1, 3)), LOW = shared(new THREE.IcosahedronGeometry(1, 1)), CONE = shared(new THREE.ConeGeometry(1, 1, 7)), ROCK = shared(new THREE.DodecahedronGeometry(1));
CONE.translate(0, 0.5, 0);

// ---------- Tà Linh ----------
const WISP = shared(new THREE.IcosahedronGeometry(1, 12));
{ const p = WISP.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 + y * 0.55; p.setXYZ(i, p.getX(i) * k, y * 1.15, p.getZ(i) * k - y * y * 0.35); } } }
const TONE = { ta: ['#2a1840', '#a45cff'], phieu: ['#123a44', '#4fe0d0'], troc: ['#3a3020', '#e0a040'], dai: ['#3a1230', '#ff4d6a'] };
export function makeSpirit(e) {
  const root = new THREE.Group(), body = new THREE.Group(), r = e.r, [core, rim] = TONE[e.kind]; root.add(body);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { t: { value: 0 }, flash: { value: 0 }, alpha: { value: 1 }, core: { value: new THREE.Color(core) }, rim: { value: new THREE.Color(rim) } },
    vertexShader: 'uniform float t; varying vec3 vN, vP; varying float vY; void main(){ vec3 p = position; float w = sin(p.x*5.+t*4.)*sin(p.y*6.-t*5.)*sin(p.z*5.+t*3.); float low = smoothstep(.2,-1.1,p.y); p += normal*w*(.09+low*.16); p.x += sin(t*3.+p.y*4.)*.16*low; vY = position.y; vec4 m = modelViewMatrix*vec4(p,1.); vN = normalMatrix*normal; vP = m.xyz; gl_Position = projectionMatrix*m; }',
    fragmentShader: 'uniform vec3 core, rim; uniform float flash, alpha, t; varying vec3 vN, vP; varying float vY; void main(){ vec3 n = normalize(vN); float f = pow(max(0.,1.-abs(dot(n,normalize(-vP)))),1.8); float band = .5+.5*sin(vY*14.-t*5.); vec3 c = core*(.55+.5*max(0.,n.y)) + rim*(f*1.15+band*f*.3); c = mix(c, vec3(1.), flash); gl_FragColor = vec4(c, alpha*mix(1.,.35,smoothstep(-.5,-1.15,vY)));\n#include <colorspace_fragment>\n}',
  });
  const blob = new THREE.Mesh(WISP, mat); blob.castShadow = true; body.add(blob); blob.scale.setScalar(r);
  const dark = std(core, { emissive: rim, emissiveIntensity: 0.12 }), eyes = [];
  const eye = (x, y, z, s) => { const m = add(body, BALL, lit(rim, 2), x * r, y * r, z * r, 0, 0, x > 0 ? 0.45 : -0.45, s * r * 1.5, s * r * 0.75, s * r * 0.6); m.castShadow = false; eyes.push(m); };
  if (e.kind === 'phieu') {
    blob.scale.set(r * 0.85, r * 1.35, r * 0.85);
    add(body, BALL, std('#d7dfda', { flatShading: false }), 0, r * 0.35, r * 0.62, 0, 0, 0, r * 0.5, r * 0.66, r * 0.28);
    for (const s of [-1, 1]) { const m = add(body, BALL, lit('#071318'), s * r * 0.2, r * 0.42, r * 0.86, 0, 0, s * 0.3, r * 0.12, r * 0.2, r * 0.08); m.castShadow = false; }
    eye(-0.2, 0.42, 0.93, 0.06); eye(0.2, 0.42, 0.93, 0.06);
  } else if (e.kind === 'troc') {
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.75 + (i % 3) * 0.12; add(body, ROCK, dark, Math.cos(a) * r * q, r * (-0.45 + (i % 4) * 0.36), Math.sin(a) * r * q - r * 0.1, a, i, 0, r * (0.28 + (i % 3) * 0.08)); }
    eye(-0.35, 0.3, 0.95, 0.12); eye(0.35, 0.38, 0.92, 0.12); eye(0, -0.02, 1.02, 0.1);
  } else {
    const n = e.kind === 'dai' ? 3 : 1;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { add(body, CONE, dark, s * r * (0.45 + i * 0.2), r * (0.7 - i * 0.28), -r * i * 0.12, -0.25, 0, -s * (0.45 + i * 0.4), r * 0.17, r * (0.85 - i * 0.12), r * 0.17); }
    if (e.kind === 'dai') for (const s of [-1, 1]) { add(body, ROCK, dark, s * r * 1.15, -r * 0.1, r * 0.35, 0, s, 0, r * 0.3); for (let i = 0; i < 3; i++) add(body, CONE, dark, s * r * 1.15 + (i - 1) * r * 0.15, -r * 0.1, r * 0.55, 1.7, 0, 0, r * 0.07, r * 0.4, r * 0.07); }
    eye(-0.34, 0.24, 0.9, 0.13); eye(0.34, 0.24, 0.9, 0.13);
  }
  const base = new THREE.Color(rim).multiplyScalar(2), red = new THREE.Color('#ff3a28').multiplyScalar(2.2);
  return {
    root, dispose: () => disposeTree(root),
    update(e, t, yaw) {
      const sp = e.spawnT > 0 ? 1 - e.spawnT / 0.8 : 1, k = e.wind > 0 ? 1 - e.wind / e.def.wind : 0, tt = t + e.seed;
      mat.uniforms.t.value = tt; mat.uniforms.flash.value = e.flash > 0 ? 0.75 : 0; mat.uniforms.alpha.value = sp;
      root.position.set(e.x + (e.stun > 0 ? Math.sin(t * 50) * 1.2 : 0), 0, e.y); root.rotation.y = yaw; root.scale.setScalar(Math.max(0.01, sp));
      body.position.y = r * 1.3 + (e.kind === 'troc' ? 0 : 7) + Math.sin(tt * 3) * 3; body.scale.set(1 + k * 0.18, 1 + k * 0.1, 1 + k * 0.18); body.rotation.x = k * -0.25;
      for (const m of eyes) m.material.color.copy(e.wind > 0 ? red : base);
    },
  };
}

// ---------- Ảnh Vệ Phong Thần ----------
// Giáp vàng rỗng không mặt, áo choàng bóng tối, hai thanh kiếm bay quanh thân.
export function makeGuard() {
  const root = new THREE.Group(), body = new THREE.Group(), SM = { flatShading: false }; root.add(body);
  const gold = std('#d9a441', { ...SM, metalness: 0.75, roughness: 0.32, emissive: '#6b3d05', emissiveIntensity: 0.5 }), dark = std('#1b1830', { ...SM, roughness: 0.85, side: THREE.DoubleSide, emissive: '#2a1650', emissiveIntensity: 0.4 }), glow = lit('#ffd36b', 2), swords = [];
  const lathe = (pts, mat, y) => add(body, new THREE.LatheGeometry(pts.map(([x, h]) => new THREE.Vector2(x, h)), 28), mat, 0, y);
  lathe([[25, 0], [21, 10], [15, 32], [11, 52]], dark, 8); lathe([[11.5, 0], [16, 10], [18, 24], [11, 31], [5, 34]], gold, 56); lathe([[17, 0], [15, 6], [12.5, 12]], gold, 45);
  for (const s of [-1, 1]) { add(body, BALL, gold, s * 21, 84, 0, 0, 0, s * -0.35, 9, 6.5, 9.5); add(body, CONE, gold, s * 24, 86, 0, 0, 0, -s * 0.75, 3, 17, 3); add(body, new THREE.CylinderGeometry(4, 8, 30, 12, 1, true), dark, s * 24, 66, 4, -0.25, 0, s * 0.2); add(body, BALL, gold, s * 27, 50, 8, 0, 0, 0, 4.2); }
  add(body, BALL, dark, 0, 99, 0, 0, 0, 0, 8, 10, 8); add(body, new THREE.SphereGeometry(10, 20, 12, 0, TAU, 0, 1.75), gold, 0, 100, -0.5);
  for (const s of [-1, 0, 1]) add(body, CONE, gold, s * 6, 107, 1, 0, 0, -s * 0.3, 2, s ? 13 : 20, 2);
  const eye = add(body, BALL, glow, 0, 98, 7.6, 0, 0, 0, 5.5, 0.9, 1.2); eye.castShadow = false;
  const halo = add(body, new THREE.TorusGeometry(27, 1.1, 6, 48), glow.clone(), 0, 96, -11); halo.castShadow = false; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; add(halo, CONE, halo.material, Math.cos(a) * 28, Math.sin(a) * 28, 0, 0, 0, a - Math.PI / 2, 1.6, 9, 1.6).castShadow = false; }
  for (let i = 0; i < 2; i++) { const g = new THREE.Group(); root.add(g); add(g, new THREE.BoxGeometry(4.5, 48, 1.2), lit('#ffe39a', 1.5), 0, -6); add(g, CONE, lit('#ffe39a', 1.5), 0, -30, 0, Math.PI, 0, 0, 2.3, 10, 0.7); add(g, new THREE.BoxGeometry(15, 3, 3), gold, 0, 19); add(g, new THREE.CylinderGeometry(1.4, 1.4, 12, 8), dark, 0, 26); swords.push(g); }
  const base = eye.material.color.clone(), red = new THREE.Color('#ff3a28').multiplyScalar(2.4);
  return {
    root, dispose: () => disposeTree(root),
    update(e, t, yaw) {
      const sp = e.spawnT > 0 ? 1 - e.spawnT / 0.8 : 1, k = e.wind > 0 ? 1 - e.wind / e.def.wind : 0;
      root.position.set(e.x + (e.stun > 0 ? Math.sin(t * 50) * 1.2 : 0), 0, e.y); root.rotation.y = yaw; root.scale.set(sp, Math.max(0.01, sp), sp); body.position.y = 5 + Math.sin(t * 2.2) * 3; body.rotation.x = k * -0.2 + (e.wind <= 0 && e.cd > e.def.cd - 0.25 ? 0.3 : 0); halo.rotation.z = t * 0.6;
      gold.emissive.set(e.flash > 0 ? '#c9b48a' : '#6b3d05'); eye.material.color.copy(k ? red : base);
      swords.forEach((g, i) => { const a = t * 1.5 + i * Math.PI, r = 46 - k * 8; g.position.set(Math.cos(a) * r, 66 + Math.sin(t * 2.6 + i) * 5 + k * 26, Math.sin(a) * r); g.rotation.set(k * -0.9, -a, 0.18); });
    },
  };
}

// ---------- Hình nhân gỗ ----------
export function makeDummy() {
  const root = new THREE.Group(), g = new THREE.Group(), SM = { flatShading: false }, wood = std('#b98a55', SM), darkWood = std('#6b4a30', SM), red = std('#c0392b', SM); root.add(g);
  add(g, new THREE.CylinderGeometry(4, 5, 20, 14), darkWood, 0, 10); add(g, new THREE.CylinderGeometry(13, 11, 40, 24), wood, 0, 40);
  add(g, new THREE.CylinderGeometry(3.5, 3.5, 58, 8), darkWood, 0, 50, 0, 0, 0, Math.PI / 2); add(g, new THREE.SphereGeometry(11, 24, 18), wood, 0, 71);
  for (const q of [8, 3]) add(g, new THREE.TorusGeometry(q, 1.2, 6, 20), red, 0, 42, 12.5);
  for (const y of [28, 56]) add(g, new THREE.TorusGeometry(12.6, 1.3, 8, 28), darkWood, 0, y, 0, Math.PI / 2);
  return { root, dispose: () => disposeTree(root), update(e, t) { root.position.set(e.x, 0, e.y); root.rotation.y = 0.7; g.rotation.z = Math.sin(t * 28) * 0.16 * e.wobble; wood.emissive.setScalar(e.flash > 0 ? 0.35 : 0); } };
}

// ---------- Linh thú ----------
const tube = (pts, r, seg = 12) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6);
function gradientBody(geo, a, b, z0, z1) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(a), Bc = new THREE.Color(b), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) { q.copy(A).lerp(Bc, THREE.MathUtils.smoothstep(p.getZ(i), z0, z1)); q.toArray(c, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
let scaleTex;
const scales = (x, y) => { scaleTex ??= new THREE.CanvasTexture(scaleCanvas()); const t = scaleTex.clone(); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.needsUpdate = true; return t; };
export const BACK = 46; // độ cao lưng thú, để đặt người cưỡi
export function makeBeast(sect) {
  const root = new THREE.Group(), body = new THREE.Group(), mats = [], legs = [], flames = [], tails = [], fox = sect === 'phu'; root.add(body);
  const S = (c, o) => { const m = std(c, Object.assign({ flatShading: false, roughness: 0.6 }, o)); mats.push(m); return m; };
  const head = new THREE.Group();
  const leg = (x, z, up, low, hoof, w) => {
    const g = new THREE.Group(), k = new THREE.Group(); g.position.set(x, 32, z); body.add(g);
    add(g, BALL, up, 0, -6, 0, 0, 0, 0, w * 1.35, 13, w * 1.7); k.position.y = -15; g.add(k);
    add(k, new THREE.CylinderGeometry(w * 0.75, w * 0.55, 15, 9), low, 0, -6); if (fox) add(k, BALL, hoof, 0, -14.6, 1.6, 0, 0, 0, w * 0.95, 2.6, w * 1.35); else add(k, new THREE.CylinderGeometry(w * 0.7, w * 1.05, 5, 9), hoof, 0, -14.5, 1); legs.push([g, k]);
  };
  if (!fox) {
    const ice = S('#3d8fc4', { roughness: 0.3, metalness: 0.25, map: scales(3, 2), emissive: '#0c2c50', emissiveIntensity: 0.6 }), fire = S('#a82a1c', { roughness: 0.4, metalness: 0.2, map: scales(3, 2), emissive: '#4a0c04', emissiveIntensity: 0.5 }), gold = S('#e8c06a', { metalness: 0.6, roughness: 0.35 });
    const crystal = S('#cdf1ff', { roughness: 0.12, metalness: 0.1, emissive: '#1f6fb0', emissiveIntensity: 0.3, flatShading: true });
    const skin = S('#ffffff', { vertexColors: true, roughness: 0.38, metalness: 0.2, map: scales(5, 5) }), bodyGeo = new THREE.CapsuleGeometry(14, 40, 10, 22).rotateX(Math.PI / 2);
    { const p = bodyGeo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); const k = 1 + 0.16 * Math.sin((z + 4) * 0.09); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } bodyGeo.computeVertexNormals(); }
    add(body, gradientBody(bodyGeo, '#3486c0', '#b02e1c', -16, 16), skin, 0, 38, 0);
    // vảy sống lưng
    for (let i = 0; i < 8; i++) add(body, CONE, crystal, 0, 50, -28 + i * 6, -0.5, 0, 0, 2.6, 11 - Math.abs(i - 3) * 1.1, 4);
    leg(-9, -20, ice, ice, crystal, 5.2); leg(9, -20, ice, ice, crystal, 5.2); leg(-9, 19, fire, fire, gold, 5.4); leg(9, 19, fire, fire, gold, 5.4);
    add(body, new THREE.CylinderGeometry(8.5, 13, 28, 14), fire, 0, 54, 28, 0.55);
    head.position.set(0, 69, 37); body.add(head);
    add(head, BALL, fire, 0, 0, 0, 0, 0, 0, 9.5, 9, 11); add(head, BALL, fire, 0, -2.5, 12, 0.1, 0, 0, 6.8, 5, 10); add(head, BALL, gold, 0, -7, 10, 0.18, 0, 0, 5, 2.2, 9); add(head, BALL, gold, 0, 1.6, 20, 0, 0, 0, 4.4, 2.6, 2.8);
    for (const s of [-1, 1]) {
      add(head, tube([V(s * 4, 7, -2), V(s * 9, 18, -9), V(s * 8, 28, -17)], 1.7), gold); add(head, tube([V(s * 8, 16, -7), V(s * 14, 23, -7), V(s * 15, 29, -10)], 1.2), gold);
      add(head, tube([V(s * 4, 0, 20), V(s * 12, -6, 25), V(s * 14, -18, 20)], 0.6), gold); add(head, CONE, fire, s * 8, 3, -4, 0, 0, -s * 1.1, 2.6, 9, 1.6);
    }
    const f1 = new THREE.MeshBasicMaterial({ color: '#ff7a2e' }), f2 = new THREE.MeshBasicMaterial({ color: '#ffc04a' });
    for (let i = 0; i < 17; i++) { const a = -1.9 + ((i % 6) / 5) * 3.8, row = Math.floor(i / 6); const m = add(body, CONE, (i + row) % 3 ? f1.clone() : f2.clone(), Math.sin(a) * (9 - row), 66 - row * 8 + Math.cos(a) * 7, 29 - row * 4, -1.05 - row * 0.12, 0, -Math.sin(a) * 0.9, 3.2, 17, 3.2); m.castShadow = false; flames.push([m, 17, i]); }
    for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(0, 42, -31); body.add(g); const a = (i / 6 - 0.5) * 1.5; add(g, CONE, crystal, 0, 0, 0, -1.0 - (i % 2) * 0.35, 0, a, 3.6, 34 - Math.abs(i - 3) * 3, 3.6); tails.push([g, i, 0.08]); }
  } else {
    const fur = S('#cfbfac', { roughness: 0.95 }), cream = S('#e6dccd', { roughness: 0.95 }), orange = S('#ef8436', { roughness: 0.9, emissive: '#7a2c05', emissiveIntensity: 0.5 }), dark = S('#4a2a22'), red = S('#c8322b', { emissive: '#5a0a06', emissiveIntensity: 0.6 });
    add(body, new THREE.CapsuleGeometry(11.5, 38, 10, 20).rotateX(Math.PI / 2), fur, 0, 37); add(body, BALL, cream, 0, 38, 22, 0, 0, 0, 12.5, 15, 12);
    leg(-7, -20, fur, fur, dark, 4.4); leg(7, -20, fur, fur, dark, 4.4); leg(-7, 19, fur, fur, dark, 4.2); leg(7, 19, fur, fur, dark, 4.2);
    add(body, new THREE.CylinderGeometry(8, 10.5, 20, 16), fur, 0, 47, 27, 0.85); add(body, BALL, cream, 0, 42, 29, 0.5, 0, 0, 9.5, 12, 8);
    head.position.set(0, 57, 38); head.scale.setScalar(1.22); body.add(head);
    add(head, BALL, fur, 0, 0, 0, 0, 0, 0, 10, 9, 10); add(head, CONE, fur, 0, -2.5, 5, Math.PI / 2, 0, 0, 6, 18, 5); add(head, BALL, dark, 0, -2.2, 22.5, 0, 0, 0, 1.7);
    for (const s of [-1, 1]) {
      add(head, CONE, fur, s * 6, 5, -3, -0.12, 0, -s * 0.28, 4.6, 18, 2.6); add(head, CONE, orange, s * 6.1, 6, -1.6, -0.1, 0, -s * 0.28, 2.7, 13, 1.7); add(head, BALL, cream, s * 6.5, -3, 3, 0, 0, 0, 5, 4.5, 6);
      add(head, BALL, red, s * 4.6, 5.2, 7.2, 0.6, 0, s * 0.6, 0.8, 2.6, 0.8); add(head, BALL, red, s * 9.2, -2, 6, 0, s * 0.6, 1.3, 0.7, 2.4, 0.7);
    }
    add(head, BALL, red, 0, 6.4, 7.6, 0.6, 0, 0, 1.2, 2.2, 0.8);
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group(), u = i / 8 - 0.5, L = 1 - Math.abs(u) * 0.25; g.position.set(0, 42, -28); g.rotation.set(-0.72 + (i % 2) * 0.24, 0, u * 2.5, 'ZXY'); body.add(g);
      const pts = [V(0, 0, 0), V(0, 24 * L, -5), V(0, 52 * L, -3), V(0, 84 * L, 12)], c = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(c, 14, 1, 9), p = geo.attributes.position; // ống phình giữa như đuôi cáo
      for (let r = 0; r <= 14; r++) { const o = c.getPointAt(r / 14), k = 1.6 * (1 - (r / 14) ** 4) + 7 * Math.sin(Math.PI * Math.min(1, (r / 14) ** 1.25 * 0.96 + 0.04)) ** 0.8; for (let j = 0; j < 10; j++) { const n = r * 10 + j; p.setXYZ(n, o.x + (p.getX(n) - o.x) * k, o.y + (p.getY(n) - o.y) * k, o.z + (p.getZ(n) - o.z) * k); } }
      const col = new Float32Array(p.count * 3), A = new THREE.Color('#cfbfac'), O = new THREE.Color('#e06a1c'), q = new THREE.Color(); for (let n = 0; n < p.count; n++) q.copy(A).lerp(O, THREE.MathUtils.smoothstep(Math.floor(n / 10) / 14, 0.6, 0.8)).toArray(col, n * 3);
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); add(g, geo, S('#ffffff', { vertexColors: true, roughness: 0.95 })); tails.push([g, i, 0.1, g.rotation.x, g.rotation.z]);
    }
  }
  const eyes = [-1, 1].map((s) => { const m = add(head, BALL, lit(fox ? '#ffb32e' : '#ffe45c', 1.6), s * (fox ? 5.6 : 7), fox ? 1.5 : 2.6, fox ? 8 : 6.5, 0, s * 0.5, s * 0.25, 1.9, 1.3, 1.2); m.castShadow = false; return m; });
  let yaw = 0, first = true;
  return {
    root, feet: [[-9, 19], [9, 19], [-9, -20], [9, -20]], dispose: () => disposeTree(root),
    // o: {x, z, yaw, walk, moving, time, scale, flash, tired, alpha, lift, atk}; atk 0..1: chồm lên ra đòn
    update(o, dt) {
      const d = Math.atan2(Math.sin(o.yaw - yaw), Math.cos(o.yaw - yaw)); yaw += first ? d : d * (1 - Math.exp(-10 * dt)); first = false;
      root.position.set(o.x, o.lift || 0, o.z); root.rotation.y = yaw; root.scale.setScalar(o.scale); const t = o.time, mv = o.moving ? 1 : 0;
      legs.forEach(([g, k], i) => { const ph = o.walk + (i === 0 || i === 3 ? 0 : Math.PI) + (i > 1 ? 0.5 : 0); g.rotation.x = mv * Math.sin(ph) * 0.65 + (o.tired ? (i > 1 ? -0.5 : 0.35) : 0); k.rotation.x = mv * Math.max(0, Math.cos(ph)) * 0.7 + (o.tired ? 0.5 : 0); });
      body.position.y = mv * Math.abs(Math.sin(o.walk)) * 4 + Math.sin(t * 2) * 0.8 - (o.tired ? 7 : 0); body.rotation.x = mv * Math.sin(o.walk) * 0.05 - (o.atk || 0) * 0.32; if (o.atk) for (const i of [2, 3]) legs[i][0].rotation.x -= o.atk * 0.8;
      head.rotation.set((o.tired ? 0.55 : 0) + Math.sin(t * 1.6) * 0.05, Math.sin(t * 0.8) * 0.12, 0);
      for (const [m, h, i] of flames) m.scale.y = h * (0.85 + 0.3 * Math.sin(t * 9 + i * 1.7));
      for (const [g, i, a, rx = 0, rz = 0] of tails) { g.rotation.x = rx + Math.sin(t * 1.8 + i * 0.7) * a + mv * -0.25; g.rotation.z = rz + Math.sin(t * 1.4 + i) * a; }
      for (const e of eyes) e.scale.y = o.tired ? 0.35 : 1.3;
      const al = o.alpha ?? 1; root.visible = al > 0.02;
      for (const m of mats) { if (m.transparent !== al < 1) { m.transparent = al < 1; m.needsUpdate = true; } m.opacity = al; m.userData.e ??= m.emissive.clone(); m.emissive.copy(m.userData.e); if (o.flash > 0) m.emissive.setScalar(0.7); }
    },
  };
}
