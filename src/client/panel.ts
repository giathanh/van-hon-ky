// Panel behind the "Nhiều hơn" grid and the menu bar: plain lists and buttons over the REST API.
// Every value goes through textContent, because names, mails and listings are typed by other players.

import { hudIcon, KEYS, weaponIcons } from './hud';
import { FARM_ART, ITEM_ART } from './farm-art';
import { ANIMALS, CROPS, FARM_PRICES, FERTILIZE_COST, MILK_TASK_GOAL, MILK_TASK_REWARD, PEN_SIZE, PLOTS, animalSellValue, beastStage, cropStage, expandCost, todayKey, type Farm } from '../server/farm-rules';

/** `act` sends a room message instead of calling the API. */
type Action = { label: string; body?: Record<string, unknown> } & ({ path: string; act?: undefined } | { path?: undefined; act: [string, string?] });
type Field = { name: string; label: string; type?: 'number' | 'email' | 'password'; options?: string[]; optional?: boolean };
type Item = { name: string; icon: string; badge?: string; text: string; empty?: boolean; actions?: Action[] };
type Row =
  | { bag: Record<string, Item[]> }
  | { keys: typeof KEYS }
  | { text: string; actions?: Action[] }
  | { form: string; path: string; fields: Field[]; submit: string };

/** These three have their own button on the menu bar, so the "Nhiều hơn" grid leaves them out. */
const ON_BAR = ['Nhiệm vụ', 'Tu luyện', 'Túi đồ'];
const MENU_ART = import.meta.glob<string>('./menu/*.webp', { eager: true, query: '?url', import: 'default' }); // made by design/anh-hud.py
const MENU_ICONS: Record<string, string> = { 'Hằng ngày': 'hang-ngay', 'Động phủ': 'dong-phu', 'Nông trại': 'nong-trai', 'Đạo Ảnh': 'dao-anh', 'Thú cưỡi': 'thu-cuoi', 'Chợ': 'cho',
  'Thư & bạn': 'thu-ban', 'Tông & bang': 'tong-bang', 'Xếp hạng': 'xep-hang', 'Phím tắt': 'phim-tat', 'Tài khoản': 'tai-khoan' };

const auth = () => (window as any).__auth as { token?: string } | undefined;
const notice = (text: string) => (window as any).__chatLog?.('Hệ thống', text);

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
  'Trúc Cơ Đan': 'item2-1', 'Kết Đan Hoàn': 'item2-0', 'Nguyên Anh Đan': 'item3-0', armor: 'armor4-2', boots: 'armor3-4', ring: 'armor3-8' };
const SOURCES: Record<string, string> = { 'Linh Thảo': 'Dùng để luyện đan và rèn đồ. Hái ở mục Hằng ngày.', 'Linh Ngư': 'Dùng để luyện đan. Câu ở mục Hằng ngày.', 'Thú Cốt': 'Dùng để luyện Cổ Thần thể. Cứ hạ 3 quái được 1.' };
const SECTS = ['Cửu Tiêu Tông', 'Huyền Đạo Tông', 'Vân Thiên Tông', 'Luyện Hồn Tông', 'Thiên Cơ Tông'];
const YI_JING = ['Sinh Tử', 'Nhân Quả', 'Chân Giả', 'Luân Hồi', 'Sát Lục', 'Cấm Chế', 'Thời Gian', 'Không Gian'];
const ORIGINS = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ', 'Lôi', 'Sinh Tử', 'Nhân Quả', 'Thái Sơ'];
const HOA_PHAM = ['Làm thợ điêu khắc', 'Mở quán trà', 'Dạy học sơn thôn', 'Ngắm tuyết hóa phàm'];
const ARTIFACTS = ['Nghịch Mệnh Châu', 'Phá Hồn Tiên', 'Phong Tiên Ấn'];

const TABS: Record<string, () => Promise<Row[]>> = {
  'Nhiệm vụ': async () => {
    const [q, story, c] = await Promise.all([get('/extras/quests'), get('/progression/story'), me()]);
    const quest = (label: string, kind: 'daily' | 'weekly'): Row => ({
      text: `${label}: ${Math.min(q[kind].doneKills, q[kind].kills)}/${q[kind].kills} quái, ${Math.min(q[kind].doneHerbs, q[kind].herbs)}/${q[kind].herbs} Linh Thảo`
        + (q[kind].claimed ? ' (đã nhận)' : ''),
      actions: q[kind].claimed ? [] : [{ label: 'Nhận thưởng', path: '/extras/quests/claim', body: { kind } }],
    });
    return [
      { text: `Chính tuyến ${Math.min(story.chapter, story.total)}/${story.total}: ${story.current}`, actions: [{ label: 'Nhận thưởng chương', path: '/progression/story/claim' }] },
      quest('Nhiệm vụ ngày', 'daily'), quest('Nhiệm vụ tuần', 'weekly'),
      { text: 'Điểm danh mỗi ngày', actions: [{ label: 'Điểm danh', path: '/extras/checkin' }] },
      c.state.sect ? { text: `Nhiệm vụ tông môn: nộp 2 Linh Thảo cho ${c.state.sect}`, actions: [{ label: 'Nộp', path: '/social/sect/task' }] }
        : { text: 'Nhiệm vụ tông môn: bái nhập tông môn ở mục Tông & bang để mở' },
    ];
  },
  'Hằng ngày': async () => {
    const c = await me();
    return [
      { text: 'Thu thập (chờ 5 giây mỗi lần)', actions: [
        { label: 'Câu cá', path: '/extras/gather/fish' }, { label: 'Hái linh thảo', path: '/extras/gather/herb' }] },
      { text: 'Kỳ ngộ (chờ 60 giây)', actions: [{ label: 'Tìm kỳ ngộ', path: '/extras/cultivation/encounter' }] },
      { text: 'Bí cảnh (chờ 10 phút kể từ khi vào)', actions: [
        { label: 'Vào', act: ['dungeon', 'enter'] }, { label: 'Mở rương', act: ['dungeon', 'chest'] }, { label: 'Rời', act: ['dungeon', 'leave'] }] },
      { text: `Danh hiệu: ${c.state.title || 'chưa đeo'} (tăng chỉ số khi đeo)`, actions: [{ label: 'Nhận thành tựu', path: '/extras/achievements/claim' },
        ...(c.state.titles ?? []).filter((t: string) => t !== c.state.title).map((title: string) => ({ label: `Đeo ${title}`, path: '/extras/achievements/wear', body: { title } }))] },
    ];
  },
  'Tu luyện': async () => {
    const c = await me();
    const origins: string[] = c.state.origins ?? [];
    const artifact = c.state.artifact || ARTIFACTS[0];
    return [
      { text: `Cảnh giới: ${c.realm} tầng ${c.layer} · tu vi ${c.cultivation}`, actions: [{ label: 'Độ thiên kiếp', path: '/progression/tribulation' }] },
      { text: `Pháp bảo (G): ${artifact}`, actions: ARTIFACTS.filter(n => n !== artifact).map(name => ({ label: `Đeo ${name}`, act: ['equipArtifact', name] })) },
      { text: `Cổ Thần thể: ${c.state.bodyStar || 0}/9 sao (cần 2 Thú Cốt)`, actions: [{ label: 'Luyện thể', path: '/extras/cultivation/body' }] },
      { text: `Cầu Đạp Thiên: ${c.state.bridge || 0}/9`, actions: [{ label: 'Vượt cầu', path: '/extras/cultivation/bridge' }] },
      { text: `Ý Cảnh: ${c.state.yiJing || 'chưa chọn'}`, actions: YI_JING.filter(n => n !== c.state.yiJing).map(name => ({ label: name, path: '/extras/cultivation/yijing', body: { name } })) },
      { text: `Bản Nguyên (tối đa 3): ${origins.join(', ') || 'chưa có'}`, actions: ORIGINS.map(name => ({ label: (origins.includes(name) ? '− ' : '+ ') + name, path: '/extras/cultivation/origin', body: { name } })) },
      { text: 'Hóa phàm (mỗi trải nghiệm một lần)', actions: HOA_PHAM.filter(e => !(c.state.hoaPhamDone ?? []).includes(e)).map(experience => ({ label: experience, path: '/extras/cultivation/hoapham', body: { experience } })) },
    ];
  },
  'Túi đồ': async () => {
    const [c, r] = await Promise.all([me(), get('/life/alchemy/recipes')]);
    const have: Record<string, number> = c.state.inventory ?? {};
    const effect = (pill: string) => r.recipes[pill].cultivation ? `Tăng ${r.recipes[pill].cultivation} tu vi.` : 'Hồi đầy khí huyết, dùng nhanh bằng phím H.';
    return [{ bag: {
      'Vật phẩm': Object.entries(have).filter(([, n]) => n > 0).map(([name, n]) => ({
        name, icon: ICONS[name] ?? ITEM_ART[name] ?? 'item4-10', badge: String(n), text: r.recipes[name] ? effect(name) : SOURCES[name] ?? (FARM_PRICES[name] ? `Nông sản, bán ${FARM_PRICES[name]} Linh Thạch mỗi cái ở mục Nông trại.` : 'Mua bán được ở mục Chợ.'),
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
        return { name: item?.name ?? `Chưa có ${label.toLowerCase()}`, icon: slot === 'weapon' ? weaponIcons(c.weapon)[0] : ICONS[slot], empty: !item, badge: item && `+${item.plus}`,
          text: (desc + craftHint).trim(), actions };
      }),
      'Luyện đan': Object.entries<any>(r.recipes).map(([name, x]) => {
        const lacks = [['Linh Thảo', x.herbs], ['Linh Ngư', x.fish]].filter(([k, n]) => (have[k] ?? 0) < n).map(([k, n]) => `${n - (have[k] ?? 0)} ${k}`);
        return { name, icon: ICONS[name] ?? 'item4-10', empty: lacks.length > 0,
          text: `${effect(name)} Cần ${x.herbs} Linh Thảo${x.fish ? ` và ${x.fish} Linh Ngư` : ''}. ${lacks.length ? `Còn thiếu ${lacks.join(' và ')}.` : 'Đủ nguyên liệu.'}`,
          actions: [{ label: 'Luyện', path: '/life/alchemy/craft', body: { pill: name } }] };
      }),
    } }];
  },
  'Động phủ': async () => {
    const [b, c] = await Promise.all([get('/life/beasts'), me()]);
    const plots: any[] = c.state.cave.plots;
    return [
      { text: `Dược viên cấp ${c.state.cave.level}: ${plots.filter(Boolean).length}/${plots.length} ô đang trồng, ${plots.filter(p => p && p.readyAt <= Date.now()).length} ô chín`, actions: [
        { label: 'Trồng (10 LT)', path: '/life/cave/plant' }, { label: 'Thu hoạch', path: '/life/cave/harvest' },
        { label: `Nâng cấp (${c.state.cave.level * 100} LT)`, path: '/life/cave/upgrade' }] },
      ...b.beasts.map((x: any): Row => {
        const extraLv = Math.max(0, (x.level || 1) - 1);
        const stageAtk = x.stage === 'Tiến hóa' ? 8 : x.stage === 'Trưởng thành' ? 4 : 0;
        const atk = extraLv * 2 + stageAtk, hp = extraLv * 15 + stageAtk * 5;
        return { text: `${x.name} cấp ${x.level} · ${x.stage} · thân mật ${x.intimacy}${atk || hp ? ` (+${atk} công, +${hp} HP)` : ''}${x.name === b.activeBeast ? ' (đang theo)' : ''}`, actions: [
          { label: 'Cho ăn', path: '/life/beasts/feed', body: { name: x.name } },
          ...(x.name === b.activeBeast ? [] : [{ label: 'Cho theo', path: '/life/beasts/active', body: { name: x.name } }])] };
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
    const stockRows: Row[] = Object.entries(FARM_PRICES).filter(([item]) => have[item] > 0).map(([item, price]): Row => ({
      text: `Kho: ${have[item]} ${item}, giá ${price} LT mỗi cái`, actions: [{ label: `Bán hết (+${have[item] * price} LT)`, path: '/farm/sell', body: { item } }] }));
    return [
      { text: `Ruộng: ${plots.length}/${PLOTS.length} ô, ${plots.filter(p => !p).length} ô trống, ${ripe} ô chín. Tưới nước (-30% giờ, miễn phí), bón phân (${FERTILIZE_COST} LT/ô, -25% giờ & +1 sản lượng).`, actions: [
        ...(needWater ? [{ label: `Tưới nước (${needWater})`, path: '/farm/water' }] : []),
        ...(needFert ? [{ label: `Bón phân (${needFert} · ${needFert * FERTILIZE_COST} LT)`, path: '/farm/fertilize' }] : []),
        { label: 'Thu hoạch tất cả', path: '/farm/harvest' },
        ...(plots.length < PLOTS.length ? [{ label: `Khai hoang (${expandCost(plots.length)} LT)`, path: '/farm/expand' }] : [])] },
      { text: 'Gieo mọi ô trống', actions: Object.entries(CROPS).map(([crop, x]) => ({ label: `${crop} · ${x.seed} LT · ${minutes(x.ms)}`, path: '/farm/plant', body: { crop } })) },
      { text: `Nhiệm vụ vắt sữa Bò hôm nay: ${Math.min(milkTask.count, MILK_TASK_GOAL)}/${MILK_TASK_GOAL} lần (+${MILK_TASK_REWARD} LT)${milkTask.claimed ? ' (đã nhận)' : ''}`,
        actions: !milkTask.claimed && milkTask.count >= MILK_TASK_GOAL ? [{ label: `Nhận +${MILK_TASK_REWARD} LT`, path: '/farm/task/milk' }] : [] },
      ...Object.entries(ANIMALS).map(([animal, x]): Row => {
        const pen = farm.animals[animal] ?? [], count = (s: string) => pen.filter(b => beastStage(b, now, x) === s).length, body = { animal };
        const oldCount = count('gia');
        const oldNote = x.maxEggs ? ` · ${oldCount} già (đẻ tối đa ${x.maxEggs} lứa)` : '';
        const collectLabel = animal === 'Bò' ? 'Vắt sữa' : animal === 'Gà' ? 'Lấy trứng' : 'Thu';
        const sellTarget = x.sellPrice && pen.length ? (pen.find(b => beastStage(b, now, x) === 'gia') ?? pen[0]) : undefined;
        return { text: `${animal} ${pen.length}/${PEN_SIZE}: ${count('doi')} đói, ${count('an')} đang nuôi, ${count('xong')} thu được${oldNote}. Ăn ${x.feedAmount} ${x.feed}, sau ${minutes(x.ms)} cho ${x.yield} ${x.product}${x.once ? ' rồi xuất chuồng' : ''}.`, actions: [
          ...(count('xong') ? [{ label: collectLabel, path: '/farm/animal/collect', body }] : []),
          ...(count('doi') ? [{ label: 'Cho ăn', path: '/farm/animal/feed', body }] : []),
          ...(sellTarget ? [{ label: `Bán ${beastStage(sellTarget, now, x) === 'gia' ? 'gà già' : animal.toLowerCase()} (+${animalSellValue(x, sellTarget)} LT)`, path: '/farm/animal/sell', body }] : []),
          ...(pen.length < PEN_SIZE ? [{ label: `Mua (${x.cost} LT)`, path: '/farm/animal/buy', body }] : [])] };
      }),
      ...(stockRows.length ? stockRows : [{ text: 'Kho nông sản: chưa có gì để bán — thu hoạch xong sẽ hiện nút Bán hết tại đây.' }]),
    ];
  },
  'Đạo Ảnh': async () => {
    const s = await get('/progression/story');
    return Object.entries<any>(s.catalog).map(([name, x]): Row => {
      const owned = s.daoAnh.includes(name), active = s.activeDaoAnh === name;
      return { text: `${name} · ${x.daoThong}${active ? ' (đang dùng)' : owned ? '' : x.price === null ? ' (mở qua chính tuyến)' : ` · ${x.price} Linh Thạch`}`,
        actions: active ? [] : owned ? [{ label: 'Dùng', path: '/progression/daoanh/activate', body: { name } }]
          : x.price === null ? [] : [{ label: 'Mở', path: '/progression/daoanh/unlock', body: { name } }] };
    });
  },
  'Thú cưỡi': async () => {
    const [m, c] = await Promise.all([get('/extras/mounts'), me()]);
    const rows = (list: Record<string, number>, owned: string[], active: string | null, bonus: string): Row[] =>
      Object.entries(list).map(([name, price]) => ({
        text: `${name} · tốc độ +${bonus}${owned.includes(name) ? '' : ` · ${price} Linh Thạch`}`,
        actions: [{ label: active === name ? 'Cất' : owned.includes(name) ? 'Dùng' : 'Mua', path: '/extras/mounts/buy', body: { name } }],
      }));
    return [...rows(m.mounts, c.state.mounts ?? [], c.state.activeMount, '50%'), ...rows(m.wings, c.state.wings ?? [], c.state.activeWing, '15%')];
  },
  'Chợ': async () => {
    const [m, a, t, c] = await Promise.all([get('/economy/market'), get('/economy/auctions'), get('/economy/trades'), me()]);
    const items = Object.entries(c.state.inventory ?? {}).filter(([, n]) => Number(n) > 0).map(([k]) => k);
    const item: Field = { name: 'item', label: 'Vật phẩm', options: items };
    return [
      { form: 'Đăng bán (thuế 5%)', path: '/economy/market/list', submit: 'Đăng bán', fields: [item, { name: 'price', label: 'Giá', type: 'number' }] },
      ...m.listings.map((l: any): Row => ({ text: `${l.item_name} · ${l.price} LT · ${l.seller_name}`, actions: [
        l.seller_character_id === c.id ? { label: 'Gỡ', path: '/economy/market/cancel', body: { id: l.id } } : { label: 'Mua', path: '/economy/market/buy', body: { id: l.id } }] })),
      { form: 'Đấu giá', path: '/economy/auction/create', submit: 'Mở đấu giá', fields: [item, { name: 'startPrice', label: 'Giá khởi điểm', type: 'number' }] },
      ...a.auctions.flatMap((x: any): Row[] => {
        const text = `Đấu giá ${x.item_name} · hiện ${x.current_bid} LT · ${x.seller_name} · tới ${new Date(x.ends_at).toLocaleString('vi-VN')}${x.highest_bidder_id === c.id ? ' (bạn dẫn đầu)' : ''}`;
        return x.seller_character_id === c.id
          ? [{ text, actions: [{ label: 'Chốt', path: '/economy/auction/close', body: { id: x.id } }] }]
          : [{ text }, { form: '', path: '/economy/auction/bid#' + x.id, submit: 'Trả giá', fields: [{ name: 'amount', label: 'Giá của bạn', type: 'number' }] }];
      }),
      { form: 'Giao dịch riêng', path: '/economy/trade/offer', submit: 'Gửi đề nghị', fields: [item, { name: 'to', label: 'Tên người mua' }, { name: 'price', label: 'Giá', type: 'number' }] },
      ...t.trades.map((x: any): Row => ({ text: `${x.item_name} · ${x.price} LT · ${x.seller_name} → ${x.buyer_name}`, actions: [
        ...(x.seller_character_id === c.id ? [] : [{ label: 'Nhận', path: '/economy/trade/accept', body: { id: x.id } }]),
        { label: 'Hủy', path: '/economy/trade/cancel', body: { id: x.id } }] })),
    ];
  },
  'Thư & bạn': async () => {
    const [m, c] = await Promise.all([get('/extras/mail'), me()]);
    return [
      { form: 'Gửi thư', path: '/extras/mail/send', submit: 'Gửi', fields: [{ name: 'to', label: 'Tên người nhận' },
        { name: 'body', label: 'Nội dung', optional: true }, { name: 'stones', label: 'Linh Thạch kèm', type: 'number', optional: true }] },
      ...m.mails.map((x: any): Row => ({ text: `${x.from_name}: ${x.body}${x.spirit_stones ? ` (+${x.spirit_stones} LT)` : ''}`,
        actions: x.claimed_at ? [] : [{ label: 'Nhận', path: '/extras/mail/claim', body: { id: x.id } }] })),
      { form: 'Kết bạn', path: '/extras/friends/add', submit: 'Thêm bạn', fields: [{ name: 'name', label: 'Tên' }] },
      { text: `Bạn bè: ${(c.state.friends ?? []).join(', ') || 'chưa có'}` },
    ];
  },
  'Tông & bang': async () => {
    const [g, p, c] = await Promise.all([get('/social/guilds'), get('/social/parties'), me()]);
    return [
      c.state.sect ? { text: `Tông môn: ${c.state.sect}` }
        : { text: 'Chưa có tông môn', actions: SECTS.map(sect => ({ label: sect, path: '/social/sect/join', body: { sect } })) },
      { text: 'Bang hội (+5% Linh Thạch/tu vi mỗi cấp trên cấp 1)', actions: [{ label: 'Góp 20 LT', path: '/social/guild/contribute' }, { label: 'Rời bang', path: '/social/guild/leave' }] },
      { form: '', path: '/social/guild/create', submit: 'Lập bang', fields: [{ name: 'name', label: 'Tên bang' }] },
      ...g.guilds.map((x: any): Row => ({ text: `${x.name} · cấp ${x.level} · quỹ ${x.fund}`, actions: [{ label: 'Vào', path: '/social/guild/join', body: { id: x.id } }] })),
      { text: 'Tổ đội (+10% Linh Thạch/tu vi mỗi đồng đội cùng bản đồ)', actions: [{ label: 'Lập đội', path: '/social/party/create' }, { label: 'Rời đội', path: '/social/party/leave' }] },
      ...p.parties.map((x: any): Row => ({ text: `Đội: ${x.members.join(', ')}`, actions: x.members.includes(c.name) ? [] : [{ label: 'Vào', path: '/social/party/join', body: { id: x.id } }] })),
    ];
  },
  'Xếp hạng': async () => (await get('/extras/leaderboard')).leaderboard.map((x: any, i: number): Row => ({
    text: `${i + 1}. ${x.name} · ${x.realm} tầng ${x.layer} · tu vi ${x.cultivation} · cầu ${x.bridge}/9 · chiến công ${x.honor}` })),
  'Phím tắt': async () => [{ keys: KEYS }],
  'Tài khoản': async () => !(await get('/auth/character')).guest ? [{ text: 'Tài khoản đã gắn email. Đăng nhập được trên thiết bị khác.' }] : [
    { text: 'Tài khoản khách chỉ nằm trên trình duyệt này. Gắn email để không mất nhân vật.' },
    { form: 'Gắn email cho tài khoản khách', path: '/auth/upgrade', submit: 'Gắn email', fields: [
      { name: 'email', label: 'Email', type: 'email' }, { name: 'password', label: 'Mật khẩu (từ 8 ký tự)', type: 'password' }] },
  ],
};

/** Turns a server answer into one readable line; fields without a label here are skipped. */
const LABELS: Record<string, string> = {
  caught: 'Nhận', gathered: 'Nhận', crafted: 'Luyện được', used: 'Đã dùng', text: '', cultivationGain: 'tu vi +', gained: 'Linh Thảo +',
  readyInSeconds: 'chín sau (giây)', streak: 'chuỗi ngày', claimed: 'Linh Thạch +', unlocked: 'mở Đạo Ảnh', completed: 'xong chương',
  bridge: 'cầu', bodyStar: 'sao', activeMount: 'thú cưỡi', activeWing: 'cánh', caveLevel: 'cấp động phủ', insight: 'ngộ', title: 'danh hiệu', message: '',
};
export function summarize(data: any): string {
  const parts = Object.entries(LABELS).filter(([k]) => ['string', 'number'].includes(typeof data?.[k])).map(([k, label]) => `${label} ${data[k]}`.trim());
  if (typeof data?.reward === 'number') parts.push(`thưởng ${data.reward}`);
  return parts.join(' · ') || 'xong';
}

/** Posts an action, tells the player the result and lets the game refresh. */
export async function runAction(label: string, path: string, body: Record<string, unknown>): Promise<boolean> {
  try {
    const data = await call('POST', path, body);
    notice(`${label}: ${summarize(data)}`);
    window.dispatchEvent(new CustomEvent('cuutieu-api-success', { detail: { path: '/api' + path, body, data } }));
    return true;
  } catch (e) { notice(`${label}: ${(e as Error).message}`); return false; }
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const node = document.createElement(tag);
  node.textContent = text; node.className = cls;
  return node;
};

/** Builds the panel and returns a function that opens it on a given tab. `stones` reads the live Linh Thạch, the API only knows the last save; `press` runs a HUD action. */
export function mountPanel(stones: () => number, press: (action: string) => void) {
  const root = document.getElementById('system')!, title = document.getElementById('sysname')!, more = document.getElementById('more')!, list = document.getElementById('sysrows')!;
  let current = 'Nhiệm vụ', loadId = 0, shelf = 'Vật phẩm', picked = 0; // shelf and picked keep the bag where it was after an action

  const load = async () => {
    const id = ++loadId;
    title.textContent = current;
    let nodes: Node[];
    try { nodes = (await TABS[current]()).map(renderRow); }
    catch (e) { nodes = [el('p', (e as Error).message, 'err')]; }
    if (id !== loadId) return; // another tab was opened meanwhile
    list.replaceChildren(...(nodes.length ? nodes : [el('p', 'Chưa có gì ở đây')]));
  };
  const run = async (label: string, path: string, body: Record<string, unknown>, button: HTMLButtonElement) => {
    button.disabled = true;
    if (await runAction(label, path, body)) await load();
    button.disabled = false;
  };
  const actionButton = (a: Action) => {
    const b = el('button', a.label, 'lam'); b.type = 'button';
    b.onclick = () => {
      if (a.act) {
        window.dispatchEvent(new CustomEvent('cuutieu-act', { detail: a.act }));
        if (a.act[0] === 'equipArtifact') setTimeout(() => void load(), 250);
      } else {
        void run(a.label, a.path, a.body ?? {}, b);
      }
    };
    return b;
  };
  const picture = (name: string) => { const img = el('img'); img.src = FARM_ART[name] ?? hudIcon(name); img.alt = ''; return img; };
  const renderBag = (bag: Record<string, Item[]>): Node => {
    const box = el('div'), shelves = el('div', '', 'the'), grid = el('div', '', 'luoi'), detail = el('div', '', 'ta');
    const draw = () => {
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
        b.onclick = () => { picked = i; draw(); (grid.children[i] as HTMLElement).focus(); };
        return b;
      }), ...Array.from({ length: Math.max(0, 18 - items.length) }, () => el('span', '', 'o')));
      if (!item) { detail.replaceChildren(el('p', 'Túi trống. Hái Linh Thảo hoặc câu cá ở mục Hằng ngày.')); return; }
      const words = el('div'); words.append(el('p', item.name, 'ten'), el('p', item.text));
      const buttons = (item.actions ?? []).map(actionButton);
      if (shelf === 'Luyện đan') buttons.forEach(b => { b.disabled = !!item.empty; });
      detail.replaceChildren(picture(item.icon), words, ...buttons);
    };
    draw(); box.append(shelves, grid, detail);
    return box;
  };
  const renderKeys = (keys: typeof KEYS): Node => {
    const box = el('div'), grid = el('div', '', 'phim');
    for (const [key, action, text] of keys) {
      const b = el('button'); b.type = 'button'; b.onclick = () => press(action);
      b.append(el('kbd', key), el('span', text)); grid.append(b);
    }
    box.append(el('p', 'W A S D để đi. Bấm vào từng dòng cũng dùng được.'), grid);
    return box;
  };
  const renderRow = (row: Row): Node => {
    if ('bag' in row) return renderBag(row.bag);
    if ('keys' in row) return renderKeys(row.keys);
    if (!('form' in row)) {
      const div = el('div', '', 'row1');
      div.append(el('span', row.text));
      for (const a of row.actions ?? []) {
        div.append(actionButton(a));
      }
      return div;
    }
    const form = el('form', '', 'row1');
    if (row.form) form.append(el('b', row.form));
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
    current = tab; root.hidden = false; void load();
  };
  for (const name of Object.keys(TABS).filter(x => !ON_BAR.includes(x))) {
    const b = el('button'), img = el('img'); b.type = 'button';
    img.src = MENU_ART[`./menu/${MENU_ICONS[name]}.webp`]; img.alt = '';
    b.append(img, name);
    b.onclick = () => show(name);
    more.append(b);
  }
  document.getElementById('sysclose')!.onclick = () => { root.hidden = true; };
  return (tab: string) => { if (!root.hidden && current === tab) root.hidden = true; else show(tab); };
}
