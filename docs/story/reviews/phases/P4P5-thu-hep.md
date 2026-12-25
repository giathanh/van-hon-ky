# Review thu hẹp – lô P4P5 (CHANGELOG 1.20 → 1.21.4)

Đường dẫn trong báo cáo tính từ `story/`. Số dòng theo bản hiện tại. ID ở §2 đánh số mới cho vòng này; ID của bảng review gốc luôn ghi kèm chữ "gốc".

## 1. Tóm tắt

- **Đã kiểm:** 108/108 thay đổi của mười dòng CHANGELOG: P4 có 61 (1.20: 13 · 1.20.1: 9 · 1.20.2: 11 · 1.20.3: 15 · 1.20.4: 13), P5 có 47 (1.21: 3 · 1.21.1: 12 · 1.21.2: 12 · 1.21.3: 13 · 1.21.4: 7). Mục ghép (P4-16/P5-03, P4-23/P5-37, P5-02/26) tính là một.
- **Chia việc:** ba agent con chỉ đọc, chia theo nhóm dòng CHANGELOG (1.20–1.20.2; 1.20.3–1.20.4; 1.21–1.21.4). Tôi đọc trọn CH-01 → CH-08, các phần liên quan của CH-09 và CH-10, rồi mở lại từng trích dẫn trước khi đưa vào bảng.
- **`verify.sh --no-build`:** đạt (build-map 0 lỗi, balance-sim 12/12, canon-lint 187 quyết định, 0 chỗ cũ).
- **Vấn đề:** 0 Nghiêm trọng · 0 Cao · **2 Trung bình** · **18 Thấp** (P4: 1 Trung bình, 13 Thấp; P5: 1 Trung bình, 5 Thấp).
- **Sửa ngược giai đoạn đã khóa:** không có. Theo giờ sửa file, không file nào trong `systems/`, `world/world-rules.md`, `world/world-history.md` bị đụng tới, và mọi file bị sửa đều được nêu ở cột mô tả của CHANGELOG (trừ các file `relationships/` do công cụ sinh lại và file của main).
- **Đoạn mới viết** (Sương Khẩu ở CH-01; Cổ Hoàn ở CH-03; CH-05 phân cảnh 2, 4, 6; CH-06 phân cảnh 3–5): khớp CH-08 → CH-10. Chỗ hổng đáng kể duy nhất là một ngày đêm ở Lạc Nhật (P4-01).

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P4-01 | Hấp thụ Cổ Hoàn nay mất trọn một ngày đêm (P4-21 gốc), nhưng chương không nói Ách làm gì trong thời gian ấy. Tần Mặc ngồi yên, chỉ có hai người R3–R4 giữ cửa, trong khi Ách (R8) ở cùng tòa thành và bắt cậu là mục tiêu của Giáo. Cũng không rõ trận bàn giữ được bao lâu, vì sao Ách có cả ngày mà chỉ lấy nửa thư khố, và Thanh Y giành nửa kia lúc nào khi đang giữ cửa | Trung bình | Cốt truyện, logic; sửa sinh vấn đề mới | Một ngày đêm ở Lạc Nhật | main-story/chapter-03.md:42, :48, :53 ↔ :66 | :42 «kích hoạt một trận bàn dùng một lần … để chia cắt chiến trường. Ách không truy đuổi nhóm trẻ mà ưu tiên cướp thư khố.» · :48 «thiền định hấp thụ suốt một ngày đêm, trong lúc Thanh Y và Liệt … giữ cửa thiền thất trước Hắc Y Vệ» · :53 «Thư khố bị Ách lấy mất một nửa. Nửa còn lại do Tô Vấn và Thanh Y giành được» ↔ :66 «bắt Tần Mặc nếu có cơ hội» | **:42** → «**Ách.** Tế Tự Ách xuất hiện ở tầng sâu nhất, nơi đặt thư khố. Tô Vấn kích hoạt một trận bàn dùng một lần do Khôn Tọa của Lâu khắc sẵn, chia đôi tầng sâu trong một ngày đêm: Ách và nửa thư khố ở một bên, nhóm trẻ và nửa còn lại ở bên kia. Phá trận bằng sức mạnh sẽ làm sập thư khố, nên Ách không truy đuổi nhóm trẻ mà ưu tiên cướp phần sách bên phía hắn.» **:48** (gộp cả P4-03) → «Tần Mặc thiền định hấp thụ suốt một ngày đêm, trong lúc Thanh Y và Liệt, lần đầu tiên, **tự chọn đứng cùng một phía** (ở Vạn Tượng họ chỉ bị cuốn vào cùng một trận), giữ cửa thiền thất trước toán Hắc Y Vệ còn kẹt ở bên này trận. Cả hai đều không muốn thừa nhận điều đó.» **:53**, hai câu đầu → «Khi Tần Mặc tỉnh lại thì trận cũng tan, và Ách đã rút cùng nửa thư khố bên phía hắn. Nửa còn lại do Tô Vấn và Thanh Y giành được, gồm những trang chép tay về **Thập Nhị Cộng Minh**:». Giữ nguyên :66, :97, :98 |
| P4-02 | Vòng nghìn năm được hấp thụ trong một ngày, còn bảng thời gian dành mức 1 ngày cho vòng trăm năm và lấy ví dụ 3 ngày cho vòng nghìn năm. C162 chỉ dựa trên soul-rings §5, chưa đối chiếu bảng này | Thấp | Luật, số liệu | Thời gian hấp thụ | main-story/chapter-02.md:37; main-story/chapter-03.md:48 ↔ player-progression/world-time.md:13, :24; systems/soul-rings.md:92 | CH-02 «**Sa Hạt 1 800 năm** … thiền định một ngày đêm giữa bão cát» · CH-03 (Cổ Hoàn 1 000 năm) «suốt một ngày đêm» ↔ world-time:13 «1 (trăm năm) … 7 (vạn năm trở lên)», :24 «một chuyến săn hoàn nghìn năm (4 + 3 ngày hấp thụ)»; soul-rings:92 «Thiền định 1–7 ngày (vòng càng cao càng lâu)» | Giữ C162 và hai chương. **world-time.md:13**, ô Ghi chú đang trống → «Mức thường gặp theo niên hạn. Mức tối thiểu của mọi vòng là 1 ngày ([soul-rings §5](../systems/soul-rings.md)), như các cảnh hấp thụ ở CH-02 và CH-03». Main thêm world-time.md vào cột nguồn của C162 |
| P4-03 | "Lần đầu đứng cùng một phía" ở CH-03 trái với CH-02, nơi hai người đã cùng chống Hắc Y Vệ hai tháng trước. P4-01 gốc vừa chép câu này sang SEC-02, P4-41 gốc vừa ghi việc cùng chống ở SEC-01 | Thấp | Nhất quán liên file | Thanh Y – Liệt | main-story/chapter-03.md:48; factions/SEC-02-huyet-nham-dao-mon.md:135 ↔ main-story/chapter-02.md:50; factions/SEC-01-thien-phong-kiem-cac.md:134 | «Liệt và Thanh Y lần đầu đứng cùng một phía.» ↔ CH-02 «Lần đầu tiên bốn nhân vật chính chiến đấu cùng nhau»; SEC-01 «rồi cùng chống Hắc Y Vệ» | **chapter-03:48** → câu đã gộp ở P4-01. **SEC-02:135** → «Liệt và Thanh Y lần đầu tự chọn đứng cùng một phía.» Giữ nguyên chapter-02:50, SEC-01:134 |
| P4-04 | Vệ Tuyết lần theo dấu chân của một linh miêu đi không lún tuyết và đang dùng thuật xóa dấu vết. Cậu đột phá trong khe băng nhưng được tìm thấy ở rìa rừng mà không có câu nối | Thấp | Logic | Tìm thấy Tần Mặc | main-story/chapter-01.md:47 ↔ :46; characters/supporting/CHR-106-bach-uyen.md:63, :87 | «cô lần theo dấu chân linh miêu và tìm thấy Tần Mặc ở rìa rừng» ↔ :46 «dùng Tuyết Ảnh Ẩn che khe băng … đột phá R2-T1 ngay tại đó»; CHR-106:63 «tuyết dưới chân không lún», :87 «xóa dấu vết và hồn khí trong bán kính 30 trượng» | **chapter-01:47** → «một ngày đêm sau, cô lần theo hàng dấu chân linh miêu mà Bạch Uyên cố ý để lại và tìm thấy Tần Mặc ở rìa rừng, nơi bà đã đưa cậu lên khỏi khe băng.» Giữ nguyên CHR-503:69, CHR-106:63, :87, :112, CHR-107:108 |
| P4-05 | Thứ tự đêm chính biến: chương đặt "sáng hôm sau" trước cuộc chạy trốn; các hồ sơ (trong đó CHR-601:68 vừa sửa theo P4-51 gốc) đặt cuộc chạy trốn ngay trong đêm 12/12 | Thấp | Dòng thời gian | Chính biến | main-story/chapter-04.md:53 ↔ :54–57; characters/npcs/CHR-601-phung-chuong-quay.md:68, :69; characters/elders/CHR-404-van-hac.md:133 | CH-04:53 «Đêm 12/12, hoàng đế băng hà. Sáng hôm sau, Lệ Thừa Chu công bố…», sau đó mới tới cấm trận, phá vây, đường hầm ↔ CHR-601 «Đêm chính biến, ông mở đường hầm», «vẫn mở đường hầm đêm 12/12»; CHR-404 «cứu nhóm … thay vì ở lại bảo vệ hoàng đế đang hấp hối» | **chapter-04:53** → «1. Đêm 12/12, hoàng đế băng hà và chính biến nổ ra ngay trong đêm (mục 2–5). Sáng hôm sau, khi nhóm đã ra khỏi thành, Lệ Thừa Chu công bố "công chúa lén vào cung đầu độc phụ hoàng", lấy hương lan trong thuốc làm chứng cứ giả.» Giữ nguyên CHR-601:68–69, CHR-404:133, CHR-310:143 |
| P4-06 | Câu mới về D12 nói ngoài Huyền Thuẫn và Giáo thì EVT-112 là dấu hiệu đầu tiên và không ai trong nhóm biết gì tới CH-07. Nhưng Thiên Cơ Lâu và Tô Vấn đã ngờ từ CH-03 | Thấp | Nhất quán liên file | Lộ bí mật D12 | weapons/divine/WPN-D12-vo-danh-cot.md:53; factions/SEC-06-huyen-thuan-tong.md:139 ↔ characters/supporting/CHR-101-to-van.md:119, :145; main-story/chapter-07.md:30 | WPN-D12 «dấu hiệu đầu tiên sau 995 năm, với người ngoài Huyền Thuẫn Tông … và Hoàn Nguyên Giáo, rằng D12 còn tồn tại» · SEC-06 «Không ai trong nhóm biết đó là Trấn Nhạc Sơn và Vô Danh Cốt cho tới CH-07» ↔ CHR-101:119 «Từ CH-03 hắn đã đoán Tần Mặc có liên hệ với Vô Danh Cốt và báo về Lâu», :145 «Nói thật với Tần Mặc về nghi ngờ Vô Danh Cốt (cuối CH-04)» | **WPN-D12:53**, câu cuối → «Khi ấy cậu chưa hiểu mình thấy gì. Ngoài Huyền Thuẫn Tông (biết qua ô vân thứ 13 của thuẫn) và Hoàn Nguyên Giáo, chỉ Thiên Cơ Lâu ngờ D12 còn đó, từ sau Lạc Nhật (CH-03); vì sao cốt rơi xuống vực thì tới [CH-07](../../main-story/chapter-07.md) mới được nói ra.» **SEC-06:139**, câu 2 → «Lúc ấy không ai trong nhóm hiểu cảnh này; Tô Vấn mới chỉ ngờ Tần Mặc có liên hệ với Vô Danh Cốt. Tới CH-07 họ mới biết ngọn núi là Trấn Nhạc Sơn và chính Huyền Thuẫn đã để mất cốt». Giữ nguyên CHR-101:119, :145, chapter-07:30 |
| P4-07 | EVT-106 và EVT-111 đã thêm vào `events` nhưng mục sự kiện (§18) của tám hồ sơ chưa có mốc hoặc chưa có mã | Thấp | Đồng bộ dữ liệu | §18 ↔ `events` (P4-19, P4-58 gốc) | characters/protagonists/CHR-001-tan-mac.md:158; characters/protagonists/CHR-002-lac-thanh-y.md:142; characters/protagonists/CHR-003-ha-hau-liet.md:138; characters/supporting/CHR-106-bach-uyen.md:113; characters/supporting/CHR-107-manh-kinh.md:109; characters/disciples/CHR-502-sa-lam.md:111; characters/leaders/CHR-301-lac-thien-hanh.md:141; characters/leaders/CHR-303-manh-han-suong.md:136 ↔ world/timeline.md:42, :47 | CHR-001 nhảy từ EVT-105 sang EVT-109/110; CHR-002 từ EVT-102 sang EVT-109; CHR-003 từ EVT-103 sang EVT-108; CHR-502 «EVT-103 · EVT-109»; CHR-301 «1998.03 thí luyện … · 1999.06 chân tướng Huyết Sa»; CHR-106, CHR-107 ghi «CH-02:»; CHR-303 «1998.10 trì hoãn Chiếu Thập Nhị Quy Triều» không có mã | **CHR-001**, chèn sau :158 → «- **EVT-106 Băng Tuyền Bí Cảnh:** theo lời gọi của Hoàn Ấn gặp lại Bạch Uyên; dùng Băng Tuyền Linh Nhũ, từ R2-T1 lên R2-T7.» **CHR-002**, sau :142 → «- **EVT-106:** dẫn đội Kiếm Các tới rìa Lạc Nhật Cổ Thành vừa lộ ra, nhưng không vào được vì thiếu lệnh bài mặt trời khuyết.» **CHR-003**, sau :138 → «- **EVT-106:** cùng Sa Lâm truy Tranh qua Xích Sa khi Lạc Nhật Cổ Thành lộ ra; hấp thụ Sa Hạt 1 800 năm, lên R4-T1.» **CHR-106:113**, **CHR-107:109**: «**CH-02:**» → «**EVT-106 (CH-02):**». **CHR-502:111**: chèn «[EVT-106](../../world/timeline.md) · » trước EVT-109. **CHR-301:141**: chèn sau mốc 1998.03 «1998.10 từ chối khéo Chiếu Thập Nhị Quy Triều ([EVT-111](../../world/timeline.md)) · ». **CHR-303:136** → «1998.10 trì hoãn Chiếu Thập Nhị Quy Triều ([EVT-111](../../world/timeline.md))» |
| P4-08 | Cột Nhân vật ở story-timeline chỉ cập nhật cho EVT-106; EVT-108 và EVT-111 vẫn theo participants cũ | Thấp | Đồng bộ dữ liệu | Cột Nhân vật (P4-18, P4-58 gốc) | main-story/story-timeline.md:38, :43 ↔ world/timeline.md:44, :47 | :38 «4 nhân vật chính, Tô Vấn, Mạnh Kình» ↔ timeline:44 còn có CHR-503, CHR-602, CHR-506, FAC-02 · :43 «Lệ Thừa Chu, hoàng đế» / «Chiếu Thập Nhị Quy Triều.» ↔ timeline:47 còn có CHR-301, CHR-303, SEC-01 → SEC-06 | **:38** cột Nhân vật → «4 nhân vật chính, Tô Vấn, Mạnh Kình, Vệ Tuyết, Mã Lục, Tiểu Hồ, Giáo»; Diễn biến, sau «bạc quốc khố.» thêm «Hắc Y Vệ tập kích để cướp lệnh bài mặt trời khuyết; Tiểu Hồ dẫn nhóm thoát qua mái nhà.» **:43** cột Nhân vật → «Lệ Thừa Chu, hoàng đế, Lạc Thiên Hành, Mạnh Hàn Sương, sáu tông SEC-01 → SEC-06»; Diễn biến → «Chiếu Thập Nhị Quy Triều. Kiếm Các, Huyền Thuẫn, Ngự Thú Cốc từ chối khéo; Đao Môn thách thức; Thương Tông xin hoãn; Lô Phủ viện dẫn trung lập.» |
| P4-09 | Bốn tông được thêm EVT-111 nhưng bảng tuyến theo chương không kể việc họ đáp chiếu; §11 của CH-04 thiếu ba tông | Thấp | Đồng bộ dữ liệu | EVT-111 (P4-58 gốc) | main-story/chapter-04.md:95; factions/SEC-01-thien-phong-kiem-cac.md:135; factions/SEC-02-huyet-nham-dao-mon.md:135; factions/SEC-05-van-linh-ngu-thu-coc.md:133; factions/SEC-06-huyen-thuan-tong.md:139 ↔ main-story/chapter-04.md:9, :31 | CH-04:95 «SEC-03 (dao động), SEC-01/SEC-02 (phản ứng chiếu chỉ)» ↔ :31 kể cả Huyền Thuẫn, Ngự Thú Cốc, Lô Phủ. SEC-01 và SEC-02 có CH-04 trong `chapters` nhưng bảng nhảy từ CH-03 sang «(giữa CH-04 – CH-05)»; SEC-05, SEC-06 có hàng CH-04 nhưng không nhắc chiếu chỉ | **chapter-04:95** → «SEC-03 (dao động), SEC-01/SEC-02/SEC-04/SEC-05/SEC-06 (phản ứng chiếu chỉ).» **SEC-01**, chèn sau :135 → «\| [CH-04](../main-story/chapter-04.md) \| Thanh Y về báo tin nội gián. Lạc Thiên Hành từ chối khéo Chiếu Thập Nhị Quy Triều ([EVT-111](../world/timeline.md)) \| Hoàng triều \|». **SEC-02**, chèn sau :135 → «\| [CH-04](../main-story/chapter-04.md) \| Đao Môn đáp Chiếu Thập Nhị Quy Triều bằng thư thách thức ([EVT-111](../world/timeline.md)). Liệt truy Tranh tới Chiêu Kinh, chặn hậu cho nhóm trong chính biến, rồi về Huyết Nham báo tin \| Hoàng triều \|». **SEC-05:133**, đầu ô → thêm «Cốc từ chối khéo Chiếu Thập Nhị Quy Triều ([EVT-111](../world/timeline.md)). ». **SEC-06:139**, đầu ô → thêm «Tông từ chối khéo Chiếu Thập Nhị Quy Triều ([EVT-111](../world/timeline.md)). » (sửa cùng P4-06). SEC-03:139 và SEC-04:134 đã có |
| P4-10 | Đợt bổ sung participants bỏ sót Thiên Cơ Lâu ở EVT-108 và EVT-109, dù chương và file tông đều ghi Lâu hành động | Thấp | Đồng bộ dữ liệu | Participants (P4-17, P4-18 gốc) | world/timeline.md:44, :45; factions/SEC-08-thien-co-lau.md:29 ↔ main-story/chapter-02.md:45, :50; main-story/chapter-03.md:9, :65; factions/SEC-08-thien-co-lau.md:136, :137 | SEC-08:29 «events: [EVT-017, EVT-106, EVT-107, EVT-120, …]» ↔ CH-02 «do một thương hội bình phong của Thiên Cơ Lâu tổ chức», «lệnh bài được Tô Vấn mua»; CH-03 `factions` có SEC-08, «Thiên Cơ Lâu \| Giành tàn quyển Thái Hằng» | **timeline:44** thêm `SEC-08` sau `CHR-506`; **timeline:45** thêm `SEC-08` sau `SEC-02`; **SEC-08:29** thêm `EVT-108, EVT-109` sau `EVT-107`. Chạy lại build-map |
| P4-11 | "Lại dùng" trái với câu vừa sửa ngay trước đó: Chiêu Nguyệt chưa từng vận tâm pháp này | Thấp | Câu chữ | Tâm pháp Chiêu Nguyệt (P4-13 gốc) | characters/protagonists/CHR-004-tieu-chieu-nguyet.md:117 | «cô thuộc từ nhỏ nhưng chưa vận được, vì bậc 1 chỉ mở từ R4» ↔ cùng dòng «rồi lại dùng Chiêu Dương Đế Quyết làm tâm pháp chính» | «rồi lại dùng Chiêu Dương Đế Quyết làm tâm pháp chính» → «rồi bắt đầu vận Chiêu Dương Đế Quyết bậc 1 (cô đã ở R4) làm tâm pháp chính» |
| P4-12 | Hai dòng khác của CHR-001 vẫn nói Tần Mặc đọc bia, trong khi C155 và dòng :160 vừa sửa nói Vân Hạc mới là người đọc | Thấp | Sửa thiếu chỗ | Đọc bia (P4-26 gốc) | characters/protagonists/CHR-001-tan-mac.md:130, :198 ↔ :160; main-story/chapter-04.md:43, :44 | :198 «Đọc Diêu Quang Bia» · :130 «đọc tầng văn tự ẩn của Diêu Quang Bia» ↔ :160 «Vân Hạc đọc được một phần tầng chín» | **:198** → «Chạm bia gốc, làm Diêu Quang Bia cộng minh; biết mình mang tia Nguyên Tâm; thoát chính biến». **:130** → «cảm ứng Nguyên Cốt trong 100 dặm và làm hiện tầng văn tự ẩn của Diêu Quang Bia» |
| P4-13 | Câu mới nói lời răn của Tiêu Liệt "khắc trên" Chiêu Thiên Ấn; hồ sơ ấn chỉ có tám chữ thề của Hội Thề | Thấp | Nhất quán liên file | Lời răn Tiêu Liệt (P4-52 gốc) | main-story/chapter-04.md:25, :35; characters/historical/CHR-704-tieu-liet.md:127 ↔ weapons/divine/WPN-D10-chieu-thien-an.md:45, :52; characters/historical/CHR-704-tieu-liet.md:89 | CH-04:25 «(lời răn khắc trên Chiêu Thiên Ấn)» · :35 «lời răn của Chiêu Liệt Đế Tiêu Liệt trên Chiêu Thiên Ấn» ↔ WPN-D10 «đáy khắc tám chữ thề của Hội Thề Thập Nhị»; CHR-704:89 «Thiên mệnh không ở trong ấn. Thiên mệnh ở trong những người cúi đầu trước ấn.» (lời nói về ấn) | **CH-04:25** → «(lời răn về Chiêu Thiên Ấn)». **CH-04:35** → «Câu ấy vọng lại lời răn của Chiêu Liệt Đế Tiêu Liệt về Chiêu Thiên Ấn, lời mà ông thuộc từ nhỏ và chưa bao giờ làm được.» **CHR-704:127** «lời răn trên Chiêu Thiên Ấn» → «lời răn về Chiêu Thiên Ấn» |
| P4-14 | Cột "File bị ảnh hưởng" của CHANGELOG thiếu phần lớn file đã sửa (1.18–1.19 ghi đủ). Mọi file nêu ở cột mô tả đều đã được sửa thật | Thấp | Truy vết | CHANGELOG (main sửa) | CHANGELOG.md:48, :49, :50, :51, :52, :54, :55, :56, :57 | :48 chỉ «main-story/chapter-01.md»; :51 và :56 ghi «—»; :55 «factions/SEC-01, main-story/chapter-06»; :57 «world/timeline, side-stories/README» | **:48** → «main-story/chapter-01.md, CHR-002, CHR-003, CHR-004, CHR-101, CHR-103, CHR-302, CHR-402, CHR-405, CHR-502, CHR-503, CHR-504, SEC-01, FAC-02». **:49** thêm «main-story/story-overview.md, chapter-01.md, chapter-02.md, chapter-03.md, CHR-106». **:50** thêm «main-story/story-timeline.md, CHR-001, CHR-002, CHR-003, CHR-106, CHR-107, CHR-301, CHR-303, CHR-502, CHR-503, SEC-02, SEC-03, SEC-04, SEC-05, SEC-06, FAC-02». **:51** → «main-story/chapter-01.md, chapter-02.md, chapter-03.md, chapter-04.md, story-timeline.md, SEC-01, SEC-02, SEC-03, SEC-08, CHR-106, CHR-107, CHR-203, CHR-503, CHR-603, WE-05». **:52** thêm «CHR-203, CHR-305, CHR-401, CHR-501, SEC-05». **:54** thêm «CHR-307, WPN-D07». **:55** thêm «SEC-02, CHR-003, CHR-102, CHR-203, CHR-301, CHR-401, WPN-D01». **:56** → «main-story/chapter-07.md, story-timeline.md, SEC-05, CHR-002, CHR-102, CHR-107, CHR-204, CHR-306, CHR-405, CHR-406, CHR-506, WE-09, WE-11, world-events/README.md». **:57** thêm «main-story/story-timeline.md, chapter-05.md, CHR-002, CHR-003, CHR-104, CHR-302, CHR-307, CHR-401, CHR-402, CHR-505, CHR-604, SEC-08, SEC-09, WPN-D01» |
| P5-01 | Thêm hàng phần phụ CH-05 → CH-07 vào bốn hồ sơ (P5-48 gốc) làm bảng cảnh giới ở story-timeline §3 lệch: năm ô "–" nghĩa là "không đổi" nay trái hồ sơ, trong khi chính bảng ấy tuyên bố khớp hồ sơ | Trung bình | Sửa thiếu chỗ; số liệu | Cảnh giới theo chương | main-story/story-timeline.md:114, :115, :116 (quy ước :121) ↔ characters/protagonists/CHR-001-tan-mac.md:200; CHR-002-lac-thanh-y.md:181; CHR-003-ha-hau-liet.md:176, :178; CHR-004-tieu-chieu-nguyet.md:190 (cùng thư mục) | :114 «R4-T1 \| R3-T9 \| – \| R3-T7» · :115 «– \| R4-T2 \| R4-T6 \| –» · :116 «R4-T3 \| – \| – \| R4-T1» · :121 «Dấu "–" nghĩa là không đổi so với mốc trước. Bảng này khớp bảng "Theo dõi theo chương"» ↔ CHR-001 CH-06 «R4-T2»; CHR-002 CH-07 «R4-T3»; CHR-003 CH-05 «R4-T4», CH-07 «R4-T8»; CHR-004 CH-06 «R3-T8» | Hồ sơ tăng dần hợp lý giữa các mốc đã khóa, nên sửa bảng. **:114** → «\| Hết CH-05 (1999.04) \| R4-T1 \| R3-T9 (phần phụ) \| R4-T4 (phần phụ) \| R3-T7 \|». **:115** → «\| Hết CH-06 (1999.07) \| R4-T2 (phần phụ) \| R4-T2 \| R4-T6 \| R3-T8 (phần phụ) \|». **:116** → «\| Hết CH-07 (1999.10) \| R4-T3 \| R4-T3 (phần phụ) \| R4-T8 (phần phụ) \| R4-T1 \|» |
| P5-02 | Phần phụ CH-05 của Thanh Y là "chăm cha", nhưng cha nàng chỉ bị thương ở CH-06 (1999.07). Câu có sẵn trong chương, được P5-47 gốc chép sang hồ sơ | Thấp | Dòng thời gian | Phần phụ Thanh Y | characters/protagonists/CHR-002-lac-thanh-y.md:179; main-story/chapter-05.md:106 ↔ main-story/chapter-06.md:48, :50; characters/leaders/CHR-301-lac-thien-hanh.md:53 | «Phần phụ: chăm cha, theo dõi Lạc Kinh Hồng» ↔ CHR-301 «trọng thương vĩnh viễn từ 1999.07» | **CHR-002:179** → «\| CH-05 \| Phần phụ: ở lại Thiên Phong Sơn, theo dõi Lạc Kinh Hồng khi tin đồn Lạc Nhật lan rộng \| R3-T9 \|». **chapter-05:106** → «\| Lạc Thanh Y \| *Không có mặt.* Phần chơi phụ: ở lại Thiên Phong Sơn, theo dõi Lạc Kinh Hồng khi tin đồn Lạc Nhật lan rộng, đột phá R3-T9 \|» |
| P5-03 | Còn sót cách nói "nhận ra độc tố của Trình Dĩ" mà P5-14 gốc đã bỏ (C178); Ôn Dư chỉ ngờ, và ở Thanh Khê nàng nhận ra kim châm giả | Thấp | Sửa thiếu chỗ | Chứng cứ Thanh Khê | characters/leaders/CHR-307-on-to-tam.md:118 ↔ factions/SEC-07-thanh-ha-duoc-coc.md:132; characters/supporting/CHR-103-on-du.md:111, :114 | «Con gái. Người nhận ra độc tố của Trình Dĩ trước bà» ↔ CHR-103:114 «cô lờ mờ nghĩ tới Trình Dĩ nhưng không dám nói» | **CHR-307:118** → «\| [Ôn Dư](../supporting/CHR-103-on-du.md) \| Con gái. Người ngờ Trình Dĩ trước bà \|» |
| P5-04 | side-stories/README chưa theo kịp frontmatter: hàng SEC-05 / FAC-03 trống ở CH-07; cột "Gặp nhân vật chính" của Cầm Vân Khanh và Thạch Kiên trái EVT-114 và EVT-119 | Thấp | Đồng bộ dữ liệu | Ma trận tuyến (P5-48, P5-23 gốc) | side-stories/README.md:52, :54, :83 ↔ factions/SEC-05-van-linh-ngu-thu-coc.md:29, :135; main-story/chapter-07.md:9; characters/supporting/CHR-104-cam-van-khanh.md:102; characters/supporting/CHR-102-thach-kien.md:112; main-story/chapter-06.md:61 | :83 «○ \| \| \| ○ \| ● \| \| \| ○ \| \| ●» · :54 «CH-08» · :52 «CH-07» ↔ SEC-05 `chapters` có CH-07; CHR-104 «Gặp lại ở Hội nghị Vạn Linh (CH-05)»; CHR-102 «**CH-06** … Thanh Y gặp cậu» | **:83** → «\| SEC-05 / FAC-03 \| ○ \| \| \| ○ \| ● \| \| ○ \| ○ \| \| ● \|» (ô CH-09: xem §5). **:54**, cột "Gặp nhân vật chính" → «CH-05». **:52**, cùng cột → «CH-06» |
| P5-05 | SEC-05 còn viết Thương Ngô "đích thân tới" trong ô có nơi chốn là Ước Thạch Đài, đúng cách hiểu phá lời thề mà P5-10 gốc loại bỏ (C179) | Thấp | Sửa thiếu chỗ | Lời thề Thương Ngô | factions/SEC-05-van-linh-ngu-thu-coc.md:134 ↔ main-story/chapter-05.md:49, :60; factions/FAC-03-mang-hoang-thu-dinh.md:57 | «Thương Ngô đích thân tới; **Ước Mãng Hoang tái lập**» ↔ CH-05:60 «Thương Ngô không rời rừng: ông đặt ấn móng lên một phiến đá ở ranh giới» | **SEC-05:134**, «Thương Ngô đích thân tới;» → «Thương Ngô ra tới ranh giới Ước ở bìa rừng, không bước qua;» |
| P5-06 | EVT-118 được thêm SEC-01 nhưng vẫn thiếu SEC-02, dù Hạ Hầu Trấn, Cốt Đà và Liệt đều hành động và file tông kể việc này. Cùng lý lẽ với P4-17 gốc | Thấp | Đồng bộ dữ liệu | Participants (P5-21 gốc) | world/timeline.md:54; factions/SEC-02-huyet-nham-dao-mon.md:28, :137 ↔ main-story/chapter-06.md:51 | timeline:54 «SEC-01, WPN-D01, FAC-02» ↔ SEC-02:137 «Khi Lạc Kinh Hồng đánh lén, Hạ Hầu Trấn **đứng ra chặn phía sau** Lạc Thiên Hành» (không dẫn EVT-118) | **timeline:54** thêm `SEC-02` sau `SEC-01`; **SEC-02:28** thêm `EVT-118` sau `EVT-117`; **SEC-02:137**, sau «đúng theo truyền thống đoạn hậu» thêm «([EVT-118](../world/timeline.md))». Chạy lại build-map |

## 3. Kết quả theo từng thay đổi

Cột "ID" là ID gốc ghi trong CHANGELOG; ID trong ngoặc ở cột kết quả là ID của §2. P4-14 (cột file của CHANGELOG) áp cho mọi dòng trừ 1.21, không lặp lại dưới đây.

### 1.20 – p4-bac-bi-truyen (13)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P4-06 | Ổn | CH-01:53, :108; CHR-002:106–107 |
| P4-07 | Ổn | CHR-101:92; khớp SEC-08 và CH-09 (R6) |
| P4-09 | Ổn | CHR-503:81–82 |
| P4-10 | Ổn | CHR-405:84–85, R7-T2 |
| P4-11 | Ổn | CHR-103:87 |
| P4-12 | Ổn | CHR-504:88–89 |
| P4-13 | Có vấn đề (P4-11) | Mốc R4 (1999.10) đúng CH-07 |
| P4-14 | Ổn | SEC-01:72, :133; CH-01:53 |
| P4-15 | Ổn | CHR-502:72–73, :114, :149; SEC-02:135; CHR-204 |
| P4-16 / P5-03 | Ổn | FAC-02:63; khớp CH-02, CH-03, CH-06 §12 |
| P4-39 | Ổn | CH-01:60; CHR-302; CHR-402 |
| P4-54 | Ổn | CHR-502:148 |
| P4-61 | Ổn | CHR-003:105–106; CHR-502:84–85 |

Quét thêm mục Công pháp của mọi hồ sơ CHR: không còn ai có bí truyền trước R4 / R6 / R8 trong 1998–1999.

### 1.20.1 – p4-bi-mat (9)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P4-04 | Có vấn đề (P4-06) | Đã bỏ "công khai"; còn lệch với Thiên Cơ Lâu |
| P4-05 | Có vấn đề (P4-06) | Tầm nhìn khớp CH-04:43 |
| P4-22 | Ổn | FAC-03:77; CH-01:46; CHR-106:112 |
| P4-26 | Có vấn đề (P4-12) | :160 đúng; sót :130, :198 |
| P4-29 | Ổn | story-overview; CH-01:59, :92; CH-03:31, :82 |
| P4-30 | Ổn | CH-03:56, :82 |
| P4-31 | Ổn | CH-02:11, :33, :83 |
| P4-46 | Ổn | CHR-201:105 |
| P4-48 | Ổn | CHR-001:153; khớp CHR-505 và CH-09 |

### 1.20.2 – p4-participants (11)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P4-17 | Có vấn đề (P4-10) | Phần SEC-01 đúng hai chiều |
| P4-18 | Có vấn đề (P4-08, P4-10) | CHR-503, FAC-02 đúng hai chiều |
| P4-19 | Có vấn đề (P4-07) | Participants, `events`, cột Nhân vật đúng |
| P4-52 | Có vấn đề (P4-13) | |
| P4-53 | Ổn | CH-04:8, :25, :92; CHR-002:40, :178 |
| P4-55 | Ổn | timeline:40 ↔ FAC-01:29 |
| P4-56 | Ổn | timeline:41 ↔ FAC-03:29 |
| P4-57 | Ổn | timeline:49 ↔ SEC-07:28 |
| P4-58 | Có vấn đề (P4-07, P4-08, P4-09) | Frontmatter hai chiều đúng |
| P4-59 | Ổn | WPN-D03:28–29 |
| P4-60 | Ổn | Cột CH-04 đủ |

### 1.20.3 – p4-suong-khau-lac-nhat (15)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P4-01 | Có vấn đề (P4-03) | Phần viết lại theo CH-03 đúng |
| P4-02 | Ổn | CH-04:41; CHR-004; CHR-404 |
| P4-03 | Ổn | CH-04:60, :74; CHR-603:68 |
| P4-08 | Ổn | Không còn Thánh khí ở R5; thời hạn trận bàn xem P4-01 |
| P4-20 | Ổn | CH-01:47; CHR-107:73, :105; khớp lời thú nhận ở CH-08:62 |
| P4-21 | Có vấn đề (P4-01, P4-02, P4-04) | Sương Khẩu khớp giờ. Việc Sa Lâm hấp thụ một Cổ Hoàn trong thành (CHR-502:73) không mâu thuẫn: một ngày đêm ấy đủ cho cả cô |
| P4-23 / P5-37 | Ổn | CHR-203:141, :169; SEC-01:136; CH-03:59; CH-05:107; CH-06:30 |
| P4-24 | Ổn | SEC-03:137; WE-05; CH-01:84, :87 |
| P4-25 | Ổn | story-timeline:44; CH-04:35 |
| P4-36 | Ổn | 3 200 × 1,06⁵ ≈ 4 282; 800 / 4 282 ≈ 0,19 |
| P4-40 | Ổn | CH-01:54; CH-03:25, :38, :59 |
| P4-42 | Ổn | CH-03:25; SEC-08 |
| P4-47 | Ổn | story-timeline:36 |
| P4-49 | Ổn | CH-03:30 |
| P4-50 | Ổn | CH-02:37 (số ngày xem P4-02) |

### 1.20.4 – p4-thap (13)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P4-27 | Ổn | CH-02:40 |
| P4-28 | Ổn | CH-02:40; SEC-08; CHR-308 |
| P4-32 | Ổn | CHR-202:166; CH-02:48 |
| P4-33 | Ổn | CHR-204:169; CH-04:56, :99 |
| P4-34 | Ổn | CHR-501, CHR-401, CHR-203 khớp CH-01:52 |
| P4-35 | Ổn | WPN-D10:59, :63; CH-04:54 |
| P4-37 | Ổn | CHR-106:24 |
| P4-38 | Ổn | CHR-204:59; SEC-02:139 |
| P4-41 | Ổn | SEC-01:134 khớp CH-02:49 (làm lộ P4-03) |
| P4-43 | Ổn | CHR-405:149; CH-01:68 |
| P4-44 | Ổn | CHR-305; SEC-05:132; CH-01:66 |
| P4-45 | Ổn | CHR-104:110 |
| P4-51 | Có vấn đề (P4-05) | Danh sách người thoát đúng; thứ tự trong đêm lệch với chương |

### 1.21 – main (3)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P5-04 (bổ sung) | Ổn | Phong ↔ Thổ mỗi bên ±5% (martial-souls §4) nên triệt tiêu; đủ ba điều kiện của soul-rings §6.2 |
| P5-06 (bổ sung) | Ổn | CHR-003:142 khớp CH-06 |
| P5-48 | Có vấn đề (P5-01, P5-04) | `characters`, `chapters` và §10 của ba chương khớp hai chiều |

### 1.21.1 – p5-ch05 (12)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P5-09 | Ổn | CH-05:54 đúng nguyên văn CHR-311:132, FAC-03:122; hợp S11 ở CH-09 |
| P5-10 | Có vấn đề (P5-05) | CH-05:49, :60, :74 đúng ý |
| P5-11 | Ổn | FAC-03:36; CH-05:50 |
| P5-12 | Ổn | SEC-09:126; CHR-309; CHR-505; khớp CH-09:47 |
| P5-13 | Ổn | SEC-05:134; SEC-07:95, :132 |
| P5-14 | Có vấn đề (P5-03) | SEC-07, CHR-307:110, WPN-D07:54 đúng |
| P5-15 | Ổn | CH-05:62; CHR-307; SEC-07 |
| P5-19 | Ổn | CHR-404:153 |
| P5-24 | Ổn | CH-05:35, :36 khớp CHR-405:115, :121, :150; FAC-03:68 |
| P5-40 | Ổn | CHR-604:64 |
| P5-41 | Ổn | CHR-106:115; CH-05:44 |
| P5-43 | Ổn | story-timeline:60 |

### 1.21.2 – p5-ch06 (12)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P5-02/26 | Ổn | SEC-01:137; CH-06:48, :58 |
| P5-04 | Ổn | CH-06:55; hai tháng (5 → 7) đúng thời gian chương; Phong Điêu, R4-T2 và R4-T6 khớp hồ sơ |
| P5-05 | Ổn | 27 136 × 0,5 = 13 568 < 14 382 |
| P5-06 | Ổn | CH-06:51; CHR-302; SEC-02:137 |
| P5-07 | Ổn | CHR-401; CH-06:35, :43 |
| P5-08 | Ổn | CHR-003:102 |
| P5-25 | Ổn | CHR-102:112; CH-06:61 |
| P5-27 | Ổn | SEC-02:137; CH-06:30 |
| P5-28 | Ổn | CHR-203:162; CH-06:47 |
| P5-32 | Ổn | CHR-301; CHR-203; WPN-D01 |
| P5-35 | Ổn | 1999 − 1971 = 28 |
| P5-36 | Ổn | 1999 − 1451 = 548 (chiếu trục xuất); 1999 − 1450 = 549 (vụ Huyết Sa) |

### 1.21.3 – p5-ch07 (13)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P5-01 | Ổn | CH-07:45; story-timeline:64; CHR-506; SEC-08 |
| P5-16 | Ổn | Đêm rằm 15/9 sớm ba ngày = 12/9 |
| P5-17 | Ổn | CHR-102:113; CH-07:35, :38 |
| P5-18 | Ổn | CHR-306:134; CH-07:41 |
| P5-29 | Ổn | SEC-05:135; CH-07:61 |
| P5-30 | Ổn | CHR-002; CHR-107; world-rules §1.2 |
| P5-33 | Ổn | 1999 − 1767 = 232 |
| P5-34 | Ổn | 1999 − 1921 = 78 |
| P5-39 | Ổn | CHR-405:151; CHR-406:166 |
| P5-42 | Ổn | story-timeline; CHR-204:88; CH-07:100 |
| P5-44 | Ổn | WE-09; world-events/README |
| P5-45 | Ổn | WE-11:64, :70 |
| P5-46 | Ổn | CHR-204:95; không quá ×3; khớp D16 |

### 1.21.4 – p5-participants (7)
| ID | Kết quả | Ghi chú |
|---|---|---|
| P5-20 | Ổn | timeline:52; CHR-307; CHR-604; CH-05:71 |
| P5-21 | Có vấn đề (P5-06) | CHR-003, CHR-302, SEC-01 đúng hai chiều |
| P5-22 | Ổn | timeline:55; CHR-401; WPN-D01; WPN-D02 |
| P5-23 | Có vấn đề (P5-04) | Participants và `events` đúng; chỉ README:54 lệch |
| P5-31 | Ổn | timeline:56; SEC-08:29; WPN-D11 |
| P5-38 | Ổn | CHR-402:33, :117 |
| P5-47 | Có vấn đề (P5-02) | Frontmatter và ma trận đúng |

## 4. Độ phủ

| Dòng CHANGELOG | Đã kiểm / tổng |
|---|---|
| 1.20 | 13 / 13 |
| 1.20.1 | 9 / 9 |
| 1.20.2 | 11 / 11 |
| 1.20.3 | 15 / 15 |
| 1.20.4 | 13 / 13 |
| 1.21 | 3 / 3 |
| 1.21.1 | 12 / 12 |
| 1.21.2 | 12 / 12 |
| 1.21.3 | 13 / 13 |
| 1.21.4 | 7 / 7 |
| **Tổng** | **108 / 108** (chưa kiểm: 0) |

## 5. Ngoài phạm vi

Các mục này không do lô sửa gây ra, không đánh số.

- **P4 – một tháng giữa Đại Tế và chính biến.** main-story/chapter-04.md:45 nói Lệ Thừa Chu và Giáo biết chuyện Tần Mặc ngay trong ngày (tháng 11), nhưng không ai động tới cậu cho tới 12/12. Gợi ý thêm vào cuối :45: «Hắn chưa muốn đụng vào người của Quốc sư khi hoàng đế còn sống, nên chỉ cho người canh Túy Tiên Lâu và hẹn Giáo ra tay cùng lúc với chính biến.»
- **P4, P5 – cột Nhân vật ở story-timeline.** Còn thiếu người có trong participants: EVT-101 thiếu Hà Bà (story-timeline.md:30); EVT-114 thiếu Trình Dĩ (:53); EVT-117 thiếu Lâm Tiểu Mãn (:58).
- **P6 – ma trận tuyến, cột CH-09.** side-stories/README.md:81 (SEC-03) và :83 (SEC-05 / FAC-03) để trống, trong khi `chapters` của SEC-03 và FAC-03 đều có CH-09. Điền `○` vào hai ô.
- **P7 – quyền học bí truyền của ký danh đệ tử.** factions/SEC-03-pha-quan-thuong-tong.md:149 «"ký danh" như Tần Mặc: … chỉ học tới bí truyền bậc 1» ↔ characters/protagonists/CHR-001-tan-mac.md:123, :136 (không được học bí truyền Thương Tông). Gợi ý ở SEC-03:149: bỏ «như Tần Mặc», thêm «riêng Tần Mặc theo lệnh Mạnh Hàn Sương thì không học bí truyền».
