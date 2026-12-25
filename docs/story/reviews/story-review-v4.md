# STORY REVIEW – Nghiệm thu toàn bộ (F)

> Reviewer độc lập, không tham gia viết hay sửa bộ tài liệu. Ngày 2026-12-24. Đối tượng: toàn bộ `story/` trừ `reviews/`, trạng thái sau CHANGELOG 1.29. Đường dẫn trong bảng tính từ `story/`.

## 1. Tóm tắt

**Kết quả: 23 vấn đề – Nghiêm trọng 0 · Cao 0 · Trung bình 1 · Thấp 22.** Không có chỗ nào phá luật khóa hay làm đứt chuỗi nhân quả của cốt truyện chính. Phần lớn vấn đề là hồ sơ nhân vật chưa theo kịp nội dung chương.

**Cách kiểm**
- Reviewer chính đọc trực tiếp đặc tả, luật nền, hệ thống, mười chương và phần phát triển người chơi. Bốn agent con đọc song song bốn nhóm file, không sửa gì trong dự án (chi tiết ở mục 5).
- `verify.sh --no-build`: ĐẠT. build-map 0 lỗi, 0 cảnh báo, 66 thông tin; balance-sim 12/12 cấp Thần và 11/11 ở mỗi cấp Linh, Bảo, Thánh; khối sinh khớp nguồn; canon-lint 249 quyết định, 0 chỗ sót.
- Script riêng (để ngoài dự án): bảng "Theo dõi theo chương" so với `chapters`, thứ tự năm trong tiểu sử, tuổi Khai Hồn, độc bản hồn hoàn, quan hệ hai chiều; tiêm lỗi vào bản sao để thử build-map.
- Các bản 1.19, 1.22, 1.24, 1.25, 1.27, 1.29 được soi riêng. Chỉ còn một chỗ sót: P5-03 (bản 1.22), xem 7.1.
- Vấn đề Trung bình đã được tự mở file kiểm lại. Các vấn đề Thấp cũng được đối chiếu lại nguyên văn; ứng viên không đứng vững đã loại hoặc chuyển sang mục 7.

## 2. Bảng vấn đề

### 0. Nguyên tắc chung

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 0.1 | Danh xưng chính thức của Ô Cốt Bà lệch giữa hồ sơ của bà và file tông | Thấp | Danh xưng | characters/elders/CHR-405-o-cot-ba.md:5, :19, :52, :73, :102 ↔ factions/SEC-05-van-linh-ngu-thu-coc.md:60; characters/leaders/CHR-305-linh-huu.md:25, :126 | CHR-405:52 «Danh xưng chính thức **Ước Lão**» ↔ SEC-05:60 «Đại Ước Lão – giữ Ước Thạch»; CHR-305:126 «Đại Ước Lão, cánh tay phải» | SEC-05 §6 dùng "Ước Lão" cho cả hội đồng và "Đại Ước Lão" riêng cho bà. Hồ sơ lại ghi tên bậc chung là danh xưng chính thức | Chuẩn: «Đại Ước Lão» là chức của bà, «Ước Lão» là bậc. Sửa CHR-405:52 → «Danh xưng chính thức **Đại Ước Lão**»; :5 → «Đại Ước Lão – người giữ Ước Thạch»; :19 → role «Ước Lão → Đại Ước Lão, người giữ Ước Thạch»; :102 mở đầu «Đại Ước Lão của …». Giữ :73 (năm 1960 làm Ước Lão) và các chỗ gọi theo bậc. Sinh lại bảng quan hệ nếu đổi `note` |
| 0.2 | registry liệt kê thiếu cột được script đối chiếu | Thấp | Công cụ – README | registry.md:3 ↔ README.md:272; tools/build-map.mjs:162–192 | «đối chiếu các cột *Tuổi / Võ hồn / Cảnh giới / Tông môn / Kết*» ↔ README «các cột Tuổi, Sống, Võ hồn, Cảnh giới, Tông môn/Thế lực/Gắn với và Kết» | Mã kiểm cả cột Sống, Thế lực và Gắn với, đúng như README. Câu ở registry là bản cũ | registry:3 → «đối chiếu các cột *Tuổi / Sống / Võ hồn / Cảnh giới / Tông môn (Thế lực, Gắn với) / Kết*» |

### 7. Chất lượng cốt truyện từng nhân vật

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 7.1 | Tóm tắt của Ôn Dư nói cô đã nói ra nội gián mà không ai tin, trong khi bí mật của cô là đã im lặng | Trung bình | Ôn Dư – Trình Dĩ | characters/supporting/CHR-103-on-du.md:37 ↔ :111, :114; factions/SEC-07-thanh-ha-duoc-coc.md:132 | :37 «người nhìn ra nội gián Trình Dĩ trước tiên nhưng không ai tin.» ↔ :111 «Cô đã đổ nó đi và không báo, vì sợ mẹ trục xuất hắn»; :114 «cô lờ mờ nghĩ tới Trình Dĩ nhưng không dám nói»; SEC-07:132 «lờ mờ nghĩ tới Trình Dĩ mà không dám nói» | Hai cách kể trái nhau về lỗi của nhân vật: bị phớt lờ, hoặc tự giấu. Sự im lặng là gốc của day dứt ở CH-05 và CH-08. `summary` là câu hiện trên sơ đồ nên người đọc gặp bản sai trước. Đây là chỗ còn sót của P5-03 (CHANGELOG 1.22) | Chuẩn: cô ngờ nhưng không dám nói. CHR-103:37 → «Thầy thuốc biết giết người của Thanh Hà Dược Cốc; người đầu tiên ngờ Trình Dĩ là nội gián nhưng không dám nói ra.». CHR-103:76 nối sau «Không ai nghi Trình Dĩ»: «, trừ cô: cô tìm thấy bình độc trong phòng hắn và giữ im lặng (§17).». Build lại sơ đồ. Các chỗ :111, :114, SEC-07:132 đã đúng |
| 7.2 | Lựa chọn (3) của Thanh Y kể một hành động không có trong CH-06 | Thấp | CH-06 – hồ sơ | characters/protagonists/CHR-002-lac-thanh-y.md:167 ↔ main-story/chapter-06.md:51 | «(3) Đứng chắn trước cha khi Kinh Hồng ra tay, dù biết mình không địch nổi R8» ↔ «Hạ Hầu Trấn, môn chủ của tông thù 549 năm, bước ra đứng chắn sau lưng Lạc Thiên Hành» | Phân cảnh 4 của CH-06 không có việc này; người đứng chắn là Hạ Hầu Trấn. Nội dung chương lấy file chương làm gốc | CHR-002:167 mục (3) → «Trình cả thư lẫn lời sám hối trước hội đồng dù biết sẽ hạ uy tín của cha», hoặc bỏ mục (3) và đánh số lại |
| 7.3 | Câu Vô Tướng nói với Thạch Kiên không có trong CH-07 | Thấp | CH-07 – hồ sơ | characters/antagonists/CHR-201-mac-thanh-hang.md:206 ↔ main-story/chapter-07.md:33–38 | «Đối thoại ngắn với Thạch Kiên: "Ông nội cậu đã canh một ngôi mộ suốt 200 năm."» ↔ CH-07:38 chỉ có lời với Tô Vấn: «"Cháu đã làm tốt hơn cháu nghĩ."» | Hồ sơ dẫn một câu thoại của chương mà chương không ghi | Thêm vào CH-07:38, sau câu nói với Tô Vấn: «Với Thạch Kiên, bà nói: *"Ông nội cậu đã canh một ngôi mộ suốt 200 năm."*». Giữ CHR-201:206 |
| 7.4 | Phép tính thọ còn lại của Vô Tướng bỏ quên phần hao mỗi năm | Thấp | Vô Tướng – thọ nguyên | characters/antagonists/CHR-201-mac-thanh-hang.md:75 ↔ :72 | :75 «thọ của bà còn tới khoảng HL 2016. **Bà ước chừng mình chỉ còn 15–20 năm.**» ↔ :72 «−1 năm thọ mỗi năm tu luyện» | 400 − 214 − 168 = 18 năm chỉ đúng nếu bà ngừng tu ngay. Tu tiếp thì mỗi năm mất hai năm, còn khoảng 9 năm | CHR-201:75 → «Cộng lại khoảng 168 năm, nên thọ của bà còn tới khoảng HL 2016 nếu ngừng tu ngay; cứ tu tiếp Tà Điển thì chỉ còn nửa chừng ấy. **Bà ước chừng mình còn chưa tới mười năm.**». Phần sau của dòng giữ nguyên |
| 7.5 | Trình Dĩ sụp đổ vì biết Giáo chỉ hứa "hợp nhất", nhưng từ đầu hắn đã được nói đúng chữ ấy | Thấp | Trình Dĩ | characters/disciples/CHR-504-trinh-di.md:73 ↔ :111, :120 | :73 «hồn mảnh của em ấy sẽ được hợp nhất trong Nguyên Tâm» ↔ :120 «Giáo chủ chưa bao giờ hứa "hồi sinh" ai, chỉ hứa "hợp nhất", hắn sụp đổ» | Điều làm hắn vỡ mộng phải là điều hắn chưa biết. Mục tiêu ở §16 («gặp lại em gái qua Hoàn Nguyên») cho thấy hắn đã hiểu khác | CHR-504:73 → «kể giáo lý "về nhà": Trình Vi chưa mất, và khi Hoàn Nguyên đến, hắn sẽ gặp lại em. Ách không nói "về nhà" nghĩa là hợp nhất. Hắn nhận làm nội gián.» |
| 7.6 | Nhạc Linh vẫn được gọi là sư muội sau khi đã thành đệ tử thân truyền | Thấp | Vân Khanh – Nhạc Linh | characters/supporting/CHR-104-cam-van-khanh.md:26, :103; relationships/character-relationships.md:126 (sinh) ↔ CHR-104:77; characters/disciples/CHR-505-nhac-linh.md:22 | :103 «**Nhạc Linh:** sư muội.» ↔ :77 «chính thức nhận Nhạc Linh làm đệ tử thân truyền»; CHR-505:22 «sư phụ – Cầm Vân Khanh» | Từ 1998 hai người là thầy trò. Chỉ mốc 1995 (CHR-104:75) gọi sư muội là đúng | CHR-104:26 note → «Nhạc Linh – đệ tử thân truyền có Tâm Âm»; :103 → «**Nhạc Linh:** sư muội cũ, đệ tử thân truyền từ 1998.». Giữ :75. Build lại để sinh character-relationships:126 |
| 7.7 | Cầm Vân Khanh Khai Hồn lúc 8 tuổi ở kinh thành, không nêu lý do | Thấp | Khai Hồn | characters/supporting/CHR-104-cam-van-khanh.md:71 ↔ factions/FAC-01-dai-chieu-hoang-trieu.md:126; characters/historical/CHR-704-tieu-liet.md:69 | «Năm 1987 cô Khai Hồn và được Huyền Âm Các tuyển.» ↔ «Khai Hồn Lễ miễn phí cho mọi trẻ 6 tuổi trên lãnh thổ» | Cô sinh 1979, con nhạc quan ở Chiêu Kinh, nơi đặt Khai Hồn Đàn. Muộn hai năm mà không giải thích (Hạ Hầu Liệt muộn một năm thì có) | CHR-104:71 → «Năm 1985 cô Khai Hồn; năm 1987, Huyền Âm Các tuyển cô.». `sect_history` (từ 1987) giữ nguyên |
| 7.8 | Tiểu sử Lệ Thừa Chu xếp mục 1997 trước 1995 và 1996 | Thấp | Thứ tự tiểu sử | characters/antagonists/CHR-202-le-thua-chu.md:86–88 | «**1997:** sắp đặt hợp đồng để Dược Cốc…» đứng trước «**1995:** Thục phi Mộc Thanh Dao…» và «**1996:** ép hôn công chúa…» | Danh sách theo thời gian bị đảo, người đọc dễ hiểu việc đầu độc có trước cái chết của Thục phi | Chuyển nguyên dòng 1997 xuống ngay sau dòng 1996 |
| 7.9 | Biến cố của Mạnh Kình xếp CH-09 trước CH-08 | Thấp | Thứ tự tiểu sử | characters/supporting/CHR-107-manh-kinh.md:112–113 | «**CH-09 (ngoài màn chính):** dẫn một đội nhỏ…» đứng trước «**CH-08 (EVT-123):** trong đường hầm Túy Tiên Lâu, thú nhận…» | Thứ tự thời gian bị đảo; mục EVT-123 cũng bị tách làm hai | Chuyển dòng CH-08 lên trước, gộp vào mục EVT-123: «…phá trận nhãn Cửu Trọng Cấm Trận; trong đường hầm, thú nhận với Tần Mặc nửa canh giờ chần chừ ở Sương Khẩu.», rồi tới CH-09 |
| 7.10 | Bảng theo chương thiếu hàng so với `chapters` ở hai hồ sơ | Thấp | Bảng theo chương | characters/elders/CHR-406-ach.md:44 ↔ bảng ở cuối file; characters/historical/CHR-703-mac-vo-cuc.md:27 ↔ :122–126 | CHR-406 `chapters: [CH-01, CH-02, CH-03, …]`, bảng nhảy từ CH-01 sang CH-03; CHR-703 `chapters: [CH-03, CH-07, CH-09, CH-10]`, bảng không có CH-07 | README §4 đòi mục Theo dõi theo chương. Đối chiếu bằng script trên mọi hồ sơ: chỉ hai file này thiếu | CHR-406 thêm «CH-02: (Gián tiếp) Hắc Y Vệ của hắn tập kích buổi đấu giá; hắn không xuất hiện» (khớp CH-02:97). CHR-703 thêm «CH-07: Cơ Huyền kể sự thật về Thái Hằng và dòng Mặc (S7)» |

### 8. Liên kết giữa các tuyến truyện

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 8.1 | Lộc Vương "kết ước từ CH-05" nhưng CH-05 không có cảnh hay câu nào về việc này | Thấp | Chiêu Nguyệt – Lộc Vương | main-story/chapter-07.md:61; factions/SEC-05-van-linh-ngu-thu-coc.md:135 ↔ main-story/chapter-05.md (phân cảnh 6); characters/protagonists/CHR-004-tieu-chieu-nguyet.md:189 | CH-07 «một linh lộc 18 000 năm tu kết ước với nàng từ CH-05» ↔ CHR-004:189 «Hội nghị Vạn Linh; Ước tái lập» | Hồn thú trao Hoàn Ấn cho vòng 3 xuất hiện lần đầu đúng lúc trao. Người đọc tìm ở CH-05 không thấy | Thêm vào cuối phân cảnh 6 của CH-05: «Sau lễ ký, **Thanh Giác Lộc Vương**, một linh lộc 18 000 năm tu trong bầy nàng đã trấn an, kết ước với Chiêu Nguyệt.». CHR-004:189 → «Hội nghị Vạn Linh; Ước tái lập; kết ước với Thanh Giác Lộc Vương» |
| 8.2 | CH-03 nói Mặc Vô Cực hiện qua bích họa, nhưng trong chương ông hiện qua ký ức của Mặc Lan | Thấp | CH-03 | main-story/chapter-03.md:25 ↔ :52; characters/historical/CHR-703-mac-vo-cuc.md:124 | :25 «Tàn niệm của Mặc Vô Cực hiện qua bích họa.» ↔ :52 «Tàn niệm của Mặc Lan chảy vào Tần Mặc: một ký ức về đêm HL 1003 … (Mặc Vô Cực) đứng ở tâm» | Sai cả người có tàn niệm lẫn cách hiện. Không chỗ nào khác trong truyện nhắc bích họa | CH-03:25 → «[Mặc Vô Cực](../characters/historical/CHR-703-mac-vo-cuc.md) hiện trong ký ức của tàn niệm Mặc Lan.» |
| 8.3 | Nhánh "bỏ qua cảnh ký ức trong ngục" ở CH-10 thiếu trong bảng lựa chọn tổng | Thấp | Bảng §8.3 | main-story/chapter-10.md:118 ↔ main-story/story-overview.md:119; side-stories/world-events/README.md:81 | CH-10 «Bỏ qua cảnh ký ức trong ngục ở CH-09 (lệch canon) → … chết với khuôn mặt mượn và không kịp nói lời nhắn cho Cơ Huyền» ↔ hàng "Số phận Vô Tướng" chỉ nêu nhánh Tỉnh ngộ trọn vẹn và phương án B | world-events/README nói những thay đổi trong phạm vi cho phép đã liệt kê ở §8.3, và CH-10 cũng dẫn về đó | story-overview:119 thêm vào ô biến thể: «**Bỏ qua cảnh ký ức trong ngục (CH-09):** bà vẫn đứng vào D11 nhưng không nhận ra khuôn mặt mình, chết với khuôn mặt mượn và không kịp nhắn Cơ Huyền.» |
| 8.4 | Bảng góc nhìn của CH-09 gán cho Chiêu Nguyệt tổng động viên, sự kiện của CH-10 | Thấp | CH-09 – CH-10 | main-story/chapter-09.md:105 ↔ main-story/story-timeline.md:98 | CH-09 §10 «thâm vực Mãng Hoang, lời hứa của Ngân Nguyệt Hồ; tổng động viên» ↔ story-timeline «2001.02 (10/2) … Tổng động viên, 33 ngày trước chí cực» | CH-09 kết thúc 2000.11. Trong thân chương không có tổng động viên | CH-09:105 → «Phần phụ: thâm vực Mãng Hoang, lời hứa của Ngân Nguyệt Hồ» |
| 8.5 | Bảng theo chương của Hạ Hầu Viêm gộp việc tìm thấy thư và việc đọc công khai vào một sự kiện (tồn từ v3 8.6) | Thấp | CH-06 – hồ sơ | characters/historical/CHR-705-ha-hau-viem.md:124 ↔ :67, :68; main-story/chapter-06.md:57–58 | :124 «Bức thư được tìm thấy và đọc công khai (EVT-117)» ↔ :68 «1999.07 (EVT-119): ở lễ đình chiến, Lạc Thiên Hành đọc to thư trước hai tông» | Việc đọc công khai thuộc EVT-119, tháng 7. Tiểu sử cùng file đã tách hai mốc, bảng thì chưa | CHR-705:124 → «Bức thư được tìm thấy (EVT-117, 1999.06) và đọc công khai ở lễ đình chiến (EVT-119, 1999.07)» |

### 9. Tính logic của các sự kiện

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 9.1 | Lời hẹn Giáo "ra tay" với Tần Mặc ở CH-04 không khớp kế hoạch của Vô Tướng | Thấp | Kế hoạch bắt Tần Mặc | main-story/chapter-04.md:45 ↔ characters/antagonists/CHR-201-mac-thanh-hang.md:105 | «nên chỉ cho người canh Túy Tiên Lâu và hẹn Giáo ra tay cùng lúc với chính biến» ↔ «từ đó bà chỉ cần cậu **ở rìa Vực từ ba tháng trước chí cực**» | Câu ở CH-04 nói về Tần Mặc, nên dễ đọc là hẹn bắt cậu. Vô Tướng thì chưa muốn bắt từ 1998.11, và phân cảnh 6 không ai thử bắt cậu. Xếp Thấp vì cũng có thể hiểu là hẹn trợ lực chính biến | CH-04:45 → «…nên chỉ cho người canh Túy Tiên Lâu, định bắt cậu cùng lúc với chính biến. Giáo trả lời rằng chưa cần cậu lúc này, chỉ cần biết cậu đi đâu.». CHR-201:105 giữ nguyên |
| 9.2 | Bảng pha Hồn Triều hở tháng 2001.01 | Thấp | Pha Hồn Triều | world/timeline.md:113 ↔ :114 | «Dâng triều … HL 1999.05 → 2000.12» ↔ «Chí cực … HL 2001.02 → 2001.04» | Các pha nối liền nhau và quyết định hệ số xác suất sự kiện (world-events/README §2). Tháng 2001.01 không thuộc pha nào | timeline:113 → «HL 1999.05 → 2001.01». Giữ chí cực theo canon C219 |
| 9.3 | Mốc Cơ Huyền công khai dòng Mặc: hai file đặt ở CH-07, chương đặt ở CH-08 | Thấp | Thân phận dòng Mặc | weapons/divine/WPN-D08-thien-co-ban.md:28–29, :54; characters/supporting/CHR-101-to-van.md:125 ↔ main-story/chapter-07.md:49; main-story/chapter-08.md:35 | WPN-D08 «Ở CH-07, bà công khai thân phận dòng Mặc»; CHR-101 «Cơ Huyền buộc phải công khai thân phận dòng Mặc» ↔ CH-07 «trước Tần Mặc, Tô Vấn và Thạch Kiên, Cơ Huyền kể sự thật»; CH-08 «Cơ Huyền công khai Thiên Cơ Lâu là hậu duệ Thái Hằng. Cả hội trường chấn động» | Nếu đã công khai ở CH-07 thì hội trường CH-08 không có gì để chấn động | Chuẩn: kể riêng ba người ở EVT-121, công khai ở EVT-122. WPN-D08:54 → «Ở CH-07, bà kể riêng thân phận dòng Mặc cho Tần Mặc, Tô Vấn và Thạch Kiên (EVT-121); ở CH-08, bà công khai trước Hội Nghị (EVT-122)». WPN-D08:28 thêm EVT-122, :29 thêm CH-08. CHR-101:125 → «Cơ Huyền buộc phải kể thân phận dòng Mặc cho ba người» |

### 10. Tính chính xác của sơ đồ HTML và công cụ

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 10.1 | README nói build-map kiểm trường bắt buộc của schema §3, nhưng mã chỉ kiểm sáu trường của nhân vật | Thấp | Công cụ – README | README.md:273 ↔ tools/build-map.mjs:298 | «schema §3: trường bắt buộc (`FIELD`)» ↔ mã: name, category, gender, realm_start, realm_end, status_end | Thử trên bản sao: thiếu trường của tông, thần binh hay chương không sinh lỗi `FIELD`. Người bảo trì tin là đã được kiểm | README:273 → «schema §3: sáu trường bắt buộc của nhân vật (`FIELD`: name, category, gender, realm_start, realm_end, status_end)…», hoặc mở rộng `FIELD` cho các loại khác |
| 10.2 | Kiểm `territory` ↔ `controller` bỏ qua thế lực có `territory` rỗng | Thấp | Công cụ – README | README.md:281 ↔ tools/build-map.mjs:706 | «`territory` ↔ `controller`» ↔ điều kiện mã đòi `arr(s.data.territory).length` khác 0 | Địa danh có người kiểm soát mà file thế lực để trống `territory` thì không có cảnh báo. Dữ liệu hiện tại không bị | Bỏ điều kiện độ dài ở build-map:706, hoặc README:281 ghi thêm «(bỏ qua thế lực không khai `territory`)» |

### 11. Khả năng mở rộng

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 11.1 | `locations` của WE-01 thiếu hai địa danh có trong bảng vị trí ứng viên | Thấp | WE-01 | side-stories/world-events/WE-01-bi-canh-xuat-hien.md:9 ↔ :22 | «locations: [LOC-04, LOC-11, LOC-19, LOC-32, LOC-12]» ↔ «sông băng (LOC-01/04), đáy hồ (LOC-15)» | Trình sinh sự kiện hoặc sơ đồ đọc frontmatter sẽ không đặt bí cảnh ở Bắc Cương và Vọng Nguyệt Hồ | WE-01:9 → «[LOC-01, LOC-04, LOC-11, LOC-12, LOC-15, LOC-19, LOC-32]» |

Tiêu chí 1, 2, 3, 4, 5 và 6 không có vấn đề đánh số.

---

## 3. Đánh giá theo từng tiêu chí

| # | Tiêu chí | Đánh giá |
|---|---|---|
| 0 | Nguyên tắc chung | Tốt. Còn một danh xưng lệch (0.1) và một câu mô tả công cụ đã cũ (0.2). |
| 1 | Logic thế giới | Đạt, không có vấn đề. Bốn con đường nhận chủ, điều kiện Tân Ước và luật "phá dễ hơn xây" được giữ đúng từ Kiếp Hoàn Nguyên 1003 tới CH-10. |
| 2 | Nhất quán cảnh giới | Đạt, không có vấn đề. Bảng theo chương, story-timeline và ghi chú cân bằng trong chương khớp nhau. |
| 3 | Cân bằng tông môn | Đạt, không có vấn đề đánh số. Một gợi ý làm rõ câu chữ cho SEC-03 ở mục 7. |
| 4 | Cân bằng thần binh | Đạt theo mô hình của dự án: 12/12 cấp Thần, 11/11 ở mỗi cấp còn lại. Mô hình chưa được đối chiếu với chơi thử. |
| 5 | Chuyển tông | Đạt, không có vấn đề. Ngưỡng chức vụ có một nguồn; Chuyển Hóa Ấn chặn được vòng lặp lấy Tư khí; ví dụ số tính lại khớp. |
| 6 | Lập tông | Đạt, không có vấn đề. Lộ trình tới Thánh Tông không còn vòng phụ thuộc; thành tựu tông có danh sách mốc đếm được. |
| 7 | Cốt truyện từng nhân vật | Tốt nhưng là nơi còn nhiều vấn đề nhất (10). Các chỗ lệch nằm ở tóm tắt, bảng và mục "lựa chọn" của hồ sơ, không nằm ở chương. Vấn đề Trung bình duy nhất là 7.1. |
| 8 | Liên kết tuyến truyện | Tốt. Các tuyến hội tụ ở CH-10 có nguyên nhân rõ; còn năm chỗ dẫn chiếu giữa chương và hồ sơ hoặc bảng tổng chưa khớp. |
| 9 | Logic sự kiện | Tốt. Nhân quả hai chiều và thứ tự thời gian sạch theo script; ba chỗ lệch là mốc phụ. |
| 10 | Sơ đồ HTML | Dữ liệu khớp nguồn theo script và đọc mã. Hai chỗ README nói rộng hơn phạm vi kiểm thật của build-map. Chưa thao tác trên trình duyệt. |
| 11 | Khả năng mở rộng | Tốt. Mười hai mẫu sự kiện có điều kiện, tần suất và chống khai thác; một frontmatter thiếu địa danh (11.1). |

## 4. Điểm mạnh

- **Thế kẹt của CH-10 đứng vững.** Liên minh cần đủ người nhận chủ để gia cố, còn Giáo chỉ cần cốt hiện diện. Phép đếm tám cốt của liên minh, ba cốt của Giáo và D12 dưới vực khớp ở CH-08, CH-09, CH-10 và FAC-02.
- **D06 và D10 được giải thích bằng luật.** Di mệnh cho Thạch Kiên và việc Vân Hạc còn sống làm cưỡng ép thất bại; Giáo không biết lý do, nên không cần ngoại lệ nào.
- **Dữ liệu có cấu trúc sạch.** 455 quan hệ nhân vật khớp hai chiều; không hồn hoàn độc bản nào bị dùng trùng; build-map không báo lỗi hay cảnh báo.
- **Công cụ kiểm bắt được lỗi thật.** Khoảng 95 lỗi được tiêm vào bản sao; các mã README nêu đều hoạt động, trừ phạm vi hẹp của hai mã ở 10.1 và 10.2.
- **Quy tắc gameplay có một nguồn.** Ngưỡng chức vụ, điều kiện phản bội, hệ số đột phá và danh vọng cá nhân đều được ghi ở một nơi, các file khác trỏ về.

## 5. Độ phủ

**Reviewer chính đọc trực tiếp**
- Đặc tả `soul-land-worldbuilder.md`; `README.md`, `registry.md`; toàn bộ `world/`, `systems/`, `player-progression/`; CH-01 tới CH-10, `story-overview.md`, `story-timeline.md`; `side-stories/world-events/README.md`; `relationships/faction-relationships.md`.
- `canon-decisions.md`: đọc §1, §2, §3; §4 chỉ xem lướt.
- `CHANGELOG.md`: chỉ đọc các dòng 1.19, 1.22, 1.24, 1.25, 1.27, 1.29. Các dòng khác không đọc, dù mẫu giao việc yêu cầu đọc cả file.
- Mã: `verify.sh` đọc hết; `build-map.mjs`, `list-issues.mjs`, `lib/frontmatter.mjs` và template chỉ đọc các đoạn liên quan.
- Hồ sơ nhân vật, tông môn, thần binh: chỉ mở các đoạn liên quan tới phát hiện hoặc tới bước đối chiếu.

**Bốn agent con đọc toàn bộ theo nhóm** (theo báo cáo của chúng)

| Nhóm | File |
|---|---|
| g1 | `world/`, `systems/`, 12 file `weapons/divine/`, `weapon-ownership`, `weapon-holders-canon`, `event-connections`, `story-timeline`, CH-08 tới CH-10, FAC-02 |
| g2 | `main-story/`, `side-stories/` (README và WE-01 tới WE-12), CHR-001 tới 004, CHR-201 tới 205 |
| g3 | CHR-101 tới 108, 301 tới 311, 401 tới 406, 501 tới 506, 601 tới 604, 701 tới 705, 801; `character-relationships`; `soul-rings`, `martial-souls`; CH-01 tới CH-05, CH-08, CH-09 |
| g4 | README, registry, 13 file `factions/`, `player-progression/`, `faction-relationships`, `cultivation-techniques`, WE-06, WE-07; `build-map.mjs`, `balance-sim.mjs`, `lib/frontmatter.mjs`, ba tệp mẫu, phần JS của template |

Gộp lại, mọi file nội dung trong phạm vi có ít nhất một người đọc toàn bộ, trừ `CHANGELOG.md` và `canon-decisions.md` §4. Không ai đọc CSS/HTML của template. `graph.json` và `story-map.html` là file sinh, chỉ truy vấn bằng script.

**Tính độc lập:** lệnh grep của g1 và g3 có in lẫn vài dòng từ các báo cáo cũ trong `reviews/` trước khi viết phát hiện. Cả hai báo không mở các file đó và không dùng làm căn cứ. Reviewer chính chỉ mở v3 sau khi viết xong phần phát hiện.

## 6. Đối chiếu với review toàn bộ trước (v3)

Đối chiếu đủ 78 vấn đề của [story-review-v3.md](story-review-v3.md) với file hiện tại, bằng cách tìm lại câu cũ và đọc câu thay thế.

| Tiêu chí | Số vấn đề ở v3 | Đã giải quyết | Một phần | Còn tồn tại |
|---|---|---|---|---|
| 0 | 7 | 7 | 0 | 0 |
| 1 | 7 | 7 | 0 | 0 |
| 2 | 9 | 9 | 0 | 0 |
| 3 | 2 | 2 | 0 | 0 |
| 4 | 0 | 0 | 0 | 0 |
| 5 | 6 | 6 | 0 | 0 |
| 6 | 8 | 8 | 0 | 0 |
| 7 | 12 | 12 | 0 | 0 |
| 8 | 9 | 8 | 1 | 0 |
| 9 | 7 | 7 | 0 | 0 |
| 10 | 6 | 6 | 0 | 0 |
| 11 | 5 | 5 | 0 | 0 |
| **Tổng** | **78** | **77** | **1** | **0** |

**Giải quyết một phần:** v3 8.6 (thời điểm đọc thư Hạ Hầu Viêm). Tiểu sử CHR-705 đã tách hai mốc, nhưng bảng theo chương của chính file đó còn gộp. Nay là 8.5.

**Sáu vấn đề mức Cao của v3 đều đã giải quyết**

| ID v3 | Căn cứ hiện tại |
|---|---|
| 1.1 | CH-03:49 và CHR-703:55 kể mười người cầm cốt, một góc trống; Mặc Vô Cực đứng ở tâm |
| 2.1 | `soul-rings.md:71` và `martial-souls.md:53` cùng ghi 70 |
| 5.1 | Ngưỡng chức vụ chỉ ghi ở `disciple-management.md` §6.1; `sect-switching.md:53` trỏ về |
| 6.1 | `sect-development.md:85` nêu lộ trình Thánh Tông; Đại Điện 6 không cần Thánh Mạch |
| 8.1 | CH-08:71, CH-09:117, CH-10:31, :47 đều ghi tám cốt |
| 9.1 | `story-timeline.md:80`: Giáo dời về hang Cốt Sơn; Di Chỉ bỏ hoang tới EVT-127 |

Các vấn đề của v1 mà v3 ghi "chưa đánh giá lại" không được đối chiếu riêng ở lần này.

## 7. Gợi ý không bắt buộc

- `CHR-303-manh-han-suong.md:66`: ghi rõ mốc bắt đầu đếm "tám sợi", ví dụ "cho mỗi trận băng tông đã chặn từ ngày lập tông".
- `CHR-105-pho-viem.md:68` và `CHR-403-au-da-binh.md:72`: Phó Viêm Khai Hồn lúc 12 tuổi. Điều này không trái luật, nhưng nên thêm một câu lý do.
- `SEC-03-pha-quan-thuong-tong.md:112`: thêm chú thích rằng điểm mạnh công thành là của tông và đội hình, còn dòng thương S03 mạnh ở đấu đơn.
- build-map có thể kiểm thêm: `prev` của chương, `kind` của quan hệ thế lực ở hai chiều, neo `#…` trong link.
- Thêm luật so bảng "Theo dõi theo chương" với `chapters`, để lỗi loại 7.10 được bắt tự động.

## 8. Những gì chưa kiểm được

- **Sơ đồ trên trình duyệt:** đã build thử ra ngoài dự án thành công, nhưng chưa mở, chưa thử chuột hay cảm ứng. Nhận xét ở tiêu chí 10 dựa trên mã và dữ liệu.
- **CSS/HTML của template:** không ai đọc.
- **Cân bằng khi chơi thật:** kinh tế cống hiến, tốc độ tu luyện, ngưỡng cấp tông và các hằng số của balance-sim cần mô phỏng dài hạn hoặc chơi thử.
- **CHANGELOG và canon-decisions §4:** phần chưa đọc nêu ở mục 5. Canon-lint có quét các quyết định, nhưng chỉ bắt được câu cũ có mẫu tìm kiếm.
- **Các bản vá đã duyệt ở từng giai đoạn:** không đọc lại từng dòng; chỉ soi riêng sáu bản CHANGELOG nêu trên.
