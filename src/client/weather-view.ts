// Weather over any map. Rain, snow and ash are two scrolling sheets, three in a blizzard, fixed to the camera, so a storm costs a few quads.
import Phaser from 'phaser';
import { isRain, weatherAt, type Weather } from '../server/weather';
import { Transients } from './transient';

type Host = Phaser.Scene & { reducedMotion: MediaQueryList };
/** Pixels per second of each sheet, its size on screen and how strong it is. */
type Sheet = { art: 'rain' | 'snow' | 'gust' | 'ash'; vx: number; vy: number; scale: number; alpha: number };
const SHEETS: Record<Weather, Sheet[]> = {
  quang: [], saobang: [],
  mua: [{ art: 'rain', vx: -150, vy: 900, scale: 1, alpha: 0.5 }, { art: 'rain', vx: -100, vy: 640, scale: 0.7, alpha: 0.32 }],
  giong: [{ art: 'rain', vx: -330, vy: 1250, scale: 1.25, alpha: 0.62 }, { art: 'rain', vx: -260, vy: 980, scale: 0.9, alpha: 0.45 }],
  tuyet: [{ art: 'snow', vx: -24, vy: 62, scale: 1, alpha: 0.85 }, { art: 'snow', vx: -12, vy: 38, scale: 0.6, alpha: 0.65 }],
  baotuyet: [{ art: 'gust', vx: -760, vy: 230, scale: 1.4, alpha: 0.9 }, { art: 'snow', vx: -330, vy: 130, scale: 1.3, alpha: 0.95 }, { art: 'snow', vx: -210, vy: 90, scale: 0.7, alpha: 0.85 }],
  trolua: [{ art: 'ash', vx: 26, vy: -44, scale: 1.5, alpha: 0.95 }, { art: 'ash', vx: 14, vy: -26, scale: 0.9, alpha: 0.8 }],
};
/** What the light of the map is multiplied by. Names and HP bars are above the light layer and keep their colour. */
export const WEATHER_TINT: Record<Weather, [number, number, number]> = {
  quang: [1, 1, 1], saobang: [0.86, 0.88, 1], mua: [0.8, 0.86, 0.95], giong: [0.62, 0.68, 0.82], tuyet: [0.94, 0.97, 1], baotuyet: [0.6, 0.71, 0.9], trolua: [0.95, 0.78, 0.7],
};
const DEPTH = 8.2, SIZE = 256; // over the light layer (8), under names (8.4)
const rnd = Phaser.Math.Between;

export class WeatherView {
  now: Weather = 'quang';
  private map = '';
  private sheets: { tile: Phaser.GameObjects.TileSprite; s: Sheet; x: number; y: number }[] = [];
  private veil?: Phaser.GameObjects.Rectangle;
  private fleeting = new Transients(); // drops, bolts and stars of the current map
  private nextFlash = 0; private nextStar = 0; private nextDrop = 0;
  private scene: Host;
  // A plain assignment, not a parameter property, so the test can load this file without a build.
  constructor(scene: Host) { this.scene = scene; }

  enter(map: string, ms: number) { this.map = map; this.set(weatherAt(map, ms)); }
  /** The scene removed everything (logout). */
  forget() { this.dropFleeting(); this.sheets = []; this.veil = undefined; this.map = ''; this.now = 'quang'; }
  /** Removes every splash, bolt and star with its tween, so none is drawn over the next map. */
  private dropFleeting() { this.fleeting.clear(o => this.scene.tweens.killTweensOf(o)); }
  /** Tweens a short effect, tracking its targets until the tween completes. */
  private fade(targets: Phaser.GameObjects.GameObject[], config: object) {
    for (const o of targets) this.fleeting.add(o);
    this.scene.tweens.add({ targets, ...config, onComplete: () => { for (const o of targets) { this.fleeting.release(o); o.destroy(); } } });
  }
  /** Returns true when the weather changed. */
  tick(ms: number) {
    const next = this.map ? weatherAt(this.map, ms) : 'quang';
    if (next === this.now) return false;
    this.set(next); return true;
  }
  update(now: number, dt: number) {
    const cam = this.scene.cameras.main, calm = this.scene.reducedMotion.matches, slow = calm ? 0.25 : 1;
    for (const l of this.sheets) { // moves with the map as well, so drops do not stick to the screen while walking
      l.x -= l.s.vx * dt * slow; l.y -= l.s.vy * dt * slow;
      l.tile.setSize(cam.width, cam.height).setTilePosition((l.x + cam.scrollX) / l.s.scale, (l.y + cam.scrollY) / l.s.scale);
    }
    if (calm) return;
    if (isRain(this.now) && now > this.nextDrop) { this.nextDrop = now + 60; this.splash(cam); }
    if (this.now === 'giong' && now > this.nextFlash) { this.nextFlash = now + rnd(6000, 14000); this.lightning(cam); }
    if (this.now === 'saobang' && now > this.nextStar) { this.nextStar = now + rnd(500, 2200); this.star(cam); }
  }

  private set(weather: Weather) {
    const { scene } = this, cam = scene.cameras.main;
    this.dropFleeting();
    for (const l of this.sheets) l.tile.destroy();
    this.veil?.destroy(); this.veil = undefined;
    this.now = weather; this.nextFlash = this.scene.time.now + 2500; this.nextStar = 0;
    this.sheets = SHEETS[weather].map(s => ({ s, x: 0, y: 0, tile: scene.add.tileSprite(0, 0, cam.width, cam.height, this.texture(s.art)).setOrigin(0).setScrollFactor(0).setDepth(DEPTH).setTileScale(s.scale).setAlpha(s.alpha) }));
    if (weather === 'baotuyet') this.veil = scene.add.rectangle(0, 0, cam.width * 2, cam.height * 2, 0xe4f0ff, 0.14).setScrollFactor(0).setDepth(DEPTH);
  }
  private texture(art: Sheet['art']) {
    const key = `weather/${art}`, { textures } = this.scene; if (textures.exists(key)) return key;
    const c = textures.createCanvas(key, SIZE, SIZE)!, g = c.context, random = new Phaser.Math.RandomDataGenerator([art]);
    const each = (n: number, draw: (x: number, y: number) => void) => { for (let i = 0; i < n; i++) { const x = random.between(0, SIZE), y = random.between(0, SIZE); for (const dx of [0, -SIZE, SIZE]) for (const dy of [0, -SIZE, SIZE]) draw(x + dx, y + dy); } };
    if (art === 'rain') each(22, (x, y) => { const l = g.createLinearGradient(x, y, x - 4, y + 24); l.addColorStop(0, 'rgba(200,226,255,0)'); l.addColorStop(1, 'rgba(222,238,255,0.9)'); g.strokeStyle = l; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 24); g.stroke(); });
    else if (art === 'gust') each(20, (x, y) => { const l = g.createLinearGradient(x, y, x + 30, y - 9); l.addColorStop(0, 'rgba(255,255,255,0.95)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = l; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y - 9); g.stroke(); });
    else each(art === 'snow' ? 34 : 16, (x, y) => { const r = 1 + (Math.abs(x * 7 + y) % 5) * 0.4; g.fillStyle = art === 'snow' ? 'rgba(255,255,255,0.95)' : r > 1.8 ? 'rgba(255,170,70,0.95)' : 'rgba(255,96,40,0.85)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    c.refresh(); return key;
  }
  private splash(cam: Phaser.Cameras.Scene2D.Camera) {
    const ring = this.scene.add.ellipse(cam.scrollX + rnd(0, cam.width), cam.scrollY + rnd(0, cam.height), 7, 3).setStrokeStyle(1, 0xdcefff, 0.7).setDepth(-1);
    this.fade([ring], { scale: 2.4, alpha: 0, duration: 380 });
  }
  /** One soft swell of light, not a strobe. */
  private lightning(cam: Phaser.Cameras.Scene2D.Camera) {
    const x = rnd(80, cam.width - 80), g = this.scene.add.graphics().setScrollFactor(0).setDepth(DEPTH).setBlendMode(Phaser.BlendModes.ADD);
    const points = [new Phaser.Math.Vector2(x, 0)]; while (points.at(-1)!.y < cam.height * 0.42) { const p = points.at(-1)!; points.push(new Phaser.Math.Vector2(p.x + rnd(-34, 34), p.y + rnd(26, 52))); }
    for (const [w, c, a] of [[9, 0x6f8cff, 0.22], [2.5, 0xe8f0ff, 0.95]]) g.lineStyle(w, c, a).strokePoints(points);
    const glow = this.scene.add.rectangle(0, 0, cam.width * 2, cam.height * 2, 0xbfd0ff, 0.14).setScrollFactor(0).setDepth(DEPTH);
    this.fade([g, glow], { alpha: 0, duration: 520, ease: 'Quad.In' });
  }
  private star(cam: Phaser.Cameras.Scene2D.Camera) {
    const x = rnd(cam.width * 0.2, cam.width * 1.1), y = rnd(-40, cam.height * 0.35), length = rnd(90, 190), g = this.scene.add.graphics({ x, y }).setScrollFactor(0).setDepth(DEPTH).setBlendMode(Phaser.BlendModes.ADD);
    g.fillGradientStyle(0xffffff, 0x9fc4ff, 0xffffff, 0x9fc4ff, 0.95, 0, 0.95, 0).fillRect(0, -1.2, length, 2.4).fillStyle(0xffffff, 1).fillCircle(0, 0, 2.6).fillStyle(0xbfe0ff, 0.35).fillCircle(0, 0, 7).setRotation(-0.5);
    this.fleeting.add(g);
    this.scene.tweens.add({ targets: g, x: x - 520, y: y + 284, duration: 1100, ease: 'Quad.In' });
    this.scene.tweens.add({ targets: g, alpha: 0, delay: 700, duration: 400, onComplete: () => { this.fleeting.release(g); g.destroy(); } });
  }
}
