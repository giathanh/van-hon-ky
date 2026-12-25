# STORY REVIEW – Nghiệm thu toàn bộ (F vòng 2)

> Reviewer độc lập, không tham gia viết hay sửa bộ tài liệu. Ngày 2026-12-24. Đối tượng: toàn bộ `story/` trừ `reviews/`, trạng thái sau CHANGELOG 1.31. Đường dẫn trong bảng tính từ `story/`.

## 1. Tóm tắt

**Kết quả: 29 vấn đề – Nghiêm trọng 0 · Cao 0 · Trung bình 6 · Thấp 23.** Không có chỗ nào phá luật khóa hay làm đứt chuỗi nhân quả của diễn biến canon. Sáu vấn đề Trung bình thuộc hai loại:

- **Nhánh lựa chọn của người chơi (8.1, 8.2, 8.3):** một nhánh không có trong chương, và hai nhánh có thật nhưng thiếu bước để đi tiếp tới CH-10.
- **Ai biết gì, từ khi nào (1.1, 1.2, 7.1):** cấu trúc cộng minh ghi vào nhầm cuốn sách, bí mật năm 1003 có thêm một người biết, và Ách được nhắc tới trước khi vào Giáo.

**Cách kiểm**
- Đọc trực tiếp luật nền, hệ thống, cốt truyện tổng, dòng thời gian và phần phát triển người chơi; bốn agent con đọc toàn bộ các nhóm file còn lại (mục 5).
- `verify.sh --no-build`: ĐẠT. build-map 190 node, 1928 cạnh, 0 lỗi, 0 cảnh báo; balance-sim 12/12 cấp Thần và 11/11 ở mỗi cấp Thánh, Bảo, Linh; canon-lint 255 quyết định, 0 chỗ sót.
- Script riêng, để ngoài dự án: chuỗi nhân quả của 62 sự kiện, vị trí và tuổi của 50 nhân vật, các đời chủ của 12 thần binh, 221 hồn hoàn, 88 chỗ nhắc "tên + cảnh giới".
- Mở sơ đồ HTML bằng Chrome ở năm bề rộng cửa sổ.
- Mọi trích dẫn trong bảng đều được một script đối chiếu lại nguyên văn và số dòng với file hiện tại.

## 2. Bảng vấn đề

### 0. Nguyên tắc chung

Không có vấn đề.

### 1. Logic thế giới

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 1.1 | Đỉnh Văn Lục bị gán nội dung của Thập Nhị Cốt Phổ | Trung bình | Tri thức nghi thức | `weapons/divine/WPN-D04-thien-cong-dinh.md`:50<br>`characters/historical/CHR-702-cong-da-tu.md`:67<br>`factions/SEC-04-thien-cong-lo-phu.md`:62<br>`factions/SEC-04-thien-cong-lo-phu.md`:121 | (1) "Ông ghi lại cấu trúc cộng minh của 12 cốt vào **Đỉnh Văn Lục**, cuốn sách mà về sau chỉ đại tượng sư được đọc."<br>(2) "Ông ghi **Thập Nhị Cốt Phổ** và **Đỉnh Văn Lục**: 12 cốt được khắc cùng một "tần số""<br>(3) "Thập Nhị Cốt Phổ"<br>(4) "**Thập Nhị Cốt Phổ:** sổ rèn gốc của Công Dã Tử ghi rằng 12 đại cốt không chỉ được chia đều mà còn được **khắc cùng một "tần số"** để cộng minh." | Cấu trúc cộng minh là bí mật nằm trong Cốt Phổ, tới CH-08 Âu Dã Bình mới mở. Đỉnh Văn Lục thì mọi đại tượng sư đều được đọc, và quyết định C204 nói đây là cuốn khác. Theo D04:50 thì cả hội đồng đại tượng sư đã biết sẵn, chứng cứ kỹ thuật ở CH-08 mất ý nghĩa. | Chuẩn: cấu trúc cộng minh chỉ có trong Thập Nhị Cốt Phổ (SEC-04:121, C204). Sửa 2 chỗ. D04:50 → "Ông ghi cấu trúc cộng minh của 12 cốt vào **Thập Nhị Cốt Phổ**, sổ rèn gốc được Lô Phủ giữ kín. **Đỉnh Văn Lục** là cuốn khác, ghi về chiếc đỉnh và phép cân cốt, về sau chỉ đại tượng sư được đọc." CHR-702:67 → "Ông ghi **Thập Nhị Cốt Phổ** (12 cốt được khắc cùng một "tần số", thiết kế như **12 nút của một trận pháp** với Vô Danh Cốt ở trung tâm) và **Đỉnh Văn Lục** (về chiếc đỉnh và phép cân cốt)." Giữ nguyên D04:100, D12:47, CHR-702:99–100. |
| 1.2 | Ai được biết bí mật năm 1003 của Huyền Thuẫn | Trung bình | Bí mật S6 | `factions/SEC-06-huyen-thuan-tong.md`:41<br>`main-story/chapter-07.md`:41<br>`characters/leaders/CHR-306-thach-tran-nhac.md`:126<br>`factions/SEC-06-huyen-thuan-tong.md`:108 | (1) "Chỉ tông chủ và đại trưởng lão biết ô trống tượng trưng cho **chỗ của Vô Danh Cốt**, vật họ được giao giữ rồi đánh mất."<br>(2) "bí mật mà chỉ tông chủ Huyền Thuẫn được biết"<br>(3) "chỉ truyền sự thật cho tông chủ"<br>(4) "Điều thứ chín chỉ tông chủ biết." | Chương 7, hồ sơ Thạch Trấn Nhạc và điều thứ chín đều nói chỉ tông chủ biết; SEC-06:41 thêm đại trưởng lão. Nếu Thạch Bàn đã biết từ trước thì lời trăng trối ở CH-07 không còn là đường duy nhất giữ lại sự thật. | Chuẩn: chỉ tông chủ biết (chương thắng hồ sơ tông). SEC-06:41 → "Chỉ tông chủ biết ô trống tượng trưng cho **chỗ của Vô Danh Cốt**, vật họ được giao giữ rồi đánh mất." SEC-06:65, cột vai trò → "Quyền tông chủ sau HL 1999.09; bảo thủ; biết bí mật qua Thạch Kiên sau khi Trấn Nhạc mất và muốn giữ kín". Đủ 2 chỗ. |
| 1.3 | Tiêu Liệt "chủ trì" Cấm Ước | Thấp | Cấm Ước 1004 | `characters/historical/CHR-704-tieu-liet.md`:30<br>`factions/FAC-01-dai-chieu-hoang-trieu.md`:46<br>`world/world-history.md`:85 | (1) "chủ trì Phần Thư Lệnh và Cấm Ước"<br>(2) "rồi chủ trì Phần Thư Lệnh ([EVT-014](../world/timeline.md)) và Cấm Ước ([EVT-015](../world/timeline.md))."<br>(3) "Tiêu Liệt đề xướng luật cấm tập hợp từ 3 Nguyên Cốt trở lên và đóng dấu Chiêu Thiên Ấn" | Quyết định C126 chốt Tiêu Liệt đề xướng và đóng dấu, Công Dã Minh là chủ nhà. Hai câu tóm tắt còn cách viết cũ; canon-lint không bắt vì câu có chữ chen giữa. | Chuẩn: world-history:85. CHR-704:30 → "ban Phần Thư Lệnh, đề xướng Cấm Ước"; FAC-01:46 → "rồi ban Phần Thư Lệnh ([EVT-014](../world/timeline.md)) và đề xướng Cấm Ước ([EVT-015](../world/timeline.md))." Đủ 2 chỗ; sơ đồ sinh lại bằng build. |

### 2. Nhất quán cảnh giới, võ hồn, hồn hoàn

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 2.1 | Tên hồn kỹ ★ của MS-06 khác hồ sơ Thạch Kiên | Thấp | Hồn kỹ ★ | `characters/supporting/CHR-102-thach-kien.md`:88<br>`systems/martial-souls.md`:90<br>`main-story/chapter-07.md`:35 | (1) "**Vòng 1 · Lăng Giáp Phản Chấn**"<br>(2) "★ *Quy Giáp Phản Chấn*"<br>(3) "Thạch Kiên (R4-T5) dùng Quy Giáp Phản Chấn" | Cùng một hồn kỹ có hai tên; chương dùng "Quy Giáp". | Chuẩn: Quy Giáp Phản Chấn (chương). CHR-102:88 → "**Vòng 1 · Quy Giáp Phản Chấn**". Chỉ 1 chỗ. |
| 2.2 | Hồn kỹ ★ của MS-02 không có trong hồ sơ Lạc Thanh Y | Thấp | Hồn kỹ ★ | `systems/martial-souls.md`:84<br>`characters/protagonists/CHR-002-lac-thanh-y.md`:113 | (1) "Ngân Phong Thập Tam Thức"<br>(2) "**Vòng 3 · Điêu Phong Liệt**" | martial-souls nói ★ là hồn kỹ theo hồn hoàn của chủ nhân; bốn vòng của Thanh Y không có tên này. | Chuẩn: hồ sơ nhân vật. martial-souls:84 → "★ *Điêu Phong Liệt*". Chỉ 1 chỗ. |
| 2.3 | Hồn kỹ ★ của MS-13 không có trong hồ sơ Lệ Thừa Chu | Thấp | Hồn kỹ ★ | `systems/martial-souls.md`:99<br>`characters/antagonists/CHR-202-le-thua-chu.md`:110 | (1) "★ *Kim Thiềm Thôn Bảo*"<br>(2) "Kim Thiềm Bảo Khố" | Sáu vòng của Lệ Thừa Chu không có "Kim Thiềm Thôn Bảo". | Chuẩn: hồ sơ nhân vật. martial-souls:99 → "★ *Kim Thiềm Bảo Khố*". Chỉ 1 chỗ. |

### 3. Cân bằng tông môn

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 3.1 | Mốc Giáo chiêu mộ Lạc Kinh Hồng | Thấp | Lịch sử FAC-02 | `factions/FAC-02-hoan-nguyen-giao.md`:50<br>`characters/antagonists/CHR-201-mac-thanh-hang.md`:101<br>`characters/antagonists/CHR-203-lac-kinh-hong.md`:89<br>`factions/SEC-01-thien-phong-kiem-cac.md`:121 | (1) "**HL 1990 – 1997:** cài Lệ Thừa Chu ([EVT-027](../world/timeline.md)), chiêu mộ Trình Dĩ, liên lạc với Lạc Kinh Hồng, đón Hạ Hầu Tranh"<br>(2) "1985"<br>(3) "1985"<br>(4) "1985" | Ba hồ sơ ghi Kinh Hồng vào Giáo năm 1985; FAC-02 xếp việc này vào giai đoạn 1990 – 1997. | Chuẩn: 1985. FAC-02:50 → "**HL 1985 – 1997:** chiêu mộ Lạc Kinh Hồng (1985), cài Lệ Thừa Chu (1990, [EVT-027](../world/timeline.md)), chiêu mộ Trình Dĩ (1995), đón Hạ Hầu Tranh (1997.11, [EVT-028](../world/timeline.md))." Chỉ 1 chỗ. |

### 4. Cân bằng thần binh, thánh khí

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 4.1 | Hạng của S10 trong câu tóm tắt lệch bảng xếp hạng | Thấp | Cân bằng thánh khí | `systems/weapons.md`:180 | (1) "Một mình: thám hiểm (đấu đơn, truy/thoát hạng 6–9)" | Bảng xếp hạng cùng file (dòng 232, 250, 268) cho S10 đấu đơn 6/8/7 và truy/thoát 8/8/8, không có hạng 9. | Chuẩn: bảng xếp hạng. → "Một mình: thám hiểm (đấu đơn, truy/thoát hạng 6–8)". Chỉ 1 chỗ. |

### 5. Chuyển tông

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 5.1 | "Ước Hữu" dùng cho người chơi | Thấp | Thuật ngữ Thú Đình | `player-progression/sect-switching.md`:110 | (1) "Có thể trở thành "Ước Hữu" danh dự qua SEC-05" | Ước Hữu là hồn thú đã kết ước (sect-development:57, disciple-management:79). Bậc danh vọng cao nhất của người chơi với Thú Đình là "Bạn Của Rừng" (FAC-03:155). | Chuẩn: FAC-03:155. → "Tương tác qua danh vọng Thú Đình, bậc cao nhất "Bạn Của Rừng" ([FAC-03](../factions/FAC-03-mang-hoang-thu-dinh.md)); SEC-05 là đường tăng danh vọng". Chỉ 1 chỗ. |

### 6. Lập tông và vận hành thế lực

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 6.1 | Tỷ lệ đệ tử tán lạc vượt trần thu nhận | Thấp | Tông bị diệt (WE-05) | `side-stories/world-events/WE-05-the-luc-bi-tieu-diet.md`:35<br>`side-stories/world-events/WE-05-the-luc-bi-tieu-diet.md`:67 | (1) "30% gia nhập tông thắng (nếu bị diệt bởi chiến tranh) hoặc tông lân cận"<br>(2) "mỗi tông thu nhận tối đa 20% số đệ tử tán lạc" | Đọc bước 2 thì một tông thắng có thể nhận cả 30%, trong khi trần ở cùng file là 20%. | Chuẩn: trần 20%. Dòng 35 → "30% gia nhập tông thắng (nếu bị diệt bởi chiến tranh) và các tông lân cận, mỗi tông tối đa 20% (Trần lợi ích bên dưới)". Chỉ 1 chỗ. |

### 7. Cốt truyện từng nhân vật

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 7.1 | Mặc Thanh Hằng cân nhắc Ách làm người gánh Hồn Phệ năm 1860 | Trung bình | Tiểu sử CHR-201 | `characters/antagonists/CHR-201-mac-thanh-hang.md`:193<br>`characters/elders/CHR-406-ach.md`:9<br>`characters/elders/CHR-406-ach.md`:81 | (1) "1860: chọn kế vị và gánh Hồn Phệ thay vì để Ách (trung thành nhưng thiếu tầm nhìn) gánh."<br>(2) "born: 1848"<br>(3) "**1889:**" | Năm 1860 Ách 12 tuổi, 29 năm sau mới được Giáo cứu. Lựa chọn quan trọng đầu tiên của phản diện chính dựa trên một người chưa có mặt. | Chuẩn: CHR-406 (sinh 1848, vào Giáo 1889). CHR-201:193 → "1. 1860: chọn kế vị và tự gánh Hồn Phệ của Diệt Hồn Liêm, thay vì để một Tế Tự khác gánh." Đã tìm mọi chỗ có "1860": chỉ 1 chỗ sai. |
| 7.2 | Thời điểm bắt đầu lệ Quốc sư giữ Chiêu Thiên Ấn | Thấp | Chủ D10 | `characters/elders/CHR-404-van-hac.md`:76<br>`weapons/divine/WPN-D10-chieu-thien-an.md`:57 | (1) "Theo truyền thống từ thời Tiêu Liệt, vì hoàng đế thường không đủ R8"<br>(2) "thế kỷ XII" | Tiêu Liệt tự nhận chủ D10; lệ chỉ có từ thế kỷ XII (D10:57, CHR-704:71 "bắt đầu từ các đời sau"). | Chuẩn: D10:57. CHR-404:76 → "Theo lệ có từ thế kỷ XII HL, vì hoàng đế thường không đủ R8" (giữ phần sau). Chỉ 1 chỗ. |
| 7.3 | Kinh Hồng luyện Kinh Hồng Nhất Kiếm từ năm 1962 | Thấp | Kinh Hồng Nhất Kiếm | `characters/elders/CHR-401-ninh-thu-thuy.md`:71<br>`main-story/chapter-06.md`:49 | (1) "đỡ một nhát kiếm mất kiểm soát của Kinh Hồng trong lúc ông luyện Kinh Hồng Nhất Kiếm."<br>(2) "tên người đời gọi tuyệt kỹ *Đoạn Thiên* của hắn" | Kinh Hồng Nhất Kiếm là Đoạn Thiên, hồn kỹ vòng 7 có năm 1990 (CHR-203:90, :114, :116). | Chuẩn: CHR-203. CHR-401:71 → "**1962:** đỡ một nhát kiếm mất kiểm soát của Kinh Hồng trong lúc ông luyện cách dồn toàn bộ kiếm thế vào một nhát, lối đánh về sau thành Kinh Hồng Nhất Kiếm. Vết sẹo ở tay trái là từ đó." Chỉ 1 chỗ. |
| 7.4 | Nguồn gốc vết sẹo của Ninh Thu Thủy | Thấp | Tiểu sử CHR-401 | `characters/elders/CHR-401-ninh-thu-thuy.md`:60<br>`characters/elders/CHR-401-ninh-thu-thuy.md`:71 | (1) "kỷ niệm lần đỡ thay sư huynh Kinh Hồng một nhát kiếm"<br>(2) "đỡ một nhát kiếm mất kiểm soát của Kinh Hồng" | Dòng 60 nói đỡ thay cho Kinh Hồng, dòng 71 nói đỡ nhát kiếm của chính Kinh Hồng. | Chuẩn: dòng 71. Dòng 60 → "kỷ niệm lần đỡ một nhát kiếm mất kiểm soát của sư huynh Kinh Hồng". Chỉ 1 chỗ. |
| 7.5 | Ai phát hiện kiếm đấu bị làm hỏng | Thấp | CH-01 Kiếm Các | `characters/elders/CHR-401-ninh-thu-thuy.md`:74<br>`main-story/chapter-01.md`:52 | (1) "phát hiện có người cố ý làm hỏng kiếm đấu của Thanh Y."<br>(2) "**Lâm Tiểu Mãn** (người quét bậc Kiếm Thê) phát hiện" | Chương ghi Lâm Tiểu Mãn phát hiện; chính CHR-401:145 cũng ghi "nhận tin". | Chuẩn: chapter-01:52. CHR-401:74 → "giám sát thí luyện kế vị ([EVT-102](../../world/timeline.md)); được Lâm Tiểu Mãn báo có người cố ý làm hỏng kiếm đấu của Thanh Y." Chỉ 1 chỗ. |
| 7.6 | Lâm Tiểu Mãn được giao theo dõi | Thấp | CH-01 Kiếm Các | `characters/elders/CHR-401-ninh-thu-thuy.md`:145<br>`main-story/chapter-01.md`:55 | (1) "ngầm giao Lâm Tiểu Mãn đi theo dõi"<br>(2) "**Lâm Tiểu Mãn xin theo.** Không được phép." | Chương nói cậu xin đi và bị từ chối; hồ sơ CHR-501 không có nhiệm vụ theo dõi. | Chuẩn: chapter-01:55. CHR-401:145 → "Giám sát thí luyện, nhận tin kiếm đấu của Thanh Y bị tôi lạnh có chủ ý". Chỉ 1 chỗ. |
| 7.7 | Số người cầm cốt cùng thế hệ Thạch Trấn Nhạc | Thấp | Chủ thần binh | `characters/leaders/CHR-306-thach-tran-nhac.md`:57 | (1) "người sống lâu nhất trong mười hai người cầm cốt thế hệ ông" | Trước 2001 Vô Danh Cốt (D12) không có chủ nên chỉ có mười một người. | Chuẩn: weapon-holders-canon. → "người sống lâu nhất trong mười một người cầm cốt thế hệ ông". Chỉ 1 chỗ. |
| 7.8 | Nghề của cha nuôi Tần Mặc | Thấp | Tiểu sử CHR-001 | `characters/protagonists/CHR-001-tan-mac.md`:18<br>`characters/supporting/CHR-108-khau-ba.md`:72 | (1) "con nuôi thợ săn, bị gọi là phế hồn"<br>(2) "đốn củi" | Khâu Bá đội lốt ông lão đốn củi (CHR-108:19, :72), không phải thợ săn. | Chuẩn: CHR-108. CHR-001:18 → role: "con nuôi ông lão đốn củi, bị gọi là phế hồn". Chỉ 1 chỗ. |
| 7.9 | Lạc Thiên Hành "tự nhận lỗi" ở CH-10 | Thấp | Vụ 1952 | `characters/leaders/CHR-301-lac-thien-hanh.md`:136 | (1) "Đây là lỗi ông tự nhận ở CH-10." | chapter-10 (dòng 52, 99) không có cảnh hay lời tự nhận nào về vụ 1952. | Chuẩn: chapter-10. → "Ông chưa từng nói ra; cái giá là chính ông phải lấy thân chặn kiếm của em trai ở CH-10." Chỉ 1 chỗ. |
| 7.10 | Ôn Dư nhận ra vòng 6 của Lệ Thừa Chu ở CH-08 | Thấp | Chứng cứ Lệ Thừa Chu | `characters/antagonists/CHR-202-le-thua-chu.md`:112 | (1) "Ôn Dư nhận ra điều này ở CH-08." | chapter-08 và hồ sơ CHR-103 không có cảnh này; Ôn Dư không tham gia EVT-123. | Chuẩn: chapter-08. Thay câu cuối bằng: "Hồ sơ vụ án lập sau CH-08 dùng nó làm chứng cứ." Chỉ 1 chỗ. |

### 8. Liên kết tuyến truyện

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 8.1 | Nhánh "không ủng hộ Thạch Kiên ở CH-08" không tồn tại trong chương | Trung bình | Nhánh lựa chọn §8.3 | `factions/SEC-06-huyen-thuan-tong.md`:146<br>`main-story/chapter-08.md`:38 | (1) "nếu người chơi không ủng hộ Thạch Kiên ở CH-08, Thạch Bàn giữ bí mật."<br>(2) "**Lời của Thạch Kiên:** người thừa kế Huyền Thuẫn đứng lên công khai nỗi nhục 1003 (S6)." | Chương 8 cho việc công khai là cố định; story-overview §8.3 và danh sách biến thể ở chapter-10:113–123 không có nhánh này. Người làm game sẽ dựng một nhánh, một mức quan hệ (0, −15) và một sự kiện hậu truyện không có điểm rẽ. Nếu bí mật bị giữ thì Hội Nghị cũng thiếu lời chứng về Vô Danh Cốt. | Chuẩn: story-overview §8.3 + chapter-08. SEC-06:146, thay cả đoạn → "Tuyến Huyền Thuẫn không có nhánh lựa chọn riêng: Thạch Kiên luôn công khai sự thật ở CH-08 ([story-overview §8.3](../main-story/story-overview.md))." Chỉ 1 chỗ. |
| 8.2 | Nhánh "không tin Tô Vấn": anh rời nhóm nhưng CH-08, 09, 10 vẫn cần anh | Trung bình | Nhánh lựa chọn §8.3 | `main-story/chapter-07.md`:58<br>`main-story/story-overview.md`:116<br>`main-story/chapter-09.md`:30<br>`main-story/chapter-08.md`:34<br>`main-story/chapter-10.md`:55 | (1) "Tô Vấn rời nhóm; ở CH-10 Cơ Huyền tự cầm D08 và chết ở vị trí đó"<br>(2) "Không tin: Tô Vấn rời nhóm"<br>(3) "huyết mạch người dẫn (Tô Vấn, họ Mặc)"<br>(4) "Tô Vấn trình tàn quyển Lạc Nhật."<br>(5) "Tô Vấn dẫn đường" | Huyết mạch họ Mặc là một trong ba điều kiện mở Mộng Cảnh ở CH-09, và anh còn kích hoạt trận thoát hiểm (chapter-09:63). Không file nào nói ai làm thay hay anh có quay lại không, nên theo đúng chữ thì nhánh này không đi tiếp được qua CH-09. | Chuẩn đề nghị (không phải viết lại chương nào): anh rời nhóm nhưng vẫn làm phần việc của Thiên Cơ Lâu. chapter-07:58, thêm sau "Tô Vấn rời nhóm" → " và trở về Thiên Cơ Lâu. Anh vẫn trình tàn quyển ở CH-08, mở cửa Mộng Cảnh ở CH-09 và dẫn đường hầm ở CH-10 với tư cách người của Lâu, nhưng liên minh không chấp nhận anh đứng vào vòng cộng minh". Thêm cùng ý, rút gọn, vào story-overview:116, chapter-10:119, SEC-08:145, CHR-308:116. Đủ 5 chỗ. |
| 8.3 | Nhánh "giấu bức thư": không nói Thanh Y nhận chủ D01 thế nào | Trung bình | Nhánh lựa chọn §8.3 | `main-story/chapter-06.md`:44<br>`main-story/chapter-06.md`:47<br>`characters/protagonists/CHR-002-lac-thanh-y.md`:23<br>`main-story/story-overview.md`:115 | (1) "**Biến thể – giấu đi:** quyết đấu diễn ra, không có đình chiến"<br>(2) "Trong buổi lễ công bố tại Vấn Kiếm Đài, khi Lạc Thiên Hành rút **Thiên Phong Kiếm** (D01) ra để thề trước tổ sư"<br>(3) "cha trao nhận chủ Thiên Phong Kiếm ở lễ đình chiến EVT-119"<br>(4) "Giấu: không đình chiến" | Kinh Hồng phản và việc trao D01 đều gắn với lễ công bố và lễ đình chiến; nhánh này không có cả hai. Nghi thức CH-10 vẫn cần Thanh Y cầm D01 đã đồng nhịp, còn Kinh Hồng phải đang ở phía Giáo. | Chuẩn đề nghị: giữ kết quả EVT-118, đổi bối cảnh. chapter-06:44, thêm → "Kinh Hồng vẫn ra tay khi Lạc Thiên Hành rút D01 trong ngày quyết đấu; Lạc Thiên Hành trọng thương và trao nhận chủ D01 cho Thanh Y ngay sau đó, không có lễ đình chiến." story-overview:115, thêm sau "Giấu: không đình chiến" → " (Kinh Hồng vẫn đoạt kiếm hụt, Thanh Y vẫn nhận chủ D01)". Đủ 2 chỗ. |
| 8.4 | CHR-301 dẫn §8.3 cho chi tiết §8.3 không có | Thấp | Nhánh lựa chọn §8.3 | `characters/leaders/CHR-301-lac-thien-hanh.md`:147<br>`main-story/story-overview.md`:115 | (1) "ông chết trong chiến tranh Kiếm – Đao ở hậu truyện ([story-overview §8.3]"<br>(2) "hậu truyện Kiếm – Đao chiến tranh" | Bảng §8.3 và chapter-10 chỉ ghi có chiến tranh, không ghi cái chết của Lạc Thiên Hành. | Chuẩn đề nghị: giữ chi tiết ở CHR-301. story-overview:115, cuối ô → "hậu truyện Kiếm – Đao chiến tranh, Lạc Thiên Hành chết trong đó". Chỉ 1 chỗ. |

### 9. Logic sự kiện

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 9.1 | Tin đồn "thành cổ lộ ra" có trước khi thành lộ ra | Thấp | Lạc Nhật Cổ Thành | `main-story/chapter-01.md`:54<br>`main-story/chapter-02.md`:36 | (1) "tin đồn "thành cổ lộ ra dưới cát Tây Lương""<br>(2) "bão cát Hồn Triều thổi bay một lớp sa mạc ở Xích Sa, để lộ những mái vòm của **Lạc Nhật Cổ Thành**" | Hội đồng ở CH-01 họp tháng 3/1998; thành chỉ lộ ra tháng 5/1998 (EVT-106). | Chuẩn: EVT-106. chapter-01:54 → tin đồn "có thành cổ dưới cát Tây Lương" (khớp SEC-01:133). Chỉ 1 chỗ. |
| 9.2 | Danh sách nhân vật CH-09 thiếu Mạnh Kình | Thấp | Nhân vật CH-09 | `main-story/chapter-09.md`:25<br>`main-story/chapter-09.md`:30 | (1) "Phần phụ: [Lạc Thanh Y](../characters/protagonists/CHR-002-lac-thanh-y.md), [Tiêu Chiêu Nguyệt](../characters/protagonists/CHR-004-tieu-chieu-nguyet.md)."<br>(2) "Mạnh Kình dẫn một đội nhỏ Thương Tông canh ngoài vòng di chỉ." | Frontmatter có CHR-107 và phân cảnh 1 có anh, danh sách §3 thì không. | Chuẩn: phân cảnh 1. Dòng 25, sau Bạch Uyên thêm "[Mạnh Kình](../characters/supporting/CHR-107-manh-kinh.md) (canh vòng ngoài),". Chỉ 1 chỗ. |

### 10. Sơ đồ HTML

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 10.1 | Nhãn sự kiện ở góc nhìn Trọng tâm bị cắt mép phải khi cửa sổ hẹp | Thấp | Sơ đồ HTML | `tools/story-map.template.html`:612 | (1) "chừa ~200px bên trái cho nhãn cột trái và ~380px bên phải cho nhãn sự kiện" | Ở 1400×900 và 1280×800, cột "SỰ KIỆN THAM GIA" bị cắt; ở 1280 chỉ còn thấy ngày. Sàn `Math.max(0.6, …)` làm khoảng 380 px không được giữ. 1920×1080 hiển thị đủ. | Khi `(W-FL-FR)/(xr-xl) < 0.6`, rút gọn nhãn sự kiện theo chỗ còn lại (thêm "…", tên đủ ở tooltip) hoặc tự thu bảng chi tiết khi cửa sổ dưới 1500 px. Sửa trong hàm `fit()` và chỗ vẽ nhãn, rồi sinh lại sơ đồ. |
| 10.2 | Hàng trên cùng ở góc nhìn Trọng tâm nằm dưới thanh lọc | Thấp | Sơ đồ HTML | `tools/story-map.template.html`:615 | (1) "if(k2<target.k&&v!=='focus') target.k=k2;" | Ở 1280×800, hàng CH-01…CH-10 và các nhãn thần binh trên cùng bị thanh lọc che, vì góc nhìn này không thu nhỏ theo chiều cao và chỉ dời xuống nửa chiều cao thanh. | Trong `fit()`, với `v==='focus'` và `k2<target.k`: canh mép trên, `target.y = y0 + (H/2 - barH)/target.k` thay cho phép trừ `barH/2/target.k`; phần dưới thì kéo để xem. Sinh lại sơ đồ. |

### 11. Khả năng mở rộng

| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| 11.1 | Lợi ích Truyền Thừa của nhân vật tự tạo thứ hai | Thấp | Thời gian chơi | `player-progression/world-time.md`:112<br>`player-progression/character-switching.md`:71 | (1) "Nhân vật tự tạo thứ hai có Truyền Thừa ×2 ([character-switching §6](character-switching.md)), nhanh hơn khoảng một nửa"<br>(2) "Khi đạt `Rmax − 1`, thưởng Truyền Thừa tắt." | Nếu nhân vật cao nhất ở R6 thì chỉ R1–R4 được ×2: tổng 495 tháng còn khoảng 346, tức nhanh khoảng 30%. Chỉ khi Rmax ≥ R7 mới được khoảng một nửa. | Chuẩn: character-switching §6. world-time:112 → "nhanh hơn khoảng 30% (nhân vật cao nhất ở R6) tới một nửa (từ R7)". Chỉ 1 chỗ. |

## 3. Đánh giá theo từng tiêu chí

| # | Tiêu chí | Đánh giá |
|---|---|---|
| 0 | Nguyên tắc chung | Đạt, không có vấn đề. ID, frontmatter và registry khớp nhau theo script. |
| 1 | Logic thế giới | Tốt. Luật nhận chủ, Cấm Ước và Tân Ước giữ đúng từ năm 1003 tới CH-10. Hai chỗ lệch là về người nắm tri thức (1.1, 1.2). |
| 2 | Nhất quán cảnh giới | Tốt. Mọi cảnh giới nhắc trong văn bản nằm trong khoảng của nhân vật. Chỉ lệch ba tên hồn kỹ ★. |
| 3 | Cân bằng tông môn | Đạt. Chỉ lệch một mốc lịch sử của Giáo (3.1). |
| 4 | Cân bằng thần binh cùng cấp | Đạt theo mô hình của dự án. Một câu tóm tắt lệch bảng xếp hạng (4.1). |
| 5 | Chuyển tông | Đạt. Một thuật ngữ dùng sai đối tượng (5.1). |
| 6 | Lập tông | Đạt. Các ngưỡng tính lại đều khớp; một tỷ lệ ở WE-05 vượt trần của chính file (6.1). |
| 7 | Cốt truyện từng nhân vật | Tốt, nhưng nhiều vấn đề nhất (10). Các lỗi nằm ở hồ sơ, không nằm ở chương; bốn trong số đó ở hồ sơ Ninh Thu Thủy. |
| 8 | Liên kết tuyến truyện | Diễn biến canon chặt. Phần yếu là các nhánh ở story-overview §8.3: chúng ghi hệ quả ở cuối nhưng chưa ghi các chương ở giữa thay đổi ra sao. |
| 9 | Logic sự kiện | Tốt. Mọi sự kiện đều dẫn tới EVT-129, không có sự kiện mồ côi. Hai chỗ lệch nhỏ. |
| 10 | Sơ đồ HTML | Dữ liệu khớp nguồn. Bố cục đủ ở 1920×1080, bị cắt hoặc che ở cửa sổ từ khoảng 1400 px trở xuống. |
| 11 | Khả năng mở rộng | Tốt. Một ước lượng thời gian chơi quá lạc quan (11.1). |

## 4. Điểm mạnh

- **Chuỗi nhân quả liền mạch.** Cả 61 sự kiện còn lại đều là nguyên nhân trực tiếp hoặc gián tiếp của EVT-129.
- **Thần binh có lịch sử khép kín.** Ở cả 12 thần binh, không có hai người cùng nhận chủ một cốt trong cùng thời gian. D10 giai đoạn 1998–2000 có hai tên vì Lệ Thừa Chu chỉ chiếm giữ, còn Vân Hạc vẫn là người nhận chủ.
- **Các con số tính lại đều khớp:** thọ của Vô Tướng, 53 mốc thành tựu tông, tổn thất niên hạn khi Hiến Hoàn, các khoảng cách 996, 998 và 1 480 năm.
- **Phẩm hồn hoàn khớp niên hạn ở cả 221 vòng.** Chỉ vòng 2 của Tần Mặc vượt mức an toàn, và truyện có giải thích.
- **Các sửa ở 1.30 và 1.31 không gây mâu thuẫn mới.**

## 5. Độ phủ

**Reviewer chính đọc toàn bộ:** đặc tả `soul-land-worldbuilder.md`; `canon-decisions.md`; `README.md`, `registry.md`; `world/`, `systems/`, `player-progression/`; `story-overview.md`, `story-timeline.md`; CHANGELOG các mục 1.19, 1.22, 1.24, 1.25, 1.27, 1.29, 1.30, 1.31; `verify.sh`, `canon-lint.mjs`, `preview.mjs`.

**Reviewer chính đọc một phần:** CH-02 và CH-04 tới CH-10; mã của `build-map.mjs`; `story-map.template.html`; hồ sơ nhân vật, tông môn và thần binh (các đoạn liên quan tới phát hiện).

**Bốn agent con đọc toàn bộ theo nhóm** (theo báo cáo của chúng)

| Nhóm | File |
|---|---|
| A | `world/`, `systems/`, 12 file `weapons/divine/`, 4 file `relationships/` |
| B | 12 file `main-story/`, CHR-001 tới 004, 201 tới 205, 701 tới 705, 801 |
| C | CHR-101 tới 108, 301 tới 311, 401 tới 406, 501 tới 506, 601 tới 604; `character-relationships`; mười chương |
| D | 13 file `factions/`, `player-progression/`, 14 file `side-stories/`, README, registry (dòng dài bị cắt ở 800–900 ký tự) |

Gộp lại, mọi file nội dung trong phạm vi có ít nhất một người đọc hết, trừ các phần nêu ở mục 8.

**Tính độc lập:** hai agent con có chạm nhẹ vào `reviews/phases/` khi tìm kiếm. Một lệnh của B chỉ in ra tên file `P2-review.md`; một lệnh của C in ra ba dòng của `P5-review.md`. Nội dung đó không được dùng. Reviewer chính chỉ mở `story-review-v4.md` và `F-r1-thu-hep.md` sau khi viết xong mục 2.

**Script của dự án không kiểm được:** nội dung văn xuôi (ai biết bí mật nào, nhánh có trong chương không), tên hồn kỹ ★ so với hồ sơ, năm nhắc trong văn xuôi về nhân vật khác, và bố cục sơ đồ. Phần lớn vấn đề lần này nằm ở các vùng đó.

## 6. Đối chiếu với review trước

Đối chiếu 23 vấn đề của [story-review-v4.md](story-review-v4.md) và 4 vấn đề của [F-r1-thu-hep.md](phases/F-r1-thu-hep.md) với file hiện tại, bằng cách tìm lại câu cũ và đọc câu thay thế.

| Nguồn | Số vấn đề | Đã giải quyết | Một phần | Còn tồn tại | Hồi quy |
|---|---|---|---|---|---|
| v4 | 23 | 23 | 0 | 0 | 0 |
| F-r1 thu hẹp | 4 | 4 | 0 | 0 | 0 |

| ID cũ | Trạng thái | Căn cứ hiện tại |
|---|---|---|
| v4 0.1 | Đã giải quyết | CHR-405:5, :19 ghi "Đại Ước Lão"; câu cũ không còn |
| v4 0.2 | Đã giải quyết | registry:3 liệt kê đủ các cột |
| v4 7.1 | Đã giải quyết | CHR-103:37 "ngờ … nhưng không dám nói ra"; :76 "giữ im lặng" |
| v4 7.2 | Đã giải quyết | CHR-002:167 bỏ mục "đứng chắn trước cha" |
| v4 7.3 | Đã giải quyết | CH-07:38 có câu nói với Thạch Kiên |
| v4 7.4 | Đã giải quyết | CHR-201:75 "chưa tới mười năm" |
| v4 7.5 | Đã giải quyết | CHR-504:73 "Ách không nói rằng "về nhà" nghĩa là hợp nhất" |
| v4 7.6 | Đã giải quyết | CHR-104:26 "đệ tử thân truyền"; câu cũ không còn |
| v4 7.7 | Đã giải quyết | CHR-104:71 "Năm 1985 cô Khai Hồn" |
| v4 7.8 | Đã giải quyết | CHR-202:86–88 đúng thứ tự 1995, 1996, 1997 |
| v4 7.9 | Đã giải quyết | CHR-107:111–112 đúng thứ tự CH-08, CH-09 |
| v4 7.10 | Đã giải quyết | CHR-406:164 có CH-02; CHR-703:125 có CH-07 |
| v4 8.1 | Đã giải quyết | CH-05:73 và CHR-004:189 có Thanh Giác Lộc Vương |
| v4 8.2 | Đã giải quyết | CH-03:25 dẫn tàn niệm Mặc Lan; không còn "bích họa" |
| v4 8.3 | Đã giải quyết | story-overview:119 có nhánh bỏ qua cảnh ký ức |
| v4 8.4 | Đã giải quyết | CH-09 không còn "tổng động viên" ở bảng góc nhìn |
| v4 8.5 | Đã giải quyết | CHR-705:124 tách EVT-117 và EVT-119 |
| v4 9.1 | Đã giải quyết | CH-04:45 "hẹn Giáo trợ lực cho chính biến", Giáo "chưa vội bắt" |
| v4 9.2 | Đã giải quyết | timeline:113 "1999.05 → 2001.01" |
| v4 9.3 | Đã giải quyết | WPN-D08:54 và CHR-101:125 ghi kể riêng ba người |
| v4 10.1 | Đã giải quyết | README:273 ghi sáu trường của nhân vật |
| v4 10.2 | Đã giải quyết | build-map:706 bỏ điều kiện độ dài |
| v4 11.1 | Đã giải quyết | WE-01:9 có LOC-01 và LOC-15 |
| F-01 | Đã giải quyết | SEC-08:139 "kể riêng gốc Thái Hằng" |
| F-02 | Đã giải quyết | C268 có mốc 2000.04 |
| F-03 | Đã giải quyết | C272 dẫn CHR-504 §8 |
| F-04 | Đã giải quyết | C269 dùng mẫu mới, bắt được câu có link |

Cả 29 vấn đề ở mục 2 đều là chỗ các vòng trước chưa thấy, không phải do lần sửa trước gây ra. Hai chỗ liên quan tới việc sửa cũ nhưng là **bỏ sót**: 1.3 (quyết định C126 chưa phủ hai câu tóm tắt) và 8.1 (bản 1.25 sửa con số trong câu mà không đối chiếu nhánh với chương).

## 7. Gợi ý không bắt buộc

- Trong story-overview §8.3, thêm cột "Các chương ở giữa thay đổi gì" để tránh lặp lại lỗi loại 8.2 và 8.3.
- build-map có thể so tên ★ ở `martial-souls.md` với tên hồn kỹ trong hồ sơ của chủ nhân.
- build-map có thể báo khi văn bản có cụm "Nhánh lựa chọn" mà không dẫn tới §8.3.
- Mở rộng mẫu canon-lint của C126 để bắt `chủ trì[^|]{0,80}Cấm Ước`.
- CH-02 cho thấy một dáng người giống Hạ Hầu Tranh, còn hồ sơ CHR-204 không nhắc tới. Nếu chủ ý là gợi trước thì nên thêm một dòng vào hồ sơ.

## 8. Những gì chưa kiểm được

- **Sơ đồ HTML:** chỉ xem góc nhìn Trọng tâm mặc định ở 390, 1280, 1400, 1600 và 1920 px. Chưa thử chuột, cảm ứng, bộ lọc hay các góc nhìn khác.
- **Đề xuất 10.1 và 10.2:** chưa chạy thử; cần xem lại trên trình duyệt sau khi sửa.
- **Mã công cụ:** `balance-sim.mjs` chỉ chạy, không đọc; `build-map.mjs` và template chỉ đọc một phần.
- **CHANGELOG:** các bản 1.20, 1.21, 1.23, 1.26 và 1.28 chỉ đọc phần đầu; các bản trước 1.19 không đọc.
- **Cân bằng khi chơi thật:** kinh tế, tốc độ tu luyện và hằng số của balance-sim cần chơi thử hoặc mô phỏng dài hạn.
