// Shows the frames of poses.ts on Phaser images, and the small effects that belong to them.
import Phaser from 'phaser';
import { FOOT } from './fx';
import { UseLog } from './frame-cache';
import { CLIPS, bake, facing, frameAt, frameFor, framesOf, isStill, roomFor, type Pixels, type Pose } from './poses';

type Img = Phaser.GameObjects.Image;
/** What the animator needs from the scene: lazy loading of art, and the setting for less motion. */
type Host = Phaser.Scene & {
  resolvedTex: Map<string, string>; reducedMotion: MediaQueryList;
  ensureTexture(key: string): void; lazyImg(x: number, y: number, key: string): Img;
};
/** A pose that plays once, or until `until` for a pose that loops. `still`: walking ends it. */
export type Act = { pose: Pose; start: number; until: number; way: 1 | -1; still?: boolean };
export type Chore = 'fish' | 'plant' | 'pick' | 'brew';

const KEEP_MS = 20_000, CROWDED = 140, MAX_BAKED = 320, MAX_STILLS = 48; // baked frames: dropped when unused this long once CROWDED, and never more than MAX_BAKED; the same for still pixels
// With more than MAX_BAKED frames in regular use, dropped ones are baked again: memory stays bounded at the cost of extra bakes.
const BAKES_PER_TICK = 2; // about 4 ms each: a new monster fades into motion instead of stopping the game
export const SPIRIT = [0xbff3ff, 0xffffff, 0xffe9a8], GOLD = [0xffe08a, 0xfff6cf, 0xffc65a];

export class Animator {
  private stills = new Map<string, Pixels | undefined>();
  private stillUse = new UseLog(MAX_STILLS / 2, MAX_STILLS, KEEP_MS); // still source -> last time it was baked from
  private used = new UseLog(CROWDED, MAX_BAKED, KEEP_MS); // baked texture -> last time it was shown
  private met = new Set<string>(); // figures whose drawn frames were requested
  private specks = new Set<Phaser.GameObjects.Arc>();
  private bakes = 0; private now = 0;
  constructor(private scene: Host) {}

  /** Once per update, before any show(). */
  tick(now: number) {
    const last = this.now; // nothing has been shown yet this update: what the last one showed is still on screen
    this.now = now; this.bakes = BAKES_PER_TICK;
    for (const name of this.used.trim(now, last)) this.scene.textures.remove(name);
    for (const source of this.stillUse.trim(now)) this.stills.delete(source);
  }
  /** Shows a pose of the figure `art`. Until its frame is ready the image keeps what it shows now. */
  play(img: Img, art: string, pose: Pose, elapsed: number, way: 1 | -1 = 1, slow = 1) {
    if (!this.met.has(art)) { // a hurt or death frame must be here before it is needed
      this.met.add(art);
      for (const p of Object.keys(CLIPS) as Pose[]) for (const f of framesOf(art, p)) if (f.art) this.scene.ensureTexture(f.art);
    }
    const calm = this.scene.reducedMotion.matches && (pose === 'idle' || pose === 'sit');
    this.show(img, art, pose, calm ? 0 : frameAt(pose, elapsed, slow), way);
  }
  private show(img: Img, art: string, pose: Pose, i: number, way: 1 | -1) {
    const frame = frameFor(art, pose, i), key = frame.art ?? art, source = this.scene.resolvedTex.get(key);
    const side = facing(key), flip = side !== 0 && side !== way;
    const name = source && this.texture(source, pose, i, isStill(frame.shape) ? undefined : frame.shape, flip ? -way as 1 | -1 : way);
    if (!name) {
      if (!source) this.scene.ensureTexture(key);
      if (this.used.has(img.texture.key)) this.used.touch(img.texture.key, this.now); // still on screen
      return;
    }
    if (side) img.setFlipX(flip);
    if (img.texture.key === name) return;
    img.setTexture(name);
    if (name === source) { img.setOrigin(0.5); return; }
    // The middle of the still image stays where it was: the space above the head must not move the figure.
    const { height } = this.scene.textures.get(source!).getSourceImage() as { height: number }, { top } = roomFor(height);
    img.setOrigin(0.5, (top + height / 2) / (top + height));
  }
  /** Back to the still image, for a figure that leaves the screen. */
  rest(img: Img, art: string) {
    const source = this.scene.resolvedTex.get(art);
    if (source && img.texture.key !== source) img.setTexture(source).setOrigin(0.5);
  }
  private texture(source: string, pose: Pose, i: number, shape: Parameters<typeof bake>[1] | undefined, way: 1 | -1): string | undefined {
    if (!shape) return source;
    const name = `pose/${source}/${pose}-${i}${shape.lean && way < 0 ? '-l' : ''}`;
    if (!this.used.has(name)) {
      if (this.bakes <= 0) return undefined;
      const still = this.pixels(source); if (!still) return undefined;
      this.bakes--;
      const made = bake(still, shape, way), tex = this.scene.textures.createCanvas(name, made.width, made.height)!;
      const image = tex.context.createImageData(made.width, made.height); image.data.set(made.data);
      tex.context.putImageData(image, 0, 0); tex.refresh();
    }
    this.used.touch(name, this.now);
    return name;
  }
  /** Frees the copies of a dressed look that left the map. */
  forget(code: string) {
    const mine = (name: string) => name.includes(`ao|${code}|`);
    for (const name of this.used.keys()) if (mine(name)) { this.used.delete(name); this.scene.textures.remove(name); }
    for (const name of [...this.stills.keys()]) if (mine(name)) { this.stills.delete(name); this.stillUse.delete(name); }
  }
  private pixels(source: string): Pixels | undefined {
    if (this.stills.has(source)) this.stillUse.touch(source, this.now);
    else {
      const src = this.scene.textures.get(source).getSourceImage() as unknown;
      let still: Pixels | undefined;
      if (src instanceof HTMLImageElement || src instanceof HTMLCanvasElement) { // art drawn on the GPU by sprites.ts cannot be read and stays still
        const canvas = document.createElement('canvas'); canvas.width = src.width; canvas.height = src.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!; ctx.drawImage(src, 0, 0);
        still = ctx.getImageData(0, 0, src.width, src.height);
      }
      this.stills.set(source, still); this.stillUse.touch(source, this.now);
    }
    return this.stills.get(source);
  }

  /** These textures are gone: so are the frames baked from them. */
  drop(lost: Set<string>) {
    for (const name of [...this.used.keys()]) if (lost.has(name.slice(5, name.lastIndexOf('/')))) { this.used.delete(name); this.scene.textures.remove(name); }
    for (const key of lost) { this.stills.delete(key); this.stillUse.delete(key); this.met.delete(key); }
  }
  /** The map was left: what still floats belongs to the old one. */
  clear() { for (const m of this.specks) { this.scene.tweens.killTweensOf(m); m.destroy(); } this.specks.clear(); }
  /** Specks of spirit energy. They drift up, or fly to `to` when it is given. */
  motes(x: number, y: number, count: number, { colours = SPIRIT, spread = 34, delay = 0, to }: { colours?: number[]; spread?: number; delay?: number; to?: () => { x: number; y: number } } = {}) {
    const { scene } = this, rnd = Phaser.Math.FloatBetween;
    for (let i = 0; i < (scene.reducedMotion.matches ? Math.ceil(count / 3) : count); i++) {
      const mote = scene.add.circle(x + rnd(-spread, spread), y + rnd(-spread, spread) * 0.9, rnd(1.5, 3.6), colours[i % colours.length]).setDepth(16).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
      this.specks.add(mote); mote.once('destroy', () => this.specks.delete(mote));
      const x0 = mote.x, y0 = mote.y, wait = delay + i * (380 / count);
      scene.tweens.add({ targets: mote, alpha: { from: 0, to: 1 }, duration: 120, delay: wait });
      if (to) scene.tweens.addCounter({ from: 0, to: 1, duration: rnd(420, 640), delay: wait + 100, ease: 'Quad.In', onComplete: () => mote.destroy(),
        onUpdate: t => { if (!mote.active) return; const k = t.getValue()!, end = to(); mote.setPosition(x0 + (end.x - x0) * k, y0 + (end.y - y0) * k - Math.sin(k * Math.PI) * 26); } });
      else scene.tweens.add({ targets: mote, x: x0 + rnd(-26, 26), y: y0 - rnd(50, 120), alpha: 0, scale: 0.3, duration: rnd(700, 1200), delay: wait + 120, ease: 'Sine.In', onComplete: () => mote.destroy() });
    }
  }
  /** What the hands work on. Đạo Ảnh frames already show their own rod and plants. */
  prop(chore: Chore, x: number, y: number, way: 1 | -1, ms: number, depth: number) {
    const { scene } = this, feet = y + FOOT;
    if (chore === 'fish') {
      const g = scene.add.graphics().setDepth(depth), hand = { x: x + 12 * way, y: y + 22 }, tip = { x: x + 50 * way, y: y - 14 }, float = { x: x + 64 * way, y: feet + 8 };
      const start = scene.time.now, draw = () => {
        const t = scene.time.now - start, bite = t > ms * 0.7 ? Math.sin(t / 40) * 4 : Math.sin(t / 260) * 1.5;
        g.clear().lineStyle(3, 0x7a4f2a).lineBetween(hand.x, hand.y, tip.x, tip.y + bite * 0.6).lineStyle(1, 0xf4f1e6, 0.85).lineBetween(tip.x, tip.y + bite * 0.6, float.x, float.y + bite);
        g.fillStyle(0xd8402f).fillCircle(float.x, float.y + bite, 3.5).lineStyle(1.5, 0xdff4ff, 0.7).strokeEllipse(float.x, float.y + 4, 16 + t / 30 % 18, 6 + t / 80 % 7);
      };
      draw();
      const timer = scene.time.addEvent({ delay: 40, loop: true, callback: draw });
      scene.time.delayedCall(ms, () => { timer.remove(); g.destroy(); });
    } else if (chore === 'plant') {
      const herb = scene.lazyImg(x + 34 * way, feet + 4, 'herbs').setOrigin(0.5, 1).setDepth(depth).setScale(0.02);
      scene.tweens.add({ targets: herb, scale: 0.17, duration: ms * 0.7, delay: ms * 0.3, ease: 'Back.Out' });
      scene.tweens.add({ targets: herb, alpha: 0, delay: ms + 500, duration: 400, onComplete: () => herb.destroy() });
    } else if (chore === 'brew') {
      const pot = scene.lazyImg(x + 52 * way, feet + 6, 'furnace').setOrigin(0.5, 1).setDepth(depth).setScale(0.3).setAlpha(0);
      scene.tweens.add({ targets: pot, alpha: 1, duration: 180 });
      scene.tweens.add({ targets: pot, scaleX: 0.315, scaleY: 0.29, duration: 170, yoyo: true, repeat: Math.floor(ms / 340) - 1 });
      this.motes(x + 52 * way, feet - 50, 14, { colours: GOLD, spread: 14, delay: 300 });
      scene.tweens.add({ targets: pot, alpha: 0, delay: ms, duration: 300, onComplete: () => pot.destroy() });
    }
  }
}
