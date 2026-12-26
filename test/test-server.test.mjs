// test-server/patch.mjs lifts the limits by replacing exact lines of src/server. This fails when one of them changes.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

test('the patches of the test server still match the game', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vhk-test-server-'));
  try {
    fs.cpSync('src/server', dir, { recursive: true });
    execFileSync(process.execPath, ['test-server/patch.mjs', dir], { stdio: 'pipe' });
    assert.match(fs.readFileSync(path.join(dir, 'index.ts'), 'utf8'), /app\.use\(gate\)/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
test('the game itself has no trace of the test server', () => {
  assert.doesNotMatch(fs.readFileSync('src/server/index.ts', 'utf8'), /dev\.js|TEST_KEY/);
});
