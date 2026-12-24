export const REALMS = ['Ngưng Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Anh Biến', 'Vấn Đỉnh', 'Âm Hư', 'Dương Thực', 'Khuy Niết', 'Tịnh Niết', 'Toái Niết', 'Không Niết', 'Không Linh', 'Không Huyền', 'Không Kiếp', 'Kim Tôn', 'Thiên Tôn', 'Đại Thiên Tôn', 'Đạp Thiên'];
export const BONUS_CAP = 120;
const BASE_SPEED = 240; // px per second
const VALID_YI_JING = ['Sinh Tử', 'Nhân Quả', 'Chân Giả', 'Luân Hồi', 'Sát Lục', 'Cấm Chế', 'Thời Gian', 'Không Gian'];
const VALID_ORIGINS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ', 'Lôi', 'Sinh Tử', 'Nhân Quả', 'Thái Sơ'];

const clamp = (value: unknown, max: number) => Math.max(0, Math.min(max, Math.floor(Number(value) || 0)));

export const TITLE_BONUSES: Record<string, { atk?: number; hp?: number; mp?: number }> = {
  'Sơ Nhập Tiên Đồ': { hp: 5 },
  'Trảm Yêu Giả': { atk: 3 },
  'Dược Sư': { mp: 10 },
  'Chiến Thần': { atk: 6 },
  'Đạo Tâm Kiên Định': { hp: 15, mp: 10 },
  'Cổ Thần Chi Thể': { hp: 30, atk: 3 },
  'Đạp Thiên Giả': { hp: 50, mp: 20, atk: 8 },
};

export function titleBonus(state: any): { atk: number; hp: number; mp: number } {
  const b = typeof state?.title === 'string' && Object.hasOwn(TITLE_BONUSES, state.title) ? TITLE_BONUSES[state.title] : undefined;
  return { atk: b?.atk ?? 0, hp: b?.hp ?? 0, mp: b?.mp ?? 0 };
}

export function beastBonus(state: any): { atk: number; hp: number } {
  if (!Array.isArray(state?.beasts) || !state?.activeBeast) return { atk: 0, hp: 0 };
  const beast = state.beasts.find((b: any) => b?.name === state.activeBeast);
  if (!beast) return { atk: 0, hp: 0 };
  const extraLv = Math.max(0, Math.min(20, Math.floor(Number(beast.level) || 1) - 1));
  const stageBonus = beast.stage === 'Tiến hóa' ? 8 : beast.stage === 'Trưởng thành' ? 4 : 0;
  return { atk: extraLv * 2 + stageBonus, hp: extraLv * 15 + stageBonus * 5 };
}

/** Bonus percent on monster kill rewards from guild level (above level 1). */
export const guildBonusPct = (guildLevel: number) => guildLevel > 1 ? Math.min(50, (Math.floor(guildLevel) - 1) * 5) : 0;

/** Bonus percent on monster kill rewards from party members on the same map. */
export const partyBonusPct = (sameMapCount: number) => sameMapCount > 1 ? Math.min(40, (Math.floor(sameMapCount) - 1) * 10) : 0;

/** Damage bonus from gear, yi jing, origins, body stars, active beast and title; computed on the server. */
export function computeBonus(state: any): number {
  let bonus = 0;
  for (const slot of ['weapon', 'armor', 'boots', 'ring']) {
    const item = state?.equipment?.[slot];
    bonus += clamp(item?.atk, BONUS_CAP) + clamp(item?.plus, 10);
  }
  if (VALID_YI_JING.includes(state?.yiJing)) bonus += 8;
  if (Array.isArray(state?.origins)) bonus += [...new Set(state.origins.filter((o: any) => VALID_ORIGINS.includes(o)))].slice(0, 3).length * 5;
  bonus += clamp(state?.bodyStar, 9) * 4;
  bonus += titleBonus(state).atk;
  bonus += beastBonus(state).atk;
  return Math.min(BONUS_CAP, bonus);
}

/** The single source of combat numbers for join, reload and breakthroughs. */
export function derivedStats(realm: string, layer: number, state: any) {
  const r = Math.max(0, REALMS.indexOf(realm));
  // Ngưng Khí grows 12 HP per layer up to 288; later realms continue from there with 80 each.
  const realmHp = r === 0 ? 120 + (layer - 1) * 12 : 288 + r * 80;
  const title = titleBonus(state);
  const beast = beastBonus(state);
  return {
    maxHp: realmHp + clamp(state?.equipment?.armor?.hp, 500) + clamp(state?.bodyStar, 9) * 50 + title.hp + beast.hp,
    maxMp: 80 + r * 40 + title.mp,
    power: r * 30 + layer * 2,
    bonus: computeBonus(state),
    speed: BASE_SPEED * (1 + (state?.activeMount ? 0.5 : 0) + (state?.activeWing ? 0.15 : 0)),
  };
}

/** The realm a monster of this level stands at: one level, one realm. */
export const realmOfLevel = (level: number) => REALMS[Math.max(0, Math.min(REALMS.length, Math.floor(level)) - 1)];
