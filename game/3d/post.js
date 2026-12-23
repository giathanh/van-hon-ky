// Hậu kỳ: bloom cho phép thuật, tone mapping rồi chỉnh màu. Chất lượng "thap" vẽ thẳng ra canvas.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const GRADE = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  // bóng ngả lam, vùng sáng ngả vàng, tăng bão hòa nhẹ, tối góc
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 u; void main(){ vec3 c = texture2D(tDiffuse, u).rgb; float l = dot(c, vec3(.2126,.7152,.0722));
    c = mix(vec3(l), c, 1.14); c += mix(vec3(-.008,.002,.028), vec3(.026,.010,-.022), smoothstep(.1, .8, l)); c = mix(c, c*c*(3.-2.*c), .22);
    vec2 q = u - .5; c *= 1. - dot(q, q) * .42; gl_FragColor = vec4(c, 1.); }`,
};

export function createPost(renderer, scene, camera) {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 }), composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.34, 0.5, 1.05), hp = bloom.materialHighPassFilter, read = 'vec4 texel = texture2D( tDiffuse, vUv );';
  // Một điểm ảnh NaN/vô cực sẽ bị bloom loang ra đen cả màn hình, nên lọc ngay từ bước đầu.
  if (!hp.fragmentShader.includes(read)) console.warn('Shader bloom của three.js đã đổi, bộ lọc NaN không còn tác dụng');
  hp.fragmentShader = hp.fragmentShader.replace(read, read + ' if (any(isnan(texel)) || any(isinf(texel))) texel = vec4(0.); texel = min(texel, vec4(40.));');
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(new ShaderPass(GRADE));
  return {
    on: true,
    resize(w, h, dpr) { composer.setPixelRatio(dpr); composer.setSize(w, h); },
    render() { if (this.on) composer.render(); else renderer.render(scene, camera); },
  };
}
