// Lifts the limits in a copy of src/server: node test-server/patch.mjs <folder>. Run by the Dockerfile, never on the repo itself.
// Every pattern must match exactly once, so a change of the game fails here (and in test/test-server.test.mjs) instead of silently keeping a limit.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
if (!root || path.resolve(root) === path.resolve(import.meta.dirname, '../src/server') && !fs.existsSync(path.join(root, 'dev.ts'))) {
  throw new Error('Give a copy of src/server that already holds dev.ts');
}
function sub(file, ...pairs) {
  const at = path.join(root, file);
  let s = fs.readFileSync(at, 'utf8');
  for (const [old, now] of pairs) {
    const parts = s.split(old);
    if (parts.length !== 2) throw new Error(`${file}: expected 1 match, found ${parts.length - 1}. Update test-server/patch.mjs: ${JSON.stringify(old)}`);
    s = parts.join(now);
  }
  fs.writeFileSync(at, s);
}

// Skills: no spirit power, 450 ms apart. The client reads the same file, so the buttons agree.
sub('rules.ts',
  ['q: 900, w: 1600, e: 5000, r: 9000, artifact: 5000 }', 'q: 450, w: 450, e: 450, r: 450, artifact: 450 }'],
  ['damage: 24, mp: 6,', 'damage: 24, mp: 0,'], ['damage: 20, mp: 10,', 'damage: 20, mp: 0,'],
  ['damage: 0, mp: 12,', 'damage: 0, mp: 0,'], ['damage: 52, mp: 24,', 'damage: 52, mp: 0,']);
sub('auth.ts', ['if (++entry.count > max) throw', 'if (++entry.count > Infinity) throw']);
// Stones and items never run out, nothing has to wait.
sub('character.ts',
  ['!Object.hasOwn(c.state.inventory, item) || c.state.inventory[item] < n) {', 'false) {'],
  ['  c.state.inventory[item] -= n;\n', ''],
  ['  if (c.spirit_stones < cost) throw new GameError(`Không đủ linh thạch (cần ${cost})`);\n  c.spirit_stones -= cost;\n', ''],
  ['  c.state.cooldowns[action] = Date.now() + ms;\n', '']);
sub('social.ts', ['SECT_TASKS_PER_DAY = 20', 'SECT_TASKS_PER_DAY = 1e9']);
sub('extras.ts',
  ['MAIL_DAILY_STONE_CAP = 10_000', 'MAIL_DAILY_STONE_CAP = 1e9'],
  ["    if (last.last === today) throw new GameError('Đã điểm danh hôm nay');\n", ''],
  ["    if (q.claimed) throw new GameError('Đã nhận thưởng kỳ này');\n", ''],
  ['if (q.doneKills < q.kills || q.doneHerbs < q.herbs) {', 'if (false) {']);
sub('progression.ts', ['const lack = ch ? ch.lack(c) :', "const lack = ch ? '' :"], ['const lack = ch.lack(c);', "const lack: string = '';"]);
sub('life.ts', ['Date.now() + 30_000 }', 'Date.now() + 5_000 }'], ['readyInSeconds: 30', 'readyInSeconds: 5']);
sub('farm-rules.ts', ['const MINUTE = 60_000;', 'const MINUTE = 5_000;']);
sub('WorldRoom.ts',
  ['maxMessages: 5, windowMs', 'maxMessages: 1e9, windowMs'],
  ['WORLD_BOSS_COOLDOWN_MS = 10 * 60_000', 'WORLD_BOSS_COOLDOWN_MS = 0'],
  ['PVP_REWARD_COOLDOWN_MS = 10 * 60_000', 'PVP_REWARD_COOLDOWN_MS = 0'],
  ['DUNGEON_COOLDOWN_MS = 10 * 60_000', 'DUNGEON_COOLDOWN_MS = 0'],
  ['MOB_RESPAWN_MS = 12000', 'MOB_RESPAWN_MS = 3000'], ['BOSS_RESPAWN_MS = 60_000', 'BOSS_RESPAWN_MS = 5000'],
  ['export class WorldRoom extends', 'export const devRoom: { it?: any } = {};\nexport class WorldRoom extends'],
  ["import { verifyToken } from './auth.js';", "import { verifyToken } from './auth.js';\nimport { admits } from './dev.js';"],
  ['  maxClients = 200;\n', '  maxClients = 200;\n  static async onAuth(_token: string, _options: unknown, context: { headers: Headers }) { return admits(context.headers); }\n'],
  ['  onCreate() {\n', '  onCreate() {\n    devRoom.it = this;\n'],
  // Nobody dies unless /dev says so (god=0 or hp=0).
  ['  private defeat(sessionId: string, p: Player) {\n', '  private defeat(sessionId: string, p: Player) {\n    if ((p as any).god !== false) { p.hp = p.maxHp; return; }\n'],
  // No monster in reach: still play the effect, 150 px to the right.
  ["{ this.reply(client, skill, false, skillName + ': không có quái trong tầm'); return; }",
    '{ this.cooldowns.set(key, now); this.vfx(p.map, { skillName, skill, weapon: p.weapon, realm: p.realm, from: p.name, x: p.x, y: p.y, tx: p.x + 150, ty: p.y }); return; }']);
sub('index.ts',
  ["import { farmRouter } from './farm.js';", "import { farmRouter } from './farm.js';\nimport { dev, gate } from './dev.js';"],
  ['const app = express();', 'const app = express();\napp.use(gate);'],
  ["app.get('/health'", "app.get('/dev', dev);\napp.get('/health'"]);
