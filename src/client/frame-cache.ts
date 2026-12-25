// Memory rule for baked pose textures and the still pixels they come from (pure, no Phaser).
/**
 * Remembers when each key was last used and says which ones to drop:
 * anything idle longer than `keepMs` while the cache holds more than `soft` entries,
 * then the least recently used ones until at most `hard` remain.
 * Entries used at the current time (`now`) are on screen and are never dropped.
 */
export class UseLog {
  private at = new Map<string, number>(); // iteration order = least recently used first
  readonly soft: number; readonly hard: number; readonly keepMs: number;
  constructor(soft: number, hard: number, keepMs: number) { this.soft = soft; this.hard = hard; this.keepMs = keepMs; }
  get size() { return this.at.size; }
  has(key: string) { return this.at.has(key); }
  keys() { return this.at.keys(); }
  touch(key: string, now: number) { this.at.delete(key); this.at.set(key, now); }
  delete(key: string) { return this.at.delete(key); }
  /** Removes and returns the keys to free. */
  trim(now: number): string[] {
    const gone: string[] = [];
    if (this.at.size > this.soft) for (const [key, at] of this.at) if (now - at > this.keepMs) gone.push(key);
    for (const key of gone) this.at.delete(key);
    for (const [key, at] of this.at) { // least recently used first
      if (this.at.size <= this.hard) break;
      if (at >= now) break; // the rest are in use this tick
      this.at.delete(key); gone.push(key);
    }
    return gone;
  }
}
