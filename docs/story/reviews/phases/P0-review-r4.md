# Review giai đoạn P0 · Luật nền & cân bằng – vòng 4

Reviewer độc lập (không tham gia viết bộ tài liệu). Ngày 2026-12-24.

## 1. Tóm tắt

**Phạm vi.** Toàn bộ 13 file mục A của hồ sơ P0 (README, `systems/*.md`, `world/world-map.md`, `world/world-overview.md`, `world/world-rules.md`), cùng frontmatter `kit` và mục §1–§9 của 12 file `weapons/divine/WPN-D*` (bỏ phần lịch sử chủ sở hữu). Đối chiếu với `canon-decisions.md` (§1 C01–C58, §2 D01–D05, §3), thang chức vụ `disciple-management §6.1` và mã `tools/balance-sim.mjs`, `tools/build-map.mjs`. Kiểm kỹ từng mục của CHANGELOG 1.9 và sửa nhỏ ở power-balance §5.2 (D04 +12%) chưa vào CHANGELOG.

**Cách kiểm.**
- `verify.sh --no-build`: ĐẠT (build-map 0 lỗi, 0 cảnh báo; balance-sim 12/12; `--check-docs` khớp; canon-lint 58 quyết định, 0 chỗ còn cách viết cũ).
- `balance-sim.mjs` (12/12 đạt a–g và budget); `--candidate` với ba file mẫu: `nguy-than-hop-le` ĐẠT, `nguy-than-don-cong` TRƯỢT a, b, e, g (80,2% đấu đơn, khớp ví dụ ở power-balance §3.8), `profile-tien-tong` ĐẠT ở Linh, Bảo, Thánh.
- Đọc toàn bộ mã balance-sim (996 dòng) và khối kiểm tuổi – cảnh giới của build-map (`MIN_AGE`, `REALM_DROP`, `REALM_AGE`).
- Lập bảng sự thật 43 dòng ở `{SCRATCH}/review-P0-r4/facts.md`. Viết hai script nhỏ trong scratchpad: `ranks.mjs` tính lại bảng mạnh/yếu weapons §3.3 từ §3.5 (khớp cả 11 dòng); `d04.mjs` gọi trực tiếp `profile()`/`duel()` để đo tác động của hệ số đặt tay.
- Tính lại bằng tay: bảng UL, bước nhảy ×1,255, mọi ví dụ của bảng vượt cấp, bảng tuổi tối thiểu, giới hạn hồn hoàn (an toàn và tuyệt đối), ngân sách theo bậc và cấp, ngân sách pháp bảo 40% và ví dụ trần cộng dồn, tổng profile S01–S11, tổng trục Linh/Bảo/Thánh, Σ trục + chi phí − hoàn của 12 cốt, mọi giá ở §5.1 đối chiếu với `fxValue`, hệ số logistic 1,24 ↔ 70/30, cơ động D04 −4,8%, Cô Vương 64%/94%, giá Huyết Phệ 44, hút máu D02 23,6.
- Săn đủ mười loại lỗi A–J bằng `canon-lint.mjs --test` theo ý.

**Kết quả.** Luật nền về cơ bản đã tự nhất quán và khớp mã. Không còn vấn đề mức Nghiêm trọng hay Cao. 8/11 vấn đề r3 đã giải quyết; 3 vấn đề giải quyết một phần, và cả ba phần còn lại đều do chính câu thay thế đưa vào ở 1.9 (hồi quy).

| Mức độ | Số vấn đề |
|---|---|
| Nghiêm trọng | 0 |
| Cao | 0 |
| Trung bình | 2 |
| Thấp | 8 |
| **Tổng** | **10** |

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P0-01 | **Hồi quy (1.9, tồn từ r3: P0-10).** Câu "Giới hạn" mới của R8 nói đặc năng thần binh chỉ dùng được theo hồi chiêu, vài lần mỗi trận. Câu này trái đặc năng bị động của D02 và D07 (không có hồi chiêu, luôn hoạt động). Ngoài ra, mục "Giới hạn" của mỗi cảnh giới được bỏ ở cảnh giới kế tiếp (R4 "chưa có Hồn Tướng" → R5 có), nên đặt câu này ở R8 vẫn ngụ ý R9 dùng thần binh không bị giới hạn ấy, trái C57 | Trung bình | 2, 4 | Mức dùng thần binh R8+ | systems/cultivation-realms.md:83 ↔ systems/divine-weapons.md:10; weapons/divine/WPN-D02-huyet-nguyet-dao.md:12, :79; weapons/divine/WPN-D07-thanh-moc-cham.md:12 | cultivation-realms:83 «**Giới hạn:** thần binh tiêu hao hồn lực rất lớn, nên đặc năng chỉ dùng được theo hồi chiêu ([divine-weapons §4](divine-weapons.md)), vài lần mỗi trận.» ↔ WPN-D02:79 «Không có hồi chiêu cho đặc năng; cái giá nằm ở Huyết Phệ.» và kit `{slot: special, name: "Huyết Nguyệt Luân Hồi", cd: 0 …}`; WPN-D07:12 `{slot: special, name: "Sinh Tử Nhất Niệm", cd: 0, head: "bị động, …"}` ↔ divine-weapons:10 «*Chiến Đấu*: người nhận chủ ở **R8+**, dùng toàn bộ chỉ số và đặc năng.» | **Chuẩn:** divine-weapons §1 và kit 12 cốt (mô phỏng §5.2 coi mọi người cầm R8+ như nhau; hai đặc năng bị động không có hồi chiêu). Sửa cultivation-realms.md:83 thành: «**Giới hạn:** chưa có Hồn Danh; Lĩnh Vực chỉ 30 trượng. Mức dùng thần binh ở chế độ Chiến Đấu như nhau với mọi người nhận chủ R8+, kể cả R9: đặc năng và kỹ năng chủ động theo thông số ở [divine-weapons §4](divine-weapons.md) (có hồi chiêu, hoặc bị động).» Hai giới hạn mới là đúng những thứ R9 mở (Hồn Danh, Lĩnh Vực 300 trượng, cultivation-realms:24, :86). **Phải sửa:** systems/cultivation-realms.md:83 (một ô luật khóa, ghi CHANGELOG). Nên thêm dòng canon-lint cho mẫu cũ `vài lần mỗi trận`. |
| P0-02 | Điều kiện kích hoạt Tông Ý lệch giữa bốn nơi: loại binh khí (Tông khí hay cả Tư khí dòng tông) và bậc bí truyền (bậc nào cũng được hay từ bậc 2). Hệ quả đã thấy: Lạc Thanh Y ở R4 (bí truyền bậc 1) được ghi là kích hoạt Tông Ý | Trung bình | 3 | Tông Ý | systems/cultivation-techniques.md:26 ↔ systems/weapons.md:60 ↔ player-progression/sect-switching.md:118 ↔ player-progression/sect-development.md:75; characters/protagonists/CHR-002-lac-thanh-y.md:108 | cultivation-techniques:26 «bí truyền tâm pháp + chiến pháp cùng tông + tông khí cùng tông kích hoạt bị động "Tông Ý"» ↔ weapons:60 «\| Tông Ý (+5% đặc năng khi đủ bộ tâm pháp + chiến pháp bí truyền cùng tông) \| Có, nếu là binh khí dòng tông \| Có \|» (cột Tư khí \| Tông khí) ↔ sect-switching:118 «\| **2** \| R6 \| Chân truyền \| … Mở **Tông Ý** khi trang bị cùng Tông khí của tông \|» ↔ sect-development:75 «khi đệ tử trang bị đủ tâm pháp + chiến pháp bí truyền của tông (từ bậc 2) + binh khí dòng của tông» ↔ CHR-002:108 «Với Lưu Vân Kiếm và đủ bộ bí truyền, cô kích hoạt được **Tông Ý**.» (CHR-002:106–107: bí truyền bậc 1) | **Chuẩn:** binh khí **dòng của tông**, Tông khí hoặc Tư khí đều được (weapons §2, luật khóa, ghi rõ nhất; khớp sect-development và FAC-02 "Tư khí (mất Tông Ý)" cho binh khí tông khác), và **từ bậc 2** (sect-switching §5.1 là nơi duy nhất ghi bậc; ví dụ chuyển tông ở sect-switching §6 tính "chưa có Tông Ý" tới bậc 2). Đặt định nghĩa đầy đủ ở một nơi, cultivation-techniques §2. Sửa cultivation-techniques.md:26 thành «… bí truyền tâm pháp + chiến pháp cùng tông (từ bậc 2, [sect-switching §5.1](../player-progression/sect-switching.md)) + binh khí dòng của tông đó (Tông khí hoặc Tư khí dòng tông, [weapons §2](weapons.md)) kích hoạt bị động "Tông Ý" (+5% hiệu quả đặc năng của binh khí ấy).» weapons.md:60 ô đầu → «Tông Ý ([cultivation-techniques §2](cultivation-techniques.md))». sect-switching.md:118 → «Mở **Tông Ý** khi trang bị binh khí dòng của tông ([cultivation-techniques §2](../systems/cultivation-techniques.md))». sect-development.md:75 thêm link về cultivation-techniques §2. CHR-002.md:108 → «Tông Ý mở khi cô học bí truyền bậc 2 (R6); trong cốt truyện chính cô chưa có.» **Phải sửa:** systems/cultivation-techniques.md:26, systems/weapons.md:60 (luật khóa, ghi CHANGELOG); player-progression/sect-switching.md:118, player-progression/sect-development.md:75; characters/protagonists/CHR-002-lac-thanh-y.md:108 (giai đoạn sau, sửa cùng cụm). |
| P0-03 | Hệ số đặt tay "cơ động binh khí ×0,75" của D04 trong mã nhân vào `p.mob` ở `profile()`, nên vào cả phép thả diều của đấu đơn. Tài liệu chỉ nói hệ số này áp ở thám hiểm và truy/thoát, và câu D04 vừa thêm ở §5.2 liệt kê nhược điểm đấu đơn của D04 chỉ gồm +12% sát thương nhận. Đo bằng mã: bỏ ×0,75 khỏi phép thả diều thì tỉ lệ thắng trung bình của D04 tăng từ 48,6% lên 49,3% | Thấp | 4 | Hệ số đặt tay §5.3 ↔ mã | systems/power-balance.md:111, :135, :142 ↔ tools/balance-sim.mjs:340, :399 | power-balance:135 «Riêng hệ số cơ động ×0,75 của D04 chỉ nhân vào **phần cơ động binh khí cộng thêm** … nên cơ động tổng của người cầm ở thám hiểm và truy/thoát giảm ≈ 4,8% (5,9 / 123,5)» và :111 «đứng yên bị đánh trúng nhiều hơn (D04: sát thương nhận vào trong đấu đơn ×(1 + 0,12 × …), tức tới +12% …; đây là nhược điểm đã hoàn trả, không phải hệ số đặt tay của §5.3)» ↔ balance-sim:340 `if (has(kit, 'immobile')) p.mob *= 0.75;` (trong `profile()`, dùng chung cho mọi tình huống) và :399 `const kite = … (Y.mob + Y.r.dash * 8 - X.mob - X.r.dash * 8) / 800 …` (trong `duel()`) | **Chuẩn:** mã (kết quả 12/12 sinh từ đó; sửa tài liệu không đổi số nào). Thêm vào cuối vế D04 ở power-balance.md:111: «Hệ số cơ động ×0,75 ở §5.3 cũng vào phép thả diều của đấu đơn (cơ động binh khí cộng thêm của D04 còn 17,6).» Sửa power-balance.md:135 «… giảm ≈ 4,8% (5,9 / 123,5); trong đấu đơn, hệ số này vào phép thả diều (§5.2).» Ô "Lý do" ở :142 thêm «; cũng làm D04 dễ bị thả diều hơn trong đấu đơn». (Nếu muốn giữ đúng ý "chỉ thám hiểm, truy/thoát" thì phải dời hệ số khỏi `profile()` sang hai khối `res.th`, `res.tk`, chạy lại `--write`; không khuyến nghị.) **Phải sửa:** systems/power-balance.md:111, :135, :142 (luật khóa, ghi CHANGELOG). |
| P0-04 | Cơ động nền của mô hình được gán cho "Hư Bộ", nhưng Hư Bộ là năng lực mở ở R8. Mô hình dùng cùng mức nền cho cả binh khí Linh, Bảo, Thánh (người cầm R2–R7, chưa có Hư Bộ) | Thấp | 4 | Thuật ngữ cơ động nền | systems/power-balance.md:131; tools/balance-sim.mjs:55 ↔ systems/cultivation-realms.md:23, :80 | power-balance:131 «**Cơ động nền** `K.MOB_BASE = 100`: mọi hồn sư cùng UL đều có thân pháp (Hư Bộ)» và balance-sim:55 `MOB_BASE: 100, // cơ động nền của mọi hồn sư cùng UL (Hư Bộ)` ↔ cultivation-realms:80 «**Khác R7:** bay thật sự, **Hư Bộ** (dịch chuyển ≤ 100 trượng, hồi chiêu 30 giây)»; `scenarios()` dùng `K.MOB_BASE` cho mọi cấp (`--tier linh\|bao\|thanh`) | **Chuẩn:** cultivation-realms §3 (Hư Bộ từ R8). Sửa power-balance.md:131 thành «mọi hồn sư cùng UL đều có thân pháp nền như nhau (từ R8 là Hư Bộ, [cultivation-realms §3](cultivation-realms.md)); binh khí chỉ cộng thêm …» và chú thích balance-sim.mjs:55 thành `// cơ động nền (thân pháp) của mọi hồn sư cùng UL – từ R8 là Hư Bộ; binh khí cộng thêm TĐ + 0,3 × TH`. Không đổi số liệu. **Phải sửa:** systems/power-balance.md:131 (luật khóa, ghi CHANGELOG), tools/balance-sim.mjs:55 (chú thích). |
| P0-05 | **Hồi quy (1.9, tồn từ r3: P0-11).** Câu mới của world-rules nói "trước kỳ Hồn Triều 2001" không hồn thú nào giữ cốt, rồi nêu ngoại lệ ở 2001.02. Theo chính world-rules §1.2, kỳ triều tính từ tiền triệu (HL 1998) tới hết thoái triều, nên 2001.02 nằm **trong** kỳ triều, không phải ngoại lệ của khoảng "trước kỳ triều". Mốc chuẩn ở C58 là "trước Tân Ước" | Thấp | 1 | Hồn thú giữ Nguyên Cốt | world/world-rules.md:71 ↔ world/world-rules.md:18, :22; canon-decisions C58 | world-rules:71 «Vì vậy trước kỳ Hồn Triều 2001 không hồn thú nào giữ Nguyên Cốt; ngoại lệ duy nhất là Bạch Uyên giữ D05 với tư cách cá nhân từ tổng động viên 2001.02» ↔ :22 «(mức này giữ suốt kỳ triều, từ tiền triệu tới hết thoái triều …)» và :18 «Từ lúc tiền triệu xuất hiện tới chí cực luôn mất khoảng 3 năm.» | **Chuẩn:** C58 và C01. Sửa câu cuối world-rules.md:71 thành «Vì vậy cho tới tổng động viên 2001.02 không hồn thú nào giữ Nguyên Cốt; từ đó Bạch Uyên giữ D05 với tư cách cá nhân, ngoại lệ duy nhất (D05 vẫn thuộc SEC-05, Thú Đình không đứng tên, [divine-weapons §5](../systems/divine-weapons.md)).» Câu mới không khớp mẫu cũ của C58. FAC-03:88, :96 đã đúng ý, không phải sửa. **Phải sửa:** world/world-rules.md:71 (luật khóa, ghi CHANGELOG). |
| P0-06 | **Hồi quy (1.9, tồn từ r3: P0-08, phần còn lại).** Lý do đổi (c) → (cw) dưới cấp Thần nói profile tổng quát "S03, S05 cố ý không có đỉnh". Nhưng S03 có đỉnh: đấu đơn hạng 3/2/2 ở Linh/Bảo/Thánh, truy/thoát hạng 1 ở Bảo. Thứ S03 thiếu là đáy (không có hạng 9–11 ở cấp nào), đúng như weapons §3.3 ghi. Câu sai này trước nằm ở lý do (a), nay được chuyển sang lý do (c) | Thấp | 3 | Tiêu chí (c)/(cw) dưới cấp Thần | systems/power-balance.md:163 ↔ systems/weapons.md:173, §3.5 :225, :243, :261 | power-balance:163 «(c) đổi thành (cw) vì profile tổng quát (S03, S05) cố ý không có đỉnh» ↔ weapons:173 «\| S03 \| Đấu đơn; truy/thoát ở Bảo, Thánh; toàn diện (không có hạng 9–11 nào) \|» ↔ §3.5: S03 đấu đơn «105 (3)» (Linh), «114 (2)» (Bảo), «115 (2)» (Thánh), truy/thoát Bảo «126 (1)» | **Chuẩn:** số mô phỏng ở weapons §3.5 (sinh tự động). (c) đòi cả top 3 lẫn bottom 3: S05 thiếu top 3 ở Linh, Bảo; S03 thiếu bottom 3 ở cả ba cấp. Sửa vế (c) ở power-balance.md:163 thành «(c) đổi thành (cw) vì với 11 dòng, profile tổng quát không có đủ cả đỉnh lẫn đáy: S05 không vào top 3 ở Linh, Bảo; S03 không có hạng 9–11 ở cấp nào ([weapons §3.3, §3.5](weapons.md)). (cw) "dưới trung bình nhóm ở ít nhất một tình huống" vẫn giữ luật "binh khí dưới cấp Thần phải có điểm yếu" ở §7.» **Phải sửa:** systems/power-balance.md:163 (luật khóa, ghi CHANGELOG). |
| P0-07 | Bảng hồn thú mẫu ghi Tuyết Linh Miêu "chỉ Hiến Hoàn". Điều này trái ba ngoại lệ của Ước Mãng Hoang (hồn thú tấn công người trước; được Thú Đình chấp thuận cho diệt), trái dòng Sa Hạt ngay dưới và ghi chú cuối bảng | Thấp | 1 | Cấm săn ≥ 10 000 năm và ngoại lệ | systems/soul-rings.md:136 ↔ :138, :148; world/world-rules.md:76 | soul-rings:136 «\| Tuyết Linh Miêu \| LOC-04 \| 10 000+ \| Băng \| Ẩn nấp, linh hoạt (chỉ Hiến Hoàn) \|» ↔ :138 «từ 10 000 chỉ Hiến Hoàn hoặc theo ngoại lệ của Ước» ↔ :148 «vòng 6–8 hợp pháp đến từ Hiến Hoàn, Cổ Hoàn, Cốt Ma ở Cốt Sơn, hoặc hồn thú tấn công người … hay được Thú Đình chấp thuận cho diệt» ↔ world-rules:76 «Mệnh đề (b) có ba ngoại lệ …» | **Chuẩn:** world-rules §4.2 (C16, C46). Sửa ô cuối soul-rings.md:136 thành «Ẩn nấp, linh hoạt (Hiến Hoàn, hoặc theo ngoại lệ của Ước)». **Phải sửa:** systems/soul-rings.md:136 (luật khóa, ghi CHANGELOG). |
| P0-08 | Hai Nguyên Cốt cùng được gọi là nặng nhất: D03 (đại cốt "dày và nặng nhất", nguồn gốc của khởi thế chậm) và D06 ("cốt nặng nhất", nguồn gốc của Trọng Như Sơn) | Thấp | 4 | Cốt nặng nhất | weapons/divine/WPN-D06-huyen-quy-thuan.md:80 ↔ weapons/divine/WPN-D03-pha-quan-kich.md:48 | WPN-D06:80 «Thuẫn là cốt nặng nhất: Luật Đồng Lượng dồn cốt tủy vào độ bền, nên người cầm phải trả bằng tốc độ.» ↔ WPN-D03:48 «Rèn từ **xương ống chân phải** của Nguyên Linh, đại cốt dày và nặng nhất. … Sức nặng ấy là nguồn gốc của nhược điểm khởi thế chậm.» | **Chuẩn:** D03 §2 (nguồn gốc, gắn với nhược điểm đã có trong kit); D06 §2 chỉ gọi xương bả vai là "phẳng và rộng nhất". Sửa câu đầu WPN-D06.md:80 thành «Thuẫn là cốt rộng nhất và nặng chỉ sau Phá Quân Kích: Luật Đồng Lượng dồn cốt tủy vào độ bền, nên người cầm phải trả bằng tốc độ.» **Phải sửa:** weapons/divine/WPN-D06-huyen-quy-thuan.md:80. |
| P0-09 | world-map nói theo Hội Thề không thế lực nào được xây ở Cốt Sơn, chỉ trừ Huyền Thuẫn Tông. Nhưng cùng file đặt Thái Hằng Tông (lập HL 0, giữ nghi thức tới 1003) trên sườn nam Cốt Sơn, có Cộng Minh Đài | Thấp | 1 | Thế lực được xây ở Cốt Sơn | world/world-map.md:124 ↔ world/world-map.md:25, :130; weapons/divine/WPN-D11-diet-hon-liem.md:51 | world-map:124 «Theo Hội Thề Thập Nhị, không thế lực nào được xây dựng ở đây, ngoại trừ Huyền Thuẫn Tông giữ cửa.» ↔ :130 «Tàn tích tông môn Thái Hằng trên sườn nam Cốt Sơn, bị liên quân thiêu năm HL 1003–1004. Nơi đây còn **Cộng Minh Đài**» (frontmatter :25 `region: "Cốt Sơn"`) ↔ WPN-D11:51 «**HL 0 – 130 · Mặc Sơ.** Lập Thái Hằng Tông, giữ nghi thức Thập Nhị Cộng Minh» | **Chuẩn:** LOC-21 (Thái Hằng ở Cốt Sơn là dữ kiện cốt truyện xuyên suốt). Sửa world-map.md:124 thành «Theo Hội Thề Thập Nhị, không thế lực nào được xây dựng ở đây, ngoại trừ Thái Hằng Tông giữ nghi thức (Cộng Minh Đài, tới năm 1003, LOC-21) và Huyền Thuẫn Tông giữ cửa.» **Phải sửa:** world/world-map.md:124. |
| P0-10 | Sửa nhỏ ở luật khóa power-balance §5.2 (ghi hệ số Định Đỉnh của D04 trong đấu đơn, tới +12%) chưa có dòng CHANGELOG, trái quy định mọi thay đổi luật khóa phải ghi lại | Thấp | 1, 11 | Ghi CHANGELOG cho luật khóa | systems/power-balance.md:111 ↔ CHANGELOG.md:28 (mục 1.9); README.md:288 | README:288 «Các file trong `world/world-rules.md` và `systems/` đã được **khóa** … Mọi thay đổi phải ghi vào [CHANGELOG.md](CHANGELOG.md), nêu file bị ảnh hưởng và chạy lại `build-map.mjs --check`.» ↔ CHANGELOG 1.9 không có mục cho power-balance:111 «(D04: sát thương nhận vào trong đấu đơn ×(1 + 0,12 × min(1, max(0, (TĐ đối thủ − 40) / 100))), tức tới +12% …)» | Thêm một dòng CHANGELOG 1.9.1 (có thể gộp với lần sửa P0-03): «2026-12-24 \| 1.9.1 \| Đính chính power-balance §5.2 dòng Nhược điểm: ghi hệ số Định Đỉnh của D04 trong đấu đơn (sát thương nhận ×(1 + 0,12 × …), tới +12% trước đối thủ TĐ ≥ 140), là nhược điểm đã hoàn trả; hệ số cơ động ×0,75 của §5.3 cũng vào phép thả diều (P0-r4 P0-03). Không đổi số liệu \| systems/power-balance.md \| verify.sh \|». **Phải sửa:** CHANGELOG.md (thêm dòng). |

## 3. Đánh giá theo tiêu chí

| # | Tiêu chí (đặc tả §15 GĐ6) | Đánh giá ở P0 | Ghi chú |
|---|---|---|---|
| 1 | Tính logic của thế giới | **Đạt, còn lỗi nhỏ** | Vũ trụ quan, Hồn Triều, Hồi Quy, Cốt Mạch, bốn con đường nhận chủ, Ước Mãng Hoang (ba ngoại lệ) tự nhất quán giữa world-rules, divine-weapons và 12 file D. Còn ba câu chữ lệch: P0-05 (mốc hồn thú giữ cốt), P0-07 (Tuyết Linh Miêu), P0-09 (Thái Hằng ở Cốt Sơn). |
| 2 | Tính nhất quán của cảnh giới | **Đạt, còn một câu** | Công thức UL, bảng UL, bước nhảy ×1,255, bảng vượt cấp, Hồn Áp ≤ 25%, tuổi tối thiểu (khớp `MIN_AGE`), giới hạn hồn hoàn (khớp soul-rings §2) đều đúng số học. Thì thầm Hồi Quy ở R9 đã sửa đúng. Còn P0-01: câu Giới hạn R8 về đặc năng thần binh. |
| 3 | Cân bằng giữa các tông môn | **Đạt, còn lỗi nhỏ** | Profile S01–S11 tổng 100, 11/11 dòng đạt ở cả ba cấp; bảng mạnh/yếu §3.3 khớp §3.5 (đã tính lại bằng script); công pháp Địa phẩm đã theo thang chức vụ. Còn P0-02 (điều kiện Tông Ý lệch bốn nơi) và P0-06 (lý do (c)/(cw) nêu sai đặc điểm S03). |
| 4 | Cân bằng giữa thần binh cùng cấp | **Đạt** | 12/12 đạt a–g và budget; mọi giá ở §5.1 khớp `fxValue` (kể cả 5 giá mới ở 1.9); giá hút máu 1,35 khớp; ×0,98 của D04 đúng tình huống; Cô Vương 64% khớp mã; bảng sinh khớp nguồn; mẫu `--candidate` cho đúng kết quả mô tả. Còn ba lỗi văn bản: P0-03 (×0,75 vào đấu đơn chưa ghi), P0-04 ("Hư Bộ" cho cơ động nền), P0-08 (hai cốt cùng "nặng nhất"). |
| 5 | Cơ chế chuyển tông | Không xét ở P0 | Chỉ chạm qua Tông Ý (P0-02). |
| 6 | Khả thi lập tông | Không xét ở P0 | Luật nền liên quan (R6 lập tông, profile SP qua `--candidate`) nhất quán. |
| 7 | Chất lượng cốt truyện nhân vật | Không xét ở P0 | |
| 8 | Liên kết tuyến truyện | Không xét ở P0 | |
| 9 | Logic sự kiện | Không xét ở P0 | |
| 10 | Sơ đồ HTML | Không xét ở P0 | build-map 0 lỗi, 0 cảnh báo. |
| 11 | Khả năng mở rộng | **Đạt** | Ngụy Thần và profile tông người chơi có điều kiện đủ kiểm được bằng công cụ; tiến hóa Thần-2/3 để ngỏ có ghi rõ. Còn P0-10: một sửa luật khóa chưa ghi CHANGELOG. |

## 4. Độ phủ

| File | Phần trong hồ sơ | Đã đọc (toàn bộ / phần) | Người đọc |
|---|---|---|---|
| README.md | toàn bộ | toàn bộ (299 dòng) | reviewer |
| systems/artifacts.md | toàn bộ | toàn bộ (50 dòng) | reviewer |
| systems/cultivation-realms.md | toàn bộ | toàn bộ (192 dòng) | reviewer |
| systems/cultivation-techniques.md | toàn bộ | toàn bộ (65 dòng) | reviewer |
| systems/divine-weapons.md | toàn bộ | toàn bộ (180 dòng) | reviewer |
| systems/martial-souls.md | toàn bộ | toàn bộ (169 dòng) | reviewer |
| systems/power-balance.md | toàn bộ | toàn bộ (189 dòng) | reviewer |
| systems/soul-rings.md | toàn bộ | toàn bộ (151 dòng) | reviewer |
| systems/soul-skills.md | toàn bộ | toàn bộ (85 dòng) | reviewer |
| systems/weapons.md | toàn bộ | toàn bộ (285 dòng, gồm frontmatter `specials`) | reviewer |
| world/world-map.md | toàn bộ | toàn bộ (238 dòng) | reviewer |
| world/world-overview.md | toàn bộ | toàn bộ (56 dòng) | reviewer |
| world/world-rules.md | toàn bộ | toàn bộ (88 dòng) | reviewer |
| weapons/divine/WPN-D01-thien-phong-kiem.md | frontmatter `kit`, §1–§9 | toàn bộ file (105 dòng) | reviewer |
| weapons/divine/WPN-D02-huyet-nguyet-dao.md | frontmatter `kit`, §1–§9 | phần: frontmatter + §1–§9 (khối sinh đối chiếu qua divine-weapons §2–§4 và `--check-docs`) | reviewer |
| weapons/divine/WPN-D03-pha-quan-kich.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D04-thien-cong-dinh.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D05-van-linh-an.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D06-huyen-quy-thuan.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D07-thanh-moc-cham.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D08-thien-co-ban.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D09-tich-am-cam.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D10-chieu-thien-an.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D11-diet-hon-liem.md | như trên | phần: frontmatter + §1–§9 | reviewer |
| weapons/divine/WPN-D12-vo-danh-cot.md | như trên | phần: frontmatter + §1–§9 | reviewer |

Đọc thêm để đối chiếu: canon-decisions.md (toàn bộ), CHANGELOG.md (toàn bộ, kỹ mục 1.9), tools/balance-sim.mjs (toàn bộ), tools/build-map.mjs (dòng 185–230), disciple-management §6.1, sect-switching §1, §5.1, sect-development dòng 70–76, CHR-002 §11, FAC-03 các dòng về Nguyên Cốt, đặc tả soul-land-worldbuilder.md §3, §4, §6, §6.1, §6.2, §12, §15 GĐ6, §16. Không dùng subagent; mọi phát hiện đều do reviewer tự trích nguyên văn.

## 5. Đối chiếu với vòng trước

Đối chiếu với `P0-review-r3.md`, kiểm bằng cách đọc file hiện tại.

| ID r3 | Nội dung | Trạng thái | Bằng chứng (file hiện tại) | Dòng r4 |
|---|---|---|---|---|
| P0-01 | Giới hạn R9 gắn thì thầm Hồi Quy với cảnh giới | Đã giải quyết | cultivation-realms:89 «người giữ cốt hơn 50 năm chịu thì thầm Hồi Quy cả ngoài pha chí cực, và mạnh nhất khi ở gần Cốt Sơn trong pha chí cực» | – |
| P0-02 | Công pháp Địa phẩm cấp cho ngoại môn | Đã giải quyết | cultivation-techniques:20 «Tông môn (nội môn, [disciple-management §6.1]…)» | – |
| P0-03 | ×0,98 của D04 ghi sai tình huống | Đã giải quyết | power-balance:142 «quần chiến sinh lực hiệu dụng ×0,98» khớp balance-sim:497 | (khía cạnh mới ×0,75: P0-03) |
| P0-04 | Giá hút máu 1,8 ↔ mã ×0,75 | Đã giải quyết | power-balance:91 «**1,8 × 0,75 = 1,35**» | – |
| P0-05 | §5.1 thiếu giá năm loại hiệu ứng | Đã giải quyết | power-balance:98 có đủ năm giá, khớp balance-sim:164–191 | – |
| P0-06 | Checklist §7 đòi nhược điểm cho mọi đặc năng > 10% | Đã giải quyết | power-balance:183 «đặc năng độc nhất của Thần khí trên 10% kèm nhược điểm hoặc điều kiện (§3 quy tắc 4)» | – |
| P0-07 | Khung 3–15% vỡ ở Bảo-3 | Đã giải quyết | power-balance:25–26 «khung tính ở bậc 2, đặc tính giữ nguyên chi phí ở bậc 1 và 3», khớp `TIERS` | – |
| P0-08 | Lý do nới (a) sai | Giải quyết một phần | Lý do (a) ở power-balance:163 đã đúng; vế "S03, S05 cố ý không có đỉnh" (sai với S03) được chuyển sang lý do (c) | P0-06 (hồi quy) |
| P0-09 | Cô Vương: đếm người đã thề | Đã giải quyết | WPN-D10:89 «Đội 5 người (người cầm và 4 người đã thề) chỉ cho khoảng 64% …; cần 10 người đã thề mới trọn.» | – |
| P0-10 | Mức phát huy thần binh R8/R9 | Giải quyết một phần | Vế R9 "phát huy toàn bộ" đã bỏ; câu R8 mới trái đặc năng bị động D02/D07 và vẫn ngụ ý R9 hết giới hạn | P0-01 (hồi quy) |
| P0-11 | "không thần binh nào thuộc về hồn thú cho đến khi Tân Ước" | Giải quyết một phần | Câu cũ đã bỏ; câu mới "trước kỳ Hồn Triều 2001 … ngoại lệ … 2001.02" tự mâu thuẫn với định nghĩa kỳ triều | P0-05 (hồi quy) |

**Thống kê:** 8 đã giải quyết · 3 giải quyết một phần · 0 còn tồn tại.

**Hồi quy do lần sửa 1.9:** P0-01 (từ r3 P0-10), P0-05 (từ r3 P0-11), P0-06 (từ r3 P0-08). Cả ba đều là câu thay thế được chép nguyên văn từ đề xuất của r3, nên lỗi nằm ở đề xuất chứ không ở người sửa. Lần sửa tới nên kiểm câu thay thế với dữ liệu (kit, số mô phỏng, định nghĩa thuật ngữ) trước khi chép.

**Mới, liên quan sửa nhỏ ngoài CHANGELOG:** P0-03 (câu D04 ở §5.2 bỏ sót phần thả diều) và P0-10 (chưa ghi CHANGELOG). Các vấn đề mới còn lại (P0-02, P0-04, P0-07, P0-08, P0-09) có từ trước, các vòng trước chưa phát hiện.

## 6. Phân xử tồn đọng §3 và đề xuất quyết định thiết kế

Không có. Mọi mục §3 gán cho P0 (v1 3.5, 3.6, 3.7, 3.8, 4.6, 4.8) đã được phân xử ở P0 r1. Vòng này không có điều nào cần chuyển sang §2.

## 7. Ngoài giai đoạn

- **P2** · systems/divine-weapons.md:153: dòng «HL 1003 – 1998 \| 9 tông mỗi tông 1 (D01–D09)» chưa khớp quyền sở hữu: D03 thuộc gia tộc Mạnh tới 1722 (WPN-D03 owners, §4), D08 thuộc gia tộc Cơ tới 1010 (WPN-D08 owners, §4). Mục này khác mục §3 đã có về FAC-01/D10.
- **P4/P5** · characters/protagonists/CHR-002-lac-thanh-y.md:108: Thanh Y (bí truyền bậc 1) kích hoạt Tông Ý. Mục này đã đưa vào danh sách sửa của P0-02; ghi lại ở đây để giai đoạn đích kiểm các nhân vật khác có nhắc Tông Ý.

## 8. Gợi ý không bắt buộc

- world-rules.md:18 «trong khoảng 3–5 năm»: với «tiền triệu tới chí cực luôn khoảng 3 năm» và thoái triều 1–2 năm, cả kỳ thực tế khoảng 4–5 năm (kỳ này 1998.06 → 2003). Có thể viết «khoảng 4–5 năm» cho chặt.
- martial-souls.md:28: bảng trần tương thích khi không có Hoàn Ấn ghi «Đặc biệt 80». Có thể thêm «(trừ MS-01 Không Hồn luôn 100, soul-rings §4)». Không gây hiểu sai vì MS-01 là Dị phẩm, không tiến hóa.
- WPN-D01:88 «Hợp nhất với võ hồn Khí – Phong (+5% hiệu quả binh khí cùng loại, martial-souls §1)»: martial-souls §1 tính +5% theo **hình thái** (kiếm), không theo thuộc tính. Có thể viết «võ hồn Khí hình kiếm (hệ Phong càng hợp)». D03:86 «Khí – Lôi» cũng vậy.
- power-balance §5.1: mã còn định giá `selfCost` (tự hại trong kỹ năng, như *Nguyệt Thực Bộ* của D02) và chấm một số nhược điểm bằng giá cố định (`immobile` 22, `needleLoss` 24, `channelBreak` 24, `berserk` 4, phần cộng thêm của `windup`, `setup`, `willTest`). Nên thêm một dòng hoặc một bảng nhỏ để §3.7 chấm lại được hoàn toàn bằng tay.
- cultivation-techniques §3: chiến pháp bí truyền *Huyết Nguyệt Trảm* (SEC-02) và *Thú Hồn Phụ Thể* (SEC-05) trùng tên kỹ năng chủ động của D02, D05. Nên ghi một câu rằng chiến pháp mô phỏng theo kỹ năng của cốt nhưng là hiệu ứng riêng, không chung chi phí.
- README.md:31: cây thư mục chỉ ghi «reviews/ ← story-review.md». Nay thư mục còn có canon-decisions.md và phases/.
- power-balance.md:72: danh sách cờ dòng lệnh thiếu `--check-docs` (có ở README §5).
- WPN-D12:89 «người dẫn phải chưa từng mở chế độ Chiến Đấu để đứng được trong nghi thức»: world-rules §1.4 cho phép đứng nhưng phải trả bằng toàn bộ hồn mảnh. Có thể viết «để đứng mà không mất mạng».

## 9. Những gì chưa kiểm được và lý do

- **Tính hợp lý của hằng số mô hình** (`K`, `V`, trọng số các tình huống, giá nhược điểm cố định): chỉ kiểm tài liệu có khớp mã không, không đánh giá lại hằng số nào là "đúng". Đó là lựa chọn thiết kế đã qua tiêu chí (g).
- **Chạy `--write`**: không chạy, vì không được sửa file trong `story/`. Chỉ dùng `--check-docs` (khớp) và đọc khối sinh của divine-weapons §2–§4, weapons §3.2, §3.4, §3.5.
- **Phần lịch sử chủ sở hữu** (§2–§3, `owners`) của 12 file D: để các giai đoạn sau theo hồ sơ. Chỉ dùng khi một câu ở §1–§9 dựa vào chúng (P0-08, P0-09).
- **File ngoài P0**: chỉ grep theo ý (canon-lint `--test`) để tìm bản cũ còn sót và đủ vị trí phải sửa. Không đọc toàn bộ.
- **Đầu ra `--tier` của balance-sim** (chú thích (a) in 45–55%): đã có trong canon-decisions §3, giao cho P8, nên không nêu lại.
