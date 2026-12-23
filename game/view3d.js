// Lớp hiển thị 3D (three.js). Chỉ đọc sim.* và sim.events, không đụng luật chơi.
// Sửa file này hoặc game/3d/* xong phải chạy `npm run build` để tạo lại game/dist/view3d.js.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createFx } from './3d/fx.js';
import { createPost } from './3d/post.js';
import { FOG, SUN } from './3d/sky.js';
import { buildWorld } from './3d/world.js';
import { DAI, DAI_TOP, createBolts } from './3d/heaven.js';
import { makeBeast, makeDummy, makeGuard, makeSpirit, BACK } from './3d/creatures.js';
import { HEIGHT, isReady, loadModel, makeCultivator, modelId } from './3d/characters.js';
import { arrayCanvases, circle, seal as seal2d, sealCanvas, talismanCanvas } from './3d/textures.js';

const PT = globalThis.PT, { WORLD: W, SECTS, ELEMENTS } = PT, TAU = Math.PI * 2, GOLD = '#ffd36b', INK = '#10131f';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = THREE.MathUtils.clamp;
const yawOf = (dx, dy) => Math.atan2(dx, dy), AIM_H = 16; // độ cao đường đạn, cũng là mặt phẳng ngắm của chuột
const canvasTex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

PT.createView = function (canvas, overlay) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(FOG); scene.fog = new THREE.Fog(FOG, 950, 3300);
  { const pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(); scene.environment = pm.fromScene(room, 0.04).texture; scene.environmentIntensity = 0.32; room.dispose(); pm.dispose(); }
  const camera = new THREE.PerspectiveCamera(36, 1, 20, 5000), c = overlay.getContext('2d');
  const hemi = new THREE.HemisphereLight('#a8c4f4', '#6e5f48', 1.35); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffdcaa', 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.2;
  Object.assign(sun.shadow.camera, { left: -760, right: 760, top: 620, bottom: -620, near: 50, far: 1900 }); scene.add(sun, sun.target);
  const aura = new THREE.PointLight('#ffffff', 700, 260, 1.8); scene.add(aura);
  const world = buildWorld(scene, renderer.capabilities.getMaxAnisotropy(), calm), bolts = createBolts(scene), fx = createFx(scene, canvasTex(talismanCanvas()), canvasTex(sealCanvas()));

  const post = createPost(renderer, scene, camera);
  const v = { cam: { x: W.spawn.x, y: W.spawn.y }, yaw: 0, pitch: 0.7, dist: 760, vista: false, shake: 0, gender: 'nam', renderer, scene, camera };
  let parts = [], nums = [], rings = [], pillarT = -1, look = 0, down = -1, storm = 0, flash = 0, kiep = 0, w = 1, h = 1, dpr = 1, hero = null, master = null, castKey = '', mount = null, pet = null, now = 0, heroYaw = 0;
  const mobs = new Map(), tmp = new THREE.Vector3(), last = { x: 0, y: 0 };

  v.load = (sect) => Promise.all(['nam', 'nu'].map((g) => loadModel(modelId(sect, g))));
  v.resize = () => {
    w = innerWidth; h = innerHeight; dpr = Math.min(post.on ? 1.5 : 1, devicePixelRatio || 1);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    overlay.width = w * dpr; overlay.height = h * dpr; if (post.on) post.resize(w, h, dpr);
  };
  v.setQuality = (q) => { post.on = q !== 'thap'; const s = post.on ? 2048 : 1024; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; } v.resize(); };
  v.reset = () => {
    parts = []; nums = []; rings = []; pillarT = -1; v.shake = 0; v.vista = false; look = storm = flash = kiep = 0; down = -1; bolts.clear(); heroYaw = 0; castKey = '';
    for (const m of mobs.values()) m.dispose(); mobs.clear();
    for (const o of [hero, master, mount, pet]) o?.dispose(); hero = master = mount = pet = null; arrayGroup.visible = false;
  };
  v.orbit = (dx, dy) => { v.yaw -= dx * 0.005; v.pitch = clamp(v.pitch + dy * 0.004, 0.1, 1.3); };
  v.zoomBy = (d) => { v.dist = clamp(v.dist * Math.exp(d * 0.0011), 380, 1250); };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -AIM_H);
  v.toWorld = (mx, my) => {
    ndc.set((mx / w) * 2 - 1, 1 - (my / h) * 2); ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, tmp) && tmp.distanceTo(camera.position) < 4000) return { x: tmp.x, y: tmp.z };
    const d = ray.ray.direction; return { x: v.cam.x + d.x * 3000, y: v.cam.y + d.z * 3000 }; // trỏ lên trời: lấy hướng
  };
  // Đổi hướng phím theo góc quay camera.
  v.turn = (mx, my) => { const s = Math.sin(v.yaw), k = Math.cos(v.yaw); return { mx: mx * k + my * s, my: my * k - mx * s }; };

  // ---------- Trận pháp ----------
  const arrayGroup = new THREE.Group(), arrayMats = {}; arrayGroup.visible = false; scene.add(arrayGroup);
  const layers = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)); m.position.y = 2 + i * 0.7; m.renderOrder = 3; arrayGroup.add(m); return m; });
  const wallMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Color() }, a: { value: 1 }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 col; uniform float a,t; varying vec2 u; void main(){ float k = pow(max(0., 1. - u.y),2.2)*(.6+.4*sin(u.x*75.4+t*2.+sin(u.y*8.-t*4.))); gl_FragColor = vec4(col, k*a*.6);\n#include <colorspace_fragment>\n}' });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 60, 48, 1, true), wallMat); shell.position.y = 31; shell.renderOrder = 3; arrayGroup.add(shell);
  const beamMat = wallMat.clone(); beamMat.fragmentShader = 'uniform vec3 col; uniform float a,t; varying vec2 u; void main(){ float k = .7+.3*sin(u.y*40.-t*18.); gl_FragColor = vec4(mix(col,vec3(1.,.93,.7),.6), k*a*(1.-u.y*.7)*.5); }';
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1000, 32, 1, true), beamMat); beam.visible = false; beam.renderOrder = 4; scene.add(beam);
  function drawArrays(sim, t) {
    const a = sim.arrays[0]; arrayGroup.visible = !!a; if (!a) return;
    arrayMats[a.kind] ??= arrayCanvases(a.kind).map((cv) => new THREE.MeshBasicMaterial({ map: canvasTex(cv), transparent: true, depthWrite: false }));
    const k = Math.min(1, a.t / 0.3), out = Math.min(1, (a.dur - a.t) / 0.5), col = SECTS[a.kind].color;
    arrayGroup.position.set(a.x, 0, a.y); layers.forEach((m, i) => { m.material = arrayMats[a.kind][i]; m.material.opacity = out; m.scale.set(a.r * k, 1, a.r * k); m.rotation.y = t * (i ? 0.8 : -0.45); });
    shell.scale.set(a.r * k, k, a.r * k); wallMat.uniforms.col.value.set(col); wallMat.uniforms.a.value = out; wallMat.uniforms.t.value = t;
    fx.disc(a.x, a.y, a.r * k, col, 0.16 * out); fx.glow(a.x, 10, a.y, a.r * 1.3, col, 0.3 * out);
    if (a.kind === 'phu') for (let i = 0; i < 10; i++) { const q = -t * 1.2 + (i / 10) * TAU, x = a.x + Math.cos(q) * a.r * k, z = a.y + Math.sin(q) * a.r * k, y = 34 + Math.sin(t * 3 + i) * 6; if (out > 0.3) fx.talisman(x, y, z, 13, 26, -q + Math.PI / 2); fx.glow(x, y, z, 24, '#ffc94a', 0.45 * out); }
    else ELEMENTS.forEach((el, i) => { const q = -t * 0.8 + (i / 5) * TAU, x = a.x + Math.cos(q) * a.r * 0.5 * k, z = a.y + Math.sin(q) * a.r * 0.5 * k; for (let j = 0; j < 4; j++) fx.glow(x, 12 + j * 11 + Math.sin(t * 4 + i) * 4, z, 24 - j * 4, el.color, (0.9 - j * 0.2) * out); });
  }

  // ---------- Sự kiện ----------
  const burst = (x, y, n, color, sp, size = 9, up = 0, height = 30) => { for (let i = 0; i < n && parts.length < 700; i++) { const a = Math.random() * TAU, e = (Math.random() - 0.35) * 1.4, s = sp * (0.3 + Math.random()); parts.push({ x, y, h: height, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vh: e * s * 0.7 + up, t: 0, life: 0.35 + Math.random() * 0.5, color, size: size * (0.6 + Math.random()) }); } };
  const text = (x, y, height, s, color, size = 17) => nums.push({ x: x + (Math.random() - 0.5) * 16, y, h: height, s, color, size, t: 0 });
  const ring = (x, y, r, color, life = 0.35) => rings.push({ x, y, r, color, life, t: 0 });
  const bump = (k) => (v.shake = Math.max(v.shake, k));
  v.event = (e, sim) => {
    const bc = sim.sectId === 'phu' ? '#ff9d5c' : '#8fdcff', gold = SECTS[sim.sectId].color;
    switch (e.type) {
      // sự kiện hit ghi y = chân - bán kính; dời về đúng chân mục tiêu
      case 'hit': text(e.x, e.y + 16, 66, e.n, e.color || '#fff', e.dot ? 13 : 19); if (!e.dot) burst(e.x, e.y + 16, 6, e.color || '#ffffff', 130, 9); break;
      case 'blast': ring(e.x, e.y, e.r, e.color); burst(e.x, e.y, 14, e.color, 190, 14, 30, 20); break;
      case 'kill': burst(e.x, e.y, e.elite ? 70 : 22, '#9d5bff', e.elite ? 320 : 170, 17, 50); ring(e.x, e.y, e.r * 2.4, '#b98cff'); if (e.inArray) text(e.x, e.y, 96, 'Trận diệt ×1,5', GOLD, 15); bump(e.elite ? 11 : 2); break;
      case 'gain': text(e.x, e.y, 60, `+${Math.round(e.n)} Tu Vi`, '#7ff0c0', e.source === 'bia' ? 20 : 14); if (e.source === 'thach') burst(e.x, e.y, 16, '#3fe0a0', 120, 10, 60, 16); break;
      case 'hurt': text(e.x, e.y, 110, `-${e.n}`, '#ff6b5e', 21); burst(e.x, e.y, 10, '#ff6b5e', 150, 9, 0, 50); bump(6); break;
      case 'strike': ring(e.x, e.y, e.r, e.elite ? '#ff5a4a' : '#a372d8', e.elite ? 0.5 : 0.25); if (e.elite) bump(6); break;
      case 'array': ring(e.x, e.y, e.r * 1.25, gold, 0.5); burst(e.x, e.y, 34, gold, 280, 12, 40, 8); bump(3); break;
      case 'bind': burst(e.x, e.y, 12, '#ffc94a', 110, 10); break;
      case 'boom': { const k = e.kind === 'an' ? e.color : e.kind === 'charm' ? '#ff7ac8' : e.kind === 'fire' ? '#ff7a35' : '#ff5a46'; ring(e.x, e.y, e.r, k); burst(e.x, e.y, e.kind === 'fire' ? 26 : 14, k, 220, 16, 90, 8); bump(4); break; }
      case 'petClaw': ring(e.x, e.y, 46, e.color, 0.22); burst(e.x, e.y, 9, e.color, 170, 10); break;
      case 'petSkill': text(e.x, e.y, 96, e.name, e.color, 14); ring(e.x, e.y, 70, e.color, 0.3); burst(e.x, e.y, 14, e.color, 160, 12, 30, 40); break;
      case 'petCast': text(e.x, e.y, 120, e.name, e.color, 20); for (let i = 0; i < 2; i++) ring(e.x, e.y, 100 + i * 80, e.color, 0.4 + i * 0.15); burst(e.x, e.y, 34, e.color, 240, 14, 90, 40); bump(4); break;
      case 'roar': for (let i = 0; i < 3; i++) ring(e.x, e.y, 160 + i * 120, bc, 0.6 + i * 0.2); bump(9); break;
      case 'blink': burst(e.x, e.y, 34, bc, 220, 14, 20, 50); break;
      case 'tamed': for (let i = 0; i < 4; i++) ring(e.x, e.y, 130 + i * 90, i % 2 ? bc : GOLD, 0.7 + i * 0.2); burst(e.x, e.y, 80, GOLD, 330, 15, 90, 40); break;
      case 'ride': ring(e.x, e.y, 90, gold, 0.4); burst(e.x, e.y, 28, bc, 190, 13, 40, 20); break;
      case 'guard': for (let i = 0; i < 3; i++) ring(e.x, e.y, 130 + i * 90, GOLD, 0.6 + i * 0.2); burst(e.x, e.y, 60, GOLD, 300, 14, 120, 20); bump(9); break;
      case 'sealed': for (let i = 0; i < 4; i++) ring(e.x, e.y, 110 + i * 80, i % 2 ? '#7fe8c4' : GOLD, 0.7 + i * 0.2); burst(e.x, e.y, 70, '#7fe8c4', 260, 15, 160, 10); break;
      case 'ward': text(e.x, e.y, 118, e.text, sim.sect.color, e.big ? 24 : 16); ring(e.x, e.y, e.big ? 170 : 75, sim.sect.color, 0.4); burst(e.x, e.y, e.big ? 60 : 14, sim.sect.color, 230, 13, 60, 40); break;
      case 'tribStart': for (let i = 0; i < 4; i++) ring(e.x, e.y, 100 + i * 60, GOLD, 0.7 + i * 0.2); bump(8); break;
      case 'bolt': bolts.strike(e.x, e.y, e.color); ring(e.x, e.y, e.r, e.color, 0.35); burst(e.x, e.y, 14, e.color, 230, 13, 90, 6); flash = Math.max(flash, 0.25); bump(3); break;
      case 'tribBig': for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = i ? e.r * 0.72 : 0; bolts.strike(e.x + Math.cos(a) * q, e.y + Math.sin(a) * q, e.color, i ? 10 : 24, 0.7); } for (let i = 0; i < 3; i++) ring(e.x, e.y, e.r * (0.6 + i * 0.35), e.color, 0.6 + i * 0.15); burst(e.x, e.y, 90, e.color, 480, 17, 160, 10); flash = 1; bump(15); break;
      case 'tribDone': case 'ending': { const o = sim.player, k = e.id === 'phan' ? '#7fe8c4' : GOLD; pillarT = 0; beamMat.uniforms.col.value.set(k); for (let i = 0; i < 4; i++) ring(o.x, o.y, 160 + i * 110, i % 2 ? gold : k, 0.8 + i * 0.25); burst(o.x, o.y, 100, k, 420, 16, 180, 30); break; }
      case 'fizzle': burst(e.x, e.y, 4, '#b9c6e6', 70, 7, 0, AIM_H); break;
      case 'break': pillarT = 0; beamMat.uniforms.col.value.set(gold); for (let i = 0; i < 3; i++) ring(e.x, e.y, 170 + i * 110, i % 2 ? gold : GOLD, 0.7 + i * 0.25); burst(e.x, e.y, 90, GOLD, 380, 15, 140, 30); bump(10); break;
    }
  };

  // ---------- Từng loại vật thể ----------
  function ensureCast(sim) {
    const other = v.gender === 'nam' ? 'nu' : 'nam', key = `${sim.sectId}-${v.gender}`; if (key === castKey) return;
    if (!isReady(modelId(sim.sectId, v.gender)) || !isReady(modelId(sim.sectId, other))) return;
    hero?.dispose(); master?.dispose(); castKey = key;
    hero = makeCultivator(modelId(sim.sectId, v.gender)); master = makeCultivator(modelId(sim.sectId, other)); scene.add(hero.root, master.root);
    master.root.position.set(W.master.x, 0, W.master.y); master.root.scale.setScalar(1.08); last.x = sim.player.x; last.y = sim.player.y;
  }
  const petPose = (q) => Math.sin(Math.min(1, q.actT / 0.35) * Math.PI);
  function drawHero(sim, dt) {
    const p = sim.player, t = sim.time, phap = sim.sectId === 'phap', ride = sim.riding() && !p.down, dx = p.x - last.x, dy = p.y - last.y; last.x = p.x; last.y = p.y;
    if (p.atkAnim > 0) heroYaw = yawOf(Math.cos(p.aim), Math.sin(p.aim)); else if (p.moving && Math.hypot(dx, dy) > 0.05) heroYaw = yawOf(dx, dy);
    const up = p.breakT ? Math.sin((1 - p.breakT / 1.6) * Math.PI) * 60 : 0, hop = ride && sim.pet.moving ? Math.abs(Math.sin(sim.pet.walk)) * 4 : 0, seat = ride ? BACK * 1.15 + 9 - HEIGHT * 0.46 : 0;
    if (ride) { if (!mount) { mount = makeBeast(sim.sectId); scene.add(mount.root); } mount.update({ x: p.x, z: p.y, yaw: heroYaw, walk: sim.pet.walk, moving: sim.pet.moving, time: t, scale: 1.15, lift: up, atk: petPose(sim.pet) }, dt); } else if (mount) { mount.dispose(); mount = null; }
    aura.position.set(p.x, 60 + up, p.y + 20); aura.color.set(sim.sect.color);
    fx.shade(p.x, p.y, ride ? 52 : 26, 0.5);
    if (hero) {
      const g = hero.root; g.position.set(p.x, up + seat + hop, p.y);
      hero.pose({ moving: p.moving, walk: p.walk, atk: p.atkAnim > 0 ? Math.sin(Math.min(1, p.atkAnim / 0.22) * Math.PI * 0.75 + 0.4) : 0, med: p.meditating || p.breakT > 0, ride, down: p.down > 0, time: t, yaw: heroYaw }, dt);
      g.visible = !(p.invuln > 0 && p.hurtT > 0 && Math.sin(t * 60) > 0.55);
      hero.mat.emissive.set(p.hurtT > 0 ? '#5a0d08' : '#000000');
    }
    const base = up + seat, med = p.meditating || p.breakT > 0;
    if (!p.down) { // ngũ hành châu hoặc bùa quay quanh thân
      const n = phap ? 5 : 3, R = med ? 52 : 40;
      for (let i = 0; i < n; i++) { const a = t * (med ? 2.4 : 1.3) + (i / n) * TAU, x = p.x + Math.cos(a) * R, z = p.y + Math.sin(a) * R, y = base + 46 + Math.sin(t * 2 + i * 1.3) * 7; if (phap) { const on = i === p.element; fx.glow(x, y, z, on ? 17 : 11, ELEMENTS[i].color, on ? 1 : 0.75); fx.glow(x, y, z, 4, '#ffffff', 0.9); } else { fx.talisman(x, y, z, 8, 17, -a + Math.PI / 2, 0.15); fx.glow(x, y, z, 15, '#ffc94a', 0.3); } }
      if (p.atkAnim > 0) { const col = phap ? ELEMENTS[(p.element + 4) % 5].color : '#ffc94a'; fx.glow(p.x + Math.cos(p.aim) * 24, base + 58, p.y + Math.sin(p.aim) * 24, 40, col, p.atkAnim * 4); }
    }
    if (p.shield > 0) { const k = p.shield / sim.maxHp(); fx.glow(p.x, base + 48, p.y, 120, sim.sect.color, 0.18 + k * 0.4); for (let i = 0; i < 12; i++) { const a = t * 1.8 + (i / 12) * TAU; fx.glow(p.x + Math.cos(a) * 46, base + 48 + Math.sin(a * 2 + t) * 26, p.y + Math.sin(a) * 46, 10, '#e4ccff', 0.4 + k); } }
    if (p.meditating) {
      const col = sim.sect.color, rich = sim.khi > 1;
      for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; fx.ring(p.x, p.y, 96 * (1 - k) + 14, col, k * 0.85, 3); }
      fx.disc(p.x, p.y, 46, col, 0.18); fx.glow(p.x, 40, p.y, 95, col, rich ? 0.2 : 0.08);
      if (rich) for (let i = 0; i < 18; i++) { const k = (t * 0.7 + i / 18) % 1, a = i * 2.4 + t * 0.9 + k * 2, q = 115 * (1 - k); fx.glow(p.x + Math.cos(a) * q, 12 + k * 44, p.y + Math.sin(a) * q, 9, '#9fffd8', k); }
    }
    if (pillarT >= 0) { pillarT += dt; const k = pillarT / 1.6; beam.visible = k < 1; if (k >= 1) pillarT = -1; else { const q = 62 * Math.sin(k * Math.PI); beam.position.set(p.x, 495, p.y); beam.scale.set(q, 1, q); beamMat.uniforms.t.value = t; beamMat.uniforms.a.value = 0.8; fx.glow(p.x, 60, p.y, 240 * Math.sin(k * Math.PI), GOLD, 0.28); } }
    if (master) { const d = Math.hypot(p.x - W.master.x, p.y - W.master.y); master.pose({ time: t + 2, walk: 0, atk: 0, yaw: d < 420 ? yawOf(p.x - W.master.x, p.y - W.master.y) : 0 }, dt); fx.shade(W.master.x, W.master.y, 28, 0.5); }
  }
  function bindings(e, t, top) {
    const r = e.r;
    if (e.root > 0 || e.stun > 0) for (let i = 0; i < 4; i++) { const a = t * 3 + (i / 4) * TAU, x = e.x + Math.cos(a) * r * 1.35, z = e.y + Math.sin(a) * r * 1.35; fx.talisman(x, r + 8, z, 9, 19, -a + Math.PI / 2); fx.glow(x, r + 8, z, 18, '#ffc94a', 0.45); }
    if (e.root > 0) fx.ring(e.x, e.y, r * 1.35, '#ffc94a', 0.8, 2.5);
    if (e.stun > 0) for (let i = 0; i < 3; i++) { const a = t * 6 + (i / 3) * TAU; fx.glow(e.x + Math.cos(a) * 14, top + 4, e.y + Math.sin(a) * 14, 7, GOLD, 1); }
    for (let i = 0; i < e.stacks; i++) fx.talisman(e.x - 7 + i * 14, top + 14, e.y, 8, 16, v.yaw);
    if (e.slow > 0) fx.ring(e.x, e.y, r * 1.2, '#5db8ff', 0.7, 3);
    if (e.burn > 0) for (let i = 0; i < 6; i++) { const k = (t * 1.6 + i / 6) % 1; fx.glow(e.x + Math.sin(i * 9 + t * 5) * r * 0.7, 8 + k * r * 2.6, e.y + Math.cos(i * 7) * r * 0.6, 14 * (1 - k) + 4, '#ff7a4d', 0.9 * (1 - k)); }
  }
  const beastGlow = (x, z, s, a) => { const fox = v.sect === 'phu'; fx.glow(x, 44 * s, z, 85 * s, fox ? '#ff9d5c' : '#6a9dff', 0.22 * a); };
  function drawMobs(sim, dt) {
    const p = sim.player, t = sim.time, live = new Set();
    for (const e of sim.enemies) {
      live.add(e.id); let m = mobs.get(e.id);
      if (!m) { m = e.dummy ? makeDummy() : e.beast ? makeBeast(sim.sectId) : e.def.guard ? makeGuard() : makeSpirit(e); m.yaw = 0; m.x = e.x; m.y = e.y; mobs.set(e.id, m); scene.add(m.root); }
      const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy);
      if (e.dummy) { m.update(e, t); fx.shade(e.x, e.y, 24, 0.5); bindings(e, t, 88); continue; }
      if (e.beast) {
        const tired = e.hp < e.maxHp * PT.TUNE.tameHp, dash = e.act === 'dash' || e.act === 'charge', mx = e.x - m.x, my = e.y - m.y;
        if (dash) m.yaw = yawOf(Math.cos(e.dir), Math.sin(e.dir)); else if (e.awake) m.yaw = yawOf(dx, dy); else if (Math.hypot(mx, my) > 0.1) m.yaw = yawOf(mx, my);
        const al = e.alpha * (e.spawnT > 0 ? 1 - e.spawnT / 0.8 : 1);
        m.update({ x: e.x, z: e.y, yaw: m.yaw, walk: e.walk, moving: e.moving, time: t, scale: 1.45, flash: e.flash, tired: tired && !e.act, alpha: al }, dt); beastGlow(e.x, e.y, 1.45, al); fx.shade(e.x, e.y, 66, 0.5 * al); bindings(e, t, 158);
        if (e.act === 'charge') { const k = 1 - e.actT / 0.8; fx.strip(e.x, e.y, e.dir, 470, 48, '#ff503c', 0.16 + k * 0.2); fx.strip(e.x, e.y, e.dir, 470 * k, 48, '#ff7850', 0.3 + k * 0.3); }
        if (tired) { fx.glow(e.x, 172, e.y, 55, GOLD, 0.6); fx.seal(e.x, 172, e.y, 21 + Math.sin(t * 5) * 3, 1, t); }
        if (p.tameT > 0) {
          const k = 1 - p.tameT / PT.TUNE.tameTime; fx.glow(e.x, 60, e.y, 190, GOLD, 0.16); fx.seal(e.x, 4, e.y, 170 * (1 - k) + 30, 1, k * 5, true); fx.seal(e.x, 60, e.y, 120 * (1 - k) + 18, 1, -k * 7);
          for (let i = 0; i < 16; i++) { const q = (i / 16 + k * 2) % 1; fx.glow(p.x + (e.x - p.x) * q, 60 + Math.sin(q * Math.PI) * 50, p.y + (e.y - p.y) * q, 15, GOLD, 0.9); }
        }
      } else {
        const mx = e.x - m.x, my = e.y - m.y, to = sim.inField() && !p.down && dist < 700 ? yawOf(dx, dy) : Math.hypot(mx, my) > 0.05 ? yawOf(mx, my) : m.yaw, d = Math.atan2(Math.sin(to - m.yaw), Math.cos(to - m.yaw)); m.yaw += d * (1 - Math.exp(-9 * dt));
        m.update(e, t, m.yaw); fx.shade(e.x, e.y, e.r * 1.4, 0.5); fx.glow(e.x, e.r * 1.3, e.y, e.r * 2.4, e.def.guard ? '#c98a24' : e.kind === 'phieu' ? '#2f8f8a' : '#6a35a8', 0.35); bindings(e, t, e.r * 3 + 14);
        if (e.wind > 0 && !e.def.ranged) { const k = 1 - e.wind / e.def.wind; fx.ring(e.x, e.y, e.def.reach, '#ff5646', 0.4 + k * 0.5, 2.5); fx.disc(e.x, e.y, e.def.reach * k, '#ff463c', 0.12 + k * 0.2); }
        if (e.wind > 0 && e.def.ranged) fx.glow(e.x + (dx / dist) * 16, 26, e.y + (dy / dist) * 16, 30 * (1 - e.wind / e.def.wind) + 6, '#4fd6c4', 1);
      }
      m.x = e.x; m.y = e.y;
    }
    for (const [id, m] of mobs) if (!live.has(id)) { m.dispose(); mobs.delete(id); }
    const q = sim.pet, show = q && q.mode !== 'ride';
    if (show) {
      if (!pet) { pet = makeBeast(sim.sectId); pet.x = q.x; pet.y = q.y; pet.yaw = 0; scene.add(pet.root); }
      if (q.actT > 0) pet.yaw = yawOf(Math.cos(q.dir), Math.sin(q.dir)); else if (Math.hypot(q.x - pet.x, q.y - pet.y) > 0.1) pet.yaw = yawOf(q.x - pet.x, q.y - pet.y); pet.x = q.x; pet.y = q.y;
      pet.update({ x: q.x, z: q.y, yaw: pet.yaw, walk: q.walk, moving: q.moving, time: t, scale: 1.15, atk: petPose(q) }, dt); fx.shade(q.x, q.y, 52, 0.5); beastGlow(q.x, q.y, 1.15, 1);
    } else if (pet) { pet.dispose(); pet = null; }
  }
  const crystalGeo = new THREE.OctahedronGeometry(10).scale(0.75, 1.6, 0.75), crystalMat = new THREE.MeshStandardMaterial({ color: '#1fae78', emissive: '#12a066', emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.1, flatShading: true }), crystals = new THREE.InstancedMesh(crystalGeo, crystalMat, 24), q3 = new THREE.Object3D(); crystals.castShadow = true; crystals.frustumCulled = false; scene.add(crystals);
  function drawThings(sim) {
    const t = sim.time; crystals.count = Math.min(24, sim.stones.length);
    sim.stones.forEach((s, i) => { if (i >= 24) return; q3.position.set(s.x, 19 + Math.sin(t * 2.6 + s.seed) * 4, s.y); q3.rotation.y = t + s.seed; q3.updateMatrix(); crystals.setMatrixAt(i, q3.matrix); fx.glow(s.x, 18, s.y, 46, '#3fe0a0', 0.35); fx.shade(s.x, s.y, 13, 0.5); }); crystals.instanceMatrix.needsUpdate = true;
    for (const m of sim.motes) { fx.glow(m.x, 14, m.y, 21, '#5df2b4', 0.95); fx.glow(m.x, 14, m.y, 6, '#ffffff', 1); }
    for (const s of sim.shots) {
      const a = Math.atan2(s.vy, s.vx), y = s.mine ? 26 : 24;
      if (s.kind === 'phu') { fx.talisman(s.x, y, s.y, 15, 30, -a + Math.PI / 2, 1.1 + Math.sin(t * 22) * 0.2); for (let i = 0; i < 5; i++) fx.glow(s.x - Math.cos(a) * i * 10, y, s.y - Math.sin(a) * i * 10, 26 - i * 4, '#ffb938', 0.7 - i * 0.13); }
      else { const col = s.color || (s.mine ? ELEMENTS[s.el].color : '#4fd6c4'); for (let i = 7; i >= 0; i--) fx.glow(s.x - Math.cos(a) * i * 8, y + Math.sin(t * 20 + i) * i * 0.5, s.y - Math.sin(a) * i * 8, 29 - i * 3.2, col, 0.7 - i * 0.085); fx.glow(s.x, y, s.y, 11, '#ffffff', 1); }
    }
    for (const z of sim.hazards) {
      const k = z.t / z.dur, col = z.color || (z.kind === 'charm' ? '#ff7ac8' : z.kind === 'fire' ? '#ff7a35' : '#ff5a46'); fx.ring(z.x, z.y, z.r, col, 0.4 + k * 0.5, 3.5); fx.disc(z.x, z.y, z.r, col, 0.14); fx.disc(z.x, z.y, z.r * k, col, 0.16 + k * 0.22);
      if (z.kind === 'fire') for (let i = 0; i < 5; i++) fx.glow(z.x + i * 5 * (1 - k), (1 - k) * 420 + i * 17 + 8, z.y, 34 - i * 5, i ? '#ff7a35' : '#ffd08a', 1 - i * 0.17);
      if (z.kind === 'loi') for (let i = 0; i < 4; i++) fx.glow(z.x + Math.sin(t * 40 + i * 9) * 14 * k, 20 + i * 26, z.y, 10 + k * 16, col, k * 0.7);
      if (z.kind === 'an') fx.seal(z.x, 4, z.y, z.r * 0.62, 0.35 + k * 0.6, t, true);
      if (z.kind === 'charm') for (let i = 0; i < 8; i++) { const a = t * 2.5 + (i / 8) * TAU; fx.glow(z.x + Math.cos(a) * z.r, 14, z.y + Math.sin(a) * z.r, 19, '#ff9ad6', 0.9); }
    }
    // manh mối: ấn ký kim sắc và linh khí chảy ngược lên trời
    const S = W.stele, V = W.vein, R = W.retry, b = 0.6 + Math.sin(t * 2.4) * 0.3;
    fx.seal(S.x, 58, S.y + 12, 14, 0.6 + b * 0.4); fx.glow(S.x, 58, S.y + 12, sim.flags.stele ? 45 : 75, '#ffb938', b * 0.8);
    for (let i = 0; i < 9; i++) { const k = (t * 0.33 + i / 9) % 1; fx.glow(S.x + Math.sin(i * 5 + t) * 22, 80 + k * 230, S.y, 9, '#ffcf5a', (1 - k) * 0.9); const j = (t * 0.3 + i / 9) % 1; fx.glow(V.x + Math.sin(i * 4 + t) * 30, j * 240, V.y + Math.cos(i * 3) * 16, 9, '#ffcf5a', (1 - j) * 0.8); }
    // đã đọc bia tuần sơn thì nhìn ra được dòng linh khí bị hút về Bảng Phong Thần
    const open3 = sim.realm >= 3 ? W.seams.filter((_, i) => !sim.flags['seam' + i]) : [], back = sim.flags.ending === 'phan';
    if (sim.flags.stele) for (const o of [S, ...(sim.flags.vein ? [V] : []), ...open3]) for (let i = 0; i < 44; i++) { const q = (t * 0.06 + i / 44) % 1, k = back ? 1 - q : q, a = t * 0.8 + k * 16; // Phản Khắc: linh khí chảy ngược về mạch
      fx.glow(o.x + (DAI_TOP.x - o.x) * k + Math.cos(a) * 9, 60 + (DAI_TOP.y - 60) * k ** 0.75 + Math.sin(a) * 9, o.y + (DAI_TOP.z - o.y) * k ** 1.3, 9 + k * 13, i % 3 ? '#7fe8c4' : '#ffcf5a', Math.sin(k * Math.PI) * 0.85); }
    W.seams.forEach((s, i) => { // điểm linh mạch: còn ấn ký thì vàng, đã bịt thì xanh ngọc
      const done = sim.flags['seam' + i]; if (!done && sim.realm < 3) return; const c = done ? '#5df2b4' : '#ffb938';
      if (!done) fx.seal(s.x, 5, s.y, 36, 0.9, -t * 0.4, true); fx.glow(s.x, 10, s.y, done ? 60 : 95, c, done ? 0.35 : 0.3 + b * 0.25); for (let j = 0; j < 7; j++) { const k = (t * 0.35 + j / 7) % 1; fx.glow(s.x + Math.sin(j * 5 + t) * 26, k * (done ? 60 : 190), s.y + Math.cos(j * 3) * 20, 9, c, (1 - k) * 0.8); }
    });
    if (sim.realm === 3 && !sim.flags.truth) { const ok = !sim.seamsLeft(); fx.seal(560, 68, 196, ok ? 22 : 15, ok ? 0.7 + b * 0.3 : 0.45, ok ? t * 0.5 : 0); fx.glow(560, 68, 200, ok ? 110 : 40, '#ffb938', ok ? 0.5 : 0.25); }
    if (sim.trib) {
      const A = W.altar, T3 = PT.TRIB, k = sim.trib, c = T3.colors[k.wave];
      fx.ring(A.x, A.y, A.r, c, 0.9, 5); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + t * 0.25; fx.glow(A.x + Math.cos(a) * A.r, 12 + (i * 37 % 60) + Math.sin(t * 3 + i) * 8, A.y + Math.sin(a) * A.r, 13, c, 0.5); }
      if (k.phase === 'big') { const q = 1 - k.t / T3.warn, o = sim.player; fx.disc(A.x, A.y, A.r, c, 0.1 + q * 0.25); fx.ring(o.x, o.y, 34 + (A.r - 34) * (1 - q), '#ffffff', 0.5 + q * 0.5, 5, 2.4); fx.ring(o.x, o.y, 34, c, 0.9, 3, 2.4); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 3; fx.glow(A.x + Math.cos(a) * 90 * (1 - q), 330 + Math.sin(t * 9 + i) * 14, A.y + Math.sin(a) * 90 * (1 - q), 40 + q * 60, c, 0.35 + q * 0.4); } }
    } else if (sim.realm === 4 && down > 0.9 && (sim.flags.survived || !sim.flags.ending)) { fx.seal(W.altar.x, 5, W.altar.y, 60, 0.6 + b * 0.3, t * 0.3, true); fx.glow(W.altar.x, 20, W.altar.y, 130, '#ffb938', 0.3); }
    fx.glow(DAI_TOP.x, DAI_TOP.y, DAI_TOP.z - 60, 190, '#ffb938', 0.14 + b * 0.08);
    fx.seal(V.x, 5, V.y, 28, 0.9, t * 0.3, true); fx.glow(V.x, 8, V.y, 75, '#ffb938', sim.flags.vein ? 0.6 : 0.35);
    const on = !!sim.flags.beastSlain; world.props.glyph.material.color.set(on ? '#c9f2ff' : '#8397b8'); if (on) { fx.glow(R.x, 55, R.y + 10, 95, '#6fd3ff', 0.5); for (let i = 0; i < 8; i++) { const a = t * 2 + (i / 8) * TAU; fx.glow(R.x + Math.cos(a) * 44, 50 + Math.sin(t * 3 + i) * 12, R.y + Math.sin(a) * 44, 15, '#a8e8ff', 0.9); } }
    if (!sim.gateOpen()) for (let y = W.gateY0 + 40; y < W.gateY1; y += 46) { fx.seal(W.wallX - 6, 56, y, 14, 0.9); }
    for (const z of [W.gateY0, W.gateY1]) for (const s of [-24, 24]) fx.glow(W.wallX + s, 108, z, 48, '#ff9a3c', 0.4);
  }
  function drawParticles(dt) {
    for (const r of rings) { r.t += dt; const k = Math.min(1, r.t / r.life); fx.ring(r.x, r.y, Math.max(1, r.r * (1 - (1 - k) ** 3)), r.color, 1 - k, 8 * (1 - k) + 2, 3); }
    rings = rings.filter((r) => r.t < r.life); const f = Math.exp(-3 * dt);
    for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.h = Math.max(3, q.h + q.vh * dt); q.vx *= f; q.vy *= f; q.vh = q.vh * f - 60 * dt; const k = 1 - q.t / q.life; if (k > 0) fx.glow(q.x, q.h, q.y, q.size * k + 2, q.color, k); }
    parts = parts.filter((q) => q.t < q.life);
  }

  // ---------- Lớp chữ 2D phủ lên cảnh ----------
  const project = (x, height, z) => { tmp.set(x, height, z).project(camera); return { x: (tmp.x * 0.5 + 0.5) * w, y: (0.5 - tmp.y * 0.5) * h, on: tmp.z < 1 && Math.abs(tmp.x) < 1 && Math.abs(tmp.y) < 1, back: tmp.z >= 1 }; };
  function arrow(x, y, a, s, col, line) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(12, 0); c.lineTo(-8, -8); c.lineTo(-4, 0); c.lineTo(-8, 8); c.closePath(); c.fill(); if (line) { c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); } c.restore(); }
  // góc trên màn hình của hướng (dx, dy) trên mặt đất
  const screenAngle = (dx, dy) => { const q = v.turn(1, 0), f = v.turn(0, 1); return Math.atan2((dx * f.mx + dy * f.my) * Math.sin(v.pitch), dx * q.mx + dy * q.my); };
  function drawOverlay(sim, dt) {
    const p = sim.player, t = sim.time; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const low = p.hp / sim.maxHp(), g = c.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.7); g.addColorStop(0, 'rgba(6,9,20,0)'); g.addColorStop(1, low < 0.35 && !p.down ? `rgba(150,20,20,${0.45 + (0.35 - low)})` : 'rgba(6,9,20,.22)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const e of sim.enemies) {
      if (e.dummy || e.beast) continue; const el = e.def.elite, s = project(e.x, e.r * 3 + 6, e.y);
      if (s.on) { if (e.hp < e.maxHp || el) { const bw = el ? 96 : 40; c.fillStyle = 'rgba(8,10,18,.8)'; c.fillRect(s.x - bw / 2 - 1, s.y - 1, bw + 2, 7); c.fillStyle = el ? '#ff6a5a' : '#c78bff'; c.fillRect(s.x - bw / 2, s.y, (bw * Math.max(0, e.hp)) / e.maxHp, 5); } }
      else { const a = screenAngle(e.x - v.cam.x, e.y - v.cam.y), m = 46, q = Math.min((w / 2 - m) / Math.abs(Math.cos(a) || 1e-6), (h / 2 - m) / Math.abs(Math.sin(a) || 1e-6)); arrow(w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q, a, 1, el ? '#ff6a5a' : '#c78bff'); }
    }
    const label = (s, x, y, size, col, a = 1) => { c.globalAlpha = a; c.font = `700 ${size}px "Be Vietnam Pro", system-ui, sans-serif`; c.strokeStyle = 'rgba(8,10,20,.85)'; c.lineWidth = 4; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.globalAlpha = 1; };
    const ms = project(W.master.x, HEIGHT * 1.08 + 14, W.master.y); if (ms.on) label('Trưởng môn', ms.x, ms.y, 13, '#ffe7ae');
    for (const n of nums) { n.t += dt; const k = Math.min(1, n.t / 0.9), s = project(n.x, n.h + 40 * (1 - (1 - k) ** 2), n.y); if (s.on) label(n.s, s.x, s.y, n.size, n.color, k > 0.6 ? (1 - k) / 0.4 : 1); }
    nums = nums.filter((n) => n.t < 0.9);
    const goal = sim.goal(), gs = goal && project(goal.x, 30, goal.y);
    if (goal && !(gs.on && gs.x > 80 && gs.x < w - 80 && gs.y > 80 && gs.y < h - 80)) { const a = screenAngle(goal.x - p.x, goal.y - p.y), s = project(p.x, 45, p.y), q = 105 + Math.sin(t * 4) * 5; arrow(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q, a, 1.7, GOLD, true); }
    if (p.down) { c.fillStyle = `rgba(5,6,12,${0.75 * (1 - Math.max(0, p.down - 0.4) / 2)})`; c.fillRect(0, 0, w, h); }
  }

  function placeCamera(x, z, lookY, shake) {
    const j = () => (Math.random() - 0.5) * shake; tmp.set(Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), Math.cos(v.yaw) * Math.cos(v.pitch)).multiplyScalar(v.dist);
    camera.position.set(x + tmp.x + j(), Math.max(30, lookY + tmp.y + j()), z + tmp.z + j()); camera.lookAt(x + j() * 0.5, lookY, z); camera.updateMatrixWorld();
    sun.target.position.set(x, 0, z); sun.position.set(x + SUN.x, SUN.y, z + SUN.z);
  }
  const setStorm = (s, f) => { sun.intensity = 3.1 - s * 2.3 + f * 1.4; hemi.intensity = 1.35 - s * 0.35 + f * 0.9; renderer.toneMappingExposure = 1 - s * 0.12 + f * 0.18; };
  v.draw = (sim, dt) => {
    const p = sim.player, f = 1 - Math.exp(-7 * dt); now = sim.time; v.sect = sim.sectId;
    v.cam.x += (clamp(p.x, 260, W.w - 260) - v.cam.x) * f; v.cam.y += (clamp(p.y, 260, W.h - 130) - v.cam.y) * f; v.shake = Math.max(0, v.shake - dt * 26);
    // vista: lời thoại nhắc tới Đài Phong Thần thì camera ngẩng lên nhìn đài, hết lời thoại thì trở lại
    kiep += ((sim.trib ? 1 : 0) - kiep) * (calm ? 1 : 1 - Math.exp(-1.8 * dt));
    look += ((v.vista ? 1 : 0) - look) * (calm ? 1 : 1 - Math.exp(-2.6 * dt)); const keep = [v.yaw, v.pitch, v.dist], turn = Math.atan2(v.cam.x - DAI.x, v.cam.y - DAI.z) - v.yaw;
    v.pitch += (Math.min(v.pitch, 0.46) - v.pitch) * kiep; v.dist += (Math.max(v.dist, 900) - v.dist) * kiep; // độ kiếp: lùi ra và hạ thấp để thấy trọn đài và giông bão
    v.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * look; v.pitch += (0.02 - v.pitch) * look; placeCamera(v.cam.x, v.cam.y, 30 + 175 * look + 45 * kiep * (1 - look), calm || !dt ? 0 : v.shake); [v.yaw, v.pitch, v.dist] = keep; ensureCast(sim);
    // Viên mãn: đài hạ xuống, trời tối dần; đang độ kiếp thì giông bão kín trời
    const low = sim.realm === 4 ? 1 : 0; if (down < 0) down = low; down = clamp(down + Math.sign(low - down) * dt / 5, 0, 1);
    storm += ((sim.trib ? 1 : low && !sim.flags.ending && !sim.flags.survived ? 0.45 : 0) - storm) * (1 - Math.exp(-1.6 * dt)); flash = Math.max(0, flash - dt * 2.6); setStorm(storm, calm ? 0 : flash);
    world.update(now, dt || 0.016, sim.gateOpen(), camera, p.x, p.y, down, storm);
    fx.begin(camera); drawArrays(sim, now); drawThings(sim); drawMobs(sim, dt); drawHero(sim, dt); drawParticles(dt); bolts.update(dt, camera); fx.end((h * dpr) / (2 * Math.tan((camera.fov * Math.PI) / 360)));
    renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); post.render(); drawOverlay(sim, dt);
  };

  // ---------- Màn chọn phái ----------
  const stage = new THREE.Scene(), stageCam = new THREE.PerspectiveCamera(24, 1, 10, 1000), models = new Map(); stage.environment = scene.environment; stage.environmentIntensity = 0.55;
  { stage.add(new THREE.HemisphereLight('#dfe6ff', '#50506a', 1.6)); const k = new THREE.DirectionalLight('#fff0d8', 2.6); k.position.set(120, 180, 220); const b = new THREE.DirectionalLight('#8fb0ff', 2.2); b.position.set(-140, 120, -200); stage.add(k, b); }
  // Vẽ nhân vật vào góc canvas chính rồi chép sang thẻ môn phái, trước khi vẽ nền.
  v.portraits = (cards, t, dt) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, overlay.width, overlay.height); renderer.setScissorTest(true);
    for (const { canvas: cv, sect, gender, active } of cards) {
      const id = modelId(sect, gender); if (!isReady(id)) continue;
      let m = models.get(id); if (!m) { m = makeCultivator(id); m.phase = 0.35; models.set(id, m); }
      stage.add(m.root); if (active) m.phase += dt * 0.7; m.pose({ time: t, walk: 0, atk: 0, yaw: active ? Math.sin(m.phase) * 0.8 : 0.3 }, dt);
      const cw = Math.min(cv.width / dpr, w), ch = Math.min(cv.height / dpr, h); stageCam.aspect = cw / ch; stageCam.updateProjectionMatrix(); stageCam.position.set(0, HEIGHT * 0.56, 262); stageCam.lookAt(0, HEIGHT * 0.5, 0);
      renderer.setViewport(0, 0, cw, ch); renderer.setScissor(0, 0, cw, ch); renderer.setClearColor(0, 0); stage.background = new THREE.Color(active ? '#39436b' : '#2b3450'); renderer.render(stage, stageCam); m.root.removeFromParent();
      const k = cv.getContext('2d'), sw = cw * dpr, sh = ch * dpr; k.drawImage(canvas, 0, canvas.height - sh, sw, sh, 0, 0, cv.width, cv.height);
    }
    renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h);
  };
  v.title = (t) => {
    const keep = [v.yaw, v.pitch, v.dist]; v.yaw = -0.12 + Math.sin(t * 0.08) * 0.16; v.pitch = 0; v.dist = 620; placeCamera(600, 480, 195, 0); [v.yaw, v.pitch, v.dist] = keep;
    setStorm(0, 0); bolts.update(1, camera); crystals.count = 0; aura.position.set(560, 120, 640); aura.color.set(GOLD); world.update(t, 0.016, false, camera, 560, 5000);
    fx.begin(camera); const X = 560, Z = 800;
    for (let i = 0; i < 90; i++) { const k = (t * 0.07 + i * 0.618) % 1, a = i * 1.71 + k * 3, q = 330 * (1 - k) ** 1.4 + 6; fx.glow(X + Math.cos(a) * q, k * 420 + 5, Z - 260 + Math.sin(a) * q, 7 + (i % 5) * 2, i % 3 ? '#7fe8c4' : GOLD, Math.sin(k * Math.PI) * 0.9); }
    fx.seal(X, 4, Z, 215, 0.35, t * 0.1, true); fx.glow(X, 330, 100, 320, '#e0a63a', 0.35); fx.glow(DAI_TOP.x, DAI_TOP.y, DAI_TOP.z - 60, 230, '#ffb938', 0.22); fx.end((h * dpr) / (2 * Math.tan((camera.fov * Math.PI) / 360))); post.render();
  };

  v.minimap = (m, sim) => {
    const k = m.getContext('2d'), s = m.width / W.w; k.clearRect(0, 0, m.width, m.height); k.fillStyle = '#34405c'; k.fillRect(0, 0, W.wallX * s, m.height); k.fillStyle = '#2c3a31'; k.fillRect(W.wallX * s, 0, m.width, m.height);
    k.fillStyle = '#a9b3cc'; k.fillRect(W.wallX * s - 1, 0, 3, W.gateY0 * s); k.fillRect(W.wallX * s - 1, W.gateY1 * s, 3, m.height);
    const dot = (o, col, r) => { k.fillStyle = col; circle(k, o.x * s, o.y * s, r); k.fill(); };
    for (const o of sim.stones) dot(o, '#3fe0a0', 2.4); for (const e of sim.enemies) dot(e, e.dummy ? '#a8743f' : e.def.guard ? GOLD : e.def.elite ? '#ff6a5a' : '#c78bff', e.def.elite ? 5 : 3);
    seal2d(k, W.stele.x * s, W.stele.y * s, 6); const gl = sim.goal(); if (gl) { dot(gl, GOLD, 6.5); dot(gl, '#1b2338', 3.2); } if (sim.pet && !sim.riding()) dot(sim.pet, sim.sect.pet.color, 4); dot(W.master, '#fff', 3.4); dot(sim.player, '#fff', 5.5); dot(sim.player, sim.sect.color, 4);
  };
  v.resize(); return v;
};
