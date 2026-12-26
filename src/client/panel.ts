// Panel behind the "Nhiều hơn" grid and the menu bar: plain lists and buttons over the REST API.
// Every value goes through textContent, because names, mails and listings are typed by other players.

import { hudIcon, weaponIcons } from './hud';
import { KEYS, byDevice, isTouch, onDevice, type KeyRow } from './keys';
import { keepFocus } from './keep-focus';
import { forgetTrying, renderWardrobe, type Wardrobe } from './fashion-panel';
import { AUTO_SKILLS, HEAL_STEPS, PILL_STEPS, loadSettings, saveSettings, type Settings } from './auto-farm';
import { SKILLS } from '../server/rules';
import { daoAnhName } from '../server/dao-anh';
import { SECTS, currentSect } from '../server/sects';
import { FARM_ART, ITEM_ART } from './farm-art';
import { ANIMALS, CROPS, FARM_PRICES, FERTILIZE_COST, MILK_TASK_GOAL, MILK_TASK_REWARD, PEN_SIZE, PLOTS, animalSellValue, beastStage, cropStage, expandCost, todayKey, type Farm } from '../server/farm-rules';

/** `act` sends a room message instead of calling the API. `quiet` is a secondary button, `on` marks the choice already taken,
 *  `run` stays on this machine; it returns true when the list has to be drawn again.
 *  `off` disables it and `why` tells the player what is missing. Set `off` only when the data at hand proves the server would refuse. */
type Action = { label: string; body?: Record<string, unknown>; quiet?: boolean; on?: boolean; off?: boolean; why?: string }
  & ({ path: string; act?: undefined; run?: undefined } | { path?: undefined; act: [string, string?]; run?: undefined } | { path?: undefined; act?: undefined; run: (press: (action: string) => void) => boolean | void });
type Field = { name: string; label: string; type?: 'number' | 'email' | 'password'; options?: string[]; optional?: boolean };
type Item = { name: string; icon: string; badge?: string; text: string; empty?: boolean; actions?: Action[] };
/** One thing in the panel. `half` cards sit two to a line; `chips` are the choices under the text. */
type Card = { title: string; text?: string; icon?: string; tag?: string; on?: boolean; half?: boolean; meters?: [label: string, have: number, need: number][]; chips?: Action[]; actions?: Action[] };
type Row =
  | { bag: Record<string, Item[]> }
  | { keys: KeyRow[] }
  | { wardrobe: Wardrobe }
  | { head: string; note?: string }
  | { rank: number; title: string; text: string; value: string; on?: boolean }
  | Card
  | { form: string; path: string; fields: Field[]; submit: string };

/** These three have their own button on the menu bar, so the "Nhiều hơn" grid leaves them out. */
const ON_BAR = ['Nhiệm vụ', 'Tu luyện', 'Túi đồ'];
const MENU_ART = import.meta.glob<string>('./menu/*.webp', { eager: true, query: '?url', import: 'default' }); // made by design/anh-hud.py
const MENU_ICONS: Record<string, string> = { 'Hằng ngày': 'hang-ngay', 'Động phủ': 'dong-phu', 'Nông trại': 'nong-trai', 'Đạo Ảnh': 'dao-anh', 'Thời trang': 'thoi-trang', 'Thú cưỡi': 'thu-cuoi', 'Chợ': 'cho',
  'Thư & bạn': 'thu-ban', 'Tông & bang': 'tong-bang', 'Xếp hạng': 'xep-hang', 'Treo máy': 'treo-may', 'Phím tắt': 'phim-tat', 'Tài khoản': 'tai-khoan' };

const auth = () => (window as any).__auth as { token?: string } | undefined;
/** Receives the outcome of an action: what was pressed, what came of it, and whether it worked. */
export type Report = (label: string, text: string, ok: boolean) => void;
/** Who asked for an action and where the outcome goes. */
export type Ask = { label: string; report: Report };
/** For actions pressed on the HUD, outside the panel. */
export const logReport: Report = (label, text) => (window as any).__sysLog?.(`${label}: ${text}`);

export async function call(method: 'GET' | 'POST', path: string, body?: unknown): Promise<any> {
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (auth()?.token ?? '') },
    body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Máy chủ báo lỗi ${res.status}`);
  return data;
}
const get = (path: string) => call('GET', path);
export const me = async () => (await get('/auth/character')).character;

const SLOTS: Record<string, string> = { weapon: 'Vũ khí', armor: 'Giáp', boots: 'Giày', ring: 'Nhẫn' };
const CRAFT_NAMES: Record<string, string> = { weapon: 'Tiên Kiếm', armor: 'Tiên Giáp', boots: 'Đạp Vân Ngoa', ring: 'Tụ Linh Giới' };
const ICONS: Record<string, string> = { 'Linh Thảo': 'item4-2', 'Linh Ngư': 'item4-5', 'Thú Cốt': 'item4-6', 'Hồi Xuân Đan': 'item4-0', 'Ngưng Khí Đan': 'item4-1',
  'Trúc Cơ Đan': 'item2-1', 'Kết Đan Hoàn': 'item2-0', 'Nguyên Anh Đan': 'item3-0' };
const SOURCES: Record<string, string> = { 'Linh Thảo': 'Dùng để luyện đan và rèn đồ. Hái ở mục Hằng ngày.', 'Linh Ngư': 'Dùng để luyện đan. Câu ở mục Hằng ngày.', 'Thú Cốt': 'Dùng để luyện Cổ Thần thể. Cứ hạ 3 quái được 1.' };
const YI_JING = ['Sinh Tử', 'Nhân Quả', 'Chân Giả', 'Luân Hồi', 'Sát Lục', 'Cấm Chế', 'Thời Gian', 'Không Gian'];
const ORIGINS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ', 'Lôi', 'Sinh Tử', 'Nhân Quả', 'Thái Sơ'];
const HOA_PHAM = ['Làm thợ điêu khắc', 'Mở quán trà', 'Dạy học sơn thôn', 'Ngắm tuyết hóa phàm'];
const ARTIFACTS = ['Nghịch Mệnh Châu', 'Phá Hồn Tiên', 'Phong Tiên Ấn'];
/** Gear looks better at +4 and again at +8. */
const GEAR: Record<string, string[]> = { armor: ['armor4-2', 'armor2-3', 'armor3-3'], boots: ['armor3-4', 'armor4-4', 'armor2-4'], ring: ['armor3-8', 'armor4-10', 'armor3-10'] };
const gearIcon = (slot: string, plus = 0) => GEAR[slot][plus >= 8 ? 2 : plus >= 4 ? 1 : 0];
const BEAST_ICONS: Record<string, string> = { 'Văn Thú': 'beast4-5', 'Lôi Oa': 'beast2-11' };
const BAR_ICONS: Record<string, string> = { 'Nhiệm vụ': 'ui4-10', 'Tu luyện': 'ui4-5', 'Túi đồ': 'ui4-7' };
const BEASTS: Record<string, string> = { 'Bò': 'bo', 'Gà': 'ga', 'Heo': 'heo', 'Dê': 'de' };
const menuArt = (name: string) => MENU_ART[`./menu/${MENU_ICONS[name]}.webp`];
const itemIcon = (name: string) => ICONS[name] ?? ITEM_ART[name] ?? 'item4-10';

const TABS: Record<string, () => Promise<Row[]>> = {
  'Nhiệm vụ': async () => {
    const [q, story, c] = await Promise.all([get('/extras/quests'), get('/progression/story'), me()]);
    const quest = (title: string, kind: 'daily' | 'weekly'): Row => {
      const x = q[kind];
      const lacks = ([[x.kills - x.doneKills, 'quái'], [x.herbs - x.doneHerbs, 'Linh Thảo']] as [number, string][]).filter(([n]) => n > 0).map(([n, unit]) => `${n} ${unit}`), done = !lacks.length;
      return { title, icon: 'ui4-10', tag: x.claimed ? 'Đã nhận' : done ? 'Hoàn thành' : undefined, on: done && !x.claimed,
        text: `Thưởng ${x.reward} Linh Thạch và ${x.reward} tu vi.`,
        meters: [['Hạ quái', x.doneKills, x.kills], ['Linh Thảo', x.doneHerbs, x.herbs]],
        actions: x.claimed ? [] : [{ label: 'Nhận thưởng', path: '/extras/quests/claim', body: { kind }, off: !done, why: `Còn thiếu ${lacks.join(' và ')}` }] };
    };
    return [
      { title: 'Chính tuyến', icon: 'item4-10', text: story.objective ? `${story.current}. Mục tiêu: ${story.objective}.` : story.current, meters: [['Chương', story.chapter, story.total]],
        actions: [{ label: 'Nhận thưởng chương', path: '/progression/story/claim', off: !story.claimable, why: story.lack }] },
      { head: 'Định kỳ' },
      { title: 'Điểm danh', icon: 'ui4-7', text: 'Mỗi ngày một lần. Đi liền nhiều ngày, thưởng càng lớn (tối đa 7).', actions: [{ label: 'Điểm danh', path: '/extras/checkin' }] },
      quest('Nhiệm vụ ngày', 'daily'), quest('Nhiệm vụ tuần', 'weekly'),
      c.state.sect ? { title: 'Nhiệm vụ tông môn', icon: 'ui4-3', text: `Nộp 2 Linh Thảo cho ${currentSect(c.state.sect)}.`, actions: [{ label: 'Nộp', path: '/social/sect/task' }] }
        : { title: 'Nhiệm vụ tông môn', icon: 'ui4-3', tag: 'Chưa mở', text: 'Bái nhập tông môn ở mục Tông & bang để mở.' },
    ];
  },
  'Hằng ngày': async () => {
    const c = await me(), have: Record<string, number> = c.state.inventory ?? {};
    return [
      { head: 'Thu thập', note: 'chờ 5 giây mỗi lần' },
      { half: true, title: 'Câu cá', icon: 'item4-5', text: `Linh Ngư, đang có ${have['Linh Ngư'] ?? 0}`, actions: [{ label: 'Thả câu', path: '/extras/gather/fish' }] },
      { half: true, title: 'Hái linh thảo', icon: 'item4-2', text: `Linh Thảo, đang có ${have['Linh Thảo'] ?? 0}`, actions: [{ label: 'Hái', path: '/extras/gather/herb' }] },
      { head: 'Phiêu lưu' },
      { title: 'Kỳ ngộ', icon: 'item4-10', text: 'Nhận tu vi, có khi thêm Linh Thạch. Chờ 60 giây.', actions: [{ label: 'Tìm kỳ ngộ', path: '/extras/cultivation/encounter' }] },
      { title: 'Bí cảnh', icon: 'ui2-2', text: 'Chờ 10 phút kể từ khi vào.', actions: [
        { label: 'Vào', act: ['dungeon', 'enter'] }, { label: 'Mở rương', act: ['dungeon', 'chest'], quiet: true }, { label: 'Rời', act: ['dungeon', 'leave'], quiet: true }] },
      { head: 'Thành tựu' },
      { title: c.state.title || 'Chưa đeo danh hiệu', icon: 'ui4-3', text: 'Danh hiệu tăng chỉ số khi đeo.',
        chips: (c.state.titles ?? []).map((title: string) => ({ label: title, path: '/extras/achievements/wear', body: { title }, on: title === c.state.title })),
        actions: [{ label: 'Nhận thành tựu', path: '/extras/achievements/claim' }] },
    ];
  },
  'Tu luyện': async () => {
    const c = await me();
    const origins: string[] = c.state.origins ?? [];
    const artifact = c.state.artifact || ARTIFACTS[0];
    const done: string[] = c.state.hoaPhamDone ?? [];
    return [
      { title: `${c.realm}, tầng ${c.layer}`, icon: 'ui4-5', text: `Tu vi ${c.cultivation.toLocaleString('vi')}`, actions: [{ label: 'Độ thiên kiếp', path: '/progression/tribulation' }] },
      { head: 'Rèn luyện' },
      { title: 'Cổ Thần thể', icon: 'item4-6', text: 'Mỗi lần luyện cần 2 Thú Cốt.', meters: [['Sao', c.state.bodyStar || 0, 9]], actions: [{ label: 'Luyện thể', path: '/extras/cultivation/body' }] },
      { title: 'Cầu Đạp Thiên', icon: 'ui4-3', meters: [['Cầu', c.state.bridge || 0, 9]], actions: [{ label: 'Vượt cầu', path: '/extras/cultivation/bridge' }] },
      { head: 'Đạo pháp' },
      { title: byDevice('Pháp bảo (G)', 'Pháp bảo'), icon: 'icon-ding', chips: ARTIFACTS.map(name => ({ label: name, act: ['equipArtifact', name], on: name === artifact })) },
      { title: 'Ý Cảnh', text: c.state.yiJing ? undefined : 'Chưa chọn', chips: YI_JING.map(name => ({ label: name, path: '/extras/cultivation/yijing', body: { name }, on: name === c.state.yiJing })) },
      { title: 'Bản Nguyên', tag: `${origins.length}/3`, text: 'Chọn tối đa 3, bấm lại để bỏ.',
        chips: ORIGINS.map(name => ({ label: name, path: '/extras/cultivation/origin', body: { name }, on: origins.includes(name) })) },
      { title: 'Hóa phàm', text: 'Mỗi trải nghiệm một lần.', tag: `${done.length}/${HOA_PHAM.length}`,
        chips: HOA_PHAM.map(experience => ({ label: experience, path: '/extras/cultivation/hoapham', body: { experience }, on: done.includes(experience), off: done.includes(experience) })) },
    ];
  },
  'Túi đồ': async () => {
    const [c, r] = await Promise.all([me(), get('/life/alchemy/recipes')]);
    const have: Record<string, number> = c.state.inventory ?? {};
    const effect = (pill: string) => r.recipes[pill].cultivation ? `Tăng ${r.recipes[pill].cultivation} tu vi.` : byDevice('Hồi đầy khí huyết, dùng nhanh bằng phím H.', 'Hồi đầy khí huyết, dùng nhanh bằng ô đan dược cạnh hàng chiêu.');
    return [{ bag: {
      'Vật phẩm': Object.entries(have).filter(([, n]) => n > 0).map(([name, n]) => ({
        name, icon: itemIcon(name), badge: String(n), text: r.recipes[name] ? effect(name) : SOURCES[name] ?? (FARM_PRICES[name] ? `Nông sản, bán ${FARM_PRICES[name]} Linh Thạch mỗi cái ở mục Nông trại.` : 'Mua bán được ở mục Chợ.'),
        actions: r.recipes[name] ? [{ label: 'Dùng', path: '/life/alchemy/use', body: { pill: name } }] : [] })),
      'Trang bị': Object.entries(SLOTS).map(([slot, label]) => {
        const item = c.state.equipment?.[slot];
        const canCraft = !item || item.name !== CRAFT_NAMES[slot];
        const stats = [item?.atk ? `+${item.atk} công` : '', item?.hp ? `+${item.hp} HP` : ''].filter(Boolean).join(', ');
        const actions: Action[] = [];
        if (item && item.plus < 10) actions.push({ label: 'Cường hóa', path: '/extras/equipment/enhance', body: { slot } });
        if (canCraft) actions.push({ label: 'Rèn', path: '/extras/equipment/craft', body: { slot } });
        const desc = item
          ? `${item.grade || label}${stats ? ` (${stats})` : ''}.${item.plus < 10 ? ` Cường hóa: ${(item.plus + 1) * 50} LT.` : ' Đã tối đa +10.'}`
          : '';
        const craftHint = canCraft ? ` Rèn ${CRAFT_NAMES[slot]}: 100 LT, 3 Linh Thảo${item?.plus ? ' (đặt lại +0)' : ''}.` : '';
        return { name: item?.name ?? `Chưa có ${label.toLowerCase()}`, icon: slot === 'weapon' ? weaponIcons(c.weapon)[item?.plus >= 8 ? 2 : item?.plus >= 4 ? 1 : 0] : gearIcon(slot, item?.plus), empty: !item, badge: item && `+${item.plus}`,
          text: (desc + craftHint).trim(), actions };
      }),
      'Luyện đan': Object.entries<any>(r.recipes).map(([name, x]) => {
        const lacks = [['Linh Thảo', x.herbs], ['Linh Ngư', x.fish]].filter(([k, n]) => (have[k] ?? 0) < n).map(([k, n]) => `${n - (have[k] ?? 0)} ${k}`);
        return { name, icon: ICONS[name] ?? 'item4-10', empty: lacks.length > 0,
          text: `${effect(name)} Cần ${x.herbs} Linh Thảo${x.fish ? ` và ${x.fish} Linh Ngư` : ''}. ${lacks.length ? '' : 'Đủ nguyên liệu.'}`.trim(),
          actions: [{ label: 'Luyện', path: '/life/alchemy/craft', body: { pill: name }, off: lacks.length > 0, why: `Còn thiếu ${lacks.join(' và ')}` }] };
      }),
    } }];
  },
  'Động phủ': async () => {
    const [b, c] = await Promise.all([get('/life/beasts'), me()]);
    const plots: any[] = c.state.cave.plots;
    return [
      { title: `Dược viên cấp ${c.state.cave.level}`, icon: 'item4-2',
        meters: [['Đang trồng', plots.filter(Boolean).length, plots.length], ['Đã chín', plots.filter(p => p && p.readyAt <= Date.now()).length, plots.length]],
        actions: [{ label: 'Trồng (10 LT)', path: '/life/cave/plant' }, { label: 'Thu hoạch', path: '/life/cave/harvest' },
          { label: `Nâng cấp (${c.state.cave.level * 100} LT)`, path: '/life/cave/upgrade', quiet: true }] },
      { head: 'Linh thú' },
      ...b.beasts.map((x: any): Row => {
        const extraLv = Math.max(0, (x.level || 1) - 1);
        const stageAtk = x.stage === 'Tiến hóa' ? 8 : x.stage === 'Trưởng thành' ? 4 : 0;
        const atk = extraLv * 2 + stageAtk, hp = extraLv * 15 + stageAtk * 5, active = x.name === b.activeBeast;
        return { title: x.name, icon: BEAST_ICONS[x.name], tag: active ? 'Đang theo' : undefined, on: active,
          text: `Cấp ${x.level} · ${x.stage} · thân mật ${x.intimacy}${atk || hp ? ` · +${atk} công, +${hp} HP` : ''}`, actions: [
          { label: 'Cho ăn', path: '/life/beasts/feed', body: { name: x.name } },
          ...(active ? [] : [{ label: 'Cho theo', path: '/life/beasts/active', body: { name: x.name }, quiet: true }])] };
      }),
    ];
  },
  'Nông trại': async () => {
    const [{ farm, now }, c] = await Promise.all([get('/farm') as Promise<{ farm: Farm; now: number }>, me()]);
    const plots = farm.plots, ripe = plots.filter(p => p && cropStage(p, now) === 'chin').length, have: Record<string, number> = c.state.inventory ?? {};
    const needWater = plots.filter(p => p && cropStage(p, now) !== 'chin' && !p.watered).length;
    const needFert = plots.filter(p => p && cropStage(p, now) !== 'chin' && !p.fertilized).length;
    const today = todayKey(now), milkTask = farm.milkTask?.date === today ? farm.milkTask : { date: today, count: 0, claimed: false };
    const minutes = (ms: number) => `${ms / 60_000} phút`;
    const stock: Row[] = Object.entries(FARM_PRICES).filter(([item]) => have[item] > 0).map(([item, price]): Row => ({
      half: true, title: `${have[item]} ${item}`, icon: itemIcon(item), text: `${price} LT mỗi cái`, actions: [{ label: `Bán hết (+${have[item] * price} LT)`, path: '/farm/sell', body: { item } }] }));
    return [
      { head: 'Ruộng' },
      { title: `${plots.length}/${PLOTS.length} ô ruộng`, icon: 'soil', text: `Tưới nước miễn phí, giảm 30% giờ. Bón phân ${FERTILIZE_COST} LT mỗi ô, giảm 25% giờ và thêm 1 sản lượng.`,
        meters: [['Đang trồng', plots.filter(Boolean).length, plots.length], ['Đã chín', ripe, plots.length]], actions: [
        { label: 'Thu hoạch tất cả', path: '/farm/harvest' },
        ...(needWater ? [{ label: `Tưới nước (${needWater})`, path: '/farm/water' }] : []),
        ...(needFert ? [{ label: `Bón phân (${needFert} · ${needFert * FERTILIZE_COST} LT)`, path: '/farm/fertilize' }] : []),
        ...(plots.length < PLOTS.length ? [{ label: `Khai hoang (${expandCost(plots.length)} LT)`, path: '/farm/expand', quiet: true }] : [])] },
      { title: 'Gieo mọi ô trống', text: `${plots.filter(p => !p).length} ô trống`,
        chips: Object.entries(CROPS).map(([crop, x]) => ({ label: `${crop} · ${x.seed} LT · ${minutes(x.ms)}`, path: '/farm/plant', body: { crop } })) },
      { head: 'Chuồng' },
      { title: 'Vắt sữa Bò hôm nay', icon: 'sua-bo', text: `Thưởng ${MILK_TASK_REWARD} LT.`, tag: milkTask.claimed ? 'Đã nhận' : undefined,
        meters: [['Số lần', milkTask.count, MILK_TASK_GOAL]],
        actions: !milkTask.claimed && milkTask.count >= MILK_TASK_GOAL ? [{ label: `Nhận +${MILK_TASK_REWARD} LT`, path: '/farm/task/milk' }] : [] },
      ...Object.entries(ANIMALS).map(([animal, x]): Row => {
        const pen = farm.animals[animal] ?? [], count = (s: string) => pen.filter(b => beastStage(b, now, x) === s).length, body = { animal };
        const oldNote = x.maxEggs ? ` ${count('gia')} con già (đẻ tối đa ${x.maxEggs} lứa).` : '';
        const collectLabel = animal === 'Bò' ? 'Vắt sữa' : animal === 'Gà' ? 'Lấy trứng' : 'Thu';
        const sellTarget = x.sellPrice && pen.length ? (pen.find(b => beastStage(b, now, x) === 'gia') ?? pen[0]) : undefined;
        return { title: animal, icon: BEASTS[animal], tag: `${pen.length}/${PEN_SIZE}`, on: count('xong') > 0,
          text: `${count('doi')} đói · ${count('an')} đang nuôi · ${count('xong')} thu được.${oldNote} Ăn ${x.feedAmount} ${x.feed}, sau ${minutes(x.ms)} cho ${x.yield} ${x.product}${x.once ? ' rồi xuất chuồng' : ''}.`, actions: [
          ...(count('xong') ? [{ label: collectLabel, path: '/farm/animal/collect', body }] : []),
          ...(count('doi') ? [{ label: 'Cho ăn', path: '/farm/animal/feed', body }] : []),
          ...(pen.length < PEN_SIZE ? [{ label: `Mua (${x.cost} LT)`, path: '/farm/animal/buy', body, quiet: true }] : []),
          ...(sellTarget ? [{ label: `Bán ${beastStage(sellTarget, now, x) === 'gia' ? 'gà già' : animal.toLowerCase()} (+${animalSellValue(x, sellTarget)} LT)`, path: '/farm/animal/sell', body, quiet: true }] : [])] };
      }),
      { head: 'Kho nông sản' },
      ...(stock.length ? stock : [{ title: 'Kho trống', text: 'Thu hoạch xong sẽ hiện nút Bán hết tại đây.' }]),
    ];
  },
  'Đạo Ảnh': async () => {
    const s = await get('/progression/story');
    return Object.entries<any>(s.catalog).map(([name, x]): Row => {
      const owned = s.daoAnh.includes(name), active = s.activeDaoAnh === name;
      return { half: true, title: daoAnhName(name), text: x.daoThong, on: active,
        tag: active ? 'Đang dùng' : owned ? 'Đã có' : x.price === null ? 'Chính tuyến' : `${x.price} LT`,
        actions: active ? [] : owned ? [{ label: 'Dùng', path: '/progression/daoanh/activate', body: { name } }]
          : x.price === null ? [] : [{ label: 'Mở', path: '/progression/daoanh/unlock', body: { name }, quiet: true }] };
    });
  },
  'Thời trang': async () => {
    const c = await me();
    return [{ wardrobe: { owned: c.state.fashion?.owned ?? [], worn: c.state.fashion?.worn ?? {}, gender: c.gender, weapon: c.weapon } }];
  },
  'Thú cưỡi': async () => {
    const [m, c] = await Promise.all([get('/extras/mounts'), me()]);
    const rows = (list: Record<string, number>, owned: string[], active: string | null): Row[] =>
      Object.entries(list).map(([name, price]) => {
        const using = active === name, has = owned.includes(name);
        return { half: true, title: name, on: using, tag: using ? 'Đang dùng' : has ? 'Đã có' : `${price} LT`,
          actions: [{ label: using ? 'Cất' : has ? 'Dùng' : 'Mua', path: '/extras/mounts/buy', body: { name }, quiet: using || !has }] };
      });
    return [{ head: 'Thú cưỡi', note: 'tốc độ +50%' }, ...rows(m.mounts, c.state.mounts ?? [], c.state.activeMount),
      { head: 'Cánh', note: 'tốc độ +15%' }, ...rows(m.wings, c.state.wings ?? [], c.state.activeWing)];
  },
  'Chợ': async () => {
    const [m, a, t, c] = await Promise.all([get('/economy/market'), get('/economy/auctions'), get('/economy/trades'), me()]);
    const items = Object.entries(c.state.inventory ?? {}).filter(([, n]) => Number(n) > 0).map(([k]) => k);
    const item: Field = { name: 'item', label: 'Vật phẩm', options: items };
    const none = (title: string): Row[] => [{ title }];
    const listings: Row[] = m.listings.map((l: any): Row => ({ title: l.item_name, icon: itemIcon(l.item_name), tag: `${l.price} LT`, text: `Người bán: ${l.seller_name}`, actions: [
      l.seller_character_id === c.id ? { label: 'Gỡ', path: '/economy/market/cancel', body: { id: l.id }, quiet: true } : { label: 'Mua', path: '/economy/market/buy', body: { id: l.id } }] }));
    const auctions: Row[] = a.auctions.flatMap((x: any): Row[] => {
      const card: Card = { title: x.item_name, icon: itemIcon(x.item_name), tag: `${x.current_bid} LT`, on: x.highest_bidder_id === c.id,
        text: `${x.seller_name} · tới ${new Date(x.ends_at).toLocaleString('vi-VN')}${x.highest_bidder_id === c.id ? ' · bạn đang dẫn đầu' : ''}` };
      return x.seller_character_id === c.id
        ? [{ ...card, actions: [{ label: 'Chốt', path: '/economy/auction/close', body: { id: x.id } }] }]
        : [card, { form: '', path: '/economy/auction/bid#' + x.id, submit: 'Trả giá', fields: [{ name: 'amount', label: 'Giá của bạn', type: 'number' }] }];
    });
    const trades: Row[] = t.trades.map((x: any): Row => ({ title: x.item_name, icon: itemIcon(x.item_name), tag: `${x.price} LT`, text: `${x.seller_name} → ${x.buyer_name}`, actions: [
      ...(x.seller_character_id === c.id ? [] : [{ label: 'Nhận', path: '/economy/trade/accept', body: { id: x.id } }]),
      { label: 'Hủy', path: '/economy/trade/cancel', body: { id: x.id }, quiet: true }] }));
    return [
      { head: 'Sạp hàng', note: 'thuế 5%' },
      { form: 'Đăng bán', path: '/economy/market/list', submit: 'Đăng bán', fields: [item, { name: 'price', label: 'Giá', type: 'number' }] },
      ...(listings.length ? listings : none('Chưa ai đăng bán')),
      { head: 'Đấu giá' },
      { form: 'Mở phiên đấu giá', path: '/economy/auction/create', submit: 'Mở đấu giá', fields: [item, { name: 'startPrice', label: 'Giá khởi điểm', type: 'number' }] },
      ...auctions,
      { head: 'Giao dịch riêng' },
      { form: 'Gửi đề nghị', path: '/economy/trade/offer', submit: 'Gửi đề nghị', fields: [item, { name: 'to', label: 'Tên người mua' }, { name: 'price', label: 'Giá', type: 'number' }] },
      ...trades,
    ];
  },
  'Thư & bạn': async () => {
    const [m, c] = await Promise.all([get('/extras/mail'), me()]);
    const friends: string[] = c.state.friends ?? [];
    return [
      { head: 'Hộp thư' },
      ...(m.mails.length ? m.mails.map((x: any): Row => ({ title: x.from_name, text: x.body, tag: x.spirit_stones ? `+${x.spirit_stones} LT` : undefined, on: !x.claimed_at,
        actions: x.claimed_at ? [] : [{ label: 'Nhận', path: '/extras/mail/claim', body: { id: x.id } }] })) : [{ title: 'Chưa có thư' }]),
      { form: 'Gửi thư', path: '/extras/mail/send', submit: 'Gửi', fields: [{ name: 'to', label: 'Tên người nhận' },
        { name: 'body', label: 'Nội dung', optional: true }, { name: 'stones', label: 'Linh Thạch kèm', type: 'number', optional: true }] },
      { head: 'Bạn bè', note: `${friends.length}/50` },
      { title: friends.join(', ') || 'Chưa có bạn' },
      { form: 'Kết bạn', path: '/extras/friends/add', submit: 'Thêm bạn', fields: [{ name: 'name', label: 'Tên' }] },
    ];
  },
  'Tông & bang': async () => {
    const [g, p, c] = await Promise.all([get('/social/guilds'), get('/social/parties'), me()]);
    return [
      { head: 'Tông môn' },
      c.state.sect ? { title: currentSect(c.state.sect), icon: 'ui4-3', tag: 'Đã bái nhập', on: true }
        : { title: 'Chưa có tông môn', text: 'Chọn một tông môn để bái nhập.', chips: SECTS.map(sect => ({ label: sect, path: '/social/sect/join', body: { sect } })) },
      { head: 'Bang hội', note: '+5% Linh Thạch, tu vi mỗi cấp trên cấp 1' },
      { title: 'Bang của bạn', actions: [{ label: 'Góp 20 LT', path: '/social/guild/contribute' }, { label: 'Rời bang', path: '/social/guild/leave', quiet: true }] },
      ...g.guilds.map((x: any): Row => ({ title: x.name, tag: `Cấp ${x.level}`, text: `Quỹ ${x.fund}`, actions: [{ label: 'Vào', path: '/social/guild/join', body: { id: x.id } }] })),
      { form: 'Lập bang mới', path: '/social/guild/create', submit: 'Lập bang', fields: [{ name: 'name', label: 'Tên bang' }] },
      { head: 'Tổ đội', note: '+10% mỗi đồng đội cùng bản đồ' },
      { title: 'Đội của bạn', actions: [{ label: 'Lập đội', path: '/social/party/create' }, { label: 'Rời đội', path: '/social/party/leave', quiet: true }] },
      ...p.parties.map((x: any): Row => ({ title: x.members.join(', '), on: x.members.includes(c.name),
        actions: x.members.includes(c.name) ? [] : [{ label: 'Vào', path: '/social/party/join', body: { id: x.id } }] })),
    ];
  },
  'Xếp hạng': async () => {
    const [{ leaderboard }, c] = await Promise.all([get('/extras/leaderboard'), me()]);
    return leaderboard.map((x: any, i: number): Row => ({ rank: i + 1, title: x.name, on: x.name === c.name,
      text: `${x.realm} tầng ${x.layer} · cầu ${x.bridge}/9 · chiến công ${x.honor}`, value: x.cultivation.toLocaleString('vi') }));
  },
  'Treo máy': async () => {
    const s = loadSettings(), names = SKILLS[(window as any).__auth?.weapon] ?? {};
    const pick = (label: string, change: Partial<Settings>, on: boolean): Action => ({ label, on, run: () => { saveSettings({ ...loadSettings(), ...change }); return true; } });
    const percent = (n: number) => (n ? `Dưới ${n}%` : 'Không dùng');
    return [
      { title: 'Treo máy đánh quái', icon: menuArt('Treo máy'), text: `Tự đánh quái khi đang mở game. Tự di chuyển thì tạm nhường, thả ra thì cày tiếp.${byDevice(' Phím tắt: T.', '')}`,
        actions: [{ label: 'Bật hoặc tắt', run: press => press('farm') }] },
      { head: 'Cách đánh' },
      { title: 'Phạm vi', text: 'Quanh chỗ đứng: tính từ nơi bật, hết quái thì quay về.', chips: [pick('Quanh chỗ đứng', { scope: 'spot' }, s.scope === 'spot'), pick('Cả bản đồ', { scope: 'map' }, s.scope === 'map')] },
      { title: 'Boss', text: 'Từ Huyết Nham Hiệp trở đi, các bản đồ chỉ có boss.', chips: [pick('Bỏ qua boss', { boss: false }, !s.boss), pick('Đánh boss', { boss: true }, s.boss)] },
      { title: 'Chiêu được dùng', text: 'Chiêu đang hồi hoặc thiếu linh lực thì đánh thường.',
        chips: AUTO_SKILLS.map(k => pick(names[k] ?? k, { skills: s.skills.includes(k) ? s.skills.filter(x => x !== k) : [...s.skills, k] }, s.skills.includes(k))) },
      { head: 'Giữ mạng' },
      { title: `Hồi bằng ${names.e ?? 'chiêu 3'}`, text: 'Theo phần trăm khí huyết.', chips: HEAL_STEPS.map(n => pick(percent(n), { healAt: n }, s.healAt === n)) },
      { title: 'Dùng Hồi Xuân Đan', text: 'Theo phần trăm khí huyết. Hết đan thì báo, không tự mua.', chips: PILL_STEPS.map(n => pick(percent(n), { pillAt: n }, s.pillAt === n)) },
      { head: 'Điểm dừng' },
      { title: 'Khi đủ tu vi độ kiếp', text: 'Không bao giờ tự độ kiếp. Trọng thương thì luôn dừng.', chips: [pick('Cày tiếp', { stopWhenReady: false }, !s.stopWhenReady), pick('Tự dừng', { stopWhenReady: true }, s.stopWhenReady)] },
    ];
  },
  'Phím tắt': async () => [{ keys: isTouch() ? KEYS.filter(row => row.touch) : KEYS }],
  'Tài khoản': async () => {
    const { guest, email } = await get('/auth/character');
    const leave: Row = { title: 'Đăng xuất', text: guest ? 'Tài khoản khách chưa gắn email sẽ mất nhân vật khi đăng xuất.' : 'Lưu tiến trình và về màn hình đăng nhập.',
      actions: [{ label: 'Đăng xuất', quiet: true, run: () => window.dispatchEvent(new CustomEvent('cuutieu-ask-logout', { detail: { guest } })) }] };
    return guest ? [
      { title: 'Tài khoản khách', icon: menuArt('Tài khoản'), text: 'Nhân vật chỉ nằm trên trình duyệt này. Gắn email để không mất.' },
      { form: 'Gắn email', path: '/auth/upgrade', submit: 'Gắn email', fields: [
        { name: 'email', label: 'Email', type: 'email' }, { name: 'password', label: 'Mật khẩu (từ 8 ký tự)', type: 'password' }] },
      leave,
    ] : [{ title: 'Tài khoản đã gắn email', icon: menuArt('Tài khoản'), text: `${email}. Đăng nhập được trên thiết bị khác.` }, leave];
  },
};

/** The key list has no keys to show on a touch screen, so it goes by another name there. */
const tabName = (tab: string) => (tab === 'Phím tắt' ? byDevice(tab, 'Hướng dẫn') : tab);

/** Turns a server answer into one readable line; fields without a label here are skipped. */
const LABELS: Record<string, string> = {
  caught: 'Nhận', gathered: 'Nhận', crafted: 'Luyện được', used: 'Đã dùng', text: '', cultivationGain: 'tu vi +', gained: 'Linh Thảo +',
  readyInSeconds: 'chín sau (giây)', streak: 'chuỗi ngày', claimed: 'Linh Thạch +', unlocked: 'mở Đạo Ảnh', completed: 'xong chương',
  bridge: 'cầu', bodyStar: 'sao', activeMount: 'thú cưỡi', activeWing: 'cánh', caveLevel: 'cấp động phủ', insight: 'ngộ', title: 'danh hiệu', message: '',
};
export function summarize(data: any): string {
  if (typeof data?.success === 'boolean') return data.success ? `thành công, đạt ${data.realm}` : `thất bại, còn ${data.cultivation} tu vi`; // tribulation
  const parts = Object.entries(LABELS).filter(([k]) => ['string', 'number'].includes(typeof data?.[k])).map(([k, label]) => `${label} ${data[k]}`.trim());
  if (typeof data?.reward === 'number') parts.push(`thưởng ${data.reward}`);
  return parts.join(' · ') || 'xong';
}

/** Posts an action, tells the player the result and lets the game refresh. */
export async function runAction(label: string, path: string, body: Record<string, unknown>, report: Report = logReport): Promise<boolean> {
  const token = auth()?.token;
  try {
    const data = await call('POST', path, body);
    if (token !== auth()?.token) return false; // logged out or switched account while the request was in flight
    report(label, summarize(data), true);
    window.dispatchEvent(new CustomEvent('cuutieu-api-success', { detail: { path: '/api' + path, body, data } }));
    return true;
  } catch (e) {
    if (token !== auth()?.token) return false;
    report(label, (e as Error).message, false);
    return false;
  }
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const node = document.createElement(tag);
  node.textContent = text; node.className = cls;
  return node;
};

/** Builds the panel; `toggle` opens it on a given tab. `stones` reads the live Linh Thạch, the API only knows the last save; `press` runs a HUD action and `send` a room message; both report back through `ask`. */
export function mountPanel(stones: () => number, press: (action: string, ask: Ask) => void, send: (type: string, payload: string | undefined, ask: Ask) => void) {
  const root = document.getElementById('system')!, title = document.getElementById('sysname')!, more = document.getElementById('more')!, list = document.getElementById('sysrows')!, status = document.getElementById('sysstatus')!;
  let current = 'Nhiệm vụ', loadId = 0, shelf = 'Vật phẩm', picked = 0, reasonId = 0, shown = ''; // shelf and picked keep the bag where it was after an action

  const report: Report = (label, text, ok) => {
    status.className = ok ? '' : 'loi';
    status.replaceChildren(el('b', `${ok ? '✓' : '⚠ Lỗi ·'} ${label}: `), text);
  };
  const waiting = (label: string) => { status.className = ''; status.textContent = `${label}: đang thực hiện…`; };
  const clearStatus = () => { status.className = 'cho'; // idle: phones give its line to the list
    status.textContent = 'Kết quả thao tác sẽ hiện ở đây.'; };
  /** `quiet` keeps the list as it is unless the data changed, so a refresh never swallows a click or the focus. */
  const load = async (quiet = false, restore = keepFocus(list)) => {
    const id = quiet ? loadId : ++loadId; // a quiet refresh must not cancel a real load
    const art = el('img'); art.src = BAR_ICONS[current] ? hudIcon(BAR_ICONS[current]) : menuArt(current); art.alt = '';
    title.replaceChildren(art, tabName(current));
    let nodes: Node[], data = '';
    try {
      const rows = await TABS[current]();
      data = JSON.stringify(rows);
      if (quiet && data === shown) return;
      nodes = rows.map(renderRow);
    } catch (e) {
      if (quiet) return;
      const p = el('p', (e as Error).message, 'err'); p.setAttribute('role', 'alert'); nodes = [p];
    }
    if (id !== loadId) return; // another tab was opened meanwhile
    shown = data;
    list.replaceChildren(...(nodes.length ? nodes : [el('p', 'Chưa có gì ở đây')]));
    restore();
  };
  const run = async (label: string, path: string, body: Record<string, unknown>, button: HTMLButtonElement) => {
    const restore = keepFocus(list); // taken before the button turns itself off and drops the focus
    button.disabled = true; waiting(label);
    const ok = await runAction(label, path, body, report);
    if (ok) await load(false, restore);
    button.disabled = false;
    if (!ok) restore(); // the list was not rebuilt: give the focus back to the button
  };
  /** `subject` is the card or item the button belongs to: "Nhận thưởng" alone does not say which one. */
  const actionButton = (a: Action, subject = '') => {
    const label = subject && subject !== a.label ? `${subject} · ${a.label}` : a.label;
    const b = el('button', a.label, a.quiet ? 'phu' : 'lam'); b.type = 'button'; b.disabled = !!a.off;
    b.onclick = () => {
      if (a.run) { if (a.run(action => press(action, { label, report }))) { report(label, 'đã lưu', true); void load(true); } }
      else if (a.act) {
        waiting(label); send(a.act[0], a.act[1], { label, report });
        if (a.act[0] === 'equipArtifact') setTimeout(() => void load(), 250);
      } else {
        void run(label, a.path, a.body ?? {}, b);
      }
    };
    return b;
  };
  /** Visible lines that say why a button is off, each tied to its button for screen readers. */
  const reasons = (actions: Action[], buttons: HTMLButtonElement[]) => actions.flatMap((a, i) => {
    if (!a.off || !a.why) return [];
    const line = el('p', a.why, 'thieu');
    line.id = `why-${++reasonId}`; buttons[i].setAttribute('aria-describedby', line.id);
    return [line];
  });
  const picture = (name: string) => { const img = el('img'); img.src = FARM_ART[name] ?? (name.includes('/') ? name : hudIcon(name)); img.alt = ''; return img; };
  const renderBag = (bag: Record<string, Item[]>): Node => {
    const box = el('div'), shelves = el('div', '', 'the'), grid = el('div', '', 'luoi'), detail = el('div', '', 'ta');
    const draw = () => {
      const restore = keepFocus(box);
      const items = bag[shelf], item = items[picked = Math.min(picked, Math.max(0, items.length - 1))];
      shelves.replaceChildren(...Object.keys(bag).map(name => {
        const b = el('button', name); b.type = 'button'; b.setAttribute('aria-pressed', String(name === shelf));
        b.onclick = () => { shelf = name; picked = 0; draw(); };
        return b;
      }), el('span', `${stones().toLocaleString('vi')} Linh Thạch`, 'tien'));
      grid.replaceChildren(...items.map((x, i) => {
        const b = el('button', '', x.empty ? 'o trong' : 'o'); b.type = 'button';
        b.setAttribute('aria-pressed', String(i === picked)); b.setAttribute('aria-label', x.name); b.title = x.name;
        b.append(picture(x.icon)); if (x.badge) b.append(el('b', x.badge));
        b.onclick = () => { picked = i; draw(); };
        return b;
      }), ...Array.from({ length: Math.max(0, 18 - items.length) }, () => el('span', '', 'o')));
      if (!item) { detail.replaceChildren(el('p', 'Túi trống. Hái Linh Thảo hoặc câu cá ở mục Hằng ngày.')); restore(); return; }
      const words = el('div'); words.append(el('p', item.name, 'ten'), el('p', item.text));
      const buttons = (item.actions ?? []).map(a => actionButton(a, item.name));
      words.append(...reasons(item.actions ?? [], buttons));
      detail.replaceChildren(picture(item.icon), words, ...buttons);
      restore();
    };
    draw(); box.append(shelves, grid, detail);
    return box;
  };
  const renderKeys = (rows: KeyRow[]): Node => {
    const box = el('div'), grid = el('div', '', 'phim'), touch = isTouch();
    for (const { key, action, text, touch: name } of rows) {
      const line = el(action ? 'button' : 'div'), label = touch ? name! : text;
      if (!touch) line.append(el('kbd', key));
      line.append(el('span', label)); grid.append(line);
      if (!(line instanceof HTMLButtonElement)) continue;
      line.type = 'button';
      line.onclick = () => press(action!, { label, report: (...result) => {
        report(...result);
        // On a small screen the panel covers what these two open.
        if (touch && result[2] && (action === 'interact' || action === 'char')) root.hidden = true;
      } });
    }
    box.append(el('p', touch ? 'Chạm vào từng dòng để dùng. Kéo cần tròn bên trái để đi.' : 'Bấm vào từng dòng cũng dùng được.'), grid);
    return box;
  };
  const chip = (a: Action, subject: string) => {
    const b = actionButton(a, subject); b.className = 'chip'; b.setAttribute('aria-pressed', String(!!a.on));
    return b;
  };
  const renderMeter = ([label, have, need]: [string, number, number]) => {
    const bar = el('div', '', 'thanh'), shown = Math.min(have, need);
    bar.style.setProperty('--v', String(need ? shown / need : 0));
    bar.append(el('span', label), el('b', `${shown}/${need}`));
    return bar;
  };
  const renderCard = (card: Card): Node => {
    const box = el('article', '', `tam${card.half ? ' nua' : ''}${card.on ? ' sang' : ''}`), words = el('div', '', 'chu'), name = el('h3', card.title);
    if (card.icon) box.append(picture(card.icon));
    if (card.tag) name.append(el('em', card.tag));
    words.append(name);
    if (card.text) words.append(el('p', card.text));
    for (const m of card.meters ?? []) words.append(renderMeter(m));
    box.append(words);
    if (card.chips?.length) { const set = el('div', '', 'chips'); set.append(...card.chips.map(a => chip(a, card.title))); box.append(set); }
    if (card.actions?.length) {
      const set = el('div', '', 'nut'), buttons = card.actions.map(a => actionButton(a, card.title));
      set.append(...buttons); words.append(...reasons(card.actions, buttons)); box.append(set);
    }
    return box;
  };
  const renderRow = (row: Row): Node => {
    if ('bag' in row) return renderBag(row.bag);
    if ('wardrobe' in row) return renderWardrobe(row.wardrobe, (label, path, id, subject, quiet) => actionButton({ label, path, body: { id }, quiet }, subject));
    if ('keys' in row) return renderKeys(row.keys);
    if ('head' in row) {
      const head = el('h4', row.head, 'nhom');
      if (row.note) head.append(el('small', row.note));
      return head;
    }
    if ('rank' in row) {
      const line = el('div', '', row.on ? 'hang sang' : 'hang'), words = el('div', '', 'chu');
      words.append(el('h3', row.title), el('p', row.text));
      line.append(el('b', String(row.rank)), words, el('span', row.value));
      return line;
    }
    if (!('form' in row)) return renderCard(row);
    const form = el('form', '', 'mau');
    if (row.form) form.append(el('h3', row.form));
    for (const f of row.fields) {
      const label = el('label', f.label);
      const input = f.options ? el('select') : el('input');
      if (input instanceof HTMLInputElement) {
        input.type = f.type ?? 'text';
        if (f.type === 'number') { input.min = f.optional ? '0' : '1'; input.step = '1'; }
      } else for (const o of f.options!) input.append(new Option(o, o));
      input.name = f.name; input.required = !f.optional;
      label.append(input); form.append(label);
    }
    const submit = el('button', row.submit, 'lam'); form.append(submit);
    form.onsubmit = (e) => {
      e.preventDefault();
      const values = new FormData(form), body: Record<string, unknown> = {};
      for (const f of row.fields) {
        const v = String(values.get(f.name) ?? '');
        if (v || !f.optional) body[f.name] = f.type === 'number' ? Number(v) : v;
      }
      const [path, id] = row.path.split('#'); // forms that act on one record carry its id after '#'
      void run(row.submit, path, id ? { ...body, id } : body, submit);
    };
    return form;
  };

  const show = (tab: string) => {
    more.hidePopover();
    if (tab !== current) list.replaceChildren(); // the old rows must not sit under the new title while loading
    if (root.hidden) clearStatus();
    document.getElementById('to')!.hidden = true; // the character sheet stands in the same place
    root.classList.toggle('tui', tab === 'Túi đồ'); // the bag has its own size (hud.css)
    current = tab; root.hidden = false; void load();
  };
  for (const name of Object.keys(TABS).filter(x => !ON_BAR.includes(x))) {
    const b = el('button'), img = el('img'); b.type = 'button';
    img.src = menuArt(name); img.alt = '';
    const words = document.createTextNode(name);
    b.append(img, words);
    onDevice(() => { words.data = tabName(name); });
    b.onclick = () => show(name);
    more.append(b);
  }
  // Kills and herbs count up while the panel is open, and a disabled button cannot be pressed to find out.
  setInterval(() => { if (!root.hidden && !document.hidden && current === 'Nhiệm vụ' && !list.contains(document.activeElement)) void load(true); }, 10_000);
  onDevice(() => { if (!root.hidden) void load(); }); // open lists carry the wording of the old device
  document.getElementById('sysclose')!.onclick = () => { root.hidden = true; };
  return {
    toggle(tab: string) { if (!root.hidden && current === tab) root.hidden = true; else show(tab); },
    /** Forgets everything the last player saw. */
    reset() { loadId++; forgetTrying(); root.hidden = true; if (more.matches(':popover-open')) more.hidePopover(); list.replaceChildren(); current = 'Nhiệm vụ'; shelf = 'Vật phẩm'; picked = 0; },
  };
}
