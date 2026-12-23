// Luật chơi thuần, không đụng DOM hay canvas. Bản 3D có thể dùng lại nguyên file này:
// gọi step(dt, input) mỗi khung hình, đọc sim.* để vẽ và lấy sim.events để phát hiệu ứng.
(function (g) {
  const PT = g.PT, { WORLD: W, REALMS, TUNE: T, SECTS, ENEMIES, ELEMENTS, BEASTS, BEAST_DMG, TRIB } = PT;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // Vật cản cố định (cây, đá) dạng hình tròn.
  PT.OBSTACLES = [
    [130, 330, 26, 'pine'], [240, 1330, 26, 'pine'], [960, 260, 26, 'pine'], [930, 1380, 26, 'pine'], [120, 980, 26, 'pine'],
    [1330, 300, 24, 'dead'], [1480, 1210, 24, 'dead'], [1420, 640, 30, 'rock'], [1690, 960, 34, 'rock'], [1960, 300, 24, 'dead'],
    [2050, 1330, 30, 'rock'], [2180, 660, 26, 'dead'], [2420, 1080, 36, 'rock'], [2520, 380, 30, 'rock'], [2720, 760, 24, 'dead'],
    [2760, 1320, 24, 'dead'], [2300, 1420, 24, 'dead'], [1260, 1430, 28, 'rock'], [2860, 260, 28, 'rock'], [1900, 1080, 22, 'dead'],
  ].map(([x, y, r, kind]) => ({ x, y, r, kind }));

  const PROPS = [W.stele, W.retry, W.vein, W.seams[0], W.seams[1]];

  PT.createSim = function (opts) {
    const rnd = opts.random || Math.random;
    const save = opts.save || {};
    const sect = SECTS[opts.sect];
    let nextId = 1;

    const sim = {
      sectId: opts.sect, sect, name: save.name || opts.name || 'Vô Danh',
      time: 0, tuVi: save.tuVi || 0, realm: save.realm || 0,
      khi: save.khi ?? T.khiMax, kills: save.kills || 0, dummyTuVi: save.dummyTuVi || 0,
      wave: save.wave || 0, waveActive: false, waveTimer: 1.5, waveQueue: [], waveTotal: 0,
      flags: Object.assign({}, save.flags),
      enemies: [], shots: [], arrays: [], stones: [], motes: [], stoneTimers: [], events: [],
      trib: null, hazards: [], pet: null,   // hazards: vùng báo trước của linh thú; pet: linh thú đã quy thuận (guide: dẫn đường, follow: theo và đánh giúp, ride: đang cưỡi). hazard có mine là chiêu của pet
    };
    const p = (sim.player = {
      x: W.spawn.x, y: W.spawn.y, r: 15, face: 1, aim: 0, moving: false, walk: 0,
      hp: 1, mana: T.mana, atkCd: 0, atkAnim: 0, qCd: 0, element: 0,
      meditating: false, medLock: 0, invuln: 0, hurtT: 0, down: 0, breakT: 0, combatT: 0, slow: 0, tameT: 0, shield: 0,
    });

    const emit = (type, data) => sim.events.push(Object.assign({ type }, data));
    const NO_RIDE = { hp: 1, taken: 1, control: 1, pickup: 1 };
    sim.riding = () => !!sim.pet && sim.pet.mode === 'ride';
    const bonus = () => (sim.riding() ? sect.ride : NO_RIDE);
    sim.beast = () => sim.enemies.find((e) => e.beast && !e.dead) || null;
    sim.maxHp = () => Math.round(REALMS[sim.realm].hp * (1 + 0.2 * sim.progress()) * bonus().hp);
    sim.progress = () => {
      const r = REALMS[sim.realm];
      return r.max > r.from ? clamp((sim.tuVi - r.from) / (r.max - r.from), 0, 1) : 1;
    };
    sim.atk = () => T.atk * REALMS[sim.realm].power * (1 + 0.2 * sim.progress());
    sim.inField = () => p.x > W.wallX + 40;
    sim.gateOpen = () => sim.realm >= 1;
    sim.canBreak = () => sim.realm < PT.LAST_REALM && sim.tuVi >= REALMS[sim.realm].max && (sim.realm !== 2 || !!sim.flags.tamed) && !p.breakT && !p.down && !p.tameT;
    sim.serialize = () => ({
      v: 1, name: sim.name, tuVi: sim.tuVi, realm: sim.realm, khi: sim.khi, kills: sim.kills,
      dummyTuVi: sim.dummyTuVi, wave: sim.waveActive ? sim.wave - 1 : sim.wave, flags: sim.flags,
    });
    p.hp = sim.maxHp();

    function gain(n, source, at) {
      const before = sim.tuVi;
      const cap = PT.tuViCap(sim.realm, sim.flags);
      sim.tuVi = Math.min(cap, sim.tuVi + n);
      const got = sim.tuVi - before;
      if (got > 0 && source !== 'thien') emit('gain', { n: got, source, x: at.x, y: at.y });
      if (before < cap && sim.tuVi >= cap) {
        if (sim.realm === 3 && !sim.flags.truth) emit('story', { id: 'cap' });
        else if (sim.realm === 2 && !sim.flags.tamed && source !== 'thu') emit('story', { id: 'needBeast' });
      }
      return got;
    }

    const blocked = (x, y, pad) => PT.OBSTACLES.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + pad);
    function freeSpot(x0, x1, y0, y1, ok) {
      let x, y;
      for (let i = 0; i < 40; i++) {
        x = x0 + rnd() * (x1 - x0); y = y0 + rnd() * (y1 - y0);
        if (!blocked(x, y, 40) && PROPS.every((o) => Math.hypot(x - o.x, y - o.y) > 80) && (!ok || ok(x, y))) break;
      }
      return { x, y };
    }

    function spawnStone(zone) {
      const s = zone === 'court' ? freeSpot(150, 970, 350, 1420, (x, y) => dist({ x, y }, W.master) > 90) : freeSpot(1220, 2880, 200, 1450);
      sim.stones.push({ x: s.x, y: s.y, zone, seed: rnd() * 6 });
    }
    for (let i = 0; i < T.stoneCourt; i++) spawnStone('court');
    for (let i = 0; i < T.stoneField; i++) spawnStone('field');

    function makeEnemy(kind, x, y) {
      const d = ENEMIES[kind];
      const hard = (1 + 0.06 * Math.min(sim.wave, 15)) * (sim.realm >= 2 ? 1.45 : 1);
      const e = {
        id: nextId++, kind, def: d, name: d.name, x, y, r: d.r, hp: d.hp * hard, maxHp: d.hp * hard,
        dmg: d.dmg * (sim.realm >= 2 ? 1.4 : 1), tuVi: Math.round(d.tuVi * (sim.realm >= 2 ? 1.25 : 1)),
        spawnT: 0.8, wind: 0, cd: 0.4 + rnd() * 0.6, stun: 0, root: 0, slow: 0, burn: 0, burnTick: 0, burnDmg: 0,
        stacks: 0, vx: 0, vy: 0, flash: 0, face: -1, seed: rnd() * 10, arrayId: 0, restun: 0, wander: rnd() * 6.28,
      };
      sim.enemies.push(e);
      return e;
    }
    // Hình nhân gỗ: không chết, không đánh trả.
    [[330, 620], [250, 760], [330, 900]].forEach(([x, y]) => {
      sim.enemies.push({
        id: nextId++, kind: 'moc', dummy: true, def: { heavy: 0 }, name: 'Hình nhân gỗ', x, y, r: 18, hp: 1, maxHp: 1,
        spawnT: 0, stun: 0, root: 0, slow: 0, burn: 0, burnTick: 0, burnDmg: 0, stacks: 0, vx: 0, vy: 0, flash: 0, wobble: 0, seed: 0, arrayId: 0, restun: 0,
      });
    });

    function summonBeast() {
      const d = BEASTS[sim.sectId];
      sim.enemies.push({
        id: nextId++, kind: 'beast', beast: true, def: d, name: d.name, x: W.lair.x, y: W.lair.y, r: d.r, hp: d.hp, maxHp: d.hp,
        spawnT: 0.8, wind: 0, stun: 0, root: 0, slow: 0, burn: 0, burnTick: 0, burnDmg: 0, stacks: 0, vx: 0, vy: 0, flash: 0,
        face: -1, seed: 0, arrayId: 0, restun: 0, awake: false, act: null, actT: 0, gap: 1, move: 0, walk: 0, moving: false, alpha: 1,
      });
    }

    function startWave() {
      sim.wave++;
      sim.waveActive = true;
      const w = sim.wave, q = [];
      const n = Math.min(4 + w, 12);
      for (let i = 0; i < n; i++) {
        const roll = rnd();
        q.push(w >= 3 && roll < 0.17 ? 'troc' : w >= 2 && roll < 0.42 ? 'phieu' : 'ta');
      }
      if (w % T.eliteEvery === 0) q.push('dai');
      sim.waveQueue = q; sim.waveTotal = q.length; sim.waveTimer = 0;
      emit('wave', { n: w, elite: w % T.eliteEvery === 0 });
    }

    function hurt(e, dmg, o = {}) {
      if (e.dead || e.spawnT > 0) return;
      if (sim.sectId === 'phu' && (e.root > 0 || e.stun > 0)) dmg *= sect.rootBonus;
      if (e.beast && sim.arrays.some((a) => dist(a, e) < a.r + e.r * 0.5)) { dmg *= T.arrayBeastBonus; sim.flags.beastArray = true; }
      if (e.beast && p.tameT > 0) return;
      e.flash = 0.12;
      if (o.kb && !e.dummy) {
        const k = o.kb * (e.def.heavy ?? 1), a = o.angle || 0;
        e.vx += Math.cos(a) * k; e.vy += Math.sin(a) * k;
      }
      emit('hit', { x: e.x, y: e.y - e.r, n: Math.max(1, Math.round(dmg)), color: o.color, dot: o.dot });
      if (e.dummy) {
        e.wobble = 1;
        if (!o.dot && sim.dummyTuVi < T.dummyMax) { sim.dummyTuVi += T.dummyTuVi; gain(T.dummyTuVi, 'moc', e); }
        return;
      }
      e.hp -= dmg;
      if (e.hp <= 0) kill(e);
    }

    function kill(e) {
      e.dead = true;
      if (e.beast) {
        sim.flags.beastSlain = true; sim.hazards = [];
        emit('kill', { x: e.x, y: e.y, r: e.r, kind: e.kind, elite: true });
        emit('story', { id: 'slain' });
        return;
      }
      sim.kills++;
      if (e.def.guard) { sealSeam(e); }
      sim.khi = Math.min(T.khiMax, sim.khi + T.khiPerKill);
      const inArray = sim.arrays.some((a) => dist(a, e) < a.r + e.r * 0.5);
      if (inArray) sim.flags.arrayKill = true;
      let left = Math.round(e.tuVi * (inArray ? T.arrayKillBonus : 1));
      const n = Math.min(left, e.def.elite ? 10 : 3);
      for (let i = 0; i < n; i++) {
        const v = Math.ceil(left / (n - i)); left -= v;
        const a = rnd() * 6.28, s = 50 + rnd() * 90;
        sim.motes.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, v, age: 0, pull: false });
      }
      emit('kill', { x: e.x, y: e.y, r: e.r, kind: e.kind, elite: !!e.def.elite, inArray });
    }

    function hurtPlayer(dmg, from) {
      if (p.invuln > 0 || p.down > 0 || p.breakT > 0 || p.tameT > 0) return;
      dmg *= bonus().taken;
      if (p.shield > 0) { // hộ thể từ Thiên Kiếp đỡ trước
        const k = Math.min(p.shield, dmg); p.shield -= k; dmg -= k;
        if (dmg < 1) { p.invuln = 0.45; return emit('ward', { x: p.x, y: p.y, text: 'Hộ thể' }); }
      }
      p.hp -= dmg; p.invuln = 0.45; p.hurtT = 0.3; p.medLock = 1; p.combatT = 4; p.meditating = false;
      emit('hurt', { x: p.x, y: p.y, n: Math.round(dmg) });
      if (p.hp <= 0) {
        p.hp = 0; p.down = 2.4; p.shield = 0;
        if (sim.trib) { sim.trib = null; sim.hazards = []; emit('tribFail', {}); }
        emit('down', { x: p.x, y: p.y });
      }
    }

    function attack() {
      const low = p.mana < 2;
      if (!low) p.mana -= 2;
      p.atkCd = sect.cd; p.atkAnim = 0.22;
      const a = p.aim, s = {
        x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, vx: Math.cos(a) * sect.speed, vy: Math.sin(a) * sect.speed,
        life: 1.15, dmg: sim.atk() * sect.mul * (low ? 0.6 : 1), mine: true, kind: sim.sectId, r: 9,
      };
      if (sim.sectId === 'phap') { s.el = p.element; p.element = (p.element + 1) % 5; }
      sim.shots.push(s);
      emit('shoot', { kind: sim.sectId, el: s.el });
    }

    sim.castFail = () => (sim.realm < 1 ? 'Đạt Luyện Khí Kỳ mới học được trận pháp' : p.qCd > 0 ? 'Trận pháp chưa hồi' : p.mana < sect.q.mana ? 'Không đủ linh lực, hãy giữ E tọa thiền' : '');
    function castArray(ax, ay) {
      const why = sim.castFail();
      if (why) return emit('deny', { text: why });
      const q = sect.q, d = Math.hypot(ax - p.x, ay - p.y), m = Math.min(d, 260) / (d || 1);
      let x = p.x + (ax - p.x) * m, y = p.y + (ay - p.y) * m;
      x = sim.inField() ? Math.max(x, W.wallX + 60) : Math.min(x, W.wallX - 60);
      p.mana -= q.mana; p.qCd = q.cd; p.atkAnim = 0.35;
      sim.arrays = [{ id: nextId++, x, y: clamp(y, 160, W.h - 80), r: q.r, t: 0, dur: q.dur, tick: 0, kind: sim.sectId }];
      emit('array', { x, y, r: q.r, kind: sim.sectId });
    }

    sim.canTame = () => { const b = sim.beast(); return !!b && b.awake && b.hp < b.maxHp * T.tameHp && dist(p, b) < T.tameRange + b.r; };
    sim.nearby = () => (p.down || p.tameT ? null
      : sim.canTame() ? 'tame'
      : sim.flags.beastSlain && dist(p, W.retry) < 105 ? 'retry'
      : sim.trib ? null
      : sim.seamHere() >= 0 ? 'seam'
      : sim.realm === 3 && sim.seamsLeft() === 0 && !sim.flags.truth && dist(p, W.vault) < 100 ? 'vault'
      : sim.realm === 4 && dist(p, W.altar) < 120 ? (sim.flags.survived ? 'choice' : 'kiep')
      : sim.flags.tamed && dist(p, W.vein) < 115 ? 'vein'
      : dist(p, W.stele) < 105 ? 'stele'
      : dist(p, W.master) < 95 ? 'master' : null);
    // ---------- Kim Đan: ba điểm linh mạch, Ảnh Vệ, mật thất ----------
    sim.guard = () => sim.enemies.find((e) => e.def.guard && !e.dead) || null;
    sim.seamsLeft = () => W.seams.filter((_, i) => !sim.flags['seam' + i]).length;
    sim.seamHere = () => (sim.realm !== 3 || sim.guard() ? -1 : W.seams.findIndex((s, i) => !sim.flags['seam' + i] && dist(p, s) < 115));
    function wakeGuard(i) {
      const s = W.seams[i], e = makeEnemy('ve', s.x, s.y + 60);
      e.hp = e.maxHp = e.def.hps[3 - sim.seamsLeft()]; e.dmg = e.def.dmg; e.tuVi = e.def.tuVi; e.seam = i; e.sp = 2.5; e.n = 0;
      emit('guard', { x: e.x, y: e.y });
      if (!sim.flags.guardMet) { sim.flags.guardMet = true; emit('story', { id: 'guard' }); }
    }
    function sealSeam(e) {
      sim.flags['seam' + e.seam] = true; sim.hazards = sim.hazards.filter((h) => h.owner !== e.id);
      gain(T.seamTuVi, 'bia', W.seams[e.seam]); emit('sealed', W.seams[e.seam]); emit('story', { id: 'seam' + e.seam });
      if (!sim.seamsLeft()) emit('story', { id: 'seamsDone' });
    }
    function guardSkill(e) {
      const rage = e.hp < e.maxHp * 0.5, k = e.n++ % 2;
      e.sp = rage ? 3 : 4.2;
      if (k || rage) fan(e, rage ? 9 : 7, 1.7, 255, 'kiem', '#ffd36b');
      if (!k) { const a0 = rnd() * 6.28; hazard(p.x, p.y, 66, 0.95, 'an', { owner: e.id, color: '#ffc23c' }); for (let i = 0; i < 4; i++) { const a = a0 + i * 1.57; hazard(p.x + Math.cos(a) * 125, p.y + Math.sin(a) * 125, 58, 1.15, 'an', { owner: e.id, color: '#ffc23c' }); } }
      emit('beastAct', { act: 'an', x: e.x, y: e.y });
    }

    // ---------- Độ Kiếp ----------
    // phase: rest (nghỉ) -> storm (mưa sét) -> big (báo trước Thiên Phạt); t đếm lùi trong từng phase.
    function startTrib() {
      if (sim.waveActive) { sim.wave--; sim.waveActive = false; }
      sim.enemies = sim.enemies.filter((e) => e.dummy); sim.shots = []; sim.hazards = []; sim.waveQueue = []; sim.waveTimer = 3; sim.arrays = [];
      sim.trib = { wave: 0, phase: 'rest', t: TRIB.rest, tick: 0, n: 0, slow: 0 };
      p.hp = sim.maxHp(); p.mana = T.mana; p.qCd = 0; p.shield = 0;
      emit('tribStart', { x: W.altar.x, y: W.altar.y });
    }
    function bolt(x, y, wait = 0) {
      const A = W.altar, d = Math.hypot(x - A.x, y - A.y), k = d > A.r ? A.r / d : 1;
      hazard(A.x + (x - A.x) * k, A.y + (y - A.y) * k, TRIB.r, (TRIB.fall + wait) * (sim.trib.slow > 0 ? 1.5 : 1), 'loi', { trib: true, dmg: sim.maxHp() * TRIB.bolt, color: TRIB.colors[sim.trib.wave] });
    }
    // Trận pháp che chở người đứng trong: Pháp Tông hóa sét thành hộ thể, Phù Chú Các chặn trọn nếu vừa bày trận. Trả về phần sát thương còn lại.
    function ward(dmg, big) {
      const a = sim.arrays.find((o) => dist(o, p) < o.r);
      if (!a) return dmg;
      if (sim.sectId === 'phap') {
        p.shield = Math.min(sim.maxHp() * TRIB.shield, p.shield + dmg * 0.6); p.mana = Math.min(T.mana, p.mana + (big ? 40 : 8));
        emit('ward', { x: p.x, y: p.y, text: 'Hóa lôi hộ thể', big }); return 0;
      }
      if (a.t < TRIB.fresh) { sim.trib.slow = TRIB.slow; emit('ward', { x: p.x, y: p.y, text: 'Kết giới', big }); return 0; }
      emit('ward', { x: p.x, y: p.y, text: 'Đỡ một nửa' }); return dmg * 0.5;
    }
    function boltLand(h) {
      emit('bolt', { x: h.x, y: h.y, r: h.r, color: h.color });
      if (p.down || dist(h, p) > h.r + p.r * 0.5) return;
      const d = ward(h.dmg); if (d) hurtPlayer(d, h);
    }
    function stepTrib(dt) {
      const k = sim.trib; if (!k || p.down) return;
      k.t -= dt; k.slow = Math.max(0, k.slow - dt);
      if (k.phase === 'rest') {
        p.hp = Math.min(sim.maxHp(), p.hp + sim.maxHp() * 0.06 * dt);
        if (k.t <= 0) { k.phase = 'storm'; k.t = TRIB.storm; k.tick = 0; emit('tribWave', { n: k.wave }); }
      } else if (k.phase === 'storm') {
        k.tick -= dt;
        if (k.tick <= 0) {
          k.tick = TRIB.tick[k.wave] * (k.slow > 0 ? 1.4 : 1); k.n++;
          const A = W.altar, any = () => { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * A.r; bolt(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d, rnd() * 0.3); };
          if (k.wave === 0) { bolt(p.x, p.y); any(); any(); }
          else if (k.wave === 1) { if (k.n % 3) { bolt(p.x, p.y); any(); any(); any(); } else for (let i = 0; i < 7; i++) { const a = k.n + (i / 7) * 6.28, d = k.n % 2 ? 80 : 175; bolt(A.x + Math.cos(a) * d, A.y + Math.sin(a) * d); } }
          else if (k.n % 2) { const a = rnd() * 3.14; for (let i = -2; i <= 2; i++) bolt(p.x + Math.cos(a) * i * 105, p.y + Math.sin(a) * i * 105, Math.abs(i) * 0.12); }
          else { bolt(p.x, p.y); any(); any(); any(); }
        }
        if (k.t <= 0) { k.phase = 'big'; k.t = TRIB.warn; emit('tribWarn', { n: k.wave }); }
      } else if (k.t <= 0) {
        emit('tribBig', { x: W.altar.x, y: W.altar.y, r: W.altar.r, color: TRIB.colors[k.wave] });
        const d = ward(sim.maxHp() * TRIB.big, true); if (d) { p.invuln = 0; hurtPlayer(d); }
        if (p.down) return;
        if (++k.wave < 3) { k.phase = 'rest'; k.t = TRIB.rest; return; }
        sim.trib = null; sim.hazards = []; p.shield = 0; sim.flags.survived = true; sim.waveTimer = 8;
        emit('tribDone', { x: p.x, y: p.y }); emit('story', { id: 'judge' });
      }
    }
    // Khắc Danh ('khac') hoặc Phản Khắc ('phan'). Chọn xong vẫn có thể độ kiếp lại để xem kết còn lại.
    sim.choose = (id) => { if (!sim.flags.survived) return false; sim.flags.survived = false; sim.flags.ending = id; emit('ending', { id }); return true; };

    function interact() {
      const what = sim.nearby();
      if (what === 'stele') {
        if (!sim.flags.stele) { sim.flags.stele = true; gain(T.steleTuVi, 'bia', W.stele); }
        emit('story', { id: 'stele' });
      } else if (what === 'master') emit('story', { id: sim.realm === 2 && sim.flags.tamed ? 'tamedMaster' : sim.flags.truth ? 'masterTruth' : ['masterPham', 'luyenKhi', 'masterTrucCo', 'masterKimDan'][sim.realm] });
      else if (what === 'tame') {
        p.tameT = T.tameTime; p.meditating = false; p.moving = false; sim.hazards = []; sim.shots = [];
        const b = sim.beast(); b.act = null; b.alpha = 1; b.moving = false; b.vx = b.vy = b.burn = b.flash = 0;
        emit('tameStart', { x: b.x, y: b.y });
      } else if (what === 'retry') { sim.flags.beastSlain = false; summonBeast(); emit('retry', { x: W.lair.x, y: W.lair.y }); }
      else if (what === 'seam') wakeGuard(sim.seamHere());
      else if (what === 'vault') { sim.flags.truth = true; gain(T.vaultTuVi, 'bia', W.vault); emit('story', { id: 'vault' }); }
      else if (what === 'kiep') startTrib();
      else if (what === 'choice') emit('story', { id: 'judge' });
      else if (what === 'vein') {
        if (!sim.flags.vein) { sim.flags.vein = true; gain(T.veinTuVi, 'bia', W.vein); if (sim.pet.mode === 'guide') sim.pet.mode = 'follow'; }
        emit('story', { id: 'vein' });
      } else {
        const b = sim.beast();
        if (b && b.awake && dist(p, b) < T.tameRange + b.r) emit('deny', { text: 'Linh thú còn hung hãn, hãy hạ nó xuống dưới 30% máu' });
      }
    }

    function finishTame() {
      const b = sim.beast();
      sim.enemies = sim.enemies.filter((e) => e !== b);
      sim.flags.tamed = true; sim.flags.beastSlain = false;
      sim.pet = newPet(b.x, b.y, 'guide');
      gain(T.tameTuVi, 'thu', b);
      emit('tamed', { x: b.x, y: b.y });
      emit('story', { id: 'tamed' });
    }

    // R: cưỡi, hoặc xuống để linh thú tự chiến đấu bên cạnh. Giữ nguyên tỉ lệ máu để không thể bật tắt mà hồi máu.
    function toggleRide() {
      if (!sim.pet) return emit('deny', { text: `Chưa có thú cưỡi. Hãy thu phục ${sect.beast}` });
      const k = p.hp / sim.maxHp();
      sim.pet.mode = sim.riding() ? 'follow' : 'ride';
      p.hp = k * sim.maxHp();
      emit('ride', { x: p.x, y: p.y, on: sim.riding() });
    }

    // C: ra lệnh linh thú thi triển chiêu lớn tại nơi trỏ. Dùng được cả khi đang cưỡi.
    sim.petFail = () => (!sim.pet ? `Chưa có linh thú. Hãy thu phục ${sect.beast}` : !sim.inField() ? 'Linh thú chỉ thi triển chiêu ở ngoài sơn môn'
      : sim.pet.castCd > 0 ? `${sect.pet.cast.name} chưa hồi` : p.mana < sect.pet.cast.mana ? 'Không đủ linh lực, hãy giữ E tọa thiền' : '');
    function petCast(ax, ay) {
      const why = sim.petFail();
      if (why) return emit('deny', { text: why });
      const c = sect.pet.cast, m = sim.pet, d = Math.hypot(ax - p.x, ay - p.y), k = Math.min(d, T.petRange) / (d || 1);
      const x = p.x + (ax - p.x) * k, y = p.y + (ay - p.y) * k;
      const zone = (zx, zy, delay) => hazard(zx, zy, c.r, delay, c.kind, { mine: true, dmg: sim.atk() * c.mul, burn: c.burn, stun: c.stun, color: c.color });
      p.mana -= c.mana; m.castCd = c.cd; m.actT = 0.5; m.dir = Math.atan2(y - m.y, x - m.x);
      zone(x, y, c.delay);
      for (let i = 0; i < c.n; i++) { const a = (i / c.n) * 6.28 + rnd() * 0.6; zone(x + Math.cos(a) * c.ring, y + Math.sin(a) * c.ring, c.delay + 0.12 * (i + 1)); }
      emit('petCast', { x: m.x, y: m.y, name: c.name, color: c.color });
    }

    // Nơi cần tới của nhiệm vụ hiện tại, để vẽ mũi tên chỉ đường.
    sim.goal = () => (sim.realm === 1 && !sim.flags.stele ? W.stele
      : sim.realm < 2 ? null
      : sim.flags.beastSlain ? W.retry
      : !sim.flags.tamed ? sim.beast() || W.lair
      : !sim.flags.vein ? W.vein
      : sim.realm === 3 ? (sim.guard() || (sim.seamsLeft() ? W.seams.filter((_, i) => !sim.flags['seam' + i]).sort((a, b) => dist(a, p) - dist(b, p))[0] : sim.flags.truth ? null : W.vault))
      : sim.trib || (sim.flags.ending && !sim.flags.survived) ? null : W.altar);

    sim.breakthrough = function () {
      if (!sim.canBreak()) return false;
      sim.realm++;
      p.breakT = 1.6; p.hp = sim.maxHp(); p.mana = T.mana; p.meditating = false;
      sim.khi = T.khiMax;
      for (const e of sim.enemies) if (!e.dummy && !e.beast && dist(e, p) < 320) {
        const a = Math.atan2(e.y - p.y, e.x - p.x);
        e.vx += Math.cos(a) * 620; e.vy += Math.sin(a) * 620; e.stun = Math.max(e.stun, 1.2); e.wind = 0;
      }
      emit('break', { x: p.x, y: p.y, realm: sim.realm });
      return true;
    };

    function collide(o) {
      for (const b of PT.OBSTACLES) {
        const d = dist(o, b), m = o.r + b.r;
        if (d < m) { const k = d ? m / d : 1; o.x = b.x + (o.x - b.x) * k + (d ? 0 : m); o.y = b.y + (o.y - b.y) * k; }
      }
      for (const b of PROPS) {
        const d = dist(o, b), m = o.r + 26;
        if (d < m && d) { o.x = b.x + ((o.x - b.x) * m) / d; o.y = b.y + ((o.y - b.y) * m) / d; }
      }
    }

    function stepPlayer(dt, inp) {
      p.atkCd -= dt; p.atkAnim = Math.max(0, p.atkAnim - dt); p.qCd = Math.max(0, p.qCd - dt);
      p.invuln -= dt; p.hurtT -= dt; p.medLock -= dt; p.combatT -= dt; p.slow = Math.max(0, p.slow - dt);
      if (p.down > 0) {
        p.down -= dt;
        if (p.down <= 0) {
          p.down = 0; p.x = W.spawn.x; p.y = W.spawn.y; p.hp = sim.maxHp(); p.mana = T.mana; p.invuln = 1;
          sim.enemies = sim.enemies.filter((e) => e.dummy || e.beast); sim.hazards = [];
          sim.shots = []; sim.waveQueue = []; sim.arrays = [];
          if (sim.waveActive) { sim.wave--; sim.waveActive = false; }
          sim.waveTimer = 1.5;
          emit('revive', {});
        }
        return;
      }
      if (p.breakT > 0) { p.breakT = Math.max(0, p.breakT - dt); p.moving = false; if (!p.breakT) emit('story', { id: ['', 'luyenKhi', 'trucCo', 'kimDan', 'vienMan'][sim.realm] }); return; }
      if (p.tameT > 0) { p.tameT = Math.max(0, p.tameT - dt); if (!p.tameT) finishTame(); return; }
      if (inp.r) toggleRide();

      p.aim = Math.atan2(inp.aimY - p.y, inp.aimX - p.x);
      const wasMed = p.meditating;
      p.meditating = !!inp.meditate && p.medLock <= 0;
      let l = Math.hypot(inp.mx, inp.my);
      p.moving = l > 0 && !p.meditating;
      if (p.moving) {
        const ox = p.x, sp = T.speed * (p.slow > 0 ? 0.55 : 1) * dt;
        p.x += (inp.mx / Math.max(1, l)) * sp; p.y += (inp.my / Math.max(1, l)) * sp;
        p.walk += dt * 10;
        collide(p);
        p.x = clamp(p.x, 60, W.w - 60); p.y = clamp(p.y, 190, W.h - 70);
        if (sim.trib) { const A = W.altar, d = dist(p, A), m = A.r - p.r; if (d > m) { p.x = A.x + (p.x - A.x) * m / d; p.y = A.y + (p.y - A.y) * m / d; } }
        // Tường sơn môn chỉ đi qua được ở cổng, và cổng chỉ mở từ Luyện Khí.
        const inGate = p.y > W.gateY0 + 12 && p.y < W.gateY1 - 12 && sim.gateOpen();
        if (!inGate && Math.abs(p.x - W.wallX) < 34) {
          p.x = ox < W.wallX ? W.wallX - 34 : W.wallX + 34;
          if (!sim.gateOpen() && p.y > W.gateY0 && p.y < W.gateY1) emit('deny', { text: 'Sơn môn còn đóng. Đạt Luyện Khí Kỳ mới được xuống núi' });
        }
      }
      if (inp.attack || p.moving) p.face = (inp.attack ? Math.cos(p.aim) : inp.mx || p.face) >= 0 ? 1 : -1;

      if (p.meditating) {
        if (!wasMed) emit('medStart', {});
        const boost = sim.sectId === 'phap' && sim.arrays.some((a) => dist(a, p) < a.r) ? sect.q.meditate : 1;
        const draw = Math.min(sim.khi, T.meditateRate * dt);
        sim.khi -= draw;
        gain(draw * boost, 'thien', p);
        p.hp = Math.min(sim.maxHp(), p.hp + sim.maxHp() * 0.09 * boost * dt);
        p.mana = Math.min(T.mana, p.mana + 22 * boost * dt);
      } else {
        sim.khi = Math.min(T.khiMax, sim.khi + T.khiRegen * dt);
        if (inp.attack && p.atkCd <= 0) attack();
        if (inp.q) castArray(inp.aimX, inp.aimY);
        if (inp.c) petCast(inp.aimX, inp.aimY);
        if (inp.f) interact();
      }
      p.mana = Math.min(T.mana, p.mana + sect.manaRegen * dt);
      if (p.combatT <= 0) p.hp = Math.min(sim.maxHp(), p.hp + sim.maxHp() * 0.015 * dt);

      if (sim.inField() && !sim.flags.field) { sim.flags.field = true; emit('story', { id: 'field' }); }
    }

    function stepWaves(dt) {
      if (!sim.inField() || p.down || sim.trib || sim.guard()) return;
      if (sim.beast() && dist(p, W.lair) < 600) return; // không gọi thêm Tà Linh khi đang thí luyện
      if (!sim.waveActive) {
        sim.waveTimer -= dt;
        if (sim.waveTimer <= 0) startWave();
        return;
      }
      sim.waveTimer -= dt;
      if (sim.waveQueue.length && sim.waveTimer <= 0) {
        sim.waveTimer = 0.4;
        const kind = sim.waveQueue.shift();
        const s = freeSpot(Math.max(W.wallX + 90, p.x - 620), Math.min(W.w - 80, p.x + 620), Math.max(210, p.y - 420), Math.min(W.h - 90, p.y + 420),
          (x, y) => Math.hypot(x - p.x, y - p.y) > 300);
        makeEnemy(kind, s.x, s.y);
      }
      if (!sim.waveQueue.length && !sim.enemies.some((e) => !e.dummy && !e.beast)) {
        sim.waveActive = false; sim.waveTimer = T.waveGap;
        for (const m of sim.motes) m.pull = true;
        emit('clear', { n: sim.wave });
      }
    }

    function stepEnemies(dt) {
      const hunting = sim.inField() && !p.down;
      for (const e of sim.enemies) {
        if (e.dead) continue; // vừa bị chiêu linh thú hạ trong bước này
        e.flash -= dt;
        e.root = Math.max(0, e.root - dt); e.slow = Math.max(0, e.slow - dt);
        if (e.dummy) { e.wobble = Math.max(0, e.wobble - dt * 2.5); e.stun = Math.max(0, e.stun - dt); continue; }
        if (e.spawnT > 0) { e.spawnT -= dt; continue; }
        if (e.burn > 0) {
          e.burn -= dt; e.burnTick -= dt;
          if (e.burnTick <= 0) { e.burnTick = 0.5; hurt(e, e.burnDmg, { dot: true, color: '#ff7a4d' }); if (e.dead) continue; }
        }
        e.x += e.vx * dt; e.y += e.vy * dt;
        const f = Math.exp(-7 * dt); e.vx *= f; e.vy *= f;

        if (e.beast) { stepBeast(e, dt); continue; }
        if (e.stun > 0) { e.stun -= dt; e.wind = 0; }
        else {
          const d = dist(e, p), a = Math.atan2(p.y - e.y, p.x - e.x), def = e.def;
          e.cd -= dt;
          if (hunting) e.face = p.x >= e.x ? 1 : -1;
          if (def.guard && hunting && d < 640) { e.sp -= dt; if (e.sp <= 0 && e.wind <= 0) guardSkill(e); }
          if (e.wind > 0) {
            e.wind -= dt;
            if (e.wind <= 0) {
              e.cd = def.cd;
              if (def.ranged) {
                sim.shots.push({ x: e.x, y: e.y, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, life: 2, dmg: e.dmg, mine: false, kind: 'ta', r: 9 });
              } else {
                emit('strike', { x: e.x, y: e.y, r: def.reach, elite: !!def.elite });
                if (d < def.reach + p.r) hurtPlayer(e.dmg, e);
              }
            }
          } else if (hunting && e.cd <= 0 && d < (def.ranged || def.reach * 0.85 + p.r)) e.wind = def.wind;
          else if (e.root <= 0) {
            let mv = a, sp = def.speed * (e.slow > 0 ? 0.5 : 1);
            if (!hunting) { e.wander += (rnd() - 0.5) * 3 * dt; mv = e.wander; sp *= 0.35; }
            else if (def.ranged) { if (d < 170) mv = a + Math.PI; else if (d < def.ranged * 0.85) mv = a + Math.PI / 2; }
            else if (d < def.reach * 0.7 + p.r) sp = 0;
            e.x += Math.cos(mv) * sp * dt; e.y += Math.sin(mv) * sp * dt;
          }
        }
        for (const o of sim.enemies) if (o !== e && !o.dummy && o.spawnT <= 0) {
          const d = dist(e, o), m = (e.r + o.r) * 0.9;
          if (d < m && d > 0) { const k = ((m - d) / d) * 0.25; e.x += (e.x - o.x) * k; e.y += (e.y - o.y) * k; }
        }
        collide(e);
        e.x = clamp(e.x, W.wallX + 50, W.w - 50); e.y = clamp(e.y, 190, W.h - 60);
      }
    }

    // ---------- Linh thú ----------
    function hazard(x, y, r, dur, kind, extra) { sim.hazards.push(Object.assign({ x: clamp(x, W.wallX + 40, W.w - 40), y: clamp(y, 190, W.h - 50), r, dur, t: 0, kind, dmg: BEAST_DMG[kind] }, extra)); }
    function fan(e, n, spread, speed, kind, color) {
      const a = Math.atan2(p.y - e.y, p.x - e.x);
      for (let i = 0; i < n; i++) {
        const q = a + (i / (n - 1) - 0.5) * spread;
        sim.shots.push({ x: e.x, y: e.y, vx: Math.cos(q) * speed, vy: Math.sin(q) * speed, life: 2.4, dmg: BEAST_DMG[kind], mine: false, kind, color, slow: kind === 'ice' ? 1.2 : 0, r: 10 });
      }
    }
    function startMove(e, m) {
      e.act = m; e.wind = 0;
      e.dir = Math.atan2(p.y - e.y, p.x - e.x);
      if (m === 'claw') { e.actT = 0.6; hazard(e.x, e.y, e.def.reach, 0.6, 'claw', { owner: e.id }); }
      if (m === 'charge') e.actT = 0.8;
      if (m === 'fire') {
        e.actT = 1.1; hazard(p.x, p.y, 72, 1, 'fire');
        for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28 + rnd(), d = 110 + rnd() * 90; hazard(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 64, 1 + rnd() * 0.5, 'fire'); }
      }
      if (m === 'ice' || m === 'foxfire') e.actT = 0.65;
      if (m === 'blink') e.actT = 0.5;
      if (m === 'charm') { e.actT = 1.2; hazard(p.x, p.y, 125, 1.15, 'charm', { slow: 1.8 }); }
      emit('beastAct', { act: m, x: e.x, y: e.y });
    }
    function stepBeast(e, dt) {
      if (p.tameT > 0) return;
      const def = e.def, home = dist(e, W.lair), d = dist(e, p), rage = e.hp < e.maxHp * 0.5;
      e.moving = false;
      if (!e.awake) {
        if (!p.down && d < 330) {
          e.awake = true; e.gap = 1.2;
          if (!sim.flags.beastMet) { sim.flags.beastMet = true; emit('story', { id: 'beast' }); }
          emit('roar', { x: e.x, y: e.y });
        } else {
          e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.15 * dt); e.alpha = 1;
          if (home > 12) walk(e, Math.atan2(W.lair.y - e.y, W.lair.x - e.x), def.speed, dt);
        }
        return;
      }
      if (p.down || dist(p, W.lair) > 640) { e.awake = false; e.act = null; e.stun = 0; sim.hazards = []; return; }
      if (e.stun > 0 && e.act !== 'dash') {
        e.stun -= dt;
        if (e.act) { e.act = null; e.alpha = 1; e.gap = def.gap; sim.hazards = sim.hazards.filter((h) => h.owner !== e.id); }
        return;
      }
      if (e.act) {
        e.actT -= dt;
        if (e.act === 'dash') {
          e.x += Math.cos(e.dir) * 720 * dt; e.y += Math.sin(e.dir) * 720 * dt; e.walk += dt * 22; e.moving = true;
          if (dist(e, p) < e.r + p.r + 12) hurtPlayer(BEAST_DMG.charge, e);
        } else if (e.act !== 'charge' || e.actT > 0.25) e.face = p.x >= e.x ? 1 : -1;
        if (e.act === 'charge' && e.actT > 0.25) e.dir = Math.atan2(p.y - e.y, p.x - e.x);
        if (e.act === 'blink') e.alpha = clamp(e.actT / 0.5, 0.05, 1);
        if (e.actT <= 0) {
          const was = e.act; e.act = null; e.gap = def.gap * (rage ? 0.65 : 1);
          if (was === 'charge') { e.act = 'dash'; e.actT = 0.65; }
          if (was === 'ice') fan(e, rage ? 9 : 6, 1.3, 290, 'ice', '#8fdcff');
          if (was === 'foxfire') fan(e, 9, rage ? 4.2 : 2.4, 240, 'foxfire', '#ff9d5c');
          if (was === 'blink') {
            const a = Math.atan2(e.y - p.y, e.x - p.x) + Math.PI;
            e.x = p.x + Math.cos(a) * 78; e.y = p.y + Math.sin(a) * 78; e.alpha = 1;
            emit('blink', { x: e.x, y: e.y }); bound(e); startMove(e, 'claw');
          }
        }
        bound(e);
        return;
      }
      e.gap -= dt; e.face = p.x >= e.x ? 1 : -1;
      if (e.gap <= 0) {
        if (d < def.reach && !e.clawed) { e.clawed = true; startMove(e, 'claw'); }
        else { e.clawed = false; startMove(e, def.moves[e.move++ % def.moves.length]); }
        return;
      }
      if (e.root <= 0 && d > def.reach * 0.75) walk(e, Math.atan2(p.y - e.y, p.x - e.x), def.speed * (e.slow > 0 ? 0.5 : 1) * (rage ? 1.2 : 1), dt);
    }
    function walk(e, a, sp, dt) { e.x += Math.cos(a) * sp * dt; e.y += Math.sin(a) * sp * dt; e.walk += dt * sp * 0.06; e.moving = true; if (!e.awake) e.face = Math.cos(a) >= 0 ? 1 : -1; bound(e); }
    function bound(e) { collide(e); e.x = clamp(e.x, W.wallX + 50, W.w - 50); e.y = clamp(e.y, 200, W.h - 60); }

    function stepHazards(dt) {
      for (const h of sim.hazards) {
        h.t += dt;
        if (h.t < h.dur) continue;
        if (h.trib) { boltLand(h); continue; }
        emit('boom', { x: h.x, y: h.y, r: h.r, kind: h.kind, color: h.color });
        if (h.mine) { petBlast(h); continue; }
        if (dist(h, p) < h.r + p.r * 0.5) { if (h.slow && p.invuln <= 0) p.slow = h.slow; hurtPlayer(h.dmg, h); }
      }
      sim.hazards = sim.hazards.filter((h) => h.t < h.dur);
    }

    // ---------- Linh thú đồng hành ----------
    // Không có máu và không bị nhắm tới: Tà Linh vẫn chỉ đuổi theo người chơi.
    function newPet(x, y, mode) { return { x, y, r: 24, face: 1, mode, walk: 0, moving: false, clawCd: 0, autoCd: 2, castCd: 0, actT: 0, dir: 0 }; }
    const burnFoe = (e, dur, dmg) => { e.burn = dur; e.burnTick = 0.5; e.burnDmg = dmg; };
    function petBlast(h) {
      for (const e of sim.enemies) {
        if (e.dummy || e.dead || e.spawnT > 0 || dist(h, e) > h.r + e.r * 0.5) continue;
        if (h.burn) burnFoe(e, h.burn, h.dmg * 0.12);
        if (h.stun) { e.stun = Math.max(e.stun, h.stun * (e.def.elite ? 0.5 : 1) * bonus().control); e.wind = 0; emit('bind', { x: e.x, y: e.y }); }
        hurt(e, h.dmg, { angle: Math.atan2(e.y - h.y, e.x - h.x), kb: h.stun ? 0 : 120, color: h.color });
      }
    }
    function petTarget(m) {
      if (!sim.inField() || p.down) return null;
      let best = null, bd = Infinity;
      for (const e of sim.enemies) {
        if (e.dummy || e.beast || e.dead || e.spawnT > 0 || dist(e, p) > T.petSense) continue;
        const d = dist(e, m);
        if (d < bd) { bd = d; best = e; }
      }
      return best;
    }
    function petFight(m, e, dt) {
      const k = sect.pet, d = dist(m, e), a = Math.atan2(e.y - m.y, e.x - m.x), reach = k.claw.reach + e.r;
      if (m.actT <= 0) m.dir = a;
      m.face = Math.cos(a) >= 0 ? 1 : -1;
      if (m.autoCd <= 0 && d < 300 && m.x > W.wallX + 40) {
        const s = k.auto;
        m.autoCd = s.cd; m.actT = 0.35; m.dir = a;
        for (let i = 0; i < s.n; i++) {
          const q = a + (i / (s.n - 1) - 0.5) * s.spread;
          sim.shots.push({ x: m.x, y: m.y, vx: Math.cos(q) * s.speed, vy: Math.sin(q) * s.speed, life: 1.3, dmg: sim.atk() * s.mul, mine: true, pet: true, kind: s.kind, color: s.color, slow: s.slow, burn: s.burn, homing: s.homing, r: 10 });
        }
        emit('petSkill', { x: m.x, y: m.y, name: s.name, color: s.color });
      } else if (m.clawCd <= 0 && d < reach) {
        m.clawCd = k.claw.cd; m.actT = 0.3; m.dir = a;
        emit('petClaw', { x: e.x, y: e.y, color: k.color });
        hurt(e, sim.atk() * k.claw.mul, { angle: a, kb: 110, color: k.color });
      }
      if (d > reach * 0.8) {
        const sp = Math.min(k.speed * dt, d);
        m.x += Math.cos(a) * sp; m.y += Math.sin(a) * sp; m.walk += dt * 13; m.moving = true;
        collide(m); m.y = clamp(m.y, 190, W.h - 60);
      }
    }
    function stepPet(dt) {
      const m = sim.pet;
      if (!m) return;
      m.moving = false;
      for (const c of ['clawCd', 'autoCd', 'castCd', 'actT']) m[c] = Math.max(0, m[c] - dt);
      if (m.mode === 'ride') { m.x = p.x; m.y = p.y; m.face = p.face; m.moving = p.moving; if (p.moving) m.walk += dt * 13; return; }
      const foe = petTarget(m);
      if (foe) return petFight(m, foe, dt);
      if (m.mode === 'follow' && dist(m, p) > 900) { m.x = p.x - 60; m.y = p.y; } // chủ hồi sinh ở sơn môn: theo về ngay
      const guide = m.mode === 'guide', to = guide ? { x: W.vein.x - 75, y: W.vein.y + 30 } : p, d = dist(m, to);
      if (guide ? d > 12 && dist(m, p) < 300 : d > 90) {
        const a = Math.atan2(to.y - m.y, to.x - m.x), sp = guide ? 200 : Math.min(420, 120 + d);
        m.x += Math.cos(a) * sp * dt; m.y += Math.sin(a) * sp * dt; m.walk += dt * 12; m.moving = true; m.face = Math.cos(a) >= 0 ? 1 : -1;
      }
    }

    function stepArrays(dt) {
      for (const a of sim.arrays) {
        a.t += dt; a.tick -= dt;
        const tick = a.tick <= 0;
        if (tick) a.tick = sect.q.tick;
        for (const e of sim.enemies) {
          if (e.dead || e.spawnT > 0 || dist(a, e) > a.r + e.r * 0.4) continue;
          if (a.kind === 'phu') {
            const k = e.def.elite ? 0.5 : 1;
            if (e.arrayId !== a.id) { e.arrayId = a.id; e.stun = Math.max(e.stun, sect.q.stun * k * bonus().control); e.restun = sect.q.restun; emit('bind', { x: e.x, y: e.y }); }
            e.restun -= dt;
            if (e.restun <= 0) { e.restun = sect.q.restun; e.stun = Math.max(e.stun, 0.8 * k * bonus().control); }
            if (e.def.elite) e.slow = 0.2; else e.root = Math.max(e.root, 0.15);
          }
          if (tick) hurt(e, sim.atk() * sect.q.mul, { dot: true, color: sect.color });
        }
      }
      sim.arrays = sim.arrays.filter((a) => a.t < a.dur);
    }

    function impact(s, e) {
      const angle = Math.atan2(s.vy, s.vx);
      if (s.pet) {
        if (s.slow) e.slow = Math.max(e.slow, s.slow);
        if (s.burn) burnFoe(e, s.burn, s.dmg * 0.15);
        return hurt(e, s.dmg, { angle, kb: 60, color: s.color });
      }
      if (s.kind === 'phu') {
        hurt(e, s.dmg, { angle, kb: 90, color: '#ffe39a' });
        if (!e.dead && ++e.stacks >= sect.stacks) { e.stacks = 0; e.root = Math.max(e.root, sect.root * (e.def.elite ? 0.5 : 1) * bonus().control); e.wind = 0; emit('bind', { x: e.x, y: e.y }); }
        return;
      }
      const el = ELEMENTS[s.el];
      emit('blast', { x: s.x, y: s.y, r: sect.splash, color: el.color });
      let any = false;
      for (const o of sim.enemies) {
        if (o.dead || o.spawnT > 0 || dist(s, o) > sect.splash + o.r) continue;
        any = any || !o.dummy;
        const a = o === e ? angle : Math.atan2(o.y - s.y, o.x - s.x);
        if (el.id === 'hoa') { o.burn = 2; o.burnTick = 0.5; o.burnDmg = s.dmg * 0.15; }
        if (el.id === 'thuy') o.slow = 2;
        hurt(o, s.dmg * (el.id === 'kim' ? 1.35 : 1), { angle: a, kb: el.id === 'tho' ? 330 : 80, color: el.color });
      }
      if (el.id === 'moc' && any) p.hp = Math.min(sim.maxHp(), p.hp + sim.maxHp() * 0.02);
    }

    function stepShots(dt) {
      for (const s of sim.shots) {
        s.life -= dt;
        if (s.mine && (s.kind === 'phu' || s.homing)) {
          let best = null, bd = 190;
          const a = Math.atan2(s.vy, s.vx), v = Math.hypot(s.vx, s.vy);
          for (const e of sim.enemies) {
            if (e.spawnT > 0 || (s.pet && e.dummy)) continue;
            const d = dist(s, e);
            let da = Math.atan2(e.y - s.y, e.x - s.x) - a; da = Math.atan2(Math.sin(da), Math.cos(da));
            if (d < bd && Math.abs(da) < 0.8) { bd = d; best = da; }
          }
          if (best !== null) { const na = a + clamp(best, -5 * dt, 5 * dt); s.vx = Math.cos(na) * v; s.vy = Math.sin(na) * v; }
        }
        const side = s.x < W.wallX;
        s.x += s.vx * dt; s.y += s.vy * dt;
        // Kết giới sơn môn chặn đạn hai chiều: không thể đứng trong sân bắn ra.
        if (side !== s.x < W.wallX || blocked(s.x, s.y, 0) || s.y < 130 || s.y > W.h || s.x > W.w) { s.life = 0; emit('fizzle', { x: s.x, y: s.y }); continue; }
        if (s.mine) {
          for (const e of sim.enemies) if (!e.dead && e.spawnT <= 0 && dist(s, e) < e.r + s.r) { impact(s, e); s.life = 0; break; }
        } else if (!p.down && dist(s, p) < p.r + s.r) { if (s.slow && p.invuln <= 0) p.slow = s.slow; hurtPlayer(s.dmg, s); s.life = 0; }
      }
      sim.shots = sim.shots.filter((s) => s.life > 0);
    }

    function stepPickups(dt) {
      if (!p.down) for (let i = sim.stones.length - 1; i >= 0; i--) {
        const s = sim.stones[i];
        if (dist(s, p) < 34) {
          sim.stones.splice(i, 1); sim.stoneTimers.push({ t: T.stoneRespawn, zone: s.zone });
          gain(T.stoneTuVi, 'thach', s);
        }
      }
      for (const t of sim.stoneTimers) if ((t.t -= dt) <= 0) spawnStone(t.zone);
      sim.stoneTimers = sim.stoneTimers.filter((t) => t.t > 0);

      for (const m of sim.motes) {
        m.age += dt;
        const d = dist(m, p);
        if (m.age > 0.35 && !p.down && (m.pull || d < T.pickup * bonus().pickup)) {
          m.pull = true;
          const s = 260 + m.age * 260, a = Math.atan2(p.y - m.y, p.x - m.x);
          m.x += Math.cos(a) * Math.min(s * dt, d); m.y += Math.sin(a) * Math.min(s * dt, d);
          if (d < 20) { m.got = true; gain(m.v, 'ta', m); }
        } else { m.x += m.vx * dt; m.y += m.vy * dt; const f = Math.exp(-5 * dt); m.vx *= f; m.vy *= f; }
      }
      sim.motes = sim.motes.filter((m) => !m.got && m.age < 25);
    }

    sim.step = function (dt, inp) {
      sim.time += dt;
      stepPlayer(dt, inp);
      if (p.breakT > 0) return;
      if (sim.realm >= 2 && !sim.flags.tamed && !sim.flags.beastSlain && !sim.beast()) summonBeast();
      stepPet(dt);
      if (p.tameT > 0) return; // cả chiến trường ngưng lại khi thi triển Thu Phục Ấn
      stepTrib(dt); stepHazards(dt); stepWaves(dt); stepEnemies(dt); stepArrays(dt); stepShots(dt);
      sim.enemies = sim.enemies.filter((e) => !e.dead);
      stepPickups(dt);
    };
    if (sim.flags.tamed) sim.pet = sim.flags.vein ? newPet(p.x - 70, p.y + 30, 'follow') : newPet(W.lair.x, W.lair.y, 'guide');
    return sim;
  };
})(globalThis);
