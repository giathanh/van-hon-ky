// People of Sơn Thôn keep a daily schedule, each region has its own weather, and both follow one world clock.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, test } from 'node:test';
import { Client } from '@colyseus/sdk';
process.env.WORLD_CLOCK = '2026-12-24T12:01'; // rain in the lowlands for 40 minutes, noon rest in the village
const { boot, waitFor } = await import('./helpers.mjs');
const { player, ws, close } = await boot(); // before the first test: --test-force-exit ends the file with the last test it knows of
after(close);
const { hourAt, makeClock } = await import('../dist-server/world-clock.js');
const { SPELL_MS, fishingBonus, isRain, weatherAt } = await import('../dist-server/weather.js');
const { HOUSES, NEIGHBOURS, PLACES, VILLAGERS, housesAwake, isHome, whereIs } = await import('../dist-server/village-life.js');
const { cropStage } = await import('../dist-server/farm-rules.js');
const { water } = await import('../dist-server/farm.js');
const { MAPS, PORTALS } = await import('../dist-server/world.js');

const DAY = Date.parse('2026-12-24T00:00+07:00'), at = (hour) => DAY + hour * 3600_000;
const everyone = [...NEIGHBOURS, ...VILLAGERS];
const root = new URL('../', import.meta.url), village = JSON.parse(fs.readFileSync(new URL('src/client/village.json', root), 'utf8'));

test('the clock is Vietnam time and can be moved for previews', () => {
  assert.equal(hourAt(at(18.5)), 18.5);
  const clock = makeClock('2026-12-24T18:30', '60', 1000);
  assert.equal(hourAt(clock.now(1000)), 18.5); assert.equal(hourAt(clock.now(61_000)), 19.5);
  assert.throws(() => makeClock('soon'), /WORLD_CLOCK/);
});

test('people walk, they never jump, for a whole day', () => {
  for (const p of everyone) {
    let last = whereIs(p, DAY);
    for (let s = 1; s <= 86_400; s++) {
      const now = whereIs(p, DAY + s * 1000);
      assert.ok(Math.hypot(now.x - last.x, now.y - last.y) < 48, `${p.id} jumps at ${hourAt(DAY + s * 1000).toFixed(3)}`);
      last = now;
    }
  }
});

test('market in the morning, rest at noon, home in the evening', () => {
  const busy = (hour) => everyone.filter((p) => whereIs(p, at(hour)).doing === 'market').length;
  assert.ok(busy(7.5) >= 4 && busy(17.25) >= 4, `${busy(7.5)}, ${busy(17.25)}`);
  assert.equal(busy(12.5), 0); assert.equal(busy(21), 0);
  for (const p of NEIGHBOURS) {
    assert.equal(whereIs(p, at(12.5)).doing, 'rest'); assert.equal(whereIs(p, at(21)).doing, 'home');
    for (let h = 0; h < 24; h += 0.1) assert.equal(whereIs(p, at(h)).hidden, false, `${p.id} can be talked to at any hour`);
  }
});

test('a house is lit when its people are home: nobody at the shop at five, every house by eight', () => {
  assert.equal(housesAwake(at(17)).has('building3-1'), false);
  assert.deepEqual([...housesAwake(at(20.5))].sort(), Object.keys(HOUSES).sort());
  const chief = NEIGHBOURS.find((p) => p.id === 'npc-truong');
  assert.equal(isHome(chief, at(18)), false, 'still on the way'); assert.equal(isHome(chief, at(18.1)), true);
});

test('no scenery and no gate stands on a place where people stop', () => {
  const size = (key) => { const png = fs.readFileSync(new URL(`src/client/son-thon/village/${key}.png`, root)); return [png.readUInt32BE(16), png.readUInt32BE(20)]; };
  for (const name of new Set(everyone.flatMap((p) => p.day.flatMap((s) => s.doing === 'in' ? [] : s.at)))) {
    const [x, feet] = PLACES[name];
    for (const [key, sx, foot, scale] of village.scenery) {
      const [w, h] = size(key);
      assert.ok(!(foot > feet && foot - h * scale < feet - 42 && Math.abs(x - sx) < w * scale / 2), `${key} covers ${name}`);
    }
    for (const gate of PORTALS.filter((p) => p.map === 'village')) assert.ok(Math.hypot(gate.x - x, gate.y - (feet - 42)) > 70, `${name} is inside the gate to ${gate.label}`);
  }
});

test('each region has its own weather', () => {
  const seen = (map) => new Set(Array.from({ length: 2200 }, (_, i) => weatherAt(map, DAY + i * SPELL_MS)));
  assert.deepEqual([...seen('village')].sort(), ['giong', 'mua', 'quang', 'tuyet']); // snow only in the week of winter
  assert.deepEqual([...seen('tuyetvuc')].sort(), ['baotuyet', 'tuyet']);
  assert.ok(seen('thienvan').has('saobang') && seen('chutuoc').has('trolua'));
  for (const map of Object.keys(MAPS)) if (map !== 'cave') assert.ok(seen(map).size > 1, map);
  assert.deepEqual([...seen('cave'), ...seen('bicanh:x'), ...seen('__proto__')], ['quang', 'quang', 'quang']);
  assert.equal(weatherAt('nongtrai:someone', at(12)), weatherAt('village', at(12)));
  assert.ok(fishingBonus('giong') > fishingBonus('mua') && fishingBonus('mua') > fishingBonus('quang'));
});

test('water works once per crop and never on a ripe one', () => {
  const farm = { plots: [{ crop: 'Lúa', plantedAt: 0, readyAt: 100_000 }, { crop: 'Lúa', plantedAt: 0, readyAt: 10 }, null] };
  assert.equal(water(farm, 0, 50_000), true); assert.equal(farm.plots[0].readyAt, 85_000);
  assert.equal(water(farm, 0, 50_000), false); assert.equal(water(farm, 1, 50_000), false); assert.equal(water(farm, 2, 50_000), false);
  assert.equal(cropStage(farm.plots[1], 50_000), 'chin');
});

test('in the room: rain waters the field and helps fishing, and people are talked to where they stand now', async () => {
  assert.ok(isRain(weatherAt('village', at(12.02))));
  const a = await player({ spirit_stones: 500 });
  const sown = await a.post('/api/farm/plant', { crop: 'Lúa', plot: 0 });
  assert.equal(sown.status, 200, JSON.stringify(sown)); assert.equal(sown.data.farm.plots[0].watered, true);
  assert.match((await a.post('/api/farm/water', { plot: 0 })).data.error, /đang mưa/);
  const fish = await a.post('/api/extras/gather/fish');
  assert.ok([15, 45].includes(fish.data.cultivationGain), JSON.stringify(fish.data)); assert.equal(fish.data.weather, 'Mưa');

  const room = await new Client(ws).joinOrCreate('world', { token: a.token }), talks = [];
  for (const type of ['vfx', 'chat', 'syncState', 'toast', 'result']) room.onMessage(type, () => {});
  room.onMessage('npcTalk', (m) => talks.push(m));
  await waitFor(() => room.state?.players?.get(room.sessionId), 'join');
  assert.ok(Math.abs(hourAt(room.state.time) - 12.03) < 0.05);
  const chief = room.state.npcs.find((n) => n.id === 'npc-truong'), [x, feet] = PLACES.gocDa;
  assert.deepEqual([chief.x, chief.y], [x, feet - 42], 'resting under the old tree');
  room.send('npcTalk', { npcId: 'npc-truong' }); await waitFor(() => talks.length, 'talk');
  assert.ok(talks[0].dialogue, JSON.stringify(talks[0]));
  await room.leave();
});
