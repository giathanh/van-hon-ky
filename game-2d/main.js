// Nối luật chơi (sim.js) với hình (art.js), bàn phím, giao diện, âm thanh và lưu game.
(function () {
  const PT = globalThis.PT, $ = (s) => document.querySelector(s), STEP = 1 / 60;
  const view = PT.createView($('#view')), KEY = (id) => `phongthan2d.${id}`;
  let sim = null, picked = 'phap', keys = {}, mouse = { x: innerWidth / 2, y: innerHeight / 2, down: false }, edge = {};
  let lines = null, onStoryEnd = null, paused = false, acc = 0, last = performance.now(), freeze = 0, saveT = 0, hudT = 0, clock = 0;

  const load = (id) => { try { const s = JSON.parse(localStorage.getItem(KEY(id))); return s && s.v === 1 && s.realm <= PT.LAST_REALM ? s : null; } catch { return null; } };
  const store = () => { if (sim) try { localStorage.setItem(KEY(sim.sectId), JSON.stringify(sim.serialize())); } catch { /* trình duyệt chặn lưu trữ */ } };

  // ---------- Âm thanh tổng hợp ----------
  let ac = null, out, muted = false, lastS = {};
  function initAudio() { if (ac) return; try { ac = new AudioContext(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.22; out.connect(ac.destination); } catch { ac = null; } }
  function tone(f0, f1, dur, type = 'sine', vol = 0.5, delay = 0) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(v).connect(out); o.start(t); o.stop(t + dur);
  }
  const PENTA = [392, 440, 523, 587, 659, 784];
  const sfx = {
    shoot: () => tone(sim.sectId === 'phu' ? 900 : 520, sim.sectId === 'phu' ? 300 : 210, 0.11, 'triangle', 0.22),
    hit: () => tone(190, 70, 0.09, 'square', 0.16), kill: () => { tone(260, 45, 0.28, 'sawtooth', 0.22); tone(880, 1200, 0.16, 'sine', 0.15, 0.05); },
    gain: () => tone(PENTA[(Math.random() * 6) | 0] * 2, PENTA[3] * 2, 0.2, 'sine', 0.2), hurt: () => tone(150, 50, 0.22, 'sawtooth', 0.4),
    array: () => { tone(110, 330, 0.7, 'sine', 0.5); PENTA.slice(0, 4).forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.18, i * 0.06)); },
    bind: () => tone(1200, 600, 0.12, 'triangle', 0.15), wave: () => { tone(98, 92, 1.1, 'triangle', 0.6); tone(147, 140, 1, 'sine', 0.3, 0.05); },
    roar: () => { tone(120, 45, 1.1, 'sawtooth', 0.6); tone(180, 60, 0.9, 'square', 0.2, 0.05); }, boom: () => tone(120, 35, 0.3, 'sawtooth', 0.35), blink: () => tone(1100, 300, 0.2, 'sine', 0.3),
    tameStart: () => PENTA.forEach((f, i) => tone(f / 2, f, 0.5, 'sine', 0.25, i * 0.2)), tamed: () => PENTA.forEach((f, i) => tone(f, f, 0.9, 'triangle', 0.28, i * 0.09)), ride: () => tone(260, 620, 0.28, 'triangle', 0.35),
    break: () => { tone(80, 40, 1.4, 'sine', 0.7); PENTA.forEach((f, i) => tone(f, f * 1.01, 1, 'triangle', 0.3, i * 0.12)); },
    clear: () => [0, 2, 5].forEach((n, i) => tone(PENTA[n], PENTA[n], 0.5, 'triangle', 0.25, i * 0.1)), down: () => tone(220, 40, 1.2, 'sawtooth', 0.4),
  };
  function play(type) { const n = performance.now(); if (!sfx[type] || n - (lastS[type] || 0) < 50) return; lastS[type] = n; sfx[type](); }

  // ---------- Màn chọn phái ----------
  function buildTitle() {
    $('#sects').innerHTML = '';
    for (const [id, s] of Object.entries(PT.SECTS)) {
      const b = document.createElement('button'), cv = document.createElement('canvas'), n = document.createElement('b'), r = document.createElement('span');
      b.type = 'button'; b.className = 'stele'; b.style.setProperty('--c', s.color); b.dataset.id = id; b.disabled = !!s.locked;
      cv.width = cv.height = 300; n.textContent = s.name; r.textContent = s.locked ? 'Chưa khai mở' : s.role;
      b.append(cv, n, r); b.onclick = () => pick(id); $('#sects').append(b);
      if (s.locked) { const c = cv.getContext('2d'); c.font = '150px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4b577c'; c.fillText(s.glyph, 150, 160); }
    }
    pick(picked);
  }
  function pick(id) {
    picked = id;
    const s = PT.SECTS[id], sv = load(id);
    document.querySelectorAll('.stele').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
    $('#sect-desc').textContent = `${s.desc} Trận pháp: ${s.array}. ${s.arrayDesc}.`;
    $('#start').textContent = sv ? `Tiếp tục (${PT.REALMS[sv.realm].name}, ${Math.floor(sv.tuVi)} Tu Vi)` : 'Bái sư';
    $('#restart').hidden = !sv;
    $('#name').value = sv ? sv.name : $('#name').value; $('#name').disabled = !!sv;
  }
  function begin(save) {
    initAudio(); document.activeElement?.blur();
    sim = PT.createSim({ sect: picked, name: $('#name').value.trim(), save });
    view.reset(); view.cam.x = sim.player.x; view.cam.y = sim.player.y; keys = {}; edge = {}; mouse.down = false; acc = 0;
    document.body.style.setProperty('--sect', sim.sect.color);
    $('#title').hidden = true; $('#hud').hidden = false;
    $('#h-name').textContent = sim.name; $('#h-sect').textContent = sim.sect.name;
    $('#s-atk b').textContent = sim.sect.attack; $('#s-q b').textContent = sim.sect.array;
    if (!save) story('start'); hud(); store();
  }
  $('#join').onsubmit = (e) => { e.preventDefault(); begin(load(picked)); };
  let sure = 0;
  $('#restart').onclick = () => {
    if (Date.now() - sure > 4000) { sure = Date.now(); $('#restart').textContent = 'Bấm lần nữa để xóa tiến trình'; setTimeout(() => ($('#restart').textContent = 'Tu lại từ đầu'), 4000); return; }
    sure = 0; $('#restart').textContent = 'Tu lại từ đầu'; begin(null);
  };

  // ---------- Lời thoại, thông báo ----------
  function story(id, then) { lines = PT.STORY[id](sim.sect).slice(); onStoryEnd = then; mouse.down = false; nextLine(); }
  function nextLine() {
    const l = lines && lines.shift();
    if (!l) { lines = null; $('#story').hidden = true; const f = onStoryEnd; onStoryEnd = null; if (f) f(); return; }
    $('#story').hidden = false; $('#story h3').textContent = l[0]; $('#story p').textContent = l[1];
  }
  $('#story').onclick = nextLine;
  let bT, tT;
  function banner(s) { $('#banner').textContent = s; $('#banner').classList.add('on'); clearTimeout(bT); bT = setTimeout(() => $('#banner').classList.remove('on'), 1900); }
  function toast(s) { $('#toast').textContent = s; $('#toast').classList.add('on'); clearTimeout(tT); tT = setTimeout(() => $('#toast').classList.remove('on'), 1800); }
  function setPause(v) { paused = v; $('#pause').hidden = !v; mouse.down = false; keys = {}; if (v) { store(); $('#resume').focus(); } }
  $('#resume').onclick = () => setPause(false);
  $('#quit').onclick = () => { setPause(false); sim = null; $('#hud').hidden = true; $('#title').hidden = false; buildTitle(); };
  const doBreak = () => { if (sim && !paused && !lines && sim.breakthrough()) { hud(); store(); } };
  $('#break').onclick = (e) => { doBreak(); e.target.blur(); };

  function handle(e) {
    view.event(e, sim); play(e.type);
    if (e.type === 'story') { store(); story(e.id); }
    if (e.type === 'wave') banner(e.elite ? `Đợt ${e.n}: Đại Tà Linh giáng thế` : `Đợt ${e.n}: Tà Linh kéo tới`);
    if (e.type === 'clear') { banner('Tà khí tan'); store(); }
    if (e.type === 'break') banner(PT.REALMS[e.realm].name);
    if (e.type === 'roar') banner(sim.sect.beast);
    if (e.type === 'tameStart') banner('Thu Phục Ấn');
    if (e.type === 'tamed' || e.type === 'retry') store();
    if (e.type === 'retry') { banner('Thí luyện tái khởi'); toast(`${sim.sect.beast} đã trở lại bãi đá phía đông`); }
    if (e.type === 'ride') toast(e.on ? `Cưỡi ${sim.sect.beast}: ${sim.sect.rideText}` : `Đã cất ${sim.sect.beast}`);
    if (e.type === 'down') banner('Trọng thương');
    if (e.type === 'revive') toast('Trưởng môn đưa bạn về sơn môn. Tu Vi được giữ nguyên.');
    if (e.type === 'deny') toast(e.text);
    if (e.type === 'kill' && e.elite) freeze = 0.09;
  }

  // ---------- HUD ----------
  function quests() {
    const s = sim, tv = Math.floor(s.tuVi);
    if (s.canBreak()) { const l = [[`Nhấn B để đột phá ${PT.REALMS[s.realm + 1].name}`]]; if (s.flags.tamed && !s.flags.vein) l.push(['Theo linh thú tới Mạch Đá Cạn']); return ['Bình cảnh đã tới', l]; }
    if (s.realm === 0) return ['Tu luyện nhập môn', [[`Đạt 100 Tu Vi (${tv}/100)`], ['Nhặt Linh Thạch quanh sân'], [`Tập đòn lên hình nhân gỗ (${s.dummyTuVi}/${PT.TUNE.dummyMax})`, s.dummyTuVi >= PT.TUNE.dummyMax], ['Giữ E để tọa thiền tụ khí']]];
    if (s.realm === 1) return ['Xuống núi trừ tà', [['Qua sơn môn phía đông', s.flags.field], ['Kiểm tra bia tuần sơn vỡ', s.flags.stele], ['Diệt Tà Linh trong trận pháp Q', s.flags.arrayKill], [`Đạt 250 Tu Vi (${tv}/250)`]]];
    if (s.realm === 3) { const l = [['Cùng linh thú tiếp tục trừ Tà Linh'], ['Điều tra 3 điểm linh mạch khô cạn (chương sau)']]; if (!s.flags.vein) l.unshift(['Theo linh thú tới Mạch Đá Cạn']); return ['Bí mật tông môn', l]; }
    const b = s.beast(), q = [];
    if (!s.flags.stele) q.push(['Kiểm tra bia tuần sơn vỡ']);
    if (s.flags.tamed) q.push([`Thu phục ${s.sect.beast}`, true], ['Theo linh thú tới Mạch Đá Cạn', s.flags.vein]);
    else if (s.flags.beastSlain) q.push(['Triệu hồi lại thí luyện ở Bia Tái Luyện']);
    else q.push([`Tìm ${s.sect.beast} ở phía đông`, s.flags.beastMet], ['Dụ nó vào trận pháp Q để bào máu', s.flags.beastArray], ['Dưới 30% máu, nhấn F để thu phục', b && b.hp < b.maxHp * 0.3]);
    q.push([`Tích lũy 500 Tu Vi (${tv}/500)`, tv >= 500]);
    return ['Linh thú nổi loạn', q];
  }
  const bar = (sel, k, text) => { $(`${sel} i`).style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; $(`${sel} span`).textContent = text; };
  let qKey = '';
  function hud() {
    const p = sim.player, r = PT.REALMS[sim.realm], q = sim.sect.q;
    $('#h-realm').textContent = r.name;
    bar('.hp', p.hp / sim.maxHp(), `Máu ${Math.ceil(p.hp)} / ${sim.maxHp()}`); bar('.mp', p.mana / 100, `Linh lực ${Math.floor(p.mana)} / 100`); bar('.tv', sim.progress(), `Tu Vi ${Math.floor(sim.tuVi)} / ${r.max}`);
    $('.khi i').style.transform = `scaleX(${sim.khi / PT.TUNE.khiMax})`;
    $('#break').hidden = !sim.canBreak() || !!lines;
    $('#s-q').classList.toggle('locked', sim.realm < 1 || p.mana < q.mana); $('#s-q i').style.transform = `scaleY(${p.qCd / q.cd})`; $('#s-e').classList.toggle('active', p.meditating);
    const b = sim.beast(), weak = b && b.hp < b.maxHp * PT.TUNE.tameHp;
    $('#boss').hidden = !b || !b.awake;
    if (b && b.awake) { $('#boss b').textContent = b.name; $('#boss i').style.transform = `scaleX(${Math.max(0, b.hp / b.maxHp)})`; $('#boss').classList.toggle('weak', weak); $('#boss span').textContent = weak ? 'Đã kiệt sức. Lại gần và nhấn F, đừng đánh tiếp' : ''; }
    $('#s-r').classList.toggle('locked', !sim.pet); $('#s-r').classList.toggle('active', sim.riding()); $('#s-r b').textContent = sim.pet ? sim.sect.beast : 'Thú cưỡi';
    const n = !lines && sim.nearby(); $('#hint').hidden = !n;
    if (n) { const t = { stele: 'Kiểm tra bia tuần sơn', master: 'Hỏi trưởng môn', tame: 'Thi triển Thu Phục Ấn', retry: 'Triệu hồi lại thí luyện', vein: 'Xem xét Mạch Đá Cạn' }[n]; if ($('#hint').dataset.t !== t) { $('#hint').dataset.t = t; $('#hint').innerHTML = `<kbd>F</kbd>${t}`; } }
    const [h, ls] = quests(), k = JSON.stringify([h, ls]);
    if (k !== qKey) { qKey = k; $('#quest h2').textContent = h; $('#quest ul').replaceChildren(...ls.map(([t, d]) => { const li = document.createElement('li'); li.textContent = t; if (d) li.className = 'done'; return li; })); }
    view.minimap($('#map'), sim);
  }

  // ---------- Điều khiển ----------
  addEventListener('keydown', (e) => {
    if (!sim) return;
    if (e.code === 'Escape' && !e.repeat) { if (!lines) setPause(!paused); return; }
    if (paused) return;
    if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
    if (lines) { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) nextLine(); keys[e.code] = true; return; }
    if (!e.repeat) {
      if (e.code === 'KeyQ') edge.q = true;
      if (e.code === 'KeyF') edge.f = true;
      if (e.code === 'KeyB') doBreak();
      if (e.code === 'KeyR') edge.r = true;
      if (e.code === 'KeyM') { muted = !muted; if (ac) out.gain.value = muted ? 0 : 0.22; toast(muted ? 'Đã tắt âm thanh' : 'Đã bật âm thanh'); }
    }
    keys[e.code] = true;
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  $('#view').addEventListener('mousedown', (e) => { if (e.button === 0) mouse.down = true; });
  addEventListener('mouseup', () => { mouse.down = false; });
  addEventListener('contextmenu', (e) => { if (sim) e.preventDefault(); });
  addEventListener('blur', () => { keys = {}; mouse.down = false; });
  addEventListener('resize', view.resize);
  document.addEventListener('visibilitychange', () => { if (document.hidden && sim && !lines) setPause(true); });
  addEventListener('pagehide', store);

  const on = (...c) => c.some((k) => keys[k]);
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; clock += dt;
    if (!sim) {
      view.title(clock);
      document.querySelectorAll('.stele:not(:disabled)').forEach((b) => { const cv = b.firstChild, c = cv.getContext('2d'); c.clearRect(0, 0, 300, 300); PT.drawCultivator(c, 145, 262, { sect: b.dataset.id, face: 1, time: clock, walk: 0, atk: 0, element: Math.floor(clock) % 5, scale: 3 }); });
      return;
    }
    if (!paused && !lines) {
      freeze -= dt;
      if (freeze <= 0) acc += dt;
      while (acc >= STEP && !lines) {
        acc -= STEP;
        const a = view.toWorld(mouse.x, mouse.y);
        sim.step(STEP, { mx: on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), my: on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp'), aimX: a.x, aimY: a.y + 16, attack: mouse.down, meditate: on('KeyE'), q: edge.q, f: edge.f, r: edge.r });
        edge = {};
        for (const e of sim.events.splice(0)) handle(e);
      }
      if ((saveT += dt) > 5) { saveT = 0; store(); }
    } else acc = 0;
    view.draw(sim, paused ? 0 : dt);
    if ((hudT += dt) > 0.05) { hudT = 0; hud(); }
  }
  buildTitle(); requestAnimationFrame(frame);
  PT.debug = { get sim() { return sim; }, view };
})();
