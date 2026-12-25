import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAT_KEY, loadChatOpen, readChatOpen, saveChatOpen } from '../src/client/chat-state.ts';

const memory = (data = {}) => ({ getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); }, data });

test('chat state: open unless the player closed it', () => {
  assert.equal(readChatOpen(null), true);
  assert.equal(readChatOpen(undefined), true);
  assert.equal(readChatOpen('1'), true);
  assert.equal(readChatOpen('0'), false);
});

test('chat state: damaged data falls back to open', () => {
  for (const bad of ['', 'null', 'false', '{"open":false}', 'undefined', '00']) assert.equal(readChatOpen(bad), true, bad);
});

test('chat state: the choice survives a reload', () => {
  const store = memory();
  assert.equal(loadChatOpen(store), true);
  saveChatOpen(store, false);
  assert.equal(store.data[CHAT_KEY], '0');
  assert.equal(loadChatOpen(store), false);
  saveChatOpen(store, true);
  assert.equal(loadChatOpen(store), true);
});

test('chat state: blocked storage never throws', () => {
  const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('full'); } };
  assert.equal(loadChatOpen(blocked), true);
  assert.doesNotThrow(() => saveChatOpen(blocked, false));
  assert.equal(loadChatOpen(undefined), true);
  assert.doesNotThrow(() => saveChatOpen(undefined, false));
});
