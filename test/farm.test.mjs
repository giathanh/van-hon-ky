// The private farm: sowing, animals, selling, and a map nobody else can walk into.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, test } from 'node:test';
import { Client } from '@colyseus/sdk';
import { boot, sleep, waitFor } from './helpers.mjs';

const { pool, player, get, ws, close } = await boot();
after(close);
const rules = await import('../dist-server/farm-rules.js');
const { NPCS, PORTALS } = await import('../dist-server/world.js');
const { CROPS, ANIMALS, FARM_PRICES, PLOTS, PENS, PLOT_SIZE, START_PLOTS } = rules;
const ok = async (promise) => { const r = await promise; assert.equal(r.status, 200, JSON.stringify(r)); return r.data; };
const refused = async (promise, status = 400) => { const r = await promise; assert.equal(r.status, status, JSON.stringify(r)); assert.ok(r.data.error); };
/** Lets everything that is growing finish. */
const ripen = (p) => pool.query(`update characters set state = regexp_replace(state::text, '"readyAt": [1-9][0-9]*', '"readyAt": 1', 'g')::jsonb where name=$1`, [p.name]);
async function enter(token) {
  const room = await new Client(ws).joinOrCreate('world', { token });
  const toasts = [], talks = [];
  for (const type of ['vfx', 'chat', 'syncState']) room.onMessage(type, () => {});
  room.onMessage('toast', (m) => toasts.push(m)); room.onMessage('result', (m) => toasts.push(m.text));
  room.onMessage('npcTalk', (m) => talks.push(m));
  const self = () => room.state?.players?.get(room.sessionId);
  await waitFor(self, 'join');
  return { room, self, toasts, talks };
}

test('farm', async (t) => {
  await t.test('sow, wait, harvest, sell', async () => {
    const a = await player({ spirit_stones: 1000 });
    assert.deepEqual((await ok(a.get('/api/farm'))).farm, { plots: Array(START_PLOTS).fill(null), animals: {} });
    for (const crop of ['Lúa', 'Bắp', 'Rau Cải']) {
      const before = (await a.me()).spirit_stones;
      await ok(a.post('/api/farm/plant', { crop, plot: 2 }));
      assert.equal((await a.me()).spirit_stones, before - CROPS[crop].seed);
      await refused(a.post('/api/farm/plant', { crop, plot: 2 }));
      await refused(a.post('/api/farm/harvest', { plot: 2 }));
      await ripen(a);
      await ok(a.post('/api/farm/harvest', { plot: 2 }));
      await refused(a.post('/api/farm/harvest', { plot: 2 }));
      assert.equal((await a.me()).state.inventory[crop], CROPS[crop].yield);
      await ok(a.post('/api/farm/sell', { item: crop }));
      const me = await a.me();
      assert.equal(me.state.inventory[crop], 0);
      assert.equal(me.spirit_stones, before - CROPS[crop].seed + CROPS[crop].yield * FARM_PRICES[crop]);
      await refused(a.post('/api/farm/sell', { item: crop }));
    }
  });

  await t.test('sowing everything stops at the last seed the player can pay for', async () => {
    const a = await player({ spirit_stones: 25 });
    await ok(a.post('/api/farm/plant', { crop: 'Lúa' }));
    const me = await a.me();
    assert.equal(me.spirit_stones, 5);
    assert.equal(me.state.farm.plots.filter(Boolean).length, 2);
    await refused(a.post('/api/farm/plant', { crop: 'Lúa' }));
  });

  await t.test('new plots cost more each time and end at the last one', async () => {
    const a = await player({ spirit_stones: 10_000 });
    let spent = 0;
    for (let n = START_PLOTS; n < PLOTS.length; n++) { spent += rules.expandCost(n); await ok(a.post('/api/farm/expand')); }
    await refused(a.post('/api/farm/expand'));
    const me = await a.me();
    assert.equal(me.state.farm.plots.length, PLOTS.length); assert.equal(me.spirit_stones, 10_000 - spent);
  });

  await t.test('goats and cows give milk again and again, a pig leaves the pen', async () => {
    const stock = { 'Lúa': 50, 'Bắp': 50, 'Rau Cải': 50 };
    const a = await player({ spirit_stones: 5000 }, { inventory: { ...stock } });
    for (const [animal, kind] of Object.entries(ANIMALS)) {
      await refused(a.post('/api/farm/animal/feed', { animal }));
      for (let i = 0; i < rules.PEN_SIZE; i++) await ok(a.post('/api/farm/animal/buy', { animal }));
      await refused(a.post('/api/farm/animal/buy', { animal }));
      await refused(a.post('/api/farm/animal/collect', { animal })); // hungry animals give nothing
      await ok(a.post('/api/farm/animal/feed', { animal }));
      stock[kind.feed] -= kind.feedAmount * rules.PEN_SIZE;
      await refused(a.post('/api/farm/animal/feed', { animal }));
      await refused(a.post('/api/farm/animal/collect', { animal }));
      await ripen(a);
      await ok(a.post('/api/farm/animal/collect', { animal }));
      await refused(a.post('/api/farm/animal/collect', { animal }));
      const { state } = await a.me();
      assert.equal(state.inventory[kind.feed], stock[kind.feed]);
      assert.equal(state.inventory[kind.product], kind.yield * rules.PEN_SIZE);
      assert.equal(state.farm.animals[animal].length, kind.once ? 0 : rules.PEN_SIZE);
    }
  });

  await t.test('a short bag feeds only some animals', async () => {
    const a = await player({ spirit_stones: 5000 }, { inventory: { 'Bắp': 5 } });
    for (let i = 0; i < 3; i++) await ok(a.post('/api/farm/animal/buy', { animal: 'Bò' }));
    await ok(a.post('/api/farm/animal/feed', { animal: 'Bò' }));
    const { state } = await a.me();
    assert.equal(state.inventory['Bắp'], 1);
    assert.equal(state.farm.animals['Bò'].filter((b) => b.readyAt).length, 2);
    await refused(a.post('/api/farm/animal/feed', { animal: 'Bò' }));
  });

  await t.test('made-up names, plots and accounts are refused', async () => {
    const a = await player({ spirit_stones: 1000 });
    for (const bad of ['constructor', '__proto__', 'Linh Thảo', 5, null, undefined]) {
      await refused(a.post('/api/farm/plant', { crop: bad, plot: 0 }));
      await refused(a.post('/api/farm/sell', { item: bad }));
      for (const act of ['buy', 'feed', 'collect']) await refused(a.post('/api/farm/animal/' + act, { animal: bad }));
    }
    for (const plot of [-1, START_PLOTS, 1.5, '0', null, 'length']) {
      await refused(a.post('/api/farm/plant', { crop: 'Lúa', plot }));
      await refused(a.post('/api/farm/harvest', { plot }));
    }
    assert.equal((await a.me()).spirit_stones, 1000);
    await refused(get('/api/farm'), 401);
  });

  await t.test('simultaneous requests harvest and sell only once', async () => {
    const a = await player({ spirit_stones: 1000 });
    await ok(a.post('/api/farm/plant', { crop: 'Bắp' }));
    await ripen(a);
    const many = async (route, body) => (await Promise.all(Array.from({ length: 6 }, () => a.post(route, body)))).filter((r) => r.status === 200).length;
    assert.equal(await many('/api/farm/harvest', {}), 1);
    assert.equal((await a.me()).state.inventory['Bắp'], START_PLOTS * CROPS['Bắp'].yield);
    assert.equal(await many('/api/farm/sell', { item: 'Bắp' }), 1);
    assert.equal((await a.me()).spirit_stones, 1000 + START_PLOTS * (CROPS['Bắp'].yield * FARM_PRICES['Bắp'] - CROPS['Bắp'].seed));
  });

  await t.test('nothing can be bought and sold straight back for profit', () => {
    for (const kind of Object.values(ANIMALS)) {
      assert.ok(kind.yield * FARM_PRICES[kind.product] > kind.feedAmount * FARM_PRICES[kind.feed], kind.product);
      if (kind.sellPrice) assert.ok(kind.sellPrice < kind.cost, kind.product + ' young sell < cost');
      if (kind.oldSellPrice) assert.ok(kind.oldSellPrice < kind.cost, kind.product + ' old sell < cost');
    }
    for (const [name, crop] of Object.entries(CROPS)) assert.ok(crop.yield * FARM_PRICES[name] > crop.seed, name);
  });

  await t.test('watering speeds up growth for free and fertilizing adds +1 yield', async () => {
    const a = await player({ spirit_stones: 100 });
    await refused(a.post('/api/farm/water', { plot: 0 }));
    await refused(a.post('/api/farm/fertilize', { plot: 0 }));
    await ok(a.post('/api/farm/plant', { crop: 'Bắp', plot: 0 }));
    const initial = (await a.me()).state.farm.plots[0].readyAt;
    await ok(a.post('/api/farm/water', { plot: 0 }));
    const watered = (await a.me()).state.farm.plots[0];
    assert.equal(watered.watered, true);
    assert.ok(watered.readyAt < initial);
    await refused(a.post('/api/farm/water', { plot: 0 }));
    await ok(a.post('/api/farm/fertilize', { plot: 0 }));
    const fert = (await a.me()).state.farm.plots[0];
    assert.equal(fert.fertilized, true);
    assert.ok(fert.readyAt < watered.readyAt);
    assert.equal((await a.me()).spirit_stones, 100 - CROPS['Bắp'].seed - rules.FERTILIZE_COST);
    await refused(a.post('/api/farm/fertilize', { plot: 0 }));
    await ripen(a);
    await ok(a.post('/api/farm/harvest', { plot: 0 }));
    assert.equal((await a.me()).state.inventory['Bắp'], CROPS['Bắp'].yield + rules.FERTILIZE_BONUS);
  });

  await t.test('chickens age after maxEggs, stop laying, and can be sold', async () => {
    const a = await player({ spirit_stones: 500 }, { inventory: { 'Lúa': 10 } });
    await ok(a.post('/api/farm/animal/buy', { animal: 'Gà' }));
    await ok(a.post('/api/farm/animal/buy', { animal: 'Gà' }));
    // Sell one young chicken directly -> gets sellPrice (20 LT)
    const beforeSell = (await a.me()).spirit_stones;
    await ok(a.post('/api/farm/animal/sell', { animal: 'Gà' }));
    assert.equal((await a.me()).spirit_stones, beforeSell + ANIMALS['Gà'].sellPrice);
    assert.equal((await a.me()).state.farm.animals['Gà'].length, 1);
    // Remaining chicken lays 3 batches, then becomes old ('gia')
    for (let i = 0; i < ANIMALS['Gà'].maxEggs; i++) {
      await ok(a.post('/api/farm/animal/feed', { animal: 'Gà' }));
      await ripen(a);
      await ok(a.post('/api/farm/animal/collect', { animal: 'Gà' }));
    }
    const afterOld = (await a.me()).state;
    assert.equal(afterOld.inventory['Trứng Gà'], ANIMALS['Gà'].maxEggs * ANIMALS['Gà'].yield);
    assert.equal(rules.beastStage(afterOld.farm.animals['Gà'][0], Date.now(), ANIMALS['Gà']), 'gia');
    await refused(a.post('/api/farm/animal/feed', { animal: 'Gà' }));
    await refused(a.post('/api/farm/animal/collect', { animal: 'Gà' }));
    // Sell old chicken -> gets oldSellPrice (30 LT)
    const beforeOldSell = (await a.me()).spirit_stones;
    await ok(a.post('/api/farm/animal/sell', { animal: 'Gà' }));
    assert.equal((await a.me()).spirit_stones, beforeOldSell + ANIMALS['Gà'].oldSellPrice);
    assert.equal((await a.me()).state.farm.animals['Gà'].length, 0);
  });

  await t.test('cow milking task grants daily reward after 3 milkings', async () => {
    const a = await player({ spirit_stones: 2000 }, { inventory: { 'Bắp': 20 } });
    await refused(a.post('/api/farm/task/milk'));
    for (let i = 0; i < 3; i++) await ok(a.post('/api/farm/animal/buy', { animal: 'Bò' }));
    await ok(a.post('/api/farm/animal/feed', { animal: 'Bò' }));
    await ripen(a);
    await ok(a.post('/api/farm/animal/collect', { animal: 'Bò' }));
    const before = (await a.me()).spirit_stones;
    await ok(a.post('/api/farm/task/milk'));
    assert.equal((await a.me()).spirit_stones, before + rules.MILK_TASK_REWARD);
    await refused(a.post('/api/farm/task/milk'));
  });

  await t.test('room: each player walks into a farm of their own, and is still there after logging in again', async () => {
    const gate = PORTALS.find((p) => p.to === rules.FARM_MAP), at = { map: 'village', x: gate.x, y: gate.y };
    const [p1, p2] = [await player(at), await player(at)];
    const [one, two] = [await enter(p1.token), await enter(p2.token)];
    try {
      one.room.send('travel'); two.room.send('travel');
      await waitFor(() => [one, two].every((x) => x.self().map.startsWith('nongtrai:')), 'both in a farm');
      assert.notEqual(one.self().map, two.self().map);
      assert.equal(one.self().map, 'nongtrai:' + (await p1.me()).id);
      assert.ok(one.toasts.includes('Đã tới Nông Trại'));

      const before = one.self().spiritStones; // an API purchase reaches the room
      await ok(p1.post('/api/farm/plant', { crop: 'Lúa', plot: 0 }));
      await waitFor(() => one.self().spiritStones === before - CROPS['Lúa'].seed, 'room shows the price of the seed');
      await one.room.leave(); await sleep(200);
      const again = await enter(p1.token);
      assert.equal(again.self().map, 'nongtrai:' + (await p1.me()).id);
      again.room.send('npcTalk', { npcId: 'npc-laonong' });
      assert.equal((await waitFor(() => again.talks[0], 'an answer')).error, 'too_far'); // same map, out of reach
      await again.room.leave();
    } finally { await two.room.leave(); }
  });

  await t.test('room: the edge of the field is enough to leave for the farm, the path beside it is not', async () => {
    const on = await enter((await player({ map: 'village', x: 250, y: 740 })).token), beside = await enter((await player({ map: 'village', x: 515, y: 800 })).token);
    try {
      on.room.send('travel'); beside.room.send('travel');
      await waitFor(() => on.self().map.startsWith('nongtrai:'), 'on the farm');
      await waitFor(() => beside.toasts.some((m) => m.includes('khu ruộng')), 'a refusal');
      assert.equal(beside.self().map, 'village');
    } finally { await on.room.leave(); await beside.room.leave(); }
  });

  await t.test('room: the gate leads back to the village and the farmer talks', async () => {
    const back = PORTALS.find((p) => p.map === rules.FARM_MAP), farmer = NPCS.find((n) => n.id === 'npc-laonong');
    const a = await player({ x: farmer.x, y: farmer.y }), b = await player({ x: back.x, y: back.y });
    for (const p of [a, b]) await pool.query(`update characters set map='nongtrai:'||id where name=$1`, [p.name]);
    const near = await enter(a.token), leaving = await enter(b.token);
    try {
      near.room.send('npcTalk', { npcId: farmer.id });
      assert.equal((await waitFor(() => near.talks[0], 'an answer')).dialogue, farmer.dialogue);
      leaving.room.send('travel');
      await waitFor(() => leaving.self().map === 'village', 'back in the village');
    } finally { await near.room.leave(); await leaving.room.leave(); }
  });
});

test('farm layout: pictures exist, and scenery covers neither plots, gate, farmer nor arrival', () => {
  const root = new URL('../', import.meta.url);
  const { scenery } = JSON.parse(fs.readFileSync(new URL('src/client/farm.json', root), 'utf8'));
  for (const c of Object.values(CROPS)) for (const f of ['i-' + c.art, c.art + '-lon', c.art + '-chin']) assert.ok(fs.existsSync(new URL(`src/client/farm/${f}.png`, root)), f);
  for (const a of Object.values(ANIMALS)) assert.ok(fs.existsSync(new URL(`src/client/farm/${a.art}.png`, root)), a.art);
  for (const f of ['mam', 'coc', 'soil', 'ga-gia', 'thit-heo', 'sua-de', 'sua-bo', 'i-trung', 'i-nuoc', 'i-phan']) assert.ok(fs.existsSync(new URL(`src/client/farm/${f}.png`, root)), f);
  const arrival = PORTALS.find((p) => p.to === rules.FARM_MAP);
  const people = [{ name: 'arrival', x: arrival.tx, y: arrival.ty }, ...[...NPCS, ...PORTALS].filter((o) => o.map === rules.FARM_MAP).map((o) => ({ name: o.id, x: o.x, y: o.y }))];
  const spots = [...people, ...PLOTS.map((p, i) => ({ name: 'plot ' + i, x: p.x, y: p.y - 42 })), ...Object.entries(PENS).map(([name, p]) => ({ name, x: p.x, y: p.y - 42 }))];
  for (const [key, x, footY, scale] of scenery) {
    const png = fs.readFileSync(new URL(key.startsWith('village/') ? `src/client/son-thon/${key}.png` : `public/assets/${key}.png`, root)), w = png.readUInt32BE(16) * scale, h = png.readUInt32BE(20) * scale;
    for (const p of spots) assert.ok(!(footY > p.y + 42 && footY - h < p.y + 42 && Math.abs(p.x - x) < w / 2), `${key} at ${x},${footY} covers ${p.name}`);
  }
  for (const p of people) for (const plot of PLOTS) assert.ok(Math.abs(p.x - plot.x) > PLOT_SIZE.w / 2 || Math.abs(p.y + 42 - plot.y) > PLOT_SIZE.h / 2, `${p.name} stands on a plot`);
});
