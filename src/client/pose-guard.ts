// Which picture a player's body may show, and when a late cast frame must be dropped. No Phaser: test/pose-guard.test.mjs loads this file directly.

/** What the body shows: the dead pose, the Hắc Long Nộ shadow, a drawn cast/sit frame, or the living figure. */
export type Shown = 'living' | 'death' | 'shadow' | 'cast';

/** The picture the body must settle on, dying first, then the rage shadow, then a drawn cast frame. */
export const bodyPlan = (s: { dead: boolean; raging: boolean; casting: boolean }): Shown =>
  s.dead ? 'death' : s.raging ? 'shadow' : s.casting ? 'cast' : 'living';

/**
 * True when what is on screen was left by another state and nothing in the new one repaints it on its own:
 * a death frame after a revive, the shadow after the rage, or anything but the shadow while the rage runs.
 */
export const needsRepaint = (shown: Shown | undefined, plan: Shown): boolean =>
  shown !== plan && (plan === 'shadow' || (plan !== 'death' && (shown === 'death' || shown === 'shadow')));

export type CastFrame = {
  now: number; castUntil: number; rageUntil: number; meditating: boolean;
  /** The cast this frame belongs to, and the one running now. */
  castId: number; liveId: number;
  /** The outfit the cast was drawn for, and the one worn now. */
  castedAs: string; wearing: string;
};
/** A cast frame is shown only while its own cast runs in the outfit it was drawn for. */
export const castFrameAllowed = (f: CastFrame): boolean =>
  f.castId === f.liveId && f.castedAs === f.wearing && f.now < f.castUntil && f.now >= f.rageUntil && !f.meditating;
