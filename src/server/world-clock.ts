// One clock for the whole world, Vietnam time for every player: people keep their daily schedule and weather falls on the
// same minute for all of them. Pure functions here are shared with the client, which follows the clock of the room.
export const HOUR_MS = 3600_000, DAY_MS = 24 * HOUR_MS;
const ZONE_MS = 7 * HOUR_MS;
/** Hour of the day, 0-24 with fractions. */
export const hourAt = (ms: number) => ((ms + ZONE_MS) % DAY_MS + DAY_MS) % DAY_MS / HOUR_MS;
/** The moment the day of `ms` began. */
export const midnightOf = (ms: number) => ms - hourAt(ms) * HOUR_MS;

export type Clock = { now: (real?: number) => number; speed: number };
/**
 * `start` ("2026-12-24T18:30", Vietnam time) and `speed` are for previews and screenshots; without them the clock is real time.
 * Only people, light and weather follow it. Crops, cooldowns and daily limits always use real time.
 */
export function makeClock(start?: string, speed?: string, boot = Date.now()): Clock {
  const from = start ? Date.parse(`${start}+07:00`) : boot, rate = Number(speed) || 1;
  if (!Number.isFinite(from)) throw new Error(`WORLD_CLOCK is not a time like 2026-12-24T18:30: ${start}`);
  return { now: (real = Date.now()) => from + (real - boot) * rate, speed: rate };
}
