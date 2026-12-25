#!/usr/bin/env node
// Lập "hồ sơ giai đoạn": mọi file:dòng trong docs/story/ chạm tới khoảng thời gian của một giai đoạn
// (qua năm HL, EVT-### hoặc CH-xx nhắc trong dòng), cộng các file luôn thuộc trọn giai đoạn đó.
// Reviewer và agent sửa dùng hồ sơ này để đọc ĐỦ mọi chỗ của giai đoạn, không lấy mẫu.
//
// Cách dùng (từ thư mục gốc dự án):
//   node phase-index.mjs                       # bảng tóm tắt mọi giai đoạn
//   node phase-index.mjs --phase P4 [--out D]  # hồ sơ chi tiết của P4 (ghi D/P4.md nếu có --out)
//   node phase-index.mjs --locate <file>:<dòng> # dòng đó thuộc giai đoạn nào
//   node phase-index.mjs --map-review <review.md>  # gán giai đoạn cho từng vấn đề của một bản review
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STORY = path.resolve('docs/story');
const { phases: PHASES } = JSON.parse(fs.readFileSync(path.join(HERE, '../references/phases.json'), 'utf8'));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };

// ---------- thời gian: năm thập phân, tháng 1 → .00, tháng 12 → .9167
const t = (v) => {
  if (typeof v === 'number') return v;
  const [y, m] = String(v).split('.');
  return +y + (m ? (+m - 1) / 12 : 0);
};
const span = (y, m) => (m ? [t(`${y}.${m}`), t(`${y}.${m}`)] : [+y, +y + 11 / 12]);
for (const p of PHASES) if (p.from !== undefined) { p.lo = t(p.from); p.hi = String(p.to).includes('.') ? t(p.to) : +p.to + 11 / 12; }
const timed = PHASES.filter((p) => p.lo !== undefined);
const phasesOfSpan = ([a, b]) => timed.filter((p) => a <= p.hi && b >= p.lo).map((p) => p.id);

// ---------- quét file
const SKIP = new Set(['reviews', 'visualization', 'node_modules']);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (SKIP.has(e.name) ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]);
const all = walk(STORY).map((f) => path.relative(STORY, f).split(path.sep).join('/'));
const mdFiles = all.filter((f) => f.endsWith('.md') && f !== 'CHANGELOG.md');

// EVT → thời điểm (từ world/timeline.md), CH → khoảng (period của chương)
const evt = {};
for (const m of fs.readFileSync(path.join(STORY, 'world/timeline.md'), 'utf8').matchAll(/id:\s*(EVT-\d{3})[^}\n]*?year:\s*(-?\d+)(?:,\s*month:\s*(\d+))?/g))
  evt[m[1]] = span(m[2], m[3] && m[3].padStart(2, '0'));
const chap = {};
for (const f of mdFiles.filter((f) => /^main-story\/chapter-\d+\.md$/.test(f))) {
  const s = fs.readFileSync(path.join(STORY, f), 'utf8');
  const id = s.match(/^id:\s*(CH-\d{2})/m)?.[1];
  const p = s.match(/period:\s*\{from:\s*"(\d{4})-(\d{2})",\s*to:\s*"(\d{4})-(\d{2})"/);
  if (id && p) chap[id] = [t(`${p[1]}.${p[2]}`), t(`${p[3]}.${p[4]}`)];
}

// Mốc thời gian trong một dòng
const norm = (s) => s.replace(/[   ]/g, ' ').replace(/−/g, '-');
function spansOf(line) {
  const s = norm(line), out = [];
  for (const m of s.matchAll(/\b(EVT-\d{3})\b/g)) if (evt[m[1]]) out.push(evt[m[1]]);
  for (const m of s.matchAll(/\b(CH-\d{2})\b/g)) if (chap[m[1]]) out.push(chap[m[1]]);
  // 1000–2099, có thể kèm .MM (1998.03); không lấy số dính chữ số/dấu chấm/gạch phía trước (ID, số thập phân)
  for (const m of s.matchAll(/(?<![\d.,\-\w])(1\d{3}|20\d{2})(?:\.(0[1-9]|1[0-2]))?(?![\d])/g)) out.push(span(m[1], m[2]));
  // năm âm hoặc năm nhỏ có tiền tố: "HL -30 000", "năm 300", "year: -10", "born: -2400"
  // ("năm 6 tuổi", "năm 8–12", "năm 2 · nghìn" không phải năm HL nên bị loại)
  for (const m of s.matchAll(/(?:\bHL|\bnăm|\byear:|\bborn:|\bdied:)\s*(-\s?\d{1,3}(?: \d{3})*|-?\d{1,3})(?![\d.])(?!\s*(?:tuổi|năm|tháng|ngày|người|lần|vạn|nghìn|ngàn|[–·-]))/g)) {
    const y = +m[1].replace(/\s/g, '');
    if (Number.isFinite(y)) out.push(span(y));
  }
  return out;
}

const fileScoped = (p) => (p.files || []);
const inFileScope = (p, f) => fileScoped(p).some((x) => (x.endsWith('/') ? f.startsWith(x) : f === x));

// index[phaseId][file] = [dòng…]
const index = Object.fromEntries(PHASES.map((p) => [p.id, {}]));
const lineCount = {};
const linePhases = {}; // `${file}:${n}` → Set
for (const f of mdFiles) {
  const lines = fs.readFileSync(path.join(STORY, f), 'utf8').split('\n');
  lineCount[f] = lines.length;
  lines.forEach((line, i) => {
    const ids = new Set();
    for (const sp of spansOf(line)) for (const id of phasesOfSpan(sp)) ids.add(id);
    for (const id of ids) (index[id][f] ||= []).push(i + 1);
    linePhases[`${f}:${i + 1}`] = ids;
  });
}

const ranges = (ns) => {
  const out = []; let a = null, b = null;
  for (const n of ns) { if (a === null) { a = b = n; } else if (n === b + 1) b = n; else { out.push(a === b ? `${a}` : `${a}-${b}`); a = b = n; } }
  if (a !== null) out.push(a === b ? `${a}` : `${a}-${b}`);
  return out.join(', ');
};
const label = (p) => `${p.id} · ${p.name}` + (p.lo !== undefined ? ` (${p.from} → ${p.to === 99999 ? '…' : p.to})` : '');

function dossier(p) {
  const L = [];
  L.push(`# Hồ sơ giai đoạn ${label(p)}`, '', `Trọng tâm: ${p.focus}`, '');
  L.push('Đường dẫn tính từ `docs/story/`. Hồ sơ sinh tự động bởi `phase-index.mjs`; đọc **mọi** vị trí dưới đây, không lấy mẫu.', '');
  const scoped = all.filter((f) => inFileScope(p, f));
  if (scoped.length) {
    L.push(`## A. File thuộc trọn giai đoạn (${scoped.length}) – đọc toàn bộ`, '');
    for (const f of scoped) L.push(`- ${f}${lineCount[f] ? ` (${lineCount[f]} dòng)` : ''}`);
    L.push('');
  }
  if (p.lo !== undefined) {
    const ev = Object.entries(evt).filter(([, sp]) => phasesOfSpan(sp).includes(p.id)).map(([k]) => k);
    const ch = Object.entries(chap).filter(([, sp]) => phasesOfSpan(sp).includes(p.id)).map(([k]) => k);
    L.push(`## B. Sự kiện và chương trong khoảng thời gian`, '', `- Sự kiện (${ev.length}): ${ev.join(', ') || '—'}`, `- Chương: ${ch.join(', ') || '—'}`, '');
    const rows = Object.entries(index[p.id]).filter(([f]) => !inFileScope(p, f))
      .map(([f, ns]) => ({ f, ns, share: ns.length / lineCount[f] })).sort((a, b) => b.ns.length - a.ns.length);
    const total = rows.reduce((s, r) => s + r.ns.length, 0);
    L.push(`## C. Vị trí có mốc thuộc giai đoạn (${rows.length} file, ${total} dòng)`, '');
    L.push('Mỗi số là một dòng nhắc năm / EVT / chương của giai đoạn. Đọc kèm vài dòng xung quanh (đoạn văn, bảng) để có đủ ngữ cảnh.', '');
    for (const r of rows) L.push(`- ${r.f} (${r.ns.length}): ${ranges(r.ns)}`);
    L.push('');
  }
  return L.join('\n');
}

// ---------- chế độ chạy
if (opt('--phase')) {
  const p = PHASES.find((x) => x.id === opt('--phase'));
  if (!p) { console.error(`Không có giai đoạn ${opt('--phase')}. Có: ${PHASES.map((x) => x.id).join(', ')}`); process.exit(1); }
  const text = dossier(p);
  if (opt('--out')) { fs.mkdirSync(opt('--out'), { recursive: true }); const o = path.join(opt('--out'), `${p.id}.md`); fs.writeFileSync(o, text); console.log(`Đã ghi ${o}`); }
  else console.log(text);
} else if (opt('--locate')) {
  const [f, n] = opt('--locate').replace(/^story\//, '').split(':');
  const ids = new Set(linePhases[`${f}:${n}`] || []);
  for (const p of PHASES) if (inFileScope(p, f)) ids.add(p.id);
  console.log(`${f}:${n} → ${[...ids].join(', ') || 'không có mốc thời gian (xét theo file chứa nó)'}`);
} else if (opt('--map-review')) {
  // Gán giai đoạn cho từng vấn đề: dựa trên file:dòng, ID file (CHR-205:152, CH-10:87), EVT và năm nhắc trong dòng bảng.
  const byId = {}, byBase = {};
  for (const f of mdFiles) {
    const b = path.basename(f, '.md');
    const id = b.match(/^(CHR-\d{3}|SEC-\d{2}|FAC-\d{2}|WPN-D\d{2}|WE-\d{2})/)?.[1];
    if (id) byId[id] = f;
    const c = b.match(/^chapter-(\d{2})$/); if (c) byId[`CH-${c[1]}`] = f;
    (byBase[b] ||= []).push(f);
  }
  const text = fs.readFileSync(opt('--map-review'), 'utf8');
  for (const row of text.split('\n')) {
    const cells = row.split('|').map((c) => c.trim());
    const id = cells[1]?.replace(/\*/g, '');
    if (!/^\d+\.\d+$/.test(id || '')) continue;
    const score = {};
    const bump = (ids, w) => { for (const x of ids) score[x] = (score[x] || 0) + w; };
    for (const m of row.matchAll(/([\w./-]+?)(?:\.md)?`?:(\d+)/g)) {
      const key = m[1].split('/').pop();
      const f = byId[key] || byId[key.match(/^(CHR-\d{3}|SEC-\d{2}|FAC-\d{2}|WPN-D\d{2}|WE-\d{2})/)?.[1]] || (byBase[key]?.length === 1 ? byBase[key][0] : null);
      if (!f) continue;
      bump(linePhases[`${f}:${m[2]}`] || [], 2);
      bump(PHASES.filter((p) => inFileScope(p, f)).map((p) => p.id), 1);
    }
    for (const sp of spansOf(row)) bump(phasesOfSpan(sp), 1);
    const ranked = Object.entries(score).sort((a, b) => b[1] - a[1]);
    console.log(`${id.padEnd(6)} ${ranked.length ? ranked.map(([k, v]) => `${k}(${v})`).join(' ') : '— (không xác định: main tự gán)'}  | ${(cells[2] || '').slice(0, 70)}`);
  }
} else {
  // Khối lượng = dòng của các file thuộc trọn giai đoạn + dòng có mốc ở các file khác.
  // Dùng để chia lô mỗi lần chạy skill: giai đoạn "lớn" (≥ LARGE dòng) chạy một mình, giai đoạn nhỏ ghép hai.
  const LARGE = 1500;
  const lines = (f) => lineCount[f] ?? (() => { try { return fs.readFileSync(path.join(STORY, f), 'utf8').split('\n').length; } catch { return 0; } })();
  console.log(`Giai đoạn | File trọn (dòng) | File có mốc | Dòng có mốc | Khối lượng | Cỡ (lớn ≥ ${LARGE})`);
  for (const p of PHASES) {
    const scoped = all.filter((f) => inFileScope(p, f));
    const scopedLines = scoped.reduce((s, f) => s + lines(f), 0);
    const rows = Object.entries(index[p.id]).filter(([f]) => !inFileScope(p, f));
    const marked = rows.reduce((s, [, ns]) => s + ns.length, 0);
    const load = scopedLines + marked;
    console.log(`${label(p)} | ${scoped.length} (${scopedLines}) | ${rows.length} | ${marked} | ${load} | ${load >= LARGE ? 'lớn' : 'nhỏ'}`);
  }
}
