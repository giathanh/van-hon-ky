import { Router } from 'express';
import { authMiddleware } from './auth.js';
import { Character, GameError, pick, spendStones, withMyCharacter } from './character.js';
import { REALMS } from './stats.js';
import { daoAnhName } from './dao-anh.js';
import { TOP_LAYER, tribulationNeed } from './rules.js';

export const progressionRouter = Router();
progressionRouter.use(authMiddleware);
/** Keyed by save id; dao-anh.ts holds the names on screen. price null = unlocked by the story, never for sale. */
export const DAO_ANH: Record<string, { daoThong: string; outfit: string; price: number | null }> = {
  'Lâm Nghịch': { daoThong: 'Cấm Chế', outfit: 'Thanh Sam Cấm Chế', price: 0 },
  'Uyển Nhi': { daoThong: 'Đan Đạo', outfit: 'Bạch Y Đan Sư', price: 0 },
  'Nam Cung Liệt': { daoThong: 'Hỏa Phượng Hỏa', outfit: 'Hỏa Diễm Trường Bào', price: null },
  'Điệp Vũ': { daoThong: 'Băng Tốc', outfit: 'Băng Lam Tiên Y', price: null },
  'Thanh Lôi': { daoThong: 'Lôi Sát', outfit: 'Lôi Văn Hắc Bào', price: null },
  'Thiên Cơ Tử': { daoThong: 'Nhân Quả', outfit: 'Thiên Cơ Đạo Bào', price: null },
  'Tử Mị Nhi': { daoThong: 'Mị Thuật', outfit: 'Tử Hà Tiên Y', price: 160 },
  'Bạch Kiếm Sinh': { daoThong: 'Tiên Kiếm', outfit: 'Bạch Y Kiếm Tiên', price: 180 },
  'Tuyết Vũ Dao': { daoThong: 'Tuyết Vũ', outfit: 'Tuyết Vũ Tiên Y', price: 220 },
  'Ảnh Vô Tung': { daoThong: 'Độn Thuật', outfit: 'Hắc Y Vô Tung', price: 260 },
  'Cự Nham': { daoThong: 'Cổ Thần', outfit: 'Cổ Thần Chiến Giáp', price: 300 },
  'Kim Giáp Hầu': { daoThong: 'Chiến Ý', outfit: 'Kim Giáp Chiến Hầu', price: 340 },
};
const atLeast = (have: number, need: number, unit: string) => (have >= need ? '' : `Còn thiếu ${need - have} ${unit}`);
/** `lack` says what is still missing, or '' when the reward may be claimed. */
const CHAPTERS: { name: string; objective: string; lack: (c: Character) => string; reward: number; unlock: string | null }[] = [
  { name: 'Sương Khẩu Thức Tỉnh', objective: 'Gặp người trong thôn', lack: () => '', reward: 50, unlock: null },
  { name: 'Lên Thiên Phong Sơn', objective: 'Bái nhập một tông môn ở mục Tông & bang', lack: (c) => (c.state.sect ? '' : 'Chưa bái nhập tông môn'), reward: 80, unlock: 'Nam Cung Liệt' },
  { name: 'Gió Cát Xích Sa', objective: 'Hạ 5 quái', lack: (c) => atLeast(c.state.stats.kills, 5, 'quái'), reward: 120, unlock: 'Thanh Lôi' },
  { name: 'Huyết Nham Luyện Thể', objective: 'Đạt Ngưng Khí tầng 3 hoặc đột phá Trúc Cơ',
    lack: (c) => (c.layer >= 3 || REALMS.indexOf(c.realm) > 0 ? '' : `Mới đạt ${c.realm} tầng ${c.layer}, cần tầng 3`), reward: 180, unlock: 'Thiên Cơ Tử' },
  { name: 'Bách Thảo Tĩnh Tâm', objective: 'Hái 6 Linh Thảo ở mục Hằng ngày', lack: (c) => atLeast(c.state.stats.herbs, 6, 'Linh Thảo'), reward: 250, unlock: 'Điệp Vũ' },
  { name: 'Thiên Công Hội Võ', objective: 'Đạt 100 chiến công từ PvP hoặc boss', lack: (c) => atLeast(c.state.honor || 0, 100, 'chiến công'), reward: 400, unlock: null },
];
progressionRouter.get('/story', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const chapter = c.state.story.chapter, ch = CHAPTERS[chapter - 1];
    const lack = ch ? ch.lack(c) : 'Đã hoàn thành toàn bộ chính tuyến';
    return {
      chapter, total: CHAPTERS.length, current: ch?.name ?? 'Hoàn thành', objective: ch?.objective ?? '', claimable: !lack, lack,
      daoAnh: c.state.daoAnh, activeDaoAnh: c.state.activeDaoAnh || 'Lâm Nghịch', catalog: DAO_ANH,
    };
  }));
});
progressionRouter.post('/story/claim', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const ch = CHAPTERS[c.state.story.chapter - 1];
    if (!ch) throw new GameError('Đã hoàn thành cốt truyện');
    const lack = ch.lack(c);
    if (lack) throw new GameError(`Chưa đạt mục tiêu chương ${ch.name}: ${lack}`);
    c.spirit_stones += ch.reward;
    c.cultivation += ch.reward;
    if (ch.unlock && !c.state.daoAnh.includes(ch.unlock)) c.state.daoAnh.push(ch.unlock);
    c.state.story.chapter++;
    return { completed: ch.name, reward: ch.reward, unlocked: ch.unlock && daoAnhName(ch.unlock), nextChapter: c.state.story.chapter };
  }));
});
progressionRouter.post('/daoanh/unlock', async (req, res) => {
  const name = req.body?.name;
  const info = pick(DAO_ANH, name, 'Đạo Ảnh');
  res.json(await withMyCharacter(req, (c) => {
    if (c.state.daoAnh.includes(name)) return { ok: true, already: true };
    if (info.price === null) throw new GameError('Đạo Ảnh này chỉ mở qua cốt truyện');
    spendStones(c, info.price);
    c.state.daoAnh.push(name);
    return { ok: true, daoAnh: c.state.daoAnh };
  }));
});
progressionRouter.post('/daoanh/activate', async (req, res) => {
  const name = req.body?.name;
  const info = pick(DAO_ANH, name, 'Đạo Ảnh');
  res.json(await withMyCharacter(req, (c) => {
    if (!c.state.daoAnh.includes(name)) throw new GameError('Chưa mở Đạo Ảnh này');
    c.state.activeDaoAnh = name;
    c.state.daoThong = info.daoThong;
    c.state.outfit = info.outfit;
    return { activeDaoAnh: name, daoThong: info.daoThong, outfit: info.outfit };
  }));
});
progressionRouter.post('/tribulation', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const idx = REALMS.indexOf(c.realm);
    if (idx < 0 || idx >= REALMS.length - 1) throw new GameError('Đã ở đỉnh cảnh giới');
    if (idx === REALMS.length - 2) throw new GameError('Muốn Đạp Thiên phải vượt đủ 9 cầu');
    if (idx === 0 && c.layer < TOP_LAYER) throw new GameError(`Ngưng Khí cần đủ ${TOP_LAYER} tầng (hiện ${c.layer})`);
    const need = tribulationNeed(idx);
    if (c.cultivation < need) throw new GameError(`Cần ${need} tu vi (hiện ${c.cultivation})`);
    let chance = 65;
    if ((c.state.inventory['Ngưng Khí Đan'] || 0) > 0) { c.state.inventory['Ngưng Khí Đan']--; chance = 85; }
    chance = Math.min(95, chance + (c.state.daoTam || 0));
    const roll = Math.random() * 100;
    const success = roll < chance;
    if (success) { c.realm = REALMS[idx + 1]; c.layer = 1; c.cultivation -= need; } else c.cultivation = Math.floor(c.cultivation * 0.7);
    return { success, realm: c.realm, chance, roll: Math.round(roll), cultivation: c.cultivation };
  }));
});
