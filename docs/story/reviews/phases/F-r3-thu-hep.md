# F vòng 3 – Review thu hẹp các chỗ sửa ở CHANGELOG 1.34 và 1.35

> Reviewer độc lập, không tham gia viết hay sửa. Ngày 2026-12-24. Đường dẫn tính từ `story/`.

## 1. Tóm tắt

- **Đã kiểm mọi thay đổi trong diff:** 44 dòng mới hoặc sửa ở 24 file truyện và hệ thống, 11 dòng canon C289–C299, 2 dòng CHANGELOG (1.34, 1.35), mọi khối sửa ở `tools/story-map.template.html`. Các file sổ sách (`STATUS.md`, `story-review.md`, bản lưu `story-review-v6.md`) và hai file sinh lại chỉ đối chiếu.
- **Kết quả: 7 vấn đề.** Nghiêm trọng 0 · Cao 0 · Trung bình 0 · Thấp 7.
- Cả 20 vấn đề của v6 đã được sửa đúng ý. Ba vấn đề sơ đồ (10.1–10.3) đỡ hơn nhiều so với bản cũ, nhưng còn sót ở vài khung hẹp (F-05 – F-07).
- Bốn nhánh lựa chọn đi được trọn từ chỗ rẽ tới hậu truyện. Mọi sự kiện lớn còn đủ nguyên nhân và đủ người, đủ 12 người cầm cốt ở mọi nhánh.
- `verify.sh --no-build`: ĐẠT (build-map 0 lỗi, 0 cảnh báo; canon-lint 281 quyết định, 0 chỗ sót). Cả 11 regex mới bắt được câu cũ trên bản `git archive HEAD` và không khớp dòng nào ở bản hiện tại.

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| F-01 | Nhánh "vạch trần Trình Dĩ sớm": lệnh truy nã vẫn mang tội giết vua dù hoàng đế còn sống | Thấp | Mâu thuẫn mới, logic nhánh (8) | nhanh-ch04 | main-story/chapter-04.md:51, :52 ↔ :64 | :51 «Phân cảnh 6 (mục 2–5) và Phân cảnh 7 giữ nguyên, trừ ba điều» (ba điều ấy không nhắc tội danh) ↔ :64 (Phân cảnh 7) «Chiêu Nguyệt bị truy nã là kẻ giết vua, Tần Mặc là đồng phạm» ↔ :52 «hoàng đế dưỡng bệnh ở Vạn Linh Cốc … Lệnh truy nã nàng vẫn có, nhưng do phe giữ kinh ban ra» | Thay câu cuối của :52 thành: «Phe giữ kinh rao rằng hoàng đế đã băng hà dưới tay nàng và người ở Vạn Linh Cốc là kẻ giả mạo; đó là cớ để chúng lập Tiêu Diễn và truy nã nàng. Các tông không công nhận.» Câu này cũng giải thích vì sao có ấu chúa khi hoàng đế còn sống. Chỉ sửa chapter-04:52; FAC-01:162, story-overview:113 và C296 vẫn khớp |
| F-02 | Nhánh "giấu bức thư": số năm họ Lạc giữ thư tính theo năm 1999 nhưng đặt ở hậu truyện | Thấp | Số học (9) | nhanh-ch06 | main-story/chapter-06.md:44 | «ở hậu truyện, khi lộ ra họ Lạc giữ bức thư suốt 549 năm, Kiếm – Đao chiến tranh». Thư viết năm 1450, hậu truyện từ 2001.04, tức ít nhất 551 năm; 549 chỉ đúng ở 1999 (:41, :51) | «suốt 549 năm» → «suốt hơn 550 năm». Chỉ 1 chỗ; :41 và :51 đúng, giữ nguyên |
| F-03 | Nhánh "giấu bức thư": tang lễ tượng trưng cho Hạ Hầu Viêm ở CH-07 không còn nguyên nhân | Thấp | Sửa thiếu (8) | nhanh-ch06 | main-story/chapter-06.md:44 ↔ main-story/chapter-07.md:93; characters/protagonists/CHR-003-ha-hau-liet.md:179 | CH-07:93 «Phần phụ: Đao Môn tổ chức tang lễ tượng trưng cho Hạ Hầu Viêm» (1999.08–10, ngay sau khi sự thật được công bố) ↔ CH-06:44 «không có lễ công bố hay đình chiến», Cốt Đà và Liệt đều giữ kín. Tới 2000.03 mới có chiếu minh oan | Thêm vào CH-06:44, sau câu «nên Đao Môn vẫn tới tổng động viên ở CH-10.»: «Tang lễ tượng trưng cho Hạ Hầu Viêm (phần phụ của Liệt ở CH-07) dời tới sau chiếu ấy; ở CH-07, phần phụ của Liệt chỉ còn tin Tranh có mặt ở Trấn Nhạc Sơn.» Không cần sửa CH-07:93 và CHR-003:179 (mô tả canon) |
| F-04 | Đổi "đọc hiểu" thành "đọc được" làm hồ sơ Âu Dã Bình trái với Công Dã Phồn và SEC-04 | Thấp | Mâu thuẫn mới (7) | lo-phu | characters/elders/CHR-403-au-da-binh.md:32, :68 ↔ characters/leaders/CHR-304-cong-da-phon.md:122; factions/SEC-04-thien-cong-lo-phu.md:62 | CHR-403:32 «người duy nhất còn đọc được Thập Nhị Cốt Phổ»; :68 «chỉ ông còn đọc được, trừ một trang» ↔ CHR-304:122 «Ông đọc dòng chú *"Nút trung tâm không mang hình"* hàng trăm lần mà không hiểu»; SEC-04:62 «Người duy nhất còn sống đã đọc trọn **Thập Nhị Cốt Phổ**» | Phân biệt đọc với hiểu, như bản cũ. CHR-403:32 → «người duy nhất còn đọc hiểu Thập Nhị Cốt Phổ của Công Dã Tử, trừ một trang»; :68 → «mà chỉ ông còn đọc hiểu được, trừ một trang chưa giải mã (§17)». CHR-304:122 và SEC-04:62 khi ấy khớp, giữ nguyên. Sửa :32 thì cần chạy lại build-map (summary nằm trong graph.json) |
| F-05 | Trọng tâm: hai đối tượng còn bị cắt chương cuối ở 1280 và 700 px | Thấp | Sơ đồ HTML (10), sửa thiếu 10.1 | so-do | tools/story-map.template.html:620–627 (`fitTopRow`, sàn `s>0.85` ở :623) | CHANGELOG 1.35 «hàng chương, tên thế lực và tiêu đề cột không bị cắt ở khung hẹp». Đo 62 nhân vật và thế lực có hàng chương, khung cao 800: ở 1280 px, FAC-02 mất CH-09 (nửa ô) và CH-10, CHR-004 mất CH-10; ở 700 px, hai đối tượng này mất CH-09 và CH-10. Bản cũ cắt 6 đối tượng ở mỗi khung, nên đã đỡ hơn. Từ 1440 px không còn ai bị cắt | Ở FAC-02 các ô đã sát nhau nên hạ sàn không đủ. Khi `s` chạm 0,85 mà hàng vẫn tràn: xếp nhóm chương thành hai hàng (CH-01 – 05, CH-06 – 10), hoặc vẽ ô chỉ ghi số («01») và cho bước ô giảm tới khoảng 24 px. Nếu chấp nhận giới hạn này thì ghi vào canon-decisions §2 |
| F-06 | Quan hệ: tên thế lực hai bên vẫn bị cắt ở khung 500 px | Thấp | Sơ đồ HTML (10), sửa thiếu 10.2 | so-do | tools/story-map.template.html:657 (sàn `target.k>0.3`) | Ảnh `#view=relation` ở 500×800: «guyên / Giáo», «Cơ / Lâu», «Thiê… / Kiếm», «Huyề… / Tô…», «Thiên C… / Lô Phủ», «uyền Âm / Các». Từ 700 px đủ mọi tên. Bản cũ ở 500 px bị cắt nặng hơn, nên không phải hồi quy | Khi `k` chạm 0,3 mà còn tràn: khi vẽ, kẹp mép chữ vào khoảng [8, W − 8] (`lx` lùi vào trong đúng phần thiếu). Tên có thể chạm nhãn nhân vật nhưng vẫn đọc được |
| F-07 | Cốt truyện: nút phóng to/thu nhỏ đè lên tiêu đề cột "NHÂN VẬT" ở khung 1280 px (hồi quy) | Thấp | Sơ đồ HTML (10), hồi quy | so-do | tools/story-map.template.html:661 | Chú thích :660 «hàng tiêu đề cột (y = -14) luôn nằm dưới thanh lọc». Ảnh `#view=story` 1280×800: tiêu đề chỉ còn «NHÂN VẬT · xuất hiện», phần «lần đầu» nằm sau nút ⤢; ở 700 px cũng vậy. Bản HEAD hiện đủ, vì thanh lọc cũ cao hai hàng đẩy tiêu đề xuống dưới cụm nút. Ở 1366 px trở lên không bị | Ở :661, thay `barH` bằng `Math.max(barH, document.querySelector('.zoom').offsetHeight+18)`, để tiêu đề nằm dưới cả thanh lọc lẫn cụm nút |

## 3. Kết quả theo từng thay đổi

### 3.1. File truyện và hệ thống

| ID gốc | File : dòng | Kết quả |
|---|---|---|
| 2.1 | world-time:87; cultivation-realms:142 | Ổn. Khớp ước tính ~12–18 năm ở :112, C28 và README:277 (chỉ nói về script) |
| 3.1 | CHR-402:19, :36, :100 | Ổn. Khớp SEC-02:61, :64 và CHR-302:75, :126 |
| 3.2 | CHR-301:71; CHR-401:63, :111 | Ổn. Khớp SEC-01:55, :120 và CHR-203:88 |
| 4.1 | WPN-D11:54 | Ổn. Khớp CH-10 phân cảnh 3 mục 4, phân cảnh 4 mục 1 và timeline |
| 5.1 | SEC-04:174 | Ổn. Bậc 3, 6, 8, 9 khớp bảng :153–156; sect-switching:76 trỏ đúng về bảng ngưỡng |
| 7.1 | CHR-201:131 | Ổn. Khớp CH-07:36, :99 |
| 7.2 | CHR-104:99 | Ổn. Khớp CH-05:37, CH-08:36, SEC-09:71, :126, :127 |
| 7.3 | CHR-504:95 | Ổn |
| 7.4 | CHR-502:108 | Ổn. Khớp CHR-003:86, :134 |
| 7.5 | CHR-403:32, :68 | Có vấn đề (F-04) |
| 7.6 | CHR-402:73, :114 | Ổn. Khớp SEC-02:120, CHR-204:78, CHR-302 §17 |
| 8.1 | chapter-04:51–54 | Có vấn đề (F-01); phần còn lại ổn |
| 8.1 | chapter-08:85; chapter-10:121; story-overview:113; FAC-01:162; SEC-07:137; CHR-202:149; CHR-504:123 | Ổn. Khớp nhau và khớp CHR-310:143 |
| 8.2 | CHR-003:102, :189; CHR-302:94 | Ổn. Mốc R5 của Liệt và R9-T2 của Hạ Hầu Trấn đều có nguyên nhân ở nhánh giấu thư |
| 8.3 | chapter-06:44 | Có vấn đề (F-02, F-03); lý do Cốt Đà và Liệt im lặng ổn |
| 8.3 | story-overview:115; chapter-10:120; CHR-402:120 | Ổn. Khớp SEC-02:143, CHR-301:147 |
| 8.4 | chapter-05:46–48; story-overview:114 | Ổn. Khớp SEC-05:139, FAC-03:140 |
| 8.5 | chapter-10:117; CHR-201:182 | Ổn. Khớp C214 |
| 8.6 | CHR-001:173, :212 | Ổn. Khớp story-overview:118 |

### 3.2. Sổ sách và canon

| Mục | Kết quả |
|---|---|
| C289–C299 (11 dòng) | Ổn. Nội dung khớp nguồn đã dẫn, không trái dòng cũ nào ở §1. Nếu sửa F-01 – F-04 thì không phải đổi dòng nào |
| CHANGELOG 1.34, 1.35 | Ổn. Mọi file truyện, hệ thống và template trong diff đều có trong cột file. Riêng câu "không bị cắt ở khung hẹp" rộng hơn thực tế (F-05, F-06) |

### 3.3. Sơ đồ

| Thay đổi | Kết quả |
|---|---|
| Hàng chương ở Trọng tâm (10.1) | Có vấn đề (F-05). Tần Mặc, SEC-01 hiện đủ ở 700 px trở lên. Ở 500 px còn 8 đối tượng bị cắt (bản cũ 53) |
| Tên thế lực ở Quan hệ (10.2) | Có vấn đề (F-06). 700, 1280, 1440, 1920 px hiện đủ, tên dài tự xuống hai dòng |
| Tiêu đề cột ở Cốt truyện (10.3) | "CHƯƠNG" hiện đủ ở 500 px. Có vấn đề ở cột thứ ba (F-07) |
| 1.34: độ phóng tối thiểu 0,6, canh mép trái, rút nhãn | Ổn. Nhãn sự kiện và nhân vật không còn đè nhau; dưới 1440 px phải kéo để xem cột nhân vật cuối, đúng chủ ý ghi trong mã |
| Nút "Bộ lọc" và bảng chọn | Ổn. Script thử bật rồi tắt từng nút ở cả bốn góc nhìn, khung 500 và 1280 px: số nút hiện và số "đang ẩn" luôn trở về như cũ. "Ẩn mọi nhóm / Hiện tất cả" đúng. Đổi góc nhìn hoặc thời kỳ khi bảng đang mở thì bảng vẫn mở với nội dung mới; bấm ra ngoài hoặc Esc thì đóng. Bảng nằm trọn trong khung |
| Lỗi JavaScript | Không có "Uncaught" ở 30 lần chụp và các lần chạy script |

### 3.4. Từng nhánh, từ chỗ rẽ tới hậu truyện

**Vạch trần Trình Dĩ sớm (CH-04).** Đi được, trừ tội danh truy nã (F-01).

| Điểm kiểm | Kết quả |
|---|---|
| Hoàng đế | Rời kinh cùng Vân Hạc, dưỡng bệnh ở Vạn Linh Cốc, truyền ngôi rồi mất ở CH-08. Khớp CHR-310 |
| D10 và Vân Hạc | Lệ Thừa Chu mang ấn đi từ 1998.12. Vân Hạc còn sống nên Giáo không cưỡng ép được; ông trao cho Chiêu Nguyệt ở CH-10 như canon |
| Trận Chiêu Kinh | Còn đối thủ (phe Cấm Vệ, Cửu Trọng Cấm Trận), còn điều kiện của Thương Tông, còn hồ sơ chỉ hướng Trình Dĩ |
| Trình Dĩ | Vẫn cấp tín vật cho vụ Thanh Khê từ phía Giáo, vẫn bị bắt ở Mê Vụ Trạch |
| Lệ Thừa Chu | Chết ở Vực Khởi Nguyên; không có phiên xử tháng 4 |
| Quyền nhiếp chính | Hoàng đế trao từ CH-05; nối ngôi ở CH-08; lễ tháng 5/2001 là lễ chính thức |

**Vũ lực ở Thanh Khê (CH-05).** Đi được. Thương Ngô có lý do tới; Dược Cốc được gỡ oan ở lễ ký; Tần Mặc lên R4, Ôn Dư lên R5 và Chiêu Nguyệt lên R4 (CH-07) đều còn nguồn Hoàn Ấn. Lời hứa của Ngân Nguyệt Hồ ở CH-09 đã có lý do riêng.

**Giấu bức thư (CH-06).** Đi được, trừ tang lễ ở CH-07 (F-03) và số năm (F-02).

| Điểm kiểm | Kết quả |
|---|---|
| Cốt Đà, Liệt | Có lý do im lặng, khớp bí mật ở CHR-402 §17 |
| Hạ Hầu Trấn | Không bỏ phiếu ở CH-08; vẫn tới CH-10 nhờ chiếu minh oan; đủ mặt để chém Kinh Hồng |
| Chiếu minh oan | Có căn cứ riêng: hồ sơ mật của Hồn Vụ Ty (FAC-01 §18, :158) |
| D02 | Sa Lâm (R4) nhận ngày 10/2, kịp 33 ngày đồng nhịp; Liệt vẫn tham chiến |
| Hậu truyện | Nguyên nhân chiến tranh rõ: Kiếm Các chưa từng tự nhận tội |

**Phương án B và "không tin Tô Vấn"** (phần bị chạm). Ổn. Hồ sơ Tần Mặc nay khớp story-overview §8.3; câu "ngoài nhánh phương án B" đúng ở cả hai chỗ.

**Tổ hợp hai nhánh cùng chạm một sự kiện.**

| Tổ hợp | Sự kiện chung | Kết quả |
|---|---|---|
| CH-04 + CH-06 | Chiếu minh oan ở CH-08 | Ổn. Chiêu Nguyệt ban chiếu với tư cách người nối ngôi; hồ sơ 1450 nằm ở kinh thành vừa lấy lại |
| CH-04 + CH-05 | Thanh Khê, Dược Cốc | Ổn. Hoàng đế ở Vạn Linh Cốc không phụ thuộc kết quả hội nghị |
| CH-06 + không tin Tô Vấn | Vòng cộng minh | Ổn. Sa Lâm giữ D02, Cơ Huyền giữ D08, vẫn đủ 12 người |
| CH-06 + phương án B | Vòng cộng minh | Ổn. Hai thay đổi ở hai vị trí khác nhau |

## 4. Độ phủ

| Hạng mục | Đã kiểm / tổng | Chưa kiểm |
|---|---|---|
| Dòng sửa ở file truyện và hệ thống | 44 / 44 | 0 |
| Dòng canon mới (C289–C299) | 11 / 11 | 0 |
| Dòng CHANGELOG (1.34, 1.35) | 2 / 2 | 0 |
| Khối sửa ở template | 15 / 15 | 0 |
| Vấn đề gốc ở v6 §2 | 20 / 20 | 0 |
| Nhánh lựa chọn được giao | 5 / 5, cùng 4 tổ hợp | 0 |
| Ảnh chụp sơ đồ (6 trang × 5 bề rộng) | 30 / 30 | 0 |

Giới hạn: các ảnh ở 1440 và 1920 px xem ở dạng thu nhỏ, kèm script đo vị trí ô chương ở mọi bề rộng. Chưa thử khung hẹp hơn 500 px, thiết bị cảm ứng, Safari và Firefox.

## 5. Ngoài phạm vi

- Nhánh "vạch trần Trình Dĩ sớm" kết hợp CH-05: SEC-07:132 và CHR-103:114 kể rằng Ôn Dư nghĩ tới Trình Dĩ "mà không dám nói". Ở nhánh này ai cũng đã biết hắn theo Giáo, nên cảnh đó có thể viết ngắn hơn. Không làm gãy sự kiện nào, không cần sửa.
