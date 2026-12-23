// Toàn bộ phần vẽ 2D. Muốn thay bằng sprite/ảnh: sửa drawCultivator() và drawSpirit().
(function (g) {
  const PT = g.PT, { WORLD: W, SECTS, ELEMENTS } = PT, TAU = Math.PI * 2;
  const INK = '#10131f', GOLD = '#ffd36b';
  const STEMS = '甲乙丙丁戊己庚辛壬癸', BRANCH = '子丑寅卯辰巳午未申酉戌亥';
  const TRIGRAMS = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]];
  const calm = g.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const glowCache = {};
  function glow(c, x, y, r, color, a = 1) {
    let t = glowCache[color];
    if (!t) {
      t = glowCache[color] = document.createElement('canvas'); t.width = t.height = 128;
      const k = t.getContext('2d'), gr = k.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, color); gr.addColorStop(0.35, color + '66'); gr.addColorStop(1, color + '00');
      k.fillStyle = gr; k.fillRect(0, 0, 128, 128);
    }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.drawImage(t, x - r, y - r, r * 2, r * 2); c.restore();
  }
  const seeded = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  function shape(c, pts, fill, stroke = INK, lw = 2) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]);
    c.closePath(); c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
  }
  // Ấn ký kim sắc: hình vuông xoay + mắt trận, lặp lại ở mọi manh mối.
  function seal(c, x, y, s, a = 1) {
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

  // ---------- Nền tĩnh, vẽ một lần ----------
  function buildGround() {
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
    // vách núi phía bắc
    for (let k = 0; k < 3; k++) {
      c.fillStyle = ['#1a2334', '#151c2b', '#0f1522'][k]; c.beginPath(); c.moveTo(0, 0);
      const base = 150 - k * 36; c.lineTo(0, base);
      for (let x = 0; x <= W.w; x += 70) c.lineTo(x, base - 22 + r() * 40);
      c.lineTo(W.w, 0); c.fill();
    }
    drawHall(c, 560, 178);
    // tường sơn môn (phần trên cổng nằm sau nhân vật, phần dưới cổng vẽ theo thứ tự y)
    drawWall(c, 0, W.gateY0);
    return cv;
  }
  function drawWall(c, y0, y1) {
    c.fillStyle = '#191f30'; c.fillRect(W.wallX - 24, y0, 48, y1 - y0);
    c.fillStyle = '#59637d'; c.fillRect(W.wallX - 20, y0, 40, y1 - y0);
    for (let y = y0; y < y1; y += 26) { c.fillStyle = '#28334b'; c.fillRect(W.wallX - 24, y, 48, 13); c.fillStyle = '#46587a'; c.fillRect(W.wallX - 24, y, 48, 3); }
  }
  function roof(c, x, y, w, h, col) {
    shape(c, [x - w / 2, y, x - w * 0.36, y - h * 0.25, x - w * 0.25, y - h, x, y - h * 0.96, x + w * 0.25, y - h, x + w * 0.36, y - h * 0.25, x + w / 2, y, x, y - h * 0.18, x - w / 2, y], col, INK, 3);
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2;
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(x + (i * w) / 18, y - h * 0.93); c.lineTo(x + (i * w) / 11.5, y - h * 0.16); c.stroke(); }
  }
  function drawHall(c, x, y) {
    c.fillStyle = '#525c74'; c.fillRect(x - 215, y + 92, 430, 24); c.fillStyle = '#697490'; c.fillRect(x - 200, y + 80, 400, 14);
    c.fillStyle = '#402a2c'; c.fillRect(x - 170, y - 10, 340, 92);
    c.fillStyle = '#e8b65a'; for (const k of [-110, -55, 55, 110]) c.fillRect(x + k - 17, y + 14, 34, 50);
    c.strokeStyle = '#402a2c'; c.lineWidth = 3; for (const k of [-110, -55, 55, 110]) { c.beginPath(); c.moveTo(x + k, y + 14); c.lineTo(x + k, y + 64); c.moveTo(x + k - 17, y + 39); c.lineTo(x + k + 17, y + 39); c.stroke(); }
    c.fillStyle = '#1d1420'; c.fillRect(x - 26, y + 8, 52, 74);
    c.fillStyle = '#8f3b36'; for (const k of [-165, -84, 84, 165]) c.fillRect(x + k - 8, y - 10, 16, 92);
    roof(c, x, y, 470, 74, '#2b4257'); c.fillStyle = '#402a2c'; c.fillRect(x - 85, y - 92, 170, 32); roof(c, x, y - 88, 270, 56, '#33506a');
  }

  // ---------- Nhân vật ----------
  // o: {sect, face, moving, walk, aim, atk(0..1), med, time, element, down, white}
  PT.drawCultivator = function (c, x, y, o) {
    const phap = o.sect === 'phap', t = o.time;
    const col = o.master ? ['#d9d6cc', '#a8a497', phap ? '#7c51c9' : '#c98b22'] : phap ? ['#7a4fd0', '#4d2f94', '#e3d2ff'] : ['#e2a52e', '#a8661a', '#fff0bd'];
    c.save(); c.translate(x, y); if (o.scale) c.scale(o.scale, o.scale);
    c.fillStyle = 'rgba(4,7,14,.45)'; c.beginPath(); c.ellipse(0, 2, 19, 7, 0, 0, TAU); c.fill();
    if (o.down) { c.translate(0, -6); c.rotate(-1.45 * o.face); }
    c.scale(o.face, 1);
    const bob = o.moving ? Math.abs(Math.sin(o.walk)) * 3 : Math.sin(t * 2.2) * 1, sw = o.moving ? Math.sin(o.walk) * 5 : Math.sin(t * 1.7) * 1.4;
    if (o.med) {
      c.translate(0, -8 - Math.sin(t * 2) * 3);
      shape(c, [-25, 0, -22, -14, 0, -15, 22, -14, 25, 0, 0, 9, -25, 0], col[1]);
    } else {
      c.translate(0, -bob);
      c.fillStyle = '#20212f'; c.fillRect(-9 + sw * 0.7, -6 + bob, 8, 6); c.fillRect(2 - sw * 0.7, -6 + bob, 8, 6);
      shape(c, [-8, -36, -16, -20, -18 - sw, -4, 0, 1, 17 - sw, -4, 15, -20, 8, -36, 0, -39, -8, -36], col[0]);
      shape(c, [-2, -26, -5, -14, -6 - sw, -2, 1, 0, 7 - sw, -2, 5, -14, 2, -26, 0, -27, -2, -26], col[2], null);
    }
    // tay sau + thân
    shape(c, [-8, -35, -19, -28, -17 - sw * 0.5, -17, -11, -15, -8, -18, -5, -26, -4, -34, -6, -36, -8, -35], col[1]);
    shape(c, [-10, -36, -11, -26, -8, -21, 0, -19, 8, -21, 11, -26, 10, -36, 0, -41, -10, -36], col[0]);
    c.strokeStyle = col[2]; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-5, -38); c.lineTo(2, -29); c.lineTo(6, -38); c.stroke();
    c.fillStyle = o.master ? col[2] : phap ? '#2b1a5c' : '#8c2f24'; c.fillRect(-10, -25, 20, 4.5);
    // tóc sau, đầu
    const hair = o.master ? '#dfe3ea' : '#171826';
    shape(c, [-11, -52, -18, -40, -14 - sw * 0.8, -28, -8, -30, -5, -42, -4, -52, -11, -52], hair, null);
    c.fillStyle = '#ffe2c4'; circle(c, 1, -49, 11.5); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    shape(c, [-11, -48, -14, -63, 1, -63, 15, -62, 13, -50, 9, -56, 5, -57, 0, -52, -4, -56, -7, -53, -11, -48], hair);
    c.fillStyle = '#ffe2c4'; circle(c, -9, -47, 2.6); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2.2; c.lineCap = 'round';
    if (o.med || o.down) { c.beginPath(); c.moveTo(2, -47); c.lineTo(5, -46.5); c.moveTo(8.5, -46.5); c.lineTo(11, -47); c.stroke(); }
    else { c.fillStyle = INK; c.beginPath(); c.ellipse(3.6, -47.5, 1.6, 2.6, 0, 0, TAU); c.ellipse(9.4, -47.5, 1.5, 2.6, 0, 0, TAU); c.fill(); }
    if (o.master) shape(c, [-1, -42, 4, -40, 9, -42, 10, -30, 4, -23, 0, -31, -1, -42], '#eef0f4', '#a9adb8', 1);
    if (phap) { // búi tóc + trâm ngọc
      c.fillStyle = hair; circle(c, 0, -66, 6); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-8, -64); c.lineTo(9, -68); c.stroke();
    } else { // mũ đạo sĩ
      shape(c, [-11, -57, -10, -67, -7, -71, 1, -74, 9, -71, 12, -67, 13, -57, 1, -61, -11, -57], o.master ? '#6b4a16' : '#262432');
      c.fillStyle = GOLD; circle(c, 2, -65, 3); c.fill();
    }
    // tay trước + pháp khí
    const lift = o.atk > 0 ? Math.sin(o.atk * Math.PI) : 0;
    c.save(); c.translate(6, -33);
    if (o.med) c.rotate(1.0); else c.rotate(-lift * 1.1 + (o.moving ? sw * 0.03 : 0));
    shape(c, [-3, -3, 8, -2, 15, 6, 14, 13, 7, 14, 0, 8, -3, 4, -4, 0, -3, -3], col[0]);
    c.fillStyle = '#ffe2c4'; circle(c, 14, 10, 3.2); c.fill();
    if (!o.med && phap) {
      c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(12, 34); c.lineTo(17, -24); c.stroke();
      c.strokeStyle = '#8b5a35'; c.lineWidth = 2.6; c.stroke();
      const ec = ELEMENTS[o.element || 0].color; c.strokeStyle = GOLD; c.lineWidth = 2.4; c.beginPath(); c.arc(18, -31, 8, 0.9, 5.6); c.stroke();
      glow(c, 18, -31, 22 + lift * 14, ec, 0.9); c.fillStyle = ec; circle(c, 18, -31, 4.2); c.fill(); c.fillStyle = '#fff'; circle(c, 17, -32, 1.5); c.fill();
    } else if (!o.med) for (let i = 0; i < 3; i++) { c.save(); c.translate(15, 8); c.rotate(-0.35 + i * 0.4); talisman(c, 0, -10, 7, 15); c.restore(); }
    c.restore();
    c.restore();
    // vật quay quanh thân
    if (!o.down && !o.master) {
      const n = phap ? 5 : 3, R = (o.med ? 36 : 27) * (o.scale || 1), k = o.scale || 1;
      for (let i = 0; i < n; i++) {
        const a = t * (o.med ? 2.4 : 1.3) + (i / n) * TAU, ox = x + Math.cos(a) * R, oy = y - 28 * k + Math.sin(a) * R * 0.38;
        if (phap) { glow(c, ox, oy, 9 * k, ELEMENTS[i].color, 0.75); c.fillStyle = ELEMENTS[i].color; circle(c, ox, oy, 2.4 * k); c.fill(); }
        else { c.save(); c.translate(ox, oy); c.scale(k, k); c.rotate(Math.sin(a) * 0.3); glow(c, 0, 0, 13, '#ffc94a', 0.4); talisman(c, 0, 0, 6, 13); c.restore(); }
      }
    }
  };
  function talisman(c, x, y, w, h) {
    c.fillStyle = '#ffe08a'; c.fillRect(x - w / 2, y - h / 2, w, h); c.strokeStyle = '#7a3a12'; c.lineWidth = 0.8; c.strokeRect(x - w / 2, y - h / 2, w, h);
    c.strokeStyle = '#c5291d'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y - h * 0.36); c.lineTo(x, y + h * 0.36); c.moveTo(x - w * 0.3, y - h * 0.15); c.lineTo(x + w * 0.3, y - h * 0.15); c.moveTo(x - w * 0.3, y + h * 0.12); c.lineTo(x + w * 0.3, y + h * 0.12); c.stroke();
  }

  function drawSpirit(c, e, time) {
    const t = time + e.seed, r = e.r, sp = e.spawnT > 0 ? 1 - e.spawnT / 0.8 : 1, d = e.def;
    c.save(); c.translate(e.x, e.y); c.globalAlpha = sp;
    c.fillStyle = 'rgba(3,5,10,.42)'; c.beginPath(); c.ellipse(0, 2, r, r * 0.35, 0, 0, TAU); c.fill();
    const float = Math.sin(t * 3) * 3 - (e.kind === 'troc' ? 2 : 8);
    c.translate(0, float - r * 0.75);
    if (e.wind > 0) { const k = 1 - e.wind / d.wind; c.scale(1 + k * 0.18, 1 + k * 0.1); }
    if (e.stun > 0 && !calm) c.translate(Math.sin(time * 50) * 1.2, 0);
    glow(c, 0, 0, r * 2.1, e.kind === 'phieu' ? '#2f8f8a' : '#6a35a8', 0.4 * sp);
    const tone = { ta: ['#3b2852', '#140d22'], phieu: ['#2b5560', '#0b1a22'], troc: ['#4d4434', '#17120e'], dai: ['#542349', '#130916'] }[e.kind];
    const gr = c.createRadialGradient(0, -r * 0.4, r * 0.1, 0, 0, r * 1.5); gr.addColorStop(0, e.flash > 0 ? '#fff' : tone[0]); gr.addColorStop(1, e.flash > 0 ? '#d8c8ff' : tone[1]);
    c.beginPath();
    const N = 22, tail = e.kind === 'phieu' ? 1.5 : e.kind === 'troc' ? 0.95 : 1.15;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU - Math.PI / 2, up = Math.sin(a) < 0;
      let k = r * (1 + 0.09 * Math.sin(a * 5 + t * 4) + 0.05 * Math.sin(a * 9 - t * 6));
      let px = Math.cos(a) * k * (e.kind === 'phieu' ? 0.8 : 1), py = Math.sin(a) * k * (up ? 1.12 : tail);
      if (!up) py += Math.abs(Math.sin(i * 2.1 + t * 3)) * r * 0.25;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = gr; c.fill(); c.strokeStyle = 'rgba(178,140,232,.55)'; c.lineWidth = 1.6; c.stroke();
    if (e.kind === 'ta' || e.kind === 'dai') for (const s of [-1, 1]) shape(c, [s * r * 0.4, -r * 0.85, s * r * 0.8, -r * 1.2, s * r * 0.7, -r * 1.65, s * r * 1.0, -r * 1.1, s * r * 0.75, -r * 0.6], tone[1], 'rgba(178,140,232,.5)', 1.3);
    const eye = e.wind > 0 ? '#ff5a4a' : e.kind === 'phieu' ? '#8ff5e4' : e.kind === 'troc' ? '#e0b45a' : '#cda2ff', f = e.face * r * 0.14;
    if (e.kind === 'phieu') { c.fillStyle = '#d7dfda'; c.beginPath(); c.ellipse(f, -r * 0.2, r * 0.48, r * 0.66, 0, 0, TAU); c.fill(); c.fillStyle = '#0b1a22'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(f + s * r * 0.2, -r * 0.25, r * 0.12, r * 0.2, s * 0.3, 0, TAU); c.fill(); } }
    for (const [ex, ey] of e.kind === 'troc' ? [[-0.4, -0.3], [0.35, -0.4], [0.05, 0.05]] : [[-0.32, -0.2], [0.32, -0.2]]) {
      const X = f + ex * r * (e.kind === 'phieu' ? 0.62 : 1), Y = ey * r - (e.kind === 'phieu' ? r * 0.05 : 0);
      glow(c, X, Y, r * 0.42, eye, 0.9); if (e.kind !== 'phieu') { c.fillStyle = eye; c.beginPath(); c.ellipse(X, Y, r * 0.15, r * 0.09, ex > 0 ? -0.35 : 0.35, 0, TAU); c.fill(); }
    }
    if (e.kind === 'dai') { glow(c, 0, -r * 0.66, 24, GOLD, 0.6); seal(c, 0, -r * 0.66, 9); }
    c.restore();
    const top = e.y - r * 2.1 - 12;
    if (e.hp < e.maxHp || d.elite) { const w = d.elite ? 90 : r * 2; c.fillStyle = 'rgba(8,10,18,.8)'; c.fillRect(e.x - w / 2 - 1, top - 1, w + 2, 6); c.fillStyle = d.elite ? '#ff6a5a' : '#c78bff'; c.fillRect(e.x - w / 2, top, (w * Math.max(0, e.hp)) / e.maxHp, 4); }
    bindings(c, e, time, top);
  }
  function bindings(c, e, time, top) {
    if (e.root > 0 || e.stun > 0) for (let i = 0; i < 4; i++) { const a = time * 3 + (i / 4) * TAU; c.save(); c.translate(e.x + Math.cos(a) * e.r * 1.15, e.y - e.r * 0.5 + Math.sin(a) * e.r * 0.45); glow(c, 0, 0, 14, '#ffc94a', 0.5); talisman(c, 0, 0, 7, 14); c.restore(); }
    if (e.stun > 0) { c.fillStyle = GOLD; for (let i = 0; i < 3; i++) { const a = time * 6 + (i / 3) * TAU; circle(c, e.x + Math.cos(a) * 13, top - 7 + Math.sin(a) * 3.5, 2.4); c.fill(); } }
    for (let i = 0; i < e.stacks; i++) talisman(c, e.x - 6 + i * 12, top - 6, 6, 11);
    if (e.slow > 0) { c.strokeStyle = '#5db8ff'; c.globalAlpha = 0.6; c.lineWidth = 2; c.beginPath(); c.ellipse(e.x, e.y + 2, e.r * 1.1, e.r * 0.42, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    if (e.burn > 0) for (let i = 0; i < 3; i++) { const k = (time * 1.8 + i / 3) % 1; glow(c, e.x + Math.sin(i * 9 + time * 5) * e.r * 0.6, e.y - k * e.r * 2, 9 * (1 - k) + 3, '#ff7a4d', 0.9 * (1 - k)); }
  }
  function drawDummy(c, e, time) {
    c.save(); c.translate(e.x, e.y); c.fillStyle = 'rgba(4,7,14,.45)'; c.beginPath(); c.ellipse(0, 2, 19, 7, 0, 0, TAU); c.fill();
    c.rotate(Math.sin(time * 28) * 0.13 * e.wobble);
    const wood = e.flash > 0 ? '#fff2d8' : '#a8743f'; c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = wood;
    c.fillRect(-4, -14, 8, 14); c.strokeRect(-4, -14, 8, 14); c.fillRect(-26, -40, 52, 7); c.strokeRect(-26, -40, 52, 7);
    c.beginPath(); c.roundRect(-13, -50, 26, 38, 6); c.fill(); c.stroke(); circle(c, 0, -60, 11); c.fill(); c.stroke();
    c.strokeStyle = '#6b4421'; circle(c, 0, -60, 5); c.stroke(); c.strokeStyle = '#c0392b'; c.lineWidth = 2.5; circle(c, 0, -31, 7); c.stroke(); circle(c, 0, -31, 2); c.stroke();
    c.restore(); bindings(c, e, time, e.y - 76);
  }

  function drawArray(c, a, time) {
    const k = Math.min(1, a.t / 0.3), out = Math.min(1, (a.dur - a.t) / 0.5), phu = a.kind === 'phu', col = phu ? '#ffc230' : '#a45cff';
    c.save(); c.translate(a.x, a.y); c.globalAlpha = out; c.scale(k, k * 0.86);
    glow(c, 0, 0, a.r * 1.5, col, 0.55);
    c.fillStyle = phu ? 'rgba(255,186,40,.13)' : 'rgba(140,70,255,.17)'; circle(c, 0, 0, a.r); c.fill();
    c.strokeStyle = col; c.lineWidth = 3.5; circle(c, 0, 0, a.r); c.stroke(); c.lineWidth = 1.5; circle(c, 0, 0, a.r * 0.93); c.stroke(); circle(c, 0, 0, a.r * 0.6); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (phu) {
      c.fillStyle = '#ffe39a'; c.font = '600 15px serif';
      for (let i = 0; i < 12; i++) { c.save(); c.rotate(time * 0.5 + (i / 12) * TAU); c.fillText(BRANCH[i], 0, -a.r * 0.83); c.restore(); }
      for (let i = 0; i < 10; i++) { c.save(); c.rotate(-time * 0.7 + (i / 10) * TAU); c.fillText(STEMS[i], 0, -a.r * 0.5); c.restore(); }
      c.beginPath(); for (let i = 0; i < 4; i++) { const q = time * 0.5 + (i * TAU) / 3; c[i ? 'lineTo' : 'moveTo'](Math.cos(q) * a.r * 0.6, Math.sin(q) * a.r * 0.6); } c.stroke();
      c.beginPath(); for (let i = 0; i < 4; i++) { const q = time * 0.5 + Math.PI + (i * TAU) / 3; c[i ? 'lineTo' : 'moveTo'](Math.cos(q) * a.r * 0.6, Math.sin(q) * a.r * 0.6); } c.stroke();
    } else {
      c.fillStyle = '#e4ccff';
      for (let i = 0; i < 8; i++) { c.save(); c.rotate(time * 0.45 + (i / 8) * TAU); c.translate(0, -a.r * 0.765); trigram(c, i, 38, 6); c.restore(); }
      c.save(); c.rotate(-time * 0.9); yinYang(c, a.r * 0.26, '#eadcff', '#3a1a78'); c.restore();
      ELEMENTS.forEach((el, i) => { const q = -time * 0.6 + (i / 5) * TAU; glow(c, Math.cos(q) * a.r * 0.45, Math.sin(q) * a.r * 0.45, 22, el.color, 1); });
    }
    c.restore();
    if (phu) for (let i = 0; i < 8; i++) { const q = -time * 1.2 + (i / 8) * TAU; c.save(); c.globalAlpha = out; c.translate(a.x + Math.cos(q) * a.r * k, a.y + Math.sin(q) * a.r * 0.86 * k - 26 - Math.sin(time * 3 + i) * 5); glow(c, 0, 0, 20, '#ffc94a', 0.5); talisman(c, 0, 0, 10, 21); c.restore(); }
  }

  function drawObstacle(c, o, time) {
    c.save(); c.translate(o.x, o.y); c.fillStyle = 'rgba(4,7,14,.4)'; c.beginPath(); c.ellipse(0, 4, o.r * 1.2, o.r * 0.45, 0, 0, TAU); c.fill();
    const sway = Math.sin(time * 0.9 + o.x) * 2;
    if (o.kind === 'rock') {
      const r = o.r; shape(c, [-r, 5, -r * 1.05, -r * 0.7, -r * 0.3, -r * 1.15, r * 0.5, -r * 1.35, r * 0.85, -r * 0.5, r * 1.1, 0, r * 0.8, 9, 0, 13, -r, 5], '#4f5a63');
      shape(c, [-r * 0.6, -r * 0.7, -r * 0.2, -r * 1.05, r * 0.3, -r * 1.05, r * 0.2, -r * 0.6, -r * 0.6, -r * 0.7], '#75828a', null);
    } else {
      c.strokeStyle = INK; c.lineCap = 'round'; const dead = o.kind === 'dead';
      for (const [col, ex] of [[INK, 4], [dead ? '#5b4a44' : '#6d4a36', 0]]) {
        c.strokeStyle = col; c.lineWidth = 12 + ex; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -40, 4 + sway, -80); c.stroke();
        c.lineWidth = 5 + ex; c.beginPath(); c.moveTo(-3, -45); c.quadraticCurveTo(-26, -58, -36 + sway, -88); c.moveTo(2, -66); c.quadraticCurveTo(24, -76, 38 + sway, -104); c.moveTo(4 + sway, -78); c.lineTo(-6 + sway, -116); c.stroke();
      }
      if (!dead) for (const [x, y, w] of [[-34, -86, 38], [36, -100, 40], [0, -122, 50], [2, -84, 34]]) {
        c.fillStyle = '#12241f'; c.beginPath(); c.ellipse(x + sway, y + 3, w + 2, 19, 0, 0, TAU); c.fill();
        c.fillStyle = '#2a5a49'; c.beginPath(); c.ellipse(x + sway, y, w, 16, 0, 0, TAU); c.fill(); c.fillStyle = '#3f7a5f'; c.beginPath(); c.ellipse(x + sway - 5, y - 5, w * 0.7, 8, 0, 0, TAU); c.fill();
      }
    }
    c.restore();
  }
  function drawStele(c, x, y, time, read) {
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(4,7,14,.45)'; c.beginPath(); c.ellipse(0, 4, 40, 13, 0, 0, TAU); c.fill();
    c.fillStyle = '#3c454f'; c.strokeStyle = INK; c.lineWidth = 2.5; c.fillRect(-34, -14, 68, 17); c.strokeRect(-34, -14, 68, 17);
    c.beginPath(); c.moveTo(-23, -14); c.lineTo(-25, -88); c.lineTo(-8, -98); c.lineTo(2, -80); c.lineTo(13, -84); c.lineTo(24, -60); c.lineTo(22, -14); c.closePath(); c.fillStyle = '#66727d'; c.fill(); c.stroke();
    c.lineWidth = 1.8; c.beginPath(); c.moveTo(2, -80); c.lineTo(-6, -60); c.lineTo(4, -44); c.lineTo(-4, -20); c.stroke();
    shape(c, [36, 4, 34, -14, 48, -18, 58, -8, 54, 5, 44, 9, 36, 4], '#5a6670');
    const p = 0.6 + Math.sin(time * 2.4) * 0.3; glow(c, 0, -50, read ? 40 : 60, '#ffb938', p); seal(c, 0, -50, 13, 0.6 + p * 0.4);
    c.restore();
    for (let i = 0; i < 7; i++) { const k = (time * 0.33 + i / 7) % 1; glow(c, x + Math.sin(i * 5 + time) * 20, y - 60 - k * 190, 7, '#ffcf5a', (1 - k) * 0.9); } // linh khí chảy ngược lên trời
  }
  function drawGate(c, open, time) {
    const x = W.wallX, a = W.gateY0, b = W.gateY1;
    c.save(); c.globalCompositeOperation = 'lighter'; const al = (open ? 0.1 : 0.32) + Math.sin(time * 2) * 0.05;
    c.fillStyle = `rgba(255,205,96,${al})`; c.fillRect(x - 8, a, 16, b - a); c.restore();
    if (!open) for (let y = a + 28; y < b; y += 46) seal(c, x, y, 12, 0.75);
  }
  function drawPillar(c, y) {
    const x = W.wallX; c.fillStyle = '#8f3b36'; c.strokeStyle = INK; c.lineWidth = 2.5; c.fillRect(x - 15, y - 92, 30, 96); c.strokeRect(x - 15, y - 92, 30, 96);
    c.fillStyle = '#5d2526'; c.fillRect(x - 15, y - 14, 30, 18); roof(c, x, y - 88, 92, 34, '#2b4257'); glow(c, x, y - 66, 46, '#ff9a3c', 0.6); c.fillStyle = '#ffb54d'; c.beginPath(); c.ellipse(x, y - 66, 8, 10, 0, 0, TAU); c.fill();
  }
  function drawStone(c, s, time) {
    const y = s.y - 14 - Math.sin(time * 2.6 + s.seed) * 4; c.fillStyle = 'rgba(4,7,14,.4)'; c.beginPath(); c.ellipse(s.x, s.y, 10, 4, 0, 0, TAU); c.fill();
    glow(c, s.x, y, 34, '#3fe0a0', 0.6); c.save(); c.translate(s.x, y);
    c.fillStyle = '#35c98f'; c.beginPath(); c.moveTo(0, -14); c.lineTo(8, -3); c.lineTo(5, 11); c.lineTo(-5, 11); c.lineTo(-8, -3); c.closePath(); c.fill(); c.strokeStyle = '#0c3b2c'; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = '#bdffe0'; c.beginPath(); c.moveTo(0, -14); c.lineTo(2, -2); c.lineTo(-5, 11); c.lineTo(-8, -3); c.closePath(); c.fill(); c.restore();
  }

  // ---------- Hiệu ứng + khung hình ----------
  PT.createView = function (canvas) {
    const c = canvas.getContext('2d'), ground = buildGround();
    const v = { cam: { x: W.spawn.x, y: W.spawn.y }, zoom: 1, vw: 0, vh: 0, shake: 0 };
    let parts = [], nums = [], rings = [], pillar = null, vig;
    v.resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1); canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
      v.zoom = Math.max(canvas.height / 760, canvas.width / 1500); v.dpr = dpr; v.vw = canvas.width / v.zoom; v.vh = canvas.height / v.zoom;
      vig = c.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height * 0.35, canvas.width / 2, canvas.height / 2, canvas.width * 0.68); vig.addColorStop(0, 'rgba(6,9,20,0)'); vig.addColorStop(1, 'rgba(6,9,20,.72)');
    };
    v.reset = () => { parts = []; nums = []; rings = []; pillar = null; };
    v.toWorld = (mx, my) => ({ x: v.cam.x + (mx * v.dpr - canvas.width / 2) / v.zoom, y: v.cam.y + (my * v.dpr - canvas.height / 2) / v.zoom });
    const burst = (x, y, n, col, sp, size = 9, up = 0) => { for (let i = 0; i < n && parts.length < 420; i++) { const a = Math.random() * TAU, s = sp * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, t: 0, life: 0.35 + Math.random() * 0.45, col, size: size * (0.5 + Math.random()) }); } };
    const text = (x, y, s, col, size = 17) => nums.push({ x: x + (Math.random() - 0.5) * 16, y, s, col, size, t: 0 });
    const ring = (x, y, r, col, life = 0.35) => rings.push({ x, y, r, col, life, t: 0 });

    v.event = (e, sim) => {
      if (e.type === 'hit') { text(e.x, e.y - 14, e.n, e.color || '#fff', e.dot ? 13 : 18); if (!e.dot) burst(e.x, e.y, 5, e.color || '#ffffff', 130, 8); }
      if (e.type === 'blast') { ring(e.x, e.y - 12, e.r, e.color); burst(e.x, e.y - 12, 9, e.color, 170, 12); }
      if (e.type === 'kill') { burst(e.x, e.y - e.r, e.elite ? 50 : 15, '#8d5bd6', e.elite ? 300 : 150, 15, 40); ring(e.x, e.y - e.r * 0.5, e.r * 2.4, '#b98cff'); if (e.inArray) text(e.x, e.y - e.r * 2 - 18, 'Trận diệt ×1,5', GOLD, 14); v.shake = Math.max(v.shake, e.elite ? 11 : 2); }
      if (e.type === 'gain') { text(e.x, e.y - 38, `+${Math.round(e.n)} Tu Vi`, '#7ff0c0', e.source === 'bia' ? 20 : 14); if (e.source === 'thach') burst(e.x, e.y - 14, 12, '#3fe0a0', 120, 9, 40); }
      if (e.type === 'hurt') { text(e.x, e.y - 60, `-${e.n}`, '#ff6b5e', 20); burst(e.x, e.y - 28, 8, '#ff6b5e', 150, 8); v.shake = Math.max(v.shake, 6); }
      if (e.type === 'strike') ring(e.x, e.y, e.r, e.elite ? '#ff5a4a' : '#a372d8', e.elite ? 0.5 : 0.25), e.elite && (v.shake = Math.max(v.shake, 6));
      if (e.type === 'array') { ring(e.x, e.y, e.r * 1.25, SECTS[e.kind].color, 0.5); burst(e.x, e.y, 26, SECTS[e.kind].color, 260, 11); v.shake = Math.max(v.shake, 3); }
      if (e.type === 'bind') burst(e.x, e.y - 14, 10, '#ffc94a', 110, 9);
      if (e.type === 'fizzle') burst(e.x, e.y - 12, 3, '#b9c6e6', 70, 6);
      if (e.type === 'break') { pillar = { t: 0, col: sim.sect.color }; for (let i = 0; i < 3; i++) ring(e.x, e.y, 170 + i * 110, i % 2 ? sim.sect.color : GOLD, 0.7 + i * 0.25); burst(e.x, e.y - 20, 70, GOLD, 380, 14, 80); v.shake = 10; }
    };

    v.draw = (sim, dt) => {
      const p = sim.player, t = sim.time, hw = v.vw / 2, hh = v.vh / 2, f = 1 - Math.exp(-7 * dt), cl = (a, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, a)));
      v.cam.x += (cl(p.x, hw, W.w - hw) - v.cam.x) * f; v.cam.y += (cl(p.y - 20, hh, W.h - hh) - v.cam.y) * f;
      v.shake = Math.max(0, v.shake - dt * 26); const sh = calm ? 0 : v.shake;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0f1522'; c.fillRect(0, 0, canvas.width, canvas.height);
      c.setTransform(v.zoom, 0, 0, v.zoom, canvas.width / 2 - (v.cam.x + (Math.random() - 0.5) * sh) * v.zoom, canvas.height / 2 - (v.cam.y + (Math.random() - 0.5) * sh) * v.zoom);
      c.drawImage(ground, 0, 0);
      const seen = (o, m = 150) => Math.abs(o.x - v.cam.x) < hw + m && Math.abs(o.y - v.cam.y) < hh + m;
      for (const a of sim.arrays) drawArray(c, a, t);
      // vùng báo đòn
      for (const e of sim.enemies) if (e.wind > 0 && !e.def.ranged) { const k = 1 - e.wind / e.def.wind; c.strokeStyle = `rgba(255,86,70,${0.35 + k * 0.5})`; c.fillStyle = `rgba(255,70,60,${0.1 + k * 0.16})`; c.lineWidth = 2; circle(c, e.x, e.y, e.def.reach); c.stroke(); circle(c, e.x, e.y, e.def.reach * k); c.fill(); }
      if (p.meditating) { const col = sim.sect.color; for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i / 2) % 1; c.strokeStyle = col; c.globalAlpha = k * 0.8; c.lineWidth = 2.5; c.beginPath(); c.ellipse(p.x, p.y, 78 * (1 - k) + 14, (78 * (1 - k) + 14) * 0.45, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; glow(c, p.x, p.y - 20, 80, col, sim.khi > 1 ? 0.6 : 0.2); if (sim.khi > 1) for (let i = 0; i < 8; i++) { const k = (t * 0.8 + i / 8) % 1, a = i * 2.4 + t * 0.6; glow(c, p.x + Math.cos(a) * 95 * (1 - k), p.y - 26 + Math.sin(a) * 60 * (1 - k), 8, '#9fffd8', k); } }
      glow(c, p.x, p.y - 20, 130, '#5b6fae', 0.22);

      drawGate(c, sim.gateOpen(), t);
      const list = [];
      for (const o of PT.OBSTACLES) if (seen(o, 190)) list.push([o.y, () => drawObstacle(c, o, t)]);
      for (const s of sim.stones) if (seen(s)) list.push([s.y, () => drawStone(c, s, t)]);
      for (const e of sim.enemies) if (seen(e)) list.push([e.y, () => (e.dummy ? drawDummy(c, e, t) : drawSpirit(c, e, t))]);
      list.push([W.gateY0, () => drawPillar(c, W.gateY0)], [W.gateY1, () => { drawWall(c, W.gateY1, W.h); drawPillar(c, W.gateY1); }]);
      list.push([W.stele.y, () => drawStele(c, W.stele.x, W.stele.y, t, sim.flags.stele)]);
      list.push([W.master.y, () => PT.drawCultivator(c, W.master.x, W.master.y, { sect: sim.sectId, master: true, face: p.x >= W.master.x ? 1 : -1, time: t, walk: 0, atk: 0 })]);
      list.push([p.y, () => { if (p.invuln > 0 && p.hurtT > 0) c.globalAlpha = 0.55; PT.drawCultivator(c, p.x, p.y - (p.breakT ? Math.sin((1 - p.breakT / 1.6) * Math.PI) * 34 : 0), { sect: sim.sectId, face: p.face, moving: p.moving, walk: p.walk, atk: p.atkAnim / 0.22 > 1 ? 1 : p.atkAnim / 0.22, med: p.meditating || p.breakT > 0, time: t, element: p.element, down: p.down > 0 }); c.globalAlpha = 1; }]);
      list.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());

      for (const m of sim.motes) { glow(c, m.x, m.y - 8, 20, '#5df2b4', 0.95); c.fillStyle = '#e4fff3'; circle(c, m.x, m.y - 8, 2.8); c.fill(); }
      for (const s of sim.shots) {
        const a = Math.atan2(s.vy, s.vx), y = s.y - 16;
        if (s.kind === 'phu') { glow(c, s.x, y, 28, '#ffb938', 0.7); c.save(); c.translate(s.x, y); c.rotate(a + Math.PI / 2 + Math.sin(t * 22) * 0.25); talisman(c, 0, 0, 11, 23); c.restore(); }
        else { const col = s.mine ? ELEMENTS[s.el].color : '#4fd6c4'; for (let i = 4; i >= 0; i--) glow(c, s.x - Math.cos(a) * i * 8, y - Math.sin(a) * i * 8, 23 - i * 3.5, col, 1 - i * 0.18); c.fillStyle = '#fff'; circle(c, s.x, y, s.mine ? 4.5 : 3.5); c.fill(); }
      }
      for (const r of rings) { r.t += dt; const k = Math.min(1, r.t / r.life); c.globalAlpha = 1 - k; c.strokeStyle = r.col; c.lineWidth = 5 * (1 - k) + 1; circle(c, r.x, r.y, r.r * (1 - (1 - k) ** 3)); c.stroke(); } c.globalAlpha = 1;
      rings = rings.filter((r) => r.t < r.life);
      for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 3 * dt; q.vy *= 1 - 3 * dt; const k = 1 - q.t / q.life; if (k > 0) glow(c, q.x, q.y, q.size * k + 1, q.col, k); }
      parts = parts.filter((q) => q.t < q.life);
      if (pillar) { pillar.t += dt; const k = pillar.t / 1.6; if (k >= 1) pillar = null; else { const w = 74 * Math.sin(k * Math.PI), gr = c.createLinearGradient(p.x - w, 0, p.x + w, 0); gr.addColorStop(0, pillar.col + '00'); gr.addColorStop(0.5, '#fff3c4'); gr.addColorStop(1, pillar.col + '00'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.75; c.fillStyle = gr; c.fillRect(p.x - w, p.y - 1200, w * 2, 1205); c.restore(); } }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      for (const n of nums) { n.t += dt; const k = n.t / 0.9; c.globalAlpha = k > 0.6 ? Math.max(0, (1 - k) / 0.4) : 1; c.font = `700 ${n.size}px "Be Vietnam Pro", system-ui, sans-serif`; c.strokeStyle = 'rgba(8,10,20,.85)'; c.lineWidth = 4; const y = n.y - 42 * (1 - (1 - Math.min(1, k)) ** 2); c.strokeText(n.s, n.x, y); c.fillStyle = n.col; c.fillText(n.s, n.x, y); } c.globalAlpha = 1;
      nums = nums.filter((n) => n.t < 0.9);

      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = vig; c.fillRect(0, 0, canvas.width, canvas.height);
      const low = p.hp / sim.maxHp(); if (low < 0.35 && !p.down) { c.fillStyle = `rgba(190,30,30,${(0.35 - low) * 0.5})`; c.fillRect(0, 0, canvas.width, canvas.height); }
      if (p.down) { c.fillStyle = `rgba(5,6,12,${0.75 * (1 - Math.max(0, p.down - 0.4) / 2)})`; c.fillRect(0, 0, canvas.width, canvas.height); }
      // mũi tên chỉ Tà Linh ngoài khung hình
      for (const e of sim.enemies) if (!e.dummy && !seen(e, -10)) { const a = Math.atan2(e.y - v.cam.y, e.x - v.cam.x), k = Math.min((canvas.width / 2 - 46) / Math.abs(Math.cos(a) || 1e-6), (canvas.height / 2 - 46) / Math.abs(Math.sin(a) || 1e-6)); c.save(); c.translate(canvas.width / 2 + Math.cos(a) * k, canvas.height / 2 + Math.sin(a) * k); c.rotate(a); c.fillStyle = e.def.elite ? '#ff6a5a' : '#c78bff'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-8, -8); c.lineTo(-4, 0); c.lineTo(-8, 8); c.fill(); c.restore(); }
    };

    // Cảnh mở đầu: Đài Phong Thần mờ ảo hút linh khí lên trời.
    v.title = (t) => {
      const w = canvas.width, h = canvas.height, s = h / 800, cx = w / 2, gr = c.createLinearGradient(0, 0, 0, h);
      c.setTransform(1, 0, 0, 1, 0, 0); gr.addColorStop(0, '#0a1024'); gr.addColorStop(0.55, '#24305a'); gr.addColorStop(1, '#0c1122'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      const r = seeded(77); for (let i = 0; i < 110; i++) { c.fillStyle = `rgba(230,236,255,${0.2 + 0.5 * Math.abs(Math.sin(t * 0.6 + i))})`; c.fillRect(r() * w, r() * h * 0.55, 1.5 * s, 1.5 * s); }
      glow(c, cx, h * 0.3, 430 * s, '#e0a63a', 0.55);
      const beam = c.createLinearGradient(cx - 60 * s, 0, cx + 60 * s, 0); beam.addColorStop(0, 'rgba(255,205,100,0)'); beam.addColorStop(0.5, `rgba(255,226,150,${0.5 + Math.sin(t * 1.6) * 0.1})`); beam.addColorStop(1, 'rgba(255,205,100,0)'); c.fillStyle = beam; c.fillRect(cx - 60 * s, 0, 120 * s, h * 0.42);
      for (let k = 0; k < 3; k++) { c.fillStyle = ['#2c3a66', '#1c2748', '#101831'][k]; const q = seeded(31 + k * 7); c.beginPath(); c.moveTo(0, h); let y = h * (0.44 + k * 0.1); for (let x = 0; x <= w + 1; x += w / 14) c.lineTo(x, y + (q() - 0.6) * 130 * s); c.lineTo(w, h); c.fill();
        if (k === 1) { c.fillStyle = '#141c38'; for (let i = 0; i < 6; i++) { const ww = (330 - i * 44) * s; c.fillRect(cx - ww / 2, h * 0.58 - i * 27 * s, ww, 28 * s); c.fillStyle = i % 2 ? '#141c38' : '#1b254a'; } c.fillStyle = '#0f1630'; c.fillRect(cx - 32 * s, h * 0.58 - 235 * s, 64 * s, 100 * s); c.save(); c.translate(cx, h * 0.58 - 185 * s); glow(c, 0, 0, 80 * s, GOLD, 0.7); seal(c, 0, 0, 19 * s); c.restore(); } }
      for (let i = 0; i < 46; i++) { const k = (t * 0.09 + r()) % 1, side = (r() - 0.5) * w; glow(c, cx + side * (1 - k) ** 1.6, h * (1 - k * 0.72), (4 + r() * 7) * s, i % 3 ? '#7fe8c4' : '#ffd36b', Math.sin(k * Math.PI)); }
    };

    v.minimap = (m, sim) => {
      const k = m.getContext('2d'), s = m.width / W.w; k.clearRect(0, 0, m.width, m.height); k.fillStyle = '#34405c'; k.fillRect(0, 0, W.wallX * s, m.height); k.fillStyle = '#2c3a31'; k.fillRect(W.wallX * s, 0, m.width, m.height);
      k.fillStyle = '#a9b3cc'; k.fillRect(W.wallX * s - 1, 0, 3, W.gateY0 * s); k.fillRect(W.wallX * s - 1, W.gateY1 * s, 3, m.height);
      const dot = (o, col, r) => { k.fillStyle = col; circle(k, o.x * s, o.y * s, r); k.fill(); };
      for (const o of sim.stones) dot(o, '#3fe0a0', 2.4); for (const e of sim.enemies) dot(e, e.dummy ? '#a8743f' : e.def.elite ? '#ff6a5a' : '#c78bff', e.def.elite ? 5 : 3);
      seal(k, W.stele.x * s, W.stele.y * s, 6); dot(W.master, '#fff', 3.4); dot(sim.player, '#fff', 5.5); dot(sim.player, sim.sect.color, 4);
    };
    v.resize(); return v;
  };
})(globalThis);
