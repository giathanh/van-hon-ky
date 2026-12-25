// Monster names pick the sprite. "Hồn" (soul) starts with "Hồ" (fox), so a plain includes() drew every ghost as a fox.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { monsterTexKey } from '../src/client/monster-tex.ts';
import { DUNGEON, MONSTERS } from '../dist-server/world.js';

const read = (f) => fs.readFileSync(new URL(`../src/server/${f}`, import.meta.url), 'utf8');

test('only fox monsters use the fox sprite', () => {
  assert.equal(monsterTexKey({ name: 'Linh Hồ' }), 'mob-fox');
  for (const name of ['Hồn Thú', 'U Hồn Quỷ Thị', 'Cửu Vĩ Tàn Hồn', 'Bí Cảnh Hồn Thú'])
    assert.notEqual(monsterTexKey({ name }), 'mob-fox', name);
});

test('only rabbit monsters use the rabbit sprite', () => {
  assert.equal(monsterTexKey({ name: 'Linh Thỏ' }), 'mob-rabbit');
  for (const name of ['Thủ Sơn Khôi Lỗi', 'Bí Cảnh Khôi Lỗi', 'Hồn Thú', 'Tàn Binh Cổ Thành'])
    assert.notEqual(monsterTexKey({ name }), 'mob-rabbit', name);
});

test('every monster the server spawns, and a nameless one, maps to a sprite file that exists', () => {
  const names = [...(read('world.ts') + read('WorldRoom.ts')).matchAll(/(?:"name": "|\bname: ?')([^'"\n]+)/g)].map((m) => m[1]);
  assert.ok(names.includes('Linh Thỏ') && names.includes('Bí Cảnh Hồn Thú'), 'the pattern no longer finds the monster names');
  assert.ok(names.length >= 7, `found only ${names}`);
  for (const boss of [false, true]) for (const name of ['', ...names]) {
    const key = monsterTexKey({ name, boss });
    assert.ok(fs.existsSync(new URL(`../public/assets/${key}.png`, import.meta.url)), `${name} -> ${key}`);
  }
});

test('every soul beast is drawn as the animal it is named after', () => {
  const drawn = Object.fromEntries([...MONSTERS, ...DUNGEON.monsters].map((m) => [m.name, monsterTexKey(m)]));
  // Checked by eye against the sheets; a hash of the name would give any figure.
  const animals = { 'Phong Điêu': 'mob-forest-8', 'Huyễn Điệp': 'mob-butterfly', 'Cuồng Lang Sa Mạc': 'mob4-desert-2', 'Sa Hạt': 'mob4-desert-0', 'Hỏa Tích Dịch': 'mob4-volcano-2',
    'Sương Ưng': 'mob3-snow-7', 'Tuyết Lang': 'mob3-snow-0', 'Thiết Bối Hùng': 'mob-forest-4', 'Thanh Xà Đầm': 'mob3-forest-2', 'Lôi Vũ Ưng': 'mob-element-3' };
  for (const [name, key] of Object.entries(animals)) assert.equal(drawn[name], key, name);
});

test('no monster keeps a name of the old world', () => {
  const text = [...MONSTERS, ...DUNGEON.monsters].map((m) => m.name).join() + read('WorldRoom.ts');
  assert.doesNotMatch(text, /Yêu Thỏ|Huyết Ma|Hỏa Phượng|Luyện Hồn|Tinh Hà|Nhiễm Vân|Giới Ngoại|Thượng Giới|Đạp Thiên Thủ|Thiên Đạo|Thái Cổ|Tiên Khư/);
});
