// The "Thời trang" tab: try things on, on one large figure and a small one per direction, then buy or wear them.
import { FASHION, FASHION_SLOTS, isRare, lookCode, parseLook, type FashionItem, type Slot, type Worn } from '../server/fashion-rules';
import { drawDoll } from './dressing';
import { FIGURE_SCALE } from './fx';
import { keepFocus } from './keep-focus';
import { artUrl } from './repo-art';
import type { Dir } from './wardrobe';

export type Wardrobe = { owned: string[]; worn: Worn; gender: string; weapon: string };
type Button = (label: string, path: string, id: string, subject: string, quiet: boolean) => HTMLButtonElement;
const SIDES: [Dir, string][] = [['down', 'Trước'], ['left', 'Trái'], ['right', 'Phải'], ['up', 'Sau']];
const SOURCE: Record<FashionItem['source'], string> = { new: 'Nét vẽ mới', tint: 'Biến thể màu', art: 'Hình có sẵn' };
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const n = document.createElement(tag); n.textContent = text; n.className = cls; return n; };
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

let slot: Slot = 'y', trying: Worn = {}, side: Dir = 'down'; // kept while the list reloads after an action
export function forgetTrying() { trying = {}; slot = 'y'; side = 'down'; }

function swatch(item: FashionItem) {
  const art = item.art ?? (item.slot === 'canh' ? 'trang-suc/canh-phai' : item.slot === 'dau' ? 'trang-suc/dau-chan' : '');
  if (!art) { const s = node('i', '', 'tudo-mau'); s.style.background = `linear-gradient(135deg,${item.ramp!.map(hex).join(',')})`; if (item.hem) s.style.borderColor = hex(item.hem); return s; }
  const box = node('i', '', 'tudo-mau anh'), img = node('img'); img.src = artUrl(art); img.alt = '';
  box.append(img); if (item.tint && item.tint !== 0xffffff) { box.style.setProperty('--nhuom', hex(item.tint)); box.classList.add('nhuom'); }
  return box;
}

export function renderWardrobe({ owned, worn, gender, weapon }: Wardrobe, button: Button): HTMLElement {
  const root = node('div', '', 'tudo'), stage = node('div', '', 'tudo-soi'), note = node('p', '', 'tudo-ghi'), tabs = node('div', '', 'the'), list = node('div', '', 'tudo-do');
  const ratio = Math.min(2, devicePixelRatio || 1), sharp = Math.ceil(1.25 * ratio); // every drawn pixel becomes sharp x sharp, the page then only shrinks the picture
  const large = node('canvas', '', 'tudo-lon'), turns = node('div', '', 'tudo-huong'); large.width = 308 * sharp; large.height = 306 * sharp; large.setAttribute('role', 'img');
  const views = SIDES.map(([dir, name]) => {
    const b = node('button'), c = node('canvas'); b.type = 'button'; c.width = 132 * ratio; c.height = 150 * ratio;
    b.append(c, node('span', name)); b.onclick = () => { side = dir; draw(); }; turns.append(b);
    return { dir, name, b, c };
  });
  stage.append(large, turns);
  let round = 0;
  const draw = () => {
    const restore = keepFocus(root), look: Worn = { ...worn, ...trying }, code = lookCode(look), id = ++round;
    const paint = (c: HTMLCanvasElement, dir: Dir, zoom: number) => { // painted aside first: a slow load of an older choice must not land on a newer one
      const next = node('canvas'); next.width = c.width; next.height = c.height;
      void drawDoll(next, gender, weapon, code, dir, zoom).then(() => { if (id === round) { const g = c.getContext('2d')!; g.clearRect(0, 0, c.width, c.height); g.drawImage(next, 0, 0); } }).catch(() => {});
    };
    for (const { dir, name, b, c } of views) {
      paint(c, dir, 1.25 * ratio); b.setAttribute('aria-pressed', String(dir === side));
      if (dir === side) { large.setAttribute('aria-label', 'Nhân vật mặc đồ đang thử, nhìn ' + name.toLowerCase()); paint(large, dir, sharp / FIGURE_SCALE); }
    }
    stage.classList.toggle('hiem', isRare(parseLook(code)));
    const tried = Object.values(trying).filter(id => !Object.values(worn).includes(id!)).map(id => FASHION[id!].name);
    note.replaceChildren(tried.length ? `Đang thử: ${tried.join(', ')}. ` : 'Bấm vào một món để xem thử trước khi mặc. Thời trang không đổi chỉ số.');
    if (tried.length) { const off = node('button', 'Bỏ thử', 'phu'); off.type = 'button'; off.onclick = () => { trying = {}; draw(); }; note.append(off); }
    tabs.replaceChildren(...(Object.keys(FASHION_SLOTS) as Slot[]).map(s => {
      const b = node('button', FASHION_SLOTS[s]); b.type = 'button'; b.setAttribute('aria-pressed', String(s === slot)); b.onclick = () => { slot = s; draw(); };
      return b;
    }));
    list.replaceChildren(...Object.entries(FASHION).filter(([, item]) => item.slot === slot).map(([id, item]) => {
      const have = owned.includes(id), on = worn[slot] === id, box = node('article', '', `tam nua mon${on ? ' sang' : ''}`), words = node('div', '', 'chu'), title = node('h3', item.name), set = node('div', '', 'nut');
      const look = node('button', '', 'tudo-xem'); look.type = 'button'; look.setAttribute('aria-label', 'Thử ' + item.name); look.setAttribute('aria-pressed', String((trying[slot] ?? worn[slot]) === id));
      look.append(swatch(item)); look.onclick = () => { trying = { ...trying, [slot]: id }; draw(); };
      if (item.rare) title.append(node('em', 'Hiếm'));
      words.append(title, node('p', `${SOURCE[item.source]} · ${on ? 'đang mặc' : have ? 'đã có' : item.price + ' LT'}`));
      set.append(have ? button(on ? 'Cởi' : 'Mặc', '/extras/fashion/wear', id, item.name, on) : button('Mua', '/extras/fashion/buy', id, item.name, true));
      box.append(look, words, set);
      return box;
    }));
    restore();
  };
  draw(); root.append(stage, note, tabs, list);
  return root;
}
