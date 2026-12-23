// Regression tests for the review fixes.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { Client } from '@colyseus/sdk';
import { boot, sleep, waitFor } from './helpers.mjs';

const { player, ws, close } = await boot();
after(close);

async function enter(token) {
  const room = await new Client(ws).joinOrCreate('world', token ? { token } : { name: 'Khách thử' });
  const toasts = [];
  for (const type of ['vfx', 'chat', 'syncState']) room.onMessage(type, () => {});
  room.onMessage('toast', (m) => toasts.push(String(m)));
  const self = () => room.state?.players?.get(room.sessionId);
  await waitFor(self, 'join');
  return { room, self, toasts, mob: (id) => [...room.state.monsters].find((m) => m.id === id) };
}

test('review round 2', async (t) => {
  await t.test('boss rewards: area boss gives level-based reward only, world boss shares 600/300', async () => {
    // mob-8 (Huyết Ma) lv8 hp360 boss:true at battlefield (1250, 600)
    const a = await player({ realm: 'Không Kiếp', map: 'battlefield', x: 1250, y: 600, spirit_stones: 0, cultivation: 0 });
    const one = await enter(a.token);
    one.room.send('skill', 'normal');
    await waitFor(() => !one.mob('mob-8').alive, 'mob-8 killed');
    assert.equal(one.self().spiritStones, 8 * 8);
    assert.equal(one.self().cultivation, 25 + 8 * 10);
    assert.equal(one.self().honor, 10, 'area boss gives honor for solo chapter 6 progression');
    await one.room.leave();

    // world-boss lv18 hp2500 at sea (800, 500)
    const b = await player({ realm: 'Đạp Thiên', map: 'sea', x: 800, y: 500, spirit_stones: 0, cultivation: 0 });
    const two = await enter(b.token);
    two.room.send('worldBoss');
    await waitFor(() => two.mob('world-boss')?.alive, 'world-boss spawned');
    await waitFor(async () => {
      if (!two.mob('world-boss').alive) return true;
      two.room.send('skill', 'normal');
      await sleep(500);
      return !two.mob('world-boss').alive;
    }, 'world-boss killed', 15000);
    assert.equal(two.self().spiritStones, 18 * 8 + 600);
    assert.equal(two.self().cultivation, 25 + 18 * 10 + 300);
    assert.equal(two.self().honor, 30, 'world boss shares honor by damage');
    await two.room.leave();
  });

  await t.test('dungeon cooldown: leaving without opening chest still triggers cooldown', async () => {
    const a = await player({ map: 'sea', x: 500, y: 500 });
    const one = await enter(a.token);
    one.room.send('dungeon', 'enter');
    await waitFor(() => one.self().map.startsWith('bicanh:'), 'entered dungeon');
    one.room.send('dungeon', 'leave');
    await waitFor(() => one.self().map === 'sea', 'left dungeon');
    one.room.send('dungeon', 'enter');
    await waitFor(() => one.toasts.some((m) => m.includes('đang hồi phục')), 're-enter blocked by cooldown');
    await one.room.leave();
  });

  await t.test('title Đạo Tâm Kiên Định: achievable after completing all 4 hóa phàm experiences', async () => {
    const a = await player();
    for (const experience of ['Làm thợ điêu khắc', 'Mở quán trà', 'Dạy học sơn thôn', 'Ngắm tuyết hóa phàm']) {
      assert.equal((await a.post('/api/extras/cultivation/hoapham', { experience })).status, 200);
    }
    const claimed = await a.post('/api/extras/achievements/claim');
    assert.equal(claimed.status, 200);
    assert.equal(claimed.data.titles.includes('Đạo Tâm Kiên Định'), true);
  });

  await t.test('leaderboard: ranks higher realm above lower realm with more cultivation', async () => {
    const low = await player({ realm: 'Ngưng Khí', layer: 15, cultivation: 900_000 });
    const high = await player({ realm: 'Thiên Tôn', layer: 1, cultivation: 899_999 });
    const { status, data } = await high.get('/api/extras/leaderboard');
    assert.equal(status, 200);
    const names = data.leaderboard.map((row) => row.name);
    const highIdx = names.indexOf(high.name);
    const lowIdx = names.indexOf(low.name);
    assert.ok(highIdx >= 0 && lowIdx >= 0, `both should appear: ${names.join(', ')}`);
    assert.ok(highIdx < lowIdx, `expected ${high.name} (Thiên Tôn) before ${low.name} (Ngưng Khí)`);
  });

  await t.test('artifact equip: switches artifact and persists to DB', async () => {
    const a = await player();
    const one = await enter(a.token);
    one.room.send('equipArtifact', 'Phá Hồn Tiên');
    await waitFor(() => one.self().artifact === 'Phá Hồn Tiên', 'artifact updated in room');
    await waitFor(async () => (await a.me()).state.artifact === 'Phá Hồn Tiên', 'artifact saved to DB');
    await one.room.leave();
  });
});
