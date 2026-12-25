#!/usr/bin/env node
// Build thử sơ đồ HTML từ template + graph.json hiện có ra một file tạm,
// không đụng tới docs/story/visualization/. Dùng khi sửa template trong lúc agent khác đang đọc.
// Cách dùng (từ thư mục gốc dự án): node .claude/skills/story-review-loop/scripts/preview.mjs <out.html>
import fs from 'fs';

const out = process.argv[2];
if (!out) { console.error('Cách dùng: node preview.mjs <out.html>'); process.exit(1); }
const tpl = fs.readFileSync('docs/story/tools/story-map.template.html', 'utf8');
const graph = fs.readFileSync('docs/story/visualization/graph.json', 'utf8');
fs.writeFileSync(out, tpl.replace('/*__GRAPH_DATA__*/null', () => graph.replace(/</g, '\\u003c')));
console.log(`Đã ghi ${out}`);
