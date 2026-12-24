// No Phaser import here: test/monster-tex.test.mjs loads this file directly.
// Whole words only: "Hồn" (soul) starts with "Hồ" (fox).
const REGULAR: [RegExp, string][] = [
  [/(^|\s)Thỏ(\s|$)/, 'mob-rabbit'],
  [/(^|\s)Hồ(\s|$)/, 'mob-fox'],
  [/(^|\s)Điệp(\s|$)/, 'mob-butterfly'],
  [/Chiến Hồn/, 'mob4-ghost-6'],
  [/Hồn Thú/, 'mob4-ghost-8'],
  [/Khôi Lỗi/, 'mob-element-4'],
  [/Hỏa Linh/, 'mob-element-0'],
];

/** Monsters whose region or name asks for one figure. Everyone else goes by the rules above, then by a hash of the name. */
const NAMED: Record<string, string> = {
  'Băng Điệp': 'mob3-snow-13', 'Hỏa Linh Thú': 'mob4-volcano-9', 'Huyết Ma': 'boss3-13',
  'Lôi Oa': 'mob-element-6', 'Văn Thú': 'mob3-sea-1', 'Hải Yêu': 'mob3-sea-6',
  'Hỏa Phượng Linh': 'boss4-2', 'Hỏa Kỳ Lân': 'mob4-volcano-3', 'Thủ Mộ Khôi Lỗi': 'mob4-volcano-1',
  'Băng Phượng': 'mob3-snow-2', 'Tuyết Linh Hồ': 'mob3-snow-9', 'Luyện Hồn Ma': 'boss3-5',
  'Yêu Linh': 'mob4-ghost-9', 'Thiên Cơ Khôi Lỗi': 'mob3-snow-3', 'Hồn Thú Vương': 'mob4-ghost-13',
  'Tinh Không Thú': 'boss3-14', 'Tinh Hà Vực Chiến Hồn': 'boss3-7', 'Nhiễm Vân Yêu Vương': 'boss4-4',
  'Giới Ngoại Ma': 'boss3-0', 'Thái Cổ Tinh Thú': 'boss3-3', 'Động Phủ Thủ Vệ': 'boss3-12',
  'Thượng Giới Chiến Hồn': 'boss4-8', 'Cổ Tộc Chiến Binh': 'mob4-desert-15', 'Đạp Thiên Thủ Vệ': 'boss2-10',
  'Thiên Đạo Hóa Thân': 'boss4-10', 'Cầu Linh': 'boss4-9', 'Thái Cổ Lôi Long': 'boss4-11',
  'Bí Cảnh Hồn Thú': 'mob4-ghost-8', 'Bí Cảnh Khôi Lỗi': 'mob-element-4', 'Tiên Khư Thủ Vệ': 'mob4-ghost-12',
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
