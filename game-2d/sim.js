// Luật chơi thuần, không đụng DOM hay canvas. Bản 3D có thể dùng lại nguyên file này:
// gọi step(dt, input) mỗi khung hình, đọc sim.* để vẽ và lấy sim.events để phát hiệu ứng.
(function (g) {
  const PT = g.PT, { WORLD: W, REALMS, TUNE: T, SECTS, ENEMIES, ELEMENTS } = PT;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // Vật cản cố định (cây, đá) dạng hình tròn.
  PT.OBSTACLES = [
    [130, 330, 26, 'pine'], [240, 1330, 26, 'pine'], [960, 260, 26, 'pine'], [930, 1380, 26, 'pine'], [120, 980, 26, 'pine'],
    [1330, 300, 24, 'dead'], [1480, 1210, 24, 'dead'], [1420, 640, 30, 'rock'], [1690, 960, 34, 'rock'], [1960, 300, 24, 'dead'],
    [2050, 1330, 30, 'rock'], [2180, 660, 26, 'dead'], [2420, 1080, 36, 'rock'], [2520, 380, 30, 'rock'], [2720, 760, 24, 'dead'],
    [2760, 1320, 24, 'dead'], [2300, 1420, 24, 'dead'], [1260, 1430, 28, 'rock'], [2860, 260, 28, 'rock'], [1900, 1080, 22, 'dead'],
  ].map(([x, y, r, kind]) => ({ x, y, r, kind }));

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
    };
    const p = (sim.player = {
      x: W.spawn.x, y: W.spawn.y, r: 15, face: 1, aim: 0, moving: false, walk: 0,
      hp: 1, mana: T.mana, atkCd: 0, atkAnim: 0, qCd: 0, element: 0,
      meditating: false, medLock: 0, invuln: 0, hurtT: 0, down: 0, breakT: 0, combatT: 0,
    });

    const emit = (type, data) => sim.events.push(Object.assign({ type }, data));
    sim.maxHp = () => Math.round(REALMS[sim.realm].hp * (1 + 0.2 * sim.progress()));
    sim.progress = () => {
      const r = REALMS[sim.realm];
      return r.max > r.from ? clamp((sim.tuVi - r.from) / (r.max - r.from), 0, 1) : 1;
    };
    sim.atk = () => T.atk * REALMS[sim.realm].power * (1 + 0.2 * sim.progress());
    sim.inField = () => p.x > W.wallX + 40;
    sim.gateOpen = () => sim.realm >= 1;
    sim.canBreak = () => sim.realm < PT.LAST_REALM && sim.tuVi >= REALMS[sim.realm].max && !p.breakT && !p.down;
    sim.serialize = () => ({
      v: 1, name: sim.name, tuVi: sim.tuVi, realm: sim.realm, khi: sim.khi, kills: sim.kills,
      dummyTuVi: sim.dummyTuVi, wave: sim.waveActive ? sim.wave - 1 : sim.wave, flags: sim.flags,
    });
    p.hp = sim.maxHp();

    function gain(n, source, at) {
      const before = sim.tuVi;
      sim.tuVi = Math.min(PT.TUVI_CAP, sim.tuVi + n);
      const got = sim.tuVi - before;
      if (got > 0 && source !== 'thien') emit('gain', { n: got, source, x: at.x, y: at.y });
      if (before < PT.TUVI_CAP && sim.tuVi >= PT.TUVI_CAP && sim.realm === PT.LAST_REALM) emit('story', { id: 'cap' });
      return got;
    }

    const blocked = (x, y, pad) => PT.OBSTACLES.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + pad);
    function freeSpot(x0, x1, y0, y1, ok) {
      let x, y;
      for (let i = 0; i < 40; i++) {
        x = x0 + rnd() * (x1 - x0); y = y0 + rnd() * (y1 - y0);
        if (!blocked(x, y, 40) && Math.hypot(x - W.stele.x, y - W.stele.y) > 80 && (!ok || ok(x, y))) break;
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
      sim.kills++;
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
      if (p.invuln > 0 || p.down > 0 || p.breakT > 0) return;
      p.hp -= dmg; p.invuln = 0.45; p.hurtT = 0.3; p.medLock = 1; p.combatT = 4; p.meditating = false;
      emit('hurt', { x: p.x, y: p.y, n: Math.round(dmg) });
      if (p.hp <= 0) {
        p.hp = 0; p.down = 2.4;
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

    sim.nearby = () => (p.down ? null
      : dist(p, W.stele) < 105 ? 'stele'
      : dist(p, W.master) < 95 ? 'master' : null);
    function interact() {
      const what = sim.nearby();
      if (what === 'stele') {
        if (!sim.flags.stele) { sim.flags.stele = true; gain(T.steleTuVi, 'bia', W.stele); }
        emit('story', { id: 'stele' });
      } else if (what === 'master') emit('story', { id: ['start', 'luyenKhi', 'trucCo'][sim.realm] });
    }

    sim.breakthrough = function () {
      if (!sim.canBreak()) return false;
      sim.realm++;
      p.breakT = 1.6; p.hp = sim.maxHp(); p.mana = T.mana; p.meditating = false;
      sim.khi = T.khiMax;
      for (const e of sim.enemies) if (!e.dummy && dist(e, p) < 320) {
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
      const d = dist(o, W.stele);
      if (d < o.r + 26 && d) { o.x = W.stele.x + ((o.x - W.stele.x) * (o.r + 26)) / d; o.y = W.stele.y + ((o.y - W.stele.y) * (o.r + 26)) / d; }
    }

    function stepPlayer(dt, inp) {
      p.atkCd -= dt; p.atkAnim = Math.max(0, p.atkAnim - dt); p.qCd = Math.max(0, p.qCd - dt);
      p.invuln -= dt; p.hurtT -= dt; p.medLock -= dt; p.combatT -= dt;
      if (p.down > 0) {
        p.down -= dt;
        if (p.down <= 0) {
          p.down = 0; p.x = W.spawn.x; p.y = W.spawn.y; p.hp = sim.maxHp(); p.mana = T.mana; p.invuln = 1;
          sim.enemies = sim.enemies.filter((e) => e.dummy);
          sim.shots = []; sim.waveQueue = []; sim.arrays = [];
          if (sim.waveActive) { sim.wave--; sim.waveActive = false; }
          sim.waveTimer = 1.5;
          emit('revive', {});
        }
        return;
      }
      if (p.breakT > 0) { p.breakT = Math.max(0, p.breakT - dt); p.moving = false; if (!p.breakT) emit('story', { id: ['', 'luyenKhi', 'trucCo'][sim.realm] }); return; }

      p.aim = Math.atan2(inp.aimY - p.y, inp.aimX - p.x);
      const wasMed = p.meditating;
      p.meditating = !!inp.meditate && p.medLock <= 0;
      let l = Math.hypot(inp.mx, inp.my);
      p.moving = l > 0 && !p.meditating;
      if (p.moving) {
        const ox = p.x, sp = T.speed * dt;
        p.x += (inp.mx / Math.max(1, l)) * sp; p.y += (inp.my / Math.max(1, l)) * sp;
        p.walk += dt * 10;
        collide(p);
        p.x = clamp(p.x, 60, W.w - 60); p.y = clamp(p.y, 190, W.h - 70);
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
        if (inp.f) interact();
      }
      p.mana = Math.min(T.mana, p.mana + sect.manaRegen * dt);
      if (p.combatT <= 0) p.hp = Math.min(sim.maxHp(), p.hp + sim.maxHp() * 0.015 * dt);

      if (sim.inField() && !sim.flags.field) { sim.flags.field = true; emit('story', { id: 'field' }); }
    }

    function stepWaves(dt) {
      if (!sim.inField() || p.down) return;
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
      if (!sim.waveQueue.length && !sim.enemies.some((e) => !e.dummy)) {
        sim.waveActive = false; sim.waveTimer = T.waveGap;
        for (const m of sim.motes) m.pull = true;
        emit('clear', { n: sim.wave });
      }
    }

    function stepEnemies(dt) {
      const hunting = sim.inField() && !p.down;
      for (const e of sim.enemies) {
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

        if (e.stun > 0) { e.stun -= dt; e.wind = 0; }
        else {
          const d = dist(e, p), a = Math.atan2(p.y - e.y, p.x - e.x), def = e.def;
          e.cd -= dt;
          if (hunting) e.face = p.x >= e.x ? 1 : -1;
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

    function stepArrays(dt) {
      for (const a of sim.arrays) {
        a.t += dt; a.tick -= dt;
        const tick = a.tick <= 0;
        if (tick) a.tick = sect.q.tick;
        for (const e of sim.enemies) {
          if (e.dead || e.spawnT > 0 || dist(a, e) > a.r + e.r * 0.4) continue;
          if (a.kind === 'phu') {
            const k = e.def.elite ? 0.5 : 1;
            if (e.arrayId !== a.id) { e.arrayId = a.id; e.stun = Math.max(e.stun, sect.q.stun * k); e.restun = sect.q.restun; emit('bind', { x: e.x, y: e.y }); }
            e.restun -= dt;
            if (e.restun <= 0) { e.restun = sect.q.restun; e.stun = Math.max(e.stun, 0.8 * k); }
            if (e.def.elite) e.slow = 0.2; else e.root = Math.max(e.root, 0.15);
          }
          if (tick) hurt(e, sim.atk() * sect.q.mul, { dot: true, color: sect.color });
        }
      }
      sim.arrays = sim.arrays.filter((a) => a.t < a.dur);
    }

    function impact(s, e) {
      const angle = Math.atan2(s.vy, s.vx);
      if (s.kind === 'phu') {
        hurt(e, s.dmg, { angle, kb: 90, color: '#ffe39a' });
        if (!e.dead && ++e.stacks >= sect.stacks) { e.stacks = 0; e.root = Math.max(e.root, sect.root * (e.def.elite ? 0.5 : 1)); e.wind = 0; emit('bind', { x: e.x, y: e.y }); }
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
        if (s.mine && s.kind === 'phu') {
          let best = null, bd = 190;
          const a = Math.atan2(s.vy, s.vx);
          for (const e of sim.enemies) {
            if (e.spawnT > 0) continue;
            const d = dist(s, e);
            let da = Math.atan2(e.y - s.y, e.x - s.x) - a; da = Math.atan2(Math.sin(da), Math.cos(da));
            if (d < bd && Math.abs(da) < 0.8) { bd = d; best = da; }
          }
          if (best !== null) { const na = a + clamp(best, -5 * dt, 5 * dt); s.vx = Math.cos(na) * sect.speed; s.vy = Math.sin(na) * sect.speed; }
        }
        const side = s.x < W.wallX;
        s.x += s.vx * dt; s.y += s.vy * dt;
        // Kết giới sơn môn chặn đạn hai chiều: không thể đứng trong sân bắn ra.
        if (side !== s.x < W.wallX || blocked(s.x, s.y, 0) || s.y < 130 || s.y > W.h || s.x > W.w) { s.life = 0; emit('fizzle', { x: s.x, y: s.y }); continue; }
        if (s.mine) {
          for (const e of sim.enemies) if (!e.dead && e.spawnT <= 0 && dist(s, e) < e.r + s.r) { impact(s, e); s.life = 0; break; }
        } else if (!p.down && dist(s, p) < p.r + s.r) { hurtPlayer(s.dmg, s); s.life = 0; }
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
        if (m.age > 0.35 && !p.down && (m.pull || d < T.pickup)) {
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
      stepWaves(dt); stepEnemies(dt); stepArrays(dt); stepShots(dt);
      sim.enemies = sim.enemies.filter((e) => !e.dead);
      stepPickups(dt);
    };
    return sim;
  };
})(globalThis);
