// Life in Sơn Thôn: people on their daily walk, smoke over the kitchens, a boat and fish on the pond, cranes and sword riders above.
// Where people are comes from village-life.ts and the world clock, so every player sees the same person in the same place.
import Phaser from 'phaser';
import { HOUSES, NEIGHBOURS, VILLAGERS, isMealTime, whereIs, type Person } from '../server/village-life';
import { isRain, weatherAt } from '../server/weather';
import { hourAt } from '../server/world-clock';
import type { Animator } from './animator';
import type { Actor, Pond } from './lighting';
import { FOOT, depthAt } from './fx';

type Img = Phaser.GameObjects.Image;
type Host = Phaser.Scene & { reducedMotion: MediaQueryList; animator: Animator; lazyImg(x: number, y: number, key: string): Img };
/** The picture of a person, and the name, icon and mark that float over them. */
export type Body = { img: Img; tag?: Phaser.GameObjects.Container };
type Figure = Body & { who: Person; x: number; y: number };
type Flyer = { box: Phaser.GameObjects.Container; from: number; until: number; path: (t: number) => { x: number; y: number }; height: number; shade: Phaser.GameObjects.Ellipse; act?: (now: number, box: Phaser.GameObjects.Container, t: number) => void };

const SKY_DEPTH = 7.6; // above roofs and riders, below the light layer (8), so dusk colours them too
const SCALE = 0.34, CRANES = ['life/crane-0', 'life/crane-1', 'life/crane-2', 'life/crane-3'];
const PUFF = 'life/puff';

export class VillageView {
  private people: Figure[] = [];
  private flyers: Flyer[] = [];
  private loose = new Set<Phaser.GameObjects.GameObject>();
  private boat?: { box: Phaser.GameObjects.Container; img: Img };
  private pond?: Pond;
  private nextPuff = 0; private nextFish = 0; private nextCranes = 0; private nextRider = 0;
  constructor(private scene: Host) {}

  /** `bodies` are the people of the room, drawn by the scene; the nameless ones are added here. */
  enter(bodies: Map<string, Body>, pond: Pond) {
    const { scene } = this;
    this.pond = pond; this.nextPuff = this.nextFish = 0;
    this.nextCranes = scene.time.now + 3500; this.nextRider = scene.time.now + 9000;
    for (const who of NEIGHBOURS) { const b = bodies.get(who.id); if (b) this.people.push({ ...b, who, x: b.img.x, y: b.img.y }); }
    for (const who of VILLAGERS) {
      const img = this.keep(scene.lazyImg(0, 0, who.art).setScale(SCALE).setVisible(false));
      this.people.push({ img, who, x: 0, y: 0 });
    }
    const img = scene.lazyImg(0, 0, 'life/boat').setScale(0.62);
    this.boat = { img, box: this.keep(scene.add.container(0, 0, [scene.add.ellipse(2, 24, 92, 20, 0x0d3b52, 0.35), img])) };
  }
  leave() {
    for (const o of this.loose) { this.scene.tweens.killTweensOf(o); o.destroy(); }
    this.loose.clear(); this.people = []; this.flyers = []; this.boat = undefined; this.pond = undefined;
  }
  /** `held` is the person our player talks with: they wait until the talk is over. */
  update(ms: number, now: number, dt: number, held: string) {
    if (!this.pond) return;
    const hour = hourAt(ms), weather = weatherAt('village', ms), day = hour > 5.5 && hour < 18.75, calm = this.scene.reducedMotion.matches;
    this.walk(ms, now, dt, held);
    this.row(now, day && weather !== 'giong');
    this.soar(now);
    if (calm) return;
    if (now > this.nextPuff) { this.nextPuff = now + 420; if (isMealTime(hour)) this.smoke(); }
    if (now > this.nextFish) { this.nextFish = now + (isRain(weather) ? 1600 : 4200) + Math.random() * 2500; this.fish(); }
    if (now > this.nextCranes) { this.nextCranes = now + 32_000; if (day && !isRain(weather)) this.cranes(now); }
    if (now > this.nextRider) { this.nextRider = now + 41_000; if (weather !== 'giong') this.rider(now); }
  }
  /** For the shadows that follow moving figures. */
  addActors(actors: Map<object, Actor>) {
    for (const p of this.people) actors.set(p.who, { body: p.img, x: p.img.x, feet: p.img.y + FOOT, visible: p.img.visible });
  }

  private keep<T extends Phaser.GameObjects.GameObject>(o: T) { this.loose.add(o); return o; }
  private drop(o: Phaser.GameObjects.GameObject) { this.loose.delete(o); o.destroy(); }
  private walk(ms: number, now: number, dt: number, held: string) {
    for (const p of this.people) {
      const at = whereIs(p.who, ms), far = Math.hypot(at.x - p.x, at.y - p.y), wait = held === p.who.id;
      if (!wait) { // after a talk they hurry to catch up instead of jumping
        const step = far > 420 || !p.x ? 1 : Math.min(1, 150 * dt / Math.max(far, 0.01));
        p.x += (at.x - p.x) * step; p.y += (at.y - p.y) * step;
      }
      const moving = !wait && (at.moving || far > 4), seed = p.who.id.length * 137;
      this.scene.animator.play(p.img, p.who.art, moving ? 'walk' : 'idle', now + seed, at.way);
      p.img.setPosition(p.x, p.y).setDepth(depthAt(p.y));
      p.tag?.setPosition(p.x, p.y);
      if (p.tag) continue;
      const alpha = Phaser.Math.Clamp(p.img.alpha + (at.hidden ? -2 : 2) * dt, 0, 1); // through the door
      p.img.setAlpha(alpha).setVisible(alpha > 0.02);
    }
  }
  /** One slow round of the pond, close to its rim so the lotus stays in view. At night and in a storm the boat lies ashore. */
  private row(now: number, out: boolean) {
    const { boat, pond } = this; if (!boat || !pond) return;
    const [x, y, a, b] = pond, turn = now / 16_000, still = !out || this.scene.reducedMotion.matches, t = still ? 2.9 : turn;
    const at = { x: x - 10 + Math.cos(t) * a * 0.5, y: y - 12 + Math.sin(t) * b * 0.42 };
    boat.box.setPosition(at.x, at.y).setDepth(depthAt(at.y - FOOT - 30));
    boat.img.setFlipX(Math.sin(t) < 0).setRotation(still ? 0 : Math.sin(now / 700) * 0.03); // the bow of the art points left
    boat.box.setAlpha(out ? 1 : 0.9);
  }
  private puffs() {
    const { textures } = this.scene; if (textures.exists(PUFF)) return;
    const c = textures.createCanvas(PUFF, 48, 48)!, g = c.context;
    for (const [x, y, r] of [[24, 26, 18], [16, 22, 12], [32, 20, 13]]) {
      const soft = g.createRadialGradient(x, y, 0, x, y, r); soft.addColorStop(0, 'rgba(255,255,255,0.55)'); soft.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = soft; g.fillRect(0, 0, 48, 48);
    }
    c.refresh();
  }
  private smoke() {
    this.puffs();
    for (const { chimney: [x, y] } of Object.values(HOUSES)) {
      const puff = this.keep(this.scene.add.image(x + Math.random() * 6 - 3, y, PUFF).setDepth(7.2).setScale(0.4).setAlpha(0.95).setTint(0xe8e4dc));
      this.scene.tweens.add({ targets: puff, x: x + 34 + Math.random() * 26, y: y - 120 - Math.random() * 30, scale: 1.5, alpha: 0, angle: 60, duration: 4200, ease: 'Sine.Out', onComplete: () => this.drop(puff) });
    }
  }
  private ripple(x: number, y: number) {
    const ring = this.keep(this.scene.add.ellipse(x, y, 12, 6).setStrokeStyle(1.5, 0xe6f7ff, 0.8).setDepth(-1.2));
    this.scene.tweens.add({ targets: ring, scale: 3.4, alpha: 0, duration: 900, onComplete: () => this.drop(ring) });
  }
  private fish() {
    const [px, py, a, b] = this.pond!, t = Math.random() * 6.3, r = 0.3 + Math.random() * 0.4;
    const x = px + Math.cos(t) * a * r, y = py + Math.sin(t) * b * r, way = Math.random() < 0.5 ? -1 : 1;
    const g = this.scene.add.graphics(); // a small carp: body, tail, belly
    g.fillStyle(0xe8743a).fillEllipse(0, 0, 17, 7).fillTriangle(-7, 0, -13, -5, -13, 5).fillStyle(0xfff0dc).fillEllipse(1, 1.5, 11, 3).fillStyle(0x20140e).fillRect(5, -1.5, 1.5, 1.5);
    const carp = this.keep(this.scene.add.container(x, y, [g]).setDepth(depthAt(y - FOOT) + 0.01).setScale(way, 1));
    this.ripple(x, y);
    this.scene.tweens.addCounter({ from: 0, to: 1, duration: 760, onUpdate: tw => {
      if (!carp.active) return;
      const k = tw.getValue() ?? 0; carp.setPosition(x + way * 38 * k, y - 34 * 4 * k * (1 - k)).setRotation(way * (k * 2 - 1) * 0.9);
    }, onComplete: () => { if (!carp.active) return; this.ripple(carp.x, y); this.drop(carp); } });
  }

  private fly(parts: Phaser.GameObjects.GameObject[], now: number, ms: number, height: number, path: Flyer['path'], act?: Flyer['act']) {
    const box = this.keep(this.scene.add.container(-200, -200, parts).setDepth(SKY_DEPTH)), shade = this.keep(this.scene.add.ellipse(-200, -200, 46, 14, 0x0b1420, 0.2).setDepth(-1.4));
    this.flyers.push({ box, shade, from: now, until: now + ms, height, path, act });
  }
  private soar(now: number) {
    this.flyers = this.flyers.filter(f => {
      if (now >= f.until) { this.drop(f.box); this.drop(f.shade); return false; }
      const t = (now - f.from) / (f.until - f.from), at = f.path(t);
      f.box.setPosition(at.x, at.y); f.shade.setPosition(at.x, at.y + f.height); f.act?.(now, f.box, t);
      return true;
    });
  }
  /** A loose line of cranes from right to left, as the art looks left. */
  private cranes(now: number) {
    const y0 = 180 + Math.random() * 420, count = 5;
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? 1 : -1, rank = Math.ceil(i / 2), img = this.scene.lazyImg(0, 0, CRANES[0]).setScale(0.44 - rank * 0.03), beat = 150 + i * 9;
      for (const c of CRANES) this.scene.lazyImg(-900, -900, c).destroy(); // ask for every frame before the flock is in view
      this.fly([img], now, 21_000, 150, t => ({ x: 1720 + rank * 95 - t * 2100, y: y0 + side * rank * 46 - t * 170 + Math.sin(now / 900 + t * 9 + i) * 10 }), at => {
        const glide = Math.floor(at / 2400 + i * 0.37) % 3 === 0, key = CRANES[glide ? 0 : Math.floor(at / beat + i) % CRANES.length];
        if (this.scene.textures.exists(key) && img.texture.key !== key) img.setTexture(key);
        img.setOrigin(0.5, 0.5);
      });
    }
  }
  /** A disciple of the sect on patrol: seen from the side, feet on the blade, the point of the sword leading. */
  private rider(now: number) {
    const way = Math.random() < 0.5 ? 1 : -1, y0 = 200 + Math.random() * 500, art = `${Math.random() < 0.5 ? 'char' : 'charf'}-${way > 0 ? 'right' : 'left'}-0`;
    // The art points up and to the left (150 degrees); the shift puts the middle of the blade, not the hilt, under the feet.
    const sword = this.scene.lazyImg(-way * 11, -9, 'fx-sword').setScale(0.46).setFlipX(way > 0).setAngle(way * 30);
    const body = this.scene.lazyImg(0, -36, art).setScale(0.3);
    const wake = this.scene.add.graphics(); // thin streaks of sword light that taper off behind the hilt
    for (const [y, near, far, wide, alpha] of [[2, 40, 150, 5, 0.5], [-5, 48, 104, 3, 0.4], [9, 44, 118, 3, 0.35]]) wake.fillStyle(0xa8e6ff, alpha).fillTriangle(-way * near, y - wide / 2, -way * near, y + wide / 2, -way * far, y);
    this.fly([wake, sword, body], now, 13_000, 130, t => ({ x: 800 + way * (t * 2 - 1) * 1000, y: y0 + Math.sin(t * 5) * 46 }), (at, box, t) => {
      box.setRotation(way * Math.atan(Math.cos(t * 5) * 0.115)); // nose along the path: its slope is 46 * 5 over 2000 px
      this.scene.animator.play(body, art, 'idle', at, way);
    });
  }
}
