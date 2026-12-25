// Runs the real Animator against a stub scene, long enough for the cache rules to evict.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { register } from 'tsx/esm/api';

register();
registerHooks({
  resolve: (specifier, context, next) => specifier === 'phaser'
    ? { url: 'data:text/javascript,export default {}', shortCircuit: true }
    : next(specifier, context),
});
const { Animator } = await import('../src/client/animator.ts');

class FakeImage { width = 8; height = 10; }
globalThis.HTMLImageElement = FakeImage;
globalThis.HTMLCanvasElement = class {};
const context = () => ({
  drawImage() {}, putImageData() {},
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255), width: w, height: h }),
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
});
globalThis.document = { createElement: () => ({ getContext: context }) };

/** `count` idle figures, each with its own still image. */
function crowd(count) {
  const textures = new Map(), resolvedTex = new Map();
  const images = Array.from({ length: count }, (_, i) => {
    const art = `mob-test${i}`, source = new FakeImage(), still = { key: art, getSourceImage: () => source };
    textures.set(art, still); resolvedTex.set(art, art);
    return {
      art, texture: still,
      setTexture(key) { this.texture = textures.get(key); return this; },
      setOrigin() { return this; }, setFlipX() { return this; },
    };
  });
  const animator = new Animator({
    resolvedTex, reducedMotion: { matches: false }, ensureTexture() {},
    textures: {
      get: (key) => textures.get(key),
      remove: (key) => textures.delete(key),
      createCanvas: (key) => { const made = { key, context: context(), refresh() {} }; textures.set(key, made); return made; },
    },
  });
  /** Updates from `from` to `to` ms, checking that no figure on screen ever holds a removed texture. */
  const run = (from, to, shown = images) => {
    for (let now = from; now < to; now += 16) {
      animator.tick(now);
      for (const img of shown) assert.equal(textures.get(img.texture.key), img.texture, `removed while shown: ${img.texture.key}`);
      for (const img of shown) animator.play(img, img.art, 'idle', now);
    }
  };
  return { run, images, textures };
}

test('a crowd of more figures than the still cache keeps animating', () => {
  crowd(40).run(1000, 61_000);
});

test('frames on screen survive the hard limit', () => {
  crowd(130).run(1000, 19_000);
});

test('frames on screen survive a long pause between updates', () => {
  const scene = crowd(60);
  scene.run(1000, 5000);
  scene.run(100_000, 101_000); // the tab was hidden
});
