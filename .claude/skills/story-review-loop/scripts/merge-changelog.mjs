#!/usr/bin/env node
// Gộp ghi chú của các agent sửa trong một vòng:
//  1. <scratch>/changelog-notes-<nhóm>.md → mỗi nhóm một dòng bảng ở docs/story/CHANGELOG.md. Số phiên bản tăng tiếp
//     từ dòng cuối (vòng mới: minor + 1, ví dụ 1.6.4 → 1.7, 1.7.1, 1.7.2…).
//  2. <scratch>/canon-<nhóm>.md → các dòng quyết định chuẩn (bảng cùng cột với §1 của canon-decisions.md,
//     cột # ghi "C?") được đánh số tiếp và chèn vào cuối bảng §1 của docs/story/reviews/canon-decisions.md.
// Sau khi gộp, các file được chuyển vào <scratch>/merged-<vòng>/ để không gộp hai lần.
// Cách dùng: node merge-changelog.mjs <scratch-dir> --round <nhãn> [--dry]
//   <nhãn> là số (→ "review vòng N") hoặc chuỗi như "P4-r2" (→ "review giai đoạn P4, vòng 2").
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const scratch = args[0];
const ri = args.indexOf('--round');
const round = ri >= 0 ? args[ri + 1] : undefined;
const dry = args.includes('--dry');
if (!scratch || !round) {
  console.error('Cách dùng: node merge-changelog.mjs <scratch-dir> --round <nhãn> [--dry]');
  process.exit(1);
}
const pr = round.match(/^(P\d+)-r(\d+)$/i);
const roundText = /^\d+$/.test(round) ? `review vòng ${round}` : pr ? `review giai đoạn ${pr[1].toUpperCase()}, vòng ${pr[2]}` : `review ${round}`;

// ---------- 1. CHANGELOG
const CHANGELOG = path.resolve('docs/story/CHANGELOG.md');
const log = fs.readFileSync(CHANGELOG, 'utf8');
const versions = [...log.matchAll(/^\|\s*\d{4}-\d{2}-\d{2}\s*\|\s*(\d+)\.(\d+)(?:\.(\d+))?\s*\|/gm)];
const last = versions.at(-1);
let major = last ? +last[1] : 1, minor = last ? +last[2] + 1 : 0, patch = 0;
const nextVersion = () => (patch === 0 ? `${major}.${minor}` : `${major}.${minor}.${patch}`) + (patch++, '');

const LABEL = {
  'luat-nen': 'nhóm luật nền & cân bằng',
  'the-gioi': 'nhóm thế giới, sự kiện, chương',
  'nhan-vat': 'nhóm cảnh giới, tông, nhân vật',
  'nguoi-choi': 'nhóm hệ thống người chơi',
  'than-binh': 'nhóm thần binh & cân bằng',
  'hon-hoan': 'nhóm võ hồn & hồn hoàn',
  'cong-cu': 'nhóm công cụ & sơ đồ',
  'main': 'main (CHANGELOG, đính chính)',
};
const list = (re) => fs.readdirSync(scratch).filter((f) => re.test(f));
const notes = list(/^changelog-notes-.+\.md$/);
const canons = list(/^canon-.+\.md$/);
if (!notes.length && !canons.length) { console.log('Không có file ghi chú nào để gộp.'); process.exit(0); }
const key = (f) => f.replace(/^changelog-notes-|^canon-|\.md$/g, '');
const order = Object.keys(LABEL);
notes.sort((a, b) => ((order.indexOf(key(a)) + 99) % 99) - ((order.indexOf(key(b)) + 99) % 99) || a.localeCompare(b));

const today = new Date().toISOString().slice(0, 10);
const rows = [];
for (const f of notes) {
  const raw = fs.readFileSync(path.join(scratch, f), 'utf8');
  const lines = raw.split('\n').map((l) => l.replace(/^\s*[-*]\s*/, '').replace(/^#+\s*/, '').trim()).filter(Boolean);
  if (!lines.length) continue;
  const content = lines.join('; ').replace(/\|/g, '/');
  const paths = [...new Set([...raw.matchAll(/\b(?:world|systems|main-story|characters|factions|weapons|player-progression|side-stories|relationships|tools)\/[\w./-]+|\b(?:README|registry|CHANGELOG)\.md/g)].map((m) => m[0].replace(/[.,;:)]+$/, '')))];
  const label = LABEL[key(f)] || `nhóm ${key(f)}`;
  rows.push(`| ${today} | ${nextVersion()} | Sửa theo ${roundText} – ${label}. ${content} | ${paths.slice(0, 25).join(', ') || '—'} | verify.sh |`);
}

// ---------- 2. canon-decisions
const DECISIONS = path.resolve('docs/story/reviews/canon-decisions.md');
let dtext = fs.existsSync(DECISIONS) ? fs.readFileSync(DECISIONS, 'utf8') : '';
const maxC = Math.max(0, ...[...dtext.matchAll(/^\|\s*C(\d+)\s*\|/gm)].map((m) => +m[1]));
let nextC = maxC + 1;
const crow = [];
for (const f of canons) {
  for (const line of fs.readFileSync(path.join(scratch, f), 'utf8').split('\n')) {
    if (!/^\|\s*C[?\d]*\s*\|/.test(line)) continue;
    crow.push(line.replace(/^\|\s*C[?\d]*\s*\|/, `| C${String(nextC++).padStart(2, '0')} |`).trim());
  }
}

if (dry) {
  console.log(rows.join('\n') || '(không có dòng CHANGELOG)');
  console.log(crow.length ? `\nQuyết định chuẩn mới:\n${crow.join('\n')}` : '\n(không có quyết định chuẩn mới)');
  process.exit(0);
}
if (rows.length) fs.appendFileSync(CHANGELOG, (log.endsWith('\n') ? '' : '\n') + rows.join('\n') + '\n');
if (crow.length) {
  if (!dtext) { console.error(`Không thấy ${DECISIONS}; không gộp được quyết định chuẩn.`); process.exit(1); }
  // chèn ngay sau dòng bảng cuối cùng của §1
  const s2 = dtext.search(/^## 2\./m);
  const head = s2 > 0 ? dtext.slice(0, s2) : dtext, tail = s2 > 0 ? dtext.slice(s2) : '';
  const lines = head.split('\n');
  let lastRow = -1; lines.forEach((l, i) => { if (l.startsWith('|')) lastRow = i; });
  lines.splice(lastRow + 1, 0, ...crow);
  fs.writeFileSync(DECISIONS, lines.join('\n') + tail);
}
const done = path.join(scratch, `merged-${round.replace(/[^\w.-]/g, '_')}`);
fs.mkdirSync(done, { recursive: true });
for (const f of [...notes, ...canons]) fs.renameSync(path.join(scratch, f), path.join(done, f));
console.log(`CHANGELOG: +${rows.length} dòng (${rows.map((r) => r.split('|')[2].trim()).join(', ') || '—'}). canon-decisions: +${crow.length} quyết định. Ghi chú đã chuyển vào ${done}`);
