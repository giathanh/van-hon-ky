// Hiệu ứng kiểu "vẽ lại mỗi khung hình": gọi begin(), glow()/ring()/... rồi end(). Mỗi loại chỉ tốn một draw call.
import * as THREE from 'three';

const col = new THREE.Color(), colors = new Map();
const rgb = (hex) => { let c = colors.get(hex); if (!c) { col.set(hex); colors.set(hex, (c = [col.r, col.g, col.b])); } return c; };

export function createFx(scene, talismanTex, sealTex) {
  // ---- Đốm sáng ----
  const MAX = 3000, gp = new Float32Array(MAX * 3), gc = new Float32Array(MAX * 4), gs = new Float32Array(MAX); let gn = 0;
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.BufferAttribute(gp, 3).setUsage(THREE.DynamicDrawUsage)); gg.setAttribute('aColor', new THREE.BufferAttribute(gc, 4).setUsage(THREE.DynamicDrawUsage)); gg.setAttribute('aSize', new THREE.BufferAttribute(gs, 1).setUsage(THREE.DynamicDrawUsage));
  const gm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uScale: { value: 1 } },
    vertexShader: 'attribute vec4 aColor; attribute float aSize; uniform float uScale; varying vec4 vC; void main(){ vC = aColor; vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p; vec4 q = projectionMatrix * (p + vec4(0.,0.,aSize*.45,0.)); gl_Position.z = q.z / q.w * gl_Position.w; gl_PointSize = min(aSize * uScale / -p.z, 700.); }',
    fragmentShader: 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; float a = pow(1. - d, 2.2) * 1.1; gl_FragColor = vec4(vC.rgb + a * a * .22, a * vC.a);\n#include <colorspace_fragment>\n}',
  });
  const points = new THREE.Points(gg, gm); points.frustumCulled = false; points.renderOrder = 5; scene.add(points);

  // ---- Hình phẳng sát đất: viền tròn, đĩa, dải ----
  const DM = 260, da = new Float32Array(DM * 4), db = new Float32Array(DM * 4), dc = new Float32Array(DM * 4); let dn = 0;
  const dg = new THREE.InstancedBufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); dg.setIndex([0, 1, 2, 0, 2, 3]);
  const inst = (n, arr) => dg.setAttribute(n, new THREE.InstancedBufferAttribute(arr, 4).setUsage(THREE.DynamicDrawUsage)); inst('iA', da); inst('iB', db); inst('iC', dc);
  const dm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute vec4 iA, iB, iC; varying vec2 vU; varying vec4 vC; varying vec4 vB; void main(){ vU = position.xz; vC = iC; vB = iB; vec2 q = position.xz * iB.xy; float s = sin(iA.w), c = cos(iA.w); gl_Position = projectionMatrix * modelViewMatrix * vec4(iA.x + q.x*c - q.y*s, iA.y, iA.z + q.x*s + q.y*c, 1.); }',
    // vB.z: 0 đĩa, 1 viền, 2 chữ nhật, 3 đĩa mờ dần (bóng); vB.w: bề dày viền theo đơn vị thế giới
    fragmentShader: 'varying vec2 vU; varying vec4 vC; varying vec4 vB; void main(){ float d = length(vU), a = vC.a; if (vB.z < 2.5 && vB.z > 1.5) a *= 1.; else { if (d > 1.) discard; if (vB.z > 2.5) a *= 1. - d; else if (vB.z > .5) { float w = vB.w / vB.x; a *= smoothstep(1. - w * 1.6, 1. - w, d) * (1. - smoothstep(1. - w * .3, 1., d)); } } gl_FragColor = vec4(vC.rgb, a);\n#include <colorspace_fragment>\n}',
  });
  const decals = new THREE.Mesh(dg, dm); decals.frustumCulled = false; decals.renderOrder = 2; scene.add(decals);
  const decal = (x, z, y, rot, sx, sz, type, w, color, a) => { if (dn >= DM || a <= 0) return; const c = rgb(color); da.set([x, y, z, rot], dn * 4); db.set([sx, sz, type, w], dn * 4); dc.set([c[0], c[1], c[2], a], dn * 4); dn++; };

  // ---- Tấm ảnh: lá bùa, ấn ký ----
  const o = new THREE.Object3D();
  function quads(tex, max, additive) {
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: !additive, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, alphaTest: additive ? 0 : 0.4 });
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, max); m.frustumCulled = false; m.renderOrder = additive ? 4 : 0; m.setColorAt(0, col.set('#fff')); scene.add(m); m.count = 0; return m;
  }
  const tal = quads(talismanTex, 160, false), sea = quads(sealTex, 40, true); let camera = null;
  const put = (m, x, y, z, w, h, k) => { if (m.count >= m.instanceMatrix.count) return; o.position.set(x, y, z); o.scale.set(w, h, 1); o.updateMatrix(); m.setMatrixAt(m.count, o.matrix); m.setColorAt(m.count, col.setScalar(k)); m.count++; };

  return {
    begin(cam) { camera = cam; gn = dn = 0; tal.count = sea.count = 0; },
    glow(x, y, z, r, color, a = 1) { if (gn >= MAX || a <= 0) return; const c = rgb(color); gp[gn * 3] = x; gp[gn * 3 + 1] = y; gp[gn * 3 + 2] = z; gc[gn * 4] = c[0]; gc[gn * 4 + 1] = c[1]; gc[gn * 4 + 2] = c[2]; gc[gn * 4 + 3] = a; gs[gn] = r * 2; gn++; },
    disc: (x, z, r, color, a, y = 1) => decal(x, z, y, 0, r, r, 0, 0, color, a),
    ring: (x, z, r, color, a, w = 3, y = 1.4) => decal(x, z, y, 0, r, r, 1, w, color, a),
    shade: (x, z, r, a) => decal(x, z, 0.8, 0, r, r, 3, 0, '#02040a', a),
    strip: (x, z, dir, len, half, color, a) => decal(x + Math.cos(dir) * len / 2, z + Math.sin(dir) * len / 2, 1.2, dir, len / 2, half, 2, 0, color, a),
    talisman(x, y, z, w, h, yaw = 0, tilt = 0) { o.rotation.set(tilt, yaw, 0, 'YXZ'); put(tal, x, y, z, w, h, 1); },
    seal(x, y, z, s, a = 1, spin = 0, flat = false) { if (flat) o.rotation.set(-Math.PI / 2, 0, spin); else { o.quaternion.copy(camera.quaternion); o.rotateZ(spin); } put(sea, x, y, z, s * 2, s * 2, a); },
    end(pxScale) {
      gm.uniforms.uScale.value = pxScale; gg.setDrawRange(0, gn); for (const k in gg.attributes) gg.attributes[k].needsUpdate = true;
      dg.instanceCount = dn; decals.visible = dn > 0; for (const k of ['iA', 'iB', 'iC']) dg.attributes[k].needsUpdate = true;
      for (const m of [tal, sea]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    },
  };
}
