// The clock of the room as this client sees it. The server sends the time now and then; in between it counts on.
import { hourAt } from '../server/world-clock';

export class WorldTime {
  private at = Date.now(); private seen = performance.now(); private speed = 1;
  /** `time` and `timeSpeed` of the room state, whenever they arrive. */
  sync(time: number, speed: number) { this.at = time; this.speed = speed; this.seen = performance.now(); }
  now() { return this.at + (performance.now() - this.seen) * this.speed; }
  hour() { return hourAt(this.now()); }
}
