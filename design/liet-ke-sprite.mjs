// Prints which sprites belong in which atlas, from the same rules the game draws by. Used by design/dong-atlas.py.
// Run after `pnpm run build:server`: node design/liet-ke-sprite.mjs
import fs from 'node:fs';
import { MONSTERS, NPCS } from '../dist-server/world.js';
import { HIT_FX } from '../src/client/fx.ts';
import { monsterTexKey } from '../src/client/monster-tex.ts';
import { npcArt } from '../src/client/looks.ts';
import { REGIONS, regionArt } from '../src/client/region.ts';

const read = (name) => JSON.parse(fs.readFileSync(new URL(`../src/client/${name}`, import.meta.url), 'utf8'));
const range = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}-${i}`);
const walk = (who) => ['down', 'left', 'right', 'up'].flatMap((d) => range(`${who}-${d}`, 4));
const FORMS = [['lamnghich', 'lamnghich'], ['uyennhi', 'uyennhi'], ['namcung', 'namcung'], ['diepv', 'diepv'], ['thanhthuy2', 'thanhthuy'], ['thacsen', 'thacsen'],
  ['thienco', 'thienco'], ['donthien2', 'donthien'], ['langhau', 'langhau'], ['tuyetvu', 'tuyetvu'], ['chudat2', 'chudat'], ['liumy', 'liumy']]; // DAO_ANH_FORMS in main.ts
const FOX = ['mob-fox-run', 'mob-fox-attack-0', 'mob-fox-attack-1'];

// `chung` loads before the game starts and never leaves: whoever the player meets on every map.
const chung = [...walk('char'), ...walk('charf'), ...range('char-hurt', 3), ...range('char-death', 3), 'portal', 'ui2-0', 'herbs', 'furnace'];
const groups = {
  chung,
  chieu: ['fx-formation', 'fx-slash', 'fx-sword', 'fx-pillar', 'fx-heal', 'fx-seal', 'fx-lightning', 'fx-ice', ...Object.values(HIT_FX).flatMap((x) => Object.values(x))],
  no: [...range('rage-face', 4), 'critfx-4', 'critfx-5', 'critfx-6', 'black-dragon', 'rage-shadow'],
  'boss-the-gioi': [monsterTexKey({ name: 'Thái Cổ Lôi Long', boss: true })], // may be called up on any map
  cuoi: ['mount-crane', 'mount-fox', 'mount-phoenix', 'mount-dragon'],
  'tao-hinh-huyen': range('donghua-huyen', 16), 'tao-hinh-nu': range('donghua-nu', 16),
  ...Object.fromEntries(FORMS.map(([anim, cast]) => [`dao-${cast}`, [...walk(`anim-${anim}`), ...['attack', 'cast', 'meditate', 'life'].flatMap((p) => range(`cast-${cast}-${p}`, 4))]])),
};
const mobs = (list) => list.flatMap((m) => { const key = monsterTexKey(m); return key === 'mob-fox' ? [key, ...FOX] : [key]; });
const people = (map) => [...NPCS.filter((n) => n.map === map).map(npcArt), ...mobs(MONSTERS.filter((m) => m.map === map))];
groups.village = [...read('village.json').scenery.map(([key]) => `village/${key}`), ...people('village')];
groups.nongtrai = [...read('farm.json').scenery.map(([key]) => key), 'tile3-0', 'tile3-1', ...people('nongtrai')];
for (const theme of Object.keys(REGIONS)) groups[theme] = [...regionArt(theme), ...people(theme)];
groups.bicanh = [...regionArt('lathien'), ...mobs(['Bí Cảnh Hồn Thú', 'Bí Cảnh Khôi Lỗi', 'Tiên Khư Thủ Vệ'].map((name) => ({ name, boss: name.startsWith('Tiên') })))];

const always = new Set(chung);
for (const [name, keys] of Object.entries(groups)) groups[name] = [...new Set(keys)].filter((k) => name === 'chung' || !always.has(k)).sort();
console.log(JSON.stringify(groups));
