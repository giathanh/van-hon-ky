// The weather of each region: a pure function of place and time, so every player and the server agree without storing anything.
import { baseMap } from './farm-rules.js';
import { seasonAt } from './rules.js';

export type Weather = 'quang' | 'mua' | 'giong' | 'tuyet' | 'baotuyet' | 'saobang' | 'trolua';
export const WEATHER_NAMES: Record<Weather, string> = {
  quang: 'Trời quang', mua: 'Mưa', giong: 'Mưa giông', tuyet: 'Tuyết rơi', baotuyet: 'Bão tuyết', saobang: 'Sao băng', trolua: 'Tro lửa',
};
/** Weather keeps for this long, then the next spell is drawn. */
export const SPELL_MS = 20 * 60_000;

type Climate = { id: number; spells: [Weather, number][] }; // weights out of the sum of the row
const LOWLAND: Climate = { id: 1, spells: [['quang', 6], ['mua', 3], ['giong', 1]] };
const COAST: Climate = { id: 2, spells: [['quang', 5], ['mua', 2], ['giong', 3]] };
const VOLCANO: Climate = { id: 3, spells: [['quang', 1], ['trolua', 2]] };
const SNOWFIELD: Climate = { id: 4, spells: [['tuyet', 1], ['baotuyet', 1]] };
const STARS: Climate = { id: 5, spells: [['quang', 1], ['saobang', 2]] };
const CLIMATES: Record<string, Climate> = {
  village: LOWLAND, nongtrai: LOWLAND, sect: LOWLAND, battlefield: LOWLAND, sea: COAST, tiencuong: COAST, chutuoc: VOLCANO, tuyetvuc: SNOWFIELD,
  thienvan: STARS, lathien: STARS, dongphugioi: STARS, dapthien: STARS,
};

/** 0-1, the same for the same pair. */
function draw(a: number, b: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b, 0xc2b2ae35);
  h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39);
  return ((h ^ h >>> 15) >>> 0) / 2 ** 32;
}
export function weatherAt(map: string, ms: number): Weather {
  const name = baseMap(map), climate = Object.hasOwn(CLIMATES, name) ? CLIMATES[name] : undefined;
  if (!climate) return 'quang'; // caves and secret realms are under a roof
  let left = draw(climate.id, Math.floor(ms / SPELL_MS)) * climate.spells.reduce((n, s) => n + s[1], 0);
  const spell = climate.spells.find(([, weight]) => (left -= weight) < 0)![0];
  return climate === LOWLAND && spell !== 'quang' && seasonAt(ms) === 'Đông' ? 'tuyet' : spell; // a week of winter: snow instead of rain
}
export const isRain = (w: Weather) => w === 'mua' || w === 'giong';
/** Fish rise in the rain: cultivation gained per catch is multiplied by this. */
export const fishingBonus = (w: Weather) => w === 'giong' ? 2 : w === 'mua' ? 1.5 : 1;
