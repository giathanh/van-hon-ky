// Names shown for the 12 Đạo Ảnh. No imports: the server and the client both read this file.

/** Key: the id kept in every character's save (state.daoAnh, state.activeDaoAnh), so it must never change. Value: the name on screen. */
export const DAO_ANH_NAMES = {
  'Lâm Nghịch': 'Tần Mặc', 'Uyển Nhi': 'Tiêu Chiêu Nguyệt', 'Nam Cung Liệt': 'Hạ Hầu Liệt', 'Điệp Vũ': 'Lạc Thanh Y',
  'Thanh Lôi': 'Tô Vấn', 'Thiên Cơ Tử': 'Vân Hạc', 'Tử Mị Nhi': 'Tịch Dao', 'Bạch Kiếm Sinh': 'Lạc Kinh Hồng',
  'Tuyết Vũ Dao': 'Cầm Vân Khanh', 'Ảnh Vô Tung': 'Ách', 'Cự Nham': 'Hạ Hầu Trấn', 'Kim Giáp Hầu': 'Mạnh Kình',
} as const satisfies Record<string, string>;

/** `id` is a save key; an unknown one is shown as it is. */
export const daoAnhName = (id: string): string => (Object.hasOwn(DAO_ANH_NAMES, id) ? DAO_ANH_NAMES[id as keyof typeof DAO_ANH_NAMES] : id);
