// Pure farm data and rules shared by the API, the room, the client and the tests. Imports nothing.

export const FARM_MAP = 'nongtrai';
/** Everybody has a farm of their own: `nongtrai:<character id>` in the room, `nongtrai` in the map tables. */
export const baseMap = (map: string) => (map.startsWith(FARM_MAP + ':') ? FARM_MAP : map);

const MINUTE = 60_000;
export type Crop = { seed: number; ms: number; yield: number; art: string };
export type Animal = {
  cost: number; feed: string; feedAmount: number; ms: number; product: string; yield: number; art: string;
  /** leaves the pen when collected */
  once?: true;
  /** after laying this many times, the animal becomes old ('gia') and stops laying */
  maxEggs?: number;
  /** Linh Thạch received when selling a young animal */
  sellPrice?: number;
  /** Linh Thạch received when selling an old animal */
  oldSellPrice?: number;
};

export const WATER_SPEEDUP = 0.7;      // remaining time × 0.7 (-30%)
export const FERTILIZE_COST = 5;       // Linh Thạch per plot
export const FERTILIZE_SPEEDUP = 0.75; // remaining time × 0.75 (-25%)
export const FERTILIZE_BONUS = 1;      // +1 yield when harvested
export const MILK_TASK_GOAL = 3;       // milk cows 3 times/day
export const MILK_TASK_REWARD = 30;    // Linh Thạch reward
export const todayKey = (now = Date.now()) => new Date(now).toISOString().slice(0, 10);

export const CROPS: Record<string, Crop> = {
  'Rau Cải': { seed: 5, ms: 2 * MINUTE, yield: 3, art: 'rau' },
  'Cà Rốt': { seed: 8, ms: 4 * MINUTE, yield: 3, art: 'carot' },
  'Lúa': { seed: 10, ms: 6 * MINUTE, yield: 4, art: 'lua' },
  'Bắp': { seed: 20, ms: 10 * MINUTE, yield: 4, art: 'bap' },
};
export const ANIMALS: Record<string, Animal> = {
  'Gà': { cost: 35, feed: 'Lúa', feedAmount: 1, ms: 5 * MINUTE, product: 'Trứng Gà', yield: 2, art: 'ga', maxEggs: 3, sellPrice: 20, oldSellPrice: 30 },
  'Heo': { cost: 60, feed: 'Lúa', feedAmount: 3, ms: 15 * MINUTE, product: 'Thịt Heo', yield: 4, art: 'heo', once: true },
  'Dê': { cost: 200, feed: 'Rau Cải', feedAmount: 3, ms: 8 * MINUTE, product: 'Sữa Dê', yield: 2, art: 'de' },
  'Bò': { cost: 400, feed: 'Bắp', feedAmount: 2, ms: 15 * MINUTE, product: 'Sữa Bò', yield: 3, art: 'bo' },
};
/** Linh Thạch the farm pays for one piece. */
export const FARM_PRICES: Record<string, number> = {
  'Rau Cải': 4, 'Cà Rốt': 7, 'Lúa': 7, 'Bắp': 12, 'Trứng Gà': 10, 'Thịt Heo': 30, 'Sữa Dê': 16, 'Sữa Bò': 20,
};
export const PEN_SIZE = 3;
export const START_PLOTS = 6;

export type Plot = { crop: string; plantedAt: number; readyAt: number; watered?: boolean; fertilized?: boolean } | null;
/** readyAt 0 means hungry: nothing grows until it is fed. laid tracks egg cycles for aging animals. */
export type Beast = { readyAt: number; laid?: number };
export type MilkTask = { date: string; count: number; claimed?: boolean };
export type Farm = { plots: Plot[]; animals: Record<string, Beast[]>; milkTask?: MilkTask };
export const newFarm = (): Farm => ({ plots: Array<Plot>(START_PLOTS).fill(null), animals: {} });
export const expandCost = (plots: number) => (plots - START_PLOTS + 1) * 100;

export const cropStage = (p: NonNullable<Plot>, now: number): 'mam' | 'lon' | 'chin' =>
  now >= p.readyAt ? 'chin' : now - p.plantedAt >= (p.readyAt - p.plantedAt) * 0.4 ? 'lon' : 'mam';
export const beastStage = (b: Beast, now: number, kind?: Animal): 'gia' | 'doi' | 'an' | 'xong' => {
  if (kind?.maxEggs && (b.laid ?? 0) >= kind.maxEggs) return 'gia';
  return !b.readyAt ? 'doi' : now >= b.readyAt ? 'xong' : 'an';
};
export const animalSellValue = (kind: Animal, b: Beast): number =>
  kind.maxEggs && (b.laid ?? 0) >= kind.maxEggs ? (kind.oldSellPrice ?? kind.sellPrice ?? 0) : (kind.sellPrice ?? 0);

// Places on the farm map, measured on the ground (a character's feet, not its centre).
export const PLOT_SIZE = { w: 118, h: 86 };
export const PLOTS = [560, 460, 360].flatMap(y => [240, 370, 500, 630].map(x => ({ x, y })));
export const PENS: Record<string, { x: number; y: number; w: number; h: number }> = {
  'Gà': { x: 280, y: 890, w: 300, h: 190 },
  'Heo': { x: 625, y: 890, w: 300, h: 190 },
  'Dê': { x: 970, y: 890, w: 300, h: 190 },
  'Bò': { x: 1315, y: 890, w: 300, h: 190 },
};
