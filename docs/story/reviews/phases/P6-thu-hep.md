# Review thu hẹp – P6 (CHANGELOG 1.23 → 1.23.2)

Đường dẫn tính từ `story/`, số dòng theo bản hiện tại. ID ở §2 đánh số mới cho vòng này; ID của bảng review gốc luôn kèm chữ "gốc" hoặc nằm ở cột "Thay đổi" của §3.

## 1. Tóm tắt

- **Đã kiểm:** 83/83 mục của ba dòng CHANGELOG (1.23: 30 · 1.23.1: 47 · 1.23.2: 6), và 159/159 khối của diff thật giữa bản trước và sau khi sửa, gồm cả phần không nêu trong CHANGELOG.
- **Chia việc:** ba agent con chỉ đọc, chia theo nhóm file (hồ sơ nhân vật; tông, thần binh, dữ liệu, canon-decisions; chương truyện chính). Tôi đọc trọn CH-08, CH-09, CH-10 và toàn bộ diff, rồi mở lại dòng gốc cho mọi phát hiện trong bảng.
- **`verify.sh --no-build`:** đạt (build-map 0 lỗi, 0 cảnh báo; balance-sim 12/12; canon-lint 222 quyết định, 0 chỗ cũ).
- **Vấn đề:** 0 Nghiêm trọng · 0 Cao · **2 Trung bình** · **11 Thấp**.
- **Sửa ngược giai đoạn đã khóa:** không có. `systems/`, `world/world-rules.md` và CH-01 → CH-07 không đổi. Hai lỗi sót P3, P5 ở 1.23.2 có nêu lý do và theo đúng hồ sơ đã khóa.
- **Ngoài CHANGELOG:** chỉ có việc xếp lại thứ tự `events` (CHR-305, FAC-01, SEC-02), `canon-decisions.md`, `STATUS.md` và file sinh tự động. File sinh tự động trùng với bản chạy lại từ nguồn.

## 2. Bảng vấn đề

Trong bảng, `\|` là `|` trong file. Mọi trích dẫn và chuỗi cần thay đã được script so với file hiện tại; mỗi chuỗi cần thay khớp đúng một lần ở dòng đã nêu.

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P6-01 | Ghi chú cân bằng của CH-09 vẫn giải thích hệ số 1,5 bằng việc Ách coi Tranh là đồng đội, trong khi cảnh mới (P6-15 gốc) cho Ách vừa kích phát trùng mẹ vừa thấy Tranh chống lệnh trước khi trúng đòn | Trung bình | Sửa thiếu chỗ; 5 Cốt truyện, 7 Cân bằng | Cái chết của Tranh | main-story/chapter-09.md:112 | main-story/chapter-09.md:53 «kích phát trùng mẹ hắn gieo trong hồn hải Tranh để ép Tranh giết em. Tranh chống lại, nên Ách tự ra tay» · characters/antagonists/CHR-204-ha-hau-tranh.md:149 «Ách thấy hắn vẫn chống lại nên tự ra tay với Liệt.» ↔ main-story/chapter-09.md:112 «Ách sơ hở vì không đề phòng đồng đội» | main-story/chapter-09.md:112 «Ách sơ hở vì không đề phòng đồng đội.» → «Ách sơ hở vì đang dồn Phệ Hồn Trùng vào Liệt và không ngờ Tranh còn đủ sức ra đòn khi trùng mẹ đã bị kích phát.» — Hệ số 1,5 và tỉ lệ 0,4 giữ nguyên. |
| P6-02 | C214 viết «không có nhánh bà sống» cho mọi biến thể, nhưng chính nguồn nó dẫn có một nhánh Vô Tướng sống (phương án B). Câu «Không có nhánh để bà sống» ở CH-10 chỉ nói về «Tỉnh ngộ trọn vẹn». §1 là bảng không được viết ngược, nên vòng sau có thể xóa nhầm nhánh đúng | Trung bình | 1 Nhất quán (quyết định chuẩn trái canon) | Biến thể số phận Vô Tướng | reviews/canon-decisions.md:228 | reviews/canon-decisions.md:228 «không có nhánh bà sống (P6-23)» ↔ main-story/story-overview.md:118 «Vô Tướng sống, bị Thập Nhị Hội giam như tội nhân (không giữ ghế nào).» ↔ main-story/chapter-10.md:116 «Vô Tướng sống, bị Thập Nhị Hội giam như tội nhân» | reviews/canon-decisions.md:228 ««Tỉnh ngộ trọn vẹn»; không có nhánh bà sống (P6-23)» → ««Tỉnh ngộ trọn vẹn»: bà vẫn chết ở vị trí D11. Bà chỉ sống ở nhánh «phương án B», bị Thập Nhị Hội giam (P6-23)» — Regex giữ nguyên. FAC-02:176 đã sửa đúng. |
| P6-03 | «Trước khi dời» đặt kết luận của Giáo trước lúc bắt đầu dời (tháng 2), nhưng bản ghi chép dựa cả vào thất bại với D10, thứ Giáo chỉ có từ tháng 2. Dòng này còn sót hai dấu cách liền nhau | Thấp | 1 Nhất quán (dòng thời gian) | Lúc Giáo kết luận | main-story/story-timeline.md:80 | main-story/story-timeline.md:80 «Trước khi dời, Giáo đã kết luận chỉ cần cốt hiện diện» ↔ main-story/chapter-08.md:70 «cưỡng ép nhận chủ D06 (từ HL 1999.09) và D10 (từ tháng 2)» ↔ characters/antagonists/CHR-201-mac-thanh-hang.md:136 «Đầu năm 2000, trước khi rời Vô Tướng Điện» | main-story/story-timeline.md:80 «EVT-127.  Trước khi dời, Giáo đã kết luận» → «EVT-127. Trước khi rời hẳn Vô Tướng Điện, Giáo đã kết luận» |
| P6-04 | Câu mới cho Liệt giữ tốc độ cao tới «hết kỳ triều». Theo luật khóa, kỳ triều kéo tới hết thoái triều (2003), trong khi nguyên nhân mà đoạn văn nêu (hồn lực tích lại, những tháng ở Cốt Sơn) đã hết trước đó | Thấp | 2 Cảnh giới | Tốc độ R5 của Liệt | characters/protagonists/CHR-003-ha-hau-liet.md:102 | characters/protagonists/CHR-003-ha-hau-liet.md:102 «hết kỳ triều, anh trở lại tốc độ thường» ↔ world/world-rules.md:22 «mức này giữ suốt kỳ triều, từ tiền triệu tới hết thoái triều» ↔ player-progression/world-time.md:83 «thoái triều 2001–2003» | characters/protagonists/CHR-003-ha-hau-liet.md:102 «hết kỳ triều, anh trở lại tốc độ thường.» → «từ sau 2001.06, anh trở lại tốc độ thường.» — Phép tính 17 tháng cho bốn tầng (4,25 tháng một tầng) đúng. |
| P6-05 | D22 đếm sai số tháng: từ 2000.10 tới 2001.06 là tám tháng | Thấp | Số học | Tốc độ R5 của Liệt | reviews/canon-decisions.md:271 | reviews/canon-decisions.md:271 «bốn tầng trong khoảng bảy tháng sau EVT-126» ↔ world/timeline.md:62 «year: 2000, month: 10» | reviews/canon-decisions.md:271 «khoảng bảy tháng sau EVT-126» → «khoảng tám tháng sau EVT-126» |
| P6-06 | Còn sót cách viết «các tông +30» mà P6-30 gốc đã bỏ ở CH-10 | Thấp | Sửa thiếu chỗ; 1 Nhất quán | Quan hệ SEC-08 cuối truyện | factions/SEC-08-thien-co-lau.md:145 | factions/SEC-08-thien-co-lau.md:145 «quan hệ với các tông +0 thay vì +30» ↔ main-story/chapter-10.md:127 «SEC-08 ↔ SEC-01, SEC-06 +30; SEC-08 ↔ FAC-01 +40» | factions/SEC-08-thien-co-lau.md:145 «(quan hệ với các tông +0 thay vì +30)» → «(quan hệ với SEC-01, SEC-06 là 0 thay vì +30)» |
| P6-07 | `events` của Cơ Huyền thêm EVT-130, của Tịch Dao thêm EVT-129, nhưng §18 chưa có mốc. Các hồ sơ khác được thêm sự kiện trong cùng đợt (CHR-502, 503, 506, 801) đều đã có | Thấp | 9 Dữ liệu | §18 ↔ `events` (P6-45, P6-47 gốc) | characters/leaders/CHR-308-co-huyen.md:142; characters/leaders/CHR-309-tich-dao.md:133 | characters/leaders/CHR-308-co-huyen.md:35 «EVT-128, EVT-130]» ↔ :142 «2001.03 cầm chân Vô Tướng ([EVT-128](../../world/timeline.md)).» · characters/leaders/CHR-309-tich-dao.md:32 «EVT-128, EVT-129]» ↔ :133 «2001.02 trao D09 (tổng động viên).» | (1) characters/leaders/CHR-308-co-huyen.md:142 «2001.03 cầm chân Vô Tướng ([EVT-128](../../world/timeline.md)).» → «2001.03 cầm chân Vô Tướng ([EVT-128](../../world/timeline.md)) · 2001.06 cùng Mặc Vấn trao bản truyền khẩu Thái Hằng cho Thập Nhị Hội ([EVT-130](../../world/timeline.md)).» · (2) characters/leaders/CHR-309-tich-dao.md:133 «2001.02 trao D09 (tổng động viên).» → «2001.02 trao D09 (tổng động viên) · 2001.03 trận Vực Khởi Nguyên ([EVT-128](../../world/timeline.md)), rồi hộ pháp cho Nhạc Linh trong nghi thức ([EVT-129](../../world/timeline.md)).» |
| P6-08 | Ba chỗ vừa sửa gọi «Hội đồng Đại tượng sư»; một dòng cùng file vẫn gọi hội đồng ấy là «Hội đồng thợ cả» | Thấp | 1 Nhất quán (tên gọi) | Hội đồng của Lô Phủ | characters/leaders/CHR-304-cong-da-phon.md:108 | characters/leaders/CHR-304-cong-da-phon.md:108 «Hội đồng thợ cả chia hai phe» ↔ :127 «dùng phiếu quyết định trong Hội đồng Đại tượng sư» ↔ factions/SEC-04-thien-cong-lo-phu.md:58 «Hội đồng 9 Đại tượng sư» | characters/leaders/CHR-304-cong-da-phon.md:108 «Hội đồng thợ cả chia hai phe» → «Hội đồng Đại tượng sư chia hai phe» |
| P6-09 | Câu hỏng chủ ngữ sau khi thay vế: đọc ra «hồ sơ» bị bắt; «cuộc truy bắt ấy» không có gì để chỉ về | Thấp | Câu chữ | Vì sao tổng đàn lộ | characters/antagonists/CHR-202-le-thua-chu.md:147 | characters/antagonists/CHR-202-le-thua-chu.md:147 «Bị bắt khi Chiêu Kinh thất thủ (HL 2000.03), hồ sơ trong phủ hắn để lộ hướng trốn của Trình Dĩ, và cuộc truy bắt ấy làm lộ» | characters/antagonists/CHR-202-le-thua-chu.md:147 «Bị bắt khi Chiêu Kinh thất thủ (HL 2000.03), hồ sơ trong phủ hắn để lộ hướng trốn của Trình Dĩ, và cuộc truy bắt ấy làm lộ» → «Hắn bị bắt khi Chiêu Kinh thất thủ (HL 2000.03). Hồ sơ trong phủ để lộ hướng trốn của Trình Dĩ, và cuộc truy bắt Trình Dĩ làm lộ» |
| P6-10 | Câu mới đọc ra Tranh ngưỡng mộ chính mình; đúng ra Sa Lâm ngưỡng mộ hắn | Thấp | Câu chữ | Tranh – Sa Lâm | characters/antagonists/CHR-204-ha-hau-tranh.md:124 | characters/antagonists/CHR-204-ha-hau-tranh.md:124 «Sư muội hắn từng dạy đao pháp và ngưỡng mộ hắn» ↔ :29 «từng dạy Sa Lâm đao pháp khi cô còn nhỏ; cô ngưỡng mộ hắn» | characters/antagonists/CHR-204-ha-hau-tranh.md:124 «Sư muội hắn từng dạy đao pháp và ngưỡng mộ hắn;» → «Sư muội được hắn dạy đao pháp từ nhỏ và từng ngưỡng mộ hắn;» |
| P6-11 | SEC-01 đã vào `factions` của CH-09 nhưng §11 của chương chưa có; SEC-03 cũng thiếu ở đó. CH-07 có ghi tông của phần phụ | Thấp | 9 Dữ liệu | Kiếm Các ở CH-09 (P6-43 gốc) | main-story/chapter-09.md:108 | main-story/chapter-09.md:9 «FAC-03, SEC-03, SEC-01]» ↔ :108 «SEC-02 (bi kịch Tranh), FAC-03 (Bạch Uyên), FAC-02.» ↔ main-story/chapter-07.md:96 «SEC-05 (phần phụ)» | main-story/chapter-09.md:108 «FAC-03 (Bạch Uyên), FAC-02.» → «FAC-03 (Bạch Uyên), FAC-02, SEC-03 (canh vòng ngoài), SEC-01 (phần phụ).» |
| P6-12 | Regex của C205 không bắt được một trong ba câu cũ mà nó phải chặn (khoảng giữa dài hơn 25 ký tự) | Thấp | Công cụ | Vì sao tổng đàn lộ | reviews/canon-decisions.md:219 | reviews/canon-decisions.md:219 «[^.\|]{0,25}tổng đàn» ↔ câu cũ ở CHR-202:147 (bản trước khi sửa) «lời khai của hắn dẫn tới việc tìm ra tổng đàn Mê Vụ Trạch» | reviews/canon-decisions.md:219 «{0,25}tổng đàn» → «{0,40}tổng đàn» — Đã chạy thử: bắt đủ ba câu cũ, 0 dòng ở bản hiện tại. |
| P6-13 | Năm dòng tồn đọng dẫn sai phiên bản: P6-31 → P6-35 nằm ở CHANGELOG 1.23.1, không phải 1.23 | Thấp | Dữ liệu (dẫn chiếu) | Tồn đọng §3 | reviews/canon-decisions.md:319; reviews/canon-decisions.md:329; reviews/canon-decisions.md:337; reviews/canon-decisions.md:339; reviews/canon-decisions.md:340 | reviews/canon-decisions.md:319 «Đã sửa (P6-31, CHANGELOG 1.23)» ↔ CHANGELOG.md, dòng 1.23.1 «P6-31 – Chiều thời gian của Mộng Cảnh» | (1) reviews/canon-decisions.md:319 «P6-31, CHANGELOG 1.23)» → «P6-31, CHANGELOG 1.23.1)» · (2) reviews/canon-decisions.md:329 «P6-35, CHANGELOG 1.23)» → «P6-35, CHANGELOG 1.23.1)» · (3) reviews/canon-decisions.md:337 «P6-33, CHANGELOG 1.23)» → «P6-33, CHANGELOG 1.23.1)» · (4) reviews/canon-decisions.md:339 «P6-34, CHANGELOG 1.23)» → «P6-34, CHANGELOG 1.23.1)» · (5) reviews/canon-decisions.md:340 «P6-32, CHANGELOG 1.23)» → «P6-32, CHANGELOG 1.23.1)» — Dòng :360 (P6-10) và :374 (P6-27) ghi 1.23 là đúng. |

## 3. Kết quả theo từng thay đổi

### 1.23 (30 mục)
| Thay đổi | Cụm | Kết quả |
|---|---|---|
| P6-01 | Chiêu Nguyệt và đặc năng D10 | Ổn |
| P6-02 | Dược Cốc nhận lỗi về Trình Dĩ | Ổn |
| P6-03 | Mốc nhận chủ của thế hệ trẻ | Ổn |
| P6-04 | Cơ Huyền và phương án B | Ổn |
| P6-05 | Người mang S10 ra khỏi Mộng Cảnh | Ổn |
| P6-06 | D08 sau Tân Ước | Ổn |
| P6-07 | Phiếu của Kiếm Các | Ổn |
| P6-08 | D01 ở Hội Nghị Thiên Công | Ổn |
| P6-09 | TP6 – số bên ở Hội Nghị | Ổn |
| P6-10 | Chứng cứ bổ trợ ở Hội Nghị | Ổn |
| P6-11 | Bằng chứng kỹ thuật của Lô Phủ | Ổn |
| P6-12 | Vì sao tổng đàn lộ | Có vấn đề (P6-09, P6-12) |
| P6-13 | Lúc Giáo kết luận chỉ cần cốt hiện diện | Ổn |
| P6-14 | Giáo dời về Cốt Sơn | Có vấn đề (P6-03) |
| P6-15 | Cái chết của Tranh | Có vấn đề (P6-01) |
| P6-16 | Tuổi thơ Vô Tướng | Ổn |
| P6-17 | Vì sao Vô Tướng chờ tới 2000.11 | Ổn |
| P6-18 | Phục kích ở cửa mộng | Ổn |
| P6-19 | Mốc bắt đầu đồng nhịp từ xa | Ổn |
| P6-20 | Người giữ D06, D10 trong nghi thức đảo chiều | Ổn |
| P6-21 | Đội hình giành lại D06, D10 | Ổn |
| P6-22 | Minh oan Đao Môn | Ổn |
| P6-23 | Biến thể số phận Vô Tướng | Có vấn đề (P6-02; FAC-02:176 đúng) |
| P6-24 | Việc chuộc tội của Trình Dĩ | Ổn |
| P6-25 | Sa Lâm ở trận Vực Khởi Nguyên | Ổn |
| P6-26 | Nhân quả EVT-125 → 127 | Ổn |
| P6-27 | Thế lực trong EVT-125 → 129 | Ổn |
| P6-28 | Thần binh trong EVT-123, EVT-128 | Ổn |
| P6-29 | Tốc độ R5 của Liệt | Có vấn đề (P6-04, P6-05) |
| P6-30 | Quan hệ SEC-08 cuối truyện | Có vấn đề (P6-06; CH-10:127 đúng) |

### 1.23.1 (47 mục)
| Thay đổi | Cụm | Kết quả |
|---|---|---|
| P6-31 | Chiều thời gian của Mộng Cảnh | Ổn; dẫn chiếu tồn đọng sai (P6-13) |
| P6-32 | Chí cực: pha hay đỉnh | Ổn; dẫn chiếu tồn đọng sai (P6-13) |
| P6-33 | Chức của Bạch Uyên | Ổn; dẫn chiếu tồn đọng sai (P6-13) |
| P6-34 | Niên hạn Bạch Uyên khi được chữa | Ổn; dẫn chiếu tồn đọng sai (P6-13) |
| P6-35 | Lựa chọn cuối của Vô Tướng | Ổn; dẫn chiếu tồn đọng sai (P6-13) |
| P6-36 | Vô Tướng để Tô Vấn thoát | Ổn |
| P6-37 | Ai biết tên thật Vô Tướng | Ổn |
| P6-38 | Cảnh giới Lạc Kinh Hồng | Ổn |
| P6-39 | Tiểu Hồ ở EVT-123 | Ổn |
| P6-40 | Ninh Thu Thủy ở CH-08 | Ổn |
| P6-41 | Danh sách nhân vật CH-08 | Ổn |
| P6-42 | Mặc Vô Cực ở CH-09 | Ổn |
| P6-43 | Kiếm Các và địa điểm phần phụ CH-09 | Có vấn đề (P6-11) |
| P6-44 | Trưởng bối trong EVT-129 | Ổn |
| P6-45 | Tịch Dao trong nghi thức | Có vấn đề (P6-07) |
| P6-46 | Nguyên Linh trong EVT-129 | Ổn |
| P6-47 | Người tham gia EVT-130 | Có vấn đề (P6-07) |
| P6-48 | Ô nhân vật story-timeline | Ổn |
| P6-49 | Thi thể và lời cuối của Tranh | Ổn |
| P6-50 | Xích Nham Ma Đao | Ổn |
| P6-51 | Nhạc Linh nghe Diêu Quang bao lâu | Ổn |
| P6-52 | Diêu Quang giữ phong ấn tới khi nào | Ổn |
| P6-53 | Quan hệ Kiếm – Đao | Ổn |
| P6-54 | Mốc Tân Ước thay Cấm Ước | Ổn |
| P6-55 | Nơi giam Tần Mặc | Ổn |
| P6-56 | Vận động Hội Nghị | Ổn |
| P6-57 | Mốc cảnh giới CH-09 | Ổn |
| P6-58 | Phiếu quyết định của Công Dã Phồn | Có vấn đề (P6-08) |
| P6-59 | Người trẻ nhất cầm cốt | Ổn |
| P6-60 | Mảnh Tô Vấn trình ở Hội Nghị | Ổn |
| P6-61 | Linh Hựu trao D05 | Ổn |
| P6-62 | Bạch Uyên thoát ở EVT-127 | Ổn |
| P6-63 | Thạch Kiên sau Tân Ước | Ổn |
| P6-64 | Tô Vấn sau Tân Ước | Ổn |
| P6-65 | Hắc Nguyệt Liêm của Khâu Bá | Ổn |
| P6-66 | Thánh khí của Vân Hạc | Ổn |
| P6-67 | Châm «Sinh» và tội của Trình Dĩ | Ổn |
| P6-68 | Phá Trận ở Chiêu Kinh | Ổn |
| P6-69 | Khẩu quyết giữ cốt | Ổn |
| P6-70 | Nơi giữ D11 | Ổn |
| P6-71 | Đàm phán ở Cổ Mộc Đình | Ổn |
| P6-72 | Lúc Tần Mặc nhận chủ D12 | Ổn |
| P6-73 | Hội giữ hộ D12 | Ổn |
| P6-74 | Phân đường Đao Môn | Ổn |
| P6-75 | Thư Tranh để lại | Ổn |
| P6-76 | Vệ Tuyết ở trận Vực Khởi Nguyên | Ổn |
| P6-77 | Giáo bắt Tần Mặc | Ổn |

### 1.23.2 (6 mục)
| Thay đổi | Cụm | Kết quả |
|---|---|---|
| P6-15 | Ghi chú quan hệ Tranh – Ách | Ổn |
| P6-14 | Chuyển dòng 2000.02 → 04 trong story-timeline | Ổn về vị trí; câu chữ xem P6-03 |
| P6-43 | Dòng CH-09 trong bảng tuyến truyện SEC-01 | Ổn |
| P6-66 | Long Văn Trấn Quốc Ấn trong `weapons` của Vân Hạc | Ổn |
| Lỗi sót P3 | Tranh – Sa Lâm là dạy – học | Đúng ý; câu chữ có vấn đề (P6-10) |
| Lỗi sót P5 | Ninh Thu Thủy và hộp sự thật | Ổn |

### Thay đổi ngoài CHANGELOG
| Thay đổi | Kết quả |
|---|---|
| `canon-decisions.md` §1: C196 → C230 | Có vấn đề ở C205 (P6-12), C214 (P6-02); 33 dòng còn lại ổn, regex nào có cũng bắt được câu cũ và không khớp dòng hiện tại |
| `canon-decisions.md` §2: D17 → D22 | Có vấn đề ở D22 (P6-05); còn lại ổn |
| `canon-decisions.md` §3: bảy dòng đánh dấu đã sửa, năm dòng chuyển P7 | Năm dòng dẫn sai phiên bản (P6-13); còn lại ổn |
| `STATUS.md`, thứ tự `events`, file trong `relationships/` | Ổn |

### Các chỗ thêm chi tiết mới
- **Chứng cứ bổ trợ (P6-10 gốc):** người đưa và nguồn khớp SEC-03, SEC-05, SEC-07, CHR-303, CHR-305. CH-08 chỉ nêu bệnh án "vỏ rỗng", không nói Diêu Quang là phong ấn, nên không lộ sớm S10.
- **Mốc Giáo dời (P6-13, P6-14 gốc):** 2000.02 → 04 khớp CH-08, CHR-202, FAC-02, WPN-D11. 18 và 13 tháng tính đúng.
- **Trùng mẹ (P6-15 gốc):** thứ tự "kích phát → Tranh chống → Ách ra tay → Tranh che" khớp CHR-204 §20; chỉ sót ghi chú cân bằng (P6-01).
- **Tuổi thơ Vô Tướng (P6-16 gốc):** khớp CHR-201 §8 (1795: lũ, rắn; hai năm sau: rắn đầu đàn báo thù).
- **Phục kích (P6-18 gốc):** MS-12 đổi được diện mạo và khí tức, điều kiện là từng chạm vào người đó. Hư Bộ có từ R8, tối đa 100 trượng, hồi 30 giây; câu văn không vượt giới hạn. Hồ sơ Bạch Uyên, Mạnh Kình không có năng lực nhìn thấu MS-12.
- **Phó tế và đội hình (P6-20, P6-21 gốc):** hai vị trí D06, D10 đều đủ năm người, đúng ngưỡng Phá Áp từng phần. Đao Môn và Cấm Vệ có mặt trong quân số ở CH-10 phân cảnh 1.
- **Sa Lâm (P6-25 gốc):** khớp CHR-502; ba đao khách tách sang vị trí D06 lấy từ toán của cô, không trái việc cô giữ lối vào.
- **Thánh khí của Vân Hạc (P6-66 gốc):** mốc 1998.12 khớp lúc D10 bị chiếm, và cách ghi giống các tông chủ khác.

## 4. Độ phủ

| Nhóm | Đã kiểm / tổng | Chưa kiểm |
|---|---|---|
| Mục CHANGELOG 1.23, 1.23.1, 1.23.2 | 83 / 83 | 0 |
| Khối diff | 159 / 159 | 0 |
| Quyết định mới (C196 → C230, D17 → D22) | 41 / 41 | 0 |

## 5. Ngoài phạm vi

Không có phát hiện mới thuộc giai đoạn khác.
