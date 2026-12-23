// node game/sim.test.js — bot tự chơi từ Phàm Nhân, thu phục linh thú, tới Kim Đan cho từng phái.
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
  while ((sim.realm < 3 || p.breakT || !sim.flags.vein) && sim.time < 1800) {
    const i = idle(), b0 = sim.beast(), foes = sim.enemies.filter((e) => !e.dummy && !e.beast && e.spawnT <= 0);
    const hz = sim.hazards.find((h) => Math.hypot(h.x - p.x, h.y - p.y) < h.r + 30);
    if (sim.canBreak()) { const b = sim.tuVi; sim.breakthrough(); assert.equal(sim.tuVi, b, 'Tu Vi không bị trừ'); marks[PT.REALMS[sim.realm].name] = Math.round(sim.time); }
    if (sim.realm === 0) { const s = near(sim.stones.filter((s) => s.zone === 'court'), p); if (s) go(i, s); }
    else if (!sim.inField()) go(i, p.y < 720 || p.y > 880 ? { x: 1000, y: 800 } : { x: 1300, y: 800 });
    else if (!sim.flags.stele && !foes.length) { go(i, { x: W.stele.x, y: W.stele.y + 60 }); i.f = sim.nearby() === 'stele'; }
    else if (sim.realm === 2 && !foes.length && !sim.waveActive && (b0 || sim.flags.beastSlain) && p.hp > (b0?.awake ? 0 : sim.maxHp() * 0.9)) {
      if (!b0) { go(i, { x: W.retry.x, y: W.retry.y + 60 }); i.f = sim.nearby() === 'retry'; }
      else {
        i.aimX = b0.x; i.aimY = b0.y;
        const d = Math.hypot(b0.x - p.x, b0.y - p.y);
        i.attack = d < 420 && b0.hp > b0.maxHp * 0.29; i.q = d < 260 && !sim.castFail(); i.f = sim.canTame();
        if (hz) go(i, { x: 2 * p.x - hz.x + 1, y: 2 * p.y - hz.y }); else if (d > 190) go(i, b0); else go(i, { x: p.x - (b0.y - p.y), y: p.y + (b0.x - p.x) });
      }
    } else if (sim.flags.tamed && !sim.flags.vein && !foes.length && !sim.waveActive) { if (!sim.riding()) i.r = true; go(i, { x: W.vein.x - 60, y: W.vein.y + 40 }); i.f = sim.nearby() === 'vein'; }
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
  console.log(sect, 'seed', seed, marks, 'xong lúc', Math.round(sim.time) + 's', 'đợt', sim.wave, 'diệt', sim.kills, 'trọng thương', deaths);
  assert(sim.tuVi >= 500); assert.equal(sim.realm, 3); assert(sim.flags.tamed && sim.flags.vein);
  assert.deepEqual([...new Set(stories)].filter((s) => s !== 'needBeast' && s !== 'slain').sort(), ['beast', 'field', 'kimDan', 'luyenKhi', 'stele', 'tamed', 'trucCo', 'vein']);
  const again = PT.createSim({ sect, save: JSON.parse(JSON.stringify(sim.serialize())) });
  assert.equal(again.tuVi, sim.tuVi); assert.equal(again.realm, 3); assert.equal(again.pet.mode, 'follow');
}
// Kim Đan tới Độ Kiếp: ba điểm linh mạch, mật thất, viên mãn, ba đợt Thiên Kiếp, hai kết thúc.
for (const sect of ['phap', 'phu']) for (const seed of [3, 21, 77]) {
  let s = PT.createSim({ sect, random: rng(seed), save: { tuVi: 500, realm: 3, flags: { field: true, stele: true, tamed: true, vein: true } } }), p = s.player, deaths = 0, tries = 0; const seen = [];
  const go = (i, t, stop = 0) => { const d = Math.hypot(t.x - p.x, t.y - p.y) || 1; if (d > stop) { i.mx = (t.x - p.x) / d; i.my = (t.y - p.y) / d; } };
  const travel = (i, t, stop) => { const out = t.x > W.wallX; if (out === s.inField()) go(i, t, stop); else if (Math.abs(p.y - 800) > 70 && Math.abs(p.x - W.wallX) > 60) go(i, { x: out ? 1000 : 1220, y: 800 }); else go(i, { x: out ? 1300 : 900, y: 800 }); };
  while (!s.flags.survived && s.time < 1800) {
    const i = idle(), foes = s.enemies.filter((e) => !e.dummy && e.spawnT <= 0), hz = s.hazards.filter((h) => !h.mine && Math.hypot(h.x - p.x, h.y - p.y) < h.r + 24).sort((a, b) => (a.dur - a.t) - (b.dur - b.t))[0], e = near(foes, p), k = s.trib;
    if (s.canBreak()) s.breakthrough();
    if (k) {
      i.aimX = p.x; i.aimY = p.y; if (k.phase === 'big' && k.t < 1.3) i.q = !s.castFail(); else if (hz) go(i, { x: 2 * p.x - hz.x + (W.altar.x - p.x) * 0.5 + 1, y: 2 * p.y - hz.y + (W.altar.y - p.y) * 0.5 });
      else i.meditate = k.phase !== 'big' || k.t > 1.5;
    } else if (e) {
      i.aimX = e.x; i.aimY = e.y; i.attack = true; i.q = !s.castFail(); i.c = !s.petFail(); const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (hz) go(i, { x: 2 * p.x - hz.x + 1, y: 2 * p.y - hz.y }); else if (d < 190) go(i, { x: 2 * p.x - e.x + (2000 - p.x) * 0.3, y: 2 * p.y - e.y + (800 - p.y) * 0.3 }); else if (d > 380) go(i, e);
    } else if (p.hp < s.maxHp() * 0.7) i.meditate = true;
    else if (s.nearby() === 'seam' || s.nearby() === 'vault') i.f = true;
    else if (s.nearby() === 'kiep') { i.f = true; tries++; }
    else if (s.goal()) travel(i, s.goal(), 60); else travel(i, { x: 1700, y: 800 }, 30);
    s.step(DT, i);
    for (const v of s.events.splice(0)) { if (v.type === 'down') deaths++; if (v.type === 'story') seen.push(v.id); }
    if (s.realm === 3 && !s.flags.truth) assert(s.tuVi <= 999); assert(Number.isFinite(p.x + p.y + p.hp + p.shield));
    if (s.trib) assert(Math.hypot(p.x - W.altar.x, p.y - W.altar.y) <= W.altar.r, 'không ra khỏi vòng độ kiếp');
  }
  console.log(sect, 'seed', seed, 'độ kiếp xong lúc', Math.round(s.time) + 's', 'lần thử', tries, 'trọng thương', deaths);
  assert(s.flags.survived && s.realm === 4 && s.tuVi === 1000); for (const id of ['guard', 'seam0', 'seam1', 'seam2', 'seamsDone', 'vault', 'vienMan', 'judge']) assert.equal(seen.filter((x) => x === id).length, 1, id);
  for (const id of [...new Set(seen), 'khacDanh', 'phanKhac', 'masterTruth']) assert(PT.STORY[id](s.sect, 'Bot').every(([, t]) => t && !/undefined/.test(t)), id);
  s = PT.createSim({ sect, save: JSON.parse(JSON.stringify(s.serialize())) }); p = s.player; p.x = W.altar.x; p.y = W.altar.y; assert.equal(s.nearby(), 'choice', 'tải lại vẫn được chọn');
  assert(s.choose('phan') && !s.choose('khac') && s.flags.ending === 'phan'); assert.equal(s.nearby(), 'kiep');
}
// Trận pháp hóa giải Thiên Phạt; đứng không thì trúng đòn nhưng không chết ngay từ đầy máu.
for (const [sect, cast, want] of [['phap', 2, 'shield'], ['phu', 1, 'full'], ['phu', 3, 'half'], ['phap', 0, 'hit'], ['phu', 0, 'hit']]) {
  const s = PT.createSim({ sect, random: rng(5), save: { tuVi: 1000, realm: 4, flags: { field: true, stele: true, tamed: true, vein: true, truth: true } } }), p = s.player; p.x = W.altar.x; p.y = W.altar.y;
  s.step(DT, { ...idle(), f: true }); assert(s.trib); s.trib.phase = 'big'; s.trib.t = 3.1; let did = false;
  while (s.trib.phase === 'big') { const q = !did && cast > 0 && s.trib.t <= cast; did = did || q; s.step(DT, { ...idle(), aimX: p.x, aimY: p.y, q }); }
  const lost = 1 - p.hp / s.maxHp();
  if (want === 'shield') assert(p.shield > 0 && lost < 0.01); if (want === 'full') assert(lost < 0.01 && s.trib.slow > 0); if (want === 'half') assert(Math.abs(lost - 0.3) < 0.03, lost); if (want === 'hit') assert(Math.abs(lost - 0.6) < 0.03, lost);
}
// Tọa thiền: cạn linh khí thì chậm hẳn lại, không treo máy được.
{ const s = PT.createSim({ sect: 'phu', random: rng(3) }); for (let t = 0; t < 60; t += DT) s.step(DT, { ...idle(), meditate: true });
  console.log('tọa thiền 60s:', s.tuVi.toFixed(1)); assert(s.tuVi <= 41); }
// Thu phục: các nhánh trong kịch bản.
for (const sect of ['phap', 'phu']) {
  const s = PT.createSim({ sect, random: rng(5), save: { tuVi: 500, realm: 2, flags: { field: true, stele: true } } }), p = s.player;
  const ev = (type) => s.events.some((e) => e.type === type), sid = (id) => s.events.some((e) => e.type === 'story' && e.id === id);
  const step = (o = {}, n = 1) => { for (let k = 0; k < n; k++) s.step(DT, { ...idle(), ...o }); };
  assert(!s.canBreak(), 'Kim Đan khóa tới khi có linh thú');
  step({ r: true }); assert(!s.riding() && ev('deny'));
  p.x = W.lair.x - 200; p.y = W.lair.y; step({}, 60);
  let b = s.beast(); assert(b.awake && sid('beast'));
  s.events.length = 0; p.invuln = 99; step({ f: true }); assert(!p.tameT && ev('deny'), 'trên 30% máu không thu phục được');
  // bỏ chạy: linh thú hồi máu
  b.hp = b.maxHp * 0.5; p.x = 1500; p.y = 800; step({}, 60 * 5); assert(!b.awake && b.hp === b.maxHp);
  // lỡ đánh chết -> Bia Tái Luyện
  b.hp = 1; p.x = b.x - 150; p.y = b.y; b.awake = true; const tv = s.tuVi;
  for (let k = 0; k < 120 && s.beast(); k++) { p.invuln = 9; step({ attack: true, aimX: b.x, aimY: b.y }); }
  assert(s.flags.beastSlain && sid('slain') && s.tuVi === tv && !s.beast(), 'đánh chết không được Tu Vi');
  assert.equal(PT.createSim({ sect, save: s.serialize() }).beast(), null);
  p.x = W.retry.x; p.y = W.retry.y + 60; step({ f: true }); b = s.beast(); assert(b && b.hp === b.maxHp && !s.flags.beastSlain);
  // thu phục dưới 30%
  step({}, 60); p.x = b.x - 120; p.y = b.y; b.awake = true; b.hp = b.maxHp * 0.29; p.invuln = 9; b.gap = 9;
  assert.equal(s.nearby(), 'tame'); step({ f: true }); step({}, 100);
  assert(s.flags.tamed && s.pet.mode === 'guide' && !s.beast() && s.canBreak());
  // linh thú dẫn đường tới Mạch Đá Cạn
  for (let k = 0; k < 60 * 8; k++) { s.enemies = s.enemies.filter((e) => e.dummy); p.x = s.pet.x - 60; p.y = s.pet.y; p.invuln = 9; step(); }
  assert(Math.hypot(s.pet.x - W.vein.x, s.pet.y - W.vein.y) < 120, 'linh thú tới được mạch đá');
  const hp0 = s.maxHp(), k0 = p.hp / hp0; step({ r: true }); assert(s.riding());
  assert(Math.abs(s.maxHp() / hp0 - s.sect.ride.hp) < 0.01 && Math.abs(p.hp / s.maxHp() - k0) < 0.01, 'cưỡi thú không hồi máu chùa');
  step({ r: true }); assert.equal(s.pet.mode, 'follow');
  assert(s.breakthrough() && s.realm === 3);
}
// Hỏi trưởng môn ở mỗi cảnh giới đều có lời thoại riêng.
for (const [realm, flags, id] of [[0, {}, 'masterPham'], [1, {}, 'luyenKhi'], [2, {}, 'masterTrucCo'], [2, { tamed: true, vein: true }, 'tamedMaster'], [3, { tamed: true, vein: true }, 'masterKimDan']]) {
  const s = PT.createSim({ sect: 'phap', random: rng(5), save: { tuVi: PT.REALMS[realm].from, realm, flags } }); s.player.x = W.master.x; s.player.y = W.master.y + 60; s.step(DT, { ...idle(), f: true });
  assert(s.events.some((e) => e.type === 'story' && e.id === id), id); assert(PT.STORY[id](s.sect).every(([who, t]) => who && t));
}
// Linh thú trợ chiến: người chơi không ra đòn, mọi sát thương đều từ linh thú.
for (const sect of ['phap', 'phu']) {
  const s = PT.createSim({ sect, random: rng(11), save: { tuVi: 500, realm: 3, flags: { field: true, stele: true, tamed: true, vein: true } } }), p = s.player, c = s.sect.pet.cast;
  const seen = new Set(), step = (o = {}, n = 1) => { for (let k = 0; k < n; k++) { p.invuln = 9; s.step(DT, { ...idle(), ...o }); for (const e of s.events.splice(0)) seen.add(e.type); } };
  const foes = () => s.enemies.filter((e) => !e.dummy && e.spawnT <= 0);
  step({ c: true }); assert(s.pet.castCd === 0 && p.mana === 100 && seen.has('deny'), 'trong sân không thi triển được');
  p.x = 2000; p.y = 800; step({}, 60 * 40);
  assert(seen.has('petClaw') && seen.has('petSkill') && s.kills > 3, 'linh thú tự đánh, tự dùng chiêu');
  const killed = s.kills;
  // chiêu C khi đang cưỡi; cưỡi thì linh thú không tự đánh
  step({ r: true }); assert(s.riding()); s.shots = []; seen.clear();
  for (let k = 0; k < 60 * 20 && !foes().length; k++) step();
  const e = foes()[0]; assert(e); e.x = 2100; e.y = 800; e.hp = e.maxHp = 9999; p.mana = 100;
  step({ c: true, aimX: e.x, aimY: e.y }); assert(p.mana < 100 - c.mana + 1 && s.pet.castCd > c.cd - 0.1);
  seen.clear(); step({ c: true }); assert(seen.has('deny') && !seen.has('petCast'), 'đang hồi chiêu');
  let stun = 0; for (let k = 0; k < 80; k++) { step(); stun = Math.max(stun, e.stun); }
  assert(e.hp < e.maxHp && !seen.has('petClaw') && !seen.has('petSkill')); assert(sect === 'phap' ? e.burn > 0 : stun > 2);
  // chủ về sơn môn thì linh thú theo về
  step({ r: true }); p.x = W.spawn.x; p.y = W.spawn.y; step({}, 120); assert(Math.hypot(s.pet.x - p.x, s.pet.y - p.y) < 150);
  console.log(sect, 'linh thú tự diệt', killed, 'trong 40s');
}
console.log('OK');
