// Loads sprites by map: entering a map fetches its atlas, leaving it gives the memory back.
// Every sprite keeps its own texture key, so the rest of the client does not know whether a picture came from an atlas or from a file.
import Phaser from 'phaser';
import index from './atlas/atlas.json';
import { Claims } from './atlas-claims';

/** page, x, y, width, height on the page, then where that part sits in the sprite's canvas and how large the canvas is. */
type Cut = number[];
type Group = { pages: string[]; frames: Record<string, Cut> };
const GROUPS = index as Record<string, Group>;
const files = import.meta.glob<string>('./atlas/*.webp', { eager: true, query: '?url', import: 'default' });
/** First atlas that is not tied to a map and holds the key: effects, mounts, spirit forms. */
const SHARED = new Map<string, string>();
const MAPS = new Set(['village', 'nongtrai', 'sect', 'battlefield', 'sea', 'chutuoc', 'tuyetvuc', 'thienvan', 'lathien', 'dongphugioi', 'tiencuong', 'dapthien', 'cave', 'bicanh']);
for (const [name, g] of Object.entries(GROUPS)) if (!MAPS.has(name)) for (const key of Object.keys(g.frames)) if (!SHARED.has(key)) SHARED.set(key, name);

export const COMMON = 'chung';
const pageKey = (group: string, i: number) => `atlas/${group}-${i}`;

export class Atlases {
  /** Atlas of the map we stand on. */
  map = '';
  private owned = new Map<string, string[]>(); // installed atlas -> texture keys it made
  private claims = new Claims(); // sprite key -> atlas whose texture serves it
  constructor(private scene: Phaser.Scene) {}

  /** Which atlas to load for this key, if any. The map's own comes last: what is shared stays when we leave. */
  groupOf(key: string): string | undefined {
    const shared = SHARED.get(key);
    if (shared) return shared;
    return GROUPS[this.map] && Object.hasOwn(GROUPS[this.map].frames, key) ? this.map : undefined;
  }
  /** Shared, or the map we stand on. */
  wanted(group: string) { return !MAPS.has(group) || group === this.map; }
  /** Files of an atlas, as [texture key, url]. */
  pages(group: string): [string, string][] { return GROUPS[group].pages.map((file, i) => [pageKey(group, i), files[`./atlas/${file}`]]); }
  /** True once every page of the atlas has arrived. */
  arrived(group: string) { return GROUPS[group].pages.every((_, i) => this.scene.textures.exists(pageKey(group, i))); }

  /** Gives every sprite of an arrived atlas its texture. Returns [sprite key, texture key]; the two differ when sprites.ts already drew a stand-in under that name. */
  install(group: string): [string, string][] {
    const { textures } = this.scene, made: [string, string][] = [];
    if (this.owned.has(group)) return made;
    for (const [key, cut] of Object.entries(GROUPS[group].frames)) {
      if (!this.claims.take(group, key)) continue; // another atlas already serves this key: no second copy
      const texKey = textures.exists(key) ? key + '~hd' : key;
      if (!textures.exists(texKey)) { this.cut(texKey, group, cut); made.push([key, texKey]); }
    }
    this.owned.set(group, made.map(([, texKey]) => texKey));
    return made;
  }
  private cut(texKey: string, group: string, [page, x, y, w, h, ox, oy, fullW, fullH]: Cut) {
    const { textures } = this.scene, sheet = textures.get(pageKey(group, page));
    const tex = new Phaser.Textures.Texture(textures, texKey, [] as unknown as HTMLImageElement, fullW, fullH);
    tex.source = sheet.source; // one upload to the GPU for the whole page, so neighbours draw in one batch
    const frame = tex.add('__BASE', 0, x, y, w, h)!;
    if (w !== fullW || h !== fullH) frame.setTrim(fullW, fullH, ox, oy, w, h);
    // Shadows, lamps and baked poses read pixels: they get the sprite on its own canvas, made when first asked for.
    let still: HTMLCanvasElement | undefined;
    tex.getSourceImage = () => {
      if (!still) {
        still = document.createElement('canvas'); still.width = fullW; still.height = fullH;
        still.getContext('2d')!.drawImage(sheet.source[0].image as HTMLImageElement, x, y, w, h, ox, oy, w, h);
      }
      return still;
    };
    (textures.list as Record<string, Phaser.Textures.Texture>)[texKey] = tex;
  }

  /** Drops every map atlas but the current one. Pictures still using it turn blank first; the caller redraws what must stay. Returns the lost texture keys. */
  release(): string[] {
    const { textures } = this.scene, lost: string[] = [];
    for (const group of [...this.owned.keys()]) if (!this.wanted(group)) {
      const pages = this.pages(group).map(([key]) => textures.get(key)), sources = new Set(pages.flatMap(p => p.source));
      const blank = (list: Phaser.GameObjects.GameObject[]) => {
        for (const o of list as any[]) { if (o.list) blank(o.list); else if (o.frame && sources.has(o.frame.source)) o.setTexture('__clear'); }
      };
      blank(this.scene.children.getAll());
      for (const key of this.owned.get(group)!) {
        const tex = textures.get(key);
        tex.source = []; // the page owns it and is destroyed once, below
        tex.destroy(); lost.push(key);
      }
      for (const page of pages) textures.remove(page.key);
      this.owned.delete(group); this.claims.drop(group);
    }
    return lost;
  }
}
