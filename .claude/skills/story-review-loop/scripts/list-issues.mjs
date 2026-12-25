#!/usr/bin/env node
// Đọc bảng vấn đề (mục 2) của một bản review, in danh sách ID · mức độ · cụm · file
// và thống kê theo mức độ / cụm / tiêu chí. Dùng để chia việc cho các agent sửa.
// Cột được nhận theo tiêu đề bảng ("ID", "Mức…", "Cụm", "File…"), nên dùng được cho cả
// review giai đoạn (docs/story/reviews/phases/Pk-review.md) và review toàn bộ (story-review.md).
// Cách dùng: node list-issues.mjs [đường-dẫn-review] [--json]
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const json = args.includes('--json');
const file = args.find((a) => !a.startsWith('--')) || path.resolve('docs/story/reviews/story-review.md');
const text = fs.readFileSync(file, 'utf8');

// Chỉ lấy phần bảng vấn đề: từ "## 2." tới "## 3." để không lẫn bảng đối chiếu.
const start = text.search(/^## 2\./m);
const end = text.search(/^## 3\./m);
const body = start >= 0 ? text.slice(start, end > start ? end : undefined) : text;

const SEV = ['Nghiêm trọng', 'Cao', 'Trung bình', 'Thấp'];
const clean = (s) => s.replace(/\*\*/g, '').replace(/`/g, '').trim();
const issues = [];
let cols = null;
for (const line of body.split('\n')) {
  if (!line.startsWith('|')) { if (!line.trim()) continue; cols = cols && line.startsWith('#') ? null : cols; continue; }
  const cells = line.split('|').slice(1, -1).map(clean);
  if (/^ID$/i.test(cells[0])) {
    const find = (re) => cells.findIndex((c) => re.test(c));
    cols = { sev: find(/^Mức/i), cluster: find(/^Cụm/i), files: find(/^File/i), title: find(/^Vấn đề/i) };
    continue;
  }
  if (!/^\d+\.\d+$|^P\d+-\d+$/.test(cells[0] || '')) continue;
  const sev = (cols && cols.sev >= 0 ? cells[cols.sev] : cells.find((c) => SEV.includes(c))) || '?';
  const pick = (k, fb) => (cols && cols[k] >= 0 ? cells[cols[k]] : fb) || '';
  issues.push({
    id: cells[0],
    severity: SEV.find((s) => sev.startsWith(s)) || sev,
    title: pick('title', cells[1]),
    cluster: pick('cluster', ''),
    files: pick('files', cells[cells.indexOf(sev) + 1]),
    carried: /tồn từ|còn từ/i.test(line),
  });
}

if (json) { console.log(JSON.stringify(issues, null, 2)); process.exit(0); }

const bySev = Object.fromEntries(SEV.map((s) => [s, 0]));
const byCrit = {}, byCluster = {};
for (const i of issues) {
  bySev[i.severity] = (bySev[i.severity] || 0) + 1;
  const c = i.id.includes('.') ? i.id.split('.')[0] : i.id.split('-')[0];
  byCrit[c] = (byCrit[c] || 0) + 1;
  if (i.cluster) (byCluster[i.cluster] ||= []).push(i.id);
}
console.log(`Tổng: ${issues.length} vấn đề · ` + SEV.map((s) => `${s} ${bySev[s]}`).join(' · ') + ` · tồn từ vòng trước ${issues.filter((i) => i.carried).length}`);
if (Object.keys(byCrit).length > 1) console.log('Theo tiêu chí: ' + Object.entries(byCrit).sort((a, b) => a[0] - b[0]).map(([c, n]) => `${c}:${n}`).join('  '));
if (Object.keys(byCluster).length) {
  console.log('Theo cụm:');
  for (const [c, ids] of Object.entries(byCluster)) console.log(`  ${c}: ${ids.join(', ')}`);
}
console.log('');
for (const i of issues) {
  const mark = i.severity === 'Nghiêm trọng' || i.severity === 'Cao' ? '!' : ' ';
  console.log(`${mark} ${i.id.padEnd(6)} ${i.severity.padEnd(12)} ${(i.cluster || '').slice(0, 18).padEnd(18)} ${i.title.slice(0, 60).padEnd(60)} | ${i.files.slice(0, 80)}`);
}
