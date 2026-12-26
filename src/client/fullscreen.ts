// Hides the browser's own bars while playing on a phone. The Fullscreen API also works on plain http, where the game cannot be installed as an app.
// No DOM at load time: test/fullscreen.test.mjs loads this file directly.

/** Phones in either direction: the login form may be filled in upright. */
export const PHONE = '(pointer:coarse) and (max-height:600px), (pointer:coarse) and (max-width:600px)';

type Page = Pick<Document, 'fullscreenEnabled' | 'fullscreenElement' | 'exitFullscreen'> & { documentElement: Pick<HTMLElement, 'requestFullscreen'> };
type Turn = { lock?: (to: 'landscape') => Promise<void> };

/** Resolves to whether the page is full screen now. Browsers refuse without a recent tap, and that must never stop the game. */
export async function enterFullscreen(page: Page = document, turn = globalThis.screen?.orientation as Turn | undefined): Promise<boolean> {
  if (!page.fullscreenEnabled) return false;
  try { if (!page.fullscreenElement) await page.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { return false; }
  try { await turn?.lock?.('landscape'); } catch { /* not every browser can hold the screen sideways */ }
  return true;
}

/** Goes full screen when a phone enters the world, and keeps a menu button to leave and come back. */
export function mountFullscreen(button: HTMLButtonElement) {
  button.hidden = !document.fullscreenEnabled; // Safari on iPhone may not offer it for a page
  if (button.hidden) return;
  const label = button.querySelector('span')!;
  const paint = () => {
    const on = !!document.fullscreenElement;
    label.textContent = on ? 'Thu nhỏ' : 'Phóng to';
    button.title = on ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  };
  document.addEventListener('fullscreenchange', paint); paint();
  button.addEventListener('click', () => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}); else void enterFullscreen(); });
  window.addEventListener('cuutieu-login', async () => {
    if (!matchMedia(PHONE).matches || await enterFullscreen()) return;
    // A slow login or an automatic one leaves no recent tap to act on, so the first tap in the world does it.
    // The button handles its own tap: entering here first would make its click leave again.
    window.addEventListener('pointerup', e => { if (!button.contains(e.target as Node)) void enterFullscreen(); }, { once: true });
  });
}
