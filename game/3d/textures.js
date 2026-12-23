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

// Ngói âm dương: các gờ dọc và mép ngói ngang, lặp được.
export function tileCanvas() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  for (let i = 0; i < 4; i++) { const g = c.createLinearGradient(i * 64, 0, i * 64 + 64, 0); for (const [k, v] of [[0, '#16343b'], [0.2, '#2b6068'], [0.42, '#5b9a9c'], [0.62, '#2f6870'], [0.8, '#1d434b'], [1, '#16343b']]) g.addColorStop(k, v); c.fillStyle = g; c.fillRect(i * 64, 0, 64, 256); }
  for (let y = 0; y < 256; y += 64) { const g = c.createLinearGradient(0, y, 0, y + 64); g.addColorStop(0, 'rgba(6,18,24,.6)'); g.addColorStop(0.14, 'rgba(6,18,24,0)'); g.addColorStop(0.86, 'rgba(200,240,235,.0)'); g.addColorStop(1, 'rgba(200,240,235,.22)'); c.fillStyle = g; c.fillRect(0, y, 256, 64); }
  return cv;
}
// Tấm lá: chùm hoa đào hoặc nhánh thông.
export function leafCanvas(kind) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), r = seeded(kind === 'hoa' ? 71 : 72); c.translate(128, 128); c.lineCap = 'round';
  if (kind === 'hoa') for (let i = 0; i < 26; i++) {
    const a = r() * TAU, q = Math.sqrt(r()) * 96, s = 15 + r() * 10; c.save(); c.translate(Math.cos(a) * q, Math.sin(a) * q); c.rotate(r() * TAU); c.fillStyle = ['#ffb3c6', '#ff94b0', '#ffd3dc', '#f77f9f'][(r() * 4) | 0];
    for (let k = 0; k < 5; k++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -s * 0.62, s * 0.42, s * 0.6, 0, 0, TAU); c.fill(); } c.fillStyle = '#d8486e'; circle(c, 0, 0, s * 0.2); c.fill(); c.restore();
  } else for (let i = 0; i < 9; i++) {
    const a = r() * TAU, q = r() * 62; c.save(); c.translate(Math.cos(a) * q, Math.sin(a) * q);
    for (let k = 0; k < 30; k++) { const b = (k / 30) * TAU, l = 38 + r() * 22; c.strokeStyle = ['#3f7a44', '#55924c', '#2f6238', '#74a957'][(r() * 4) | 0]; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(b) * l, Math.sin(b) * l); c.stroke(); } c.restore();
  }
  return cv;
}

export function buildGround() {
  const cv = document.createElement('canvas'); const K = 4096 / W.w; cv.width = 4096; cv.height = Math.round(W.h * K);
  const c = cv.getContext('2d'), r = seeded(4242), wx = W.wallX; c.scale(K, K);
  c.fillStyle = '#4d6338'; c.fillRect(0, 0, W.w, W.h);
  // rìa núi: cỏ úa
  for (let i = 0; i < 260; i++) {
    const x = wx + r() * (W.w - wx), y = r() * W.h, s = 60 + r() * 170;
    c.globalAlpha = 0.12; c.fillStyle = ['#6f7a3e', '#33492b', '#80744a', '#4a6b3a'][(r() * 4) | 0];
    c.beginPath(); c.ellipse(x, y, s, s * 0.55, r(), 0, TAU); c.fill();
  }
  c.globalAlpha = 1; c.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const x = wx + 20 + r() * (W.w - wx), y = 150 + r() * W.h, h = 5 + r() * 10;
    c.strokeStyle = ['#85904c', '#567a3e', '#9c8f54', '#44653a'][(r() * 4) | 0]; c.globalAlpha = 0.55; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 1, y - h * 0.6, x + (r() - 0.5) * 9, y - h); c.stroke();
  }
  c.globalAlpha = 1;
  // lối mòn từ cổng
  const path = () => { c.beginPath(); c.moveTo(wx - 30, 800); c.bezierCurveTo(1450, 820, 1450, 560, 1760, 560); c.bezierCurveTo(2100, 560, 2150, 900, 2990, 860); };
  c.strokeStyle = '#77684a'; c.lineWidth = 84; path(); c.stroke(); c.strokeStyle = '#978561'; c.lineWidth = 60; path(); c.stroke();
  // linh mạch khô cạn: vết nứt có ánh kim dưới đáy
  const vein = [[1500, 1590], [1600, 1420], [1560, 1260], [1720, 1120], [1700, 900], [1790, 720], [1760, 520], [1880, 360], [2100, 300], [2260, 170]];
  for (const [col, lw] of [['#4a4a2c', 28], ['#2c281e', 12], ['#e0a03c', 2.5]]) {
    c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); vein.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
    if (lw > 3) for (let i = 1; i < vein.length - 1; i++) { const [x, y] = vein[i], s = i % 2 ? 1 : -1; c.lineWidth = lw * 0.35; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70 * s, y + 24); c.lineTo(x + 120 * s, y + 6); c.stroke(); }
  }
  // sân tông môn: đá lát
  c.save(); c.beginPath(); c.rect(0, 0, wx, W.h); c.clip(); c.fillStyle = '#5d5b54'; c.fillRect(0, 0, wx, W.h);
  for (let y = 0, row = 0; y < W.h; y += 54, row++) for (let x = -(row % 2) * 45; x < wx; x += 90) {
    c.fillStyle = ['#8b8982', '#817f7a', '#94918a', '#797872'][(r() * 4) | 0]; c.fillRect(x + 1.5, y + 1.5, 87, 51);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 1.5, y + 1.5, 87, 3);
    if (r() < 0.09) { c.fillStyle = 'rgba(96,122,66,.4)'; c.beginPath(); c.ellipse(x + r() * 80, y + r() * 50, 16, 8, 0, 0, TAU); c.fill(); }
  }
  c.restore();
  c.fillStyle = 'rgba(226,196,130,.22)'; c.fillRect(560, 735, wx - 560, 130);
  // đồ hình bát quái giữa sân
  c.save(); c.translate(560, 800); c.fillStyle = '#6b7472'; circle(c, 0, 0, 215); c.fill();
  c.strokeStyle = '#d2ae5e'; c.lineWidth = 4; for (const q of [212, 196, 118]) { circle(c, 0, 0, q); c.stroke(); }
  c.fillStyle = '#e0c07a';
  for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU); c.translate(0, -157); trigram(c, i, 56, 9); c.restore(); }
  yinYang(c, 100, '#c9c1ad', '#2a323a'); c.restore();
  // bãi thí luyện của linh thú: đất cháy sém, vòng đá vỡ
  c.save(); c.translate(W.lair.x, W.lair.y);
  for (const [q, col] of [[W.lair.r, 'rgba(20,18,20,.35)'], [W.lair.r * 0.8, 'rgba(58,46,40,.5)'], [W.lair.r * 0.5, 'rgba(26,24,28,.45)']]) { c.fillStyle = col; circle(c, 0, 0, q); c.fill(); }
  for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, q = W.lair.r * (0.96 + r() * 0.06); c.save(); c.translate(Math.cos(a) * q, Math.sin(a) * q); c.rotate(a + r()); c.fillStyle = ['#5c666e', '#48525b', '#6c767d'][(r() * 3) | 0]; c.fillRect(-13, -8, 18 + r() * 14, 12 + r() * 6); c.restore(); }
  c.strokeStyle = '#0c0f14'; for (let i = 0; i < 9; i++) { let a = (i / 9) * TAU, x = 0, y = 0; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 48; y += Math.sin(a) * 48; c.lineTo(x, y); } c.stroke(); }
  c.restore();
  for (const [col, lw] of [['#4a4a2c', 22], ['#2c281e', 10], ['#e0a03c', 2]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(W.lair.x, W.lair.y); c.lineTo(2700, 930); c.lineTo(2650, 800); c.lineTo(2790, 680); c.lineTo(W.vein.x, W.vein.y); c.stroke(); }
  return cv;
}
function talisman(c, x, y, w, h) {
  c.fillStyle = '#ffe08a'; c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeStyle = '#7a3a12'; c.lineWidth = 0.8; c.strokeRect(x - w / 2, y - h / 2, w, h);
  c.strokeStyle = '#c5291d'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y - h * 0.36); c.lineTo(x, y + h * 0.36); c.moveTo(x - w * 0.3, y - h * 0.15); c.lineTo(x + w * 0.3, y - h * 0.15); c.moveTo(x - w * 0.3, y + h * 0.12); c.lineTo(x + w * 0.3, y + h * 0.12); c.stroke();
}


const canvas = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(c); return cv; };
export const talismanCanvas = () => canvas(64, 128, (c) => { c.scale(5.6, 5.6); talisman(c, 5.7, 11.4, 11, 22.4); });
export const sealCanvas = () => canvas(128, 128, (c) => { c.translate(64, 64); seal(c, 0, 0, 56); });
// Bảng Phong Thần: lụa vàng, ba chữ lớn và các cột tên thần.
export const boardCanvas = () => canvas(256, 480, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#ffe08c'); g.addColorStop(0.5, '#f3bd4c'); g.addColorStop(1, '#ffdc84'); c.fillStyle = g; c.fillRect(0, 0, 256, 480);
  c.strokeStyle = '#8e2415'; c.lineWidth = 9; c.strokeRect(12, 12, 232, 456); c.lineWidth = 2.5; c.strokeRect(24, 24, 208, 432);
  c.fillStyle = '#6d0f08'; c.font = '700 118px serif'; [...'封神榜'].forEach((k, i) => c.fillText(k, 128, 104 + i * 136));
  c.globalAlpha = 0.55; c.font = '600 15px serif'; for (const x of [44, 212]) for (let i = 0; i < 20; i++) c.fillText((STEMS + BRANCH)[(i * 7 + x) % 22], x, 48 + i * 20);
});
// Vòng độ kiếp: bát quái vàng trên nền ngọc tối.
export const altarCanvas = () => canvas(1024, 1024, (c) => {
  c.translate(512, 512); const g = c.createRadialGradient(0, 0, 60, 0, 0, 500); g.addColorStop(0, 'rgba(58,66,84,.95)'); g.addColorStop(0.9, 'rgba(34,40,58,.92)'); g.addColorStop(1, 'rgba(34,40,58,0)'); c.fillStyle = g; circle(c, 0, 0, 510); c.fill();
  c.strokeStyle = '#e0b04c'; for (const [q, w] of [[482, 9], [458, 3], [330, 4], [190, 4]]) { c.lineWidth = w; circle(c, 0, 0, q); c.stroke(); }
  c.fillStyle = '#e8c06a'; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU); c.translate(0, -394); trigram(c, i, 130, 20); c.restore(); }
  c.font = '600 44px serif'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.fillText(BRANCH[i], 0, -260); c.restore(); } seal(c, 0, 0, 130);
});
// Vảy kỳ lân: các hàng vảy so le, lặp được.
export const scaleCanvas = () => canvas(256, 256, (c) => {
  c.fillStyle = '#8d8d8d'; c.fillRect(0, 0, 256, 256);
  for (let row = 8; row >= -1; row--) for (let i = -1; i < 9; i++) { const x = i * 32 + (row & 1) * 16, y = row * 32, g = c.createRadialGradient(x, y + 4, 2, x, y + 8, 25); g.addColorStop(0, '#ffffff'); g.addColorStop(0.72, '#d2d2d2'); g.addColorStop(1, '#6a6a6a'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y + 8, 18, 25, 0, 0, TAU); c.fill(); }
});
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
