// Who made the texture of each sprite key. A key belongs to one atlas; if two ever hold it, the first to install keeps it,
// so leaving a map can never destroy (or hide) a texture that another atlas still serves.
export class Claims {
  private by = new Map<string, string>(); // sprite key -> atlas that made its texture
  /** True when `group` may make this key's texture: nobody else has. */
  take(group: string, key: string): boolean {
    const owner = this.by.get(key);
    if (owner !== undefined && owner !== group) return false;
    this.by.set(key, group); return true;
  }
  ownerOf(key: string) { return this.by.get(key); }
  /** Forgets everything `group` made. */
  drop(group: string) { for (const [key, owner] of [...this.by]) if (owner === group) this.by.delete(key); }
}
