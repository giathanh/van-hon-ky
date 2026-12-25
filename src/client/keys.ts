// Keys, what they do and how the interface talks about them. No Phaser or DOM at load time: test/keys.test.mjs loads this file directly.

/** Phaser key name -> action. */
export const KEY_ACTIONS: Record<string, string> = { SPACE: 'normal', ONE: 'q', TWO: 'w', THREE: 'e', FOUR: 'r', G: 'artifact', H: 'pill', F: 'interact', V: 'outfit', X: 'meditate',
  T: 'farm', P: 'pvp', B: 'boss', C: 'char', J: 'keys', I: 'bag', E: 'bag', K: 'cultivate', L: 'quest', M: 'music', N: 'effects', Z: 'map', Y: 'market', U: 'mail', O: 'guild', Q: 'forms', ESC: 'escape' };

/** One line of the key list. Lines with `touch` also make up the guide on touch screens, under that name and without the key. */
export type KeyRow = { key: string; action?: string; text: string; touch?: string };
export const KEYS: KeyRow[] = [
  { key: 'W A S D', text: 'Di chuyển' }, { key: 'Chuột trái', text: 'Đi tới chỗ bấm trên bản đồ' },
  { key: 'Space', action: 'normal', text: 'Đánh thường' },
  { key: '1', action: 'q', text: 'Chiêu 1' }, { key: '2', action: 'w', text: 'Chiêu 2' }, { key: '3', action: 'e', text: 'Chiêu 3, hồi khí huyết' }, { key: '4', action: 'r', text: 'Tuyệt kỹ' },
  { key: 'G', action: 'artifact', text: 'Dùng pháp bảo' }, { key: 'H', action: 'pill', text: 'Dùng đan dược (Hồi Xuân Đan)' },
  { key: 'F', action: 'interact', text: 'Nói chuyện, sang bản đồ khác', touch: 'Nói chuyện, sang bản đồ khác' },
  { key: 'V', action: 'outfit', text: 'Đổi tạo hình', touch: 'Đổi tạo hình' },
  { key: 'X', action: 'meditate', text: 'Thiền định', touch: 'Thiền định' },
  { key: 'T', action: 'farm', text: 'Bật hoặc tắt treo máy đánh quái', touch: 'Treo máy đánh quái' },
  { key: 'P', action: 'pvp', text: 'Bật hoặc tắt PvP', touch: 'PvP' },
  { key: 'B', action: 'boss', text: 'Gọi boss thế giới', touch: 'Gọi boss thế giới' },
  { key: 'C', action: 'char', text: 'Nhân vật', touch: 'Nhân vật' },
  { key: 'I', action: 'bag', text: 'Túi đồ', touch: 'Túi đồ' }, { key: 'E', action: 'bag', text: 'Túi đồ' },
  { key: 'K', action: 'cultivate', text: 'Tu luyện', touch: 'Tu luyện' },
  { key: 'L', action: 'quest', text: 'Nhiệm vụ', touch: 'Nhiệm vụ' },
  { key: 'Z', action: 'map', text: 'Bản đồ lớn', touch: 'Bản đồ lớn' },
  { key: 'Y', action: 'market', text: 'Chợ và đấu giá' }, { key: 'U', action: 'mail', text: 'Thư & bạn' }, { key: 'O', action: 'guild', text: 'Tông & bang, tổ đội' }, { key: 'Q', action: 'forms', text: 'Đạo Ảnh' },
  { key: 'M', action: 'music', text: 'Bật hoặc tắt nhạc', touch: 'Nhạc' },
  { key: 'N', action: 'effects', text: 'Đổi mức hiệu ứng: tự động, đầy đủ, gọn', touch: 'Mức hiệu ứng' },
  { key: 'J', action: 'keys', text: 'Mở hoặc đóng Phím tắt' },
  { key: 'Esc', action: 'escape', text: 'Đóng bảng và hội thoại' },
];

const coarse = globalThis.matchMedia?.('(pointer:coarse)'); // the same query hud.css uses
export const isTouch = () => !!coarse?.matches;
/** Picks the wording for the device in hand. */
export const byDevice = (keyboard: string, touch: string) => (isTouch() ? touch : keyboard);
/** Runs now and again whenever the main pointer changes, as when a tablet gets a mouse. */
export function onDevice(draw: () => void) { draw(); coarse?.addEventListener('change', draw); }
