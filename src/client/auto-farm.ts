// Decisions of the auto-farm: whom to walk to, which skill to use, when to heal and when to stop.
// Pure on purpose (no Phaser, no DOM at load time): test/auto-farm.test.mjs loads this file directly.
// The server still decides every hit, cooldown and reward; this only presses the same buttons a player would.

/** Attacks the player may allow. The plain attack is free and always allowed. */
export const AUTO_SKILLS = ['q', 'w', 'r'] as const;
export type AutoSkill = typeof AUTO_SKILLS[number];
export type Settings = {
  scope: 'spot' | 'map'; boss: boolean; skills: AutoSkill[];
  /** Percent of health under which skill `e` or a pill is used, 0 for never. */
  healAt: number; pillAt: number;
  /** Stop once there is enough cultivation for the tribulation. */
  stopWhenReady: boolean;
};
export const HEAL_STEPS = [0, 35, 50, 70], PILL_STEPS = [0, 15, 25, 40];
export const DEFAULTS: Settings = { scope: 'map', boss: false, skills: [...AUTO_SKILLS], healAt: 50, pillAt: 25, stopWhenReady: false };
export const SPOT_RADIUS = 380; // "around where I stood"
const STAND_OFF = 130; // well inside the shortest reach (190), so a lagging position still hits
const ACTION_GAP_MS = 500; // slower than the shortest cooldown (450 ms), so never faster than a player holding a key

/** Reads saved settings; anything missing or tampered with falls back to its default. */
export function readSettings(json: string | null): Settings {
  let raw: any; try { raw = JSON.parse(json ?? ''); } catch { /* first visit or damaged */ }
  if (!raw || typeof raw !== 'object') return { ...DEFAULTS, skills: [...DEFAULTS.skills] };
  const flag = (v: unknown, or: boolean) => (typeof v === 'boolean' ? v : or);
  return {
    scope: raw.scope === 'spot' || raw.scope === 'map' ? raw.scope : DEFAULTS.scope, boss: flag(raw.boss, DEFAULTS.boss),
    skills: Array.isArray(raw.skills) ? AUTO_SKILLS.filter(s => raw.skills.includes(s)) : [...DEFAULTS.skills],
    healAt: HEAL_STEPS.includes(raw.healAt) ? raw.healAt : DEFAULTS.healAt, pillAt: PILL_STEPS.includes(raw.pillAt) ? raw.pillAt : DEFAULTS.pillAt,
    stopWhenReady: flag(raw.stopWhenReady, DEFAULTS.stopWhenReady),
  };
}

export type Point = { x: number; y: number };
export type Mob = Point & { id: string; map: string; alive: boolean; boss: boolean };
export type Fighter = Point & { map: string; hp: number; maxHp: number; mp: number };
type SkillInfo = Record<string, { damage: number; mp: number; range: number }>;
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = <T extends Point>(list: T[], to: Point): T | undefined => {
  let found: T | undefined, best = Infinity;
  for (const x of list) { const d = gap(x, to); if (d < best) { best = d; found = x; } }
  return found;
};

/** `foes`: players the server would let us strike. It hits them before any monster, so targets next to one are left alone. */
export function chooseTarget(me: Fighter, mobs: Mob[], foes: Point[], anchor: Point, s: Settings, reach: number): Mob | undefined {
  return nearest(mobs.filter(m => m.alive && m.map === me.map && (s.boss || !m.boss)
    && (s.scope === 'map' || gap(m, anchor) <= SPOT_RADIUS) && foes.every(f => gap(f, m) > reach + STAND_OFF)), me);
}

/** The strongest allowed skill that is ready, affordable and in reach; the plain attack otherwise. Undefined when nothing may be sent now. */
export function chooseSkill(me: Fighter, dist: number, foeDist: number, s: Settings, ready: (skill: string) => boolean, info: SkillInfo): string | undefined {
  const usable = (skill: string) => ready(skill) && dist <= info[skill].range && foeDist > info[skill].range;
  const spare = s.healAt ? me.mp - info.e.mp : me.mp; // the next heal must stay affordable
  return [...s.skills].sort((a, b) => info[b].damage - info[a].damage).find(k => usable(k) && spare >= info[k].mp) ?? (usable('normal') ? 'normal' : undefined);
}

/** A pill fills everything, so it is for emergencies and goes first; `e` covers the rest. */
export function chooseHeal(me: Fighter, pills: number | undefined, s: Settings, ready: (skill: string) => boolean, info: SkillInfo): 'pill' | 'no-pill' | 'e' | undefined {
  const percent = me.maxHp ? me.hp / me.maxHp * 100 : 100;
  const wantsPill = percent < s.pillAt;
  if (wantsPill && pills && ready('pill')) return 'pill';
  if (percent < s.healAt && me.mp >= info.e.mp && ready('e')) return 'e';
  return wantsPill && pills === 0 ? 'no-pill' : undefined;
}

export type StopReason = 'down' | 'ready';
export const STOP_TEXT: Record<StopReason, string> = { down: 'bạn bị trọng thương', ready: 'đã đủ tu vi độ kiếp' };
export function stopReason(hp: number, tribulationReady: boolean, s: Settings): StopReason | undefined {
  return hp <= 0 ? 'down' : s.stopWhenReady && tribulationReady ? 'ready' : undefined;
}

export type View = { me: Fighter; mobs: Mob[]; foes: Point[]; pills?: number; now: number; steering: boolean;
  /** Where to head to get to a point, when water lies in between. Straight on without it. */
  headFor?: (to: Point) => Point };
export type Step = { dx: number; dy: number; action?: string; noPill?: boolean; note: string };

/** One run, from switching on to switching off: where it began, what it earned, what is cooling down. */
export class AutoFarm {
  kills = 0; stones = 0; cultivation = 0;
  private anchor: Point; private map: string; private readyAt = new Map<string, number>(); private nextAt = 0; private warned = false;
  readonly startedAt: number; private info: SkillInfo; private cooldown: Record<string, number>; // spelled out: node runs this file as is, without parameter properties
  constructor(me: Fighter, startedAt: number, info: SkillInfo, cooldown: Record<string, number>) { this.startedAt = startedAt; this.info = info; this.cooldown = cooldown; this.anchor = { x: me.x, y: me.y }; this.map = me.map; }

  /** A skill was sent or confirmed by the server: leave it alone until its cooldown is over. */
  used(skill: string, now: number) { this.readyAt.set(skill, now + (this.cooldown[skill] ?? 5000) + 50); }
  gain(m: { kill?: boolean; stones: number; cultivation: number }) { if (m.kill) this.kills++; this.stones += m.stones; this.cultivation += m.cultivation; }
  perHour(now: number) { const ms = now - this.startedAt; return ms < 1000 ? 0 : Math.round(this.cultivation * 3600_000 / ms); }

  step(v: View, s: Settings): Step {
    const { me, now } = v, still = { dx: 0, dy: 0 };
    if (me.map !== this.map) { this.map = me.map; this.anchor = { x: me.x, y: me.y }; } // the player took a gate
    if (v.pills) this.warned = false;
    if (v.steering) return { ...still, note: 'Nhường bạn điều khiển' };
    const ready = (k: string) => now >= (this.readyAt.get(k) ?? 0);
    const act = (action: string) => { this.used(action, now); this.nextAt = now + ACTION_GAP_MS; return action; };
    let noPill = false;
    if (now >= this.nextAt) {
      const heal = chooseHeal(me, v.pills, s, ready, this.info);
      if (heal === 'pill' || heal === 'e') return { ...still, action: act(heal), note: 'Đang hồi khí huyết' };
      if (heal === 'no-pill' && !this.warned) noPill = this.warned = true;
    }
    const walk = (goal: Point) => { const to = v.headFor?.(goal) ?? goal, d = gap(to, me) || 1; return { dx: (to.x - me.x) / d, dy: (to.y - me.y) / d }; };
    const target = chooseTarget(me, v.mobs, v.foes, this.anchor, s, this.info.normal.range);
    if (!target) {
      const here = v.mobs.filter(m => m.map === me.map);
      const note = here.length && here.every(m => m.boss) && !s.boss ? 'Chỉ có boss, bật Đánh boss để cày' : !here.length ? 'Nơi này không có quái' : 'Đang chờ quái';
      const home = s.scope === 'spot' && gap(me, this.anchor) > 20;
      return { ...(home ? walk(this.anchor) : still), noPill, note };
    }
    // The server strikes whatever stands nearest, not what we picked. While that is a boss we must not touch, step closer to the target instead.
    const dist = gap(target, me), struck = nearest(v.mobs.filter(m => m.alive && m.map === me.map), me)!;
    const blocked = struck.boss && !s.boss;
    const move = dist > (blocked ? 16 : STAND_OFF) ? walk(target) : still, note = 'Đang cày';
    if (blocked || move !== still || now < this.nextAt) return { ...move, noPill, note };
    const skill = chooseSkill(me, dist, Math.min(Infinity, ...v.foes.map(f => gap(f, me))), s, ready, this.info);
    return { ...still, noPill, note, action: skill && act(skill) };
  }
}

const KEY = 'cuutieu-treo-may';
let current: Settings | undefined;
/** Cheap enough to ask every frame, so a change in the panel works at once. */
export const loadSettings = () => (current ??= readSettings(localStorage.getItem(KEY)));
export function saveSettings(s: Settings) { current = s; localStorage.setItem(KEY, JSON.stringify(s)); }

/** "4:05" or "1:02:09". */
export function clockText(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 1000)), two = (n: number) => String(n).padStart(2, '0');
  return t < 3600 ? `${Math.floor(t / 60)}:${two(t % 60)}` : `${Math.floor(t / 3600)}:${two(Math.floor(t / 60) % 60)}:${two(t % 60)}`;
}
