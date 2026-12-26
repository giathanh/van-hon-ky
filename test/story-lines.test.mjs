// Conversations: every face exists, matches the sprite on the map, and changes with the words of the main story.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MOODS, SCENES, TALKS, linesFor, sceneOf } from '../src/client/story-lines.ts';
import { LOOKS, lookOfSpeaker } from '../src/client/looks.ts';
import { DAO_ANH } from '../dist-server/progression.js';
import { DAO_ANH_NAMES, daoAnhName } from '../dist-server/dao-anh.js';
import { MAPS, NPCS, PORTALS } from '../dist-server/world.js';

const portrait = (face, mood) => fs.existsSync(new URL(`../src/client/chan-dung/${face}-${mood}.webp`, import.meta.url));
const npc = (id) => NPCS.find((n) => n.id === id);

test('every NPC has a sprite and a portrait of the same person', () => {
  for (const { id } of NPCS) {
    assert.ok(LOOKS[id], id);
    assert.ok(portrait(LOOKS[id].face, 'lanh'), LOOKS[id].face);
    const drawnFrom = fs.readFileSync(new URL('../design/chan-dung.py', import.meta.url), 'utf8');
    assert.match(drawnFrom, new RegExp(`'${LOOKS[id].face}':\\s*(dict\\(art=|\\()?'${LOOKS[id].art}'`), `${id}: the portrait is cut from another sprite`);
  }
  assert.equal(new Set(Object.values(LOOKS).map((l) => l.face)).size, NPCS.length, 'two people share a face');
});

test('all 12 Đạo Ảnh and the village cast have six expressions', () => {
  // The person each Đạo Ảnh copies. Two of them are dead by the time of the shared world, so the NPC with that figure has another name.
  const model = { 'Lâm Nghịch': 'npc-vuonglam-end', 'Uyển Nhi': 'uyen-nhi', 'Nam Cung Liệt': 'npc-tudo', 'Điệp Vũ': 'npc-hongdiep', 'Thanh Lôi': 'npc-thanhthuy',
    'Thiên Cơ Tử': 'npc-thienvan', 'Tử Mị Nhi': 'npc-liumi', 'Bạch Kiếm Sinh': 'npc-chudat', 'Tuyết Vũ Dao': 'npc-dieutichtuyet', 'Ảnh Vô Tung': 'npc-dontien',
    'Cự Nham': 'npc-thacsam', 'Kim Giáp Hầu': 'npc-langthienhau' };
  assert.deepEqual(Object.keys(model).sort(), Object.keys(DAO_ANH).sort());
  for (const who of Object.values(model)) assert.match(lookOfSpeaker(who).art, /^anim-\w+-down-1$/, `${who} wears the walking figure of the Đạo Ảnh`);
  for (const [id, who] of Object.entries(model)) if (!['uyen-nhi', 'npc-chudat', 'npc-dontien'].includes(who)) assert.equal(npc(who).name, daoAnhName(id));
  const faces = Object.values(model).map((who) => lookOfSpeaker(who)?.face);
  assert.equal(faces.length, 12);
  for (const face of [...faces, ...Object.keys(TALKS).map((id) => LOOKS[id].face)])
    for (const mood of MOODS) assert.ok(portrait(face, mood), `${face}-${mood}`);
});

test('each of the 6 chapters has a scene whose speakers exist and whose moods change', () => {
  assert.equal(SCENES.length, 6);
  for (const scene of SCENES) {
    assert.ok(npc(scene.giver), scene.giver);
    assert.ok(new Set(scene.lines.map((l) => l.mood)).size >= 3, scene.where);
    for (const l of scene.lines) {
      assert.ok(MOODS.includes(l.mood) && l.text);
      assert.ok(portrait(lookOfSpeaker(l.by ?? scene.giver).face, l.mood), `${l.by} ${l.mood}`);
    }
  }
});

test('the chapter scene is told by its giver only, others keep their own words', () => {
  assert.deepEqual(linesFor('npc-truong', 'Chào', 1).slice(1), sceneOf(1).lines);
  assert.deepEqual(linesFor('npc-truong', 'Chào', 2).slice(1), TALKS['npc-truong'].more);
  assert.deepEqual(linesFor('npc-tontai', 'Chào', 1), [{ mood: 'lanh', text: 'Chào' }]);
  assert.equal(linesFor('constructor', 'Chào', 7).length, 1);
  assert.equal(linesFor('npc-truong', 'Chào', 1)[0].text, 'Chào');
});

test('no conversation, person or place still carries a name of the old world', () => {
  const places = [...Object.values(MAPS).map((m) => m.name), ...PORTALS.map((p) => p.label)];
  const text = JSON.stringify([SCENES, TALKS, places, NPCS.map((n) => [n.name, n.role, n.dialogue])]).replace(/npc-[\w-]+/g, '');
  const old = [...Object.keys(DAO_ANH_NAMES), 'Sơn Thôn', 'Cửu Tiêu', 'Vực Ngoại', 'Huyết Hải', 'Hỏa Phượng', 'Tuyết Vực', 'Luyện Hồn Tông', 'Thiên Cơ Tinh', 'Tinh Hà',
    'Nhiễm Vân', 'Động Phủ Giới', 'Thượng Giới', 'Đạp Thiên', 'Vương', 'Trương Hổ', 'Chu Như'];
  for (const name of old) assert.ok(!text.includes(name), name);
});

test('the people who died in the main story do not stand in the shared world', () => {
  const dead = ['Khâu Bá', 'Thạch Trấn Nhạc', 'Lạc Kinh Hồng', 'Ách', 'Diêu Quang', 'Hạ Hầu Tranh', 'Tiêu Hoằng', 'Vô Tướng', 'Mặc Thanh Hằng', 'Xích Vẫn'];
  for (const n of NPCS) assert.ok(!dead.includes(n.name), n.name);
});

test('a scene names the map its teller stands on, and the client uses the names of the server', () => {
  const names = fs.readFileSync(new URL('../src/client/main.ts', import.meta.url), 'utf8').match(/const MAP_NAMES[^{]*\{([^}]*)\}/)[1];
  for (const [id, { name }] of Object.entries(MAPS)) if (id !== 'cave') assert.ok(names.includes(`${id}:'${name}'`), id);
  for (const scene of SCENES) assert.equal(scene.where, MAPS[npc(scene.giver).map].name);
});

test('renaming a Đạo Ảnh changes the screen only: every save key is kept and has one name', () => {
  assert.deepEqual(Object.keys(DAO_ANH_NAMES).sort(), Object.keys(DAO_ANH).sort());
  assert.equal(new Set(Object.values(DAO_ANH_NAMES)).size, 12);
  assert.equal(daoAnhName('constructor'), 'constructor');
});
