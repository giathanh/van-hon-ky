// How a skill looks at each realm (issue #53). Numbers only, no Phaser import: test/skill-tiers.test.mjs loads this file directly.

/** 0 Ngưng Khí, 1 Trúc Cơ, 2 Kết Đan, 3 Nguyên Anh, 4 Hóa Thần and every realm above. Monsters send no realm and stay at 0. */
export type Tier = 0 | 1 | 2 | 3 | 4;
const TIERS: Record<string, Tier> = { 'Ngưng Khí': 0, 'Trúc Cơ': 1, 'Kết Đan': 2, 'Nguyên Anh': 3 };
export const tierOf = (realm?: string): Tier => (!realm ? 0 : Object.hasOwn(TIERS, realm) ? TIERS[realm] : 4);

export type Element = 'hoa' | 'bang' | 'loi' | 'moc';
/** `main` colours the light, `pale` its core. Slightly warm, so they sit in the same palette as the maps. */
export const ELEMENTS: Record<Element, { main: number; pale: number }> = {
  hoa: { main: 0xff6a2c, pale: 0xffe2a8 },
  bang: { main: 0x4fb0f5, pale: 0xeaf8ff },
  loi: { main: 0x9a6cf5, pale: 0xf0e4ff },
  moc: { main: 0x5fc457, pale: 0xf0fbc8 },
};
const WEAPON_ELEMENT: Record<string, Element> = { 'Kiếm': 'bang', 'Đao': 'hoa', 'Trượng': 'bang', 'Quyền': 'hoa', 'Cung': 'moc', 'Quạt': 'moc', 'Thương': 'loi', 'Bút': 'loi' };
export const elementOf = (weapon: string): Element => (Object.hasOwn(WEAPON_ELEMENT, weapon) ? WEAPON_ELEMENT[weapon] : 'hoa');

/** The layers one cast draws. A size of 0 means the layer is not drawn. */
export type Plan = {
  tier: Tier;
  scale: number; // slash and hit art
  ring: number; // radius of the formation under the feet, px
  phantoms: number; // shapes of the weapon that hang in the air, then fly at the target
  sigil: boolean;
  spirit: number; // height of the nascent-soul figure behind the caster, px
  domain: number; // half width of the ground the domain covers, px
  rocks: number; bolts: number; trail: boolean;
};
/** Light skills never use the largest layers, or ordinary fighting would hide the monsters. */
const HIGHEST: Record<string, Tier> = { normal: 1, q: 2, w: 3, e: 3, artifact: 2, r: 4 };

export function planFor(skill: string, realm: string | undefined, lean = false, mine = true): Plan {
  const own = tierOf(realm), tier = Math.min(own, Object.hasOwn(HIGHEST, skill) ? HIGHEST[skill] : 0) as Tier, ult = skill === 'r';
  const plan: Plan = {
    tier,
    scale: ult ? [0.55, 0.68, 0.8, 0.62, 0.68][tier] : // smaller again once the nascent soul carries the scene
      0.8 + tier * 0.12,
    ring: tier < 1 ? 0 : 44 + tier * 14 + (ult ? 12 : 0),
    phantoms: tier < 2 || skill === 'e' ? 0 : ult ? 3 + tier * 2 : 1 + tier,
    sigil: tier >= 2,
    spirit: tier < 3 ? 0 : ult ? 210 + (tier - 3) * 60 : 140,
    domain: tier < 4 ? 0 : 330,
    rocks: tier < 4 ? 0 : 12, bolts: tier < 4 ? 0 : 4, trail: true,
  };
  if (!lean) return plan;
  // Reduced: what tells the realm stays on the player's own casts, everyone else keeps the ring only.
  return { ...plan, trail: false, rocks: 0, bolts: 0, domain: mine ? plan.domain : 0, spirit: mine ? plan.spirit : 0,
    sigil: mine && plan.sigil, phantoms: mine ? Math.min(plan.phantoms, 3) : 0 };
}

export type Level = 'auto' | 'full' | 'lean';
export const LEVELS: { id: Level; name: string }[] = [{ id: 'auto', name: 'tự động' }, { id: 'full', name: 'đầy đủ' }, { id: 'lean', name: 'gọn' }];

const CROWD = 8, SLOW_FPS = 40, HOLD_MS = 4000;
/** Decides when "auto" turns effects down: many casts by others within a second, or a low frame rate. Holds for a while so it does not flicker. */
export class EffectBudget {
  private casts: number[] = [];
  private until = -1;
  level: Level;
  constructor(level: Level = 'auto') { this.level = level; }
  /** Call once per cast. Returns true when that cast should be drawn reduced. */
  lean(now: number, fps: number, mine: boolean): boolean {
    this.casts = this.casts.filter(t => now - t < 1000);
    if (!mine) this.casts.push(now);
    if (this.casts.length > CROWD || fps < SLOW_FPS) this.until = now + HOLD_MS;
    return this.level === 'lean' || (this.level === 'auto' && now < this.until);
  }
}

/** Boss warning: seconds left as shown in the middle of the zone, and the beat that matches one round of the charge pose. */
export const WARN_BEAT_MS = 330;
export const secondsLeft = (ms: number) => Math.max(1, Math.ceil(ms / 1000));
/** What the screen leaves for a boss warning, in map pixels: the top of the view and the first line that is clear of the boss bar. */
export type WarnRoom = { top: number; clear: number };
/** Height of the warning's title: above the zone, or just below the boss bar while the zone reaches the screen but its top does not. */
export const warnTitleY = (y: number, radius: number, { top, clear }: WarnRoom) => y + radius > top ? Math.max(y - radius - 20, clear) : y - radius - 20;
