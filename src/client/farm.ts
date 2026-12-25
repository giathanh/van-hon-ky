// The farm map: painted ground, plots, pens and animals, and what the player can do where they stand.
import Phaser from 'phaser';
import { ANIMALS, CROPS, FERTILIZE_COST, PENS, PEN_SIZE, PLOTS, PLOT_SIZE, animalSellValue, beastStage, cropStage, expandCost, type Farm } from '../server/farm-rules';
import layout from './farm.json';
import { FARM_ART, ITEM_ART } from './farm-art';
import { BUBBLE_DEPTH, FOOT, depthAt } from './fx';
import type { Ambient } from './motion';
import { call } from './panel';
import { FarmSync, type FarmAnswer } from './farm-sync';

export type FarmAction = { label: string; path: string; body: Record<string, unknown> };
/** `primary` is what F does; without it `text` only informs. */
export type FarmSpot = { text: string; primary?: FarmAction; choices: FarmAction[] };
type Host = Phaser.Scene & {
  worldObjects: Phaser.GameObjects.GameObject[];
  ambient: Ambient<object, Phaser.Tweens.Tween>;
  lazyImg(x: number, y: number, key: string): Phaser.GameObjects.Image;
  ensureTexture(key: string, cb?: (texKey: string) => void): void;
};
type View = { look: string; objects: Phaser.GameObjects.GameObject[]; body?: Phaser.GameObjects.Image };

const GROUND = 'farm/ground';
const PATHS: [number, number, number, number][] = [ // x, y, width, height
  [110, 642, 1450, 92], [915, 330, 90, 340], [245, 710, 70, 90], [590, 710, 70, 90], [935, 710, 70, 90], [1280, 710, 70, 90], [1205, 470, 90, 200],
];
const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export class FarmView {
  private sync = new FarmSync();
  private get farm() { return this.sync.farm; }
  private seed = Object.keys(CROPS)[0];
  private views = new Map<string, View>();
  private visit = 0; // grows on every map change, so a late answer cannot draw on another map
  private ready = false;
  constructor(private scene: Host) {}

  private now() { return Date.now() + this.sync.skew; }
  /** Painted ground for the minimap, once it exists. */
  get ground() { return this.scene.textures.exists(GROUND) ? this.scene.textures.get(GROUND).getSourceImage() as HTMLCanvasElement : undefined; }

  leave() {
    this.visit++; this.ready = false; this.sync.invalidate();
    for (const key of [...this.views.keys()]) this.drop(key);
  }
  /** Another player may come next: their farm is not this one. */
  forget() { this.leave(); this.sync.reset(); this.seed = Object.keys(CROPS)[0]; }
  async enter() {
    this.leave();
    const visit = this.visit, { scene } = this;
    const [tiles] = await Promise.all([
      Promise.all(['tile3-0', 'tile3-1'].map(key => new Promise<string>(done => scene.ensureTexture(key, done)))),
      this.loadArt(),
      this.farm ? undefined : this.refresh(),
    ]);
    if (visit !== this.visit) return;
    this.paint(tiles);
    scene.worldObjects.push(scene.add.image(0, 0, GROUND).setOrigin(0).setDepth(-3));
    for (const [key, x, footY, scale] of layout.scenery as [string, number, number, number][])
      scene.worldObjects.push(scene.lazyImg(x, footY, key).setOrigin(0.5, 1).setScale(scale).setDepth(depthAt(footY - FOOT)).setData('cover', true));
    for (const [name, pen] of Object.entries(PENS)) this.fence(name, pen);
    this.ready = true;
    this.draw();
  }
  private async refresh() {
    try { if (await this.sync.refresh(() => call('GET', '/farm'))) this.draw(); } catch { /* tick() asks again */ }
  }
  private nextTry = 0;
  /** Takes the farm out of any API answer that carries it. */
  apply(data: FarmAnswer) {
    if (this.sync.apply(data)) this.draw();
  }
  /** Once a second: crops ripen and animals finish without any message from the server. */
  tick() {
    if (!this.ready) return;
    if (!this.farm) { if (Date.now() > this.nextTry) { this.nextTry = Date.now() + 5000; void this.refresh(); } return; }
    this.draw();
  }
  private async loadArt() {
    const { textures } = this.scene;
    await Promise.all(Object.entries(FARM_ART).map(async ([name, url]) => {
      const key = 'farm/' + name;
      if (textures.exists(key)) return;
      const img = new Image(); img.src = url;
      try { await img.decode(); } catch { return; }
      if (!textures.exists(key)) textures.addImage(key, img);
      textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }));
  }

  // ---- ground ----
  private paint([grass, dirt]: string[]) {
    const { textures } = this.scene;
    if (textures.exists(GROUND)) return;
    let n = 7;
    const rnd = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648;
    /** A rectangle with a worn edge. */
    const rough = (x: number, y: number, w: number, h: number, wear: number) => {
      const path = new Path2D(), step = 13, at = (px: number, py: number) => path.lineTo(px + (rnd() - 0.5) * wear, py + (rnd() - 0.5) * wear);
      for (let i = 0; i < w; i += step) at(x + i, y);
      for (let i = 0; i < h; i += step) at(x + w, y + i);
      for (let i = w; i > 0; i -= step) at(x + i, y + h);
      for (let i = h; i > 0; i -= step) at(x, y + i);
      path.closePath();
      return path;
    };
    const fill = (g: CanvasRenderingContext2D, key: string, fallback: string) => {
      if (!textures.exists(key)) return fallback;
      // The tiles have dark borders: trim them and mirror the rest, so no seams show.
      const image = textures.get(key).getSourceImage() as HTMLImageElement, trim = 10, size = image.width - 2 * trim;
      const sheet = document.createElement('canvas'); sheet.width = sheet.height = size * 2;
      const s = sheet.getContext('2d')!;
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        s.setTransform(sx, 0, 0, sy, size, size);
        s.drawImage(image, trim, trim, size, size, 0, 0, size, size);
      }
      const pattern = g.createPattern(sheet, 'repeat');
      pattern?.setTransform(new DOMMatrix().scale(0.5));
      return pattern ?? fallback;
    };
    const ground = textures.createCanvas(GROUND, 1600, 1100)!, g = ground.getContext();
    g.fillStyle = fill(g, grass, '#3f8f35'); g.fillRect(0, 0, 1600, 1100);
    const paths = PATHS.map(p => rough(...p, 12)), yards = Object.values(PENS).map(p => rough(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 10));
    g.strokeStyle = '#2f4a1c88'; g.lineWidth = 9; g.lineJoin = 'round';
    for (const p of [...paths, ...yards]) g.stroke(p);
    g.fillStyle = fill(g, dirt, '#9a6a35');
    for (const p of [...paths, ...yards]) g.fill(p);
    g.fillStyle = '#4c8a2f55'; // trampled grass inside the pens
    for (const p of yards) g.fill(p);
    for (const [, x, y, scale] of layout.scenery as [string, number, number, number][]) {
      g.fillStyle = '#0d1a0855'; g.beginPath(); g.ellipse(x, y - 6, 95 * scale, 24 * scale, 0, 0, 7); g.fill();
    }
    const sun = g.createLinearGradient(0, 0, 1600, 1100); // the same warm light as the village
    sun.addColorStop(0, '#ffd27a48'); sun.addColorStop(1, '#ffd27a14');
    g.fillStyle = sun; g.fillRect(0, 0, 1600, 1100);
    const shade = g.createRadialGradient(800, 560, 450, 800, 560, 1050);
    shade.addColorStop(0, '#0a201000'); shade.addColorStop(1, '#0a2010b0');
    g.fillStyle = shade; g.fillRect(0, 0, 1600, 1100);
    ground.refresh();
  }
  private fence(name: string, pen: { x: number; y: number; w: number; h: number }) {
    const { scene } = this, left = pen.x - pen.w / 2, right = pen.x + pen.w / 2, top = pen.y - pen.h / 2, bottom = pen.y + pen.h / 2;
    const rail = (x: number, y: number, w: number, h: number, footY: number) => {
      const g = scene.add.graphics().setDepth(depthAt(footY - FOOT));
      g.fillStyle(0x2b1a10).fillRect(x - 1.5, y - 1.5, w + 3, h + 3).fillStyle(0xa0683a).fillRect(x, y, w, h).fillStyle(0xc98d55).fillRect(x, y, w, Math.min(2, h));
      scene.worldObjects.push(g);
    };
    const post = (x: number, y: number) =>
      scene.worldObjects.push(scene.add.image(x, y + 3, 'farm/coc').setOrigin(0.5, 1).setScale(1).setDepth(depthAt(y - FOOT) + 0.0002));
    const run = (from: number, to: number, y: number) => {
      rail(from, y - 28, to - from, 5, y); rail(from, y - 14, to - from, 5, y);
      const n = Math.round((to - from) / 38);
      for (let i = 0; i <= n; i++) post(from + (to - from) * i / n, y);
    };
    for (const x of [left, right]) { rail(x - 2.5, top - 26, 5, pen.h, top); for (let y = top + 38; y < bottom - 10; y += 38) post(x, y); }
    run(left, pen.x - 42, top); run(pen.x + 42, right, top); run(left, right, bottom);
    scene.worldObjects.push(scene.add.text(left + 8, top - 44, 'Chuồng ' + name, { fontFamily: '"Alegreya Sans"', fontStyle: '500', fontSize: '17px', color: '#ffe9a8', stroke: '#10241a', strokeThickness: 3 }).setOrigin(0, 0.5).setDepth(8.5));
  }

  // ---- plots and animals: each slot is rebuilt only when its look changes ----
  private drop(key: string) {
    for (const o of this.views.get(key)?.objects ?? []) { this.scene.tweens.killTweensOf(o); o.destroy(); }
    this.views.delete(key);
  }
  private show(key: string, look: string, build: (old?: Phaser.GameObjects.Image) => Omit<View, 'look'>) {
    const old = this.views.get(key);
    if (old?.look === look) return;
    const made = build(old?.body); // before the old objects go, so an animal keeps its place
    this.drop(key);
    this.views.set(key, { look, ...made });
  }
  private draw() {
    if (!this.ready || !this.farm) return;
    const { scene, farm } = this, now = this.now();
    PLOTS.forEach(({ x, y }, i) => {
      const open = i < farm.plots.length, plot = farm.plots[i];
      const stage = plot && cropStage(plot, now), art = plot && (stage === 'mam' ? 'mam' : `${CROPS[plot.crop].art}-${stage}`);
      const care = plot ? `${plot.watered ? 'w' : ''}${plot.fertilized ? 'f' : ''}` : '';
      this.show('plot' + i, open ? `${art ?? 'empty'}:${care}` : 'wild', () => {
        const soilImg = scene.add.image(x, y, 'farm/soil').setDepth(-2).setAlpha(open ? 1 : 0.32);
        if (plot?.watered) soilImg.setTint(0xd8ecff);
        const objects: Phaser.GameObjects.GameObject[] = [soilImg];
        if (!open) for (const [dx, dy] of [[-34, 18], [30, -6]]) objects.push(scene.lazyImg(x + dx, y + dy, 'herbs').setDepth(-1.6).setScale(0.13).setTint(0x9fb08a));
        if (art) objects.push(scene.add.image(x, y + (plot!.crop === 'Bắp' ? 48 : 46), 'farm/' + art).setOrigin(0.5, 1).setScale(1).setDepth(depthAt(y + 18 - FOOT)));
        if (plot?.watered) objects.push(scene.add.image(x - 46, y - 34, 'farm/i-nuoc').setDisplaySize(20, 20).setDepth(depthAt(y + 20 - FOOT) + 0.01));
        if (plot?.fertilized) objects.push(scene.add.image(x + 46, y - 34, 'farm/i-phan').setDisplaySize(20, 20).setDepth(depthAt(y + 20 - FOOT) + 0.01));
        return { objects };
      });
    });
    for (const [name, kind] of Object.entries(ANIMALS)) {
      const pen = farm.animals[name] ?? [];
      for (let i = 0; i < PEN_SIZE; i++) {
        const key = name + i;
        if (!pen[i]) { this.drop(key); continue; }
        const stage = beastStage(pen[i], now, kind);
        const art = stage === 'gia' ? kind.art + '-gia' : kind.art;
        this.show(key, stage, old => this.animal(name, art, i, stage === 'doi' ? kind.feed : stage === 'xong' ? kind.product : '', old));
      }
    }
  }
  private animal(name: string, art: string, slot: number, wants: string, old?: Phaser.GameObjects.Image): Omit<View, 'look'> {
    const { scene } = this, pen = PENS[name];
    const spot = () => ({ x: pen.x + (Math.random() - 0.5) * (pen.w - 110), y: pen.y + 6 + Math.random() * (pen.h / 2 - 26) - (slot === 0 ? 34 : 0) });
    const start = old ? { x: old.x, y: old.y } : { x: pen.x + (slot - 1) * 84, y: pen.y + 34 + (slot % 2) * 22 };
    const body = scene.add.image(start.x, start.y, 'farm/' + art).setOrigin(0.5, 1).setScale(1).setFlipX(old?.flipX ?? slot === 2);
    const shadowW = name === 'Bò' ? 88 : name === 'Dê' ? 62 : name === 'Gà' ? 46 : 58;
    const shadow = scene.add.ellipse(start.x, start.y - 6, shadowW, 14, 0x0d1a08, 0.34);
    const objects: Phaser.GameObjects.GameObject[] = [shadow, body];
    let bubble: Phaser.GameObjects.Container | undefined;
    if (wants) { // what it is hungry for, or what it has to give
      const has = wants === ANIMALS[name].product;
      const disc = scene.add.circle(0, 0, 18, has ? 0xffe9a8 : 0xe8f0e8, 0.95).setStrokeStyle(2.5, has ? 0xd9a93f : 0x1d4a44);
      bubble = scene.add.container(0, 0, [disc, scene.add.image(0, 0, 'farm/' + ITEM_ART[wants]).setDisplaySize(24, 24)]);
      objects.push(bubble);
    }
    const follow = () => {
      const d = depthAt(body.y - FOOT);
      shadow.setPosition(body.x, body.y - 6).setDepth(d - 0.0001);
      body.setDepth(d);
      bubble?.setPosition(body.x, body.y - body.displayHeight - 14).setDepth(BUBBLE_DEPTH);
    };
    const stroll = () => {
      if (!body.active) return;
      const to = spot(), far = Math.hypot(to.x - body.x, to.y - body.y);
      body.setFlipX(to.x < body.x);
      scene.ambient.add({ targets: body, x: to.x, y: to.y, duration: far * 32, delay: 1200 + Math.random() * 4200, onStart: () => body.setFlipX(to.x < body.x), onUpdate: follow, onComplete: stroll });
    };
    follow(); stroll();
    return { objects, body };
  }

  // ---- what can be done here ----
  spot(x: number, y: number): FarmSpot | undefined {
    const { farm } = this, feet = y + FOOT, now = this.now();
    if (!this.ready || !farm) return undefined;
    const i = PLOTS.findIndex(p => Math.abs(p.x - x) <= 65 && Math.abs(p.y - feet) <= 50);
    if (i >= farm.plots.length) {
      const label = `Khai hoang ô thứ ${farm.plots.length + 1} (${expandCost(farm.plots.length)} LT)`;
      return { text: label, primary: { label, path: '/farm/expand', body: {} }, choices: [] };
    }
    if (i >= 0) {
      const plot = farm.plots[i];
      if (!plot) {
        const sow = (crop: string): FarmAction => ({ label: `${crop} · ${CROPS[crop].seed} LT`, path: '/farm/plant', body: { crop, plot: i } });
        return { text: `Gieo ${this.seed} (${CROPS[this.seed].seed} LT)`, primary: sow(this.seed), choices: Object.keys(CROPS).map(sow) };
      }
      if (cropStage(plot, now) !== 'chin') {
        const choices: FarmAction[] = [];
        if (!plot.watered) choices.push({ label: 'Tưới nước (-30% giờ)', path: '/farm/water', body: { plot: i } });
        if (!plot.fertilized) choices.push({ label: `Bón phân (${FERTILIZE_COST} LT, +1 sản lượng)`, path: '/farm/fertilize', body: { plot: i } });
        const tags = [plot.watered ? 'đã tưới' : '', plot.fertilized ? 'đã bón' : ''].filter(Boolean).join(', ');
        const info = `${plot.crop} chín sau ${clock(plot.readyAt - now)}${tags ? ` (${tags})` : ''}`;
        if (!choices.length) return { text: info, choices: [] };
        return { text: `${info} · ${choices[0].label}`, primary: choices[0], choices: choices.slice(1) };
      }
      const label = `Thu hoạch ${plot.crop}`;
      return { text: label, primary: { label, path: '/farm/harvest', body: { plot: i } }, choices: [] };
    }
    const at = Object.entries(PENS).find(([, p]) => Math.abs(p.x - x) <= p.w / 2 + 20 && Math.abs(p.y - feet) <= p.h / 2 + 30);
    if (!at) return undefined;
    const name = at[0], kind = ANIMALS[name], pen = farm.animals[name] ?? [], count = (s: string) => pen.filter(b => beastStage(b, now, kind) === s).length;
    const body = { animal: name }, choices: FarmAction[] = [];
    if (count('xong')) {
      const verb = name === 'Bò' ? 'Vắt' : name === 'Gà' ? 'Lấy' : 'Thu';
      choices.push({ label: `${verb} ${count('xong') * kind.yield} ${kind.product}`, path: '/farm/animal/collect', body });
    }
    if (count('doi')) choices.push({ label: `Cho ăn (${kind.feedAmount} ${kind.feed} mỗi con)`, path: '/farm/animal/feed', body });
    const useful = choices[0];
    // F never buys or sells: pressing it once more after feeding/collecting must not lose animals or spend LT.
    if (kind.sellPrice && pen.length) {
      const oldBeast = pen.find(b => beastStage(b, now, kind) === 'gia');
      const sellTarget = oldBeast ?? pen[0];
      const gain = animalSellValue(kind, sellTarget);
      choices.push({ label: `Bán ${name}${oldBeast ? ' già' : ''} (+${gain} LT)`, path: '/farm/animal/sell', body });
    }
    if (pen.length < PEN_SIZE) choices.push({ label: `Mua ${name} (${kind.cost} LT)`, path: '/farm/animal/buy', body });
    if (useful) return { text: useful.label, primary: useful, choices: choices.slice(1) };
    const growing = pen.filter(b => b.readyAt && beastStage(b, now, kind) === 'an');
    if (growing.length) {
      const next = Math.min(...growing.map(b => b.readyAt));
      return { text: `${name} cho ${kind.product} sau ${clock(next - now)}`, choices };
    }
    const oldCount = count('gia');
    return { text: oldCount ? `${oldCount} ${name} đã già, không còn đẻ trứng — có thể đem bán` : `Chuồng ${name} đang trống`, choices };
  }
  /** Remembers the crop that was sown last, so F repeats it on the next plot. */
  used(action: FarmAction) { if (action.path === '/farm/plant') this.seed = String(action.body.crop); }
}
