// Which parts of the HUD the player has folded, kept on this device. No DOM at load time: test/hud-fold.test.mjs loads this file directly.

/** Element ids of the parts that fold: the character, the quest tracker and the skill bar. */
export const PARTS = ['minh', 'viec', 'chieu'] as const;
export type Part = typeof PARTS[number];
export type Folded = Record<Part, boolean>;

/** Reads the saved state; anything missing or damaged means unfolded. */
export function readFolded(json: string | null): Folded {
  let raw: any; try { raw = JSON.parse(json ?? ''); } catch { /* first visit or damaged */ }
  return Object.fromEntries(PARTS.map(p => [p, raw?.[p] === true])) as Folded;
}

const KEY = 'cuutieu-hud-thu-gon';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
// Blocked or full storage must not stop the game: the HUD still folds, it is only not remembered.
export function loadFolded(store: () => Store = () => localStorage): Folded { try { return readFolded(store().getItem(KEY)); } catch { return readFolded(null); } }
export function saveFolded(folded: Folded, store: () => Store = () => localStorage) { try { store().setItem(KEY, JSON.stringify(folded)); } catch { /* not remembered */ } }

export type Quest = { title: string; progress: string };
/** Worth a mark on the folded tracker. A progress line that only now appears is the world finishing to load, not progress. */
export const questMoved = (before: Quest | undefined, now: Quest) =>
  !!before && (before.title !== now.title || !!before.progress && before.progress !== now.progress);

/**
 * Space is both the attack key of the game and the browser's "press the focused button" key; a fold button must only ever get one of the two.
 * A mouse press leaves no focus behind, so the next Space attacks and does not fold again. Space on a button reached with Tab folds and does not attack.
 */
export function separateSpace(hud: Pick<EventTarget, 'addEventListener'>, dropFocus: () => void) {
  const onFold = (e: Event) => !!(e.target as Element).closest('[data-thu]');
  // preventDefault stops the button from taking focus, and also keeps focus where it was, so that one is let go by hand.
  hud.addEventListener('mousedown', e => { if (onFold(e)) { e.preventDefault(); dropFocus(); } });
  // Phaser listens on window. The default action, the click, still happens.
  hud.addEventListener('keydown', e => { if ((e as KeyboardEvent).code === 'Space' && onFold(e)) e.stopPropagation(); });
}
