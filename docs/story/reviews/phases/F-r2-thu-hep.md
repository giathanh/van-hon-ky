# F vòng 2 – Review thu hẹp các chỗ sửa ở CHANGELOG 1.32

> Reviewer độc lập, không tham gia viết hay sửa. Ngày 2026-12-24. Đường dẫn tính từ `story/`.

## 1. Tóm tắt

- **Đã kiểm 58/58 thay đổi:** 42 dòng mới hoặc sửa trong diff (34 dòng ở 27 file truyện và hệ thống, 8 dòng mã ở template), 15 dòng canon C274–C288, 1 dòng CHANGELOG 1.32. Hai file sinh lại (`graph.json`, `story-map.html`) khớp nguồn.
- **Kết quả: 7 vấn đề.** Nghiêm trọng 0 · Cao 0 · Trung bình 1 · Thấp 6.
- Hai nhánh mới đều đi được tới hết CH-10, không trái điều kiện cứng của nghi thức. Điểm yếu là lý do Cơ Huyền phải chết ở nhánh "không tin Tô Vấn" (F-01) và vài cảnh sau chỗ rẽ chưa được nhắc (F-02, F-03).
- `verify.sh --no-build`: ĐẠT (build-map 0 lỗi, 0 cảnh báo; canon-lint 270 quyết định, 0 chỗ sót).
- Cả 15 regex mới bắt được câu cũ trên bản `git archive HEAD` và không khớp dòng nào ở bản hiện tại.
- Sơ đồ: 16 lần chụp bản mới (năm bề rộng, ba trọng tâm, cùng góc mặc định), không có lỗi JS; chạy thêm script đo vị trí nhãn cho cả 190 trọng tâm ở bốn bề rộng.

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| F-01 | Nhánh "không tin Tô Vấn": lý do vừa thêm chỉ loại Tô Vấn, không giải thích vì sao Cơ Huyền phải tự cầm D08 và chết, trong khi có thể trao cho người khác | Trung bình | Mâu thuẫn mới, logic nhánh (8) | Nhánh lựa chọn §8.3 | main-story/chapter-07.md:58; main-story/chapter-10.md:119; main-story/story-overview.md:116; characters/leaders/CHR-308-co-huyen.md:116; factions/SEC-08-thien-co-lau.md:145 ↔ main-story/chapter-10.md:34; main-story/story-overview.md:115; factions/SEC-08-thien-co-lau.md:63–66, :74 | CHR-308:116 «liên minh không chấp nhận anh đứng vào vòng cộng minh, nên bà tự cầm D08 trong nghi thức và chết ở vị trí ấy» ↔ CH-10:34, lời chính bà: «Trao cốt mà thua trận thì vẫn còn đường. Chỉ có một lựa chọn.» ↔ overview:115, nhánh kia có người thay: «trao cho Sa Lâm (R4), người cầm D02 trong nghi thức» ↔ SEC-08:74 «"Sáu Mắt" Lục Cửu (R4…)», :63–66 Cửu Tọa R6–R7. Trao tay là tức thì, chỉ cần R4 và chưa mở chế độ Chiến Đấu | Giữ kết quả (C286), thêm lý do. CH-07:58, thay từ «Nhưng liên minh» tới «chế độ Chiến Đấu» → «Nhưng liên minh không chấp nhận anh, người sáu năm làm mật báo trong Giáo, đứng vào vòng cộng minh, và cũng không nhận người nào khác của Lâu. Ở CH-10 Cơ Huyền tự cầm D08 để trả món nợ Trấn Nhạc Sơn, biết rằng sẽ chết ở vị trí đó vì đã từng mở chế độ Chiến Đấu». Bốn chỗ còn lại (CH-10:119, overview:116, CHR-308:116, SEC-08:145): sau ý "không được đứng vào vòng cộng minh" thêm «, liên minh cũng không nhận người nào khác của Lâu; Cơ Huyền tự cầm D08 để trả món nợ Trấn Nhạc Sơn». Đủ 5 chỗ. Bổ sung cùng ý vào C286 |
| F-02 | Cùng nhánh: không nói ai giữ D08 sau khi Cơ Huyền chết; CH-08 còn cảnh Tô Vấn đi cùng nhóm | Thấp | Sửa thiếu (8) | Nhánh lựa chọn §8.3 | main-story/story-overview.md:116; main-story/chapter-07.md:58 ↔ main-story/chapter-10.md:95, :125; main-story/chapter-08.md:30 | CH-10:95 «người giữ D08 (Mặc Vấn) không được kiêm. Cơ Huyền và Mặc Vấn trao bản truyền khẩu»; :125 «10 người cầm D01–D10 trở thành người giữ cốt» ↔ nhánh: Cơ Huyền «chết ở vị trí đó». CH-07:58 «không còn là đồng hành» ↔ CH-08:30 «Tần Mặc, Tô Vấn và Thạch Kiên mang ba thứ đi khắp các tông» | overview:116, cuối ô thêm: «Trước khi vào vòng, bà truyền di mệnh D08 cho Tô Vấn; anh nhận chủ sau nghi thức và kế vị Lâu chủ». CH-07:58, sau «không còn là đồng hành» thêm: «(chuyến vận động các tông đầu CH-08 chỉ còn Tần Mặc và Thạch Kiên)». Đủ 2 chỗ |
| F-03 | Nhánh "giấu bức thư": CH-09 vẫn dùng việc Hạ Hầu Trấn đọc thư; cuộc hẹn hủy hôn vốn nằm trong lễ đình chiến không còn chỗ diễn ra | Thấp | Sửa thiếu (8) | Nhánh lựa chọn §8.3 | main-story/chapter-06.md:44 ↔ main-story/chapter-09.md:52; main-story/chapter-06.md:61 | CH-06:44 «không có lễ công bố hay đình chiến» ↔ CH-09:52 «việc cha khóc khi đọc bức thư (lựa chọn hội thoại)»; CH-06:61 «Thạch Kiên đến dự lễ thay Huyền Thuẫn… Hai người hẹn sẽ hủy hôn công khai khi có dịp». Chiếu minh oan ở CH-08 vẫn đứng được nhờ «hồ sơ năm 1450» (FAC-01:158) | CH-06:44, trước «SEC-02 rút khỏi» thêm: «Thạch Kiên vẫn có mặt trong ngày quyết đấu và cuộc hẹn hủy hôn vẫn diễn ra.» CH-09:52, sau «đọc bức thư» thêm: «(nhánh giấu thư: bỏ chi tiết này, thay bằng bài ca truyền khẩu của Cốt Đà)». Đủ 2 chỗ |
| F-04 | Câu "Chỉ tông chủ biết" làm lộ hai dòng trưởng lão cùng file: người giữ thạch bản ghi nơi cốt kẹt, và người "ủng hộ công khai sự thật" | Thấp | Mâu thuẫn lộ ra do sửa (1) | Bí mật S6 | factions/SEC-06-huyen-thuan-tong.md:41 ↔ :66, :68, :127 | :41 «Chỉ tông chủ biết ô trống tượng trưng cho chỗ của Vô Danh Cốt, vật họ được giao giữ rồi đánh mất» ↔ :68 «Thạch Uyển… Giữ thạch bản (tài liệu khắc đá) trong Thủ Cốt Điện»; :127 «Thạch bản Thủ Cốt Điện ghi vị trí chính xác nơi Vô Danh Cốt kẹt trong Vực»; :66 «Ngụy Nham… ủng hộ công khai sự thật» | :68 → «Giữ thạch bản (tài liệu khắc đá) trong Thủ Cốt Điện; phiến ghi nơi cốt kẹt được niêm phong, chỉ tông chủ được mở». :66 → «Không mang họ Thạch; ủng hộ công khai sự thật sau khi Thạch Kiên nói ra (1999.09)». Đủ 2 chỗ |
| F-05 | Sửa 10.1 chưa phủ trọng tâm có hai cột trái: cột phải vẫn bị cắt không có "…", hoặc nằm hẳn ngoài khung | Thấp | Sơ đồ HTML (10) | Góc nhìn Trọng tâm | tools/story-map.template.html:542 (điều kiện `x<W-60`), :615–618 | Mã: «if(lab.align==='left'&&x<W-60&&…)». Đo ở 1400×900: 8 trọng tâm bị cắt không rút gọn (CH-01, 04, 05, 08, 09, EVT-122, 128, 129), CH-10 mất hẳn cột phải. Ở 1280×800: 9 trọng tâm mất hẳn cột phải, thêm CHR-002, CHR-003, FAC-02 bị cắt. Từ 1920×1080 thì đủ. Vẫn kéo nền để xem được | Trong `fit()`, khi cột phải còn vượt `W-120` sau bước nhường lề trái thì ưu tiên cột phải: `target.x=Math.max(target.x,(xr*target.k+120-W/2)/target.k)`, đồng thời chặn trên để đối tượng trọng tâm còn trong khung (`target.x<=(W/2-60)/target.k`). Cột trái thứ hai sẽ lùi ra ngoài, kéo để xem. Bản cũ cũng có lỗi này, không phải lỗi mới. Sinh lại sơ đồ |
| F-06 | Cột file của dòng CHANGELOG 1.32 thiếu ba file đã sửa | Thấp | Sổ sách | CHANGELOG | CHANGELOG.md:73 | Phần mô tả có «main-story/chapter-09.md», «tools/story-map.template.html», «player-progression/world-time.md»; cột file kết thúc ở «main-story/chapter-06.md, main-story/chapter-01.md» | Thêm ba đường dẫn ấy vào cuối cột file. Chỉ 1 chỗ |
| F-07 | C275 không dẫn nguồn cho vế Thạch Bàn | Thấp | Canon thiếu nguồn | Bí mật S6 | reviews/canon-decisions.md:289 | Chuẩn «Thạch Bàn biết sau đó qua Thạch Kiên»; nguồn «CH-07 phân cảnh 3; CHR-306 §17». Hai mục này không nhắc Thạch Bàn; vế ấy chỉ có ở SEC-06 §6 | Cột Nguồn → «CH-07 phân cảnh 3; CHR-306 §17; SEC-06 §6 (Thạch Bàn)». Chỉ 1 chỗ |

## 3. Kết quả theo từng thay đổi

### 3.1. File truyện, hệ thống, công cụ

| ID gốc | File (số chỗ) | Kết quả |
|---|---|---|
| 1.1 | WPN-D04 (1), CHR-702 (1) | Ổn, khớp SEC-04:121, CHR-403, C204. Các câu trích từ Đỉnh Văn Lục (D04:100, D12:47, CHR-702:100) nói về cân cốt, vẫn đúng |
| 1.2 | SEC-06 (2) | Đúng ý; làm lộ F-04 |
| 1.3 | CHR-704 (1), FAC-01 (1) | Ổn, khớp world-history:85, C125, C126; `graph.json` đã cập nhật |
| 2.1 | CHR-102 (1) | Ổn, khớp CH-07:35 và MS-06 |
| 2.2, 2.3 | martial-souls (2) | Ổn, khớp CHR-002:113, CHR-202:110 |
| 3.1 | FAC-02 (1) | Ổn, bốn mốc năm khớp CHR-201, CHR-203, CHR-504 và timeline |
| 4.1 | weapons (1) | Ổn. Đấu đơn 6, 8, 7; truy/thoát 8, 8, 8 |
| 5.1 | sect-switching (1) | Ổn, khớp FAC-03:155, :157 |
| 6.1 | WE-05 (1) | Ổn. 40 + 30 + 20 + 10 = 100; trần 20% đúng §8 |
| 7.1 | CHR-201 (1) | Ổn. Hồn Phệ là nhược điểm của chính Diệt Hồn Liêm (WPN-D11 §2, §6) |
| 7.2 | CHR-404 (1) | Ổn, khớp WPN-D10:57, CHR-704:71 |
| 7.3–7.6 | CHR-401 (4) | Ổn, khớp CHR-203:90, :114, CHR-501:71, CH-01:52, :55 |
| 7.7 | CHR-306 (1) | Ổn. 11 người nhận chủ năm 1998; ông sinh 1767, người kế tiếp sinh 1784 |
| 7.8 | CHR-001 (1) | Ổn, khớp CHR-108:19 |
| 7.9 | CHR-301 (1) | Ổn, khớp CH-10:52 và CHR-203:85 |
| 7.10 | CHR-202 (1) | Ổn. Không nơi nào khác nhắc Ôn Dư nhận ra vòng 6 |
| 8.1 | SEC-06 (1) | Ổn, khớp CH-08:38; WE-10 không còn chỗ nào dựa vào nhánh cũ |
| 8.2 | CH-07 (1), CH-10 (1), overview (1), SEC-08 (1), CHR-308 (1) | Có vấn đề: F-01, F-02 |
| 8.3 | CH-06 (1), overview (1) | Có vấn đề: F-03 |
| 8.4 | overview (cùng dòng với 8.3) | Ổn, khớp CHR-301 §20 |
| 9.1 | CH-01 (1) | Ổn, khớp SEC-01:133 |
| 9.2 | CH-09 (1) | Ổn, khớp frontmatter và phân cảnh 1 |
| 10.1 | template, `drawFocusLabels` và phần ngang của `fit()` | Ổn với trọng tâm có một cột trái (SEC-01, WPN-D10); còn sót ở trọng tâm hai cột trái: F-05 |
| 10.2 | template, phần dọc của `fit()` | Ổn. Từ 1280×800 trở lên không trọng tâm nào còn hàng trên cùng dưới thanh lọc (bản cũ: 5 ở 1280×800, 3 ở 1600×900). Ở 1024×700 thanh lọc cao 261 px nên vẫn che nhãn trên cùng, đúng thứ tự ưu tiên ghi trong mã |
| 11.1 | world-time (1) | Ổn. 9 × (6 + 6 + 8 + 13 + 22) = 495 tháng; chỉ R1–R4 được ×2 thì còn 346,5 (nhanh 30%); từ Rmax R7 thì cả R1–R5 được ×2, còn một nửa |
| – | CHANGELOG 1.32 | Có vấn đề: F-06 |
| – | `graph.json`, `story-map.html` | Ổn. HTML trùng từng ký tự với template ghép dữ liệu hiện tại |

### 3.2. Đi từng bước hai nhánh mới

**Không tin Tô Vấn**

| Bước | Kết quả |
|---|---|
| CH-08: trình tàn quyển, vận động các tông | Đi được; cảnh vận động chưa nhắc (F-02) |
| CH-09: huyết mạch mở cửa mộng, trận thoát hiểm | Đi được, đã ghi rõ ở CH-07:58 |
| CH-10: đường hầm, đọc câu cuối của Mặc Vô Cực | Đi được, anh có mặt vì dẫn đường |
| Vị trí D08 | Hợp luật: bà đã nhận chủ từ 1900, còn sống tới lúc vào vòng; đã mở chế độ Chiến Đấu nên trả bằng mạng (world-rules §1.4). Thiếu lý do không trao cho người khác (F-01) |
| Hậu truyện | Chưa nói ai giữ D08 (F-02) |

**Giấu bức thư**

| Bước | Kết quả |
|---|---|
| CH-06: Kinh Hồng ra tay, trao D01 | Hợp luật: trao tay khi chủ còn sống là tức thì (divine-weapons §1.1). Thanh Y ở R4, có hơn 30 ngày đồng nhịp, chưa mở chế độ Chiến Đấu |
| CH-08: bỏ phiếu, chiếu minh oan | Đi được; chiếu dựa vào hồ sơ năm 1450. Cuộc hẹn hủy hôn chưa có chỗ (F-03) |
| CH-09: Liệt nói với Tranh | Một chi tiết thoại không còn đúng (F-03) |
| CH-10: D02 cho Sa Lâm, Kinh Hồng chết | Hợp luật: Sa Lâm R4, nhận từ 10/2, đủ 33 ngày |
| Hậu truyện: chiến tranh | Hợp luật: Tân Ước chỉ cấm tiêu diệt thế lực giữ cốt và cho Hội quyền phủ quyết, không cấm mọi cuộc chiến |

### 3.3. Dòng canon

| Dòng | Sự thật và nguồn | Regex trên bản cũ (số dòng bắt được) |
|---|---|---|
| C274 | Ổn | 2 |
| C275 | Đúng, thiếu nguồn: F-07 | 1 |
| C276 | Ổn | 2 |
| C277 | Ổn | 3 |
| C278 | Ổn | 1 |
| C279 | Ổn | 1 |
| C280 | Ổn | 1 |
| C281 | Ổn | 1 |
| C282 | Ổn | 1 |
| C283 | Ổn | 1 |
| C284 | Ổn | 1 |
| C285 | Ổn | 1 |
| C286 | Ổn; bổ sung khi sửa F-01 | 2 |
| C287 | Ổn | 2 |
| C288 | Ổn | 1 |

## 4. Độ phủ

58/58 thay đổi đã kiểm; chưa kiểm: 0. Trong đó 42/42 dòng của diff (34 dòng truyện và hệ thống, 8 dòng mã template), 15/15 dòng canon, 1/1 dòng CHANGELOG.

## 5. Ngoài phạm vi

- CHR-308 §20 chỉ ghi «Sống.»; CHR-301 §20 và CHR-302 §20 đều có câu «Biến thể» ở mục Kết cục. Biến thể của Cơ Huyền hiện nằm ở §13.
- CH-10:120 (nhánh giấu thư) chưa nhắc cái chết của Lạc Thiên Hành như overview:115. Không sai, chỉ kém đầy đủ.
