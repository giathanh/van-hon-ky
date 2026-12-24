# Review thu hẹp – P7 (CHANGELOG 1.25, 1.26)

Đường dẫn tính từ `story/`, số dòng theo bản hiện tại. ID ở §2 đánh số mới cho vòng này; ID của bảng review vòng 1 luôn kèm chữ "gốc" hoặc nằm ở cột "ID gốc" của §3.

## 1. Tóm tắt

- **Đã kiểm:** 185/185 thay đổi. CHANGELOG 1.25 có 97 mục (183 chỗ sửa ở 60 file), 1.26 có 2 mục (2 chỗ sửa).
- **Đối chiếu với diff thật:** áp lại 183 chỗ sửa của 1.25 lên bản sao trước khi sửa thì ra đúng bản hiện tại của 60 file đó, chỉ khác hai dòng của 1.26. Vậy 60 file này không có chỗ sửa nào nằm ngoài CHANGELOG.
- **Chia việc:** ba agent con chỉ đọc, chia theo nhóm file: `player-progression/`, `systems/`, `weapons/`, `relationships/`, registry (48 chỗ); `factions/`, `characters/` (77 + 2 chỗ); `side-stories/` và README (58 chỗ). Người tổng hợp đọc lại nguyên văn hai phía của mọi phát hiện trong §2 và tự đọc các mục có giá trị mới.
- **`verify.sh --no-build`:** đạt (build-map 0 lỗi, 0 cảnh báo; balance-sim 12/12; canon-lint 247 quyết định, 0 chỗ cũ).
- **Vấn đề:** 0 Nghiêm trọng · 0 Cao · **4 Trung bình** · **11 Thấp**.
- **Sửa ngược giai đoạn đã khóa:** không có. Hai lỗi sót P3, P4 ở 1.26 có nêu lý do và khớp hồ sơ đã khóa.

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P7-01 | Luật gốc quan hệ mới lấy cột cuối của §3 làm gốc cho mọi cặp. Dòng gộp "SEC-04 ↔ mọi bên" vì vậy đặt gốc +20 cho cả SEC-04 – SEC-02 (đã có dòng riêng +10; WE-03 chỉ mở khi quan hệ ≤ 19) và SEC-04 – FAC-03 (ma trận ghi 0). Cột này cũng chỉ ghi kết cục canon, nên ở nhánh lệch canon điểm tự trôi về số canon, đúng lỗi mà P7-50 gốc định chữa | Trung bình | Mâu thuẫn mới do câu sửa | Gốc quan hệ sau Tân Ước (P7-50 gốc) | relationships/faction-relationships.md:16, 48, 61; main-story/chapter-10.md:121; factions/SEC-08-thien-co-lau.md:145; factions/SEC-05-van-linh-ngu-thu-coc.md:139 | faction-relationships:16 «từ đó gốc của mỗi cặp ở §3 là điểm cuối ghi ở cột cuối bảng» ↔ :61 «SEC-04 ↔ mọi bên … +20 ổn định» ↔ :48 «SEC-02 ↔ SEC-04 … −30 → +10». Nhánh: chapter-10:121 «FAC-03 ↔ FAC-01 còn −20 ở hậu truyện»; SEC-08:145 «quan hệ với SEC-01, SEC-06 là 0 thay vì +30»; SEC-05:139 «quan hệ Cốc ↔ Dược Cốc chỉ còn −10» | faction-relationships:16 → «từ đó gốc của mỗi cặp có dòng riêng ở §3 là điểm của cặp đó lúc ký Tân Ước (canon: điểm cuối ở cột cuối bảng; nhánh lệch canon: điểm của nhánh), trừ Kiếm – Đao giữ gốc −10; các cặp còn lại, kể cả cặp thuộc dòng "SEC-04 ↔ mọi bên", giữ gốc theo ma trận §2». :61 → «+20 ổn định (trừ SEC-02: dòng riêng ở trên; FAC-02 −100; FAC-03 0)». Cập nhật C256 ở canon-decisions |
| P7-02 | Mọi thế lực nay đều có mục tiêu chung "sinh tồn & mở rộng kinh tế", nên hai điều kiện dùng chữ "sinh tồn" luôn đúng. Trước khi sửa chỉ SEC-02 có mục tiêu này. Đọc đúng chữ, cả SEC-04 (từ chối chiến tranh) cũng đủ điều kiện cướp người và tuyên chiến | Trung bình | Mâu thuẫn mới do câu sửa | Mục tiêu AI thế lực (P7-31 gốc) | side-stories/world-events/README.md:43, 50; side-stories/world-events/WE-04-thien-tai-xuat-the.md:32; side-stories/world-events/WE-07-chien-tranh-the-luc.md:6 | README:43 «mục tiêu chung "sinh tồn & mở rộng kinh tế" có trọng số 40» ↔ WE-04:32 «(nếu tông có mục tiêu "sinh tồn"/"chinh phạt")» ↔ WE-07:6 «AI chọn hành động 'tuyên chiến' (mục tiêu chinh phạt/sinh tồn)» ↔ README:50 «Giao thương, đấu giá, từ chối chiến tranh … SEC-04» | WE-04:32 → «(nếu mục tiêu riêng của tông là "sinh tồn" hoặc "chinh phạt", [README §3](README.md))». WE-07:6 → «(mục tiêu riêng là chinh phạt hoặc sinh tồn)» |
| P7-03 | WE-11 đã có mức nền ở mọi pha và thêm rìa Cốt Sơn, nhưng hai file thế lực vẫn gắn thú triều với Hồn Triều. Kỳ sau ≈ HL 2999, nên người đọc hai file này hiểu là thú triều gần như không xảy ra ở Tân Ước Kỷ | Trung bình | Sửa thiếu chỗ | Kích hoạt thú triều (P7-34, P7-77 gốc) | factions/FAC-03-mang-hoang-thu-dinh.md:164; factions/SEC-06-huyen-thuan-tong.md:198 | WE-11:6 «Nền: luôn kiểm ở vùng biên, kể cả pha 'bình thường'» ↔ FAC-03:164 «**Thú triều** (trong Hồn Triều, hoặc khi danh vọng chung của loài người với Thú Đình < −30)» ↔ SEC-06:198 «**Thú triều Cốt Sơn** (trong Hồn Triều)». SEC-03:184 đã đúng: «(ngẫu nhiên, tăng mạnh trong Hồn Triều)» | FAC-03:164 → «**Thú triều** (ngẫu nhiên ở vùng biên; tăng mạnh trong Hồn Triều, Mạch Triều hoặc khi danh vọng chung của loài người với Thú Đình < −30)». SEC-06:198 → «**Thú triều Cốt Sơn** (ngẫu nhiên, tăng mạnh trong Hồn Triều)» |
| P7-04 | Luật mới cho Hằng Hồn chỉ có ở hồ sơ nhân vật. Hằng Hồn nằm trong mục MS-01, còn bảng khóa mà câu mới dẫn tới vẫn ghi MS-01 luôn 100%. Mục MS-01 ghi hồn hoàn săn bị đẩy ra, và chỉ nêu cộng minh là thứ mất đi khi thành Hằng Hồn | Trung bình | Sửa thiếu chỗ (nguồn khóa chưa theo) | Hằng Hồn ở thế giới mở (P7-60 gốc) | systems/soul-rings.md:77; systems/martial-souls.md:83 | CHR-001:106 «hồn hoàn săn cũng bám được như ở võ hồn thường, và tương thích tính theo hệ Vô ([soul-rings §4]…), không còn mặc định 100%» ↔ soul-rings:77 «Không Hồn (MS-01) … luôn 100» ↔ martial-souls:83 «trở thành **Hằng Hồn** (Đặc biệt · Vô · Cực phẩm), mất khả năng cộng minh Nguyên Cốt nhưng giữ khả năng phản chiếu» | soul-rings:77 → «Không Hồn (MS-01, trước khi thành Hằng Hồn)», giá trị «luôn 100; khi đã là Hằng Hồn thì tính như võ hồn Vô». martial-souls:83, sau «giữ khả năng phản chiếu» thêm «; hồn hoàn săn bám được, tương thích tính theo hệ Vô ([soul-rings §4](soul-rings.md))». Đây là file khóa, cần ghi CHANGELOG |
| P7-05 | Năng lực của Ô Cốt Bà dựa trên gốc +80 cũ; từ 2001.06 gốc chung đã là +90 nên năng lực mất tác dụng | Thấp | Còn chỗ nói cách cũ | Gốc quan hệ sau Tân Ước (P7-50 gốc) | characters/elders/CHR-405-o-cot-ba.md:141 | CHR-405:141 «Quan hệ SEC-05 ↔ FAC-03 trôi về +90 thay vì +80» ↔ faction-relationships:16 và dòng SEC-05 ↔ FAC-03 «+80 → +90» | CHR-405:141 → «Trước Tân Ước, quan hệ SEC-05 ↔ FAC-03 trôi về +90 thay vì +80 (từ HL 2001.06 gốc chung đã là +90)» |
| P7-06 | Câu mới nói chỉ cần điều kiện ở §4, trong khi §2.2 cùng file (cũng vừa sửa) giữ điều kiện vùng của SEC-03 và SEC-02; dòng Thập Nhị Hội ở §4 không nhắc hai điều kiện này | Thấp | Mâu thuẫn trong cùng file | Danh vọng lập tông (P7-01 gốc) | player-progression/sect-founding.md:12 | :12 «không đòi thế lực cụ thể nào, chỉ cần điều kiện riêng ở §4» ↔ :36 «điều kiện "đồng ý", "không phản đối" của SEC-03, SEC-02 vẫn giữ» | :12 → «…thì ngưỡng 20 không đòi thế lực cụ thể nào, chỉ cần điều kiện của vùng (§2.2) và điều kiện ghi danh (§4)» |
| P7-07 | Nhánh "Kế nhiệm" vẫn đòi R6+, chưa nhắc ngoại lệ R4+ vừa thêm ở §6.1 | Thấp | Sửa thiếu chỗ | Thiếu tông chủ (P7-14 gốc) | player-progression/disciple-management.md:105 | :105 «R6+ khi tông chủ cần kế vị» ↔ :129 «Ngoại lệ: người giữ Nguyên Cốt của tông được chỉ định từ R4» | :105 → «R6+ (ngoại lệ cho người giữ Nguyên Cốt ở §6.1) khi tông chủ cần kế vị» |
| P7-08 | Cấm Vệ Liên Thủ đòi kiếm hoặc thương, nhưng dòng S10 chỉ có kiếm ở cấp Linh; từ cấp Bảo là ấn. Chiến pháp mở bậc 1 ở R4, bậc 2 ở R6, đúng lúc binh khí cùng cấp của dòng không còn dùng được với nó, mà file không nói | Thấp | Câu mới chưa khớp file khác | Phục vụ Đại Chiêu (P7-12 gốc) | factions/FAC-01-dai-chieu-hoang-trieu.md:174 | FAC-01:170 «dùng dòng S10, học Cấm Vệ Liên Thủ» và :174 «**Cấm Vệ Liên Thủ (kiếm/thương):** bậc 1 khi là Hiệu Úy và đạt R4» ↔ weapons:99 «WPN-S10-B … Hổ Phù Ấn … Ấn điều binh» ↔ cultivation-techniques:12 «Đang cầm đúng loại binh khí» | Nối cuối :174 «Phải cầm kiếm hoặc thương. Từ cấp Bảo dòng S10 là ấn, nên người học dùng Cấm Vệ Kiếm, hoặc kiếm, thương cấp cao hơn của dòng khác» |
| P7-09 | Mốc R6 đã đúng, nhưng chữ "người đầu tiên" còn lại từ lúc cậu tu ngay sau Tân Ước. Nay cậu bắt đầu muộn khoảng 6–8 năm, trong khi kinh đã mở cho mọi người và đã có người ở R6 | Thấp | Chi tiết cũ không còn hợp lý | Thái Hằng Cộng Minh Kinh (P7-61 gốc) | characters/protagonists/CHR-001-tan-mac.md:122; characters/historical/CHR-703-mac-vo-cuc.md:77 | CHR-001:122 «khi đạt R6 trong Tân Ước Kỷ, là người đầu tiên tu lại» và CHR-703:77 «Tần Mặc là người đầu tiên tu lại sau Tân Ước» ↔ cultivation-techniques:60 «được phục dựng sau Tân Ước và mở cho mọi người qua Thập Nhị Hội» | CHR-001:122 → «khi đạt R6 trong Tân Ước Kỷ, chuyển sang **Thái Hằng Cộng Minh Kinh** (Thiên, cần R6)». CHR-703:77 → «(Thiên, thất truyền sau Phần Thư Lệnh; được phục dựng sau Tân Ước, Tần Mặc tu khi đạt R6)» |
| P7-10 | Ví dụ schema của chính CHR-001 vẫn đóng thân phận ký danh ở 2001, tức mẫu cho người viết hồ sơ mới lặp lại lỗi vừa sửa. D07 chỉ miễn cho ví dụ WPN-D01 | Thấp | Còn chỗ nói cách cũ | sect_history đầu Tân Ước Kỷ (P7-52 gốc) | README.md:113 | README:113 «{sect: SEC-03, from: 1998, to: 2001, role: "ký danh đệ tử"}» ↔ CHR-001:19 «{sect: SEC-03, from: 1998, to: null, …}» | README:113 → `to: null` |
| P7-11 | Bảng mục tiêu tự nhận là nguồn duy nhất cho mọi thế lực, nhưng tông NPC mới và tông người chơi tự quản có tôn chỉ khác Chinh Phạt không có mục tiêu riêng. FAC-01, FAC-03 không có cấp tông nên vế "ngưỡng ⑤ của cấp hiện tại" không áp được | Thấp | Nội dung mới thiếu trường hợp | Mục tiêu AI thế lực (P7-31 gốc) | side-stories/world-events/README.md:43 | :31 «Mỗi thế lực (tông NPC, tông người chơi ở chế độ tự quản, FAC) chọn **1 hành động chính** từ danh sách theo mục tiêu (§3)» ↔ :58 chỉ có dòng «tông người chơi tự quản có tôn chỉ Chinh Phạt» ↔ sect-founding:80 «Chọn 1 trong 8». factions/README:18, 20 ghi cấp «(chính thể)», «(hội đồng hồn thú)» | :43, trước «Hành động được chấm điểm…» thêm «Tông NPC mới và tông người chơi tự quản lấy mục tiêu riêng theo tôn chỉ: Danh Dự như SEC-01, Sinh Tồn như SEC-02, Bảo Hộ như SEC-03, Thịnh Vượng như SEC-04, Cộng Sinh như SEC-05, Tri Thức như SEC-08, Chinh Phạt theo dòng "Chinh phạt"; Tự Do chỉ có mục tiêu chung (100). FAC-01 và FAC-03 không có cấp tông nên chỉ đảo trọng số khi bị tuyên chiến.» Cách ghép tôn chỉ là đề xuất, cần người viết chốt |
| P7-12 | Câu mới dẫn sect-founding §6 cho kết cục "trượt thì tan rã", nhưng §6 cho thử lại sau 90 ngày; tan rã là luật riêng của tông NPC ở WE-06 §3 | Thấp | Dẫn sai nguồn | Thứ tự khai tông (P7-39 gốc) | side-stories/world-events/WE-06-tong-mon-moi-thanh-lap.md:22 | WE-06:22 «[sect-founding §6]…: vượt thì thành Tân Lập Phái, trượt thì tan rã» ↔ sect-founding:99 «thất bại, mất 30% tài nguyên lập tông; được thử lại sau 90 ngày» ↔ WE-06:30 «30% tông NPC mới thất bại thử thách và tan rã» | WE-06:22 → «…: vượt thì thành Tân Lập Phái; tông NPC trượt thì tan rã (§3), không thử lại như tông người chơi» |
| P7-13 | WE-11 nay có thú triều ở rìa Cốt Sơn, nơi hồn thú là Cốt Ma mất trí tuệ, săn hợp pháp. Hai mức phạt của Thú Đình không loại trừ Cốt Ma | Thấp | Chỗ sửa làm lộ thiếu ngoại lệ | Vùng thú triều Cốt Sơn (P7-77 gốc) | side-stories/world-events/WE-11-thu-trieu.md:43, 51 | :43 «Thú Đình −10 với loài người nếu tàn sát quá mức» và :51 «Thú Đình −5 mỗi hoàn ≥ 1 000 năm» ↔ soul-rings:146 Cốt Ma «săn hợp pháp ở mọi niên hạn» | :43, sau «đuổi về» thêm «; Cốt Ma không tính». :51 → «Thú Đình −5 mỗi hoàn ≥ 1 000 năm (trừ Cốt Ma)» |
| P7-14 | Phần mô tả còn gọi là "mỏ" trong khi mỗi điểm nay chỉ có 1 viên | Thấp | Còn chỗ nói cách cũ | Điểm Triều Tinh (P7-38 gốc) | side-stories/world-events/WE-02-than-binh-co-binh-phat-hien.md:17 | :17 «một mỏ Triều Tinh được phát hiện» ↔ :56 «mỗi điểm 1 viên» | :17 → «một điểm Triều Tinh được phát hiện» |
| P7-15 | Quyền lợi của Trung Tông nay gắn với Thập Nhị Hội, tổ chức chỉ có từ 2001.06, mà không ghi mốc như dòng Thượng Tông. "Đại hội thường niên" của Hội cũng không có ở file nào khác: CHR-304 gọi là «họp thường kỳ», còn sự kiện hằng năm ở Thiên Công Thành là Thiên Công Đại Hội của Lô Phủ | Thấp | Câu mới thiếu mốc, dùng tên chưa có | Đấu giá Triều Tinh (P7-21 gốc) | player-progression/sect-development.md:33 | :33 «Được mời dự đại hội thường niên của Thập Nhị Hội với tư cách khách» ↔ :35 «Ghế **quan sát** ở Thập Nhị Hội (sau Tân Ước)» ↔ CHR-304:133 «nơi họp thường kỳ của Thập Nhị Hội» ↔ SEC-04:93 «**Thiên Công Đại Hội**: đấu giá binh khí hằng năm» | :33 → «Được mời dự Thiên Công Đại Hội; sau Tân Ước, dự các kỳ họp thường kỳ của Thập Nhị Hội với tư cách khách (đấu giá Triều Tinh mở cho mọi tông ghi danh, …)» |

## 3. Kết quả theo từng thay đổi

Cột "Căn cứ" ghi file:dòng hiện tại đã đối chiếu.

| ID gốc | Cụm | Số chỗ sửa | Kết quả | Căn cứ |
|---|---|---|---|---|
| P7-01 | Danh vọng lập tông và cơ quan ghi danh | 5 | Có vấn đề (P7-06) | Ngưỡng 20 khớp ở sect-founding:12, :65; :70 khớp faction-relationships:76 |
| P7-02 | Chuyển Hóa Ấn | 3 | Ổn | sect-switching:89, sect-switching:174 và divine-weapons:175 cùng một luật; world-events/README cũng ghi phần thưởng tối đa Thánh-3 |
| P7-03 | Cấp đệ tử SEC-05 | 1 | Ổn | SEC-05:156 khớp disciple-management:125 (R3 + 500) và mốc Thân ≥ 45 ở soul-rings §6.2 |
| P7-04 | Chuyển Hóa Ấn | 2 | Ổn | sect-switching:93 khớp câu «dùng một lần, đổi ở SEC-04» ở sect-switching:89; sect-switching:97 nêu rõ ngoại lệ so với sect-development:31, 53 |
| P7-05 | Ngưỡng Xuất Sư | 2 | Ổn | sect-switching:83–84 khớp cách tách chức và bậc ở disciple-management:127, 132; không còn chỗ nào gán 12 000 cho chấp sự |
| P7-06 | Ngưỡng Xuất Sư | 1 | Ổn | sect-switching:76 khớp SEC-03:179 (ký danh không có quân tịch) và SEC-04:174, SEC-05:175 (không ghi cống hiến) |
| P7-07 | Quay lại tông cũ | 1 | Ổn | sect-switching:182 tách đúng hai con số ở sect-switching:50–51; world-time:99 không mâu thuẫn |
| P7-08 | Ký danh SEC-03 | 1 | Ổn | SEC-03:149 khớp SEC-03:158, CHR-001:123 và :136 |
| P7-09 | Phục vụ Đại Chiêu | 1 | Ổn | FAC-01:170 khớp FAC-01:89 và sect-switching:109 |
| P7-10 | Phục vụ Đại Chiêu | 2 | Ổn | sect-switching:70 và sect-switching:109 khớp FAC-01:169–171 và bảng bậc FAC-01:180–185 |
| P7-11 | Phục vụ Đại Chiêu | 1 | Ổn | FAC-01:186; `major` được định nghĩa ở world-events/README:86; mốc 2001.07 khớp world-time |
| P7-12 | Phục vụ Đại Chiêu | 1 | Có vấn đề (P7-08) | Bậc, số chiêu và lý do không có Tông Ý đúng khuôn cultivation-techniques §3 |
| P7-13 | Thang chức vụ | 2 | Ổn | disciple-management:124–125 khớp cultivation-techniques §2 (Huyền R2, Địa R4) và cultivation-realms:44 (Linh từ R2) |
| P7-14 | Thang chức vụ | 1 | Có vấn đề (P7-07) | Bốn trường hợp canon đều thỏa ngoại lệ; khớp sect-founding §7 |
| P7-15 | Chức trưởng lão | 1 | Ổn | disciple-management:173 trỏ đúng ngưỡng R5+/R6+ ở disciple-management:132 |
| P7-16 | Hiến Hoàn qua Linh Thú Viên | 2 | Ổn | disciple-management:79 và sect-development:57 khớp world-rules:57 |
| P7-17 | Số ô trưởng lão | 1 | Ổn | sect-development:48 khớp disciple-management:132, 172 |
| P7-18 | Quy mô tông NPC | 1 | Ổn | sect-development:38 giữ quy mô NPC theo file tông; vẫn khớp sect-development:3 và sect-development:40 |
| P7-19 | Thành tựu tông | 1 | Ổn | 12×3 + 4 + 3 + 4 + 6 = 53. Mọi mốc có thật: 12 mẫu WE, bí truyền sect-development:70–72, binh khí sect-development:53, Lâu Bảng SEC-08:194 |
| P7-20 | Ghi danh muộn | 1 | Ổn | sect-founding:72 khớp sect-development:154 và sect-founding:70; không trái thời gian đình chỉ ở sect-founding:131 |
| P7-21 | Đấu giá Triều Tinh | 1 | Có vấn đề (P7-15) | Quyền dự đấu giá khớp sect-founding:68 và divine-weapons:177 |
| P7-22 | Nghĩa vụ Tân Ước về Nguyên Cốt | 1 | Ổn | sect-founding:68 khớp divine-weapons:162 |
| P7-23 | Điều kiện nhận chư hầu | 4 | Ổn | WE-06:37, :57, WE-07:23, sect-development:143 đều khớp sect-development:34 (Đại Tông «có thể nhận chư hầu») |
| P7-24 | Cớ chiến | 1 | Ổn | sect-development:140 đủ các nguồn: WE-03:25, WE-07:43 (đúng §4), WE-08:35, WE-09:25, WE-10:37, WE-12:24 |
| P7-25 | Ghế người dẫn và D11, D12 giữa hai kỳ | 2 | Ổn | divine-weapons:166, 168 khớp CH-10:94–96, WE-05:30–32, WPN-D11:28, 55, weapon-holders-canon:19–20, world-history:133 |
| P7-26 | Chế độ Chiến Đấu của D12 | 2 | Ổn | WPN-D12:89 và divine-weapons:167 khớp divine-weapons:8; không còn «Hội sụp đổ» ở đâu |
| P7-27 | Cô Vương của D10 trước R8 | 2 | Ổn | WE-12:52 và WE-09:33 khớp chapter-10:125 («ngủ» tới R8) và WPN-D10:16, :76 (40% khi một mình) |
| P7-28 | Truy hồi Nguyên Cốt | 1 | Ổn | WE-09:29 khớp world-rules:75; nghĩa vụ truy hồi chỉ có sau Tân Ước (sect-switching:178) |
| P7-29 | Truy hồi Nguyên Cốt | 1 | Ổn | WE-09:30 khớp world-rules §1.4 (:46) và world-time:88; không còn hệ số ×1,25 ở đâu |
| P7-30 | Vật liệu Ngụy Thần | 3 | Ổn | WE-02:22, :57 và WE-03:45 khớp divine-weapons:175 và weapons:280–284 |
| P7-31 | Mục tiêu AI thế lực | 2 | Có vấn đề (P7-02, P7-11) | Đủ 11 thế lực, tổng trọng số đúng 100; mục tiêu chung làm hỏng điều kiện ở WE-04, WE-07 |
| P7-32 | Mục tiêu AI thế lực | 4 | Ổn | world-events/README:52, :54, :56, :57 khớp chapter-10:126, FAC-01:89 («chỉ còn một ghế trong 12») và hậu truyện SEC-06 |
| P7-33 | Ngưỡng tranh đoạt tài nguyên | 4 | Ổn | SEC-02:184, SEC-04:138, SEC-05:182, SEC-07:193 đều khớp WE-03:6 (≤ 19) |
| P7-34 | Kích hoạt thú triều | 1 | Có vấn đề (P7-03) | WE-11:6 đúng ý; FAC-03:164, SEC-06:198 còn điều kiện cũ |
| P7-35 | Quan ải Hồn Danh | 1 | Ổn | WE-11:48 khớp cultivation-realms:81, CHR-301:83, CHR-302:81 |
| P7-36 | Danh vọng chung với Thú Đình | 1 | Ổn | world-events/README:124 khớp faction-relationships:16; trung bình gốc là +2 (1998) và +11 (sau Tân Ước), nên một lần −10 không tạo vòng lặp |
| P7-37 | Trần theo năm trên máy chủ chung | 1 | Ổn | world-events/README:123 khớp world-time:82–83; trần 2 viên mỗi tông mỗi năm Niên Lịch, dưới sản lượng 24 |
| P7-38 | Điểm Triều Tinh | 1 | Có vấn đề (P7-14) | Trần WE-02:63 và phép trừ đấu giá WE-11:35 khớp |
| P7-39 | Thứ tự khai tông | 3 | Có vấn đề (P7-12) | Thứ tự đúng sect-founding §8 |
| P7-40 | Bảo lãnh ghi danh | 1 | Ổn | WE-06:38 khớp sect-founding:68 |
| P7-41 | Liên minh sớm với tông mới | 1 | Ổn | WE-06:36 khớp sect-development:132 (≥ 60) và :32 (Tiểu Tông có 1 liên minh) |
| P7-42 | Thế lực sụp đổ | 2 | Ổn | WE-05:6 khớp :23, :24; 6 tick khớp sect-development:24 |
| P7-43 | Ngưỡng thiên tài | 1 | Ổn | WE-04:6 khớp :54 và cultivation-realms:27, :142 |
| P7-44 | Quyền giao lưu của hôn ước | 1 | Ổn | WE-12:37 khớp :25 |
| P7-45 | Hiệu ứng từng bậc bí truyền | 1 | Ổn | SEC-02:165 khớp cultivation-techniques:35 và sect-switching:120 (nửa đầu bị động) |
| P7-46 | Hiệu ứng từng bậc bí truyền | 1 | Ổn | SEC-03:166 khớp cultivation-techniques:36, sect-switching:120, sect-development:76 (trần cuối +15%) |
| P7-47 | Đại tượng sư SEC-04 | 2 | Ổn | SEC-04:156–157 khớp disciple-management:128 và :132, SEC-04:67 và :181, CHR-403:96 |
| P7-48 | Cấp đệ tử SEC-05 | 2 | Ổn | SEC-05:155–156 khớp luật cấm Săn Hoàn (:97, :148); không chỗ nào còn ghi quyền này từ nội môn |
| P7-49 | Nhập môn SEC-01 | 1 | Ổn | SEC-01:150 khớp SEC-01:141 và CH-10 (Tân Ước ký tháng 6/2001) |
| P7-50 | Gốc quan hệ sau Tân Ước | 1 | Có vấn đề (P7-01, P7-05) | Các cặp có dòng riêng khớp CH-10, ma trận §2 và frontmatter; dòng gộp SEC-04 và các nhánh thì không |
| P7-51 | Ghế Thất Huyền | 5 | Ổn | SEC-09:58, :65, :71; CHR-309:139; CHR-505:116 nói cùng một sự thật; không trái disciple-management:132 |
| P7-52 | sect_history đầu Tân Ước Kỷ | 11 | Có vấn đề (P7-10) | 11 frontmatter đúng, không sót người còn sống |
| P7-53 | Bảo khí của người giữ cốt | 11 | Ổn | Mười người trẻ đều có Bảo khí `to: null`, không chồng với dòng Nguyên Cốt; weapon-holders-canon:5 khớp |
| P7-54 | Chức của Mạnh Kình | 2 | Ổn | CHR-107:49 và :121 khớp SEC-03:142 và :159–160, CHR-303:142, WE-08:46 |
| P7-55 | Chức của Tiểu Hồ | 2 | Ổn | CHR-506:112 và :134 khớp SEC-08:161–162 và realm_end R2-T9 |
| P7-56 | Nhánh phản bội của đệ tử | 3 | Ổn | CHR-503:138, CHR-505:141, CHR-506:137 đều trỏ về disciple-management:106 |
| P7-57 | Trùng bộ hồn kỹ | 5 | Ổn | CHR-406:106, CHR-401:89, CHR-506:85, CHR-602:77, CHR-603:83; thuộc tính Ám–Ám, Thủy–Thủy; không nơi nào nhắc tên cũ |
| P7-58 | Trùng bộ hồn kỹ | 5 | Ổn | CHR-406:107, CHR-504:93, CHR-004:123, CHR-102:88, CHR-105:89; tương thích đều ≥ 60 |
| P7-59 | Người kế vị dự bị | 1 | Ổn | Sa Lâm là nữ đao R4-T8 của SEC-02 và đã nhận D02 ở nhánh CH-10:120; Vân Hạc R8-T7, còn sống; Tiêu Diễn 7 tuổi cuối 1998, chưa đủ R4. Khớp WE-09 §3 |
| P7-60 | Hằng Hồn ở thế giới mở | 2 | Có vấn đề (P7-04) | CHR-001:106 và :210 nhất quán; bảng khóa chưa theo |
| P7-61 | Thái Hằng Cộng Minh Kinh | 1 | Có vấn đề (P7-09) | Mốc R6 khớp cultivation-techniques §2 |
| P7-62 | Thiên Cơ Lâu sau Tân Ước | 1 | Ổn | CHR-101:133 khớp SEC-08:143 và CHR-308:119 |
| P7-63 | Hồn Khô và Ước Mãng Hoang | 1 | Ổn | CHR-307:136 khớp ba ngoại lệ ở world-rules §4.2 |
| P7-64 | Tô Vấn và ghế người dẫn | 1 | Ổn | side-stories/README:51 khớp divine-weapons:166; không còn chỗ nào gán ghế người dẫn cho Tô Vấn |
| P7-65 | Bản thiết kế Ngụy Thần | 1 | Ổn | divine-weapons:179 khớp CHR-304 (đã đốt bản 1980), CHR-403:117 và quyết định D26 |
| P7-66 | Vân Hạc sau đăng cơ | 2 | Ổn | CHR-404:20–21 khớp CHR-404:128 (2001.05) |
| P7-67 | Lệ Thừa Chu sau 2000 | 1 | Ổn | CHR-202:20 khớp CHR-202:148 và CH-10 (2000.03 bị bắt, 2001.04 lưu đày) |
| P7-68 | Bảng danh mục WE | 10 | Ổn | Script: 12/12 dòng §7 khớp `related_events`, tên và nhóm; mọi EVT đều có trong timeline |
| P7-69 | Khai thác ở Cốt Sơn | 1 | Ổn | WE-02:6 khớp SEC-06:93, weapons:282–283, world-map:124 |
| P7-70 | Kích hoạt WE-09 | 2 | Ổn | WE-09:6, :24 khớp bảng §2; phe phái có ở disciple-management §7.3 |
| P7-71 | Thế lực của WE-09 | 1 | Ổn | WE-09:8 có SEC-08, khớp WE-09:51 và SEC-08:196 |
| P7-72 | Tử vong NPC có tên | 1 | Ổn | WE-07:48 trỏ đúng world-events/README:62 |
| P7-73 | AI chọn mục tiêu chiến tranh | 1 | Ổn | WE-07:31 kín ba khoảng, dùng mục tiêu có ở sect-development:143 |
| P7-74 | Hồn Ngữ của đầu đàn | 1 | Ổn | WE-11:69 khớp world-rules:56 và bảng cấp WE-11:22–24 |
| P7-75 | Miễn thuế Sắc Phong | 1 | Ổn | WE-11:55 khớp FAC-01:89 |
| P7-76 | Miễn trừ thú triều | 2 | Ổn | WE-11:61 và FAC-03:155 cùng nội dung, khớp WE-11:17 |
| P7-77 | Vùng thú triều Cốt Sơn | 3 | Có vấn đề (P7-03, P7-13) | Frontmatter đúng (LOC-19, SEC-06 có thật); SEC-06:198 và mức phạt của Thú Đình chưa theo |
| P7-78 | Mốc R5-T3 của Mạnh Kình | 1 | Ổn | WE-08:46 khớp CHR-107:79; tính ra tích đủ R5-T9 khoảng giữa 2006 |
| P7-79 | ID Biên Niên | 2 | Ổn | world-events/README:85 và sect-development:168 cùng mẫu, khớp ví dụ `EVT-P2003-017` |
| P7-80 | Sắc Phong của SEC-05 | 1 | Ổn | SEC-05:25 khớp FAC-01:86 |
| P7-81 | Ghế Thất Huyền | 1 | Ổn | SEC-09:130: 2001 − 520 = 1 481; WPN-D09:58 dùng mốc 1998 nên giữ 1 478 |
| P7-82 | Quan hệ SEC-08 – SEC-06 | 1 | Ổn | SEC-06:146 khớp chapter-07:81 |
| P7-83 | Phá Áp từng phần | 1 | Ổn | SEC-03:175 khớp cultivation-realms:120 |
| P7-84 | Số ghế Hội đồng Cổ Mộc | 1 | Ổn | FAC-03:140: 6 − Xích Vẫn − Kim Vũ = 4, khớp bảng ghế :62–69 |
| P7-85 | Đại tượng sư SEC-04 | 1 | Ổn | SEC-04:67: 1 + 5 + 3 = 9; tám phiếu chia 4–4 khớp phiếu quyết định khi hòa |
| P7-86 | Chức trưởng lão | 1 | Ổn | SEC-08:66: 3 ghế có tên + 6 vùng = 9; R6+ khớp disciple-management:132 |
| P7-87 | Thoát Ly khỏi SEC-09 | 2 | Ổn | sect-switching:37 và faction-relationships:74 khớp SEC-09:176 |
| P7-88 | Chiến pháp thứ hai của SEC-03 | 1 | Ổn | sect-switching:66 khớp SEC-03:159 và CHR-107:82 |
| P7-89 | Công Dã Phồn giữ D04 | 1 | Ổn | 2001 − 1935 = 66; khớp CHR-304:33 |
| P7-90 | D11, D12 trong registry | 2 | Ổn | registry:40–41 khớp trường `owners` của D11, D12 |
| P7-91 | Sản lượng Triều Tinh | 1 | Ổn | 24 − 11 = 13; 11 bên ký là 9 tông, FAC-01, FAC-03. Không còn «12 viên» |
| P7-92 | Tóm tắt D11 | 1 | Ổn | WPN-D11:31 khớp WPN-D11:28 |
| P7-93 | Bảng quy đổi cống hiến | 2 | Ổn | Câu đã tách ra sect-switching:72; bảng còn đủ 5 cột |
| P7-94 | Điều kiện NPC sáng lập | 1 | Ổn | sect-founding:58 khớp disciple-management:19 và disciple-management:108 (Gắn bó giữa hai người) |
| P7-95 | Mốc Đại Tông | 1 | Ổn | world-time:113 khớp sect-development:11 và sect-development:21 |
| P7-96 | Kết cục Nhạc Linh | 1 | Ổn | CHR-505:116 khớp CHR-505:139 |
| P7-97 | Kết cục Nhạc Linh | 1 | Ổn | CHR-505:140 khớp CHR-405:124 |
| 1.26 – CHR-309 | Tịch Dao: bậc chân truyền và Thất Huyền | 1 | Ổn | CHR-309:18 khớp :77 (1915, vào hàng Thất Huyền, Vọng Nguyệt Cầm cần R6) và :78 (1940) |
| 1.26 – FAC-03 | Săn hồn thú băng ở Bắc Cương | 1 | Ổn | FAC-03:19 khớp SEC-03:27 "phản đối săn quá mức" |

### Thay đổi ngoài CHANGELOG

| Thay đổi | Kết quả |
|---|---|
| `canon-decisions.md` §1: C231 → C265 | Nội dung khớp bản sửa. 25 dòng có regex: mỗi regex bắt được câu cũ ở bản trước và không khớp dòng nào hiện nay. C256 cần cập nhật theo P7-01, C262 dẫn soul-rings §4 nhưng bảng ấy chưa có luật này (P7-04), regex của C263 không bắt được CHR-703:77 (P7-09) |
| `canon-decisions.md` §2: D23 → D26, §3: các dòng P7 | Ổn |
| `STATUS.md` | Ổn |

### Kiểm riêng các chỗ có giá trị mới (ID gốc)

- **P7-02, P7-04:** trần Thánh của Ấn giống nhau ở sect-switching §4, §8 và divine-weapons §6. Cách xử lý khi hết Tông khí không mở đường nhân bản.
- **P7-14:** cả bốn trường hợp canon đều có người R7+ cầm quyền (Thạch Bàn R8-T2, Ninh Thu Thủy R7-T7).
- **P7-19:** 12 × 3 + 4 + 3 + 4 + 6 = 53. Ngoài WE có tối đa 17 mốc, nên ngưỡng 40 cần 23 trong 36 mốc WE; đạt được.
- **P7-20, P7-25:** không mâu thuẫn với FAC-01, CH-10 §5, WE-05 §3, WPN-D11, WPN-D12. Ghế trống ngoài kỳ triều đã được chấp nhận ở D23.
- **P7-36:** trung bình gốc của FAC-03 với 10 thế lực là +2 (1998) và +11 (sau Tân Ước), nên một lần −10 không đẩy xuống dưới −30.
- **P7-37, P7-38, P7-91:** 24 − 11 = 13; trần 2 viên mỗi tông mỗi năm Niên Lịch nằm dưới sản lượng.
- **P7-46, P7-47, P7-85:** trần cuối +15% khớp luật khóa; 1 + 5 + 3 = 9 ghế.
- **P7-57, P7-58:** chín cặp trùng đã hết và không có cặp mới. Mọi vòng đổi đạt tương thích ≥ 60. Không nơi nào còn nhắc tên hồn thú cũ của các vòng này.
- **P7-59:** Sa Lâm R4 trở lên và Vân Hạc còn sống, nên nhận chủ hợp lệ. Tiêu Diễn 7 tuổi năm 1998, chưa đủ R4.

## 4. Độ phủ

| Nhóm | Đã kiểm / tổng | Chưa kiểm |
|---|---|---|
| Mục CHANGELOG 1.25 | 97 / 97 | 0 |
| Mục CHANGELOG 1.26 | 2 / 2 | 0 |
| Chỗ sửa trong file (183 + 2) | 185 / 185 | 0 |
| Quyết định mới (C231 → C265, D23 → D26) | 39 / 39 | 0 |

## 5. Ngoài phạm vi

- **CHR-504:92 và CHR-103:90 (P0, hồn kỹ):** vòng 1 cùng cơ chế C07, thú tính «hương thơm» và «hương an thần» rất gần nhau. Chưa trái chữ của soul-skills §5, chỉ nên cân nhắc.
- **WE-06:23 và :36:** lễ vật cho +5 khi thế lực NPC gửi, +10 khi người chơi gửi, không ghi lý do. Có từ trước, có thể là chủ ý.
- **CHANGELOG 1.25:** cột file ở cuối dòng chỉ kể 25 trong 60 file; danh sách đủ nằm trong từng mục của cùng dòng.
