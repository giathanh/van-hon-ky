// One place that decides whether things may move, so every ambient effect obeys the OS "reduce motion" setting,
// including when the player flips it while the game is running. Pure logic: no Phaser import, so tests can drive it.

/** Motion is allowed unless the player asked for less of it. */
export const motionAllowed = (calm: boolean) => !calm;

type Pausable = { pause(): unknown; resume(): unknown; isDestroyed?(): boolean };
type Query = { matches: boolean; addEventListener(type: 'change', fn: () => void): void; removeEventListener(type: 'change', fn: () => void): void };
type Tweens<C, T> = { add(config: C): T };

/** Decorative tweens (waves, petals, glow, pets). They freeze while the setting is on and move again when it is off. */
export class Ambient<C = object, T extends Pausable = Pausable> {
  private live = new Set<T>();
  private off?: () => void;
  private tweens: Tweens<C, T>;
  calm: boolean;
  constructor(tweens: Tweens<C, T>, calm = false) { this.tweens = tweens; this.calm = calm; }

  /** Starts a decorative tween; if motion is reduced it is frozen from the first frame. */
  add(config: C): T {
    const tween = this.tweens.add(config);
    this.prune();
    this.live.add(tween);
    if (this.calm) tween.pause();
    return tween;
  }
  /** Applies a changed setting to every tween that is still alive. Returns true when something changed. */
  set(calm: boolean) {
    if (calm === this.calm) return false;
    this.calm = calm; this.prune();
    for (const t of this.live) { if (calm) t.pause(); else t.resume(); }
    return true;
  }
  /** Follows a `matchMedia` query until `clear()` or `unfollow()`. */
  follow(query: Query) {
    this.unfollow();
    const apply = () => { this.set(query.matches); };
    query.addEventListener('change', apply);
    this.off = () => query.removeEventListener('change', apply);
    this.set(query.matches);
  }
  unfollow() { this.off?.(); this.off = undefined; }
  /** Forget the tweens (the scene already killed them, e.g. on a map change). */
  clear() { this.live.clear(); }
  get size() { return this.live.size; }
  private prune() { for (const t of this.live) if (t.isDestroyed?.()) this.live.delete(t); }
}

type Timers = { set(fn: () => void, ms: number): unknown; clear(id: unknown): void };
const realTimers: Timers = { set: (fn, ms) => setTimeout(fn, ms), clear: id => clearTimeout(id as number) };

/** Seconds left as shown on a skill button: nothing for cooldowns of one second or less. */
export const cooldownLabel = (totalMs: number, leftMs: number) => totalMs > 1000 ? String(Math.max(0, Math.ceil(leftMs / 1000))) : '';

type CooldownOptions = {
  now: () => number; alive: () => boolean; paint: (label: string, leftMs: number) => void; finish: () => void; timers?: Timers; tickMs?: number;
};

/**
 * Tracks one cooldown cover: ticks the remaining time and tells the caller to repaint, until it ends, is cancelled
 * or the cover leaves the page (a redraw of the skill bar replaces the element without telling us).
 */
export class Cooldown {
  private timer: unknown;
  private end: number;
  private o: CooldownOptions;
  readonly totalMs: number;
  done = false;
  constructor(totalMs: number, o: CooldownOptions) {
    this.totalMs = totalMs; this.o = o;
    this.end = o.now() + totalMs;
  }
  /** Paints once, then keeps ticking. Separate from the constructor so the caller can register the cooldown first. */
  start() {
    this.tick();
    return this;
  }
  get left() { return Math.max(0, this.end - this.o.now()); }
  tick() {
    if (this.done) return;
    if (!this.o.alive() || this.left <= 0) { this.cancel(); return; }
    this.o.paint(cooldownLabel(this.totalMs, this.left), this.left);
    if (this.done) return;
    // One timeout at a time, never past the end: the cover must leave the moment the skill is ready again.
    this.unschedule();
    this.timer = (this.o.timers ?? realTimers).set(() => this.tick(), Math.min(this.o.tickMs ?? 200, this.left));
  }
  /** Stops the timer and removes the cover. Safe to call twice. */
  cancel() {
    if (this.done) return;
    this.done = true;
    this.unschedule();
    this.o.finish();
  }
  private unschedule() { if (this.timer !== undefined) (this.o.timers ?? realTimers).clear(this.timer); }
}
