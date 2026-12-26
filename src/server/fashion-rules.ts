// Fashion (issue #54): looks only, never stats. Shared by server and client, no imports.

export const FASHION_SLOTS = { toc: 'Tóc', y: 'Y phục', dai: 'Đai', giay: 'Giày', vukhi: 'Vũ khí', canh: 'Cánh', quang: 'Hào quang', bao: 'Pháp bảo', dau: 'Dấu chân' } as const;
export type Slot = keyof typeof FASHION_SLOTS;
/** Where the picture comes from, told to the player: `new` drawn after the sheet of issue #54, `tint` a colour variant, `art` a sprite the game already had. */
export type Source = 'new' | 'tint' | 'art';
export type FashionItem = {
  slot: Slot; name: string; price: number; source: Source; rare?: boolean;
  ramp?: [number, number, number]; // dark, middle and light of the recoloured layer
  hem?: number; stars?: boolean; // robe only: colour of the border, specks of light in the cloth
  art?: string; tint?: number;
};

export const FASHION: Record<string, FashionItem> = {
  'toc-bac': { slot: 'toc', name: 'Bạch Phát', price: 60, source: 'tint', ramp: [0x5b6274, 0xb9c2d3, 0xffffff] },
  'toc-hong': { slot: 'toc', name: 'Xích Diễm Phát', price: 60, source: 'tint', ramp: [0x3a0f12, 0xa8322a, 0xff9a5c] },
  'toc-tim': { slot: 'toc', name: 'Tử Yên Phát', price: 60, source: 'tint', ramp: [0x241238, 0x6a4aa8, 0xc9b0f4] },
  'ngoc-quan': { slot: 'toc', name: 'Ngân Nguyệt Ngọc Quan', price: 400, source: 'new', rare: true, art: 'trang-suc/ngoc-quan' },
  'y-huyen': { slot: 'y', name: 'Huyền Kim Bào', price: 120, source: 'tint', ramp: [0x0d0c14, 0x2b2a3a, 0x67647c], hem: 0xe0b45a },
  'y-hong': { slot: 'y', name: 'Hồng Liên Bào', price: 120, source: 'tint', ramp: [0x3d0a12, 0xa62a2c, 0xef7a5c], hem: 0xf0c878 },
  'y-truc': { slot: 'y', name: 'Thanh Trúc Sam', price: 120, source: 'tint', ramp: [0x12302a, 0x3f8a68, 0xb9e6bf], hem: 0xe9f3d0 },
  'y-tinh': { slot: 'y', name: 'Tinh Hà Vũ Y', price: 600, source: 'tint', rare: true, ramp: [0x120e38, 0x3b3a94, 0x8f9cf0], hem: 0xcfe0ff, stars: true },
  'dai-kim': { slot: 'dai', name: 'Kim Long Đai', price: 50, source: 'tint', ramp: [0x4a2c0c, 0xc08a2e, 0xffe9a0] },
  'dai-hong': { slot: 'dai', name: 'Hồng Lăng', price: 50, source: 'tint', ramp: [0x400c14, 0xb52c34, 0xff9c8a] },
  'giay-van': { slot: 'giay', name: 'Bạch Vân Ngoa', price: 50, source: 'tint', ramp: [0x4e5568, 0xb4bccb, 0xffffff] },
  'giay-hoa': { slot: 'giay', name: 'Xích Vân Ngoa', price: 50, source: 'tint', ramp: [0x3a0d0d, 0xa4332a, 0xf2a072] },
  'kiem-ngoc': { slot: 'vukhi', name: 'Bạch Ngọc Kiếm', price: 300, source: 'new', art: 'trang-suc/bach-ngoc-kiem' },
  'thuong-lam': { slot: 'vukhi', name: 'Lam Tinh Thương', price: 150, source: 'art', art: 'weapon3-2' },
  'cung-dao': { slot: 'vukhi', name: 'Đào Hoa Cung', price: 150, source: 'art', art: 'weapon2-4' },
  'canh-bach': { slot: 'canh', name: 'Bạch Vũ Tiên Dực', price: 600, source: 'new', rare: true, tint: 0xffffff },
  'canh-hoa': { slot: 'canh', name: 'Phượng Diễm Dực', price: 450, source: 'tint', tint: 0xffa05a },
  'canh-tu': { slot: 'canh', name: 'Tử Tiêu Dực', price: 450, source: 'tint', tint: 0xb79cff },
  'quang-tien': { slot: 'quang', name: 'Tiên Văn Pháp Trận', price: 350, source: 'new', art: 'trang-suc/phap-tran', tint: 0xffffff },
  'quang-hoa': { slot: 'quang', name: 'Hỏa Văn Pháp Trận', price: 200, source: 'tint', art: 'trang-suc/phap-tran', tint: 0xff9a5a },
  'bao-chau': { slot: 'bao', name: 'Tinh Hoàn Linh Châu', price: 350, source: 'new', art: 'trang-suc/linh-chau' },
  'bao-dinh': { slot: 'bao', name: 'Tử Kim Đỉnh', price: 120, source: 'art', art: 'trang-suc/tu-kim-dinh' },
  'bao-lien': { slot: 'bao', name: 'Băng Tâm Liên', price: 150, source: 'art', art: 'trang-suc/bang-tam-lien' },
  'dau-lam': { slot: 'dau', name: 'Linh Tích', price: 150, source: 'new', tint: 0xffffff },
  'dau-hoa': { slot: 'dau', name: 'Hỏa Tích', price: 100, source: 'tint', tint: 0xff9a4a },
};

export type Worn = Partial<Record<Slot, string>>;
const SLOT_KEYS = Object.keys(FASHION_SLOTS) as Slot[];
const fits = (slot: Slot, id: unknown): id is string => typeof id === 'string' && Object.hasOwn(FASHION, id) && FASHION[id].slot === slot;

/** What everyone on the map receives, for example "y:y-hong,canh:canh-bach". Unknown ids are dropped. */
export const lookCode = (worn: Worn | undefined): string => SLOT_KEYS.filter(slot => fits(slot, worn?.[slot])).map(slot => `${slot}:${worn![slot]}`).join(',');
export function parseLook(code: string): Worn {
  const worn: Worn = {};
  for (const part of code ? code.split(',') : []) {
    const [slot, id] = part.split(':') as [Slot, string];
    if (Object.hasOwn(FASHION_SLOTS, slot) && fits(slot, id)) worn[slot] = id;
  }
  return worn;
}
/** The slots painted into the body itself. Hair to weapon share one texture, the rest are pictures around it. */
export const BODY_SLOTS: Slot[] = ['toc', 'y', 'dai', 'giay', 'vukhi'];
export const bodyCode = (code: string) => lookCode(Object.fromEntries(Object.entries(parseLook(code)).filter(([slot]) => BODY_SLOTS.includes(slot as Slot))));
/** The weapon already drawn on the default figures: a sword on his back, a fan in her hand. */
const DRAWN_WEAPON: Record<string, string> = { nam: 'Kiếm', 'nữ': 'Quạt' };
const HELD_SLOT = 'binhkhi:';
/** What is painted into the default figure: the clothes, then the weapon of the class unless the drawing itself or a fashion weapon shows one. */
export function figureCode(look: string, gender: string, weapon: string): string {
  const clothes = bodyCode(look);
  if (!weapon || DRAWN_WEAPON[gender] === weapon || parseLook(look).vukhi) return clothes;
  return [clothes, HELD_SLOT + weapon].filter(Boolean).join(',');
}
/** The class weapon inside a figureCode(). */
export const heldWeapon = (code: string): string | undefined => code.split(',').find(part => part.startsWith(HELD_SLOT))?.slice(HELD_SLOT.length);
export const isRare = (worn: Worn) => Object.values(worn).some(id => FASHION[id!].rare);
export type Items = Partial<Record<Slot, FashionItem>>;
export const itemsOf = (code: string): Items => Object.fromEntries(Object.entries(parseLook(code)).map(([slot, id]) => [slot, FASHION[id]]));
