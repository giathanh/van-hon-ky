import { Router } from 'express';
import { authMiddleware } from './auth.js';
import { GameError, giveItem, pick, spendStones, takeItem, withMyCharacter, type Character } from './character.js';
import { worldClock } from './clock.js';
import { isRain, weatherAt } from './weather.js';
import { ANIMALS, CROPS, FARM_MAP, FARM_PRICES, FERTILIZE_BONUS, FERTILIZE_COST, FERTILIZE_SPEEDUP, MILK_TASK_GOAL, MILK_TASK_REWARD, PEN_SIZE, PLOTS, WATER_SPEEDUP, animalSellValue, beastStage, cropStage, expandCost, todayKey, type Farm, type Plot } from './farm-rules.js';

export const farmRouter = Router();
farmRouter.use(authMiddleware);

/** Every visit in the rain finds the growing crops watered. */
const farmOf = (c: Character): Farm => {
  if (isRain(weatherAt(FARM_MAP, worldClock.now()))) c.state.farm.plots.forEach((p: Plot, i: number) => { if (p) water(c.state.farm, i, Date.now()); });
  return c.state.farm;
};
/** Once per crop: the remaining time shrinks. Says whether there was anything to water. */
export function water(farm: Farm, plot: number, now: number): boolean {
  const p = farm.plots[plot];
  if (!p || p.watered || cropStage(p, now) === 'chin') return false;
  p.watered = true;
  p.readyAt = now + Math.max(1000, Math.round((p.readyAt - now) * WATER_SPEEDUP));
  return true;
}
/** `now` lets the client correct its own clock before it counts down. */
const answer = (c: Character, message?: string) => ({ message, farm: farmOf(c), now: Date.now() });

/** The plots a request is about: one when it names a plot, otherwise every open one. */
function chosenPlots(farm: Farm, plot: unknown): number[] {
  if (plot === undefined) return farm.plots.map((_, i) => i);
  if (!Number.isInteger(plot) || (plot as number) < 0 || (plot as number) >= farm.plots.length) throw new GameError('Ô đất này chưa khai hoang');
  return [plot as number];
}

farmRouter.get('/', async (req, res) => { res.json(await withMyCharacter(req, (c) => answer(c))); });

farmRouter.post('/plant', async (req, res) => {
  const name = req.body?.crop, crop = pick(CROPS, name, 'Hạt giống');
  res.json(await withMyCharacter(req, (c) => {
    const farm = farmOf(c), empty = chosenPlots(farm, req.body.plot).filter(i => !farm.plots[i]);
    if (!empty.length) throw new GameError('Không còn ô đất trống');
    // Sowing everything stops at what the player can pay for; a single plot costs at least one seed.
    const sown = empty.slice(0, Math.max(1, Math.floor(c.spirit_stones / crop.seed)));
    spendStones(c, crop.seed * sown.length);
    const now = Date.now();
    for (const i of sown) farm.plots[i] = { crop: name, plantedAt: now, readyAt: now + crop.ms };
    return answer(c, `Đã gieo ${sown.length} ô ${name} (-${crop.seed * sown.length} LT)`);
  }));
});

farmRouter.post('/water', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const farm = farmOf(c), now = Date.now();
    const targets = chosenPlots(farm, req.body?.plot).filter(i => water(farm, i, now));
    if (!targets.length) throw new GameError(isRain(weatherAt(FARM_MAP, worldClock.now())) ? 'Trời đang mưa, ruộng đã đủ nước' : 'Không có ô nào cần tưới nước');
    return answer(c, `Đã tưới nước ${targets.length} ô (-30% thời gian chín còn lại)`);
  }));
});

farmRouter.post('/fertilize', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const farm = farmOf(c), now = Date.now();
    const targets = chosenPlots(farm, req.body?.plot).filter(i => {
      const p = farm.plots[i];
      return p && cropStage(p, now) !== 'chin' && !p.fertilized;
    });
    if (!targets.length) throw new GameError('Không có ô nào cần bón phân');
    const done = targets.slice(0, Math.max(1, Math.floor(c.spirit_stones / FERTILIZE_COST)));
    spendStones(c, FERTILIZE_COST * done.length);
    for (const i of done) {
      const p = farm.plots[i]!;
      p.fertilized = true;
      p.readyAt = now + Math.max(1000, Math.round((p.readyAt - now) * FERTILIZE_SPEEDUP));
    }
    return answer(c, `Đã bón phân ${done.length} ô (-${FERTILIZE_COST * done.length} LT, +${FERTILIZE_BONUS} sản lượng/ô)`);
  }));
});

farmRouter.post('/harvest', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const farm = farmOf(c), now = Date.now(), gained: Record<string, number> = {};
    for (const i of chosenPlots(farm, req.body?.plot)) {
      const p = farm.plots[i];
      if (!p || cropStage(p, now) !== 'chin') continue;
      gained[p.crop] = (gained[p.crop] ?? 0) + CROPS[p.crop].yield + (p.fertilized ? FERTILIZE_BONUS : 0);
      farm.plots[i] = null;
    }
    if (!Object.keys(gained).length) throw new GameError('Chưa có ô nào chín');
    for (const [item, n] of Object.entries(gained)) giveItem(c, item, n);
    return answer(c, 'Thu ' + Object.entries(gained).map(([item, n]) => `${n} ${item}`).join(', '));
  }));
});

farmRouter.post('/expand', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const farm = farmOf(c);
    if (farm.plots.length >= PLOTS.length) throw new GameError('Ruộng đã khai hoang hết');
    const cost = expandCost(farm.plots.length);
    spendStones(c, cost);
    farm.plots.push(null);
    return answer(c, `Khai hoang ô thứ ${farm.plots.length} (-${cost} LT)`);
  }));
});

farmRouter.post('/animal/buy', async (req, res) => {
  const name = req.body?.animal, kind = pick(ANIMALS, name, 'Vật nuôi');
  res.json(await withMyCharacter(req, (c) => {
    const pen = (farmOf(c).animals[name] ??= []);
    if (pen.length >= PEN_SIZE) throw new GameError(`Chuồng ${name} đã đủ ${PEN_SIZE} con`);
    spendStones(c, kind.cost);
    pen.push({ readyAt: 0 });
    return answer(c, `Mua 1 ${name} (-${kind.cost} LT)`);
  }));
});

farmRouter.post('/animal/feed', async (req, res) => {
  const name = req.body?.animal, kind = pick(ANIMALS, name, 'Vật nuôi');
  res.json(await withMyCharacter(req, (c) => {
    const now = Date.now(), hungry = (farmOf(c).animals[name] ?? []).filter(b => beastStage(b, now, kind) === 'doi');
    if (!hungry.length) throw new GameError(`Không có ${name} nào đang đói`);
    // Feeds as many as the bag allows; takeItem reports the shortage when it is not even enough for one.
    const fed = hungry.slice(0, Math.max(1, Math.floor((c.state.inventory[kind.feed] ?? 0) / kind.feedAmount)));
    takeItem(c, kind.feed, kind.feedAmount * fed.length);
    for (const b of fed) b.readyAt = now + kind.ms;
    return answer(c, `Cho ${fed.length} ${name} ăn (-${kind.feedAmount * fed.length} ${kind.feed})`);
  }));
});

farmRouter.post('/animal/collect', async (req, res) => {
  const name = req.body?.animal, kind = pick(ANIMALS, name, 'Vật nuôi');
  res.json(await withMyCharacter(req, (c) => {
    const farm = farmOf(c), now = Date.now(), pen = farm.animals[name] ?? [];
    const ready = pen.filter(b => beastStage(b, now, kind) === 'xong');
    if (!ready.length) throw new GameError(name === 'Bò' ? 'Bò chưa sẵn sàng vắt sữa' : `${name} chưa có gì để thu`);
    if (kind.once) farm.animals[name] = pen.filter(b => !ready.includes(b));
    else for (const b of ready) {
      b.readyAt = 0;
      if (kind.maxEggs) b.laid = (b.laid ?? 0) + 1;
    }
    const gained = kind.yield * ready.length;
    giveItem(c, kind.product, gained);
    if (name === 'Bò') {
      const today = todayKey(now);
      const task = farm.milkTask?.date === today ? farm.milkTask : { date: today, count: 0 };
      task.count += ready.length;
      farm.milkTask = task;
      return answer(c, `Vắt được ${gained} ${kind.product} (nhiệm vụ: ${Math.min(task.count, MILK_TASK_GOAL)}/${MILK_TASK_GOAL})`);
    }
    const aged = kind.maxEggs ? ready.filter(b => beastStage(b, now, kind) === 'gia').length : 0;
    return answer(c, `Thu ${gained} ${kind.product}` + (aged ? ` (${aged} ${name} đã già, có thể đem bán)` : ''));
  }));
});

farmRouter.post('/animal/sell', async (req, res) => {
  const name = req.body?.animal, kind = pick(ANIMALS, name, 'Vật nuôi');
  if (!kind.sellPrice) throw new GameError(`Không thể bán ${name} trực tiếp`);
  res.json(await withMyCharacter(req, (c) => {
    const farm = farmOf(c), pen = farm.animals[name] ?? [];
    if (!pen.length) throw new GameError(`Chuồng ${name} đang trống`);
    const now = Date.now();
    let idx: number;
    if (req.body?.index !== undefined) {
      if (!Number.isInteger(req.body.index) || req.body.index < 0 || req.body.index >= pen.length) throw new GameError('Không tìm thấy vật nuôi này');
      idx = req.body.index;
    } else {
      // Sell an old animal first so the player never loses a productive one by accident.
      const oldIdx = pen.findIndex(b => beastStage(b, now, kind) === 'gia');
      idx = oldIdx >= 0 ? oldIdx : 0;
    }
    const [sold] = pen.splice(idx, 1);
    const wasOld = beastStage(sold, now, kind) === 'gia';
    const gain = animalSellValue(kind, sold);
    c.spirit_stones += gain;
    return answer(c, `Đã bán 1 ${name}${wasOld ? ' già' : ''} (+${gain} LT)`);
  }));
});

farmRouter.post('/task/milk', async (req, res) => {
  res.json(await withMyCharacter(req, (c) => {
    const farm = farmOf(c), today = todayKey();
    const task = farm.milkTask;
    if (!task || task.date !== today || task.count < MILK_TASK_GOAL)
      throw new GameError(`Cần vắt sữa Bò ${MILK_TASK_GOAL} lần trong ngày để nhận thưởng`);
    if (task.claimed) throw new GameError('Đã nhận thưởng nhiệm vụ vắt sữa hôm nay');
    task.claimed = true;
    c.spirit_stones += MILK_TASK_REWARD;
    return answer(c, `Hoàn thành nhiệm vụ vắt sữa Bò (+${MILK_TASK_REWARD} LT)`);
  }));
});

/** Sells the whole stock of one farm product. */
farmRouter.post('/sell', async (req, res) => {
  const item = req.body?.item, price = pick(FARM_PRICES, item, 'Nông sản');
  res.json(await withMyCharacter(req, (c) => {
    const n = c.state.inventory[item] ?? 0;
    takeItem(c, item, Math.max(1, n));
    c.spirit_stones += n * price;
    return answer(c, `Bán ${n} ${item} (+${n * price} LT)`);
  }));
});
