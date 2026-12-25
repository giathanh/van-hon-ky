// The player's farm as last heard from the server. An answer only counts if nothing
// invalidated it while it was on the way (map change, logout), so a late /farm
// response can never fill in the next player's farm.
import type { Farm } from '../server/farm-rules';

export type FarmAnswer = { farm?: Farm; now?: number };

export class FarmSync {
  farm?: Farm;
  skew = 0; // server clock minus ours
  private epoch = 0;

  /** Answers still in flight are ignored from now on. */
  invalidate() { this.epoch++; }
  /** Drops the farm too: another player may come next. */
  reset() { this.invalidate(); this.farm = undefined; this.skew = 0; }
  /** Takes the farm out of an answer; false when there was none. */
  apply(data?: FarmAnswer): boolean {
    if (!data?.farm) return false;
    this.epoch++;
    this.farm = data.farm; this.skew = (data.now ?? Date.now()) - Date.now();
    return true;
  }
  /** Asks the server and applies the answer, unless it went stale meanwhile. */
  async refresh(ask: () => Promise<FarmAnswer>): Promise<boolean> {
    const epoch = ++this.epoch;
    const data = await ask();
    return epoch === this.epoch && this.apply(data);
  }
}
