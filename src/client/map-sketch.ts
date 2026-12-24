// The drawn map of a region: ink and colour wash on old paper, made from what really stands on the map, so it never goes stale.

/** A piece of the scene: `art` is its texture name, x and y its foot. */
export type Thing = { art: string; x: number; y: number };
export const MAP_W = 1600, MAP_H = 1100;
type Pen = CanvasRenderingContext2D;
const INK = '#3a2a1c';

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const wash = (a: string, b: string, t: number) => `rgb(${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t))})`;
/** The same wobble every time a map is drawn. */
const shaky = (seed: number) => () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

function blob(g: Pen, x: number, y: number, r: number, fill: string) {
  g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, r, r * 0.86, 0, 0, 7); g.fill(); g.stroke();
}
function shape(g: Pen, fill: string, ...points: [number, number][]) {
  g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
}
function house(g: Pen, x: number, y: number, k: number, roof: string) {
  shape(g, '#e9d9b4', [x - 34 * k, y], [x - 34 * k, y - 34 * k], [x + 34 * k, y - 34 * k], [x + 34 * k, y]);
  shape(g, '#8a4a2c', [x - 9 * k, y], [x - 9 * k, y - 22 * k], [x + 9 * k, y - 22 * k], [x + 9 * k, y]);
  g.fillStyle = roof; g.beginPath(); g.moveTo(x - 54 * k, y - 32 * k); g.quadraticCurveTo(x - 26 * k, y - 42 * k, x - 18 * k, y - 66 * k); g.lineTo(x + 18 * k, y - 66 * k); g.quadraticCurveTo(x + 26 * k, y - 42 * k, x + 54 * k, y - 32 * k); g.closePath(); g.fill(); g.stroke();
}
/** One sign per kind of art. What it does not know is left out, small plants among them. */
function sign(g: Pen, { art, x, y }: Thing) {
  if (/tree4-7|tree3-11/.test(art)) return; // lotus on the pond
  if (/peach|tree3-3|autumn|willow|tree\d?-|tree-|bamboo/.test(art)) {
    const colour = /peach|tree3-3/.test(art) ? '#e39ab0' : /autumn/.test(art) ? '#d08a3e' : /willow|tree3-6|bamboo|tree3-5/.test(art) ? '#8fb05a' : '#4f8055';
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 24); g.stroke();
    if (/pine|tree3-0|tree3-14/.test(art)) for (const [up, r] of [[18, 26], [36, 20], [52, 13]]) shape(g, colour, [x - r, y - up], [x, y - up - 24], [x + r, y - up]);
    else { blob(g, x - 13, y - 30, 16, colour); blob(g, x + 13, y - 30, 16, colour); blob(g, x, y - 44, 18, colour); }
  } else if (/mountain/.test(art)) {
    for (const [dx, h] of [[-90, 70], [-20, 110], [70, 84]]) { shape(g, '#93a08c', [x + dx - 62, y + 40], [x + dx, y + 40 - h], [x + dx + 62, y + 40]); shape(g, '#eee6d0', [x + dx - 17, y + 40 - h * 0.72], [x + dx, y + 40 - h], [x + dx + 17, y + 40 - h * 0.72]); }
  } else if (/island/.test(art)) { shape(g, '#7d6a86', [x - 70, y], [x + 70, y], [x + 24, y + 54], [x - 14, y + 66]); blob(g, x, y - 6, 58, '#7fae74'); }
  else if (/rock|thac-nuoc/.test(art)) shape(g, '#a39c8e', [x - 26, y], [x - 18, y - 24], [x - 2, y - 34], [x + 19, y - 22], [x + 27, y]);
  else if (/building|house|pavilion|gate/.test(art)) house(g, x, y, /pavilion/.test(art) ? 0.95 : 1.25, /building3-(13|8)/.test(art) ? '#b98a45' : '#3f6b6a');
  else if (/lantern|den-long/.test(art)) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 34); g.stroke(); blob(g, x, y - 36, 9, '#d8482f'); }
  else if (/stele|furnace/.test(art)) shape(g, '#8d968f', [x - 14, y], [x - 14, y - 38], [x, y - 48], [x + 14, y - 38], [x + 14, y]);
  else if (/boat/.test(art)) shape(g, '#96643a', [x - 40, y - 18], [x + 40, y - 18], [x + 22, y], [x - 22, y]);
  else if (/bridge/.test(art)) shape(g, '#b98a52', [x - 50, y - 24], [x + 50, y - 24], [x + 50, y], [x - 50, y]);
  else if (/prop3-13/.test(art)) house(g, x, y, 0.7, '#b8432f'); // market stall
  else if (/prop3-14/.test(art)) house(g, x, y, 0.75, '#6d7468'); // shrine
}

/** `ground` is the painted ground of a map that has one; the others show their tiles. */
export function sketch(width: number, height: number, colour: string, things: Thing[], ground?: CanvasImageSource): HTMLCanvasElement {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const g = canvas.getContext('2d')!, random = shaky(things.length * 7919 + 13); g.scale(width / MAP_W, height / MAP_H); g.lineJoin = 'round';
  g.fillStyle = wash(colour, '#dcc99c', ground ? 0.8 : 0.55); g.fillRect(0, 0, MAP_W, MAP_H);
  if (ground) { g.save(); g.globalAlpha = 0.82; g.filter = 'sepia(.45) saturate(.95) contrast(1.12) brightness(1.12)'; g.drawImage(ground, 0, 0, MAP_W, MAP_H); g.restore(); }
  // Tiles of roads, water and fields run together under one ink line.
  for (const [match, fill] of [[/tile-(stone|path)/, '#cdb684'], [/tile-farm/, '#9a6b42'], [/tile-water/, '#6fa3ad']] as [RegExp, string][]) {
    const cells = things.filter(t => match.test(t.art));
    for (const [r, c] of [[41, INK], [37, fill]] as [number, string][]) { g.fillStyle = c; for (const { x, y } of cells) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(80,55,30,${0.03 + random() * 0.05})`; g.beginPath(); g.arc(random() * MAP_W, random() * MAP_H, 4 + random() * 34, 0, 7); g.fill(); }
  for (const t of [...things].sort((a, b) => a.y - b.y)) sign(g, t);
  const edge = g.createRadialGradient(MAP_W / 2, MAP_H / 2, MAP_H * 0.45, MAP_W / 2, MAP_H / 2, MAP_W * 0.62);
  edge.addColorStop(0, 'rgba(70,42,20,0)'); edge.addColorStop(1, 'rgba(70,42,20,.5)'); g.fillStyle = edge; g.fillRect(0, 0, MAP_W, MAP_H);
  return canvas;
}

export type Mark = 'me' | 'player' | 'npc' | 'monster' | 'boss' | 'gate';
/** Marks keep their size on screen at any zoom; `r` is that size in pixels. */
export function mark(g: Pen, kind: Mark, x: number, y: number, r: number) {
  g.lineWidth = Math.max(1, r * 0.28); g.strokeStyle = '#241409'; g.beginPath();
  if (kind === 'npc') { // a gold diamond with "!", as over their heads
    g.fillStyle = '#ffd15c'; g.moveTo(x, y - r * 1.5); g.lineTo(x + r * 1.3, y); g.lineTo(x, y + r * 1.5); g.lineTo(x - r * 1.3, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#241409'; g.fillRect(x - r * 0.18, y - r * 0.8, r * 0.36, r * 0.85); g.fillRect(x - r * 0.18, y + r * 0.3, r * 0.36, r * 0.36);
  } else if (kind === 'gate') { // a ring
    g.lineWidth = r * 1.15; g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = '#7be7ff'; g.lineWidth = r * 0.65; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  } else if (kind === 'boss') { // a star of horns
    g.fillStyle = '#ff3a4b'; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = r * (i % 2 ? 0.75 : 1.6); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); g.stroke();
  } else { g.fillStyle = kind === 'me' ? '#fff' : kind === 'player' ? '#8affd9' : '#ff6a55'; g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
}
export const LEGEND: [Mark, string][] = [['me', 'Bạn'], ['player', 'Người chơi khác'], ['npc', 'Người giao việc, trò chuyện'], ['gate', 'Cổng sang bản đồ khác'], ['monster', 'Quái'], ['boss', 'Boss']];
