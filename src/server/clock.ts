// The clock this server runs on. The room sends it to the clients.
import { makeClock } from './world-clock.js';
export const worldClock = makeClock(process.env.WORLD_CLOCK, process.env.WORLD_CLOCK_SPEED);
