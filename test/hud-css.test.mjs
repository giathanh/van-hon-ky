// The HUD has seven font sizes and one look for whatever is chosen; both live in one place of hud.css.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../src/client/hud.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@font-face\{[^}]*\}/g, '');

test('every font size is one of the seven variables, except the name of the game', () => {
  assert.deepEqual([...css.matchAll(/--co-(\d+):(\d+)px/g)].map(([, name, px]) => (assert.equal(name, px), +px)), [10, 12, 14, 16, 18, 22, 28]);
  for (const [rule, selector, body] of css.matchAll(/([^{}]*)\{([^{}]*)\}/g))
    for (const [, value] of body.matchAll(/(?:^|;)\s*font(?:-size)?:([^;]*)/g))
      assert.ok(/var\(--co-\d+\)|^inherit/.test(value) || selector.trim() === '.brand h1', rule);
});

test('one rule draws the chosen tab, slot or button', () => {
  const rules = [...css.matchAll(/([^{}]*\[aria-pressed=true\][^{}]*)\{([^{}]*)\}/g)].filter(([, selector]) => !/\] b$/.test(selector));
  assert.equal(rules.length, 2, rules.map((r) => r[1]).join());
  assert.match(rules[1][2], /content:"✓"/); // told apart without colour
});
