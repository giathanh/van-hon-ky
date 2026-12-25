// What moves on the ground of each region: red surf, driven snow, falling stars, rolling clouds, ripples on the village pond.
// The painted ground (nen/<map>.webp) stays still; this file only adds small sprites above it. Where the liquid is comes from nen.json.
import Phaser from 'phaser';
import type { Ambient } from './motion';
import wetGrid from './nen/nen.json';

const CELL = 50, W = 1600, H = 1100;
const grids = wetGrid as Record<string, string[]>;
/** True where the painted ground is water, lava or thin air, so nothing may be planted there. */
export const isWet = (theme: string, x: number, y: number) => grids[theme]?.[Math.floor(y / CELL)]?.[Math.floor(x / CELL)] === '1';
/** Centres of the liquid cells of a map; `rim` keeps only those that touch dry ground. */
export function wetSpots(theme: string, rim = false): [number, number][] {
  const out: [number, number][] = [];
  (grids[theme] ?? []).forEach((row, j) => [...row].forEach((c, i) => {
    const x = i * CELL + CELL / 2, y = j * CELL + CELL / 2;
    if (c === '1' && (!rim || [[CELL, 0], [-CELL, 0], [0, CELL], [0, -CELL]].some(([dx, dy]) => x + dx > 0 && x + dx < W && y + dy > 0 && y + dy < H && !isWet(theme, x + dx, y + dy)))) out.push([x, y]);
  }));
  return out;
}
const SPACE = new Set(['thienvan', 'lathien', 'dongphugioi', 'dapthien']);

/** Draws the few textures the accents share, pixel by pixel, once per game. */
function brushes(scene: Phaser.Scene) {
  if (scene.textures.exists('acc-wave')) return;
  const draw = (key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) => {
    const t = scene.textures.createCanvas(key, w, h)!; paint(t.getContext()); t.refresh();
  };
  draw('acc-wave', 48, 14, c => { // a crest in three tones, thin at both ends
    for (let x = 0; x < 48; x += 2) {
      const y = 8 - Math.round(Math.sin(x / 47 * Math.PI) * 6), thick = x > 8 && x < 40 ? 4 : 2;
      c.fillStyle = '#ffffff'; c.fillRect(x, y, 2, 2); c.fillStyle = '#ffffff88'; c.fillRect(x, y + 2, 2, thick);
    }
  });
  draw('acc-ring', 40, 20, c => { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.ellipse(20, 10, 18, 8, 0, 0, 7); c.stroke(); });
  draw('acc-flake', 40, 8, c => { c.fillStyle = '#ffffff'; c.fillRect(30, 1, 8, 6); c.fillStyle = '#ffffffaa'; c.fillRect(14, 2, 16, 4); c.fillStyle = '#ffffff44'; c.fillRect(0, 3, 14, 2); });
  draw('acc-star', 120, 6, c => { const g = c.createLinearGradient(0, 0, 120, 0); g.addColorStop(0, '#ffffff00'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(0, 2, 116, 2); c.fillStyle = '#ffffff'; c.fillRect(112, 0, 6, 6); });
  draw('acc-cloud', 260, 90, c => { // one flat-footed bank of puffs: shaded belly, lit crown
    const puffs = [[58, 58, 28], [104, 44, 36], [158, 48, 34], [206, 60, 24], [132, 60, 34]];
    const bank = (dy: number, shrink: number, tone: string) => { c.fillStyle = tone; c.beginPath(); for (const [x, y, r] of puffs) { c.moveTo(x + r, y + dy); c.arc(x, y + dy, Math.max(4, r - shrink), 0, 7); } c.fill(); };
    bank(0, 0, '#a9b8e2'); bank(-3, 4, '#ccd7f3'); bank(-7, 10, '#eef3ff');
    c.clearRect(0, 78, 260, 12);
  });
}

/** Returns everything it added, so the caller clears it together with the map. */
export function addAccents(scene: Phaser.Scene & { ambient: Ambient<object, Phaser.Tweens.Tween> }, theme: string): Phaser.GameObjects.GameObject[] {
  brushes(scene);
  const out: Phaser.GameObjects.GameObject[] = [];
  let seed = theme.length * 5381 + 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = <T,>(list: T[], n: number) => list.map(v => [rnd(), v] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(v => v[1]);
  const put = (key: string, x: number, y: number, depth = -1.9) => { const o = scene.add.image(x, y, key).setDepth(depth); out.push(o); return o; };

  const surf = (colour: number, n: number, drift: number, alpha = 0.75) => { // crests that rise, slide ashore and sink
    for (const [x, y] of pick(wetSpots(theme), n)) {
      const w = put('acc-wave', x, y).setTint(colour).setAlpha(0).setScale(0.9 + rnd() * 0.9);
      scene.ambient.add({ targets: w, x: x + drift * (rnd() < 0.5 ? -1 : 1), y: y + (y > H / 2 ? -10 : 10), duration: 2400 + rnd() * 1800, repeat: -1, delay: rnd() * 3000, ease: 'Sine.Out' });
      scene.ambient.add({ targets: w, alpha, duration: 1200 + rnd() * 900, yoyo: true, repeat: -1, delay: rnd() * 3000, ease: 'Sine.InOut' });
    }
  };
  const ripples = (spots: [number, number][], colour = 0xe8fff8) => {
    for (const [x, y] of spots) {
      const r = put('acc-ring', x + rnd() * 20 - 10, y + rnd() * 12 - 6).setTint(colour).setScale(0.2).setAlpha(0.7);
      scene.ambient.add({ targets: r, scale: 1.3 + rnd() * 0.5, alpha: 0, duration: 2600 + rnd() * 1500, repeat: -1, repeatDelay: rnd() * 2600, delay: rnd() * 2600, ease: 'Sine.Out' });
    }
  };

  if (theme === 'village') {
    ripples([[1180, 900], [1310, 935], [1240, 860], [1390, 900], [960, 955], [730, 1010]]);
    for (let i = 0; i < 7; i++) { // spray at the foot of the waterfall (village.json: thac-nuoc)
      const s = scene.add.rectangle(1474 + i * 5, 846, 4, 4, 0xf4ffff, 0.95).setDepth(5.9); out.push(s);
      scene.ambient.add({ targets: s, x: s.x + (i - 3) * 6, y: 826 - (i % 3) * 7, alpha: 0, duration: 700 + i * 90, repeat: -1, delay: i * 130, ease: 'Quad.Out' });
    }
  } else if (theme === 'sect') ripples(pick(wetSpots(theme), 8));
  else if (theme === 'sea') { surf(0xffb8a0, 64, 40, 0.95); ripples(pick(wetSpots(theme), 8), 0xffa090); }
  else if (theme === 'chutuoc') {
    surf(0xfff0a0, 14, 18, 0.7);
    for (const [x, y] of pick(wetSpots(theme), 14)) { // bubbles that burst on the lava
      const b = scene.add.circle(x, y, 5, 0xffe070, 0.95).setDepth(-1.8).setScale(0.2); out.push(b);
      scene.ambient.add({ targets: b, scale: 1.6, alpha: 0, y: y - 8, duration: 1100 + rnd() * 700, repeat: -1, repeatDelay: rnd() * 2200, delay: rnd() * 2400 });
    }
  } else if (theme === 'tuyetvuc') {
    for (let i = 0; i < 70; i++) { // driven snow: long flakes that cross the map on the wind
      const y = rnd() * H, near = rnd(), f = put('acc-flake', -60, y, 6.6).setAngle(18).setScale(0.7 + near).setTint(i % 2 ? 0xffffff : 0x6f9cd0).setAlpha(0.6 + near * 0.4);
      scene.ambient.add({ targets: f, x: { from: -80, to: W + 80 }, y: { from: y - 180, to: y + 320 }, duration: 4200 - near * 2000, repeat: -1, delay: rnd() * 4000 });
    }
    for (let i = 0; i < 6; i++) { // powder that the gusts lift from the ground
      const y = 200 + rnd() * 780, g = put('acc-cloud', -200, y, 4.6).setScale(2.4, 0.6).setTint(0xb4cdea).setAlpha(0.3);
      scene.ambient.add({ targets: g, x: { from: -340, to: W + 340 }, duration: 6500 + rnd() * 4000, repeat: -1, delay: i * 1300 });
    }
  } else if (theme === 'tiencuong') ripples(pick(wetSpots(theme).filter(([x, y]) => x > 150 && x < 1450 && y > 150 && y < 1000), 8));

  if (SPACE.has(theme)) {
    for (const [x, y] of pick(wetSpots(theme), 24)) { // stars that breathe in the void
      const s = scene.add.star(x + rnd() * 30, y + rnd() * 30, 4, 1.5, 5, 0xe8f0ff).setDepth(-1.9).setAlpha(0.15); out.push(s);
      scene.ambient.add({ targets: s, alpha: 0.95, duration: 900 + rnd() * 1600, yoyo: true, repeat: -1, delay: rnd() * 2000 });
    }
    for (let i = 0; i < 5; i++) { // a falling star now and then
      const x = 200 + rnd() * 1200, m = put('acc-star', x, -60, 6.6).setAngle(145).setAlpha(0).setTint([0xbfe0ff, 0xffe6b0, 0xe0c8ff][i % 3]);
      scene.ambient.add({ targets: m, x: { from: x, to: x - 620 }, y: { from: -40, to: 400 }, alpha: { from: 0.95, to: 0 }, duration: 1100, repeat: -1, repeatDelay: 5200 + rnd() * 6000, delay: 600 + i * 2100, ease: 'Quad.In' });
    }
  }
  if (theme === 'dapthien') for (let i = 0; i < 9; i++) { // the cloud sea rolls past both sides of the bridge
    const top = i % 2 === 0, y = top ? 40 + rnd() * 170 : 1000 + rnd() * 90, c = put('acc-cloud', 0, y, top ? -1.8 : 6.4).setScale(1.3 + rnd() * 1.1).setAlpha(0.5);
    scene.ambient.add({ targets: c, x: { from: -320, to: W + 320 }, duration: 26000 + rnd() * 14000, repeat: -1 }).seek(i * 4200); // already spread out on arrival
    scene.ambient.add({ targets: c, y: y + 12, duration: 3200 + rnd() * 1500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }
  return out;
}
