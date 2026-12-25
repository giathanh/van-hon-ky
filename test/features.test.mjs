// The normal path and the main refusal of every other API group and of the room's instanced content.
import assert from 'node:assert';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { after, test } from 'node:test';
import { Client } from '@colyseus/sdk';
import { boot, sleep, waitFor } from './helpers.mjs';

const { pool, port, get, post, player, ws, close } = await boot();
after(close);
const ok = async (promise) => { const r = await promise; assert.ok(r.status < 300, JSON.stringify(r)); return r.data; };
const refused = async (promise, status = 400) => { const r = await promise; assert.equal(r.status, status, JSON.stringify(r)); assert.ok(r.data.error); };
async function enter(token) {
  const room = await new Client(ws).joinOrCreate('world', token ? { token } : { name: 'Lữ khách' });
  const toasts = [];
  for (const type of ['vfx', 'chat', 'syncState']) room.onMessage(type, () => {});
  room.onMessage('toast', (m) => toasts.push(m)); room.onMessage('result', (m) => toasts.push(m.text)); // answers to one's own requests
  const self = () => room.state?.players?.get(room.sessionId);
  await waitFor(self, 'join');
  return { room, self, toasts, mobs: () => [...room.state.monsters].filter((m) => m.map.startsWith('bicanh:')) };
}

test('features', async (t) => {
  await t.test('http: health, unknown API, broken JSON and bad ids answer cleanly', async () => {
    assert.equal((await get('/health')).status, 200);
    await refused(get('/api/nope'), 404);
    const r = await fetch(`http://127.0.0.1:${port}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
    assert.equal(r.status, 400);
    const a = await player();
    await refused(a.post('/api/economy/market/buy', { id: 'x' }));
    await refused(get('/api/economy/market'), 401);
    await refused(get('/api/economy/market', 'forged.token'), 401);
  });

  await t.test('http: other sites get no CORS permission', async () => {
    for (const [method, route] of [['GET', '/api/economy/market'], ['POST', '/matchmake/joinOrCreate/world'], ['OPTIONS', '/matchmake/joinOrCreate/world']]) {
      const r = await fetch(`http://127.0.0.1:${port}${route}`, { method, headers: { origin: 'http://other.test' } });
      assert.equal(r.headers.get('access-control-allow-origin'), null, `${method} ${route}`);
    }
  });

  await t.test('auth: production refuses to start without a strong AUTH_SECRET', async () => {
    for (const AUTH_SECRET of ['', 'short']) {
      const env = { ...process.env, NODE_ENV: 'production', AUTH_SECRET, PORT: '0' };
      // Not spawnSync: it would freeze the server in this process and let its idle connections expire.
      const err = await promisify(execFile)(process.execPath, ['dist-server/index.js'], { env, timeout: 10000 }).then(() => null, (e) => e);
      assert.ok(err, 'the server started'); assert.equal(err.signal, null);
      assert.match(err.stderr, /AUTH_SECRET/);
    }
  });

  await t.test('auth: register, login, one character per account, unique names', async () => {
    const body = { email: 'a@example.test', password: 'long enough' };
    await ok(post('/api/auth/register', undefined, body));
    await refused(post('/api/auth/register', undefined, body), 409);
    const { token } = await ok(post('/api/auth/login', undefined, body));
    const hero = { name: 'Độc Nhất', gender: 'female', weapon: 'Thương' };
    await refused(post('/api/auth/character', token, { ...hero, name: '<img src=x>' }));
    await ok(post('/api/auth/character', token, hero));
    await refused(post('/api/auth/character', token, { ...hero, name: 'Khác' }), 409);
    const own = await get('/api/auth/character', token); // the login form fills this in again after a logout
    assert.deepEqual([own.data.email, own.data.guest], [body.email, false]);
    const guest = await ok(post('/api/auth/guest'));
    await refused(post('/api/auth/character', guest.token, hero), 409);
    assert.equal((await get('/api/auth/character', guest.token)).data.email, null);
  });

  await t.test('market and auction: cancelling returns the item, an expired auction settles itself', async () => {
    const [a, b] = [await player({}, { inventory: { 'Linh Thảo': 2 } }), await player({ spirit_stones: 100 }, { inventory: {} })];
    const { listing } = await ok(a.post('/api/economy/market/list', { item: 'Linh Thảo', price: 10 }));
    await refused(b.post('/api/economy/market/cancel', { id: listing.id }), 403);
    await ok(a.post('/api/economy/market/cancel', { id: listing.id }));
    await refused(b.post('/api/economy/market/buy', { id: listing.id }), 404);
    assert.equal((await a.me()).state.inventory['Linh Thảo'], 2);
    const { auction } = await ok(a.post('/api/economy/auction/create', { item: 'Linh Thảo', startPrice: 10 }));
    await ok(b.post('/api/economy/auction/bid', { id: auction.id, amount: 40 }));
    await pool.query("update auctions set ends_at = now() - interval '1 minute' where id=$1", [auction.id]);
    await ok(b.get('/api/economy/auctions'));
    assert.equal((await b.me()).state.inventory['Linh Thảo'], 1);
    assert.equal((await b.me()).spirit_stones, 60);
  });

  await t.test('social: sect, guild and party', async () => {
    const [a, b] = [await player({ spirit_stones: 5000 }), await player({ spirit_stones: 100 })];
    await refused(a.post('/api/social/sect/join', { sect: 'Không có' }));
    const { guild } = await ok(a.post('/api/social/guild/create', { name: 'Bang Thử' }));
    await refused(a.post('/api/social/guild/create', { name: 'Bang Hai' }));
    await ok(b.post('/api/social/guild/join', { id: guild.id }));
    await ok(b.post('/api/social/guild/contribute'));
    assert.equal(Number((await pool.query('select fund from guilds where id=$1', [guild.id])).rows[0].fund), 20);
    assert.equal((await b.me()).spirit_stones, 80);
    await ok(b.post('/api/social/guild/leave'));
    const { party } = await ok(a.post('/api/social/party/create'));
    const others = await Promise.all([1, 2, 3, 4, 5, 6].map(() => player()));
    const joins = await Promise.all(others.map((p) => p.post('/api/social/party/join', { id: party.id })));
    assert.equal(joins.filter((r) => r.status === 200).length, 4, 'a party holds 5 including its leader');
  });

  await t.test('a member of a sect of the old world moves to the new one with the contribution', async () => {
    const a = await player();
    await pool.query(`update characters set state = state || '{"sect":"Luyện Hồn Tông","sectContribution":60,"inventory":{"Linh Thảo":2}}' where name=$1`, [a.name]);
    const { contribution, rank } = await ok(a.post('/api/social/sect/task'));
    assert.deepEqual([contribution, rank], [80, 'Nội môn']);
    assert.equal((await a.me()).state.sect, 'Huyền Âm Các');
    await refused(a.post('/api/social/sect/join', { sect: 'Luyện Hồn Tông' }));
  });

  await t.test('story and quests: the claimable flag flips with the goal and the server still refuses early claims', async () => {
    const a = await player(), story = async () => (await a.get('/api/progression/story')).data;
    const claim = () => a.post('/api/progression/story/claim');
    const grow = (path, value) => pool.query(`update characters set state = jsonb_set(state, $2, $3) where name=$1`, [a.name, path, JSON.stringify(value)]);
    // Each step: what reaches the goal of that chapter.
    const reach = [null, () => a.post('/api/social/sect/join', { sect: 'Thiên Phong Kiếm Các' }), () => grow('{stats,kills}', 5),
      () => pool.query('update characters set layer=3 where name=$1', [a.name]), () => grow('{stats,herbs}', 6), () => grow('{honor}', 100)];
    for (const [i, go] of reach.entries()) {
      let s = await story();
      assert.equal(s.chapter, i + 1); assert.ok(s.objective);
      if (go) {
        assert.equal(s.claimable, false, s.current); assert.ok(s.lack, s.current);
        await refused(claim());
        await go();
        s = await story();
      }
      assert.deepEqual([s.claimable, s.lack], [true, ''], s.current);
      await ok(claim());
    }
    const end = await story();
    assert.deepEqual([end.claimable, end.objective], [false, '']); assert.match(end.lack, /hoàn thành/);
    await refused(claim());

    const b = await player();
    await b.get('/api/extras/quests'); // starts the period
    await refused(b.post('/api/extras/quests/claim', { kind: 'daily' }));
    await pool.query(`update characters set state = jsonb_set(jsonb_set(state, '{stats,kills}', '5'), '{stats,herbs}', '3') where name=$1`, [b.name]);
    await ok(b.post('/api/extras/quests/claim', { kind: 'daily' }));
    await refused(b.post('/api/extras/quests/claim', { kind: 'daily' }));
  });

  await t.test('progression: story, Đạo Ảnh and tribulation limits', async () => {
    const a = await player({ spirit_stones: 200 });
    await ok(a.post('/api/progression/story/claim'));
    await refused(a.post('/api/progression/story/claim'));
    await refused(a.post('/api/progression/daoanh/unlock', { name: 'Thanh Lôi' })); // story only
    await ok(a.post('/api/progression/daoanh/unlock', { name: 'Tử Mị Nhi' }));
    await ok(a.post('/api/progression/daoanh/activate', { name: 'Tử Mị Nhi' }));
    assert.equal((await a.me()).spirit_stones, 200 + 50 - 160);
    await refused(a.post('/api/progression/tribulation'));
    const top = await player({ realm: 'Đại Thiên Tôn', cultivation: 1e6 });
    await refused(top.post('/api/progression/tribulation'));
  });

  await t.test('life and extras: garden, alchemy, gear, mounts, check-in, leaderboard', async () => {
    const a = await player({ spirit_stones: 100000 }, { inventory: { 'Linh Thảo': 50, 'Linh Ngư': 5 } });
    await ok(a.post('/api/life/cave/plant'));
    await refused(a.post('/api/life/cave/harvest'));
    await ok(a.post('/api/life/alchemy/craft', { pill: 'Ngưng Khí Đan' }));
    await ok(a.post('/api/life/alchemy/use', { pill: 'Ngưng Khí Đan' }));
    assert.equal((await a.me()).cultivation, 50);
    await ok(a.post('/api/life/beasts/feed'));
    await ok(a.post('/api/extras/equipment/enhance', { slot: 'weapon' }));
    await ok(a.post('/api/extras/checkin'));
    await refused(a.post('/api/extras/checkin'));
    const { mounts } = await ok(a.get('/api/extras/mounts'));
    await ok(a.post('/api/extras/mounts/buy', { name: Object.keys(mounts)[0] }));
    assert.ok((await ok(a.get('/api/extras/leaderboard'))).leaderboard.length > 0);
  });

  await t.test('room: realm and gear decide HP, and damage scales with the realm', async () => {
    const a = await player({ realm: 'Kết Đan', x: 1200, y: 650 });
    const { room, self } = await enter(a.token);
    assert.equal(self().maxHp, 288 + 2 * 80 + 20);
    const mob = () => [...room.state.monsters].find((m) => m.id === 'mob-0');
    room.send('skill', 'normal');
    await waitFor(() => !mob().alive, 'one hit kills a level 1 monster');
    await room.leave();
  });

  await t.test('room: dungeon keeps the return point, cleans up and survives a second login', async () => {
    const a = await player({ map: 'sea', x: 500, y: 500, realm: 'Toái Niết' });
    const one = await enter(a.token);
    one.room.send('dungeon', 'enter');
    await waitFor(() => one.mobs().length === 3, 'dungeon monsters');
    one.room.send('dungeon', 'enter');
    one.room.send('dungeon', 'chest');
    await waitFor(() => one.toasts.some((m) => m.includes('Còn 3 quái')), 'the chest stays shut');
    const two = await enter(a.token);
    assert.ok(two.self().map.startsWith('bicanh:'));
    assert.equal(two.mobs().length, 3);
    const target = () => two.mobs().find((m) => m.alive);
    await waitFor(async () => {
      const m = target(); if (!m) return true;
      if (Math.hypot(m.x - two.self().x, m.y - two.self().y) > 100) two.room.send('move', { x: m.x, y: m.y });
      else two.room.send('skill', 'normal');
      await sleep(40);
    }, 'dungeon cleared', 30000);
    two.room.send('dungeon', 'chest');
    await waitFor(async () => (await a.me()).state.inventory['Ngưng Khí Đan'] >= 3, 'the promised pills');
    two.room.send('dungeon', 'leave');
    await waitFor(() => two.self().map === 'sea' && two.mobs().length === 0, 'back at the entrance');
    two.room.send('dungeon', 'enter');
    await waitFor(() => two.toasts.some((m) => m.includes('đang hồi phục')), 'cooldown');
    await two.room.leave();
  });

  await t.test('room: PvP rewards one win per real opponent, guests give no honor', async () => {
    const [a, b] = [
      await player({ realm: 'Không Kiếp', x: 800, y: 620, spirit_stones: 0 }),
      await player({ x: 800, y: 620 }),
    ];
    const [{ room, self }, other, guest] = [await enter(a.token), await enter(b.token), await enter()];
    room.send('pvp', true); other.room.send('pvp', true);
    await waitFor(() => self().pvp && other.self().pvp, 'both real players in PvP');
    const winsAgainst = (target, name) => target.toasts.filter((m) => m.includes('thắng luận kiếm ' + name)).length;
    for (let i = 1; i <= 2; i++) while (winsAgainst(other, b.name) < i) { room.send('skill', 'normal'); await sleep(100); }
    assert.equal(self().honor, 20);
    assert.equal(self().spiritStones, 30);
    other.room.send('pvp', true); guest.room.send('pvp', true);
    await waitFor(() => !other.self().pvp && guest.self().pvp, 'guest enters PvP');
    while (winsAgainst(guest, guest.self().name) < 1) { room.send('skill', 'normal'); await sleep(100); }
    assert.equal(self().honor, 20, 'defeating a guest must not award honor');
    assert.equal(self().spiritStones, 30, 'defeating a guest must not award stones');
    assert.match(guest.self().name, /^Khách /);
    await room.leave(); await other.room.leave(); await guest.room.leave();
  });
});
