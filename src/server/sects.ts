// The sects a player can join. No imports: the server and the client both read this file.

/** In the order of docs/story/factions (SEC-01 to SEC-09). The name itself is saved in state.sect. */
export const SECTS = ['Thiên Phong Kiếm Các', 'Huyết Nham Đao Môn', 'Phá Quân Thương Tông', 'Thiên Công Lô Phủ', 'Vạn Linh Ngự Thú Cốc',
  'Huyền Thuẫn Tông', 'Thanh Hà Dược Cốc', 'Thiên Cơ Lâu', 'Huyền Âm Các'] as const;
export type Sect = typeof SECTS[number];

/** Names saved before the world became Vạn Hồn Vấn Đạo. Keep them: a character that has not logged in since still carries one. */
export const OLD_SECTS: Record<string, Sect> = {
  'Cửu Tiêu Tông': 'Thiên Phong Kiếm Các', 'Huyền Đạo Tông': 'Huyền Thuẫn Tông', 'Vân Thiên Tông': 'Thanh Hà Dược Cốc',
  'Luyện Hồn Tông': 'Huyền Âm Các', 'Thiên Cơ Tông': 'Thiên Cơ Lâu',
};

/** Today's name of a saved sect; an unknown one is kept as it is. */
export const currentSect = (saved: string): string => (Object.hasOwn(OLD_SECTS, saved) ? OLD_SECTS[saved] : saved);
