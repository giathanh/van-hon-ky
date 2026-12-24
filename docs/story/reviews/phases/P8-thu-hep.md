# Review thu hẹp – P8 (CHANGELOG 1.28, 1.28.1, 1.28.2, 1.28.3)

Đường dẫn tính từ `story/` (trừ hai script của skill), số dòng theo bản hiện tại. ID ở §2 đánh số mới cho vòng này; ID của bảng review vòng 1 luôn kèm chữ "gốc" hoặc nằm ở cột "ID gốc" của §3.

Viết tắt: **BM** = `tools/build-map.mjs`, **BS** = `tools/balance-sim.mjs`, **TPL** = `tools/story-map.template.html`. SCRATCH = thư mục scratch `p8/review-P8-r2/`.

## 1. Tóm tắt

- **Đã kiểm:** 64/64 thay đổi, gồm 56 mục nêu trong CHANGELOG (1.28: 14, 1.28.1: 16, 1.28.2: 12, 1.28.3: 14) và 8 mục chỉ thấy qua diff hoặc ở script của skill.
- **Chia việc:** một agent con kiểm build-map, `lib/frontmatter.mjs`, DESC và README §1–§6; một agent con kiểm template sơ đồ; người tổng hợp kiểm balance-sim, power-balance, weapons, divine-weapons, canon-decisions, `verify.sh`, `preview.mjs`. Người tổng hợp đã tự tái hiện mọi vấn đề Trung bình và phần lớn vấn đề Thấp; riêng P8-13 chỉ do agent con tái hiện.
- **Trạng thái cơ học:** `verify.sh --no-build` đạt: 0 lỗi, 0 cảnh báo, 70 thông tin; 12/12 cốt; mọi khối sinh khớp nguồn; canon-lint 249 quyết định, 0 chỗ cũ.
- **Cân bằng không đổi ngoài ý muốn:** so JSON của bản cũ và bản mới, cấp Thần, Thánh, Linh lệch 0 số; cấp Bảo chỉ đổi do *Hỏa Luyện* (đấu đơn S04 hạng 8 → 9, S10 hạng 9 → 8, vẫn 11/11).
- **Sơ đồ:** bảy đường dẫn ở 1600×1000 vẽ đúng, không có lỗi JS. Trên màn hình rộng không có hồi quy chức năng về chuột.
- **Vấn đề: 15** – Nghiêm trọng 0 · Cao 0 · **Trung bình 6** · **Thấp 9**. Không vấn đề nào làm sai dữ liệu truyện hiện có.

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P8-01 | Bộ kiểm kit mới vẫn để hiệu ứng được miễn phí hoặc bị chấm sai: mục `special`, `drawback` thứ hai bị bỏ qua; hiệu ứng tính theo hồi chiêu mà thiếu `cd` có giá 0; hiệu ứng có thời lượng mà thiếu `dur` được định giá 100% nhưng mô phỏng tính 0 | Trung bình | Sửa thiếu chỗ | Kiểm kit (P8-15 gốc) | BS:148, 153, 168 | BS:121 «loại hiệu ứng, kiểu khống chế hay trường lạ sẽ bị tính giá 0 hoặc ra NaN» ↔ BS:167–169 chỉ bắt buộc `k`, `stat`, `share`. Thử `--candidate`, đều in «ĐẠT», thoát 0: bộ D12 thêm `special` thứ hai `{dmg, m: 50}` hồi 10 s; bộ D12 thêm `drawback` thứ hai; cấp Bảo có `{dmg, m: 50}` không hồi chiêu; cấp Bảo có `buff` hoặc `misdirect` thiếu `dur`; `immune` thiếu `vs` (giá tính như miễn mọi sát thương, mô phỏng chỉ tính miễn hồn kỹ) | (1) Trước BS:148 thêm `const NEED_CD = ['dmg', 'cc', 'shield', 'shieldFromHits', 'heal', 'domainCut', 'immune', 'stealth', 'mob', 'summon', 'absorb', 'wall', 'seal', 'echo', 'tele', 'cleanse', 'cheatDeath', 'ccReflect', 'selfCost'];` và `const NEED_DUR = ['buff', 'debuff', 'amp', 'misdirect', 'ulGive', 'reflect'];`. (2) Sau BS:153: ``for (const s of ['special', 'drawback']) if (list.filter(x => x?.slot === s).length > 1) fail(`kit có hơn một mục "${s}"`);``. (3) Sau BS:168: `if (fx.t === 'immune') need.push('vs');`, `if (NEED_DUR.includes(fx.t)) need.push('dur');`, ``if (NEED_CD.includes(fx.t) && !ab.cd) fail(`${at}: cần "cd" lớn hơn 0`);``. Đã thử (`SCRATCH/bs-fixed.mjs`): mọi ca trên báo lỗi nêu tên kỹ năng; 12 cốt và 3 cấp cho JSON y hệt; 12 bản chép và 2 mẫu hợp lệ vẫn đạt |
| P8-02 | File lưu CRLF nay đọc được frontmatter nhưng bị báo «thiếu khối» dù dấu mốc còn nguyên; lời khuyên sửa tay sai, `--write` không chữa được | Trung bình | Dương tính giả; sửa thiếu chỗ | CRLF (P8-04, P8-36 gốc) | BS:1017, 1024, 1043 | BS:1017 `-->\\n` và BS:1024 `texts.set(f, fs.readFileSync(f, 'utf8'))` đọc thô, trong khi `lib/frontmatter.mjs` đã đổi CRLF. Thử WPN-D05 sang CRLF: 3 lỗi `DOCS_STALE … thiếu khối`, `--write` thoát 1 và lỗi còn nguyên. Đổi mọi `.md` sang CRLF: 47 lỗi giả | Trước BS:1017 thêm `const readText = f => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');`. BS:1024: `texts.set(f, readText(f))`. BS:1043: `if (t !== readText(f)) fs.writeFileSync(f, t);`. Đã thử: CRLF toàn bộ còn 0 lỗi, `--write` thoát 0, không viết lại file khi khối không lệch |
| P8-03 | `id:` để trống hoặc không phải chuỗi làm `--check` sập trước khi in báo cáo. Bản cũ vẫn in đủ lỗi | Trung bình | Hồi quy | FM_MISSING, BUILD_STALE (P8-04, P8-09 gốc) | BM:105, 109 | BM:109 `if (d.id) define(d.id, d.type, d, f);`. `id:` trống được đọc thành `[]` (truthy) nên không ra `FM_MISSING`; bước so `BUILD_STALE` gọi `localeCompare`. Thử CHR-604 `id:` → «TypeError: a.id.localeCompare is not a function», không có dòng báo cáo nào (bản cũ: 11 lỗi, 7 cảnh báo) | BM:109–110: `if (isId(d.id)) define(d.id, d.type, d, f);` và ``else err('FM_MISSING', `${rel}: thiếu id hoặc id sai dạng ("${d.id ?? ''}")`, f);``. BM:105: `if (x && isId(x.id)) define(x.id, type, x, f);`. Đã thử: báo cáo in đủ, có `FM_MISSING`; dữ liệu thật vẫn 0 lỗi |
| P8-04 | `RING_NOREALM` nói sai ở 7/25 nhân vật: hồ sơ có ghi năm vào R(k+1) nhưng script không đọc mục Cảnh giới; vì vậy `RING_YEAR` cũng không bắt được năm sai ở các vòng đó | Trung bình | Sửa thiếu chỗ; thông tin sai sự thật | RING_YEAR (P8-01 gốc) | BM:563, 575, 603, 621; README.md:279 | BM:621 «có năm nhận nhưng không nguồn nào khác cho năm vào R(k+1)» ↔ CHR-103:82 «R5-T1 (1999.10)»; CHR-102:82 «R5-T1 (2001.04)»; CHR-107:79 «R5-T1 (1999.11…»; CHR-402:56 «Đạt R8 năm 1975»; CHR-406:97 «R8 từ năm 1962»; CHR-101:88 (R6-T1 ở CH-09). CHR-303 (sinh 1890) vòng 5: «năm nhận» đọc được là HL 1000, năm tổ tiên lấy Cổ Hoàn. Thử đổi năm nhận vòng 4 của CHR-103 thành 2000.06, vòng 7 của CHR-402 thành 1990: 0 lỗi | (1) Cạnh BM:563 thêm `let head2 = '';`. (2) Trong vòng `for (const line of body.split('\n'))` thêm `if (/^## /.test(line)) head2 = line;` và `if (/^## \d+\. (Cảnh giới\|Tuổi)/.test(head2)) for (const m of line.matchAll(/\bR(\d+)(?:-T\d+)?\*{0,2}\s*(?:\((?:HL\s+)?\|(?:từ\s+)?năm\s+)(1\d{3}\|20\d{2})(?:\.(\d{2}))?/g)) note(+m[1], yv([null, m[2], m[3]]), line, m[0]);`. (3) BM:603: `.map(yv).filter((y) => typeof c.data.born !== 'number' \|\| y >= c.data.born);`. (4) BM:621: «có năm nhận nhưng script không đọc được năm vào R(k+1) ngoài chính ô nguồn của vòng, nên RING_YEAR không so được». (5) README:279, sau «chú thích "(1890, lên R7)"» thêm «, mục Cảnh giới và Tuổi ("R5-T1 (1999.10)", "Đạt R8 năm 1975")». Đã thử (`SCRATCH/bm/patch.mjs`): 0 lỗi mới, 25 → 21 nhân vật, bắt cả hai ca trên |
| P8-05 | Khung thấp hoặc hẹp: bấm Thế lực thì công cụ kẹt, mọi nút Góc nhìn hết tác dụng tới khi tải lại trang | Trung bình | Hồi quy có ảnh hưởng | Bố cục màn hình nhỏ (P8-18, P8-38 gốc) | TPL:77, 428, 615 | TPL:615 `const k2=Math.min(target.k,(H-barH-30)/((y1-y0)+padY*0.5));` âm khi thanh lọc cao hơn khung; `draw()` ném lỗi bán kính âm. TPL:428 `function setView(v){ switchTab('graph'); state.view=v; …` nay vẽ lại trước khi gán `state.view` nên dừng giữa chừng. Ở 320×568, 568×320 và 901×560: k = −0,060, −0,006, −0,010; bấm Quan hệ, Cốt truyện, Trọng tâm vẫn ở Thế lực. Bản cũ ở 901×560 vẫn chuyển được. Ở 390×664, k = 0,040, sơ đồ co lại không đọc được | TPL:615: `const k2=Math.max(0.1,Math.min(target.k,(H-barH-30)/((y1-y0)+padY*0.5)));`. Trong `@media (max-width:900px)` ở TPL:77 thêm `#bar{max-height:45%;overflow-y:auto}`. Đã thử (`SCRATCH/html/patched.html`): 0 lỗi JS ở 6 cỡ khung, chuyển đủ bốn góc nhìn |
| P8-06 | Màn hình ≤ 900px: Dòng thời gian và Kiểm tra mở ra ở dưới cột trái; bấm một sự kiện trên Dòng thời gian (hoặc nút «Xem trọng tâm») thì sơ đồ nằm ngoài màn hình | Trung bình | Hồi quy có ảnh hưởng | Bố cục màn hình nhỏ (P8-18 gốc) | TPL:77, 344 | TPL:77 `#view{order:-1;height:70vh;flex:none}` chỉ đưa `#view` lên đầu, không đưa `.page`; TPL:344 `function goFocus(id){ switchTab('graph'); …` giữ vị trí cuộn cũ. Ở 390×664: trang Dòng thời gian bắt đầu ở y = 609 (bản cũ 46); sau khi mở EVT-107, sơ đồ ở −525…−60. Ở 900×800: 479 và −425…135 (bản cũ 46…800) | TPL:77, trong `@media` thêm `.page{order:-1}`. TPL:344: `function goFocus(id){ switchTab('graph'); if(matchMedia('(max-width:900px)').matches) scrollTo(0,0); …` (phần sau giữ nguyên). Đã thử: trang và sơ đồ đều nằm ngay dưới đầu trang |
| P8-07 | Giá trị `null`, trường bị bỏ trống hoặc registry rỗng vẫn lọt; `period` sai dạng còn tắt `CH_TIME` | Thấp | Sửa thiếu chỗ | VOCAB, REG_MISSING (P8-05, P8-08 gốc) | BM:195, 211, 406 | BM:211 `if (v != null && !list.includes(v))`; BM:195 `if (registry.size) for …`. Thử, đều 0 lỗi: CHR-604 `category: null` (mất các dòng của nhân vật ở character-relationships.md); mục timeline thiếu `era`; CH-01 `from: "1998-3"`; `registry.md` không còn bảng | BM:211: bỏ `v != null &&`, in `${v ?? '(trống)'}`. BM:195: `if (docs.some((x) => x.rel === 'registry.md')) for …`. Sau BM:406: ``if (from == null \|\| to == null) err('TYPE', `${ch.id}: period.from và period.to phải ở dạng "YYYY-MM"`, f);``. Đã thử: dữ liệu thật 0 lỗi, các ca `category`, registry rỗng và `period` đều bị bắt |
| P8-08 | `SECT_TIME` không bắt mục bỏ hẳn khóa `to` ở người đã mất | Thấp | Sửa thiếu chỗ | sect_history (P8-27 gốc) | BM:322 | BM:322 `sh.to === null` ↔ README:275 «mục cuối để mở khi và chỉ khi nhân vật còn sống». Thử CHR-306 (mất 1999) xóa `, to: 1999` → 0 lỗi | BM:322: `sh.to == null`. Đã thử: ra `SECT_TIME`, dữ liệu thật 0 lỗi |
| P8-09 | README nói mọi cột registry được đối chiếu, thực tế chỉ một số cột của bảng nhân vật | Thấp | Tài liệu lệch mã | Phạm vi REG_* (P8-06, P8-35 gốc) | README.md:272 | README:272 «các cột của registry khớp frontmatter (`REG_*`)» ↔ BM:159 `if (e.type !== 'character') continue;`. Thử đổi tên Châu Cẩm trong registry: 0 lỗi | README:272 → «với nhân vật, các cột Tuổi, Sống, Võ hồn, Cảnh giới, Tông môn/Thế lực/Gắn với và Kết khớp frontmatter (`REG_*`); tên, giới và các cột của bảng khác không được kiểm» |
| P8-10 | README §5 vẫn thiếu một số phép kiểm có thật và điều kiện thoát 1 của `--write`, trái với «ghi đủ» ở CHANGELOG 1.28.2 | Thấp | Tài liệu lệch mã | Phạm vi --check (P8-35 gốc) | README.md:263, 274, 281 | README không nhắc `NO_FACTION`, `CAUSE_ASYM` (P8-35 gốc nêu đích danh), `ISOLATED_CHAR`, `ISOLATED_SECT`, `OWN_TIME`, `OWN_OVERLAP`. README:263 «mã thoát 1 nếu còn binh khí trượt tiêu chí» ↔ BS `issues.some(x => x.problem !== 'lệch nguồn')` cũng thoát 1 | README:263 → «mã thoát 1 nếu còn binh khí trượt tiêu chí hoặc khối thiếu, lạ, trùng tên». README:274 thêm «; sự kiện `causes` ↔ `effects` (`CAUSE_ASYM`); chủ cá nhân của thần binh không chồng thời gian và nằm trong đời sống (`OWN_OVERLAP`, `OWN_TIME`)». README:281 → «`territory` ↔ `controller`; node cô lập; nhân vật hoặc thế lực không gắn với chương hay sự kiện nào (`ISOLATED_CHAR`, `ISOLATED_SECT`); nhân vật không thuộc thế lực và không có `sect_history` (`NO_FACTION`); tuyến truyện bỏ dở» |
| P8-11 | `verify.sh` in «ĐẠT» khi dòng tông trượt cân bằng ở cấp Linh, Bảo, Thánh; gõ sai `--no-build` thì vẫn build ghi đè file sinh | Thấp | Sửa thiếu chỗ | Cổng kiểm cuối (P8-03, P8-11 gốc) | `.claude/skills/story-review-loop/scripts/verify.sh`:9, 13, 23–24 | Đầu file «Thoát mã 1 nếu … mô phỏng cân bằng không đạt» ↔ dòng 23 chỉ chạy cấp Thần. Thử sửa profile S09 lệch rồi `--write` (có báo trượt, thoát 1): `verify.sh` vẫn «KẾT QUẢ: ĐẠT», thoát 0. `--no-biuld` → build đầy đủ | Dòng 23–24 → `for t in than thanh bao linh; do sim=$(node story/tools/balance-sim.mjs --tier $t 2>&1); rc=$?; echo "$t: $(echo "$sim" \| tail -1)"; [ $rc -eq 0 ] \|\| fail=1; done`. Sau dòng 9: `case "${1:-}" in ""\|--no-build) ;; *) echo "Tham số lạ: $1" >&2; exit 2;; esac`. Đã thử: bản hiện tại đạt, ca S09 ra «CHƯA ĐẠT», cờ sai thoát 2 |
| P8-12 | Trọng tâm của địa danh vẫn ghi sự kiện thế giới mẫu là «Sự kiện tại đây», còn đầu kia của cùng liên kết đã ghi «Nơi có thể xảy ra» | Thấp | Sửa thiếu chỗ | Nhãn địa danh WE (P8-23 gốc) | TPL:285 | TPL:285 `…:{key:'evt',label:'Sự kiện tại đây',color:'#29b6f6',side:'R',time:true};`. `#center=LOC-06` hiện «SỰ KIỆN TẠI ĐÂY · 12», trong đó 5 mục là sự kiện thế giới. Có 27/32 địa danh bị | Nhánh cuối TPL:285 → `:o&&o.type==='world-event'?{key:'wev',label:'Sự kiện thế giới có thể xảy ra',color:'#ce93d8',side:'R',ord:9}:{key:'evt',label:'Sự kiện tại đây',color:'#29b6f6',side:'R',time:true};`. Đã thử: LOC-06 tách thành 7 và 5 |
| P8-13 | Cảm ứng: đang đặt ba ngón mà nhấc một ngón thì độ phóng nhảy vọt | Thấp | Lỗi mới do chỗ sửa | Cảm ứng (P8-18 gốc) | TPL:590 | TPL:590 `if(pinch){ if(pts.size<2) pinch=null; if(pts.size){ …` giữ khoảng cách của cặp ngón cũ. Giả lập: hai ngón cách 30px, ngón thứ ba cách xa; nhấc ngón đầu rồi nhích 1px → `cam.k` từ 1,25 lên 4,0 | TPL:590: `if(pinch){ pinch=pts.size>1?pinchOf():null; if(pts.size){ …` (phần sau giữ nguyên). Đã thử: k = 1,255; thao tác hai ngón không đổi |
| P8-14 | Điện thoại dọc: góc nhìn Trọng tâm mở ra thì đối tượng trọng tâm nằm ngoài khung | Thấp | Chỗ sửa làm lộ | Bố cục màn hình nhỏ (P8-18 gốc) | TPL:613 | TPL:613 `target.x=xl+(W/2-FL)/target.k;` ↔ chú giải «Ở giữa là đối tượng đang xem». Ở 390×664, tâm nằm ở x = 482 trong khung rộng 390 | TPL:613: `target.x=Math.max(xl+(W/2-FL)/target.k,(60-W/2)/target.k);`. Đã thử: tâm ở x = 330; ở 1600×1000 không đổi |
| P8-15 | Cốt truyện lọc «Bình Triều Kỷ» vẫn hiện EVT-130 của Tân Ước Kỷ, khác Dòng thời gian cùng bộ lọc | Thấp | Sửa một chiều (có từ bản cũ) | Tân Ước Kỷ (P8-21 gốc) | TPL:386 | TPL:386 `const r=evRow(e); e._row=r; rows[r].items.push(e);` ↔ README:283 «Bộ lọc **Thời kỳ** … dùng chung cho mọi góc nhìn và tab Dòng thời gian». `#view=story&period=hien-tai`: 39 sự kiện, Dòng thời gian 38 | TPL:386: `const r=evRow(e); e._row=r; if(P==='hien-tai'&&e.era!==P) return; rows[r].items.push(e);`. Đã thử: không còn EVT-130 |

Sửa TPL thì phải chạy `build-map.mjs` không cờ để sinh lại `visualization/story-map.html`.

## 3. Kết quả theo từng thay đổi

### CHANGELOG 1.28 – nhóm balance (14)

| ID gốc | Cách kiểm | Kết quả |
|---|---|---|
| P8-02 | Tính lại hệ số từ kit D03: 0,85; câu §5.3 khớp mã và bảng divine-weapons §3.2 | Ổn |
| P8-17 | Frontmatter, bảng §3.4 và chi phí 17 khớp nhau; không còn câu cũ ở file khác | Ổn |
| P8-03 | 13 tổ hợp cờ: cờ sai thoát 2 và không ghi, `--help` thoát 0 | Ổn |
| P8-07 | D01 `budget: 565`, chi phí +5: bản cũ 12/12, bản mới trượt (budget) | Ổn |
| P8-10 | D01 trục 196/95/0/0/196/0/6 rồi `--write`: khối ghi «CÓ CẶP VƯỢT», «CÓ CỐT TRƯỢT» | Ổn |
| P8-11 | Cùng ca trên và ca lệch cấp dưới: `--write` in mục trượt, thoát 1 | Ổn; cổng `verify.sh` xem P8-11 |
| P8-12 | 12 bản chép đều đạt; thiết kế D10 đạt sai của vòng 1 nay trượt (c); «dồn công» trượt a, b, g | Ổn |
| P8-13 | D04 khai 96/0: bản cũ đạt, bản mới trượt (d) | Ổn |
| P8-14 | Phá Áp ở Bảo, Phá Áp hồi 5 s ở Thánh, D12 bỏ nhược điểm, D10 một kỹ năng: đều trượt (luật); Phá Áp hồi 60 s ở Thánh vẫn đạt | Ổn |
| P8-15 | `timestop`, `k: freeze`, thiếu `m`: lỗi nêu tên kỹ năng, thoát 1 | Có vấn đề (P8-01) |
| P8-16 | So JSON bốn cấp; bảng tóm tắt weapons §3.3 vẫn đúng | Ổn |
| P8-24 | Thiếu D07, S01 tổng 104, ô S05 «20,0», S06 trục 36: đều báo lỗi, thoát 1 | Ổn |
| P8-36 | Khối lạ và khối trùng: `--check-docs`, `--write` thoát 1 | Ổn với kịch bản gốc; CRLF xem P8-02 |
| P8-37 | Không còn mã chết; mọi số của 12 cốt không đổi | Ổn |

### CHANGELOG 1.28.1 – nhóm build-map (16)

| ID gốc | Cách kiểm | Kết quả |
|---|---|---|
| P8-01 | CHR-401, CHR-705 đổi năm: nay ra `RING_YEAR`; đọc cả 70 dòng thông tin | Có vấn đề (P8-04) |
| P8-03 | `--chek`, `check`, `--check=true`: thoát 2, không ghi | Ổn |
| P8-04 | WE-03 có BOM, CRLF, `type` sai, mất `---`; mục timeline thiếu `id` | Có vấn đề (P8-02, P8-03) |
| P8-05 | Thêm dòng WPN-D13; xóa dòng của CHR, SEC, FAC, CH | Có vấn đề (P8-07) |
| P8-06 | CHR-604, 703, 702, 601, 205 | Mã ổn; câu README có vấn đề (P8-09) |
| P8-07 | Budget, tier, trần trục, trần hoàn trả | Ổn |
| P8-08 | 13 kiểu giá trị sai | Có vấn đề (P8-07) |
| P8-09 | File sinh cũ, ghi chú chứa `$`, thứ tự file; `--check` không ghi | Ổn |
| P8-25 | Link `50%.md`; note là số | Ổn |
| P8-26 | CH-01 kết thúc sớm một tháng | Ổn |
| P8-27 | CHR-306 `to: null`, CHR-301 `to: 2001` | Có vấn đề (P8-08) |
| P8-28 | CHR-002 R6 lúc 17 tuổi; WPN-S04-B ở R3 | Ổn |
| P8-29 | `FAC_EVT` hai chiều | Ổn |
| P8-30 | Bảng §7 sai sự kiện, sai nhóm, thiếu dòng | Ổn |
| P8-45 | Sự kiện có chữ "ký ức" | Ổn |
| P8-36 (bổ sung) | `DOCS_STALE` với khối lạ | Ổn với kịch bản gốc; CRLF xem P8-02 |

### CHANGELOG 1.28.2 – nhóm readme (12)

| Mục | Cách kiểm | Kết quả |
|---|---|---|
| P8-20 | README:283 so với nút Loại ở từng góc nhìn | Ổn |
| P8-27 | README:110 so với CHR-202, CHR-504 | Ổn |
| P8-31, P8-32, P8-33, P8-34 (4 mục) | README §1–§3 so với cây thư mục, dữ liệu và mã | Ổn |
| P8-35 | So mọi mã của BM với README §5; chạy mọi cờ của BS | Có vấn đề (P8-09, P8-10) |
| P8-09, P8-11 | README §6 và power-balance §7 | Ổn |
| C48 | 0,25 × 20,9 / 120,9 = 4,3%; không còn «4,8%» trong tài liệu | Ổn |
| Tồn đọng §3 của P8 | Bốn dòng đã trỏ đúng P8-18, P8-28, P8-29 + D27, P8-27 + P8-30 + D28 | Ổn |
| D27 | Đếm lại: 62 chỗ | Ổn |
| D28 | Không có luật nào bị viết ngược; lý do khớp bản review vòng 1 | Ổn |

### CHANGELOG 1.28.3 – nhóm so-do (14)

| ID gốc | Cách kiểm | Kết quả |
|---|---|---|
| P8-18 | CDP chuột và cảm ứng ở bốn góc nhìn; 16 cỡ khung | Chuột ổn; có vấn đề (P8-05, P8-06, P8-13, P8-14) |
| P8-19 | Đổi cỡ khung khi đang ở tab khác rồi quay lại | Ổn |
| P8-20 | Đọc chữ, bật tắt từng nút Loại | Ổn |
| P8-21 | `period=tan-uoc` hiện EVT-130 | Ổn; chiều ngược xem P8-15 |
| P8-22 | Ảnh CHR-001, SEC-01, WPN-D12: đọc được mã CH-## | Ổn |
| P8-23 | 12 sự kiện thế giới ghi «Nơi có thể xảy ra» | Có vấn đề (P8-12) |
| P8-38 | Bấm Góc nhìn từ hai tab còn lại | Ổn ở khung rộng; khung thấp xem P8-05 |
| P8-39 | Ảnh Cốt truyện | Ổn |
| P8-40 | Lịch sử sở hữu của 12 thần binh | Ổn |
| P8-41 | Chú giải ở bốn góc nhìn | Ổn |
| P8-42 | Enter rỗng, Esc, không có kết quả | Ổn |
| P8-43 | Quét 190 node: không còn mã tiếng Anh, `undefined`, `NaN` | Ổn |
| P8-44 | Quét 190 node: 0 nhãn mâu thuẫn | Ổn |
| P8-18 (bổ sung) | Ảnh 390px | Ổn |

### Thay đổi không nêu trong CHANGELOG (8)

| Thay đổi | Kết quả |
|---|---|
| canon-decisions C266: regex bắt được câu cũ của power-balance §5.3, không báo giả | Ổn |
| canon-decisions C267: regex bắt được câu cũ của Quy Tức, không báo giả | Ổn |
| `reviews/phases/STATUS.md`: dòng P8 | Ổn |
| BM: hằng `START_YEAR`, `END_YEAR`; mục Hồn kỹ ở cuối file vẫn đọc được | Ổn |
| TPL: chuột phải và chuột giữa không còn kéo sơ đồ (theo mã đề xuất vòng 1) | Ổn |
| `visualization/graph.json`, `story-map.html` sinh lại: khớp template và nguồn | Ổn |
| `verify.sh`: build trước rồi mới kiểm | Có vấn đề (P8-11) |
| `preview.mjs`: thay dữ liệu bằng hàm; bản thử chỉ khác bản build ở khoảng trắng của JSON | Ổn |

## 4. Độ phủ

Đã kiểm 64/64 thay đổi (56 trong CHANGELOG, 8 ngoài CHANGELOG). Chưa kiểm: 0.

## 5. Ngoài phạm vi

Không có mục nào cần ghi thêm.
