import test from 'node:test';
import assert from 'node:assert/strict';
import { followPath, pathTo } from '../src/client/keep-focus.ts';

/** Just enough of an Element tree: `button` is usable unless it is off. */
function el(tag, ...children) {
  const node = {
    tag, children, parentElement: null, off: tag === 'off',
    matches: () => tag === 'button',
    contains: other => other === node || children.some(c => c.contains(other)),
    querySelectorAll: () => children.flatMap(c => [...(c.matches() ? [c] : []), ...c.querySelectorAll()]),
    compareDocumentPosition(other) { let r = node; while (r.parentElement) r = r.parentElement; const all = flat(r); return all.indexOf(other) > all.indexOf(node) ? 4 : 2; },
  };
  for (const c of children) c.parentElement = node;
  return node;
}
const flat = n => [n, ...n.children.flatMap(flat)];

test('focus goes back to the same slot after a rebuild', () => {
  const root = el('div', el('p', el('button'), el('button')));
  assert.deepEqual(pathTo(root, root.children[0].children[1]), [0, 1]);
  assert.equal(followPath(root, [0, 1]), root.children[0].children[1]);
});

test('a button that is now off hands the focus to the next usable one, else the one before', () => {
  const next = el('div', el('p', el('button'), el('off'), el('button')));
  assert.equal(followPath(next, [0, 1]), next.children[0].children[2]);
  const last = el('div', el('p', el('button')), el('p', el('off')));
  assert.equal(followPath(last, [1, 0]), last.children[0].children[0]);
});

test('nothing usable, or nothing left of the path, moves no focus', () => {
  assert.equal(followPath(el('div', el('p', el('off'))), [0, 0]), null);
  assert.equal(followPath(el('div'), [0, 0]), null);
});
