// No Phaser import here: test/monster-tex.test.mjs loads this file directly.
// Whole words only: "Hồn" (soul) starts with "Hồ" (fox).
const REGULAR: [RegExp, string][] = [
  [/(^|\s)Thỏ(\s|$)/, 'mob-rabbit'],
  [/(^|\s)Hồ(\s|$)/, 'mob-fox'],
  [/(^|\s)Điệp(\s|$)/, 'mob-butterfly'],
  [/Hồn Thú/, 'mob4-ghost-8'],
  [/Khôi Lỗi/, 'mob-element-4'],
];

/** Monsters whose region or name asks for one figure. Everyone else goes by the rules above, then by a hash of the name. */
const NAMED: Record<string, string> = {
  'Phong Điêu': 'mob-forest-8', 'Huyễn Điệp': 'mob-butterfly', 'Cuồng Lang Sa Mạc': 'mob4-desert-2',
  'Tàn Binh Cổ Thành': 'mob4-ghost-6', 'Sa Hạt': 'mob4-desert-0', 'Nham Giáp Quy': 'mob4-volcano-11',
  'Xích Nham Giải': 'mob4-volcano-13', 'Huyết Nham Tích': 'mob4-desert-12', 'Hỏa Tích Dịch': 'mob4-volcano-2',
  'Viêm Giác Câu': 'mob4-volcano-3', 'Địa Hỏa Khôi Lỗi': 'mob4-volcano-1', 'Sương Ưng': 'mob3-snow-7',
  'Tuyết Lang': 'mob3-snow-0', 'Băng Giáp Tượng': 'mob3-snow-14', 'U Hồn Quỷ Thị': 'mob4-ghost-9',
  'Thiên Cơ Khôi Lỗi': 'mob3-snow-3', 'Tà Tu Quỷ Thị': 'mob4-ghost-13', 'Mộng Giao': 'boss3-14',
  'Mộng Cốt Vương': 'boss3-7', 'Mộng Thủy Quái': 'boss4-4', 'Cốt Ma': 'boss2-4',
  'Cửu Đầu Mãng': 'boss3-3', 'Thủ Đài Thạch Linh': 'boss3-12', 'Thiết Bối Hùng': 'mob-forest-4',
  'Thanh Xà Đầm': 'mob3-forest-2', 'Lôi Vũ Ưng': 'mob-element-3', 'Cổ Hồn Thủ Vực': 'boss4-10',
  'Cửu Vĩ Tàn Hồn': 'mob4-ghost-15', 'Cổ Lôi Giao': 'boss4-11', 'Bí Cảnh Hồn Thú': 'mob4-ghost-8',
  'Bí Cảnh Khôi Lỗi': 'mob-element-4', 'Thạch Sư Thủ Môn': 'mob4-ghost-12',
};

/** Drawn size next to a person (0.34 is a grown-up): a rabbit reaches the knee, a fox the waist. */
const SMALL: Record<string, number> = { 'mob-rabbit': 0.2, 'mob-fox': 0.26 };
export const monsterScale = (key: string, boss: boolean) => boss ? 0.55 : Object.hasOwn(SMALL, key) ? SMALL[key] : 0.36;

export function monsterTexKey(m: { name?: string; boss?: boolean }): string {
  const name = String(m.name || '');
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  if (m.boss) return `boss2-${hash % 16}`;
  return REGULAR.find(([re]) => re.test(name))?.[1] ?? `mob-forest-${hash % 16}`;
}
