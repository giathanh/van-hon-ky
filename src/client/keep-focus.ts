/** Keyboard focus survives a list being rebuilt: remember where it sat, put it back on the same slot afterwards. */
const lost = () => !document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected;

/** Child indexes leading from `root` down to `target`, or null when `target` is not inside `root`. */
export function pathTo(root: Element, target: Element | null): number[] | null {
  if (!target || target === root || !root.contains(target)) return null;
  const path: number[] = [];
  for (let n: Element = target; n !== root; n = n.parentElement!) path.unshift(Array.prototype.indexOf.call(n.parentElement!.children, n));
  return path;
}

/** Follows `path` as far as it still exists; where it breaks, the nearest focusable thing under the last element reached. */
export function followPath(root: Element, path: number[]): HTMLElement | null {
  let n: Element = root;
  for (const i of path) { const next = n.children[i]; if (!next) break; n = next; }
  if (n === root) return null;
  if (n instanceof HTMLElement && n.matches('button,[href],input,select,textarea,[tabindex]') && !(n as HTMLButtonElement).disabled) return n;
  return n.querySelector<HTMLElement>('button:not(:disabled),[href],input,select,textarea,[tabindex]');
}

/** Call before the rebuild; call the result after it. Does nothing unless focus was inside `root` and has since been lost. */
export function keepFocus(root: Element): () => void {
  const path = pathTo(root, document.activeElement);
  return () => { if (path && lost()) followPath(root, path)?.focus({ preventScroll: true }); };
}
