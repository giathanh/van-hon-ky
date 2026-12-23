// Nối luật chơi (sim.js) với hình (view3d.js), bàn phím, giao diện, âm thanh và lưu game.
(function () {
  const PT = globalThis.PT, $ = (s) => document.querySelector(s), STEP = 1 / 60;
  let view;
  try { view = PT.createView($('#view'), $('#overlay')); } catch (err) {
    console.error(err); $('#sect-desc').textContent = 'Trình duyệt không khởi tạo được đồ họa 3D (WebGL 2). Hãy bật tăng tốc phần cứng hoặc thử trình duyệt khác.'; $('#start').disabled = true; $('#join').onsubmit = (e) => e.preventDefault(); return;
  }
  const KEY = (id) => `phongthan2d.${id}`;
  // khóa lưu giữ tên cũ để không mất tiến trình từ bản 2D
  let sim = null, picked = 'phap', gender = 'nam', orbit = false, loaded = {}, keys = {}, mouse = { x: innerWidth / 2, y: innerHeight / 2, down: false }, edge = {};
  let lines = null, onStoryEnd = null, paused = false, choosing = false, acc = 0, last = performance.now(), freeze = 0, saveT = 0, hudT = 0, clock = 0;

  const load = (id) => { try { const s = JSON.parse(localStorage.getItem(KEY(id))); return s && s.v === 1 && s.realm <= PT.LAST_REALM ? s : null; } catch { return null; } };
  const store = () => { if (sim) try { localStorage.setItem(KEY(sim.sectId), JSON.stringify({ ...sim.serialize(), gender })); } catch { /* trình duyệt chặn lưu trữ */ } };

  // ---------- Chất lượng đồ họa ----------
  // Chưa chọn tay thì tự hạ xuống "thap" khi máy không giữ nổi khoảng 30 khung hình/giây.
  let gfx = 'cao', gfxAuto = true, slowT = 0, slowN = 0;
  function setGfx(q, save) { gfx = q; view.setQuality(q); $('#gfx').textContent = `Đồ họa: ${q === 'cao' ? 'Cao' : 'Thấp'}`; if (save) { gfxAuto = false; try { localStorage.setItem(KEY('gfx'), q); } catch { /* trình duyệt chặn lưu trữ */ } } }
  function watchFps(dt) { if (!gfxAuto || gfx !== 'cao' || clock < 5) return; slowT += dt; if (++slowN < 120) return; if (slowT / slowN > 0.034) { setGfx('thap'); toast('Đã giảm đồ họa cho mượt. Đổi lại trong màn Tạm dừng.'); } slowT = slowN = 0; }
  $('#gfx').onclick = () => setGfx(gfx === 'cao' ? 'thap' : 'cao', true);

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
    petClaw: () => tone(300, 90, 0.1, 'sawtooth', 0.14), petSkill: () => tone(700, 1300, 0.25, 'triangle', 0.2), petCast: () => { tone(160, 60, 0.6, 'sawtooth', 0.35); tone(523, 1046, 0.5, 'triangle', 0.25, 0.05); },
    break: () => { tone(80, 40, 1.4, 'sine', 0.7); PENTA.forEach((f, i) => tone(f, f * 1.01, 1, 'triangle', 0.3, i * 0.12)); },
    guard: () => { tone(70, 40, 1.2, 'sawtooth', 0.5); tone(392, 784, 0.8, 'triangle', 0.25, 0.1); }, sealed: () => PENTA.forEach((f, i) => tone(f, f, 0.8, 'triangle', 0.25, i * 0.09)), ward: () => tone(500, 1200, 0.3, 'sine', 0.35),
    bolt: () => { tone(1800, 60, 0.16, 'square', 0.14); tone(95, 30, 0.5, 'sawtooth', 0.4); }, tribBig: () => { tone(2200, 40, 0.4, 'square', 0.25); tone(70, 24, 1.8, 'sawtooth', 0.8); }, tribWarn: () => { tone(98, 196, 2.4, 'sawtooth', 0.35); tone(147, 294, 2.4, 'triangle', 0.3); }, tribStart: () => tone(60, 40, 2, 'sawtooth', 0.6), tribDone: () => PENTA.forEach((f, i) => tone(f, f, 1.4, 'triangle', 0.3, i * 0.13)),
    clear: () => [0, 2, 5].forEach((n, i) => tone(PENTA[n], PENTA[n], 0.5, 'triangle', 0.25, i * 0.1)), down: () => tone(220, 40, 1.2, 'sawtooth', 0.4),
  };
  function play(type) { const n = performance.now(); if (!sfx[type] || n - (lastS[type] || 0) < 50) return; lastS[type] = n; sfx[type](); }

  // ---------- Màn chọn phái ----------
  function buildTitle() {
    $('#sects').innerHTML = '';
    for (const [id, s] of Object.entries(PT.SECTS)) {
      const b = document.createElement('button'), cv = document.createElement('canvas'), n = document.createElement('b'), r = document.createElement('span');
      b.type = 'button'; b.className = 'stele'; b.style.setProperty('--c', s.color); b.dataset.id = id; b.disabled = !!s.locked;
      cv.width = 300; cv.height = 400; n.textContent = s.name; r.textContent = s.locked ? 'Chưa khai mở' : s.role;
      b.append(cv, n, r); b.onclick = () => pick(id); $('#sects').append(b);
      if (s.locked) { const c = cv.getContext('2d'); c.font = '150px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4b577c'; c.fillText(s.glyph, 150, 210); }
    }
    pick(picked);
  }
  function pick(id) {
    picked = id;
    const s = PT.SECTS[id], sv = load(id);
    document.querySelectorAll('.stele').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
    $('#sect-desc').textContent = `${s.desc} Trận pháp: ${s.array}. ${s.arrayDesc}.`;
    if (sv && sv.gender) gender = sv.gender === 'nu' ? 'nu' : 'nam';
    document.querySelectorAll('[name=gender]').forEach((i) => { i.checked = i.value === gender; });
    startLabel(sv); fetchModels(id);
    $('#restart').hidden = !sv;
    $('#name').value = sv ? sv.name : $('#name').value; $('#name').disabled = !!sv;
  }
  function startLabel(sv = load(picked)) {
    const st = loaded[picked]; $('#start').disabled = st !== 'ok' && st !== 'fail';
    $('#start').textContent = st === 'fail' ? 'Tải nhân vật lỗi, thử lại' : st !== 'ok' ? 'Đang tải nhân vật…' : sv ? `Tiếp tục (${PT.REALMS[sv.realm].name}, ${Math.floor(sv.tuVi)} Tu Vi)` : 'Bái sư';
  }
  function fetchModels(id) {
    if (loaded[id] === 'ok' || loaded[id] === 'wait') return Promise.resolve();
    loaded[id] = 'wait'; startLabel();
    return view.load(id).then(() => { loaded[id] = 'ok'; }, (err) => { console.error(err); loaded[id] = 'fail'; }).then(() => startLabel());
  }
  document.querySelectorAll('[name=gender]').forEach((i) => { i.onchange = () => { gender = i.value; }; });
  function begin(save) {
    initAudio(); document.activeElement?.blur();
    sim = PT.createSim({ sect: picked, name: $('#name').value.trim(), save });
    view.reset(); view.gender = gender; view.cam.x = sim.player.x; view.cam.y = sim.player.y; keys = {}; edge = {}; mouse.down = false; acc = 0;
    document.body.style.setProperty('--sect', sim.sect.color);
    $('#title').hidden = true; $('#hud').hidden = false;
    $('#h-name').textContent = sim.name; $('#h-sect').textContent = sim.sect.name;
    $('#s-atk b').textContent = sim.sect.attack; $('#s-q b').textContent = sim.sect.array; $('#s-c b').textContent = sim.sect.pet.cast.name;
    if (!save) story('start'); hud(); store();
  }
  $('#join').onsubmit = (e) => { e.preventDefault(); if (loaded[picked] === 'fail') return void fetchModels(picked); if (loaded[picked] === 'ok') begin(load(picked)); };
  let sure = 0;
  $('#restart').onclick = () => {
    if (loaded[picked] !== 'ok') return;
    if (Date.now() - sure > 4000) { sure = Date.now(); $('#restart').textContent = 'Bấm lần nữa để xóa tiến trình'; setTimeout(() => ($('#restart').textContent = 'Tu lại từ đầu'), 4000); return; }
    sure = 0; $('#restart').textContent = 'Tu lại từ đầu'; begin(null);
  };

  // ---------- Lời thoại, thông báo ----------
  const VISTA = new Set(['field', 'kimDan', 'cap', 'vienMan', 'judge', 'khacDanh', 'phanKhac']); // các đoạn nhắc tới Đài Phong Thần
  const queue = []; // hai đoạn thoại tới cùng lúc thì nối tiếp nhau
  function story(id, then) { if (lines) return void queue.push([id, then]); view.vista = VISTA.has(id); lines = PT.STORY[id](sim.sect, sim.name).slice(); onStoryEnd = then; mouse.down = false; nextLine(); }
  function nextLine() {
    const l = lines && lines.shift();
    if (!l) { lines = null; view.vista = false; $('#story').hidden = true; const f = onStoryEnd; onStoryEnd = null; if (f) f(); if (queue.length && !lines) story(...queue.shift()); return; }
    $('#story').hidden = false; $('#story h3').textContent = l[0]; $('#story p').textContent = l[1];
  }
  $('#story').onclick = nextLine;
  // ---------- Khắc Danh hay Phản Khắc ----------
  const END = {
    khac: { story: 'khacDanh', title: 'Khắc Danh', text: () => `Bảng Phong Thần khắc danh: ${sim.name} – Đệ tử ${sim.sect.name}. Ánh kim sắc vẫn tiếp tục rút đi từng tia linh khí.` },
    phan: { story: 'phanKhac', title: 'Phản Khắc', text: () => `Linh khí trở về sơn hà. ${sim.name} không có tên trên bảng nào, nhưng ngôi làng dưới chân núi lại có nước. Nửa còn lại của sự thật đang chờ ở Vạn Linh Cốc.` },
  };
  function dialog(title, text, buttons) {
    choosing = true; keys = {}; mouse.down = false; $('#choice h2').textContent = title; $('#choice p').textContent = text;
    $('#choice .row').replaceChildren(...buttons.map(([label, note, cls, fn]) => { const b = document.createElement('button'), n = document.createElement('small'); b.type = 'button'; b.className = cls; b.textContent = label; if (note) { n.textContent = note; b.append(n); } b.onclick = () => { choosing = false; view.vista = false; $('#choice').hidden = true; fn(); }; return b; }));
    $('#choice').hidden = false; view.vista = true; $('#choice h2').focus(); // không đặt sẵn vào nút, kẻo nhấn Space qua thoại lại chọn nhầm
  }
  const pickEnding = (id) => { sim.choose(id); for (const e of sim.events.splice(0)) handle(e); store(); story(END[id].story, () => dialog(END[id].title, END[id].text(), [['Tiếp tục tu luyện', '', 'gold', () => toast('Trở lại vòng độ kiếp nếu muốn chọn con đường còn lại')], ['Về màn chọn phái', '', 'plain', leave]])); };
  const openChoice = () => dialog('Bảng Phong Thần chờ bạn', 'Lựa chọn này quyết định kết cục của linh mạch.', [['Khắc Danh', 'Nhận thần vị, để Bảng tiếp tục hút linh khí', 'gold', () => pickEnding('khac')], ['Phản Khắc', 'Dùng mảnh đá quê nhà trả linh khí về linh mạch', 'jade', () => pickEnding('phan')]]);
  let bT, tT;
  function banner(s) { $('#banner').textContent = s; $('#banner').classList.add('on'); clearTimeout(bT); bT = setTimeout(() => $('#banner').classList.remove('on'), 1900); }
  function toast(s) { $('#toast').textContent = s; $('#toast').classList.add('on'); clearTimeout(tT); tT = setTimeout(() => $('#toast').classList.remove('on'), 1800); }
  function setPause(v) { paused = v; $('#pause').hidden = !v; mouse.down = false; keys = {}; if (v) { store(); $('#resume').focus(); } }
  $('#resume').onclick = () => setPause(false);
  const leave = () => { setPause(false); store(); sim = null; queue.length = 0; view.vista = false; $('#hud').hidden = true; $('#title').hidden = false; buildTitle(); };
  $('#quit').onclick = leave;
  const doBreak = () => { if (sim && !paused && !lines && sim.breakthrough()) { hud(); store(); } };
  $('#break').onclick = (e) => { doBreak(); e.target.blur(); };

  function handle(e) {
    view.event(e, sim); play(e.type);
    if (e.type === 'story') { store(); story(e.id, e.id === 'judge' ? openChoice : undefined); }
    if (e.type === 'guard') banner('Ảnh Vệ Phong Thần');
    if (e.type === 'sealed') { banner('Linh mạch đã bịt'); store(); }
    if (e.type === 'tribStart') banner('Thiên Kiếp giáng lâm');
    if (e.type === 'tribWave') banner(`Đợt ${e.n + 1}: ${PT.TRIB.names[e.n]}`);
    if (e.type === 'tribWarn') banner('Thiên Phạt sắp giáng');
    if (e.type === 'tribBig') freeze = 0.08;
    if (e.type === 'wave') banner(e.elite ? `Đợt ${e.n}: Đại Tà Linh giáng thế` : `Đợt ${e.n}: Tà Linh kéo tới`);
    if (e.type === 'clear') { banner('Tà khí tan'); store(); }
    if (e.type === 'break') banner(PT.REALMS[e.realm].name);
    if (e.type === 'roar') banner(sim.sect.beast);
    if (e.type === 'tameStart') banner('Thu Phục Ấn');
    if (e.type === 'tamed' || e.type === 'retry') store();
    if (e.type === 'retry') { banner('Thí luyện tái khởi'); toast(`${sim.sect.beast} đã trở lại bãi đá phía đông`); }
    if (e.type === 'ride') toast(e.on ? `Cưỡi ${sim.sect.beast}: ${sim.sect.rideText}` : `${sim.sect.beast} xuống trận, chiến đấu bên bạn`);
    if (e.type === 'down') banner('Trọng thương');
    if (e.type === 'revive') toast(sim.realm === 4 ? 'Độ kiếp chưa thành. Trở lại Đài Phong Thần để thử lại.' : 'Trưởng môn đưa bạn về sơn môn. Tu Vi được giữ nguyên.');
    if (e.type === 'deny') toast(e.text);
    if (e.type === 'kill' && e.elite) freeze = 0.09;
  }

  // ---------- HUD ----------
  function quests() {
    const s = sim, tv = Math.floor(s.tuVi);
    if (s.canBreak()) { const l = [[`Nhấn B để đột phá ${PT.REALMS[s.realm + 1].name}`]]; if (s.flags.tamed && !s.flags.vein) l.push(['Theo linh thú tới Mạch Đá Cạn']); return ['Bình cảnh đã tới', l]; }
    if (s.realm === 0) return ['Tu luyện nhập môn', [[`Đạt 100 Tu Vi (${tv}/100)`], ['Nhặt Linh Thạch quanh sân'], [`Tập đòn lên hình nhân gỗ (${s.dummyTuVi}/${PT.TUNE.dummyMax})`, s.dummyTuVi >= PT.TUNE.dummyMax], ['Giữ E để tọa thiền tụ khí']]];
    if (s.realm === 1) return ['Xuống núi trừ tà', [['Qua sơn môn phía đông', s.flags.field], ['Kiểm tra bia tuần sơn vỡ', s.flags.stele], ['Diệt Tà Linh trong trận pháp Q', s.flags.arrayKill], [`Đạt 250 Tu Vi (${tv}/250)`]]];
    if (s.realm === 4) return s.trib ? ['Thiên Kiếp', [['Né vùng sét giáng'], [s.sect.kiepTip], [`Vượt đợt ${s.trib.wave + 1}/3`]]] : s.flags.survived ? ['Bảng Phong Thần', [['Tới giữa đài và đưa ra lựa chọn']]] : s.flags.ending ? ['Đường tu còn dài', [[END[s.flags.ending].title, true], ['Độ kiếp lại để chọn con đường khác']]] : ['Độ Kiếp Phong Thần', [['Tới vòng độ kiếp dưới Đài Phong Thần'], ['Nhấn F để nghênh đón Thiên Kiếp']]];
    if (s.realm === 3) { const n = 3 - s.seamsLeft(), l = [[`Bịt điểm linh mạch khô cạn (${n}/3)`, n === 3]]; if (s.guard()) l.push(['Hạ Ảnh Vệ Phong Thần']); if (n === 3) l.push(['Mở mật thất ở chính điện', s.flags.truth]); if (s.flags.truth) l.push([`Trừ Tà Linh, tọa thiền tới viên mãn (${tv}/1000)`]); if (!s.flags.vein) l.unshift(['Theo linh thú tới Mạch Đá Cạn']); return ['Bí mật tông môn', l]; }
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
    bar('.hp', p.hp / sim.maxHp(), `Máu ${Math.ceil(p.hp)} / ${sim.maxHp()}${p.shield >= 1 ? ` (+${Math.round(p.shield)} hộ thể)` : ''}`); bar('.mp', p.mana / 100, `Linh lực ${Math.floor(p.mana)} / 100`); bar('.tv', sim.progress(), `Tu Vi ${Math.floor(sim.tuVi)} / ${r.max}`);
    $('.khi i').style.transform = `scaleX(${sim.khi / PT.TUNE.khiMax})`;
    $('#break').hidden = !sim.canBreak() || !!lines;
    $('#s-q').classList.toggle('locked', sim.realm < 1 || p.mana < q.mana); $('#s-q i').style.transform = `scaleY(${p.qCd / q.cd})`; $('#s-e').classList.toggle('active', p.meditating);
    const b = sim.beast(), weak = b && b.hp < b.maxHp * PT.TUNE.tameHp;
    const gd = sim.guard(), tk = sim.trib; $('#boss').hidden = !(b && b.awake) && !(gd && Math.hypot(gd.x - p.x, gd.y - p.y) < 900) && !tk; $('#boss u').hidden = !b || !!tk || !!gd;
    if (tk) { // thanh trên cùng đếm lùi tới Thiên Phạt
      const T = PT.TRIB, big = tk.phase === 'big', k = tk.phase === 'rest' ? 1 : (big ? tk.t : tk.t + T.warn) / (T.storm + T.warn); $('#boss b').textContent = `${T.names[tk.wave]} – đợt ${tk.wave + 1}/3`; $('#boss i').style.transform = `scaleX(${Math.max(0, k)})`; $('#boss').classList.toggle('weak', !big);
      $('#boss span').textContent = big ? sim.sect.kiepTip : tk.phase === 'rest' ? 'Điều tức, chuẩn bị đón sét' : 'Còn lại trước Thiên Phạt';
    } else if (gd) { $('#boss b').textContent = gd.name; $('#boss i').style.transform = `scaleX(${Math.max(0, gd.hp / gd.maxHp)})`; $('#boss').classList.remove('weak'); $('#boss span').textContent = ''; }
    else if (b && b.awake) { $('#boss b').textContent = b.name; $('#boss i').style.transform = `scaleX(${Math.max(0, b.hp / b.maxHp)})`; $('#boss').classList.toggle('weak', weak); $('#boss span').textContent = weak ? 'Đã kiệt sức. Lại gần và nhấn F, đừng đánh tiếp' : ''; }
    $('#s-r').classList.toggle('locked', !sim.pet); $('#s-r').classList.toggle('active', sim.riding()); $('#s-r b').textContent = sim.pet ? sim.sect.beast : 'Thú cưỡi';
    const pc = sim.sect.pet.cast; $('#s-c').classList.toggle('locked', !sim.pet || p.mana < pc.mana); $('#s-c i').style.transform = `scaleY(${sim.pet ? sim.pet.castCd / pc.cd : 0})`;
    const n = !lines && sim.nearby(); $('#hint').hidden = !n;
    if (n) { const t = { stele: 'Kiểm tra bia tuần sơn', master: 'Hỏi trưởng môn', tame: 'Thi triển Thu Phục Ấn', retry: 'Triệu hồi lại thí luyện', vein: 'Xem xét Mạch Đá Cạn', seam: 'Chạm vào ấn ký', vault: 'Mở mật thất', kiep: 'Nghênh đón Thiên Kiếp', choice: 'Đối diện Bảng Phong Thần' }[n]; if ($('#hint').dataset.t !== t) { $('#hint').dataset.t = t; $('#hint').innerHTML = `<kbd>F</kbd>${t}`; } }
    const [h, ls] = quests(), k = JSON.stringify([h, ls]);
    if (k !== qKey) { qKey = k; $('#quest h2').textContent = h; $('#quest ul').replaceChildren(...ls.map(([t, d]) => { const li = document.createElement('li'); li.textContent = t; if (d) li.className = 'done'; return li; })); }
    view.minimap($('#map'), sim);
  }

  // ---------- Điều khiển ----------
  addEventListener('keydown', (e) => {
    if (!sim || choosing) return;
    if (e.code === 'Escape' && !e.repeat) { if (!lines) setPause(!paused); return; }
    if (paused) return;
    if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
    if (lines) { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) nextLine(); keys[e.code] = true; return; }
    if (!e.repeat) {
      if (e.code === 'KeyQ') edge.q = true;
      if (e.code === 'KeyF') edge.f = true;
      if (e.code === 'KeyB') doBreak();
      if (e.code === 'KeyR') edge.r = true;
      if (e.code === 'KeyC') edge.c = true;
      if (e.code === 'KeyM') { muted = !muted; if (ac) out.gain.value = muted ? 0 : 0.22; toast(muted ? 'Đã tắt âm thanh' : 'Đã bật âm thanh'); }
    }
    keys[e.code] = true;
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('mousemove', (e) => { if (orbit) view.orbit(e.clientX - mouse.x, e.clientY - mouse.y); mouse.x = e.clientX; mouse.y = e.clientY; });
  $('#view').addEventListener('mousedown', (e) => { if (e.button === 0) mouse.down = true; if (e.button === 2 && sim) orbit = true; });
  $('#view').addEventListener('wheel', (e) => { e.preventDefault(); if (sim) view.zoomBy(clampWheel(e)); }, { passive: false });
  const clampWheel = (e) => Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1)));
  addEventListener('mouseup', (e) => { if (e.button === 2) orbit = false; else mouse.down = false; });
  addEventListener('contextmenu', (e) => { if (sim) e.preventDefault(); });
  addEventListener('blur', () => { keys = {}; mouse.down = orbit = false; });
  addEventListener('resize', view.resize);
  document.addEventListener('visibilitychange', () => { if (document.hidden && sim && !lines && !choosing) setPause(true); });
  addEventListener('pagehide', store);

  const on = (...c) => c.some((k) => keys[k]);
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; clock += dt;
    if (!sim) {
      view.portraits([...document.querySelectorAll('.stele:not(:disabled)')].map((b) => ({ canvas: b.firstChild, sect: b.dataset.id, gender, active: b.dataset.id === picked })), clock, dt);
      view.title(clock);
      return;
    }
    if (!paused && !lines && !choosing) {
      freeze -= dt;
      if (freeze <= 0) acc += dt;
      while (acc >= STEP && !lines && !choosing) {
        acc -= STEP;
        const a = view.toWorld(mouse.x, mouse.y);
        sim.step(STEP, { ...view.turn(on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp')), aimX: a.x, aimY: a.y, attack: mouse.down, meditate: on('KeyE'), q: edge.q, f: edge.f, r: edge.r, c: edge.c });
        edge = {};
        for (const e of sim.events.splice(0)) handle(e);
      }
      if ((saveT += dt) > 5) { saveT = 0; store(); }
    } else acc = 0;
    view.draw(sim, paused ? 0 : dt); if (!paused) watchFps(dt);
    if ((hudT += dt) > 0.05) { hudT = 0; hud(); }
  }
  { let q = null; try { q = localStorage.getItem(KEY('gfx')); } catch { /* trình duyệt chặn lưu trữ */ } if (q === 'cao' || q === 'thap') { gfxAuto = false; setGfx(q); } }
  buildTitle(); for (const [id, s] of Object.entries(PT.SECTS)) if (!s.locked) fetchModels(id);
  requestAnimationFrame(frame);
  PT.debug = { get sim() { return sim; }, view };
})();
