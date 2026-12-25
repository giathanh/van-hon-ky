# Review thu hẹp P0 · Luật nền & cân bằng và P1 · Cổ sử – kiểm các chỗ đã sửa (CHANGELOG 1.10, 1.12, 1.12.1, 1.12.2, 1.12.3)

Người review: Story Reviewer độc lập (không tham gia viết bộ tài liệu). Ngày: 2026-12-24.

## 1. Tóm tắt

**Phạm vi.** Chỉ kiểm các chỗ đã sửa trong năm dòng CHANGELOG: 1.10 (review P0 vòng 4, gồm hai sửa P0-01 và P0-02 chưa từng được review), 1.12 (chú giải lịch HL ở README), 1.12.1 (P0 Thấp và hai mục P0 bổ sung), 1.12.2 (P1 Thấp và C02 bổ sung ở FAC-03), 1.12.3 (bốn vấn đề Trung bình P1-01…P1-04). Không đọc lại toàn bộ hai giai đoạn.

**Cách kiểm.**
1. Chạy `bash .claude/skills/story-review-loop/scripts/verify.sh --no-build`: **ĐẠT** (build-map 190 node, 0 lỗi, 0 cảnh báo; balance-sim 12/12; check-docs khớp; canon-lint 93 quyết định, 0 chỗ còn cách viết cũ, 0 regex hỏng).
2. Tách năm dòng CHANGELOG thành **52 thay đổi** (1.10: 7 vị trí của 3 sửa; 1.12: 1; 1.12.1: 10; 1.12.2: 25; 1.12.3: 9). Chia cho 3 agent con `general-purpose`, chạy song song trong cùng một lượt:
   - **A** – nhóm (a): 1.10 và 1.12.1 (các file luật P0 và README ví dụ WPN), 17 thay đổi;
   - **B** – nhóm (b): 1.12.3 và phần cổ sử của 1.12.2 (world-history, timeline, CHR-311, CHR-205, CHR-106, CHR-801, FAC-03, SEC-05), 21 thay đổi;
   - **C** – nhóm (c): phần còn lại của 1.12.2 (WPN-D01…D12, SEC-03, CHR-701/702/604, Cộng Minh Đài) và 1.12 (README), 14 thay đổi.

   Với từng thay đổi, agent mở đoạn đã sửa cùng đoạn trước/sau, đối chiếu đề xuất trong review gốc (P0-review, P0-review-r3, P1-review, P1-review-r1) và cột "Đề xuất" ở canon-decisions §4, grep theo ý trên toàn `story/` (`canon-lint.mjs --test`), và kiểm số học (tuổi, niên hạn, hệ số).
3. Tôi tự mở file kiểm lại mọi phát hiện. Phát hiện bị loại:
   - B4 (world-history:15 «tới khoảng mười lần» thấp hơn tỉ lệ ≈ 12,5 của Thương Ngô tại −7960): loại. Câu nói về cả đời hồn thú cổ («hồn thú cổ nhất còn sống chỉ khoảng ba vạn tuổi thật nhưng mang hơn ba mươi vạn năm tu»), khớp đúng C92 («cao nhất ≈ 10 lần (Thương Ngô 310 000 / ≈ 31 500)»).
   - C3 (CHR-701:43 «Hồn Kỷ (≈ -8020 → -7900)» đọc như Hồn Kỷ bắt đầu −8020): loại. Khoảng năm là đời Diêu Quang, có sẵn trước khi sửa, có dấu «≈»; sửa chỉ đổi tên kỷ đúng đề xuất L-P1-15 và C77.
   - C14 (WPN-D01/D02 §4 chưa ghi dòng họ trước khi lập tông): loại. Đề xuất L-P1r2-16 chỉ yêu cầu note `owners`; §4 không mâu thuẫn với note.
   - Ghi chú phụ của agent (câu dẫn §5.3 power-balance; ví dụ README phỏng theo D01; lời ví von «ôm lấy tim» ở WPN-D02:48): không phải mâu thuẫn.
4. Hai agent B và C cùng phát hiện độc lập một chỗ (WPN-D11:22 so với WPN-D11:51), gộp thành P1-01.

**Kết quả:** 52/52 thay đổi đã kiểm. **2 vấn đề: Nghiêm trọng 0 · Cao 0 · Trung bình 1 · Thấp 1.** Cả hai đều thuộc P1. Hai sửa P0 chưa từng được review (P0-01 giới hạn R8, P0-02 Tông Ý) đều ổn. Các số liệu P0 (17,6; +12% khi TĐ ≥ 140; xếp hạng S03, S05) khớp mã balance-sim và bảng hạng. Các số niên hạn và tuổi P1 (Thương Ngô, Xích Vẫn, Bạch Uyên; tuổi trao cốt của Lạc Phong, Hạ Hầu Tịch, Thạch Thủ Chân, Ôn Thanh Hà) khớp.

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P1-01 | Hai lần sửa trên cùng một người giữ cốt va nhau. L-P1r2-08 viết vào note `owners` của Mặc Sơ rằng ông «chưa từng phải làm nghi thức». Sau đó P1-03 xác lập Mặc Sơ chính là người làm nghi thức nhận chủ cho mười một người giữ cốt năm HL 0, ghi ở §3 của cùng file và ở world-history, nhưng không cập nhật note `owners`. Chữ «nghi thức» trong note không có định ngữ, nên đọc theo nghĩa đen là trái hẳn với sự thật P1-03 vừa đặt ra. Note này còn được sinh nguyên văn sang bảng weapon-ownership, nơi chỉ có câu này mà không có ngữ cảnh. (Ý thật của L-P1r2-08 là nghi thức Thập Nhị Cộng Minh «chưa từng phải dùng», world-history:63.) Đây là sửa thiếu chỗ của P1-03 và tạo mâu thuẫn mới trong dữ liệu sinh tự động. | Trung bình | 4, 9 | Mặc Sơ và hai nghi thức (nhận chủ HL 0 / Thập Nhị Cộng Minh) | weapons/divine/WPN-D11-diet-hon-liem.md:22; relationships/weapon-ownership.md:125 ↔ weapons/divine/WPN-D11-diet-hon-liem.md:51; world/world-history.md:55, :63 | WPN-D11:22 «người dẫn đầu tiên được Hội Thề giao giữ nghi thức (chưa từng phải làm nghi thức)»; weapon-ownership:125 «người dẫn đầu tiên được Hội Thề giao giữ nghi thức (chưa từng phải làm nghi thức)» ↔ WPN-D11:51 «giữ nghi thức Thập Nhị Cộng Minh ([EVT-008]…); làm nghi thức nhận chủ cho mười một người giữ cốt (HL 0, [world-history]…)»; world-history:55 «Rèn xong, Mặc Sơ làm cho mười một người giữ cốt nghi thức nhận chủ ông soạn từ Diêu Quang Bia»; world-history:63 «nghi thức Thập Nhị Cộng Minh **chưa từng phải dùng**» | Đổi note ở WPN-D11:22 thành: «người lập Thái Hằng Tông, giải mã Diêu Quang Bia, làm nghi thức nhận chủ cho mười một người giữ cốt (HL 0); người dẫn đầu tiên được Hội Thề giao giữ nghi thức Thập Nhị Cộng Minh (chưa từng phải dùng nghi thức ấy)». Sau đó build lại để sinh relationships/weapon-ownership.md:125. Phải sửa: weapons/divine/WPN-D11-diet-hon-liem.md:22; relationships/weapon-ownership.md:125 (sinh tự động). Không cần sửa WPN-D11:51 và world-history:55, :63. |
| P1-02 | Trong câu ngay sau đoạn P1-04 vừa sửa, đại từ «nó» bị lệch quy chiếu. Sau khi sửa, danh từ đứng gần nhất là «lời kể cổ của Thú Đình», nên «tự tai nghe thấy nó» dễ đọc thành nghe lời kể, trong khi ý đúng là nghe nhịp chấn năm 1003. | Thấp | 7 | Nguồn gốc lời kể "cô gái đi xuống" | characters/supporting/CHR-106-bach-uyen.md:109 | «Bà hiểu đó là nhịp của chính nơi mà lời kể cổ của Thú Đình nói "cô gái đi xuống và không trở lại" (Diêu Quang, ≈ −7900). Bà chưa bao giờ nói mình là một trong số ít hồn thú còn sống đã tự tai nghe thấy nó.» | Đổi thành: «Bà chưa bao giờ nói mình là một trong số ít hồn thú còn sống đã tự tai nghe thấy nhịp ấy.» Phải sửa: characters/supporting/CHR-106-bach-uyen.md:109. |

## 3. Kết quả theo từng dòng CHANGELOG

Cột "Người kiểm": A, B, C là ba agent con (§1). M là tôi, tự mở file kiểm lại các phát hiện.

| Dòng | Thay đổi | Vị trí đã sửa | Kết quả | Người kiểm |
|---|---|---|---|---|
| 1.10 | P0-r3 §7 – power-balance §5.2: nhược điểm Định Đỉnh của D04 trong đấu đơn (tới +12% khi TĐ ≥ 140), khác hệ số đặt tay §5.3 | systems/power-balance.md:111 (khớp balance-sim.mjs:409) | Ổn | A |
| 1.10 | P0-01 – Giới hạn R8: chưa có Hồn Danh, Lĩnh Vực 30 trượng; mức dùng thần binh như nhau với R8+ | systems/cultivation-realms.md:83 | Ổn | A |
| 1.10 | P0-02 – Tông Ý định nghĩa ở cultivation-techniques §2 | systems/cultivation-techniques.md:26 | Ổn | A |
| 1.10 | P0-02 – weapons §2 link về | systems/weapons.md:60 | Ổn | A |
| 1.10 | P0-02 – sect-switching §5.1 link về | player-progression/sect-switching.md:118 | Ổn | A |
| 1.10 | P0-02 – sect-development link về | player-progression/sect-development.md:75 | Ổn | A |
| 1.10 | P0-02 – CHR-002: Tông Ý mở ở bậc 2 (R6), cốt truyện chính chưa có | characters/protagonists/CHR-002-lac-thanh-y.md:108 | Ổn | A |
| 1.12 | L-P1-20 – Chú giải lịch HL: năm âm `-2400` = năm thứ 2 400 trước HL 0 | README.md:71 | Ổn | C |
| 1.12.1 | L-P0-03 – Hệ số cơ động ×0,75 của D04 vào phép thả diều đấu đơn (17,6) | systems/power-balance.md:111, :135, :142 | Ổn (23,5 × 0,75 = 17,625) | A |
| 1.12.1 | L-P0-04 – «thân pháp nền như nhau (từ R8 là Hư Bộ)» | systems/power-balance.md:131 | Ổn | A |
| 1.12.1 | L-P0-05 – Tới tổng động viên 2001.02 không hồn thú nào giữ Nguyên Cốt | world/world-rules.md:71 | Ổn | A |
| 1.12.1 | L-P0-06 – Lý do (cw): S05 không vào top 3 ở Linh, Bảo; S03 không có hạng 9–11 | systems/power-balance.md:163 | Ổn (đối chiếu bảng hạng weapons §3.5) | A |
| 1.12.1 | L-P0-07 – Tuyết Linh Miêu: «Hiến Hoàn, hoặc theo ngoại lệ của Ước» | systems/soul-rings.md:136 | Ổn | A |
| 1.12.1 | L-P0-08 – D06 «cốt rộng nhất và nặng chỉ sau Phá Quân Kích» | weapons/divine/WPN-D06-huyen-quy-thuan.md:80 | Ổn (khớp C73) | A |
| 1.12.1 | L-P0-09 – Cốt Sơn: ngoại lệ Thái Hằng Tông giữ nghi thức, Huyền Thuẫn Tông giữ cửa | world/world-map.md:124 | Ổn | A |
| 1.12.1 | L-P0-09 – Ô điều kiện Cốt Sơn/LOC-19–21 thêm ngoại lệ Thái Hằng Tông | player-progression/sect-founding.md:48 | Ổn | A |
| 1.12.1 | P0 (README WPN) – ví dụ frontmatter chapters [CH-05, CH-10] | README.md:181 | Ổn | A |
| 1.12.1 | P0 (Cốt Mạch) – Hướng Nam Mạch «Đông», Đông Mạch «Nam, rồi vòng sang đông»; tên mạch là cách gọi cổ | world/world-map.md:147–150 | Ổn | A |
| 1.12.2 | L-P1-10 – Tuổi thật Xích Vẫn ≈ 29 000 | characters/antagonists/CHR-205-xich-van.md:37, :51, :61 | Ổn | B |
| 1.12.2 | L-P1-11 – Thú Kỷ ≈ −29 000 → −8 000 | world/timeline.md:78; world/world-history.md:13; characters/divine/CHR-801-nguyen-linh.md:63 | Ổn | B |
| 1.12.2 | L-P1-12 – EVT-003 location LOC-19 | world/timeline.md:7 | Ổn | B |
| 1.12.2 | L-P1-13 – Hồn thú cổ thấy Diêu Quang đi xuống ≈ −7900 | factions/FAC-03-mang-hoang-thu-dinh.md:46 | Ổn | B |
| 1.12.2 | L-P1-14 – «Người Nói Cùng Tiếng» / «Người Xuống Dưới» do hồn thú cổ gọi | characters/historical/CHR-701-dieu-quang.md:48 | Ổn | C |
| 1.12.2 | L-P1-15 – Thời đại Diêu Quang «Hồn Kỷ» | characters/historical/CHR-701-dieu-quang.md:43 | Ổn | C, M |
| 1.12.2 | L-P1-16 – «Mười một người giữ cốt đầu tiên (mười thủ lĩnh và Công Dã Tử)» | world/world-history.md:47 | Ổn | B |
| 1.12.2 | L-P1-17 – EVT-008 ↔ FAC-03 hai chiều | world/timeline.md:13; factions/FAC-03-mang-hoang-thu-dinh.md:29 | Ổn | B |
| 1.12.2 | L-P1-18 – CHR-702 thêm EVT-032 | characters/historical/CHR-702-cong-da-tu.md:103 | Ổn | C |
| 1.12.2 | L-P1-19 – «C12 Chế Tác» | characters/npcs/CHR-604-chau-cam.md:68 | Ổn | C |
| 1.12.2 | L-P1r2-05 – Con đường 1 (trao tay) của Lạc Phong, Hạ Hầu Tịch, Thạch Thủ Chân, Ôn Thanh Hà | WPN-D01:22, :51; WPN-D02:22, :51; WPN-D06:22, :52; WPN-D07:23, :52 | Ổn (tuổi trao 96 / 86 / ≈ 155 / 101; thọ trong bảng thọ nguyên) | C |
| 1.12.2 | L-P1r2-06 – «Những người giữ cốt và hậu duệ của họ dần lập tông» | world/world-history.md:59 | Ổn | B |
| 1.12.2 | L-P1r2-07 – Cộng Minh Đài: 11 góc + tâm đài (12 nút) | world/world-map.md:130; main-story/chapter-03.md:49; WPN-D08:51, :81; WPN-D03:81 | Ổn | C |
| 1.12.2 | L-P1r2-08 – Mặc Sơ «người dẫn đầu tiên được Hội Thề giao giữ nghi thức (chưa từng phải làm nghi thức)» | weapons/divine/WPN-D11-diet-hon-liem.md:22; relationships/weapon-ownership.md:125 | **Có vấn đề (P1-01)** | B, C, M |
| 1.12.2 | L-P1r2-09 – Sắp lại câu Hiến Hoàn ở EVT-006 | world/world-history.md:35 | Ổn | B |
| 1.12.2 | L-P1r2-10 – EVT-007 ↔ SEC-05 hai chiều | world/timeline.md:11; factions/SEC-05-van-linh-ngu-thu-coc.md:28 | Ổn | B |
| 1.12.2 | L-P1r2-11 – Linh Tê tái phát hiện Hiến Hoàn trong Đại Chiến, ngay trước Ước | characters/historical/CHR-701-dieu-quang.md:68 | Ổn | C |
| 1.12.2 | L-P1r2-12 – Thạch Thủ Chân không biết chữ, Mặc Sơ đọc tên D12 | weapons/divine/WPN-D12-vo-danh-cot.md:107 | Ổn | C |
| 1.12.2 | L-P1r2-13 – D02 «nằm sát tim nhất sau Vô Danh Cốt» | weapons/divine/WPN-D02-huyet-nguyet-dao.md:102 | Ổn | C |
| 1.12.2 | L-P1r2-14 – Gia tộc Mạnh «phục vụ các Minh Chủ Hội Thề rồi Đại Chiêu» | factions/SEC-03-pha-quan-thuong-tong.md:45 | Ổn | C |
| 1.12.2 | L-P1r2-15 – Hạ Hầu Tịch «thủ lĩnh đoàn hộ tiêu» | weapons/divine/WPN-D02-huyet-nguyet-dao.md:48 | Ổn | C |
| 1.12.2 | L-P1r2-16 – Note owners ghi dòng họ trước khi lập tông/hoàng triều (D01, D02, D10) | WPN-D01:27; WPN-D02:27; WPN-D10:27 | Ổn | C, M |
| 1.12.2 | L-P1r2-17 – «điều hồn thú cổ giấu suốt gần mười nghìn năm» | characters/leaders/CHR-311-thuong-ngo.md:140 | Ổn (−7960 → 1999 ≈ 9 960 năm) | B |
| 1.12.2 | L-P1r2-18 – Ký ức tập thể «hơn ba vạn năm» | factions/FAC-03-mang-hoang-thu-dinh.md:111 | Ổn | B |
| 1.12.2 | C02 (bổ sung) – Bạch Uyên sau CH-05 «theo sát Tần Mặc, vẫn trong vai sứ giả liên lạc» | factions/FAC-03-mang-hoang-thu-dinh.md:77 | Ổn | B |
| 1.12.3 | P1-01 – Câu «Hệ quả» EVT-005: từ Ước chỉ săn hồn thú dưới 10 000 năm, trừ ba ngoại lệ | world/world-history.md:32 | Ổn | B |
| 1.12.3 | P1-02 – Hồn Triều thời Thú Kỷ dồn «vài nghìn năm tu»; sau phong ấn không dồn đáng kể | characters/leaders/CHR-311-thuong-ngo.md:62, :64 | Ổn (21 540 × 4 = 86 160; 22 kỳ × vài nghìn + nuốt bản hồn ≈ 27 vạn; ×4 → 292 240 / 309 832) | B |
| 1.12.3 | P1-02 – Xích Uyên Đầm trên nhánh nhỏ Nam Mạch, ≈ gấp đôi năm tháng | characters/antagonists/CHR-205-xich-van.md:62 | Ổn (28 998 × 2 ≈ 58 000 + Hồn Triều + nuốt ≈ 120 000) | B |
| 1.12.3 | P1-02 – «nhiều lần (tới khoảng mười lần)»; «mang hơn ba mươi vạn năm tu» | world/world-history.md:15 | Ổn (khớp C92) | B, M |
| 1.12.3 | P1-02 – «nhiều lần (tới khoảng mười lần)» | factions/FAC-03-mang-hoang-thu-dinh.md:45 | Ổn | B |
| 1.12.3 | P1-03 – EVT-008: Mặc Sơ làm nghi thức nhận chủ cho 11 người giữ cốt; Vô Danh Cốt không làm | world/world-history.md:55 | Ổn | B |
| 1.12.3 | P1-03 – WPN-D11: Mặc Sơ làm nghi thức nhận chủ cho 11 người (HL 0) | weapons/divine/WPN-D11-diet-hon-liem.md:51 | **Có vấn đề (P1-01)** – sửa §3 nhưng không cập nhật note `owners` :22 | B, C, M |
| 1.12.3 | P1-03 – Con đường 4 cũng là con đường 11 cốt nhận chủ lần đầu HL 0 | weapons/divine/WPN-D12-vo-danh-cot.md:86 | Ổn | B |
| 1.12.3 | P1-04 – Lời kể «cô gái đi xuống» có từ ≈ −7900; niên hạn 1003 ≈ 28 000; động cơ | characters/supporting/CHR-106-bach-uyen.md:109, :134 | Ổn về ý và số (7 003 × 4 ≈ 28 012); câu chữ: **P1-02** | B, M |

## 4. Độ phủ

| Nhóm | Người kiểm | Dòng CHANGELOG | Số thay đổi | Đã kiểm |
|---|---|---|---|---|
| (a) Luật P0 | Agent A | 1.10 (7 vị trí), 1.12.1 (10) | 17 | 17 |
| (b) Cổ sử | Agent B | 1.12.3 (9), 1.12.2 phần cổ sử (12: L-P1-10, 11, 12, 13, 16, 17; L-P1r2-06, 09, 10, 17, 18; C02) | 21 | 21 |
| (c) Tông, thần binh, README | Agent C | 1.12 (1), 1.12.2 phần còn lại (13: L-P1-14, 15, 18, 19; L-P1r2-05, 07, 08, 11, 12, 13, 14, 15, 16) | 14 | 14 |
| Kiểm lại | M (tôi) | Mọi phát hiện của A, B, C (P1-01, P1-02 và bốn phát hiện bị loại ở §1) | – | – |
| **Tổng** | | | **52** | **52** |

**Thay đổi chưa kiểm: 0.**

## 5. Ngoài phạm vi

- WPN-D04:100 trích lời Công Dã Tử: «Cốt thứ mười hai không cân được. Nó nặng bằng mười một cốt kia cộng lại…», rồi hẹn «Chi tiết được giải thích ở [WPN-D12]». Nhưng WPN-D12 không có đoạn nào về trọng lượng. Câu này có từ trước, không do L-P0-08 tạo ra; C73 và WPN-D06:80 chỉ so trong mười một cốt cân được. Đề xuất giao giai đoạn rà thần binh: thêm một câu giải thích ở WPN-D12, hoặc ghi rõ ở C73 là «trong mười một cốt cân được».
- (Siêu dữ liệu review, không phải nội dung truyện.) canon-decisions §4, các dòng L-P0-03…09 ghi trạng thái «CHANGELOG 1.12, nhóm p0-thap», trong khi phiên bản thật là 1.12.1 (`story/CHANGELOG.md:33`).
