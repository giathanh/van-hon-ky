// Texture vẽ bằng canvas: mặt đất, bùa, ấn ký, trận đồ. Lấy lại từ bản 2D.
const PT = globalThis.PT, { WORLD: W } = PT, TAU = Math.PI * 2;
const GOLD = '#ffd36b';
const STEMS = '甲乙丙丁戊己庚辛壬癸', BRANCH = '子丑寅卯辰巳午未申酉戌亥';
const TRIGRAMS = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]];
export const seeded = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
export const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
// Ấn ký kim sắc: hình vuông xoay + mắt trận, lặp lại ở mọi manh mối.
export function seal(c, x, y, s, a = 1) {
  c.save(); c.translate(x, y); c.globalAlpha *= a; c.strokeStyle = GOLD; c.lineWidth = Math.max(1.2, s * 0.11);
  c.strokeRect(-s * 0.7, -s * 0.7, s * 1.4, s * 1.4); c.rotate(Math.PI / 4); c.strokeRect(-s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
  circle(c, 0, 0, s * 0.25); c.stroke(); c.restore();
}
function trigram(c, i, w, h) {
  TRIGRAMS[i].forEach((yang, k) => {
    const y = (k - 1) * h * 1.7;
    if (yang) c.fillRect(-w / 2, y - h / 2, w, h);
    else { c.fillRect(-w / 2, y - h / 2, w * 0.42, h); c.fillRect(w * 0.08, y - h / 2, w * 0.42, h); }
  });
}
function yinYang(c, r, a, b) {
  c.fillStyle = a; circle(c, 0, 0, r); c.fill();
  c.fillStyle = b; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true); c.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2); c.fill();
  c.fillStyle = a; circle(c, 0, r / 2, r * 0.13); c.fill(); c.fillStyle = b; circle(c, 0, -r / 2, r * 0.13); c.fill();
}

export function buildGround() {
  const cv = document.createElement('canvas'); cv.width = W.w; cv.height = W.h;
  const c = cv.getContext('2d'), r = seeded(4242), wx = W.wallX;
  c.fillStyle = '#26352f'; c.fillRect(0, 0, W.w, W.h);
  // rìa núi: cỏ úa
  for (let i = 0; i < 260; i++) {
    const x = wx + r() * (W.w - wx), y = r() * W.h, s = 60 + r() * 170;
    c.globalAlpha = 0.12; c.fillStyle = ['#48503a', '#16241f', '#5a4e36', '#2d4238'][(r() * 4) | 0];
    c.beginPath(); c.ellipse(x, y, s, s * 0.55, r(), 0, TAU); c.fill();
  }
  c.globalAlpha = 1; c.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const x = wx + 20 + r() * (W.w - wx), y = 150 + r() * W.h, h = 5 + r() * 10;
    c.strokeStyle = ['#6d6a45', '#3f5744', '#857449', '#2f463b'][(r() * 4) | 0]; c.globalAlpha = 0.55; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 1, y - h * 0.6, x + (r() - 0.5) * 9, y - h); c.stroke();
  }
  c.globalAlpha = 1;
  // lối mòn từ cổng
  const path = () => { c.beginPath(); c.moveTo(wx - 30, 800); c.bezierCurveTo(1450, 820, 1450, 560, 1760, 560); c.bezierCurveTo(2100, 560, 2150, 900, 2990, 860); };
  c.strokeStyle = '#4b4636'; c.lineWidth = 84; path(); c.stroke(); c.strokeStyle = '#5c553f'; c.lineWidth = 60; path(); c.stroke();
  // linh mạch khô cạn: vết nứt có ánh kim dưới đáy
  const vein = [[1500, 1590], [1600, 1420], [1560, 1260], [1720, 1120], [1700, 900], [1790, 720], [1760, 520], [1880, 360], [2100, 300], [2260, 170]];
  for (const [col, lw] of [['#121a18', 30], ['#080c10', 17], ['#a5772f', 3]]) {
    c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); vein.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
    if (lw > 3) for (let i = 1; i < vein.length - 1; i++) { const [x, y] = vein[i], s = i % 2 ? 1 : -1; c.lineWidth = lw * 0.35; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70 * s, y + 24); c.lineTo(x + 120 * s, y + 6); c.stroke(); }
  }
  // sân tông môn: đá lát
  c.save(); c.beginPath(); c.rect(0, 0, wx, W.h); c.clip(); c.fillStyle = '#3a4560'; c.fillRect(0, 0, wx, W.h);
  for (let y = 0, row = 0; y < W.h; y += 54, row++) for (let x = -(row % 2) * 45; x < wx; x += 90) {
    c.fillStyle = ['#3d4965', '#37425c', '#424e6b', '#354059'][(r() * 4) | 0]; c.fillRect(x + 1.5, y + 1.5, 87, 51);
    c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x + 1.5, y + 1.5, 87, 3);
    if (r() < 0.09) { c.fillStyle = 'rgba(84,122,92,.35)'; c.beginPath(); c.ellipse(x + r() * 80, y + r() * 50, 16, 8, 0, 0, TAU); c.fill(); }
  }
  c.restore();
  c.fillStyle = 'rgba(214,190,130,.10)'; c.fillRect(560, 735, wx - 560, 130);
  // đồ hình bát quái giữa sân
  c.save(); c.translate(560, 800); c.fillStyle = '#2d3750'; circle(c, 0, 0, 215); c.fill();
  c.strokeStyle = '#8d8468'; c.lineWidth = 4; for (const q of [212, 196, 118]) { circle(c, 0, 0, q); c.stroke(); }
  c.fillStyle = '#9d9371';
  for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU); c.translate(0, -157); trigram(c, i, 56, 9); c.restore(); }
  yinYang(c, 100, '#c5bfab', '#232b40'); c.restore();
  // bãi thí luyện của linh thú: đất cháy sém, vòng đá vỡ
  c.save(); c.translate(W.lair.x, W.lair.y);
  for (const [q, col] of [[W.lair.r, 'rgba(20,18,20,.35)'], [W.lair.r * 0.8, 'rgba(58,46,40,.5)'], [W.lair.r * 0.5, 'rgba(26,24,28,.45)']]) { c.fillStyle = col; circle(c, 0, 0, q); c.fill(); }
  for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, q = W.lair.r * (0.96 + r() * 0.06); c.save(); c.translate(Math.cos(a) * q, Math.sin(a) * q); c.rotate(a + r()); c.fillStyle = ['#5c666e', '#48525b', '#6c767d'][(r() * 3) | 0]; c.fillRect(-13, -8, 18 + r() * 14, 12 + r() * 6); c.restore(); }
  c.strokeStyle = '#0c0f14'; for (let i = 0; i < 9; i++) { let a = (i / 9) * TAU, x = 0, y = 0; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 48; y += Math.sin(a) * 48; c.lineTo(x, y); } c.stroke(); }
  c.restore();
  for (const [col, lw] of [['#121a18', 24], ['#080c10', 13], ['#a5772f', 2.5]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(W.lair.x, W.lair.y); c.lineTo(2700, 930); c.lineTo(2650, 800); c.lineTo(2790, 680); c.lineTo(W.vein.x, W.vein.y); c.stroke(); }
  return cv;
}
function talisman(c, x, y, w, h) {
  c.fillStyle = '#ffe08a'; c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeStyle = '#7a3a12'; c.lineWidth = 0.8; c.strokeRect(x - w / 2, y - h / 2, w, h);
  c.strokeStyle = '#c5291d'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y - h * 0.36); c.lineTo(x, y + h * 0.36); c.moveTo(x - w * 0.3, y - h * 0.15); c.lineTo(x + w * 0.3, y - h * 0.15); c.moveTo(x - w * 0.3, y + h * 0.12); c.lineTo(x + w * 0.3, y + h * 0.12); c.stroke();
}


const canvas = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(c); return cv; };
export const talismanCanvas = () => canvas(64, 128, (c) => { c.scale(5.6, 5.6); talisman(c, 5.7, 11.4, 11, 22.4); });
export const sealCanvas = () => canvas(128, 128, (c) => { c.translate(64, 64); seal(c, 0, 0, 56); });
export const glyphCanvas = (text, color) => canvas(64, 128, (c) => { c.fillStyle = color; c.font = '700 48px serif'; [...text].forEach((g, i) => c.fillText(g, 32, 36 + i * 56)); });

// Trận đồ chia hai lớp để xoay ngược chiều nhau.
export function arrayCanvases(kind) {
  const phu = kind === 'phu', col = phu ? '#ffc230' : '#b06cff', R = 250;
  const layer = (draw) => canvas(512, 512, (c) => { c.translate(256, 256); c.strokeStyle = col; draw(c); });
  const outer = layer((c) => {
    c.lineWidth = 8; circle(c, 0, 0, R - 5); c.stroke(); c.lineWidth = 3; circle(c, 0, 0, R * 0.92); c.stroke(); circle(c, 0, 0, R * 0.6); c.stroke();
    if (phu) {
      c.fillStyle = '#ffe39a'; c.font = '600 34px serif';
      for (let i = 0; i < 12; i++) { c.save(); c.rotate((i / 12) * TAU); c.fillText(BRANCH[i], 0, -R * 0.77); c.restore(); }
      for (const o of [0, Math.PI]) { c.beginPath(); for (let i = 0; i < 4; i++) { const q = o + (i * TAU) / 3; c[i ? 'lineTo' : 'moveTo'](Math.cos(q) * R * 0.6, Math.sin(q) * R * 0.6); } c.stroke(); }
    } else { c.fillStyle = '#e4ccff'; for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU); c.translate(0, -R * 0.76); trigram(c, i, 76, 12); c.restore(); } }
  });
  const inner = layer((c) => {
    if (phu) { c.fillStyle = '#ffe39a'; c.font = '600 32px serif'; for (let i = 0; i < 10; i++) { c.save(); c.rotate((i / 10) * TAU); c.fillText(STEMS[i], 0, -R * 0.48); c.restore(); } seal(c, 0, 0, 58); }
    else yinYang(c, R * 0.27, '#eadcff', '#3a1a78');
  });
  return [outer, inner];
}
