// Pure game rules shared by the room and the client HUD: no imports besides other pure modules.
import { REALMS } from './stats.js';

/** Weapon class (saved with the character) to skill names, taken from the fighting arts of a sect in docs/story/factions. Names only. */
export const SKILLS: Record<string, Record<string,string>> = {
  'Kiếm':{normal:'Lưu Vân Thứ',q:'Phong Hồi',w:'Tật Phong Hoàn',e:'Thanh Phong Bất Tuyệt',r:'Thập Tam Kiếm Ảnh'}, // Thiên Phong Kiếm Các
  'Đao':{normal:'Bán Nguyệt',q:'Cuồng Lang Đột',w:'Sa Bạo Trảm',e:'Huyết Nham Luyện Thể',r:'Huyết Nguyệt Đương Không'}, // Huyết Nham Đao Môn
  'Trượng':{normal:'Lạc Diệp',q:'Xuyên Huyệt',w:'Thanh Vụ',e:'Hồi Xuân Liên Châm',r:'Bách Mạch Quy Nguyên'}, // Thanh Hà Dược Cốc
  'Quyền':{normal:'Sơn Hoành',q:'Nham Tiết',w:'Sơn Băng',e:'Định Căn',r:'Thất Thủ Quy Nhất'}, // Huyền Thuẫn Tông
  'Cung':{normal:'Linh Tiễn',q:'Truy Hồn Tiễn',w:'Vạn Tiễn Tề Phát',e:'Phong Hành Thuật',r:'Xuyên Vân Thần Tiễn'}, // no sect: wandering archers
  'Quạt':{normal:'Loạn Huyền',q:'Đoạn Huyền',w:'Khấp Huyết Điệu',e:'Lưu Thủy',r:'Vọng Nguyệt'}, // Huyền Âm Các
  'Thương':{normal:'Phá Giáp Thứ',q:'Hồi Mã Thương',w:'Tuyết Lạc Liên Thứ',e:'Thiết Bích Trận',r:'Phá Quân Nhất Kích'}, // Phá Quân Thương Tông
  'Bút':{normal:'Tinh La',q:'Thiên La Võng',w:'Tử Môn',e:'Hưu Môn',r:'Bát Môn Kim Tỏa'} // Thiên Cơ Lâu
};
/** Base damage, spirit power spent and reach of each skill. `e` heals instead. Level and gear are added on the server. */
export const SKILL_STATS: Record<string, { damage: number; mp: number; range: number; heal?: number }> = {
  normal: { damage: 16, mp: 0, range: 190 }, q: { damage: 24, mp: 6, range: 190 }, w: { damage: 20, mp: 10, range: 190 }, e: { damage: 0, mp: 12, range: 0, heal: 25 }, r: { damage: 52, mp: 24, range: 260 },
};
export const COOLDOWN_MS: Record<string, number> = { normal: 450, q: 900, w: 1600, e: 5000, r: 9000, artifact: 5000 };
export const TOP_LAYER = 15; // layers of Ngưng Khí, the only realm that has them
export const LAYER_CULTIVATION = 120; // total cultivation needed per layer
export const tribulationNeed = (realmIndex: number) => (realmIndex + 1) * 500;

/** Enough layers and cultivation to attempt the tribulation. The last two realms have none. */
export function tribulationReady(realm: string, layer: number, cultivation: number): boolean {
  const index = REALMS.indexOf(realm);
  return index >= 0 && index < REALMS.length - 2 && (index > 0 || layer >= TOP_LAYER) && cultivation >= tribulationNeed(index);
}
/** On these maps anybody can be struck; elsewhere both sides must have PvP on. */
export const PVP_MAPS = ['battlefield', 'sea'];

/** What the character is working towards: `beads` out of TOP_LAYER for the ring, `goal` in words. */
export function realmProgress(realm: string, layer: number, cultivation: number): { beads: number; goal: string } {
  const index = REALMS.indexOf(realm);
  if (index < 0 || index === REALMS.length - 1) return { beads: TOP_LAYER, goal: 'Đỉnh cảnh giới' };
  if (index === REALMS.length - 2) return { beads: TOP_LAYER, goal: 'Vượt đủ 9 cầu' };
  if (index === 0 && layer < TOP_LAYER) {
    const part = cultivation / LAYER_CULTIVATION - (layer - 1);
    return { beads: layer - 1 + Math.max(0, Math.min(1, part)), goal: `${cultivation}/${layer * LAYER_CULTIVATION} tu vi` };
  }
  const need = tribulationNeed(index);
  if (cultivation >= need) return { beads: TOP_LAYER, goal: 'Đủ tu vi độ kiếp' };
  return { beads: index === 0 ? TOP_LAYER - 1 : TOP_LAYER * Math.max(0, cultivation) / need, goal: `${cultivation}/${need} tu vi` };
}

/** One season a week, the same for every player: gathering bonuses on the server, light and petals on the client. */
export const SEASONS = ['Xuân', 'Hạ', 'Thu', 'Đông'] as const;
export type Season = typeof SEASONS[number];
export const seasonAt = (ms: number): Season => SEASONS[Math.floor(ms / (7 * 86400_000)) % 4];
