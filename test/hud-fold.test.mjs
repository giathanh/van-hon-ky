import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PARTS, loadFolded, questMoved, readFolded, saveFolded, separateSpace } from '../src/client/hud-fold.ts';

const OPEN = { minh: false, viec: false, chieu: false };
const memory = (data = {}) => () => ({ getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } });

test('first visit and damaged data leave every part open', () => {
  for (const json of [null, '', '{', 'null', '1', '"minh"', '[]', '[true,true,true]', '{"minh":"true","viec":1,"chieu":null}', '{"__proto__":{"minh":true}}'])
    assert.deepEqual(readFolded(json), OPEN, String(json));
});

test('a damaged part does not take the others with it, unknown keys are dropped', () => {
  assert.deepEqual(readFolded('{"minh":true,"viec":"x","other":true}'), { ...OPEN, minh: true });
});

test('each part is saved and read back on its own', () => {
  for (const part of PARTS) {
    const store = memory();
    assert.deepEqual(loadFolded(store), OPEN);
    saveFolded({ ...OPEN, [part]: true }, store);
    assert.deepEqual(loadFolded(store), { ...OPEN, [part]: true });
    saveFolded(OPEN, store);
    assert.deepEqual(loadFolded(store), OPEN);
  }
});

test('blocked storage neither throws nor folds anything', () => {
  const blocked = () => { throw new Error('SecurityError'); };
  assert.deepEqual(loadFolded(blocked), OPEN);
  assert.doesNotThrow(() => saveFolded({ ...OPEN, minh: true }, blocked));
});

test('the folded tracker is marked for a new quest or new progress only', () => {
  const at = (title, progress) => ({ title, progress });
  assert.equal(questMoved(undefined, at('a', '1/5')), false, 'just logged in');
  assert.equal(questMoved(at('a', '1/5'), at('a', '1/5')), false);
  assert.equal(questMoved(at('a', ''), at('a', '0/5')), false, 'the world finished loading');
  assert.equal(questMoved(at('a', '1/5'), at('a', '2/5')), true);
  assert.equal(questMoved(at('a', '5/5'), at('b', '')), true);
});

test('every part has a labelled fold button of its own, never inside another button', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const part of PARTS) {
    const at = html.indexOf(`data-thu="${part}"`);
    assert.ok(at > 0, part);
    const tag = html.slice(html.lastIndexOf('<button', at), html.indexOf('>', at));
    assert.match(tag, /aria-label="[^"]+"/); assert.match(tag, /aria-expanded="true"/); assert.match(tag, new RegExp(`aria-controls="${part}"`));
    const before = html.slice(0, html.lastIndexOf('<button', at));
    assert.equal(before.match(/<button\b/g).length, before.match(/<\/button>/g).length, `${part}: nested in a button`);
  }
});

test('Space never both folds and attacks', () => {
  const on = {}; let dropped = 0;
  separateSpace({ addEventListener: (type, run) => { on[type] = run; } }, () => { dropped++; });
  const fire = (type, fold, code) => {
    const e = { code, target: { closest: (s) => (s === '[data-thu]' && fold ? {} : null) }, prevented: false, stopped: false, preventDefault() { this.prevented = true; }, stopPropagation() { this.stopped = true; } };
    on[type](e); return e;
  };
  assert.equal(fire('mousedown', true).prevented, true, 'a mouse press must not focus the fold button');
  assert.equal(dropped, 1);
  assert.equal(fire('mousedown', false).prevented, false); assert.equal(dropped, 1);
  const space = fire('keydown', true, 'Space');
  assert.equal(space.stopped, true, 'the game must not see it'); assert.equal(space.prevented, false, 'the button still has to be pressed');
  assert.equal(fire('keydown', true, 'KeyW').stopped, false, 'walking goes on');
  assert.equal(fire('keydown', false, 'Space').stopped, false, 'attacking goes on');
});
