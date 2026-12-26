// The asset release is pinned by tag and SHA-256, the download script enforces the pin, and CI and Docker use that script.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const root = new URL('../', import.meta.url), at = (p) => new URL(p, root).pathname;
const text = (p) => fs.readFileSync(at(p), 'utf8');
const lock = Object.fromEntries(text('scripts/assets.lock').split('\n').filter((l) => /^[A-Z0-9_]+=/.test(l)).map((l) => l.split('=')));

test('assets.lock pins repo, tag and a SHA-256', () => {
  assert.match(lock.ASSET_REPO, /^[\w.-]+\/[\w.-]+$/);
  assert.match(lock.ASSET_TAG, /^v\d+\.\d+\.\d+-assets$/);
  assert.match(lock.ASSET_SHA256, /^[0-9a-f]{64}$/);
});

test('CI and Docker fetch through the lock, and the CI cache key follows it', () => {
  const ci = text('.github/workflows/ci.yml'), docker = text('Dockerfile');
  assert.match(ci, /hashFiles\('scripts\/assets\.lock'/);
  assert.match(ci, /fetch-assets\.sh --if-stale/);
  assert.match(ci, /scripts\/rebuild-art\.sh/);
  assert.match(docker, /fetch-assets\.sh --if-stale/);
  for (const f of ['.github/workflows/ci.yml', 'Dockerfile', 'README.md', 'DEPLOY.md']) assert.doesNotMatch(text(f), /v0\.2\.1-assets\.tar|assets-v0\.2\.1/, `${f} still names a tag by hand`);
});

// Runs the real script in a scratch project against a local archive served over file://.
function fetchIn(sha, args = [], base) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
  const src = path.join(dir, 'src'); fs.mkdirSync(path.join(src, 'public/assets'), { recursive: true });
  fs.writeFileSync(path.join(src, 'public/assets/a.png'), 'pixels');
  const repo = path.join(dir, 'repo'); fs.mkdirSync(path.join(repo, 'scripts'), { recursive: true });
  fs.copyFileSync(at('scripts/fetch-assets.sh'), path.join(repo, 'scripts/fetch-assets.sh'));
  fs.copyFileSync(at('scripts/assets.lock'), path.join(repo, 'scripts/assets.lock'));
  const archive = path.join(dir, 'assets-v9.9.9-assets.tar.gz');
  execFileSync('tar', ['-czf', archive, '-C', src, 'public']);
  const good = createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
  const run = (want, extra = [], url = `file://${dir}`) => spawnSync('sh', ['scripts/fetch-assets.sh', ...extra], {
    cwd: repo, encoding: 'utf8', env: { ...process.env, ASSET_TAG: 'v9.9.9-assets', ASSET_SHA256: want, ASSET_BASE_URL: url },
  });
  return { repo, good, run };
}

test('fetch-assets.sh refuses an archive whose SHA-256 differs from the pin and extracts nothing', () => {
  const { repo, run } = fetchIn();
  const r = run('0'.repeat(64));
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /SHA-256/);
  assert.ok(!fs.existsSync(path.join(repo, 'public')), 'nothing may be extracted');
  assert.ok(!fs.existsSync(path.join(repo, 'assets-v9.9.9-assets.tar.gz')), 'the bad archive is removed');
});

test('fetch-assets.sh extracts a matching archive, stamps the release and skips a current one with --if-stale', () => {
  const { repo, good, run } = fetchIn();
  const r = run(good);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(path.join(repo, 'public/assets/a.png'), 'utf8'), 'pixels');
  assert.equal(fs.readFileSync(path.join(repo, 'public/assets/.release'), 'utf8'), `v9.9.9-assets ${good}`);
  const again = run(good, ['--if-stale'], 'file:///nonexistent'); // would fail if it tried to download
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, /nothing to do/);
  const moved = run('1'.repeat(64), ['--if-stale']); // the pin changed: the old stamp no longer counts
  assert.notEqual(moved.status, 0);
});

test('each folder has its own stamp, dropped files go away and local files stay', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-')), repo = path.join(dir, 'repo'), sha = {};
  fs.mkdirSync(path.join(repo, 'scripts'), { recursive: true });
  for (const f of ['fetch-assets.sh', 'assets.lock']) fs.copyFileSync(at(`scripts/${f}`), path.join(repo, 'scripts', f));
  for (const v of ['v1', 'v2']) {
    for (const p of ['public/assets', 'src/client/assets-raw']) {
      fs.mkdirSync(path.join(dir, v, p), { recursive: true }); fs.writeFileSync(path.join(dir, v, p, 'a.txt'), v);
      if (v === 'v1') fs.writeFileSync(path.join(dir, v, p, 'dropped file.txt'), v);
    }
    const archive = path.join(dir, `assets-${v}.tar.gz`);
    execFileSync('tar', ['-czf', archive, '-C', path.join(dir, v), 'public', 'src']);
    sha[v] = createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
  }
  const run = (v, only, ...args) => { const r = spawnSync('sh', ['scripts/fetch-assets.sh', ...args], { cwd: repo, encoding: 'utf8', env: { ...process.env, ASSET_TAG: v, ASSET_SHA256: sha[v], ASSET_BASE_URL: `file://${dir}`, FETCH_ONLY: only } }); return r; };
  const both = 'public/assets src/client/assets-raw', read = (p) => fs.readFileSync(path.join(repo, p), 'utf8');
  assert.equal(run('v1', both).status, 0);
  fs.writeFileSync(path.join(repo, 'public/assets/mine.txt'), 'local');
  assert.equal(run('v2', 'public/assets').status, 0);
  assert.equal(read('src/client/assets-raw/a.txt'), 'v1');
  const r = run('v2', both, '--if-stale'); // public/assets is current, the raw sheets are not
  assert.equal(r.status, 0, r.stderr);
  assert.equal(read('src/client/assets-raw/a.txt'), 'v2');
  for (const p of both.split(' ')) assert.ok(!fs.existsSync(path.join(repo, p, 'dropped file.txt')), p);
  assert.equal(read('public/assets/mine.txt'), 'local');
  assert.match(run('v2', both, '--if-stale').stdout, /nothing to do/);
  assert.equal(run('v2', both, 'v0.2.1-assets').status, 2, 'a tag argument is refused, not ignored');
});

test('FETCH_ONLY works on an archive without folder entries when tar only matches exact names, as on Alpine', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-')), repo = path.join(dir, 'repo'), src = path.join(dir, 'src'), bin = path.join(dir, 'bin');
  for (const d of [path.join(repo, 'scripts'), path.join(src, 'public/assets/hud'), path.join(src, 'src/client/assets-raw'), bin]) fs.mkdirSync(d, { recursive: true });
  for (const f of ['fetch-assets.sh', 'assets.lock']) fs.copyFileSync(at(`scripts/${f}`), path.join(repo, 'scripts', f));
  const files = ['public/assets/a b.png', 'public/assets/hud/c.png', 'src/client/assets-raw/d.png'];
  for (const f of files) fs.writeFileSync(path.join(src, f), f);
  const archive = path.join(dir, 'assets-v9.9.9-assets.tar.gz');
  execFileSync('tar', ['-czf', archive, '-C', src, ...files]);
  // Stands in for BusyBox tar: a member given on the command line must be an exact entry.
  const real = execFileSync('sh', ['-c', 'command -v tar'], { encoding: 'utf8' }).trim();
  fs.writeFileSync(path.join(bin, 'tar'), `#!/bin/sh
if [ "$1" = -xzf ] && [ $# -gt 2 ] && [ "$3" != -T ]; then
  archive="$2"; shift 2
  for m in "$@"; do "${real}" -tzf "$archive" | grep -Fx "$m" >/dev/null || { echo "tar: $m: not found in archive" >&2; exit 1; }; done
  exec "${real}" -xzf "$archive" "$@"
fi
exec "${real}" "$@"
`, { mode: 0o755 });
  const sha = createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
  const run = (only) => spawnSync('sh', ['scripts/fetch-assets.sh'], { cwd: repo, encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, ASSET_TAG: 'v9.9.9-assets', ASSET_SHA256: sha, ASSET_BASE_URL: `file://${dir}`, FETCH_ONLY: only } });
  const r = run('public/assets');
  assert.equal(r.status, 0, r.stderr);
  for (const f of files.slice(0, 2)) assert.equal(fs.readFileSync(path.join(repo, f), 'utf8'), f);
  assert.ok(!fs.existsSync(path.join(repo, 'src')), 'only the wanted folder is extracted');
  const missing = run('public/none');
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr, /no files under public\/none/);
  assert.ok(!fs.existsSync(path.join(repo, 'public/none')), 'a missing folder is not stamped');
});
