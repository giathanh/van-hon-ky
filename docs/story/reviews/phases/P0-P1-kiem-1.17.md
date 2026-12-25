# Kiểm các thay đổi của CHANGELOG 1.17

Người review: Story Reviewer độc lập (không tham gia viết hay sửa bộ tài liệu). Ngày: 2026-12-24.

## 1. Tóm tắt

- **Phạm vi:** dòng CHANGELOG 1.17, xử lý 6 vấn đề ở [P0-P1-chay-lai-thu-hep](P0-P1-chay-lai-thu-hep.md) §2. Không review lại phần khác.
- **Kết quả:** 4/6 chỗ Ổn, 2/6 chỗ có vấn đề do chính câu sửa tạo ra.
- **Số vấn đề: 0 Nghiêm trọng · 0 Cao · 0 Trung bình · 3 Thấp** (thêm một lỗi tên riêng ở chính dòng CHANGELOG).
- **Cơ học:** `verify.sh --no-build` ĐẠT (0 lỗi, 0 cảnh báo, 12/12 cốt, khối sinh khớp nguồn, canon-lint 119 quyết định sạch).

## 2. Kết quả từng chỗ

| Vấn đề gốc | Kết quả | Ghi chú kiểm |
|---|---|---|
| P0-01 – CHR-505:85, CHR-506:82 | Ổn | Khớp C52, C108, thang §6.1 và ngưỡng R4 của Địa phẩm. "Phàm" cho chiến pháp hợp lệ: cultivation-techniques §2 ghi phẩm Phàm «Ai cũng học được», không giới hạn cho tâm pháp. Không cảnh nào của hai nhân vật ở CH-02, CH-05, CH-07 … CH-10 dùng chiến pháp Địa phẩm. Đã rà mục Công pháp của CHR-501 … CHR-506 và 4 nhân vật chính: không còn đệ tử ngoại môn nào vận Địa phẩm |
| P0-02 – balance-sim, power-balance §3.8 | Ổn | Xem §3 |
| P0-03 – weapons:286 | Ổn | Khớp CHR-106:15 (hồn thú còn sống), CHR-405, CHR-307, CHR-504 (lấy từ thú đã chết), world-rules §2.4, §4.2 (Cốt Ma là hồn thú dị biến) |
| P0-04 – SEC-01:107, weapons:176 | Ổn | S01: truy/thoát hạng 1/2/1, thám hiểm 1/1/1, đấu đơn 10/7/3. S06: quần chiến 8/8/8, thám hiểm 7/7/7, hỗ trợ đội 8/8/8. factions/README:28 «Tốc độ, đấu tay đôi» là cột Lối chiến đấu, không xếp hạng |
| P1-01 – FAC-01:145 | **Có vấn đề** (K-01) | Hết mâu thuẫn với chi Mặc Ẩn và Giáo, nhưng thêm chữ "trong triều" làm sai mốc thời gian |
| P1-02 – SEC-09:99 | **Có vấn đề** (K-02) | Giải thích được Cầm Vân Khanh, nhưng "cả đảo" gồm luôn Nhạc Linh |

## 3. Luật chữ và mã của tiêu chí (c)

- Mã: `refRank = 1 + số cốt mốc có điểm cao hơn`; top 3 là `refRank ≤ 3`, tức có tối đa 2 cốt cao hơn. Khớp «không quá hai cốt mốc có điểm cao hơn».
- Bottom 3 là `refRank ≥ 10`, tức có ít nhất 9 cốt cao hơn, nên tối đa 12 − 9 = 3 cốt bằng hoặc thấp hơn. Khớp «không quá ba cốt mốc có điểm bằng hoặc thấp hơn», kể cả khi điểm bằng nhau.
- Thử 1 500 thiết kế (1/5 là bản chép cốt, có 2 106 lượt điểm bằng nhau): luật chữ và mã cho cùng kết quả ở cả 1 500.
- 12 bản chép cốt đều đạt. Hạng của 6 tình huống đội trùng cốt gốc; đấu đơn lệch nhiều nhất 2 bậc (D01: 4 → 6). Chú thích ở balance-sim.mjs:650 đúng.
- `--candidate nguy-than-hop-le.json`: ĐẠT. Hạng in ra (thám hiểm 1, truy/thoát 2; quần chiến 12, boss 12, hỗ trợ đội 10) khớp với «(c) đạt». File `profile-tien-tong.json` in «so với 11 mốc», đúng.

## 4. Bảng vấn đề

Đường dẫn tính từ `story/`.

| ID | Mức độ | File : dòng | Trích nguyên văn | Vấn đề | Câu thay thế | Chỗ phải sửa |
|---|---|---|---|---|---|---|
| K-01 | Thấp | factions/FAC-01-dai-chieu-hoang-trieu.md:145 ↔ :6, :47; world/world-history.md:96 | «Từ khi Thái Hằng diệt vong (HL 1003), trong triều không còn ai hiểu nó, cho tới CH-04.» ↔ «**HL 1010 – lập quốc**» | Hoàng triều lập năm 1010, nên năm 1003 chưa có "trong triều"; "không còn" lại hàm ý trước đó trong triều có người hiểu | «Thái Hằng đã diệt vong (HL 1003) trước khi hoàng triều lập quốc (HL 1010), nên hoàng gia giữ bản chép mà không ai hiểu nó, cho tới CH-04.» | Chỉ FAC-01:145 |
| K-02 | Thấp | factions/SEC-09-huyen-am-cac.md:99 ↔ characters/disciples/CHR-505-nhac-linh.md:67, :70, :71; main-story/chapter-05.md:37 | «Đoạn mở đầu vang qua mặt hồ nên cả đảo đều quen tai.» ↔ CHR-505:71 «Cầm Vân Khanh nhận ra giai điệu cô ngân giống đoạn mở đầu của **Âm Quyển**» | Nhạc Linh ở đảo từ 1990 và có Tâm Âm. Nếu cả đảo quen tai, cô phải tự nhận ra khúc hát cô nghe từ tháng 5/1998, không cần đợi Vân Khanh nhận ra ở CH-05 (1999.03) | «Đoạn mở đầu vọng tới khu nội môn quanh đình nên đệ tử nội môn đều quen tai; khu ngoại môn ven đảo chỉ nghe loáng thoáng.» Vân Khanh là nội môn, Nhạc Linh chưa vào nội môn; đình ở giữa đảo (WPN-D09:58) | Chỉ SEC-09:99. CH-05:37, CHR-505:71, CHR-104:113 giữ nguyên |
| K-03 | Thấp | CHANGELOG.md:43 | «Nhạc Linh, Tiểu Hổ chưa dùng chiến pháp Địa phẩm» | Sai tên: CHR-506 là **Tiểu Hồ** (con cáo nhỏ) | «Nhạc Linh, Tiểu Hồ chưa dùng chiến pháp Địa phẩm» | Chỉ CHANGELOG:43 (các file truyện đều viết đúng) |

## 5. Ngoài phạm vi

- **P3** – characters/leaders/CHR-309-tich-dao.md: năm 1983 Tịch Dao nghe «một giai điệu lạ» vọng lên từ đất, cùng giai điệu Nhạc Linh nghe (mục Bí mật 2), tức giống đoạn mở đầu Âm Quyển. Bà tấu Âm Quyển mỗi đêm trăng tròn từ 1940 nên khó coi là "lạ". Có từ trước 1.17.
- **P3** – characters/supporting/CHR-104-cam-van-khanh.md:99 «khúc cổ cầm thiêu»: lỗi gõ, đúng là «thiêng». Có từ trước 1.17.
