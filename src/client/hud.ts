// Game HUD over the canvas. Markup is in index.html, looks are in hud.css.
// Every value goes through textContent, because names and talk come from other players and the server.
import { COOLDOWN_MS, SKILLS, TOP_LAYER, realmProgress } from '../server/rules';
import { REALMS } from '../server/stats';
import { baseMap } from '../server/farm-rules';
import village from './village.json';
import { byDevice, onDevice } from './keys';
import { MOOD_WORDS, portraitUrl } from './portraits';
import type { Mood } from './story-lines';

export const hudIcon = (name: string) => `assets/hud/${name}.webp`;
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
  const choiceBox = $('chon');
  let onPick: (index: number) => void = () => {}, choiceKey = '';
  let weapon = '', beads = -1, ground: HTMLCanvasElement | undefined, groundKey = '';

  const press = (e: Event) => (e.target as Element).closest<HTMLElement>('[data-do]');
  // A second finger (the first holds the stick) never produces a click, so fight buttons act on pointerdown.
  const instant = (b: HTMLElement) => !!b.closest('#chieu,#goi');
  hud.addEventListener('pointerdown', e => { const b = press(e); if (b && instant(b) && e.button === 0) run(b.dataset.do!); });
  hud.addEventListener('click', e => { const b = press(e); if (b && (!instant(b) || e.detail === 0)) run(b.dataset.do!); });

  const tablet = (action: string, key: string, name: string, icon: string, big = false) => {
    const b = make('button', '', big ? 'bai lon' : 'bai') as HTMLButtonElement, img = new Image();
    b.type = 'button'; b.dataset.do = action; b.title = name; b.setAttribute('aria-label', byDevice(`${name}, phím ${key}`, name));
    img.src = hudIcon(icon); img.alt = ''; b.append(img, make('kbd', key));
    return b;
  };
  // Tooltips in index.html end with their key, as in "Nhân vật (C)".
  const tips = [...hud.querySelectorAll<HTMLElement>('[title]')].map(node => [node, node.title] as const);
  onDevice(() => { for (const [node, title] of tips) node.title = byDevice(title, title.replace(/ \([A-Z]\)$/, '')); });
  const pill = tablet('pill', 'H', 'Hồi Xuân Đan', 'item4-0');
  pill.append(make('em', '0')); pill.classList.add('het');
  const drawSkills = () => {
    const names = SKILLS[weapon] ?? {}, [a, b, c] = weaponIcons(weapon);
    $('chieu').replaceChildren(
      tablet('normal', 'Space', names.normal, a), tablet('q', '1', names.q, b), tablet('w', '2', names.w, c),
      tablet('e', '3', names.e, 'ui4-3'), tablet('r', '4', names.r, 'ui2-2', true),
      make('span', '', 'cach'), tablet('artifact', 'G', 'Pháp bảo', 'icon-ding'), pill);
  };
  onDevice(() => { if (weapon) drawSkills(); });
  const drawBeads = () => {
    let svg = '<circle cx="72" cy="72" r="62" fill="none" stroke="#1d4a44" stroke-width="18"/>'; // numbers only, no outside text
    for (let i = 0; i < TOP_LAYER; i++) {
      const angle = i / TOP_LAYER * 2 * Math.PI - Math.PI / 2, x = 72 + 62 * Math.cos(angle), y = 72 + 62 * Math.sin(angle);
      const now = i === Math.floor(beads), r = now ? 8 : 5.8;
      svg += `<circle cx="${x}" cy="${y}" r="${r}" fill="${i < Math.floor(beads) ? '#d9a93f' : '#6f9488'}"/>`;
      if (now) svg += `<clipPath id="day"><rect x="${x - r}" y="${y + r - 2 * r * (beads - i)}" width="${2 * r}" height="${2 * r}"/></clipPath>`
        + `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9a93f" clip-path="url(#day)"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e8f0e8" stroke-width="2"/>`;
    }
    $('hat').innerHTML = svg;
  };
  const drawSheet = (me: any) => {
    put($('toname'), 'Nhân vật');
    const list = make('dl');
    for (const [label, value] of [['Đạo hiệu', me.name], ['Cảnh giới', realmText(me)], ['Tu vi', me.cultivation], ['Binh khí', me.weapon], ['Pháp bảo', me.artifact],
      ['Khí huyết', `${me.hp}/${me.maxHp}`], ['Linh lực', `${me.mp}/${me.maxMp}`], ['Tốc độ', Math.round(me.speed)], ['Linh Thạch', me.spiritStones],
      ['Chiến công', me.honor], ['PvP', me.pvp ? 'Đang bật' : 'Tắt']]) list.append(make('dt', label), make('dd', String(value)));
    $('tobody').replaceChildren(list);
  };
  const realmText = (me: any) => me.realm === REALMS[0] ? `${me.realm}, tầng ${me.layer}` : me.realm;

  return {
    show() { hud.hidden = false; },
    /** Back to the state before the first player, for the login screen. */
    reset() {
      hud.hidden = talk.hidden = sheetBox.hidden = prompt.hidden = true;
      this.choices([]);
      weapon = ''; beads = -1; // the next update() redraws both, which also drops running cooldowns
      $('chatlog').replaceChildren(); ($('chatinput') as HTMLInputElement).value = '';
    },
    update(me: any) {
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
    },
    /** Starts when the server confirms the skill, so a miss shows no cooldown. */
    cooldown(skill: string) {
      const ms = COOLDOWN_MS[skill], tab = $('chieu').querySelector(`[data-do="${skill}"]`);
      if (!ms || !tab) return;
      tab.querySelector('.hoi')?.remove();
      const cover = make('span', '', 'hoi'), end = performance.now() + ms;
      tab.append(cover);
      const count = () => put(cover, ms > 1000 ? String(Math.ceil((end - performance.now()) / 1000)) : '');
      count();
      const timer = setInterval(count, 200);
      const spin = cover.animate([{ '--p': '100%' }, { '--p': '0%' }] as unknown as Keyframe[], ms);
      spin.onfinish = spin.oncancel = () => { clearInterval(timer); cover.remove(); };
    },
    pills(n: number) { put(pill.querySelector('em')!, String(n)); pill.classList.toggle('het', !n); },
    quest(title: string, objective: string, progress = '') {
      const [name, text, step] = $('viec').children;
      put(name, title); put(text, objective); put(step, progress);
    },
    place(name: string) { put($('hudmap'), name); },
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
      if (!sheetBox.hidden) drawSheet(me);
    },
    closeSheet() { sheetBox.hidden = true; },
    /** `image` is the painted ground of a map that has one; the others get a flat colour. */
    minimap(me: any, state: any, image: CanvasImageSource | undefined, colour: string) {
      const canvas = $('nho') as HTMLCanvasElement, w = Math.round(canvas.clientWidth * devicePixelRatio), h = Math.round(canvas.clientHeight * devicePixelRatio);
      if (!w || !h) return;
      const g = canvas.getContext('2d')!, X = (x: number) => x / 1600 * w, Y = (y: number) => y / 1100 * h, key = `${me.map} ${w} ${h} ${!!image}`;
      if (key !== groundKey) {
        groundKey = key; canvas.width = w; canvas.height = h;
        ground = document.createElement('canvas'); ground.width = w; ground.height = h;
        const b = ground.getContext('2d')!;
        b.fillStyle = colour; b.fillRect(0, 0, w, h);
        if (image) {
          b.drawImage(image, 0, 0, w, h); b.fillStyle = '#3b2a20';
          if (me.map === 'village') for (const [name, x, y] of village.scenery as [string, number, number, number][])
            if (name.startsWith('building')) b.fillRect(X(x - 55), Y(y - 75), X(110), Y(75));
        }
      }
      g.drawImage(ground!, 0, 0);
      const dot = (o: any, fill: string, r: number) => {
        if (o.map !== me.map && o.map !== baseMap(me.map)) return; // portals and people of the farm carry its bare name
        g.fillStyle = fill; g.strokeStyle = '#10251f'; g.lineWidth = 1.5 * devicePixelRatio;
        g.beginPath(); g.arc(X(o.x), Y(o.y), r * devicePixelRatio, 0, 7); g.fill(); g.stroke();
      };
      state.portals.forEach((o: any) => dot(o, '#7be7ff', 4.5));
      state.npcs.forEach((o: any) => dot(o, '#ffd15c', 3.5));
      state.monsters.forEach((o: any) => { if (o.alive) dot(o, o.boss ? '#ff3a6b' : '#ff6a55', o.boss ? 5 : 3.5); });
      state.players.forEach((o: any) => { if (o !== me) dot(o, '#8affd9', 3.5); });
      dot(me, '#fff', 4.5);
    },
  };
}
