// Which atlas made the texture of each sprite key. Plain bookkeeping, no Phaser, so test/atlas.test.mjs can run it.
// A key belongs to one atlas. A map atlas never takes a key a shared atlas holds, whichever page arrives first,
// so leaving a map can never destroy (or hide) a texture that a shared atlas serves.
export class Claims {
  private by = new Map<string, string>(); // sprite key -> atlas that made its texture
  private made = new Map<string, string[]>(); // installed atlas -> texture keys it made
  private isMap: (group: string) => boolean;
  private sharedOf: (key: string) => string | undefined;
  constructor(isMap: (group: string) => boolean, sharedOf: (key: string) => string | undefined) { this.isMap = isMap; this.sharedOf = sharedOf; }

  /** Installed atlases. */
  groups() { return [...this.made.keys()]; }
  ownerOf(key: string) { return this.by.get(key); }

  /** Marks `group` installed and returns the [sprite key, texture key] pairs it must cut. `exists`: is that texture key taken already. */
  install(group: string, keys: string[], exists: (texKey: string) => boolean): [string, string][] {
    if (this.made.has(group)) return [];
    const out: [string, string][] = [];
    for (const key of keys) {
      if (this.isMap(group) && this.sharedOf(key) !== undefined) continue; // the shared atlas serves it
      const owner = this.by.get(key);
      if (owner !== undefined && owner !== group) continue; // another atlas already made it: no second copy
      const texKey = exists(key) ? key + '~hd' : key;
      if (exists(texKey)) continue; // made elsewhere (a single file): not ours to claim or destroy
      this.by.set(key, group); out.push([key, texKey]);
    }
    this.made.set(group, out.map(([, texKey]) => texKey));
    return out;
  }

  /** Forgets everything `group` made and returns its texture keys, for the caller to destroy. */
  release(group: string): string[] {
    for (const [key, owner] of [...this.by]) if (owner === group) this.by.delete(key);
    const lost = this.made.get(group) ?? [];
    this.made.delete(group);
    return lost;
  }
}
