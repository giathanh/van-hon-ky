# Review giai đoạn P1 · Cổ sử (Khai Thiên → Hội Thề → các tông lập phái) – vòng 3

Người review: Story Reviewer độc lập (không tham gia viết bộ tài liệu). Ngày: 2026-12-24.

## 1. Tóm tắt

**Phạm vi.** Từ Nguyên Linh tan rã (EVT-001, ≈ −30 000) tới HL 999: Thú Kỷ, Diêu Quang, Nhân Thú Đại Chiến, Ước Mãng Hoang, Cốt Tranh, Hội Thề và việc rèn 12 Nguyên Cốt, bốn tông lập phái từ HL 12 tới 520 (13 sự kiện, không có chương). Đã đọc đủ 43 file, 235 vị trí trong hồ sơ.

**Cách kiểm.**
1. Đọc canon-decisions, luật khóa, CHANGELOG 1.11 → 1.15.1. Chạy `verify.sh --no-build`: ĐẠT (build-map 0 lỗi, balance-sim 12/12, canon-lint 102 quyết định, 0 chỗ còn cách viết cũ).
2. Tự đọc tuần tự, không dùng agent con. Lập bảng sự thật (scratchpad `review-P1-r3/facts.md`) cho từng sự kiện, nhân vật cổ và chủ đầu tiên của từng cốt.
3. Tính lại tuổi thật, niên hạn, giới hạn hồn hoàn, nhịp chí cực, thời gian giữ cốt, số đời Linh Tê: các con số cổ sử đều khớp.
4. Grep theo ý trên toàn `story/`. Mọi trích dẫn chính của bảng vấn đề được script `check.sh` đối chiếu với đúng file và dòng.
5. Viết xong phát hiện mới đọc P1-review-r2 và phần P1 của hai file thu hẹp, kiểm cuối. Sau khi đọc: hạ một phát hiện về `prehistory_events` xuống gợi ý (trường tùy chọn, §8) và ghi nguồn gốc r2 cho P1-05.

**Kết quả: 10 vấn đề. Nghiêm trọng 0 · Cao 0 · Trung bình 3 · Thấp 7.** Không có hồi quy do các lần sửa 1.12 → 1.15.1. Xương sống cổ sử (mốc năm, nhân quả, người tham gia, hồn thú cổ, 11 người giữ cốt, con đường nhận chủ) đã ổn định. Phần còn lại là một lỗ hổng tri thức (Mặc Sơ đọc bia bằng cách nào), hai lệch về bí mật S4, bốn chi tiết quanh Âm Quyển và Dược Cốc, ba lỗi câu chữ.

## 2. Bảng vấn đề

Viết tắt: WH = world/world-history.md; D07, D09, D11, D12 = file WPN-D tương ứng.

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P1-01 | Chỉ dẫn nghi thức nằm ở tầng chín của bia, tầng chỉ đọc được khi cộng minh với Nguyên Tâm và chưa từng hiện ra trước 1998. Nhưng năm HL 0 Mặc Sơ đã đọc được chỉ dẫn ấy và Thái Hằng giữ nghi thức suốt 1 000 năm. Không file nào nói ông đọc bằng cách nào (loại F, B) | Trung bình | 1, 9 | Diêu Quang Bia và Mặc Sơ | world/world-history.md:27, :39; characters/historical/CHR-701-dieu-quang.md:69; weapons/divine/WPN-D12-vo-danh-cot.md:45 ↔ main-story/chapter-04.md:42; world/world-map.md:108; factions/FAC-01-dai-chieu-hoang-trieu.md:145 | WH:27 «Bà khắc lên tầng thứ chín của bia gốc chỉ dẫn về nghi thức gia cố (Thập Nhị Cộng Minh), nhưng tầng này chỉ đọc được khi có cộng minh với Nguyên Tâm» · CH-04:42 «**Tầng thứ chín** của văn tự (chưa từng hiện ra trong lịch sử ghi chép)» ↔ D12:45 «Mặc Sơ đọc được trên Diêu Quang Bia rằng nghi thức cần "một dẫn"» · WH:39 «(người giải mã một phần Diêu Quang Bia)» · FAC-01:145 «bản chép tay tầng thứ tám của Diêu Quang Bia, ghi câu "mười hai hợp, một dẫn"» | **Chuẩn:** tầng thứ tám (đọc được) ghi lời gợi «mười hai hợp, một dẫn»; tầng thứ chín (ẩn) ghi cách gia cố đầy đủ và sự thật về Hoàn Nguyên. Mặc Sơ dựng nghi thức từ tầng tám và từ nhịp ngân chung của 12 đại cốt khi chúng lộ ra ở chí cực ≈ −1. Lý do: giữ nguyên CH-04 (chương), world-map và chi tiết tầng tám đã có ở FAC-01; không phải thêm lần tầng chín hiện ra nào. **Sửa:** WH:27 → «Bà khắc lời gợi "mười hai hợp, một dẫn" ở tầng thứ tám của bia gốc, và chỉ dẫn đầy đủ về nghi thức gia cố (Thập Nhị Cộng Minh) ở tầng thứ chín; tầng chín chỉ đọc được khi có cộng minh với Nguyên Tâm.» WH:39 → «(người giải mã tầng thứ tám của Diêu Quang Bia và dựng lại nghi thức gia cố từ lời gợi ở đó cùng nhịp ngân chung của 12 đại cốt khi chúng lộ ra)». CHR-701:69 thêm «lời gợi "mười hai hợp, một dẫn" ở tầng thứ tám, ai cũng đọc được, và» trước «tầng thứ chín». D12:45 «đọc được trên Diêu Quang Bia» → «đọc được ở tầng thứ tám của Diêu Quang Bia». CH-04, CHR-001:160, FAC-01:145, world-map:108 và world-rules §1.4 giữ nguyên |
| P1-02 | Phần của người dẫn mà Tịch Nguyệt không ghi được khi chép Âm Quyển (HL 0) có hai tên và hai lần xuất hiện: "dây thứ bảy" (Âm Quyển mới có sáu dây, Nhạc Linh nghe được ở CH-09) và "khúc thứ tám" (chỉ vang lên ở CH-10). Người chơi muốn nhận chủ D12 sau Tân Ước phải học phần này nên tên gọi có ảnh hưởng tới điều kiện (loại B, I; **chạm giai đoạn đã khóa P0**: divine-weapons §5.2) | Trung bình | 8, 9 | Phần thiếu của Âm Quyển | factions/SEC-09-huyen-am-cac.md:41, :114 (cùng :5, :65, :128, :129); characters/leaders/CHR-309-tich-dao.md:89 ↔ weapons/divine/WPN-D09-tich-am-cam.md:102; weapons/divine/WPN-D12-vo-danh-cot.md:84; systems/divine-weapons.md:167 | SEC-09:41 «dây thứ bảy là nhịp của người dẫn, và Âm Quyển thiếu nhịp đó» · SEC-09:114 «phần Tịch Nguyệt không ghi được. Nó chỉ được "nghe" lại trong Diêu Quang Mộng Cảnh (CH-09), qua Nhạc Linh» ↔ D09:102 «Âm Quyển có một "khúc thứ tám" không ai tấu được … đó là phần của người dẫn … Chỉ ở CH-10, khi Tần Mặc cầm Vô Danh Cốt, khúc thứ tám mới vang lên lần đầu tiên» · divine-weapons:167 «khúc thứ tám của Âm Quyển (SEC-09)» | **Chuẩn:** «dây thứ bảy». Đề xuất này lệch thứ tự ưu tiên (luật khóa đang ghi "khúc thứ tám") vì dòng luật chỉ dẫn lại một cái tên có nguồn ở SEC-09, còn "dây thứ bảy" gắn với biểu tượng tông, ghế Thất Huyền trống, CH-09/CH-10 trong SEC-09 và CHR-309. Đổi tên không đổi luật nhận chủ D12. **Sửa:** divine-weapons:167 và D12:84 «khúc thứ tám của Âm Quyển» → «dây thứ bảy của Âm Quyển» (luật khóa, ghi CHANGELOG). D09:102 → «Theo truyền thuyết của Các, Âm Quyển thiếu "dây thứ bảy", phần Tịch Nguyệt không ghi được ([SEC-09](../../factions/SEC-09-huyen-am-cac.md)). Thực ra đó là phần của người dẫn: phải được ngân bởi một hồn có cộng minh với Nguyên Tâm. Nhạc Linh nghe được nó trong Mộng Cảnh ở CH-09; ở CH-10, khi Tần Mặc cầm Vô Danh Cốt, dây thứ bảy mới vang lên trọn vẹn lần đầu tiên.» |
| P1-03 | Mục tiêu của Bạch Uyên là chứng minh cho Thú Đình một điều Thú Đình đã biết và giữ từ thời Diêu Quang (loại F, B) | Trung bình | 7, 9 | Bí mật S4 | characters/supporting/CHR-106-bach-uyen.md:106 ↔ factions/FAC-03-mang-hoang-thu-dinh.md:31, :121; characters/leaders/CHR-311-thuong-ngo.md:134; factions/README.md:39 | CHR-106:106 «chứng minh cho Thú Đình rằng người và thú cùng một nguồn (S4)» ↔ FAC-03:31 «gìn giữ ký ức rằng người và thú cùng một nguồn hồn» · CHR-311:134 «Ông biết người và hồn thú cùng một nguồn hồn (S4) từ gần mười nghìn năm trước» · README:39 «Biết người – thú cùng nguồn» | **Chuẩn:** Thú Đình đã biết S4; điều còn tranh cãi trong Thú Đình là có tin được loài người hay không (FAC-03:93, phe chủ chiến và phe hòa bình). **Sửa** CHR-106:106: «chứng minh cho Thú Đình rằng người và thú cùng một nguồn (S4)» → «chứng minh cho phe chủ chiến trong Thú Đình rằng loài người, vốn cùng một nguồn hồn với hồn thú (S4), cũng biết giữ lời» |
| P1-04 | Thú Đình biết S4 từ đâu: FAC-03 nói từ ký ức Thú Kỷ, còn CHR-701, CHR-311, CH-05, CH-09 nói từ lời Diêu Quang ở Cổ Mộc Đình ≈ −7960, sau khi Thú Kỷ đã hết (−8000) (loại B; cùng ý C88) | Thấp | 9 | Bí mật S4 | factions/FAC-03-mang-hoang-thu-dinh.md:121 ↔ characters/leaders/CHR-311-thuong-ngo.md:134; characters/historical/CHR-701-dieu-quang.md:68; main-story/chapter-05.md:50; main-story/chapter-09.md:35 | FAC-03:121 «Thú Đình biết điều này từ ký ức Thú Kỷ nhưng không nói với loài người, vì sợ loài người dùng nó để biện minh cho Hiến Hoàn cưỡng bức» ↔ CHR-311:134 «(lời Diêu Quang khoảng −7960), và giữ im lặng vì loài người khi đó chưa sẵn sàng nghe» · CH-05:50 «Diêu Quang, từng ngồi ở Cổ Mộc Đình và nói như thế» | **Chuẩn:** lời Diêu Quang ≈ −7960 (theo chương). **Sửa** FAC-03:121: «Thú Đình biết điều này từ ký ức Thú Kỷ nhưng không nói với loài người, vì sợ loài người dùng nó» → «Các hồn thú cổ biết điều này từ lời Diêu Quang ở Cổ Mộc Đình (≈ −7960) và truyền lại cho Thú Đình, nhưng không nói với loài người, vì thấy loài người chưa sẵn sàng nghe và sợ họ dùng nó» |
| P1-05 | Sơ đồ của Công Dã Tử vẽ 12 điểm trên vòng cộng thêm tâm "dẫn", tức 13 vị trí, trái hình học đã chốt: 11 góc và tâm đài (loại A; **tồn từ r2: P1-07**, vòng trước sửa sót chỗ này) | Thấp | 9 | Hình học Cộng Minh Đài | characters/elders/CHR-403-au-da-binh.md:108 ↔ characters/historical/CHR-702-cong-da-tu.md:67; factions/SEC-04-thien-cong-lo-phu.md:121; world/world-map.md:130; canon-decisions C82 | CHR-403:108 «vẽ 12 điểm quanh một vòng tròn với ký hiệu "dẫn" ở giữa» ↔ CHR-702:67 «**12 nút của một trận pháp** với Vô Danh Cốt ở trung tâm» · world-map:130 «bệ đá mười một góc quanh một tâm đài (12 nút)» | **Chuẩn:** C82. **Sửa** CHR-403:108 → «vẽ 11 điểm quanh một vòng tròn và điểm thứ mười hai ở giữa, mang ký hiệu "dẫn"». Nên mở rộng mẫu của C82 trong canon-lint thêm `(12\|mười hai) điểm quanh` |
| P1-06 | Lời đề từ của Diệt Hồn Liêm cho Mặc Sơ tự nhận đã rèn liêm, trong khi cả 12 cốt do Công Dã Tử rèn; Mặc Sơ là học giả, chỉ chọn hình thái (loại B) | Thấp | 9 | Người rèn 12 Nguyên Cốt | weapons/divine/WPN-D11-diet-hon-liem.md:36 ↔ world/world-history.md:48; world/world-rules.md:62; characters/historical/CHR-702-cong-da-tu.md:66; WPN-D11:48 | D11:36 «*"Ta rèn lưỡi liêm này không để gặt hồn người. Ta rèn nó để cắt sợi dây kéo hồn người đi."* – Mặc Sơ» ↔ WH:48 «Công Dã Tử rèn 12 đại cốt thành 12 binh khí» · D11:48 «Ông chọn hình **lưỡi liêm**» | **Chuẩn:** Công Dã Tử rèn, Mặc Sơ chọn hình. **Sửa** D11:36 → «*"Ta chọn lưỡi liêm này không để gặt hồn người. Ta chọn nó để cắt sợi dây kéo hồn người đi."*» |
| P1-07 | Tịch Nguyệt nghe nhịp cộng minh vào hai lúc khác nhau: đêm trước khi rèn, hoặc khi Mặc Sơ thử với 12 cốt (loại B) | Thấp | 9 | Nguồn gốc Âm Quyển | factions/SEC-09-huyen-am-cac.md:44 ↔ weapons/divine/WPN-D09-tich-am-cam.md:51 | SEC-09:44 «từng nghe Mặc Sơ ngâm thử "nhịp cộng minh" trong đêm trước lễ rèn cốt» ↔ D09:51 «Bà nghe Mặc Sơ ngâm "nhịp cộng minh" khi ông thử nghiệm với 12 cốt tại Hội Thề» | **Chuẩn:** SEC-09 (hồ sơ tông giữ Âm Quyển, mốc cụ thể hơn; world-history:59 không nêu lúc nào). **Sửa** D09:51 «khi ông thử nghiệm với 12 cốt tại Hội Thề» → «khi ông ngâm thử bên 12 đại cốt trong đêm trước lễ rèn cốt ở Hội Thề» |
| P1-08 | Lệ học do Ôn Thanh Hà đặt có hai bản: "độc trước, y sau" và "không dạy độc cho người chưa học y". Đọc sát chữ, bản ở SEC-07 còn tự khóa vòng: chưa học môn này thì không được học môn kia (loại B, I) | Thấp | 3, 9 | Lệ học y – độc | factions/SEC-07-thanh-ha-duoc-coc.md:99 ↔ weapons/divine/WPN-D07-thanh-moc-cham.md:52; SEC-07:53 | SEC-07:99 «**Không dạy độc cho người chưa học y**, và không dạy y cho người chưa học độc.» ↔ D07:52 «Đặt lệ: "Học độc trước, rồi mới được học y."» · SEC-07:53 «Bà quy định mọi đệ tử phải học cả hai nửa: sinh và tử» | **Chuẩn:** SEC-07:53, học cả hai nửa cùng lúc. **Sửa** SEC-07:99 → «**Không dạy độc mà không dạy y, và không dạy y mà không dạy độc**: đệ tử học hai nửa song song.» D07:52 → «Đặt lệ: "Học thuốc thì phải học cả độc."» |
| P1-09 | Ai tấu Âm Quyển đêm trăng tròn: toàn Các hay chỉ Các chủ. Nếu toàn Các cùng tấu mỗi tháng thì quyền lợi "được nghe Âm Quyển" của bậc chân truyền vô nghĩa (loại B, I) | Thấp | 9 | Lệ tấu Âm Quyển | factions/SEC-09-huyen-am-cac.md:99 ↔ weapons/divine/WPN-D09-tich-am-cam.md:58; SEC-09:147; characters/leaders/CHR-309-tich-dao.md:93 | SEC-09:99 «Mỗi đêm trăng tròn, toàn Các tấu Âm Quyển trên mặt hồ.» ↔ D09:58 «Mỗi đêm trăng tròn, Các chủ tấu Âm Quyển một lần» · SEC-09:147 «được nghe Âm Quyển (sau Tân Ước: được học)» · CHR-309:93 «(khúc thiêng chỉ Các chủ được tấu)» | **Chuẩn:** Các chủ tấu (ba chỗ khớp nhau). **Sửa** SEC-09:99 → «Mỗi đêm trăng tròn, Các chủ tấu Âm Quyển một lần ở Tịch Âm Đình; chỉ đệ tử từ bậc Tri Âm trở lên được dự nghe.» |
| P1-10 | Thương Ngô ở cảnh ≈ −7960 được tả như còn nhỏ, trong khi lúc ấy ông đã 21 500 tuổi thật (trên hai phần ba đời mình) và 27 vạn năm tu (loại A, sót sau C62) | Thấp | 9 | Thương Ngô ≈ −7960 | main-story/chapter-09.md:35; characters/historical/CHR-701-dieu-quang.md:101 ↔ characters/leaders/CHR-311-thuong-ngo.md:64, :83 | CH-09:35 «chính là Thương Ngô thuở còn trẻ» · CHR-701:101 «chú hươu trắng ngồi nghe bà ở Cổ Mộc Đình» ↔ CHR-311:83 «khi đã là hươu trắng sừng ngọc khoảng 27 vạn năm tu (tuổi thật khoảng 21 500)» | **Chuẩn:** C62, CHR-311. **Sửa** CH-09:35 «Thương Ngô thuở còn trẻ» → «Thương Ngô gần một vạn năm trước»; CHR-701:101 «chú hươu trắng» → «con hươu trắng sừng ngọc» |

## 3. Đánh giá theo tiêu chí

| # | Tiêu chí | Đánh giá cho cổ sử |
|---|---|---|
| 1 | Logic thế giới | Chuỗi Nguyên Linh → Thú Kỷ → Diêu Quang → Đại Chiến → Ước → Cốt Tranh → Hội Thề chặt, khớp world-rules §1–§4. Còn thiếu lời giải vì sao Mặc Sơ biết nghi thức (P1-01). |
| 2 | Nhất quán cảnh giới | Đạt. Hồn hoàn của Diêu Quang và Công Dã Tử trong giới hạn soul-rings §2; Hoàn Ấn ≤ 1/10 niên hạn; niên hạn ba hồn thú cổ khớp C62, C76, C92, C94. |
| 3 | Cân bằng tông | Năm lập, người lập, nơi lập khớp ở mọi nguồn. Lệ dạy của Dược Cốc cần viết lại (P1-08). |
| 4 | Cân bằng thần binh | Luật Đồng Lượng, danh sách 11 người giữ, xương gốc, `owners` khớp ở 12 file. Con đường nhận chủ lần đầu (HL 0) và các lần trao tay đã rõ. |
| 5, 6 | Chuyển tông, lập tông | Không áp dụng cho cổ sử. |
| 7 | Chất lượng nhân vật | Tốt. Mục tiêu của Bạch Uyên ngược với điều Thú Đình đã biết (P1-03). |
| 8 | Liên kết tuyến truyện | Các manh mối cổ sử nối được tới CH-04, 05, 08, 09, 10. Phần thiếu của Âm Quyển mang hai tên (P1-02). |
| 9 | Logic sự kiện | `causes`/`effects`, `participants` của 13 sự kiện khớp văn bản và event-connections. |
| 10 | Sơ đồ HTML | Không mở (thuộc P8). Dữ liệu nguồn sạch theo build-map. |
| 11 | Mở rộng | Tốt: tầng bia, tia Nguyên Tâm khác, ký ức Thú Kỷ còn để ngỏ. |

## 4. Độ phủ

Mục A của hồ sơ không có file nào. Mục C gồm 43 file dưới đây.

| File | Vị trí trong hồ sơ | Đã đọc | Người đọc |
|---|---|---|---|
| world/timeline.md | 5-18, 25, 29-30, 42, 50, 52, 58, 61, 77-88, 117 | toàn bộ | reviewer (tự đọc) |
| relationships/event-connections.md | 9-22, 29, 33-34, 46, 54, 56, 62, 65 | toàn bộ | reviewer (tự đọc) |
| world/world-history.md | 9, 13, 20, 22, 26, 30, 34-35, 38-39, 44, 46, 58-59 | toàn bộ | reviewer (tự đọc) |
| characters/historical/CHR-702-cong-da-tu.md | 9-10, 26, 42, 65-66, 68, 82, 103 | toàn bộ | reviewer (tự đọc) |
| relationships/weapon-ownership.md | 13, 18, 24, 29, 66, 79, 83, 101, 125 | toàn bộ | reviewer (tự đọc) |
| characters/leaders/CHR-311-thuong-ngo.md | 32, 35, 50, 59, 79, 84-85, 137 | toàn bộ | reviewer (tự đọc) |
| characters/antagonists/CHR-205-xich-van.md | 34, 51, 61, 78, 82-83, 134 | toàn bộ | reviewer (tự đọc) |
| factions/FAC-03-mang-hoang-thu-dinh.md | 28-29, 45, 47-49, 96 | toàn bộ | reviewer (tự đọc) |
| characters/divine/CHR-801-nguyen-linh.md | 23, 46, 62-64, 103 | toàn bộ | reviewer (tự đọc) |
| factions/README.md | 9-10, 12, 14-15, 17 | toàn bộ | reviewer (tự đọc) |
| README.md | 71, 102, 149, 175, 180, 273 | vị trí trong hồ sơ; dòng 55–298 | reviewer (tự đọc) |
| weapons/divine/WPN-D01-thien-phong-kiem.md | 20, 22, 27-28, 48, 51 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D07-thanh-moc-cham.md | 20, 23, 27-28, 52, 58 | toàn bộ | reviewer (tự đọc) |
| characters/historical/CHR-701-dieu-quang.md | 28, 66, 69, 94, 113 | toàn bộ | reviewer (tự đọc) |
| factions/SEC-04-thien-cong-lo-phu.md | 28-29, 45-46, 52 | toàn bộ | reviewer (tự đọc) |
| factions/SEC-05-van-linh-ngu-thu-coc.md | 28, 44-46, 83 | toàn bộ | reviewer (tự đọc) |
| factions/SEC-06-huyen-thuan-tong.md | 28, 44, 53, 88, 96 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D02-huyet-nguyet-dao.md | 20, 22, 27-28, 51 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D09-tich-am-cam.md | 20, 23, 28, 52, 58 | toàn bộ | reviewer (tự đọc) |
| factions/SEC-01-thien-phong-kiem-cac.md | 28, 44-45, 52 | toàn bộ | reviewer (tự đọc) |
| factions/SEC-02-huyet-nham-dao-mon.md | 28, 44-45, 53 | toàn bộ | reviewer (tự đọc) |
| factions/SEC-07-thanh-ha-duoc-coc.md | 28, 44-45, 53 | dòng 1–150 (hết phần tự sự; bỏ phần còn lại của Dữ liệu gameplay) | reviewer (tự đọc) |
| factions/SEC-08-thien-co-lau.md | 28, 45, 50, 53 | dòng 1–150 (hết phần tự sự; bỏ phần còn lại của Dữ liệu gameplay) | reviewer (tự đọc) |
| factions/SEC-09-huyen-am-cac.md | 28, 44, 46, 52 | dòng 1–150 (hết phần tự sự; bỏ phần còn lại của Dữ liệu gameplay) | reviewer (tự đọc) |
| weapons/divine/WPN-D06-huyen-quy-thuan.md | 20, 22, 29, 59 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D11-diet-hon-liem.md | 20, 22, 29, 51 | toàn bộ | reviewer (tự đọc) |
| world/world-rules.md | 8, 18, 62, 76 | toàn bộ | reviewer (tự đọc) |
| characters/historical/CHR-703-mac-vo-cuc.md | 9, 42, 83 | toàn bộ | reviewer (tự đọc) |
| factions/FAC-01-dai-chieu-hoang-trieu.md | 28, 45, 57 | vị trí trong hồ sơ; frontmatter dòng 28, dòng 40–62, 140–148 | reviewer (tự đọc) |
| weapons/divine/WPN-D03-pha-quan-kich.md | 20, 28, 58 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D04-thien-cong-dinh.md | 20, 27, 47 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D05-van-linh-an.md | 20, 27, 47 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D08-thien-co-ban.md | 20, 28, 58 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D12-vo-danh-cot.md | 20, 26, 86 | toàn bộ | reviewer (tự đọc) |
| characters/historical/CHR-704-tieu-liet.md | 9, 43 | toàn bộ | reviewer (tự đọc) |
| weapons/divine/WPN-D10-chieu-thien-an.md | 20, 31 | toàn bộ | reviewer (tự đọc) |
| characters/leaders/CHR-305-linh-huu.md | 58 | vị trí trong hồ sơ; dòng 50–166 | reviewer (tự đọc) |
| characters/leaders/CHR-308-co-huyen.md | 114 | vị trí trong hồ sơ; dòng 60–120 | reviewer (tự đọc) |
| factions/FAC-02-hoan-nguyen-giao.md | 53 | vị trí trong hồ sơ; dòng 25–90, 100 | reviewer (tự đọc) |
| factions/SEC-03-pha-quan-thuong-tong.md | 45 | vị trí trong hồ sơ; frontmatter dòng 28, dòng 38–58 | reviewer (tự đọc) |
| main-story/chapter-02.md | 40 | vị trí trong hồ sơ; dòng 30–50 | reviewer (tự đọc) |
| relationships/faction-relationships.md | 52 | vị trí trong hồ sơ; dòng 40–75 | reviewer (tự đọc) |
| side-stories/world-events/WE-02-than-binh-co-binh-phat-hien.md | 10 | toàn bộ | reviewer (tự đọc) |

Đọc thêm ngoài hồ sơ: CHR-106 (gần toàn bộ), systems/divine-weapons, systems/soul-rings, systems/cultivation-realms (trừ dòng 61–74), world/world-map, world/world-overview (toàn bộ), systems/martial-souls (phần cơ chế và các MS liên quan), weapon-holders-canon, CH-03, 04, 05, 07, 08, 09, 10 (các phân cảnh nhắc cổ sử), CHR-304, 306, 309, 403, 505 (các đoạn liên quan), registry (các dòng liên quan).

**Độ phủ: đủ.** Không có file nào trong hồ sơ chưa đọc.

## 5. Đối chiếu với vòng trước

### 5.1. P1-review-r2 (18 vấn đề)

| r2 | Nội dung | Trạng thái | Kiểm ở file hiện tại |
|---|---|---|---|
| P1-01 (TB) | Hệ quả của EVT-005 | Đã giải quyết | WH:32 nêu giới hạn từ Ước và ba ngoại lệ |
| P1-02 (TB) | Tốc độ tăng niên hạn | Đã giải quyết | CHR-311:62, :64; CHR-205 §3; WH:15; FAC-03:45. Tính lại khớp |
| P1-03 (TB) | Con đường nhận chủ HL 0 | Đã giải quyết | WH:55; D11:22, :51; D12:86 |
| P1-04 (TB) | Gốc lời kể "cô gái đi xuống" | Đã giải quyết | CHR-106:109 và dòng Động cơ |
| P1-05 | Bốn người trao cốt khi còn sống | Đã giải quyết | D01, D02, D06, D07: `owners` và §3 |
| P1-06 | "Hậu duệ" lập tông | Đã giải quyết | WH:59 |
| P1-07 | Hình học Cộng Minh Đài | **Giải quyết một phần** | Năm vị trí đã sửa đúng; còn sót CHR-403:108 → P1-05 |
| P1-08 | Mặc Sơ "người dẫn nghi thức đầu tiên" | Đã giải quyết | D11:22, weapon-ownership:125 |
| P1-09 | Câu Hiến Hoàn ở EVT-006 | Đã giải quyết | WH:35 |
| P1-10 | Người tham gia EVT-007 | Đã giải quyết | timeline:11; SEC-05:28 |
| P1-11 | Lúc tái phát hiện Hiến Hoàn | Đã giải quyết | CHR-701:68 |
| P1-12 | Thạch Thủ Chân và chữ trên bia | Đã giải quyết | D12:107 |
| P1-13 | Cốt chạm tim | Đã giải quyết | D02:102 |
| P1-14 | Gia tộc Mạnh | Đã giải quyết | SEC-03:45 |
| P1-15 | Xuất thân Hạ Hầu Tịch | Đã giải quyết | D02:48 |
| P1-16 | Dòng họ sở hữu trước khi lập tông | Đã giải quyết | D01:27, D02:27, D10:27 |
| P1-17 | Ai giấu S4 gần mười nghìn năm | Đã giải quyết | CHR-311:140. FAC-03 còn lệch về nguồn của S4, ghi mới ở P1-04 |
| P1-18 | Độ dài ký ức tập thể | Đã giải quyết | FAC-03:111 |

### 5.2. P0-P1-thu-hep và P0-P1-kiem-cuoi (phần P1)

| Nguồn | Nội dung | Trạng thái |
|---|---|---|
| thu hẹp P1-01 | Note `owners` của Mặc Sơ | Đã giải quyết (D11:22; weapon-ownership:125) |
| thu hẹp P1-02 | Đại từ "nó" ở CHR-106:109 | Đã giải quyết («nhịp ấy») |
| thu hẹp §5 | Trọng lượng Vô Danh Cốt | Đã giải quyết (D12:47) |
| kiểm cuối P1-01 | Chủ D11 năm 1003–1005 | Đã giải quyết (FAC-02:100) |
| kiểm cuối §5 | Ranh giới Sứ Giả ở FAC-03:72 | Đã giải quyết («từ 10 000 tới dưới 50 000») |

**Thống kê:** r2: 17/18 đã giải quyết, 1 giải quyết một phần (đưa vào P1-05), 0 còn nguyên. Thu hẹp và kiểm cuối: 5/5 đã giải quyết. **Hồi quy mới: 0.** Trừ P1-05, chín vấn đề còn lại đều có từ trước các lần sửa nhưng chưa vòng nào nêu.

## 6. Phân xử tồn đọng §3 và đề xuất quyết định thiết kế

- **Tồn đọng §3 giao cho P1:** không còn mục mở. Ba mục cũ (CHR-702 "C12 Chế Tác", CHR-311 "1/10 niên hạn", CHR-311 "−29 500") kiểm lại vẫn đúng.
- **Đề xuất cho §2 (lựa chọn thiết kế, không phải lỗi):**
  1. Hồn thú cổ có tỉ lệ niên hạn / tuổi thật ≈ 12,5 lần riêng ở thời điểm −7960 (Thương Ngô), cao hơn "khoảng mười lần" ở WH:15. Chấp nhận, vì câu ấy nói về hiện tại (310 000 / 31 500 ≈ 9,8) và khớp C92.
  2. Con đường 4 mất 3–6 tháng mà mười một cốt đều nhận chủ trong HL 0. Chấp nhận, vì 49 ngày rèn cộng 3–6 tháng vẫn nằm trong một năm.
- **Đề xuất cho §1:** thêm quyết định cho P1-01 (tầng tám / tầng chín), P1-02 ("dây thứ bảy", mẫu cũ `khúc thứ tám`), P1-04 (nguồn của S4, mẫu cũ `biết điều này từ ký ức Thú Kỷ`), và mở rộng mẫu của C82.

## 7. Ngoài giai đoạn

| Giai đoạn đích | File : dòng | Mô tả ngắn |
|---|---|---|
| P4 | characters/supporting/CHR-106-bach-uyen.md:24; relationships/character-relationships.md:143 (sinh tự động) | Gọi Thương Ngô là «Thú Chủ», trong khi mọi file khác gọi «Đình chủ» |
| P5 | characters/leaders/CHR-311-thuong-ngo.md:132; factions/FAC-03-mang-hoang-thu-dinh.md:122 ↔ main-story/chapter-05.md:48–52 | Hai hồ sơ nói Thương Ngô kể lại câu «hãy để mười hai bàn tay cùng giữ» ở CH-05, nhưng văn bản chương không có câu này |
| P6 | factions/SEC-05-van-linh-ngu-thu-coc.md:136, characters/leaders/CHR-305-linh-huu.md:166 ↔ factions/SEC-07-thanh-ha-duoc-coc.md:119 ↔ main-story/chapter-08.md:37 | Hai thứ cùng được gọi là chứng cứ thứ tư ở Hội Nghị Thiên Công (lời hứa Diêu Quang; bệnh án 1003), và CH-08 không nhắc thứ nào |
| P7 | factions/SEC-09-huyen-am-cac.md:130 | Hậu truyện 2001 ghi ghế Thất Huyền được lấp «lần đầu sau 1 478 năm»; tính từ HL 520 là 1 481 năm (1 478 là số của năm 1998) |

## 8. Gợi ý không bắt buộc

- Đồng bộ `prehistory_events` (trường tùy chọn, build-map không đòi; r2 cũng đã gợi ý). FAC-01 và SEC-08 ghi EVT-008 vì tổ tiên nhận cốt ở Hội Thề, các tông cùng tình huống thì không. Nếu làm: SEC-01, 02, 07, 09 thêm `[EVT-008]`; SEC-03 → `[EVT-008, EVT-020]`; SEC-04 → `[EVT-007, EVT-032]`; SEC-05 thêm `[EVT-005]`. Sơ đồ sẽ có thêm liên kết tiền sử.
- WPN-D04:47: có thể ghi rõ Công Dã Tử dùng vòm sọ **thô** làm lò, để người đọc không hỏi vì sao ông dùng "chế độ rèn" trước khi có ai nhận chủ.
- CHR-205:25 viết Xích Vẫn và Thương Ngô là «đồng liêu từ thời Thú Kỷ». Thú Đình lập năm −2400, nên «quen biết từ thời Thú Kỷ, đồng liêu từ khi lập Thú Đình» chính xác hơn.

## 9. Những gì chưa kiểm được và lý do

- **Sơ đồ HTML:** không mở, thuộc P8. Chỉ kiểm dữ liệu nguồn bằng `verify.sh --no-build`.
- **Phần Dữ liệu gameplay cuối file của SEC-07, 08, 09** và phần sau HL 1000 của các file tông, nhân vật: đọc lướt hoặc chỉ đọc khi cần đối chiếu; không đánh giá. Phát hiện tình cờ ghi ở §7.
- **Người dẫn nhận chủ D12 bằng cách nào ở nghi thức gốc:** không đánh giá lại, canon-decisions §3 đã giao cho P2.
- **P0 đang được review song song:** nếu P0 đổi divine-weapons §5.2 trong lượt này, cần khớp lại với P1-02.
