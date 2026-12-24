// Which art each region shows. Plain data and rules, no Phaser import: design/liet-ke-sprite.mjs packs the atlases
// from the same lists the scene draws from, and test/atlas.test.mjs loads this file directly.

type Region = {
  /** Art renderScatter() in main.ts places by itself: ground, backdrop, fixed buildings. */
  base: string[];
  trees: string[]; props: string[]; homes: string[];
  /** People and spirit animals who live here. They have no name, quest or collision. */
  folk: string[]; animals: string[];
};
const MOUNTAIN = ['bg-village', 'mountains', 'rock', 'pavilion'], SKY = ['bg-cosmic', 'island', 'stele', 'rock', 'lantern'];
export const REGIONS: Record<string, Region> = {
  sect: { base: ['tile-grass', 'tile-stone', ...MOUNTAIN, 'gate', 'lantern', 'stele', 'furnace', 'tree-peach', 'tree-pine', 'bamboo', 'flowers', 'herbs'],
    homes: ['building2-5', 'building3-10'], trees: ['tree3-1', 'tree2-2', 'tree4-5', 'tree3-10', 'tree2-0'],
    props: ['prop2-0', 'prop3-6', 'prop2-12', 'prop3-14', 'prop4-8', 'prop2-8'],
    folk: ['npc3-sect-3', 'npc3-sect-4', 'npc3-sect-5', 'npc3-sect-7', 'npc3-sect-8', 'npc-sect2-2'], animals: ['beast3-3', 'beast2-8'] },
  battlefield: { base: ['tile-autumn', ...MOUNTAIN, 'stele'],
    homes: ['building3-7', 'building2-13'], trees: ['tree3-4', 'tree4-3', 'tree2-4', 'tree2-5'],
    props: ['prop2-10', 'prop3-7', 'prop4-10', 'prop4-6', 'prop3-5', 'prop2-11', 'prop3-8', 'prop4-4'],
    folk: ['npc-sect2-12', 'npc3-sect-11', 'npc3-town-5', 'npc4-market-6', 'donghua4-hero-2'], animals: ['beast3-8'] },
  sea: { base: ['bg-sea', 'tile-sand', 'tile-water', 'rock', 'stele', 'boat', 'pavilion', 'lantern'],
    homes: ['building2-9'], trees: ['tree4-14', 'tree2-12', 'tree2-11'], props: ['prop2-4', 'prop3-3', 'prop2-5', 'prop3-15', 'prop2-3'],
    folk: ['npc3-town-8', 'npc4-market-5', 'npc-villager2-1', 'npc4-market-8'], animals: ['beast2-5', 'beast2-6', 'beast4-9'] },
  chutuoc: { base: ['bg-village', 'tile-lava', 'rock', 'pavilion'],
    homes: ['building3-4', 'building4-11', 'building3-15'], trees: ['tree4-4', 'tree3-8', 'tree2-4', 'tree2-10'],
    props: ['prop2-9', 'prop4-9', 'prop4-12', 'prop3-8', 'prop2-10'],
    folk: ['donghua3-hero-1', 'donghua4-hero-1', 'donghua4-hero-14', 'npc4-elder-3'], animals: ['beast3-7', 'beast3-13', 'beast4-7'] },
  tuyetvuc: { base: ['bg-snow', 'tile-snow', 'mountains', 'tree-pine', 'rock'],
    homes: ['building3-14'], trees: ['tree4-13', 'tree3-14', 'tree4-15', 'tree4-13'], props: ['prop2-0', 'prop4-0', 'prop3-5'],
    folk: ['donghua3-hero-7', 'donghua4-hero-5', 'char-female2-1', 'npc-sect2-0'], animals: ['beast3-12', 'beast2-2', 'beast3-2', 'beast4-6'] },
  thienvan: { base: ['tile-cosmic', ...SKY],
    homes: ['building4-15', 'building2-10'], trees: ['tree3-9', 'tree2-3', 'tree4-11'], props: ['prop3-0', 'prop2-7', 'prop2-8', 'prop4-9'],
    folk: ['npc3-town-14', 'npc4-market-7', 'npc-villager2-15', 'npc4-elder-2'], animals: ['beast3-15', 'beast2-10', 'beast4-11'] },
  lathien: { base: ['tile-cosmic', ...SKY],
    homes: ['building4-5'], trees: ['tree3-12', 'tree4-15', 'tree4-11'], props: ['prop2-12', 'prop3-14', 'prop4-0'],
    folk: ['donghua3-hero-9', 'donghua4-hero-4', 'donghua4-hero-10'], animals: ['beast2-12', 'beast2-15', 'beast3-5'] },
  dongphugioi: { base: ['tile-dungeon', ...SKY],
    homes: ['building2-15', 'building4-12'], trees: ['tree2-14', 'tree4-8', 'tree3-12'], props: ['prop4-9', 'prop2-9', 'prop4-5', 'prop2-2'],
    folk: ['npc3-sect-6', 'npc4-elder-5', 'npc4-elder-11'], animals: ['beast2-1', 'beast3-9'] },
  tiencuong: { base: ['tile-autumn', ...MOUNTAIN, 'stele', 'lantern'],
    homes: ['building4-13', 'building2-11', 'building3-3'], trees: ['tree2-9', 'tree3-7', 'tree2-1', 'tree4-9'], props: ['prop2-11', 'prop3-8', 'prop4-11', 'prop4-10'],
    folk: ['donghua4-hero-6', 'npc4-elder-6', 'npc4-elder-10', 'npc4-elder-12'], animals: ['beast4-5', 'beast3-10', 'beast4-8'] },
  dapthien: { base: ['tile-cosmic', ...SKY],
    homes: ['building2-12', 'building4-14'], trees: ['tree2-2', 'tree4-2', 'tree3-2'], props: ['prop2-0', 'prop3-14', 'prop2-12'],
    folk: ['donghua4-hero-13', 'char3-male-0', 'npc4-elder-15'], animals: ['beast4-15', 'beast4-14'] },
  cave: { base: ['bg-village', 'tile-wood', 'tile-path', 'tile-water', 'tile-farm', 'house', 'bridge', 'tree-willow', 'tree-peach', 'bamboo'],
    homes: [], trees: ['tree3-15', 'tree4-6'], props: ['prop2-2', 'prop3-12', 'prop2-7', 'prop4-4'], folk: [], animals: ['beast4-1', 'beast2-3', 'beast2-4'] },
};
export const regionArt = (theme: string): string[] => Object.hasOwn(REGIONS, theme) ? Object.values(REGIONS[theme]).flat() : [];

export type Spot = { key: string; x: number; y: number; scale: number; covers: boolean };
type Point = { x: number; y: number };
/** Half width, height and scale of each kind as it stands on the map, and how far apart two of them stay. */
const KINDS = { homes: [105, 205, 0.8, 330], trees: [80, 160, 0.66, 150], props: [45, 85, 0.34, 130], folk: [28, 88, 0.34, 150], animals: [30, 60, 0.22, 150] } as const;
const COPIES = { homes: 1, trees: 3, props: 1, folk: 1, animals: 1 } as const;

/** Finds a place for everything a region owns. The same map always looks the same. `keepClear`: nothing may hide or crowd these points. */
export function dress(theme: string, keepClear: Point[], free: (x: number, y: number) => boolean = () => true): Spot[] {
  if (!Object.hasOwn(REGIONS, theme)) return [];
  let seed = [...theme].reduce((a, c) => a * 31 + c.charCodeAt(0) & 0x7fffffff, 7);
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const out: (Spot & { apart: number })[] = [];
  for (const kind of Object.keys(KINDS) as (keyof typeof KINDS)[]) {
    const [half, high, scale, apart] = KINDS[kind];
    for (let copy = 0; copy < COPIES[kind]; copy++) for (const key of REGIONS[theme][kind]) {
      for (let tries = 0; tries < 90; tries++) {
        const x = Math.round(90 + half + rnd() * (1420 - 2 * half)), y = Math.round(150 + high / 2 + rnd() * (860 - high / 2));
        const crowds = keepClear.some(p => Math.abs(p.x - x) < half + 75 && p.y > y - high - 60 && p.y < y + 95);
        if (crowds || !free(x, y) || out.some(o => Math.hypot(o.x - x, (o.y - y) * 1.3) < (o.apart + apart) / 2)) continue;
        out.push({ key, x, y, scale, covers: kind !== 'folk' && kind !== 'animals', apart });
        break;
      }
    }
  }
  return out;
}

const VILLAGERS: Record<string, string> = { 'npc-truong': 'npc3-sect-10', 'npc-ly': 'npc3-sect-12', 'npc-thuong': 'npc3-town-10', 'npc-vuong': 'donghua-nu-9', 'npc-laonong': 'npc3-town-9' };
const FAMOUS: [string, string][] = [['Nam Cung Liệt', 'daoanh-tudonam'], ['Điệp Vũ', 'daoanh-hongdiep'], ['Tử Mị Nhi', 'daoanh-lieumi'], ['Bạch Kiếm Sinh', 'daoanh-chudat'],
  ['Thanh Lôi', 'daoanh-thanhthuy'], ['Cự Nham', 'daoanh-thacsam'], ['Thiên Cơ', 'daoanh-thienvantu'], ['Ảnh Vô Tung', 'daoanh-donthien'],
  ['Kim Giáp Hầu', 'daoanh-langthienhau'], ['Tuyết Vũ Dao', 'daoanh-dieutichthuyet'], ['Lâm Nghịch', 'daoanh-vuonglam']];
export function npcArt(n: { id: string; name: string }): string {
  return (Object.hasOwn(VILLAGERS, n.id) ? VILLAGERS[n.id] : undefined) ?? FAMOUS.find(([name]) => n.name.includes(name))?.[1]
    ?? `${['donghua-huyen', 'donghua-nu'][n.name.length % 2]}-${[...n.name].reduce((a, c) => a + c.charCodeAt(0), 0) % 16}`;
}

/** Atlas of a map; every secret realm shares one, and a farm has the same art for everybody. */
export const atlasOfMap = (map: string) => map.startsWith('bicanh:') ? 'bicanh' : map.split(':')[0];
