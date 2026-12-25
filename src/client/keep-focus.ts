/** Keyboard focus survives a list being rebuilt: remember where it sat, put it back on the same slot afterwards. */
const lost = () => !document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected;

/** Child indexes leading from `root` down to `target`, or null when `target` is not inside `root`. */
export function pathTo(root: Element, target: Element | null): number[] | null {
  if (!target || target === root || !root.contains(target)) return null;
  const path: number[] = [];
  for (let n: Element = target; n !== root; n = n.parentElement!) path.unshift(Array.prototype.indexOf.call(n.parentElement!.children, n));
  return path;
}

const USABLE = 'button:not(:disabled),[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not(:disabled)';

/** Follows `path` as far as it still exists. Where it breaks or ends on something that is off (a reward already
 *  claimed), takes the nearest usable control: inside it first, then the next one around it, else the one before. */
export function followPath(root: Element, path: number[]): HTMLElement | null {
  let n: Element = root;
  for (const i of path) { const next = n.children[i]; if (!next) break; n = next; }
  if (n === root) return null;
  if (n.matches(USABLE)) return n as HTMLElement;
  for (let scope: Element | null = n; scope; scope = scope === root ? null : scope.parentElement) {
    const found = [...scope.querySelectorAll<HTMLElement>(USABLE)];
    if (found.length) return found.find(x => n.compareDocumentPosition(x) & 4 /* follows n */) ?? found[found.length - 1];
  }
  return null;
}

/** Call before the rebuild; call the result after it. Does nothing unless focus was inside `root` and has since been lost. */
export function keepFocus(root: Element): () => void {
  const path = pathTo(root, document.activeElement);
  return () => { if (path && lost()) followPath(root, path)?.focus({ preventScroll: true }); };
}
