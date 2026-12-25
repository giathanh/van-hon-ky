import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { OLD_SECTS, SECTS, currentSect } from '../dist-server/sects.js';
import { SKILLS } from '../dist-server/rules.js';

const dir = new URL('../docs/story/factions/', import.meta.url);
const files = fs.readdirSync(dir).filter((f) => f.startsWith('SEC-')).sort().map((f) => fs.readFileSync(new URL(f, dir), 'utf8'));

test('the sects are the nine of the story, in its order', () => {
  assert.deepEqual([...SECTS], files.map((text) => text.match(/^name: (.+)$/m)[1].trim()));
});

test('every old sect leads to a sect that exists, any other name is kept', () => {
  assert.deepEqual(Object.keys(OLD_SECTS), ['Cửu Tiêu Tông', 'Huyền Đạo Tông', 'Vân Thiên Tông', 'Luyện Hồn Tông', 'Thiên Cơ Tông']);
  for (const [old, now] of Object.entries(OLD_SECTS)) { assert.ok(SECTS.includes(now)); assert.equal(currentSect(old), now); }
  for (const name of [...SECTS, 'constructor']) assert.equal(currentSect(name), name);
});

test('each weapon class uses the fighting arts of one sect, spelled as in the story', () => {
  const sectOf = { 'Kiếm': 0, 'Đao': 1, 'Thương': 2, 'Quyền': 5, 'Trượng': 6, 'Bút': 7, 'Quạt': 8 }; // archers have no sect
  assert.deepEqual([...Object.keys(sectOf), 'Cung'].sort(), Object.keys(SKILLS).sort());
  for (const [weapon, i] of Object.entries(sectOf)) for (const name of Object.values(SKILLS[weapon])) assert.ok(files[i].includes(name), `${weapon}: ${name}`);
});
