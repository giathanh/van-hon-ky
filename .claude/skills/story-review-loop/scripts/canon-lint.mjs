#!/usr/bin/env node
// Chặn "bản cũ còn sót": mỗi sự thật đã được phân xử ghi một dòng ở bảng §1 của
// docs/story/reviews/canon-decisions.md, kèm regex của cách viết CŨ (sai). Script grep toàn bộ docs/story/
// và báo mọi dòng còn khớp. Đây là loại lỗi lặp nhiều nhất qua các vòng review v1–v3.
//
// Cách dùng (từ thư mục gốc dự án):
//   node canon-lint.mjs                         # kiểm theo canon-decisions.md, thoát 1 nếu còn chỗ sót
//   node canon-lint.mjs --extra a.md b.md       # kiểm thêm các bảng đề xuất (cùng định dạng) trước khi gộp
//   node canon-lint.mjs --test "<regex>" [--allow "<regex>"]   # grep theo ý trên docs/story/, không tính lỗi
//   node canon-lint.mjs --list                  # in các quyết định đang có
import fs from 'fs';
import path from 'path';

const STORY = path.resolve('docs/story');
const DEFAULT = path.join(STORY, 'reviews/canon-decisions.md');
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const extras = (() => { const i = args.indexOf('--extra'); if (i < 0) return []; const out = []; for (let j = i + 1; j < args.length && !args[j].startsWith('--'); j++) out.push(args[j]); return out; })();

const SKIP = new Set(['reviews', 'visualization', 'node_modules']);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (SKIP.has(e.name) ? [] : walk(path.join(d, e.name))) : (e.name.endsWith('.md') && e.name !== 'CHANGELOG.md' ? [path.join(d, e.name)] : []));
const files = walk(STORY).map((f) => ({ rel: path.relative(STORY, f).split(path.sep).join('/'), lines: fs.readFileSync(f, 'utf8').split('\n') }));
const norm = (s) => s.replace(/[   ]/g, ' ').replace(/−/g, '-');
const re = (s) => new RegExp(s, 'iu');

// Đọc bảng §1: | # | Giai đoạn | Sự thật | Chuẩn | Nguồn chuẩn | Mẫu cũ (regex) | Bỏ qua nếu dòng khớp (regex) |
function readDecisions(file) {
  const text = fs.readFileSync(file, 'utf8');
  const start = text.search(/^## 1\./m), end = text.search(/^## 2\./m);
  const body = start >= 0 ? text.slice(start, end > start ? end : undefined) : text;
  const out = [];
  for (const line of body.split('\n')) {
    if (!line.startsWith('|')) continue;
    const cells = line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim().replace(/^`(.*)`$/, '$1').replace(/\\\|/g, '|'));
    if (!/^C[\d?]*$/.test(cells[0] || '')) continue;
    const [id, phase, fact, canon, source, bad, allow] = cells;
    if (!bad || bad === '—') continue;
    out.push({ id, phase, fact, canon, source, bad, allow: allow && allow !== '—' ? allow : null, from: path.basename(file) });
  }
  return out;
}

function scan(bad, allow) {
  const hits = [];
  for (const f of files) f.lines.forEach((l, i) => {
    const s = norm(l);
    const m = s.match(bad);
    if (m && !(allow && allow.test(s))) hits.push({ at: `${f.rel}:${i + 1}`, text: s.slice(Math.max(0, m.index - 50), m.index + m[0].length + 50).trim() });
  });
  return hits;
}

if (opt('--test')) {
  const hits = scan(re(norm(opt('--test'))), opt('--allow') ? re(norm(opt('--allow'))) : null);
  for (const h of hits) console.log(`${h.at}  …${h.text}…`);
  console.log(`${hits.length} dòng khớp.`);
  process.exit(0);
}

const decisions = [...(fs.existsSync(DEFAULT) ? readDecisions(DEFAULT) : []), ...extras.flatMap(readDecisions)];
if (!fs.existsSync(DEFAULT)) console.log(`(Chưa có ${path.relative(process.cwd(), DEFAULT)} – chỉ kiểm --extra.)`);
if (args.includes('--list')) { for (const d of decisions) console.log(`${d.id} [${d.phase}] ${d.fact} → ${d.canon}  (${d.from})`); process.exit(0); }

let bad = 0, broken = 0;
for (const d of decisions) {
  let rb, ra;
  try { rb = re(norm(d.bad)); ra = d.allow ? re(norm(d.allow)) : null; } catch (e) { console.log(`[regex hỏng] ${d.id}: ${e.message}`); broken++; continue; }
  const hits = scan(rb, ra);
  if (!hits.length) continue;
  bad += hits.length;
  console.log(`\n${d.id} [${d.phase}] ${d.fact}\n  Chuẩn: ${d.canon} (nguồn: ${d.source})`);
  for (const h of hits) console.log(`  - ${h.at}  …${h.text}…`);
}
console.log(`\ncanon-lint: ${decisions.length} quyết định · ${bad} chỗ còn cách viết cũ · ${broken} regex hỏng`);
process.exit(bad || broken ? 1 : 0);
