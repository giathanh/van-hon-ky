// node game-2d/sim.test.js — bot tự chơi từ Phàm Nhân tới 500 Tu Vi cho từng phái.
const assert = require('node:assert');
require('./data.js'); require('./sim.js');
const PT = globalThis.PT, W = PT.WORLD, DT = 1 / 60;
function rng(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
const idle = () => ({ mx: 0, my: 0, aimX: 0, aimY: 0 });
const near = (l, p) => l.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];

for (const sect of ['phap', 'phu']) for (const seed of [7, 99, 1234]) {
  const sim = PT.createSim({ sect, name: 'Bot', random: rng(seed) });
  const p = sim.player, marks = {}, stories = [];
  let deaths = 0, last = 0;
  const go = (i, t) => { const d = Math.hypot(t.x - p.x, t.y - p.y) || 1; i.mx = (t.x - p.x) / d; i.my = (t.y - p.y) / d; };
  assert(!sim.breakthrough(), 'chưa đủ Tu Vi thì không đột phá được');
  while (sim.tuVi < 500 && sim.time < 1800) {
    const i = idle(), foes = sim.enemies.filter((e) => !e.dummy && e.spawnT <= 0);
    if (sim.canBreak()) { const b = sim.tuVi; sim.breakthrough(); assert.equal(sim.tuVi, b, 'Tu Vi không bị trừ'); marks[PT.REALMS[sim.realm].name] = Math.round(sim.time); }
    if (sim.realm === 0) { const s = near(sim.stones.filter((s) => s.zone === 'court'), p); if (s) go(i, s); }
    else if (!sim.inField()) go(i, p.y < 720 || p.y > 880 ? { x: 1000, y: 800 } : { x: 1300, y: 800 });
    else if (!sim.flags.stele && !foes.length) { go(i, { x: W.stele.x, y: W.stele.y + 60 }); i.f = sim.nearby() === 'stele'; }
    else {
      const e = near(foes, p);
      if (e) {
        i.aimX = e.x; i.aimY = e.y; i.attack = true; i.q = !sim.castFail();
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < 190) go(i, { x: 2 * p.x - e.x + (2000 - p.x) * 0.3, y: 2 * p.y - e.y + (800 - p.y) * 0.3 }); else if (d > 380) go(i, e);
      } else { const m = near(sim.motes, p); if (m) go(i, m); else i.meditate = p.hp < sim.maxHp() * 0.7; }
    }
    sim.step(DT, i);
    for (const v of sim.events.splice(0)) { if (v.type === 'down') deaths++; if (v.type === 'story') stories.push(v.id); }
    assert(sim.tuVi >= last && Number.isFinite(p.x + p.y + p.hp), 'trạng thái hợp lệ'); last = sim.tuVi;
    if (sim.realm === 0) assert(p.x < W.wallX, 'Phàm Nhân không được xuống núi');
    for (const e of foes) assert(e.x > W.wallX, 'Tà Linh không vào được sân');
  }
  console.log(sect, 'seed', seed, marks, '500 TV lúc', Math.round(sim.time) + 's', 'đợt', sim.wave, 'diệt', sim.kills, 'trọng thương', deaths);
  assert.equal(sim.tuVi, 500); assert.equal(sim.realm, 2); assert(!sim.canBreak(), 'Kim Đan khóa tới khi có linh thú');
  assert.deepEqual([...new Set(stories)].sort(), ['cap', 'field', 'luyenKhi', 'stele', 'trucCo']);
  const again = PT.createSim({ sect, save: JSON.parse(JSON.stringify(sim.serialize())) });
  assert.equal(again.tuVi, 500); assert.equal(again.realm, 2); assert(again.flags.stele);
}
// Tọa thiền: cạn linh khí thì chậm hẳn lại, không treo máy được.
{ const s = PT.createSim({ sect: 'phu', random: rng(3) }); for (let t = 0; t < 60; t += DT) s.step(DT, { ...idle(), meditate: true });
  console.log('tọa thiền 60s:', s.tuVi.toFixed(1)); assert(s.tuVi <= 41); }
console.log('OK');
