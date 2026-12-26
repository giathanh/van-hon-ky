// Game HUD over the canvas. Markup is in index.html, looks are in hud.css.
// Every value goes through textContent, because names and talk come from other players and the server.
import { COOLDOWN_MS, SKILLS, SKILL_STATS, TOP_LAYER, realmProgress } from '../server/rules';
import { REALMS, realmOfLevel } from '../server/stats';
import { baseMap } from '../server/farm-rules';
import { LEGEND, MAP_H, MAP_W, mark, type Mark } from './map-sketch';
import { paintIcon } from './skill-icons';
import { byDevice, onDevice } from './keys';
import { Cooldown } from './motion';
import { MOOD_WORDS, portraitUrl } from './portraits';
import type { Mood } from './story-lines';
import { PARTS, loadFolded, questMoved, saveFolded, type Part, type Quest } from './hud-fold';
import { loadChatOpen, saveChatOpen } from './chat-state';

const icons = import.meta.glob<string>('./icon/*.webp', { eager: true, query: '?url', import: 'default' }); // made by design/dong-atlas.py
export const hudIcon = (name: string) => icons[`./icon/${name}.webp`] ?? `assets/hud/${name}.webp`;
const sheet = ['Kiếm', 'Đao', 'Thương', 'Trượng', 'Cung', 'Quạt', 'Bút']; // column order of the weapon2..4 icon sheets
/** Icons of the three attacks, plainest first. */
export const weaponIcons = (weapon: string) => {
  const i = sheet.indexOf(weapon);
  return i < 0 ? ['armor3-5', 'armor4-5', 'icon-quyen'] : [`weapon4-${i}`, `weapon3-${i}`, `weapon2-${i}`];
};

const $ = (id: string) => document.getElementById(id)!;
const put = (node: Element, text: string) => { if (node.textContent !== text) node.textContent = text; };
const make = (tag: string, text = '', cls = '') => { const n = document.createElement(tag); n.textContent = text; n.className = cls; return n; };

/** One line of a conversation. */
export interface Talk { name: string; role: string; realm: string; line: string; reward: string; step: string; face?: string; mood: Mood; more: boolean }
/** `run` receives the action name of a pressed HUD button; keys go through the same names. */
export function mountHud(run: (action: string) => void) {
  const hud = $('hud'), sheetBox = $('to'), talk = $('thoai'), prompt = $('goi');
  const choiceBox = $('chon'), bossBar = $('boss'), bigMap = $('ban-lon'), tip = $('giai');
  let onPick: (index: number) => void = () => {}, choiceKey = '';
  let weapon = '', beads = -1, ground: HTMLCanvasElement | undefined, paperKey = '', now: any;

  const folded = loadFolded(), foldButton = (part: Part) => hud.querySelector<HTMLElement>(`[data-thu="${part}"]`)!;
  const chieuFold = foldButton('chieu'); // drawSkills() puts it back after every redraw
  let quest: Quest | undefined;
  const news = (on: boolean) => { const b = foldButton('viec'); b.classList.toggle('moi', on); b.setAttribute('aria-label', on ? 'Bảng nhiệm vụ, có cập nhật mới' : 'Bảng nhiệm vụ'); };
  const showFold = (part: Part) => {
    const b = foldButton(part);
    $(part).classList.toggle('gon', folded[part]); b.setAttribute('aria-expanded', String(!folded[part])); b.title = folded[part] ? 'Mở lại' : 'Thu nhỏ';
    if (part === 'viec' && !folded.viec) news(false);
  };

  // The fold button of the character lies inside its data-do area, so the nearest of the two wins.
  const press = (e: Event) => (e.target as Element).closest<HTMLElement>('[data-do],[data-thu]');
  const use = (b: HTMLElement) => {
    const part = b.dataset.thu as Part | undefined;
    if (!part) { run(b.dataset.do!); return; }
    folded[part] = !folded[part]; saveFolded(folded); showFold(part);
  };
  // A second finger (the first holds the stick) never produces a click, so fight buttons act on pointerdown.
  const instant = (b: HTMLElement) => !!b.closest('#chieu,#goi');
  hud.addEventListener('pointerdown', e => { const b = press(e); if (b && instant(b) && e.button === 0) use(b); });
  hud.addEventListener('click', e => { const b = press(e); if (b && (!instant(b) || e.detail === 0)) use(b); });

  // The chat button keeps its place in both states. A hidden chat still receives lines, so the button says when one arrived.
  const chat = $('chat'), chatBtn = $('chattoggle'), chatDot = $('chatdot'), chatLog = $('chatlog'), emoBox = $('emo');
  let chatOpen = true, unread = false;
  // Reading window.localStorage itself throws where storage is blocked, before chat-state's own guard runs.
  const store = () => { try { return localStorage; } catch { return undefined; } };
  const paintChat = () => {
    chat.hidden = !chatOpen; chatDot.hidden = !unread;
    chatBtn.setAttribute('aria-expanded', String(chatOpen));
    chatBtn.setAttribute('aria-label', unread ? 'Khung chat, có tin mới' : 'Khung chat');
  };
  const setChat = (open: boolean, save = true) => {
    chatOpen = open;
    if (open) { unread = false; } else {
      // Closing the picker and dropping the focus lets W A S D and the skill keys work at once. The typed text stays in the box.
      if (emoBox.matches(':popover-open')) emoBox.hidePopover();
      if (chat.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    }
    paintChat();
    if (open) chatLog.scrollTop = chatLog.scrollHeight;
    if (save) saveChatOpen(store(), open);
  };
  chatBtn.addEventListener('click', () => setChat(!chatOpen));
  new MutationObserver(list => {
    // Lines logged on the login screen (weather) belong to no session, so they never raise the dot.
    if (!hud.hidden && !chatOpen && !unread && list.some(r => r.addedNodes.length)) { unread = true; paintChat(); }
  }).observe(chatLog, { childList: true });
  setChat(loadChatOpen(store()), false);

  const tablet = (action: string, key: string, name: string, big = false) => {
    const b = make('button', '', big ? 'bai lon' : 'bai') as HTMLButtonElement, icon = make('span', '', 'hinh');
    b.type = 'button'; b.dataset.do = action; b.dataset.ten = name; b.setAttribute('aria-label', byDevice(`${name}, phím ${key}`, name));
    paintIcon(icon, action, weapon); b.append(icon, make('kbd', key));
    return b;
  };
  // Tooltips in index.html end with their key, as in "Nhân vật (C)".
  const tips = [...hud.querySelectorAll<HTMLElement>('[title]')].map(node => [node, node.title] as const);
  onDevice(() => { for (const [node, title] of tips) node.title = byDevice(title, title.replace(/ \([A-Z]\)$/, '')); });
  PARTS.forEach(showFold); // after the tooltips above were collected: these two words carry no key
  const pill = tablet('pill', 'H', 'Hồi Xuân Đan');
  pill.append(make('em', '0')); pill.classList.add('het');
  // Cooldown covers that are running. A redraw or a reset drops them: no timer or animation outlives its button.
  const calmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Map<Cooldown, { cover: HTMLElement; spin?: Animation }>();
  const stopCooldowns = () => { for (const cd of [...running.keys()]) cd.cancel(); };
  /** Reduced motion keeps a steady dark cover with the seconds left; otherwise the cover sweeps round. */
  const paintCover = (cd: Cooldown) => {
    const run = running.get(cd); if (!run) return;
    if (calmQuery.matches) { run.spin?.cancel(); run.spin = undefined; run.cover.style.setProperty('--p', '0%'); }
    else if (!run.spin) {
      run.spin = run.cover.animate([{ '--p': `${cd.left / cd.totalMs * 100}%` }, { '--p': '0%' }] as unknown as Keyframe[], cd.left);
      run.cover.style.removeProperty('--p');
    }
  };
  calmQuery.addEventListener('change', () => { for (const cd of running.keys()) paintCover(cd); });
  const drawSkills = () => {
    stopCooldowns();
    const names = SKILLS[weapon] ?? {};
    $('chieu').replaceChildren(
      tablet('normal', 'Space', names.normal), tablet('q', '1', names.q), tablet('w', '2', names.w),
      tablet('e', '3', names.e), tablet('r', '4', names.r, true),
      make('span', '', 'cach'), tablet('artifact', 'G', 'Pháp bảo'), pill, chieuFold);
  };
  onDevice(() => { if (weapon) drawSkills(); });
  /** What a button of the skill bar does, in numbers of this character. */
  const facts = (action: string): [string, string][] => {
    const s = SKILL_STATS[action], wait = COOLDOWN_MS[action];
    if (action === 'pill') return [['Tác dụng', 'hồi khí huyết'], ['Luyện ở', 'Động phủ']];
    const rows: [string, string][] = s ? [s.heal ? ['Hồi khí huyết', String(s.heal)] : ['Sát thương', `${s.damage + (now?.power ?? 0) + (now?.bonus ?? 0)} (gốc ${s.damage})`], ['Linh lực', s.mp ? String(s.mp) : 'không tốn']]
      : [['Tác dụng', `dùng ${now?.artifact ?? 'pháp bảo'}`]];
    if (wait) rows.push(['Hồi chiêu', `${(wait / 1000).toLocaleString('vi')} giây`]);
    if (s?.range) rows.push(['Tầm', String(s.range)]);
    rows.push(['Cảnh giới yêu cầu', REALMS[0]]); // every skill is open from the first realm
    return rows;
  };
  const explain = (b: HTMLElement | null) => {
    tip.hidden = !b; if (!b) return;
    const list = make('dl'); for (const [k, v] of facts(b.dataset.do!)) list.append(make('dt', k), make('dd', v));
    tip.replaceChildren(make('h3', b.dataset.ten!), list);
    const r = b.getBoundingClientRect(), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.bottom = innerHeight - r.top + 14 + 'px';
  };
  const skillAt = (e: Event) => (e.target as Element).closest<HTMLElement>('.bai');
  let holding = 0;
  $('chieu').addEventListener('pointerover', e => { if (e.pointerType === 'mouse') explain(skillAt(e)); });
  $('chieu').addEventListener('pointerleave', () => { clearTimeout(holding); explain(null); });
  $('chieu').addEventListener('focusin', e => { if ((e.target as Element).matches(':focus-visible')) explain(skillAt(e)); });
  $('chieu').addEventListener('focusout', () => explain(null));
  $('chieu').addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { const b = skillAt(e); clearTimeout(holding); holding = window.setTimeout(() => explain(b), 450); } }); // a held finger reads, a tap fights
  for (const end of ['pointerup', 'pointercancel']) $('chieu').addEventListener(end, e => { if ((e as PointerEvent).pointerType !== 'mouse') { clearTimeout(holding); explain(null); } });
  $('chu-giai').replaceChildren(...LEGEND.map(([kind, text]) => {
    const row = make('li'), c = document.createElement('canvas'); c.width = c.height = 44; mark(c.getContext('2d')!, kind, 22, 22, 11); row.append(c, text); return row;
  }));
  const drawBeads = () => {
    let svg = '<circle cx="72" cy="72" r="62" fill="none" stroke="#4a2c1c" stroke-width="18"/>'; // numbers only, no outside text
    for (let i = 0; i < TOP_LAYER; i++) {
      const angle = i / TOP_LAYER * 2 * Math.PI - Math.PI / 2, x = 72 + 62 * Math.cos(angle), y = 72 + 62 * Math.sin(angle);
      const now = i === Math.floor(beads), r = now ? 8 : 5.8;
      svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i < Math.floor(beads) ? '#d9a93f' : '#8f7350'}"/>`;
      if (now) svg += `<clipPath id="day"><rect x="${x - r}" y="${y + r - 2 * r * (beads - i)}" width="${2 * r}" height="${2 * r}"/></clipPath>`
        + `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9a93f" clip-path="url(#day)"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8f0e8" stroke-width="2"/>`;
    }
    $('hat').innerHTML = svg;
  };
  const drawSheet = (me: any) => {
    put($('toname'), 'Nhân vật');
    const list = make('dl');
    // `trung`: also told by the frame around the portrait, so phones leave it out here (hud.css)
    const twice = ['Đạo hiệu', 'Cảnh giới', 'Tu vi', 'Khí huyết', 'Linh lực'];
    for (const [label, value] of [['Đạo hiệu', me.name], ['Cảnh giới', realmText(me)], ['Tu vi', me.cultivation], ['Binh khí', me.weapon], ['Pháp bảo', me.artifact],
      ['Khí huyết', `${me.hp}/${me.maxHp}`], ['Linh lực', `${me.mp}/${me.maxMp}`], ['Tốc độ', Math.round(me.speed)], ['Linh Thạch', me.spiritStones],
      ['Chiến công', me.honor], ['PvP', me.pvp ? 'Đang bật' : 'Tắt']]) {
      const row = make('div');
      row.classList.toggle('trung', twice.includes(label));
      row.append(make('dt', label), make('dd', String(value)));
      list.append(row);
    }
    $('tobody').replaceChildren(list);
  };
  const realmText = (me: any) => me.realm === REALMS[0] ? `${me.realm}, tầng ${me.layer}` : me.realm;

  return {
    show() { hud.hidden = false; },
    /** Back to the state before the first player, for the login screen. */
    reset() {
      hud.hidden = talk.hidden = sheetBox.hidden = prompt.hidden = $('treo').hidden = bossBar.hidden = bigMap.hidden = tip.hidden = true;
      this.choices([]);
      quest = undefined; news(false);
      stopCooldowns();
      weapon = ''; beads = -1; // the next update() redraws both, which also drops running cooldowns
      $('chatlog').replaceChildren(); ($('chatinput') as HTMLInputElement).value = '';
      unread = false; paintChat();
    },
    update(me: any) {
      now = me;
      const p = realmProgress(me.realm, me.layer, me.cultivation);
      put($('hudname'), me.name); put($('hudrealm'), realmText(me)); put($('hudgoal'), p.goal);
      $('minh').classList.toggle('pvp', me.pvp);
      const portrait = hudIcon(me.gender === 'nữ' ? 'portrait4-1' : 'portrait4-0'), img = $('chandung') as HTMLImageElement;
      if (img.getAttribute('src') !== portrait) img.src = portrait;
      for (const [id, value, max] of [['hp', me.hp, me.maxHp], ['mp', me.mp, me.maxMp]] as [string, number, number][]) {
        put($(id + 'text'), `${value}/${max}`);
        $(id + 'fill').style.transform = `scaleX(${max ? Math.max(0, Math.min(1, value / max)) : 0})`;
      }
      if (p.beads !== beads) { beads = p.beads; drawBeads(); }
      if (me.weapon !== weapon) { weapon = me.weapon; drawSkills(); }
      if (!sheetBox.hidden) drawSheet(me);
      $('chieu').style.setProperty('--tu', String(p.beads / TOP_LAYER));
      for (const b of $('chieu').querySelectorAll<HTMLElement>('.bai')) b.classList.toggle('can', me.mp < (SKILL_STATS[b.dataset.do!]?.mp ?? 0));
    },
    /** Starts when the server confirms the skill, so a miss shows no cooldown. */
    cooldown(skill: string) {
      const ms = COOLDOWN_MS[skill], tab = $('chieu').querySelector(`[data-do="${skill}"]`);
      if (!ms || !tab) return;
      for (const [cd, run] of running) if (run.cover.parentElement === tab) cd.cancel();
      tab.querySelector('.hoi')?.remove();
      const cover = make('span', '', 'hoi') as HTMLElement;
      tab.append(cover);
      const cd: Cooldown = new Cooldown(ms, {
        now: () => performance.now(), alive: () => cover.isConnected,
        paint: label => { put(cover, label); paintCover(cd); },
        finish: () => { running.get(cd)?.spin?.cancel(); running.delete(cd); cover.remove(); },
      });
      running.set(cd, { cover }); cd.start();
    },
    pills(n: number) { put(pill.querySelector('em')!, String(n)); pill.classList.toggle('het', !n); },
    /** What the auto-farm is doing and has earned; nothing hides the strip. */
    auto(a?: { time: string; note: string; kills: number; cultivation: number; stones: number; perHour: number }) {
      $('treo').hidden = !a; if (!a) return;
      const n = (x: number) => x.toLocaleString('vi'), [time, note, gained, rate] = $('treo').children;
      put(time, `Treo máy ${a.time}`); put(note, a.note);
      put(gained, `Hạ ${n(a.kills)} quái · +${n(a.cultivation)} tu vi`); put(rate, `+${n(a.stones)} Linh Thạch · ${n(a.perHour)} tu vi/giờ`);
    },
    /** `known` is false for the stand-in text shown before the story has loaded. */
    quest(title: string, objective: string, progress = '', known = true) {
      const next = known ? { title, progress } : undefined;
      if (next && folded.viec && questMoved(quest, next)) news(true);
      quest = next;
      const [name, text, step] = $('viec').children;
      put(name, title); put(text, objective); put(step, progress);
    },
    place(name: string) { put($('hudmap'), name); put($('banten'), name); },
    time(text: string, weather: string) { put($('hudtime'), text); put($('hudtroi'), weather); },
    /** `info` drops the F key: there is nothing to press. */
    prompt(text: string, info = false) { prompt.hidden = !text; prompt.classList.toggle('tin', info); if (text) put(prompt.lastElementChild!, text); },
    /** Buttons above the prompt for places that offer more than one action. */
    choices(list: { label: string }[], pick: (index: number) => void = () => {}) {
      onPick = pick;
      const key = list.map(x => x.label).join('|');
      if (key === choiceKey) return;
      choiceKey = key; choiceBox.hidden = !list.length;
      choiceBox.replaceChildren(...list.map((x, i) => {
        const b = make('button', x.label, 'lam') as HTMLButtonElement; b.type = 'button';
        b.onclick = () => onPick(i);
        return b;
      }));
    },
    talk(t: Talk) {
      put($('thoainame'), t.name); put($('thoairole'), t.role); put($('thoailine'), t.line);
      put($('thoaicanh'), t.realm); $('thoaicanh').hidden = !t.realm;
      put($('thoaithuong'), t.reward); $('thoaithuong').hidden = !t.reward; put($('thoaibuoc'), t.step); $('thoaibuoc').hidden = !t.step;
      const face = t.face ? portraitUrl(t.face, t.mood) : undefined, img = $('thoaianh') as HTMLImageElement;
      $('thoaimat').hidden = !face;
      if (face && img.getAttribute('src') !== face) img.src = face;
      img.alt = face ? `${t.name}, vẻ ${MOOD_WORDS[t.mood]}` : '';
      put($('thoaitiep'), byDevice(t.more ? 'Tiếp (F)' : 'Kết thúc (F)', t.more ? 'Tiếp' : 'Kết thúc'));
      talk.hidden = false;
    },
    get talking() { return !talk.hidden; },
    endTalk() { talk.hidden = true; },
    toggleSheet(me: any) {
      sheetBox.hidden = !sheetBox.hidden;
      if (!sheetBox.hidden) { $('system').hidden = true; drawSheet(me); } // both stand on the menu bar
    },
    closeSheet() { sheetBox.hidden = true; },
    /** The nearest boss that is awake on this map, or nothing. */
    boss(m?: { name: string; level: number; hp: number; maxHp: number }) {
      bossBar.hidden = !m; if (!m) return;
      put($('bossten'), m.name); put($('bosscanh'), `${realmOfLevel(m.level)}, cấp ${m.level}`); put($('bosshp'), `${Math.max(0, Math.ceil(m.hp)).toLocaleString('vi')} / ${m.maxHp.toLocaleString('vi')}`);
      $('bossmau').style.transform = `scaleX(${Math.max(0, Math.min(1, m.hp / m.maxHp))})`;
    },
    toggleMap(open = bigMap.hidden) { bigMap.hidden = !open; tip.hidden = true; },
    /** `key` names the look of the map: a new one draws the paper again. The round map follows the player, the large one shows all. */
    minimap(me: any, state: any, key: string, paper: (w: number, h: number) => HTMLCanvasElement) {
      if (key !== paperKey) { paperKey = key; ground = paper(1200, 825); }
      const here = (o: any) => o.map === me.map || o.map === baseMap(me.map); // portals and people of the farm carry its bare name
      const all: [Mark, any][] = [];
      const add = (list: any, kind: (o: any) => Mark | undefined) => list.forEach((o: any) => { const k = here(o) && kind(o); if (k) all.push([k, o]); });
      add(state.portals, () => 'gate'); add(state.monsters, o => o.alive ? o.boss ? 'boss' : 'monster' : undefined); add(state.players, o => o === me ? undefined : 'player'); add(state.npcs, () => 'npc');
      all.push(['me', me]);
      const draw = (canvas: HTMLCanvasElement, wide: boolean) => {
        const w = Math.round(canvas.clientWidth * devicePixelRatio), h = Math.round(canvas.clientHeight * devicePixelRatio); if (!w || !h) return;
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const g = canvas.getContext('2d')!, k = wide ? w / MAP_W : w / 860, ox = wide ? 0 : w / 2 - me.x * k, oy = wide ? 0 : h / 2 - me.y * k, size = (wide ? 6 : 4) * devicePixelRatio;
        g.fillStyle = '#2b2018'; g.fillRect(0, 0, w, h); g.drawImage(ground!, ox, oy, MAP_W * k, MAP_H * k);
        for (const [kind, o] of all) mark(g, kind, ox + o.x * k, oy + o.y * k, kind === 'me' ? size * 1.15 : size);
        if (!wide) return;
        g.font = `700 ${15 * devicePixelRatio}px "Alegreya Sans"`; g.textAlign = 'center'; g.lineWidth = 4 * devicePixelRatio; g.lineJoin = 'round';
        for (const [kind, o] of all) {
          const text = kind === 'gate' ? o.label : kind === 'npc' || kind === 'boss' ? o.name : ''; if (!text) continue;
          const half = g.measureText(text).width / 2 + 6, x = Math.max(half, Math.min(w - half, o.x * k)), y = o.y * k + (kind === 'gate' || o.y > MAP_H - 80 ? -14 : 24) * devicePixelRatio;
          g.strokeStyle = '#f3e6c4'; g.strokeText(text, x, y); g.fillStyle = kind === 'boss' ? '#8e1f16' : '#2a1a10'; g.fillText(text, x, y);
        }
      };
      draw($('nho') as HTMLCanvasElement, false);
      if (!bigMap.hidden) draw($('lon') as HTMLCanvasElement, true);
    },
  };
}
