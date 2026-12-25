// Short-lived effects (splashes, lightning, shooting stars) that must not outlive their map or session.
type Disposable = { destroy: () => void };

export class Transients {
  private live = new Set<Disposable>();
  /** Remembers `obj` until it is released or cleared; returns it so calls can chain. */
  add<T extends Disposable>(obj: T): T { this.live.add(obj); return obj; }
  /** The effect ended on its own. */
  release(obj: Disposable) { this.live.delete(obj); }
  get size() { return this.live.size; }
  /** Destroys everything still alive (map change or logout). `before` runs first, e.g. to kill tweens. */
  clear(before?: (obj: Disposable) => void) {
    for (const obj of [...this.live]) { this.live.delete(obj); before?.(obj); obj.destroy(); }
  }
}
