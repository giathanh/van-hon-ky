// Bầu trời, mây núi, sương sát đất và cánh hoa. Tất cả chạy trong shader, CPU chỉ cập nhật thời gian.
import * as THREE from 'three';
import { NOISE, uNoise } from './style.js';
import { seeded } from './textures.js';

export const FOG = '#b4c6d6', SUN = new THREE.Vector3(-560, 760, 300);
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
const PT = globalThis.PT, W = PT.WORLD;

export function buildSky(scene, calm) {
  const t = { value: 0 }, st = { value: 0 }, calmFog = new THREE.Color(FOG), stormFog = new THREE.Color('#3b3a5c'), fog = { value: new THREE.Color(FOG) }, r = seeded(311);

  // ---- Vòm trời ----
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4600, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t, st, fogC: fog, uNoise },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t, st; uniform vec3 fogC; varying vec3 d; ${NOISE}
      void main(){ vec3 v = normalize(d); float y = max(v.y, 0.);
        vec3 c = mix(fogC, vec3(.30,.50,.78), smoothstep(.0, .34, y)); c = mix(c, vec3(.10,.24,.52), smoothstep(.3, .9, y));
        float s = max(0., dot(v, normalize(vec3(-.45, .24, -.86)))); c += vec3(1., .66, .34) * (pow(s, 7.) * .4 + pow(s, 60.) * .5 + pow(s, 900.) * 3.);
        vec2 q = v.xz / (y + .22); float k = fbm3(vec3(q * 1.6 + t * .008, t * .012)); k = smoothstep(.46, .78, k) * smoothstep(.02, .16, y);
        c = mix(c, vec3(1., .95, .88) + vec3(.3,.16,.02) * pow(s, 4.), k * .85);
        float sw = fbm3(vec3(q * 2.2 + t * .05, t * .06)); c = mix(c, mix(vec3(.05, .045, .12), vec3(.30, .26, .46), smoothstep(.35, .75, sw)), st * .92); gl_FragColor = vec4(c, 1.);${OUT}`,
  }));
  dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);

  // ---- Dải mây vắt ngang núi ----
  const quad = (n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; return g; };
  const clouds = [];
  for (let i = 0; i < 26; i++) clouds.push([r() * (W.w + 1000) - 500, 60 + r() * 190, -170 - r() * 620, 330 + r() * 380, 60 + r() * 70]);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) clouds.push([s < 0 ? -300 - r() * 260 : W.w + 300 + r() * 260, 50 + r() * 150, i * 210 + r() * 90, 260 + r() * 240, 55 + r() * 50]);
  const cg = quad(clouds.length); cg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(clouds.flatMap((c) => c.slice(0, 3))), 3)); cg.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(clouds.flatMap((c) => c.slice(3))), 2));
  const cloudMesh = new THREE.Mesh(cg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t, st, uNoise },
    vertexShader: `attribute vec3 iP; attribute vec2 iS; uniform float t; varying vec2 u; varying float id;
      void main(){ u = position.xy; id = iP.x; vec3 p = iP; p.x += sin(t * .03 + iP.z) * 60.; vec4 m = viewMatrix * vec4(p, 1.); m.xy += position.xy * iS; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float t, st; varying vec2 u; varying float id; ${NOISE}
      void main(){ float k = fbm3(vec3(u * vec2(2.6, 1.3) + id, t * .05)); float a = smoothstep(1., .1, length(u)) * smoothstep(.28, .72, k + (1. - length(u)) * .22);
        gl_FragColor = vec4(mix(vec3(.66,.75,.86), vec3(1.,.97,.92), smoothstep(-.5, .6, u.y + k - .5)) * mix(vec3(1.), vec3(.34, .32, .52), st), a * .72);${OUT}`,
  }));
  cloudMesh.frustumCulled = false; cloudMesh.renderOrder = 1; scene.add(cloudMesh);

  // ---- Sương sát đất ở rìa núi ----
  const mist = new THREE.Mesh(new THREE.PlaneGeometry(W.w - W.wallX, W.h + 300).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t, uNoise },
    vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t; varying vec3 p; ${NOISE}
      void main(){ float k = fbm3(vec3(p.x * .0042 - t * .05, t * .035, p.z * .006)); float a = smoothstep(.46, .82, k) * smoothstep(${W.wallX}., ${W.wallX + 160}., p.x) * .5; gl_FragColor = vec4(.74, .80, .88, a);${OUT}`,
  }));
  mist.position.set((W.w + W.wallX) / 2, 9, W.h / 2); mist.renderOrder = 1; scene.add(mist);

  // ---- Cánh hoa bay quanh camera ----
  const N = 240, pg = quad(N), seed = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) seed[i] = r(); pg.setAttribute('iR', new THREE.InstancedBufferAttribute(seed, 4));
  const center = { value: new THREE.Vector3() };
  const petals = new THREE.Mesh(pg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t, c: center },
    vertexShader: `attribute vec4 iR; uniform float t; uniform vec3 c; varying vec2 u; varying float k;
      void main(){ u = position.xy; k = iR.w; vec3 B = vec3(1500., 300., 1300.), p = iR.xyz * B + vec3(t * (26. + iR.w * 22.), -t * (15. + iR.w * 13.), t * 9.); p.x += sin(t * 1.1 + iR.w * 40.) * 16.;
        p.xz = mod(p.xz - c.xz + B.xz * .5, B.xz) + c.xz - B.xz * .5; p.y = mod(p.y, B.y);
        float a = t * (1.2 + iR.w * 2.) + iR.x * 40., b = t * 1.7 + iR.y * 40.; vec3 q = vec3(position.x * 2.5, position.y * 1.6, 0.); q.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.yz; q.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xz;
        gl_Position = projectionMatrix * viewMatrix * vec4(p + q * (.7 + iR.z * .6), 1.); }`,
    fragmentShader: `varying vec2 u; varying float k; void main(){ float d = length(vec2(u.x, u.y * (1.15 + u.x * .35))); if (d > 1.) discard; gl_FragColor = vec4(mix(vec3(.86,.22,.36), vec3(.95,.48,.58), k), .9);${OUT}`,
  }));
  petals.frustumCulled = false; petals.renderOrder = 2; petals.visible = !calm; scene.add(petals);

  return { storm(k) { st.value = k; fog.value.lerpColors(calmFog, stormFog, k); scene.fog.color.copy(fog.value); }, update(time, camera, x, z) { t.value = time; dome.position.copy(camera.position); center.value.set(x, 0, z); } };
}
