// Chất liệu dùng chung: thêm vân bề mặt, rêu, tối dần sát đất và viền sáng vào MeshStandardMaterial.
import * as THREE from 'three';

// Nhiễu 3 quãng tính sẵn vào texture 3D lặp được: mỗi lần lấy mẫu chỉ tốn một lượt đọc, có mipmap nên ở xa không nhấp nháy.
const SIZE = 64;
function noiseTexture() {
  const data = new Uint8Array(SIZE ** 3), sum = new Float32Array(SIZE ** 3); let seed = 20261;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [cells, amp] of [[16, 0.55], [32, 0.3], [64, 0.15]]) {
    const L = Float32Array.from({ length: cells ** 3 }, rnd), at = (x, y, z) => L[((z % cells) * cells + (y % cells)) * cells + (x % cells)], k = SIZE / cells, mix = (a, b, t) => a + (b - a) * t;
    for (let z = 0, i = 0; z < SIZE; z++) for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++, i++) {
      const X = Math.floor(x / k), Y = Math.floor(y / k), Z = Math.floor(z / k), [u, v, w] = [x / k - X, y / k - Y, z / k - Z].map((f) => f * f * (3 - 2 * f));
      sum[i] += amp * mix(mix(mix(at(X, Y, Z), at(X + 1, Y, Z), u), mix(at(X, Y + 1, Z), at(X + 1, Y + 1, Z), u), v), mix(mix(at(X, Y, Z + 1), at(X + 1, Y, Z + 1), u), mix(at(X, Y + 1, Z + 1), at(X + 1, Y + 1, Z + 1), u), v), w);
    }
  }
  for (let i = 0; i < data.length; i++) data[i] = sum[i] * 255;
  const t = new THREE.Data3DTexture(data, SIZE, SIZE, SIZE); t.format = THREE.RedFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export const uNoise = { value: noiseTexture() };
export const NOISE = 'uniform highp sampler3D uNoise; float fbm3(vec3 p){ return texture(uNoise, p / 16.).r; }\n';
const n = (x) => Number(x).toFixed(4), vec = (hex) => { const c = new THREE.Color(hex); return `vec3(${n(c.r)},${n(c.g)},${n(c.b)})`; };

// grain: độ loang màu; scale: tần số vân; bump: độ gồ ghề; moss: lượng rêu ở mặt ngửa; contact: tối dần sát đất.
// Vân tính theo tọa độ thế giới nên chỉ dùng cho vật đứng yên; vật di chuyển thì để grain = 0.
export function surface(mat, { grain = 0.3, scale = 0.035, bump = 1.2, moss = 0, mossColor = '#56713a', contact = 0.45, rim = 0, rimColor = '#ffe2b0' } = {}) {
  mat.onBeforeCompile = (s) => {
    if (grain) s.uniforms.uNoise = uNoise;
    s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq;
      #endif
      vWp = (modelMatrix * wq).xyz;`);
    let f = 'varying vec3 vWp;\n' + (grain ? NOISE : '') + s.fragmentShader;
    if (grain) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 wn = inverseTransformDirection(normal, viewMatrix);
        float n1 = fbm3(vWp * ${n(scale)}), n2 = fbm3(vWp * ${n(scale * 6)});
        diffuseColor.rgb *= 1. + ${n(grain)} * ((n1 - .5) * 1.8 + (n2 - .5) * 1.2);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${vec(mossColor)} * (.6 + n2 * .8), ${n(moss)} * smoothstep(.45, .85, wn.y + (n1 - .5) * 1.1));
        diffuseColor.rgb *= mix(${n(1 - contact)}, 1., smoothstep(0., 46., vWp.y));
        vec3 px = dFdx(vWp), py = dFdy(vWp), r1 = cross(py, wn), r2 = cross(wn, px); float det = dot(px, r1), hh = n2 * ${n(bump / scale / 12)};
        vec3 g = sign(det) * (dFdx(hh) * r1 + dFdy(hh) * r2);
        normal = normalize((viewMatrix * vec4(normalize(abs(det) * wn - g + 1e-6 * wn), 0.)).xyz); }`);
    if (rim) f = f.replace('#include <opaque_fragment>', `{ float rf = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.);
        outgoingLight += ${vec(rimColor)} * rf * ${n(rim)} * (.35 + diffuseColor.rgb) * (.55 + .45 * normal.y); }
      #include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  const key = JSON.stringify([grain, scale, bump, moss, mossColor, contact, rim, rimColor]);
  mat.customProgramCacheKey = () => key;
  return mat;
}
export const rimLight = (mat, rim = 0.9, rimColor = '#ffe2b0') => surface(mat, { grain: 0, rim, rimColor });
