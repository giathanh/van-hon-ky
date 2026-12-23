// Nhân vật chính: nạp GLB từ game/dist/models, tự gắn xương rồi tạo dáng bằng code.
// Model Tripo là mesh tĩnh (không xương, không animation), mặt hướng +Z, cao đúng 1 đơn vị, chân ở y = 0.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { rimLight } from './style.js';

export const HEIGHT = 98;
const SECT_FILE = { phap: 'phap-tong', phu: 'phu-chu-cac' };
export const modelId = (sect, gender) => `${SECT_FILE[sect]}-${gender}`;
// Vạt tóc nằm sau mốc z này thì không đi theo tay.
const HAIR_Z = { 'phap-tong-nam': -0.02, 'phap-tong-nu': -0.02, 'phu-chu-cac-nam': -0.085, 'phu-chu-cac-nu': -0.06 };

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache = new Map(), ready = new Map();
const CROSSED = new Set(['phap-tong-nu']);
const smooth = THREE.MathUtils.smoothstep, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;

export function loadModel(id) {
  if (!cache.has(id)) {
    const job = (async () => {
      if (!globalThis.PT_MODELS?.[id]) await new Promise((ok, no) => {
        const s = document.createElement('script'); s.src = `game/dist/models/${id}.js`; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(`Không tải được ${id}`)); }; document.head.append(s);
      });
      const bytes = Uint8Array.from(atob(globalThis.PT_MODELS[id]), (c) => c.charCodeAt(0)); delete globalThis.PT_MODELS[id];
      const gltf = await loader.parseAsync(bytes.buffer, '');
      let mesh; gltf.scene.updateMatrixWorld(true); gltf.scene.traverse((o) => { if (o.isMesh) mesh = o; });
      const model = rig(mesh, id); ready.set(id, model); return model;
    })();
    cache.set(id, job); job.catch(() => cache.delete(id));
  }
  return cache.get(id);
}
export const isReady = (id) => ready.has(id);

const B = { hips: 0, chest: 1, head: 2, hair: 3, armR: 4, armL: 5, thighR: 6, thighL: 7, shinR: 8, shinL: 9, cape: 10 };
function rig(mesh, id) {
  // Bỏ lượng tử hóa của meshopt để tính trọng số trên tọa độ thật.
  const src = mesh.geometry, geo = new THREE.BufferGeometry(), n = src.attributes.position.count, pos = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(src.attributes.position, i).applyMatrix4(mesh.matrixWorld); v.toArray(pos, i * 3); }
  const nor = new Float32Array(n * 3), nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(src.attributes.normal, i).applyMatrix3(nm).normalize(); v.toArray(nor, i * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', src.attributes.uv); geo.setIndex(src.index);

  // Vị trí bàn chân đo từ lưới.
  const foot = [{ x: 0, z: 0, n: 0 }, { x: 0, z: 0, n: 0 }];
  for (let i = 0; i < n; i++) if (pos[i * 3 + 1] > 0.08 && pos[i * 3 + 1] < 0.14) { const f = foot[pos[i * 3] < 0 ? 0 : 1]; f.x += pos[i * 3]; f.z += pos[i * 3 + 2]; f.n++; }
  for (const f of foot) { f.x /= f.n || 1; f.z /= f.n || 1; }

  const HIP = 0.5, KNEE = 0.28, hipX = 0.045;
  // Trục chân theo độ cao. Mặc định là đường thẳng hông - bàn chân; model đứng chéo chân thì lần theo từng lát cắt từ đùi xuống.
  const axis = (s, y) => { const k = clamp((HIP - y) / (HIP - 0.1), 0, 1); return [lerp(s ? hipX : -hipX, foot[s].x, k), foot[s].z * k]; };
  const STEP = 0.02, slices = [];
  if (CROSSED.has(id)) {
    let c = [[-hipX, 0], [hipX, 0]];
    for (let top = 0.44; top > 0; top -= STEP) {
      const acc = [[0, 0, 0], [0, 0, 0]];
      for (let i = 0; i < n; i++) { const y = pos[i * 3 + 1]; if (y > top || y <= top - STEP) continue; const x = pos[i * 3], z = pos[i * 3 + 2], d = c.map(([a, b]) => Math.hypot(x - a, z - b)), s = d[0] < d[1] ? 0 : 1; if (d[s] < 0.06) { acc[s][0] += x; acc[s][1] += z; acc[s][2]++; } }
      c = c.map((o, s) => (acc[s][2] ? [lerp(o[0], acc[s][0] / acc[s][2], 0.7), lerp(o[1], acc[s][1] / acc[s][2], 0.7)] : o)); slices.push(c);
    }
  }
  const legAt = (s, y) => (slices.length && y < 0.44 ? slices[clamp(Math.floor((0.44 - y) / STEP), 0, slices.length - 1)][s] : axis(s, y));
  const knee = [legAt(0, KNEE), legAt(1, KNEE)];
  const hairZ = HAIR_Z[id], idx = new Uint16Array(n * 4), wgt = new Float32Array(n * 4), w = new Float32Array(11);
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ax = Math.abs(x); let side = x < 0 ? 0 : 1; w.fill(0);
    if (y < HIP + 0.04) {
      const [d0, d1] = [0, 1].map((s) => { const [lx, lz] = legAt(s, y); return Math.hypot(x - lx, z - lz); }); if (slices.length) side = d0 < d1 ? 0 : 1;
      // dưới mắt cá chỉ có giày: mũi và gót xa trục chân vẫn phải theo cẳng chân
      const leg = Math.max(1 - smooth(side ? d1 : d0, 0.042, 0.075), 1 - smooth(y, 0.08, 0.115)), low = 1 - smooth(y, HIP - 0.13, HIP + 0.04);
      // chân thật: theo đùi rồi cẳng; vạt áo: chỉ theo đùi một phần cho mềm
      const shin = 1 - smooth(y, KNEE - 0.035, KNEE + 0.035);
      w[side ? B.thighL : B.thighR] += leg * low * (1 - shin); w[side ? B.shinL : B.shinR] += leg * low * shin;
      const cloth = (1 - leg) * low, back = smooth(-z, 0.03, 0.09), mix = smooth(x, -0.07, 0.07);
      w[B.cape] += cloth * back; w[B.thighL] += cloth * (1 - back) * 0.6 * mix; w[B.thighR] += cloth * (1 - back) * 0.6 * (1 - mix); w[B.hips] += cloth * (1 - back) * 0.4 + (1 - low);
    } else {
      const head = smooth(y, 0.815, 0.86), up = smooth(y, HIP, 0.62);
      w[B.head] = head; w[B.chest] = (1 - head) * up; w[B.hips] = (1 - head) * (1 - up);
    }
    if (y > 0.36) {
      side = x < 0 ? 0 : 1;
      const edge = y > 0.8 ? lerp(0.095, 0.15, smooth(y, 0.8, 0.86)) : y > 0.55 ? lerp(0.118, 0.095, (y - 0.55) / 0.25) : lerp(0.17, 0.118, clamp((y - 0.38) / 0.17, 0, 1));
      const arm = smooth(ax, edge - 0.02, edge + 0.04) * smooth(y, 0.36, 0.43) * smooth(z, hairZ - 0.03, hairZ + 0.01);
      const hair = (1 - arm) * smooth(-z, 0.05, 0.1) * smooth(y, 0.45, 0.55) * (1 - smooth(y, 0.8, 0.95));
      for (let b = 0; b < 11; b++) w[b] *= (1 - arm) * (1 - hair);
      w[side ? B.armL : B.armR] += arm; w[B.hair] += hair;
    }
    let sum = 0;
    for (let s = 0; s < 4; s++) { let m = 0; for (let b = 1; b < 11; b++) if (w[b] > w[m]) m = b; idx[i * 4 + s] = m; wgt[i * 4 + s] = w[m]; sum += w[m]; w[m] = 0; }
    for (let s = 0; s < 4; s++) wgt[i * 4 + s] /= sum;
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(idx, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(wgt, 4));
  const mat = mesh.material; mat.side = THREE.DoubleSide; // tay áo, vạt áo mỏng
  for (const t of [mat.map, mat.normalMap, mat.roughnessMap]) if (t) t.anisotropy = 4;
  return { geo, mat, knee, KNEE, HIP, hipX };
}

// Một nhân vật trong cảnh. pose() nhận trạng thái luật chơi, tự làm mượt chuyển động.
export function makeCultivator(id) {
  const m = ready.get(id), bones = [], bone = (name, parent, x, y, z) => { const b = new THREE.Bone(); b.name = name; b.userData.at = new THREE.Vector3(x, y, z); b.position.set(x, y, z); if (parent) { b.position.sub(parent.userData.at); parent.add(b); } bones.push(b); return b; };
  const hips = bone('hips', null, 0, m.HIP, 0), chest = bone('chest', hips, 0, 0.58, 0), head = bone('head', chest, 0, 0.83, 0), hair = bone('hair', head, 0, 0.86, -0.04);
  const armR = bone('armR', chest, -0.085, 0.775, 0), armL = bone('armL', chest, 0.085, 0.775, 0);
  const thighR = bone('thighR', hips, -m.hipX, m.HIP, 0), thighL = bone('thighL', hips, m.hipX, m.HIP, 0);
  const [kR, kL] = m.knee, shinR = bone('shinR', thighR, kR[0], m.KNEE, kR[1]), shinL = bone('shinL', thighL, kL[0], m.KNEE, kL[1]);
  const cape = bone('cape', hips, 0, m.HIP, -0.03);
  const mat = rimLight(m.mat.clone(), 1.1), mesh = new THREE.SkinnedMesh(m.geo, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  mesh.add(hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones));
  const root = new THREE.Group(), tilt = new THREE.Group(); tilt.add(mesh); root.add(tilt); mesh.scale.setScalar(HEIGHT);
  const s = { run: 0, med: 0, ride: 0, down: 0, atk: 0, yaw: 0 };
  return {
    root, mat, state: s,
    dispose() { root.removeFromParent(); mat.dispose(); mesh.skeleton.dispose(); },
    // o: {moving, walk, atk 0..1, med, ride, down, time, yaw, lift}
    pose(o, dt) {
      const go = (k, to, sp) => { s[k] += (to - s[k]) * (1 - Math.exp(-sp * dt)); return s[k]; }, t = o.time;
      const run = go('run', o.moving && !o.ride ? 1 : 0, 12), med = go('med', o.med ? 1 : 0, 6), ride = o.ride ? 1 : 0, down = go('down', o.down ? 1 : 0, 9), atk = go('atk', o.atk, 26);
      const d = Math.atan2(Math.sin(o.yaw - s.yaw), Math.cos(o.yaw - s.yaw)); s.yaw += d * (1 - Math.exp(-14 * dt)); root.rotation.y = s.yaw;
      const sw = Math.sin(o.walk) * run, br = Math.sin(t * 2), idle = 1 - run;
      const leg = (thigh, shin, k, sg) => {
        const a = k * 0.72;
        thigh.rotation.set(-a * (a > 0 ? 1 : 0.8) - ride * 0.75 - med * 1.32, 0, sg * (ride * 0.62 + med * 0.78));
        shin.rotation.set(run * (0.25 + 0.75 * Math.max(0, Math.cos(o.walk) * -sg)) + ride * 0.95 + med * (sg > 0 ? 0.3 : 0.5), 0, -sg * med * 1.95); // tọa thiền: hai cẳng chân xếp chéo
      };
      leg(thighL, shinL, sw, 1); leg(thighR, shinR, -sw, -1);
      hips.position.y = m.HIP + Math.abs(Math.cos(o.walk)) * 0.014 * run + br * 0.002 * idle;
      hips.rotation.set(run * 0.1, sw * 0.12, 0);
      chest.rotation.set(run * 0.1 + br * 0.012 * idle + atk * 0.1, -sw * 0.2 + atk * 0.35, 0);
      head.rotation.set(-run * 0.14 + med * 0.16 + br * 0.01, sw * 0.1 - atk * 0.3, 0);
      armR.rotation.set(sw * 0.38 - atk * 1.15 - med * 0.12, atk * 0.25, -run * -0.12 + med * 0.1);
      armL.rotation.set(-sw * 0.38 + atk * 0.3 - med * 0.12, 0, run * -0.12 - med * 0.1);
      hair.rotation.set(run * 0.35 + Math.sin(t * 2.6) * 0.04 + Math.sin(o.walk * 2) * 0.06 * run + med * 0.08, 0, Math.sin(t * 1.7) * 0.05 + sw * 0.08);
      cape.rotation.set(run * 0.32 + Math.sin(t * 2.2) * 0.035 + Math.sin(o.walk * 2) * 0.07 * run + med * 0.12, 0, Math.sin(t * 1.5) * 0.03 + sw * 0.06);
      tilt.rotation.x = -down * 1.5; tilt.position.y = down * 9 + med * (br * 3 - 23) + (o.lift || 0);
    },
  };
}
