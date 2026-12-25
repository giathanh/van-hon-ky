# STORY REVIEW – Nghiệm thu toàn bộ (F vòng 3)

> Reviewer độc lập, không tham gia viết hay sửa bộ tài liệu. Ngày 2026-12-24. Đối tượng: toàn bộ `story/` trừ `reviews/`, trạng thái sau CHANGELOG 1.34. Đường dẫn trong bảng tính từ `story/`.

## 1. Tóm tắt

**Kết quả: 20 vấn đề – Nghiêm trọng 0 · Cao 0 · Trung bình 6 · Thấp 14.** Không có chỗ nào phá luật đã khóa hay làm đứt chuỗi nhân quả của diễn biến canon. Sáu vấn đề Trung bình thuộc hai loại:

- **Nhánh lựa chọn của người chơi (8.1, 8.2, 8.3, 8.4):** kết quả cuối nhánh đã ghi, nhưng các chương ở giữa còn dựa vào sự kiện mà nhánh đó không có. Nặng nhất là 8.1 (vạch trần Trình Dĩ sớm): trận Chiêu Kinh ở CH-08 mất nguyên nhân.
- **Luật chơi tự mâu thuẫn (2.1, 5.1):** ước tính lên R6 sớm hơn tuổi tối thiểu mà cùng file nói vẫn kiểm; điều kiện Xuất Sư của Thiên Công Lô Phủ không ai làm được.

Đối chiếu: cả 36 vấn đề của hai review trước (29 ở v5, 7 ở F-r2 thu hẹp) đã được giải quyết. Có một hồi quy mức Thấp do bản 1.34 (10.3).

**Cách kiểm**
- Đọc trực tiếp luật nền, hệ thống, mười chương, cốt truyện tổng, phần phát triển người chơi và CHANGELOG từ 1.19; bốn agent con đọc các nhóm file còn lại (mục 6). Mọi vấn đề Trung bình được reviewer chính tự mở file kiểm lại.
- `verify.sh --no-build`: ĐẠT. build-map 190 node, 1928 cạnh, 0 lỗi, 0 cảnh báo, 66 thông tin; balance-sim 12/12 cấp Thần và 11/11 ở mỗi cấp Thánh, Bảo, Linh; canon-lint 270 quyết định, 0 chỗ sót.
- Script riêng, để ngoài dự án: nhân quả của 62 sự kiện, năm sinh và mất của người tham gia, danh sách sự kiện trong hồ sơ so với timeline. 0 lỗi.
- Đi từng nhánh lựa chọn từ chỗ rẽ tới CH-10 và hậu truyện (mục 4).
- Dựng sơ đồ HTML ra ngoài dự án, chụp bằng Chrome headless ở nhiều bề rộng, so với hai bản trước (sau 1.31 và sau 1.33).
- Trích dẫn trong bảng được một script đối chiếu lại nguyên văn và số dòng với file hiện tại.

## 2. Bảng vấn đề

### 0. Nguyên tắc chung
Không có vấn đề.

### 1. Tính logic của thế giới
Không có vấn đề.

### 2. Tính nhất quán của cảnh giới

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 2.1 | Ước tính lên R6 của nhân vật tự tạo sớm hơn tuổi tối thiểu mà chính file đó nói vẫn kiểm | Trung bình | gameplay-thoi-gian | player-progression/world-time.md:87, :112; systems/cultivation-realms.md:141–146; player-progression/character-switching.md:12 | world-time:87 "Kiểm `MIN_AGE` theo cảnh giới vẫn dùng tuổi tick, nên một nhân vật lên R6 sau 14 năm tick cũng già thêm 14 tuổi"; :112 "Nhân vật tự tạo R1 → R6 … ~12–18 năm … Nhân vật tự tạo thứ hai có Truyền Thừa ×2 …, nhanh hơn khoảng 30% … tới một nửa" ↔ cultivation-realms:144–146 tuổi tối thiểu R6 là 21, R5 là 15; character-switching:12 "Nhân vật tự tạo luôn bắt đầu ở **R1** với Khai Hồn Lễ" (thường ở 6 tuổi) | 6 + 14 = 20 < 21, 6 + 12 = 18 < 21; nhân vật thứ hai 6 + 6…12,6 = 12–19 tuổi. Theo luật vừa nêu thì các ví dụ này bị chặn, và ước tính 45–60 giờ để lập tông không đạt được ở cận dưới. Một trong hai phải sai | Giá trị chuẩn: bảng tuổi tối thiểu ở cultivation-realms §4.4 là "Ràng buộc cho người viết cốt truyện" (C28), nên không đổi bảng mà bỏ việc áp cho nhân vật người chơi. Thay câu ở world-time:87 thành: "Tuổi nhân vật người chơi tăng theo tick vì gắn với tu luyện: lên R6 sau 14 năm tick thì cũng già thêm 14 tuổi, và chết già theo tuổi thọ cảnh giới như mọi người ([cultivation-realms](../systems/cultivation-realms.md)). Bảng tuổi tối thiểu ở [cultivation-realms §4.4](../systems/cultivation-realms.md) chỉ dùng để kiểm hồ sơ nhân vật canon và NPC, không chặn nhân vật người chơi: họ có tu luyện chủ động, Truyền Thừa và Mạch Triều nên được phép lên sớm hơn." Thêm vào cuối cultivation-realms:142 "Bảng không áp cho nhân vật người chơi ([world-time §5.4](../player-progression/world-time.md))." Giữ nguyên world-time:112. Đã grep `MIN_AGE`, "tuổi tối thiểu", "tuổi tick": README:277 chỉ nói về script, không phải sửa |

### 3. Tính cân bằng giữa các tông môn

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 3.1 | Hai người cùng được ghi là người giữ Bia Lưu Đày | Thấp | dao-mon | characters/elders/CHR-402-cot-da.md:19, :36, :100; factions/SEC-02-huyet-nham-dao-mon.md:64; characters/leaders/CHR-302-ha-hau-tran.md:75 | CHR-402:19 "Chấp Pháp trưởng lão, người giữ Bia Lưu Đày"; :100 "người thực thi quân luật và giữ Bia Lưu Đày" ↔ SEC-02:64 "Hạ Hầu Mặc Nương · Hộ Bia trưởng lão (R7) · … chăm Bia Lưu Đày"; CHR-302:75 "Hộ Bia trưởng lão Hạ Hầu Mặc Nương, chăm giữ" | Hộ Bia là một chức riêng trong bảng trưởng lão, nên Cốt Đà không thể cùng giữ việc ấy. Phần của ông là truyền khẩu | Giá trị chuẩn: Hạ Hầu Mặc Nương giữ bia, Cốt Đà giữ truyền khẩu. CHR-402:19 → role "Chấp Pháp trưởng lão, người giữ truyền khẩu Huyết Sa"; :36 → "Chấp Pháp trưởng lão mù của Huyết Nham Đao Môn, người giữ truyền khẩu về Huyết Sa Chi Biến."; :100 → "…, người thực thi quân luật và giữ truyền khẩu Huyết Sa." Câu :73 "người giữ bia đời trước" và :123 (khắc thêm dòng lên bia) giữ nguyên |
| 3.2 | Lệnh tổ tiên về mật thất tầng chín Tàng Kiếm Lâu có hai nội dung | Thấp | kiem-cac | factions/SEC-01-thien-phong-kiem-cac.md:120; characters/antagonists/CHR-203-lac-kinh-hong.md:88; characters/leaders/CHR-301-lac-thien-hanh.md:71; characters/elders/CHR-401-ninh-thu-thuy.md:63, :111 | SEC-01:120 "Chỉ Các chủ được mở, và 4 đời Các chủ gần nhất đều chọn không mở"; CHR-203:88 "chỉ Các chủ được mở" ↔ CHR-301:71 "Chính vì tin luật mà ông chưa từng mở mật thất tầng chín Tàng Kiếm Lâu: lệnh tổ tiên "không ai được mở""; CHR-401:111 "kèm lệnh "không ai được mở"" | Lạc Thiên Hành là Các chủ. Nếu Các chủ được mở thì ông không mở là do chọn, không phải do luật cấm. Điều này đổi mức trách nhiệm của ông ở CH-06 | Giá trị chuẩn: SEC-01 §17 (file tông, khớp "chọn không mở"). CHR-301:71 → "Chính vì tin luật mà ông chưa từng mở mật thất tầng chín Tàng Kiếm Lâu: tổ huấn chỉ cho Các chủ mở và khuyên đừng mở, ba đời trước đều không mở, nên ông cũng không." CHR-401:63 → "một hộp niêm phong "ngoài Các chủ, không ai được mở""; :111 → "kèm lệnh "ngoài Các chủ, không ai được mở"". Đã grep "tầng chín", "không ai được mở" trên toàn `story/`: không còn chỗ khác |

### 4. Tính cân bằng giữa các thần binh cùng cấp

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 4.1 | Lúc Vô Tướng xoay liêm "cắt dây kéo hồn" gắn nhầm sự kiện | Thấp | d11 | weapons/divine/WPN-D11-diet-hon-liem.md:54; main-story/chapter-10.md phân cảnh 4 mục 1; main-story/story-timeline.md:100 | WPN-D11:54 "Tại rìa Vực (EVT-128), sau khi thấy sự thật về Hoàn Nguyên qua cộng minh, bà xoay lưỡi liêm về đúng ý nghĩa ban đầu: **cắt dây kéo hồn**" ↔ story-timeline:100, hàng EVT-129: "Vô Tướng tự đứng vào vị trí D11, cắt dây kéo hồn rồi chết"; CH-10 đặt hành động này trong phân cảnh 4 (EVT-129) | Ở EVT-128 bà mới dừng tay. Bà xoay liêm khi đã đứng vào ô D11 | WPN-D11:54 → "Tại rìa Vực ([EVT-128]), bà thấy sự thật về Hoàn Nguyên qua cộng minh và dừng tay. Trong nghi thức ([EVT-129]), bà tự đứng vào vị trí D11 và xoay lưỡi liêm về đúng ý nghĩa ban đầu: **cắt dây kéo hồn**. Vì đã từng mở chế độ Chiến Đấu với liêm, bà phải trả bằng toàn bộ hồn mảnh ([world-rules §1.4]), và bà chết." (giữ các liên kết hiện có) |

### 5. Tính hợp lý của cơ chế chuyển tông môn

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 5.1 | Điều kiện Xuất Sư của Thiên Công Lô Phủ không ai làm được | Trung bình | gameplay-chuyen-tong | factions/SEC-04-thien-cong-lo-phu.md:80, :153–156, :174; player-progression/sect-switching.md:76 | :174 "**Xuất Sư:** rèn thành một binh khí cấp cao hơn cấp hiện tại của mình và để lại bản sao cho Phủ" ↔ :80 Luyện Khí Thuật "chia 9 bậc tương ứng cấp binh khí có thể rèn"; :153 "bậc 1–3 (rèn Linh)", :154 "bậc 4–6 (rèn Bảo)", :155 "bậc 7–8 (rèn Thánh)", :156 "bậc 9 (rèn Thánh-3, nghiên cứu Ngụy Thần)" | Bậc Luyện Khí quyết định cấp cao nhất rèn được, và bậc ấy gắn với chức. Không ai rèn được thứ cao hơn cấp của mình; Đại tượng sư thì phải rèn cấp Thần. sect-switching:76 lại dẫn về file tông cho phần này, nên đệ tử Lô Phủ chỉ còn cách Thoát Ly | Giá trị chuẩn: :80 và bảng :153–156. Thay :174 thành: "**Xuất Sư:** rèn thành một binh khí ở cấp và bậc cao nhất mà bậc Luyện Khí Thuật hiện tại cho phép (bậc 3 → Linh-3, bậc 6 → Bảo-3, bậc 8 → Thánh-2, bậc 9 → Thánh-3) và để lại bản sao cho Phủ; ngưỡng cống hiến theo [sect-switching §3.3](../player-progression/sect-switching.md)." Phần sau giữ nguyên. Đã grep "Xuất Sư" ở mọi file tông: bốn tông kia không có lỗi này |

### 6. Tính khả thi của việc thành lập tông môn
Không có vấn đề riêng (2.1 ảnh hưởng tới ước tính giờ chơi để lập tông).

### 7. Chất lượng cốt truyện từng nhân vật

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 7.1 | Hồ sơ Vô Tướng kể sai cách bà giết Thạch Trấn Nhạc | Thấp | vo-tuong | characters/antagonists/CHR-201-mac-thanh-hang.md:131; main-story/chapter-07.md:36, :99 | CHR-201:131 "Đoạn Hoàn + Vạn Tướng Quy Nhất cho phép bà phong ấn hồn hoàn của đối thủ rồi đánh bằng chính bộ kỹ năng của họ. Đây là cách bà giết Thạch Trấn Nhạc (CH-07)" ↔ CH-07:36 "mỗi lần chỉ khóa **một hồn kỹ** của ông trong 15 giây, xoay vòng … Thạch Trấn Nhạc **kiệt lực**"; :99 "Vô Tướng thắng nhờ **Ách (R8) hỗ trợ** (2 đấu 1) và Đoạn Hoàn bào mòn dần" | Chương, WPN-D06, WPN-D11 và CHR-306 cùng kể một diễn biến; chỉ câu này khác và bỏ mất vai trò của Ách | CHR-201:131 → "**Kết hợp với Diệt Hồn Liêm:** Đoạn Hoàn khóa một hồn kỹ của đối thủ trong 15 giây, còn Vạn Tướng Quy Nhất cho bà đánh bằng chính bộ kỹ năng của họ. Ở CH-07, bà xoay vòng Đoạn Hoàn suốt nửa đêm, cùng Lĩnh Vực của Ách bào mòn Thạch Trấn Nhạc tới kiệt lực." |
| 7.2 | Người nhận ra Âm Quyển khớp tàn quyển | Thấp | huyen-am | characters/supporting/CHR-104-cam-van-khanh.md:99; main-story/chapter-08.md:36; factions/SEC-09-huyen-am-cac.md:71, :127; characters/disciples/CHR-505-nhac-linh.md:77 | CHR-104:99 "Cô là người đầu tiên nhận ra Âm Quyển … khớp với ký hiệu nhịp trong tàn quyển Thái Hằng (S8)" ↔ CH-08:36 "Nhạc Linh dùng Tâm Âm đối chiếu với ký hiệu tàn quyển. Giai điệu khớp từng nhịp"; SEC-09:71 "Cô là người nhận ra Âm Quyển trùng nhịp với tàn quyển Thái Hằng" (Nhạc Linh) | Hai hồ sơ cùng nhận một công. Vân Khanh nhận ra điều khác: tiếng hát Nhạc Linh ngân ở CH-05 giống đoạn mở đầu Âm Quyển | CHR-104:99 → "Huyền Âm Các. Ở CH-05, cô là người đầu tiên nhận ra giai điệu Nhạc Linh ngân giống đoạn mở đầu **Âm Quyển**, "khúc cổ cầm thiêng" mà các đời trước chỉ coi là bài tế; ở CH-08 cô tấu khúc ấy để Nhạc Linh đối chiếu với ký hiệu nhịp trong tàn quyển Thái Hằng (S8)." |
| 7.3 | Vòng 4 của Trình Dĩ ghi "săn trái phép" dù hợp luật | Thấp | trinh-di | characters/disciples/CHR-504-trinh-di.md:95; world/world-rules.md:76 | CHR-504:95 "Kim Hoàn (3 600 năm) · Giáo cấp (săn trái phép ở Mê Vụ Trạch)" ↔ world-rules:76 chỉ cấm hai việc: săn ngoài "vùng săn" **trong Mãng Hoang Lâm**, và "**Ở mọi nơi**, không săn hồn thú từ 10 000 năm trở lên" | Mê Vụ Trạch (LOC-26) không thuộc Mãng Hoang Lâm, con thú 3 600 năm. Chữ "trái phép" ở các hồ sơ khác luôn chỉ việc phá Ước | CHR-504:95 → "Giáo cấp (săn ở Mê Vụ Trạch, vùng của Giáo)". Đã grep "trái phép": các chỗ còn lại (CHR-201:127–128, CHR-203:87, :113) đúng luật |
| 7.4 | Sa Lâm: "Liệt không biết" | Thấp | dao-mon | characters/disciples/CHR-502-sa-lam.md:108; characters/protagonists/CHR-003-ha-hau-liet.md:86, :134 | CHR-502:108 "vì sợ nó là bằng chứng Liệt biết trước (Liệt không biết)" ↔ CHR-003:86 "Một đêm trước đó, Tranh đã rủ Liệt đi theo. Liệt từ chối nhưng không báo cho ai"; :134 "tự coi mình là đồng lõa" | Lời chú của người viết trong ngoặc nói ngược hồ sơ Liệt. Đúng hơn, cô tin Liệt không biết | CHR-502:108 → "vì sợ nó bị coi là bằng chứng Liệt biết trước (cô tin Liệt không biết; thật ra Liệt đã được Tranh rủ đi đêm trước và chỉ thú nhận với Cốt Đà ở CH-06, [CHR-003 §17](../protagonists/CHR-003-ha-hau-liet.md))" |
| 7.5 | Âu Dã Bình "đọc hiểu trọn" Cốt Phổ nhưng có một trang chưa giải mã | Thấp | lo-phu | characters/elders/CHR-403-au-da-binh.md:32, :68, :105, :108 | :68 "viết bằng ký hiệu luyện khí cổ mà chỉ ông đọc hiểu trọn"; :32 "người duy nhất đọc hiểu Thập Nhị Cốt Phổ" ↔ :108 "Thập Nhị Cốt Phổ có một trang ông chưa từng giải mã"; :105 "Hiểu trọn Thập Nhị Cốt Phổ trước khi chết" | Mục tiêu và bí mật của ông dựa trên việc **chưa** hiểu trọn | :68 → "…mà chỉ ông còn đọc được, trừ một trang (§17)"; :32 → "người duy nhất còn đọc được Thập Nhị Cốt Phổ của Công Dã Tử". SEC-04:62 "đã đọc trọn" (đọc, không phải hiểu) giữ được |
| 7.6 | Cốt Đà giấu điều gì về bức thư Hạ Hầu Viêm | Thấp | dao-mon | characters/elders/CHR-402-cot-da.md:114, :73; factions/SEC-02-huyet-nham-dao-mon.md:120; characters/antagonists/CHR-204-ha-hau-tranh.md:83; characters/leaders/CHR-302-ha-hau-tran.md:135; main-story/chapter-06.md:41 | CHR-402:114 "Ông thuộc lòng nguyên văn bài ca truyền khẩu của Đao Môn … và biết thư nằm trong tay họ Lạc. Ông đã giấu điều này với cả Hạ Hầu Trấn" ↔ :73 "nên ông chỉ truyền lại"; SEC-02:120 "Đao Môn biết có một bức thư nhưng chưa bao giờ chứng minh được"; CH-06:41 "không ai ngoài Đao Môn tin họ" | Đọc theo :114 thì cả bài ca cũng bị giấu, trong khi cả môn biết bài ca và biết có thư. Phần giấu được mà không mâu thuẫn là việc thư còn trong tay họ Lạc: năm 1988 ông chỉ nói với Tranh rằng "thư đã mất ở Thiên Phong Sơn" (CHR-204:83) | Giá trị chuẩn: CH-06 và SEC-02:120. CHR-402:114 → "Ông thuộc lòng nguyên văn bài ca truyền khẩu của Đao Môn, kể lại đúng lời Hạ Hầu Viêm viết trong bức thư. Cả môn biết bài ca và biết từng có một bức thư; điều ông giữ riêng, giấu cả Hạ Hầu Trấn, là thư **vẫn còn trong tay họ Lạc**, vì sợ tông chủ sẽ đem quân đánh Thiên Phong Sơn khi không có bằng chứng." :73 → "Không có bằng chứng, nên ông chỉ truyền lại bài ca, còn câu cuối thì giữ riêng, chưa bao giờ dùng để buộc tội." CHR-302:135 và CHR-204:83, :132 khớp, giữ nguyên |

### 8. Liên kết giữa các tuyến truyện

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 8.1 | Nhánh "vạch trần Trình Dĩ sớm" (CH-04) không được nối vào CH-05, CH-08, CH-10 | Trung bình | nhanh-ch04 | main-story/chapter-04.md:50; main-story/story-overview.md:113; main-story/chapter-05.md:30, :112; main-story/chapter-08.md:33, :45, :57–65, :68; main-story/chapter-10.md:91, :115–122; factions/FAC-01-dai-chieu-hoang-trieu.md:162; factions/SEC-07-thanh-ha-duoc-coc.md:137; characters/leaders/CHR-310-tieu-hoang.md:143; characters/antagonists/CHR-202-le-thua-chu.md:149; characters/disciples/CHR-504-trinh-di.md (không nhắc nhánh) | CH-04:50 "Trình Dĩ bỏ trốn, hoàng đế sống tới CH-08, Chiêu Nguyệt nhiếp chính sớm và Lệ Thừa Chu chạy sang Giáo" ↔ CH-05:30 "Chiêu Nguyệt trở lại Vạn Linh Cốc với thân phận kẻ bị truy nã"; CH-08:33 "Hoàng triều (dưới quyền Tể tướng) không được mời"; :45 "Phải khôi phục chính danh hoàng triều trước"; :63 "Lệ Thừa Chu (R7-T2) bị … bắt sống tại điện Thái Cực"; :64 "Tháng 2, Lệ Thừa Chu đã giao nó cho Giáo"; :68 "Hồ sơ trong phủ Tể tướng chỉ ra Trình Dĩ đã trốn về phía tây nam"; CH-10:91 xử Lệ Thừa Chu ở Chiêu Kinh ↔ CHR-202:149 "chết trong trận Vực Khởi Nguyên" | Ở nhánh này không có chính biến, không có truy nã, không có Tể tướng để đánh. Vì vậy trận Chiêu Kinh (EVT-123), điều kiện của Thương Tông, manh mối tới Mê Vụ Trạch và việc Giáo có D10 đều mất nguyên nhân, trong khi CH-10 cần D10 ở tay Giáo và kế hoạch lấy từ Vô Tướng Điện. Danh sách biến thể ở CH-10 cũng không có nhánh này. Hai nhánh kia (thư, Tô Vấn) đã được nối ở 1.32–1.33, nhánh này thì chưa | Giá trị chuẩn: §8.3 (kết quả nhánh) cộng luật nhận chủ (Vân Hạc còn sống nên Giáo vẫn không nhận chủ được D10). Thêm vào CH-04:50 sau câu hiện có: "Khi chạy, đêm 12/12, Lệ Thừa Chu mang theo Chiêu Thiên Ấn và nộp cho Giáo; Vân Hạc vẫn là người nhận chủ nên Giáo không cưỡng ép được. Cấm Vệ do hắn mua chuộc chiếm cung thành và đóng Cửu Trọng Cấm Trận; hoàng đế được Vân Hạc đưa khỏi kinh, giao quyền nhiếp chính cho Chiêu Nguyệt. CH-05 đi như canon, trừ việc nàng về Vạn Linh Cốc với tư cách nhiếp chính lưu vong chứ không phải kẻ bị truy nã. CH-08: Thương Tông vẫn đòi lấy lại Chiêu Kinh trước; trận Chiêu Kinh đánh phe Cấm Vệ phản loạn, sau đó hoàng đế truyền ngôi cho con gái rồi mất; hồ sơ trong phủ Tể tướng vẫn chỉ hướng Trình Dĩ. Lệ Thừa Chu không có mặt: hắn chết trong trận Vực Khởi Nguyên ([CHR-202](../characters/antagonists/CHR-202-le-thua-chu.md))." Tóm tắt cùng ý ở story-overview:113 ("…Lệ Thừa Chu mang D10 bỏ trốn sang Giáo; phe Cấm Vệ của hắn giữ Chiêu Kinh tới CH-08"). Thêm một dòng vào CH-10 sau :122: "Vạch trần Trình Dĩ sớm (CH-04) → Lệ Thừa Chu chết trong trận Vực Khởi Nguyên khi biết Hộ Ấn là giả, nên không có phiên xử tháng 4; Chiêu Nguyệt đã nối ngôi từ CH-08." FAC-01:162, SEC-07:137 thêm "mang theo D10" và dẫn về CH-04; CHR-504 §20 thêm một câu biến thể. CHR-310:143, CHR-202:149, CHR-004:176, :201 khớp, giữ nguyên |
| 8.2 | Nhánh "giấu bức thư": sự kiện giúp Liệt qua quan ải Kiến Tướng không xảy ra | Trung bình | nhanh-ch06 | characters/protagonists/CHR-003-ha-hau-liet.md:102, :189; main-story/chapter-06.md:44; main-story/chapter-08.md:55; systems/cultivation-realms.md:57 | CHR-003:102 "Quan ải Kiến Tướng được phá bằng một sự kiện Ngộ Đạo: đêm đình chiến (EVT-119), đứng một mình trên Vấn Kiếm Đài trước vết đao cha nuôi vừa cắm xuống, sau khi hai tông hứa khắc tên Hạ Hầu Viêm lên bia anh hùng" ↔ CH-06:44 nhánh giấu thư "không có lễ công bố hay đình chiến" | cultivation-realms:57 bắt buộc Kiến Tướng để lên R5. Ở nhánh này không có vết đao cắm xuống, không có lời hứa khắc tên, nên Liệt không lên R5 ở CH-08 được, trong khi CH-09 và CH-10 tính anh ở R5. CHR-003:189 chỉ ghi nhánh CH-09 | Giữ mốc cảnh giới canon. Thêm sau câu Ngộ Đạo ở CHR-003:102: "Ở nhánh giấu thư ([CH-06](../../main-story/chapter-06.md)), sự kiện Ngộ Đạo là đêm quyết đấu bị cắt ngang: anh vừa cùng Thanh Y chặn Hắc Y Vệ dưới Kiếm Thê, vừa biết cha nuôi sẽ không bao giờ nghe được bức thư; anh thấy rõ Sa Lang của mình khi chọn đứng giữa hai bên." CHR-003:189 → "CH-06 – khi người chơi (Thanh Y) giấu thư: Liệt không được trao D02 (Sa Lâm cầm). CH-09 – lời cuối với Tranh (…như cũ)." |
| 8.3 | Nhánh "giấu bức thư": Cốt Đà và Liệt đã biết thư trước lúc rẽ nhánh nhưng không nơi nào nói họ làm gì | Trung bình | nhanh-ch06 | characters/elders/CHR-402-cot-da.md:120; main-story/chapter-06.md:41, :44; main-story/story-overview.md:115; factions/SEC-02-huyet-nham-dao-mon.md:143; factions/SEC-01-thien-phong-kiem-cac.md:143 | CHR-402:120 "Khi Thanh Y mang lá thư tới gặp ông (EVT-117, CH-06), ông đọc thuộc lòng bài ca truyền khẩu của Đao Môn trước cả khi nàng kịp đọc chữ. Nội dung khớp từng câu"; CH-06:41 "Liệt có mặt và nghe toàn bộ" ↔ CH-06:44 lựa chọn sau đó là "**giấu đi**"; SEC-01:143 "Kiếm Các giữ thể diện" | Chấp Pháp trưởng lão của Đao Môn và con nuôi tông chủ đã thấy bằng chứng gỡ oan 549 năm. Nếu họ nói ra thì nhánh "giấu" không tồn tại; nếu họ im thì trái mục tiêu cả đời của Cốt Đà (:111 "nhìn thấy tên Hạ Hầu Viêm được rửa sạch") mà không có lý do. Đây là điểm quyết định của nhánh | Giá trị chuẩn: chương (thứ tự gặp Cốt Đà trước, chọn sau) giữ nguyên. Thêm vào CH-06:44, sau "giấu đi:": "Thanh Y cất lại hai văn bản và xin Cốt Đà, Liệt giữ kín cho tới khi nàng tự nói được với cha. Cốt Đà không có thư trong tay, sợ Hạ Hầu Trấn đem quân đánh Thiên Phong Sơn, nên lại im lặng như bốn mươi năm qua; Liệt giữ lời với nàng và không báo cho cha nuôi. Việc Liệt giấu tin là lý do Hạ Hầu Trấn không trao D02 cho anh ở CH-10." Thêm ở SEC-02:143 "(đứa con đã giấu tin cho người họ Lạc)" thay "(đứa con đi cùng người họ Lạc)"; story-overview:115 sửa cùng cụm. CHR-402 §19 thêm "**Biến thể:** ở nhánh giấu thư, ông giữ kín theo lời xin của Thanh Y; thư chỉ lộ ra trong chiến tranh Kiếm – Đao ở hậu truyện." |
| 8.4 | Nhánh Thanh Khê "đánh lui bằng vũ lực" thiếu phần nối tới phân cảnh 4, 6, 7 của CH-05 | Trung bình | nhanh-ch05 | main-story/chapter-05.md:44–45, :49, :69, :76; main-story/story-overview.md:114; factions/FAC-03-mang-hoang-thu-dinh.md:140; factions/SEC-05-van-linh-ngu-thu-coc.md:139; characters/supporting/CHR-103-on-du.md:93, :114 | CH-05:44–45 hai lựa chọn: "**Canon – tìm chứng cứ**" hoặc "**đánh lui bằng vũ lực:** Thanh Khê được giữ nhưng hồn thú chết nhiều; Ước tái lập yếu hơn" ↔ :49 "Khi chứng cứ được trình ra trước hai loài, **Thương Ngô** … đích thân rời thâm vực"; :69 Thú Đình hứa Hoàn Ấn cho Ôn Dư "để tạ ơn cô đã rửa oan cho Dược Cốc" | Ở nhánh vũ lực không ai tìm chứng cứ, nên không rõ vì sao Thương Ngô tới, Dược Cốc được gỡ oan bằng gì, và hai Hoàn Ấn (Tần Mặc lên R4-T1, Ôn Dư lên R5) còn hay mất. Cả hai cần cho CH-08 và CH-10; R4 là điều kiện của người dẫn | Giá trị chuẩn: §8.3 (Ước vẫn tái lập, chỉ yếu hơn). Thêm vào CH-05:45: "Ách vẫn lộ mặt khi rút (mục 4), và Bạch Uyên nhận ra mùi Phệ Hồn Trùng sau trận, nên chứng cứ tới muộn: Thương Ngô tới để ngăn hồn thú trả thù chứ không phải để nghe chứng cứ, và vẫn trao Hoàn Ấn cho Tần Mặc vì món nợ với Diêu Quang. Ôn Dư chỉ gỡ được oan cho Dược Cốc ở buổi ký bổ ước; lời hứa Hoàn Ấn của Cổ Mộc Linh Viên giữ nguyên. Bổ ước chỉ còn ba điều, bỏ điều 3 (danh hiệu "người nói với thú")." Tóm tắt "chứng cứ tới muộn" ở story-overview:114. FAC-03:140, SEC-05:139 và CH-10:121 khớp, giữ nguyên |
| 8.5 | Câu "không có nhánh để bà sống" bỏ sót nhánh phương án B | Thấp | vo-tuong | main-story/chapter-10.md:117; characters/antagonists/CHR-201-mac-thanh-hang.md:182; main-story/chapter-10.md:116; main-story/story-overview.md:118 | CH-10:117 "Không có nhánh để bà sống, vì người thay bà ở ô D11 phải đồng nhịp ≥ 30 ngày"; CHR-201:182 "Không có nhánh để bà sống" ↔ CH-10:116 "Tần Mặc hóa thành phong ấn thay Diêu Quang; Vô Tướng sống, bị Thập Nhị Hội giam như tội nhân" (C214) | Câu muốn nói về biến thể "tỉnh ngộ" nhưng viết thành tuyệt đối, ngay dưới dòng ghi nhánh bà sống. story-overview:119 đã viết đúng ("Nếu người chơi ngăn bà bước lên thì sang nhánh phương án B") | Giá trị chuẩn: C214. Thay ở cả hai chỗ: "Ngoài nhánh phương án B, không có nhánh nào để bà sống: người thay bà ở ô D11 phải đồng nhịp ≥ 30 ngày kể từ khi bà đồng ý trao" (giữ liên kết divine-weapons §1.2) |
| 8.6 | Hồ sơ Tần Mặc bỏ sót nhánh phương án B trong mục nhánh lựa chọn | Thấp | nhanh-ch10 | characters/protagonists/CHR-001-tan-mac.md:212; main-story/story-overview.md:118; main-story/chapter-10.md:116 | CHR-001:212 "**Nhánh lựa chọn:** quyết định ở CH-07 (tin hay không tin Tô Vấn) do người chơi điều khiển Tần Mặc đưa ra" ↔ story-overview:118 "**Nhánh "phương án B":** người chơi chọn cho Tần Mặc lấp vị trí trước khi Vô Tướng bước lên. **Tần Mặc hóa thành phong ấn** … Tần Mặc rời danh sách nhân vật chơi được ở Tân Ước Kỷ" | Nhánh này đổi kết cục của chính cậu và gỡ cậu khỏi danh sách nhân vật chơi được, nên phải có trong "Dữ liệu người chơi" | CHR-001:212 → "**Nhánh lựa chọn:** CH-07 – tin hay không tin Tô Vấn; CH-10 – để Vô Tướng bước lên ô D11 (canon) hay tự lấp (phương án B: cậu hóa thành phong ấn và rời danh sách nhân vật chơi được ở Tân Ước Kỷ) ([story-overview §8.3](../../main-story/story-overview.md))." Thêm vào §20 Kết cục một câu biến thể cùng ý |

### 9. Tính logic của các sự kiện
Không có vấn đề.

### 10. Tính chính xác của sơ đồ HTML

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 10.1 | Góc nhìn Trọng tâm: hàng chương dài bị mép phải cắt | Thấp | so-do | tools/story-map.template.html:616–625 (nhánh `focus` của `fit`) | Ảnh chụp `#view=focus` (Tần Mặc): khung 1280×800, ô "CH-10" bị cắt đôi ở mép phải; khung 700×800, "CH-10" nằm ngoài khung, "CH-09" sát mép. Trọng tâm khác ở 1280×800: CHR-002 mất hẳn ô CH-10, FAC-02 bị cắt từ ô CH-07. Ở 1440×900 (Tần Mặc) hiện đủ | Lỗi có từ trước 1.32, bản hiện tại đã đỡ hơn. Bốn nhân vật chính có mười chương; người xem ở khung 1280 thấy chương cuối bị cụt. `fit` chừa chỗ cho nhãn cột phải nhưng không tính hàng ô chương phía trên | Trong nhánh `focus`, tính thêm mép phải của ô chương xa nhất (x của node `type==='chapter'` × k + nửa bề rộng ô, khoảng 20 px) và dời `target.x` hoặc thu bước giữa các ô khi hàng dài hơn phần khung bên phải trọng tâm. Kiểm lại ở 1280, 1000, 700 px |
| 10.2 | Góc nhìn Quan hệ: tên thế lực ở hai bên bị cắt | Thấp | so-do | tools/story-map.template.html:470, :613 | Ảnh `#view=relation` ở 1280×800: "n Nguyên Giáo", "iên Cơ Lâu", "Thiên Phong", "Huyền Thu", "Thiên Công Lô Ph"; ở 1440×900 còn "Thiên Phong Kiếm Cá" | Nhãn vẽ ở bán kính R + max(120, 150k) và có bề rộng theo pixel màn hình, còn `fit` chỉ chừa lề theo đơn vị thế giới (`R*0.42+150`) nên thiếu chỗ khi k nhỏ | Trong nhánh `relation` của `fit`, chừa lề ngang theo pixel: k = min(k, (W/2 − 120 − bề rộng nhãn dài nhất ≈ 150) / R); hoặc khi vẽ, kẹp x của nhãn vào [8, W − 8 − bề rộng chữ] |
| 10.3 | Góc nhìn Cốt truyện: tiêu đề cột "CHƯƠNG" nằm dưới thanh lọc ở khung hẹp (hồi quy) | Thấp | so-do | tools/story-map.template.html:466–467, :626–627 | Ảnh `#view=story` ở 500×800: thanh lọc xuống ba hàng, ô chọn "CH-10 Tân Ước" đè lên chữ "CHƯƠNG" | **Hồi quy của 1.34:** bản trước đó vẫn hiện tiêu đề ở cùng khung. Ở 700 px trở lên không bị. Các dòng nội dung vẫn đọc được, chỉ mất tiêu đề cột | Trong nhánh `story`, canh `target.y` sao cho hàng tiêu đề (y = −14) nằm dưới `barH`, như nhánh `focus` đã làm |

### 11. Khả năng mở rộng nội dung trong tương lai
Không có vấn đề.

## 3. Đánh giá theo từng tiêu chí

| # | Tiêu chí | Đánh giá |
|---|---|---|
| 0 | Nguyên tắc chung | Đạt. ID, frontmatter và registry khớp nhau theo script. |
| 1 | Logic thế giới | Đạt. Luật nhận chủ, Cấm Ước, Ước Mãng Hoang và Tân Ước giữ đúng từ cổ sử tới CH-10. |
| 2 | Nhất quán cảnh giới | Tốt với nhân vật canon: không ai trái tuổi tối thiểu. Lỗ hổng nằm ở nhân vật người chơi (2.1). |
| 3 | Cân bằng tông môn | Đạt. Hai chỗ lệch là về chức phận và tổ huấn (3.1, 3.2), không ảnh hưởng sức mạnh. |
| 4 | Cân bằng thần binh cùng cấp | Đạt theo mô hình của dự án. Một câu lịch sử của D11 gắn nhầm sự kiện (4.1). |
| 5 | Chuyển tông | Cơ chế chung hợp lý. Riêng đệ tử Lô Phủ hiện không Xuất Sư được (5.1). |
| 6 | Lập tông | Đạt. Ngưỡng và nguồn thu khớp nhau; ước tính giờ chơi chịu ảnh hưởng của 2.1. |
| 7 | Cốt truyện từng nhân vật | Tốt. Sáu chỗ lệch đều ở hồ sơ, mức Thấp; chương không sai. |
| 8 | Liên kết tuyến truyện | Diễn biến canon chặt. Các nhánh ở story-overview §8.3 vẫn là phần yếu nhất của bộ tài liệu: 4 trong 6 vấn đề Trung bình nằm ở đây. |
| 9 | Logic sự kiện | Đạt. Không có nguyên nhân đứng sau kết quả; mọi sự kiện dẫn tới EVT-129 hoặc EVT-130. |
| 10 | Sơ đồ HTML | Dữ liệu khớp nguồn. Còn ba lỗi hiển thị ở khung hẹp; ở 1680×1000 góc nhìn Quan hệ hiện đủ. |
| 11 | Khả năng mở rộng | Đạt. ID, mẫu sự kiện thế giới và luật mùa sau đủ chỗ để thêm nội dung. |

## 4. Kết quả đi từng nhánh lựa chọn

| Nhánh | Tới CH-10 được không | Vấn đề |
|---|---|---|
| CH-01 – số dân Sương Khẩu cứu được | Được | Không |
| CH-04 – vạch trần Trình Dĩ sớm | Chưa rõ: CH-05, CH-08 và việc Giáo có D10 mất nguyên nhân | 8.1 |
| CH-05 – đánh lui hồn thú bằng vũ lực | Chưa rõ: thiếu lý do Thương Ngô tới và trao Hoàn Ấn | 8.4 |
| CH-06 – giấu bức thư | Được về nghi thức (D01, D02 đều có người giữ hợp luật); thiếu mốc Kiến Tướng của Liệt và thái độ của Cốt Đà, Liệt | 8.2, 8.3 |
| CH-07 – không tin Tô Vấn | Được, nối trọn ở CH-07, CH-08, CH-09, CH-10 và hậu truyện | Không |
| CH-08 – Mạnh Kình thú nhận (tha hoặc im lặng) | Được | Không |
| CH-08 – tuyến Huyền Thuẫn | Không có nhánh riêng, đã ghi rõ ở SEC-06:146 | Không |
| CH-09 – Liệt không tha thứ Tranh | Được | Không |
| CH-09 – bỏ qua cảnh ký ức trong ngục | Được | Không |
| CH-09 – tỉnh ngộ trọn vẹn | Được | 8.5 (câu chữ) |
| CH-10 – phương án B | Được, hậu truyện có ghi | 8.5, 8.6 |

## 5. Điểm mạnh

- **Luật nền tự nhất quán.** `world/`, `systems/` và `player-progression/` dùng chung một bộ số; công thức sức mạnh và ví dụ tính lại đều khớp.
- **Chuỗi nhân quả kín.** 62 sự kiện có nguyên nhân và kết quả đối xứng, không ai tham gia sự kiện trước khi sinh hay sau khi mất.
- **Các mốc thời gian dài khớp nhau** ở mọi nơi nhắc tới: 549, 996, 1 480 và 4 400 năm, 33 ngày đồng nhịp.
- **Thất bại của Giáo có lý do trong luật.** Di mệnh D06, D10 và luật nhận chủ giải thích vì sao giữ được cốt mà không dùng được.
- **Nhánh "không tin Tô Vấn" là mẫu tốt:** nó ghi rõ chương nào đổi, ai làm thay và cái giá ở CH-10. Các nhánh khác nên theo cách này.

## 6. Độ phủ

**Reviewer chính đọc toàn bộ:** `soul-land-worldbuilder.md`; `canon-decisions.md`; `README.md`, `registry.md`; `world/` (5 file), `systems/` (9 file), `player-progression/` (6 file); `story-overview.md`, `story-timeline.md`, mười chương; CHANGELOG 1.19 tới 1.34 và diff của 1.32, 1.33, 1.34; mã của `verify.sh`, `canon-lint.mjs`, `list-issues.mjs`, `merge-changelog.mjs`, `preview.mjs`.

**Reviewer chính đọc trọn hoặc gần trọn để kiểm mẫu agent con:** CHR-004, 101, 103, 105, 106, 107, 204, 303, 309, 405, 406, 505. Đọc một phần: các hồ sơ, file tông, thế lực và thần binh liên quan tới phát hiện; `build-map.mjs` (phần lớn); template sơ đồ (hàm `fit` và các hàm vẽ nhãn).

**Bốn agent con, theo báo cáo của chúng đều đọc trọn nhóm**

| Nhóm | File |
|---|---|
| 1 | 12 file `weapons/divine/`, 2 file `relationships/` về thần binh, CHR-701 tới 705, CHR-801, lịch sử và địa lý thế giới, 14 file `side-stories/`, divine-weapons |
| 2 | 13 file `factions/`, 2 file `relationships/` về thế lực và sự kiện, `player-progression/`, hệ thống tu luyện, CHR-301 tới 311, CHR-401 tới 406 |
| 3 | CHR-001 tới 004, 101 tới 108, 201 tới 205, 501 tới 506 |
| 4 | CHR-301 tới 311, 401 tới 406, 601 tới 604, `character-relationships` |

**Dè dặt:** nhóm 3 và 4 dùng ít token so với khối lượng file, nên có thể chưa đọc kỹ như báo cáo. 12 hồ sơ kiểm mẫu không cho ra vấn đề nào chúng bỏ sót, nhưng đó chỉ là mẫu.

**Chỉ chạy qua script, không đọc:** `balance-sim.mjs`, `phase-index.mjs`, phần còn lại của template sơ đồ; `graph.json` và `story-map.html` (file sinh tự động).

**Tính độc lập:** reviewer chính chỉ mở `story-review-v5.md` và `F-r2-thu-hep.md` sau khi viết xong 20 vấn đề ở mục 2. Sau khi đọc, không thêm hay bỏ vấn đề nào, không đổi mức; chỉ sửa số dòng, bổ sung bằng chứng ảnh cho 10.1 và đánh dấu hồi quy cho 10.3.

## 7. Đối chiếu với review toàn bộ trước

| Nguồn | Số vấn đề | Đã giải quyết | Một phần | Còn tồn tại |
|---|---|---|---|---|
| [story-review-v5.md](story-review-v5.md) (F vòng 2) | 29 | 29 | 0 | 0 |
| [F-r2-thu-hep.md](phases/F-r2-thu-hep.md) | 7 | 7 | 0 | 0 |

| ID cũ | Trạng thái | Căn cứ ở file hiện tại |
|---|---|---|
| v5 1.1 | Đã giải quyết | WPN-D04:50 và CHR-702:67 ghi cấu trúc cộng minh vào Thập Nhị Cốt Phổ, tách Đỉnh Văn Lục |
| v5 1.2 | Đã giải quyết | SEC-06:41 "Chỉ tông chủ biết"; :65 Thạch Bàn biết sau, qua Thạch Kiên |
| v5 1.3 | Đã giải quyết | CHR-704:30 và FAC-01:46 "đề xướng Cấm Ước" |
| v5 2.1 | Đã giải quyết | CHR-102:88 "Quy Giáp Phản Chấn" |
| v5 2.2, 2.3 | Đã giải quyết | martial-souls:84 "Điêu Phong Liệt"; :99 "Kim Thiềm Bảo Khố" |
| v5 3.1 | Đã giải quyết | FAC-02:50 có đủ bốn mốc 1985, 1990, 1995, 1997.11 |
| v5 4.1 | Đã giải quyết | weapons:180 "hạng 6–8" |
| v5 5.1 | Đã giải quyết | sect-switching:110 dùng "Bạn Của Rừng" |
| v5 6.1 | Đã giải quyết | WE-05:35 "mỗi tông tối đa 20%" |
| v5 7.1 | Đã giải quyết | CHR-201:193 không còn nhắc Ách |
| v5 7.2 | Đã giải quyết | CHR-404:76 "lệ có từ thế kỷ XII HL" |
| v5 7.3, 7.4 | Đã giải quyết | CHR-401:60 và :71 cùng kể một nguồn gốc vết sẹo, đúng thứ tự với Kinh Hồng Nhất Kiếm |
| v5 7.5, 7.6 | Đã giải quyết | CHR-401:74 "được Lâm Tiểu Mãn báo"; :145 bỏ việc giao theo dõi |
| v5 7.7 | Đã giải quyết | CHR-306:57 "mười một người cầm cốt" |
| v5 7.8 | Đã giải quyết | CHR-001:18 "con nuôi ông lão đốn củi" |
| v5 7.9 | Đã giải quyết | CHR-301:136 "Ông chưa từng nói ra" |
| v5 7.10 | Đã giải quyết | CHR-202:112 không còn nhắc Ôn Dư |
| v5 8.1 | Đã giải quyết | SEC-06:146 "không có nhánh riêng" |
| v5 8.2 | Đã giải quyết | CH-07:58, CH-10:119, story-overview:116, SEC-08:145, CHR-308:116 cùng một nội dung |
| v5 8.3 | Đã giải quyết | CH-06:44 và story-overview:115 nói rõ việc trao D01. Hai lỗ hổng khác của cùng nhánh là vấn đề mới: 8.2 và 8.3 của lần này |
| v5 8.4 | Đã giải quyết | story-overview:115 "Lạc Thiên Hành chết trong đó" |
| v5 9.1 | Đã giải quyết | CH-01:54 "có thành cổ dưới cát Tây Lương" |
| v5 9.2 | Đã giải quyết | CH-09:25 có Mạnh Kình, canh vòng ngoài |
| v5 10.1 | Đã giải quyết | Ảnh 1280×800: nhãn sự kiện được rút gọn bằng "…", cột phải nằm trong khung. Hàng ô chương là chỗ khác: 10.1 của lần này |
| v5 10.2 | Đã giải quyết | Ảnh 1280×800: hàng trên cùng nằm dưới thanh lọc, không bị che |
| v5 11.1 | Đã giải quyết | world-time:112 "khoảng 30% … tới một nửa". Lần này 2.1 nêu chuyện khác ở cùng dòng: tuổi tối thiểu |
| F-01 | Đã giải quyết | Đủ 5 chỗ nêu lý do Cơ Huyền tự cầm D08; C286 đã bổ sung |
| F-02 | Đã giải quyết | story-overview:116 có di mệnh D08; CH-07:58 có chuyến vận động chỉ hai người |
| F-03 | Đã giải quyết | CH-06:44 giữ cuộc hẹn hủy hôn; CH-09:52 có chi tiết thay thế |
| F-04 | Đã giải quyết | SEC-06:66 "sau khi Thạch Kiên nói ra"; :68 "chỉ tông chủ được mở" |
| F-05 | Đã giải quyết | Ảnh 1280×800 với trọng tâm CH-10, CHR-002, FAC-02: cột phải đều hiện, nhãn có "…" |
| F-06 | Đã giải quyết | Dòng CHANGELOG 1.32 có đủ ba file ở cột file |
| F-07 | Đã giải quyết | C275 dẫn thêm SEC-06 §6 |

**Nguồn gốc của 20 vấn đề lần này**
- **Hồi quy (1):** 10.3. Bản 1.34 đặt mức thu nhỏ tối thiểu 0,6 cho góc nhìn Cốt truyện để các dòng khỏi đè nhau. Ở khung 500 px, việc đó đẩy tiêu đề cột vào dưới thanh lọc. Tổng thể bản 1.34 vẫn dễ đọc hơn hẳn bản cũ.
- **Bỏ sót khi sửa nhánh giấu thư ở 1.32 và 1.33 (2):** 8.2 và 8.3. Lỗi có từ trước, các lần sửa chưa phủ tới.
- **Các vòng trước chưa thấy (17):** các vấn đề còn lại.

## 8. Gợi ý không bắt buộc

- Thêm vào story-overview §8.3 một cột "Các chương ở giữa thay đổi gì". Hai vòng liên tiếp đều có vấn đề Trung bình ở đúng chỗ này.
- Nhánh giấu thư: nên có một câu nói vì sao Đao Môn vẫn tới buổi tổng động viên dù đã rút khỏi Hội Nghị. Có thể dựa vào chiếu minh oan ở CH-08, vốn dùng hồ sơ năm 1450 của hoàng triều (FAC-01:158).
- CH-10:120 có thể nhắc cái chết của Lạc Thiên Hành cho đủ như story-overview:115.
- Âm Quyển thoát Phần Thư Lệnh vì hai lý do: không ký tên (WPN-D09:53) và bị coi chỉ là nhạc (SEC-09:48). Hai lý do cùng đúng được; gộp thành một câu sẽ rõ hơn.
- Nói rõ khác biệt giữa Dã Tông "không bị cấm hoạt động" (sect-founding:70) và tông bị tước Sắc Phong "mất quyền hoạt động" (FAC-01:77, :88).
- "Khách tượng" ở SEC-04:145 có thể được nhắc trong sect-switching.
- SEC-06:128 kể Thạch Kiên truyền khẩu quyết cho Tần Mặc trước CH-09; chương và hai hồ sơ liên quan chưa nhắc.

## 9. Những gì chưa kiểm được

- **Sơ đồ HTML:** chỉ xem ảnh chụp tĩnh; chưa thử chuột, cảm ứng, kéo hay bộ lọc. Ở khung rất thấp (1280×560), góc nhìn Trọng tâm vẫn để hàng trên cùng dưới thanh lọc. Mã ghi rõ đó là ưu tiên giữ đối tượng trọng tâm trong khung, nên không tính là lỗi.
- **Các đề xuất sửa ở nhóm 10:** chưa chạy thử; cần chụp lại sau khi sửa.
- **Câu thay thế cho các nhánh 8.1 tới 8.4:** là phương án ít thay đổi nhất, có thêm chi tiết mới. Người viết cần duyệt trước khi đưa vào canon.
- **Cân bằng khi chơi thật:** tốc độ tu luyện, kinh tế và hằng số của balance-sim cần chơi thử hoặc mô phỏng dài hạn.
- **Phần script không kiểm:** canon-lint chỉ bắt cách viết cũ khớp mẫu; build-map không kiểm văn xuôi, nhánh lựa chọn, việc ai biết bí mật từ khi nào, điều kiện Xuất Sư và tuổi nhân vật người chơi. 66 dòng "thông tin" là các hồn hoàn không có năm hoặc cảnh giới để so.
- **CHANGELOG trước 1.19:** không đọc.
