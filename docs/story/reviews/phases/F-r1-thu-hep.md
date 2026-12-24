# F vòng 1 – Review thu hẹp các chỗ sửa ở CHANGELOG 1.30

> Reviewer độc lập, không tham gia viết hay sửa. Ngày 2026-12-24. Đường dẫn tính từ `story/`.

## 1. Tóm tắt

- **Đã kiểm 41/41 thay đổi:** 33 chỗ sửa tay (thuộc 23 ID của `story-review.md` §2), 2 dòng sinh lại ở `character-relationships.md`, 6 dòng mới C268–C273 ở `canon-decisions.md`.
- **Cách chia việc:** tự kiểm toàn bộ, không dùng agent con.
- **Kết quả: 4 vấn đề, đều mức Thấp** (Nghiêm trọng 0 · Cao 0 · Trung bình 0 · Thấp 4). Một chỗ còn sót cách viết cũ trong truyện; ba chỗ nằm ở dòng canon mới.
- 23 sửa đều đúng ý vấn đề gốc và không sinh mâu thuẫn mới trong truyện.
- `verify.sh --no-build`: ĐẠT (build-map 0 lỗi, 0 cảnh báo; canon-lint 255 quyết định, 0 chỗ sót).
- Thử thêm trên bản sao ngoài dự án: chạy canon-lint mới trên bản trước khi sửa để xem sáu regex có bắt được câu cũ; để trống `territory` của SEC-05 để thử sửa 10.2.

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| F-01 | Sửa 9.3 còn sót một chỗ: file tông vẫn nói Cơ Huyền "công khai" ở CH-07, và với cả "nhóm chính" | Thấp | Sửa thiếu chỗ (A) | Thân phận dòng Mặc | factions/SEC-08-thien-co-lau.md:139 ↔ main-story/chapter-07.md:49; characters/leaders/CHR-308-co-huyen.md:166, :167 | «Cơ Huyền công khai gốc Thái Hằng với nhóm chính» ↔ CH-07 «trước Tần Mặc, Tô Vấn và Thạch Kiên, Cơ Huyền kể sự thật»; CHR-308:167 đặt «công khai gốc Thái Hằng» ở CH-08 | SEC-08:139 → «Cơ Huyền kể riêng gốc Thái Hằng cho Tần Mặc, Tô Vấn và Thạch Kiên». Phần còn lại của dòng giữ nguyên |
| F-02 | C268 ghi Ôn Dư "không nói với ai" mà không có mốc kết thúc, trong khi cô đã thú nhận năm 2000 | Thấp | Canon sai phạm vi (B) | Ôn Dư – Trình Dĩ | reviews/canon-decisions.md:282 ↔ characters/supporting/CHR-103-on-du.md:138 | C268 «im lặng, không nói với ai» ↔ CHR-103 «Thừa nhận trước Thập Nhị Minh, sau khi Trình Dĩ bị bắt (2000.04), rằng cô đã giấu bình độc năm 1997» | C268, cột Chuẩn → «Cô ngờ Trình Dĩ từ 1997 nhưng im lặng; chỉ thừa nhận trước Thập Nhị Minh sau khi hắn bị bắt (2000.04) (F 7.1)»; cột Nguồn → «CHR-103 §17, Tuyến truyện riêng; SEC-07» |
| F-03 | C272 trỏ sai mục nguồn: lời hứa năm 1995 nằm ở §8, còn §19 là lúc hắn vỡ mộng ở CH-08 | Thấp | Canon sai nguồn | Trình Dĩ | reviews/canon-decisions.md:286 ↔ characters/disciples/CHR-504-trinh-di.md:73, :120 | C272 nguồn «CHR-504 §19» ↔ §19 «Giáo chủ chưa bao giờ hứa "hồi sinh" ai, chỉ hứa "hợp nhất"»; §8 «Ách không nói rằng "về nhà" nghĩa là hợp nhất» | C272, cột Nguồn → «CHR-504 §8 (1995); §19 là lúc hắn biết sự thật» |
| F-04 | Regex của C269 không bắt được câu cũ ở WPN-D08, một trong hai chỗ mà quyết định này sửa | Thấp | Công cụ (J) | canon-lint | reviews/canon-decisions.md:283 | `CH-07[^.]{0,50}công khai…` dừng ở dấu chấm trong link «[CH-07](../../main-story/chapter-07.md), bà công khai thân phận dòng Mặc». Chạy trên bản trước khi sửa, C269 chỉ báo CHR-101:125 | C269, cột Mẫu cũ → `(CH-07.{0,80}bà\|buộc phải) công khai thân phận dòng Mặc\|công khai gốc Thái Hằng với nhóm chính`. Vế đầu đã thử: bắt cả hai câu cũ, 0 dòng khớp ở bản hiện tại. Vế sau bắt F-01, nên thêm cùng lúc với sửa F-01 |

## 3. Kết quả theo từng thay đổi

| ID gốc | File (số chỗ) | Kết quả |
|---|---|---|
| 0.1 | CHR-405 (6) | Ổn. Các chỗ gọi theo bậc («làm Ước Lão» năm 1960, phân loại) giữ đúng |
| 0.2 | registry (1) | Ổn, khớp mã đối chiếu |
| 7.1 | CHR-103 (2) | Ổn, khớp §17, §18, SEC-07 và CHR-307:118 |
| 7.2 | CHR-002 (1) | Ổn. Khác đề xuất: bỏ hẳn mục (3) và đánh số lại. CH-06 không có việc này; không nơi nào khác nhắc tới |
| 7.3 | CH-07 (1) | Ổn. Khác đề xuất: thêm «đang được dìu đi», khớp việc Thạch Kiên đã gục và được Tô Vấn kéo thoát (C190). Câu thoại trùng nguyên văn CHR-201:206 |
| 7.4 | CHR-201 (1) | Ổn. 1784 + 400 − 168 = 2016; từ 1998 còn 18 năm, mỗi năm mất hai thì khoảng 9 năm |
| 7.5 | CHR-504 (1) | Ổn, khớp §16 và §19 |
| 7.6 | CHR-104 (2) | Ổn, khớp CHR-505:18, :22, :69 |
| 7.7 | CHR-104 (1) | Ổn. 1985 − 1979 = 6 tuổi; vào Các 1987 khớp `sect_history` |
| 7.8 | CHR-202 (1) | Ổn, chỉ đổi thứ tự |
| 7.9 | CHR-107 (1) | Ổn, khớp CH-08:62; không mất nội dung khi gộp |
| 7.10 | CHR-406 (1), CHR-703 (1) | Ổn, khớp CH-02:97 và CH-07 phân cảnh 5 |
| 8.1 | CH-05 (1), CHR-004 (1) | Ổn. Khác đề xuất: bỏ «trong bầy nàng đã trấn an», thêm «linh thú đồng hành», đúng chữ của CH-07:61 và SEC-05:135 |
| 8.2 | CH-03 (1) | Ổn, khớp :52 và CHR-703:124 |
| 8.3 | story-overview (1) | Ổn, khớp CH-10:118 |
| 8.4 | CH-09 (1) | Ổn |
| 8.5 | CHR-705 (1) | Ổn, khớp :67, :68 |
| 9.1 | CH-04 (1) | Ổn. Khác đề xuất: tách ý định của Lệ Thừa Chu (bắt cậu) khỏi việc hẹn Giáo (trợ lực chính biến), và trỏ về CHR-201 §8. Khớp CHR-201:105 và việc Tranh có mặt ở phân cảnh 6 |
| 9.2 | timeline (1) | Ổn. 21 tháng, trong khoảng 1–2 năm của world-rules §1.2; liền với C219 |
| 9.3 | WPN-D08 (1), CHR-101 (1) | Hai chỗ đã sửa ổn; còn sót SEC-08:139 (**F-01**). Không thêm EVT-122 và CH-08 vào frontmatter WPN-D08 là đúng: các tông để Nguyên Cốt ở lại tông (CH-08 phân cảnh 1) và EVT-122 không có WPN-D08 trong `participants` |
| 10.1 | README (1) | Ổn, đủ và đúng sáu trường trong mã |
| 10.2 | build-map (1) | Ổn. Khác đề xuất thứ hai: sửa mã, README:281 nhờ vậy đúng nguyên văn. Để trống `territory` của SEC-05 trên bản sao thì có cảnh báo `TERRITORY`; dữ liệu thật 0 cảnh báo |
| 11.1 | WE-01 (1) | Ổn, đủ các địa danh ở :22 |
| (sinh) | character-relationships (2) | Ổn, khớp `note` ở CHR-104 và CHR-405 |

**Sáu dòng canon mới**

| Dòng | Sự thật và nguồn | Regex bắt câu cũ |
|---|---|---|
| C268 | Thiếu mốc 2000.04 (**F-02**) | Có |
| C269 | Đúng nguồn CH-07, CH-08 | Chỉ một trong hai chỗ (**F-04**) |
| C270 | Đúng, CHR-201 §3 | Có |
| C271 | Đúng, timeline §2 | Có |
| C272 | Sự thật đúng, sai mục nguồn (**F-03**) | Có |
| C273 | Đúng, SEC-05 §6 | Có |

## 4. Độ phủ

Đã kiểm 41/41 thay đổi; chưa kiểm: 0. `graph.json` chỉ xem phần khác biệt đầu file; `story-map.html` không mở trên trình duyệt.

## 5. Ngoài phạm vi

Không có.
