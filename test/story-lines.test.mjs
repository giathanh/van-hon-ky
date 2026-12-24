// Conversations: every face exists, matches the sprite on the map, and changes with the words of the main story.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MOODS, SCENES, TALKS, linesFor, sceneOf } from '../src/client/story-lines.ts';
import { LOOKS, lookOfSpeaker } from '../src/client/looks.ts';
import { DAO_ANH } from '../dist-server/progression.js';
import { NPCS } from '../dist-server/world.js';

const portrait = (face, mood) => fs.existsSync(new URL(`../src/client/chan-dung/${face}-${mood}.webp`, import.meta.url));
const npc = (id) => NPCS.find((n) => n.id === id);

test('every NPC has a sprite and a portrait of the same person', () => {
  for (const { id } of NPCS) {
    assert.ok(LOOKS[id], id);
    assert.ok(portrait(LOOKS[id].face, 'lanh'), LOOKS[id].face);
    const drawnFrom = fs.readFileSync(new URL('../design/chan-dung.py', import.meta.url), 'utf8');
    assert.match(drawnFrom, new RegExp(`'${LOOKS[id].face}':\\s*(dict\\(art=|\\()'${LOOKS[id].art}'`), `${id}: the portrait is cut from another sprite`);
  }
  assert.equal(new Set(Object.values(LOOKS).map((l) => l.face)).size, NPCS.length, 'two people share a face');
});

test('all 12 Đạo Ảnh and the village cast have six expressions', () => {
  const faces = Object.keys(DAO_ANH).map((name) => (name === 'Uyển Nhi' ? 'uyen-nhi' : lookOfSpeaker(NPCS.find((n) => n.name === name)?.id)?.face));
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

test('village scenes use no names from the source novel', () => {
  const text = JSON.stringify([SCENES[0], ...['npc-truong', 'npc-ly', 'npc-thuong', 'npc-vuong', 'npc-laonong'].map((id) => TALKS[id])]).replace(/npc-\w+/g, '');
  assert.doesNotMatch(text, /Vương|Trương Hổ|Chu Như|Lâm Nghịch|Uyển Nhi/);
});
