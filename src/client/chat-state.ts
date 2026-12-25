// Whether the chat frame is open, kept on the player's machine. Pure on purpose (no DOM at load time):
// test/chat-state.test.mjs loads this file directly. Open is the default, so damaged or missing data means open.

export const CHAT_KEY = 'cuutieu-chat-open';

/** Only an explicit "0" hides the chat. */
export const readChatOpen = (raw: string | null | undefined): boolean => raw !== '0';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** A blocked or full storage (private mode, quota) must not break the HUD. */
export function loadChatOpen(store: Store | undefined): boolean {
  try { return readChatOpen(store?.getItem(CHAT_KEY)); } catch { return true; }
}
export function saveChatOpen(store: Store | undefined, open: boolean) {
  try { store?.setItem(CHAT_KEY, open ? '1' : '0'); } catch { /* the choice just lasts until the page closes */ }
}
