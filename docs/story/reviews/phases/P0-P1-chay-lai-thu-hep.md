# Review thu hẹp lô P0-P1-chay-lai (CHANGELOG 1.16 và 1.16.1)

Người review: Story Reviewer độc lập (không tham gia viết hay sửa bộ tài liệu). Ngày: 2026-12-24.

## 1. Tóm tắt

- **Phạm vi:** 39 thay đổi: 28 mục P0-01…P0-28, đợt chỉnh trục 12 cốt đi kèm P0-01…05, 10 mục P1-01…P1-10. Đối chiếu bằng diff trước/sau khi sửa: 38 file, 108 hunk, đã xem hết.
- **Chia việc:** dưới 40 thay đổi nên tự kiểm, không dùng agent con.
- **Cách kiểm:** đọc từng đoạn đã sửa cùng đoạn xung quanh và vấn đề gốc; đọc mã `balance-sim.mjs` đối chiếu power-balance §3.8, §5; chạy mô phỏng cho cả bốn cấp và ba file mẫu; viết phép thử riêng trên bản copy ngoài dự án (bỏ từng hiệu ứng, bỏ từng nhược điểm, chép 12 cốt làm Ngụy Thần, trục âm, chi phí tự khai, 3 750 thiết kế ngẫu nhiên đạt chuẩn); grep theo ý các câu tả điểm mạnh/yếu, hạng, tỉ lệ thắng trên toàn `story/`.
- **Trạng thái cơ học:** `verify.sh --no-build` ĐẠT (0 lỗi, 0 cảnh báo, 12/12 cốt, khối sinh khớp nguồn, canon-lint 118 quyết định sạch).
- **Số vấn đề: 0 Nghiêm trọng · 0 Cao · 1 Trung bình · 5 Thấp (6).**
- **Điểm chính:** phần mô phỏng đã đúng với mô hình trong tài liệu và bộ trục mới đạt thật. Vấn đề Trung bình duy nhất là P0-16 sửa chưa hết: hai hồ sơ đệ tử chưa vào nội môn vẫn dùng chiến pháp Địa phẩm.

## 2. Bảng vấn đề

Đường dẫn tính từ `story/`.

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P0-01 | P0-16 sửa thiếu chỗ. Sau khi SEC-09 chuyển Thất Huyền Cầm Phổ sang bậc nội môn, Nhạc Linh (R2-T6 → R3-T4, chưa vào nội môn) vẫn dùng đúng chiến pháp ấy. Tiểu Hổ (R2, dưới ngưỡng nội môn R3) cũng dùng chiến pháp Địa phẩm. Cả hai còn dưới cảnh giới tối thiểu R4 của Địa phẩm | Trung bình | Nhất quán luật | Nguồn Địa phẩm (C52, C108) | characters/disciples/CHR-505-nhac-linh.md:85 (cùng :84); characters/disciples/CHR-506-tieu-ho.md:82 ↔ factions/SEC-09-huyen-am-cac.md:145, :146; systems/cultivation-techniques.md:20, :58, :59; player-progression/disciple-management.md §6.1 | CHR-505:85 «Chiến pháp: **Thất Huyền Cầm Phổ** (Địa) chuyển thể cho sáo» · CHR-505:84 «bậc 1 chỉ mở khi cô lên R4 và vào nội môn» · CHR-506:82 «Chiến pháp: **Lưu Tinh Phi Châm** (Địa), chuyển thể cho đá ném» ↔ SEC-09:146 «Cầm Sư (nội môn) \| R3 + 500 cống hiến \| Thất Huyền Cầm Phổ (Địa phẩm)» · C108 «Địa phẩm dạy từ nội môn; ngoại môn chỉ học Huyền phẩm» · cultivation-techniques:20 «**Địa** \| +10% \| ×1,3 \| R4» | **Chuẩn:** C108. **Sửa** CHR-505:85 → «- Chiến pháp: chưa có. Vân Khanh dạy trước phần nhạc của **Thất Huyền Cầm Phổ** (Địa) và **Tịch Âm Thất Điệu** (bí truyền), chuyển thể cho sáo; cô mới thuộc giai điệu, chỉ vận được trong chiến đấu khi vào nội môn và lên R4.» CHR-506:82 → «- Chiến pháp: thủ pháp ném đá tự học ở phố chợ (Phàm). Tô Vấn mới cho cậu xem vài thức đầu của **Lưu Tinh Phi Châm** (Địa); cậu phải vào nội môn và lên R4 mới vận được.» |
| P0-02 | Phép kiểm Ngụy Thần nay xét tiêu chí (c) theo hạng so với 12 cốt mốc, nhưng kết quả in ra vẫn là hạng trên 13, và luật §3.8, §5.4 không ghi cách xếp hạng này dù CHANGELOG 1.16 dẫn tới §3.8. Trong 3 750 thiết kế thử đạt chuẩn, 409 (11%) được báo «(c) đạt» dù không tình huống nào in hạng 11–13 hoặc không có hạng 1–3 | Thấp | Gameplay | Kiểm Ngụy Thần | tools/balance-sim.mjs:980, :650; systems/power-balance.md:43 ↔ tools/balance-sim.mjs:651, :664 | :980 «(hạng ${r.rank[k]}/${n})» ↔ :664 «ranks.some(x => x >= refIds.length - 2)» với `ranks = Object.values(r.refRank)`. Ví dụ: base D03, trục 96/48/51/112/78/53/38 in hạng thấp nhất 10/13 mà (c) vẫn đạt. Chú thích :650 «bản chép một cốt nhận đúng hạng của cốt ấy» không đúng với đấu đơn (bản chép D01 hạng 6, D01 hạng 4), vì trung bình đấu đơn của bản chép gồm cả trận với bản gốc | :980 → `(hạng ${r.refRank[k]} so với ${n - 1} mốc)`. Chú thích :650 → «… nên bản chép một cốt nhận hạng của cốt ấy (riêng đấu đơn có thể lệch 1–2 bậc)». power-balance:43, sau «khi đấu với 12 Nguyên Cốt» thêm: «(hạng ở tiêu chí c tính so với 12 cốt: top 3 là có tối đa 2 cốt điểm cao hơn, bottom 3 là có ít nhất 9 cốt điểm cao hơn)». Không đổi kết quả đạt/trượt |
| P0-03 | Định nghĩa hồn hạch mới chỉ nhận hồn hạch «còn lại trong xác», trong khi Bạch Uyên còn sống có hồn hạch bị tổn thương | Thấp | Thuật ngữ | Hồn hạch (P0-23) | systems/weapons.md:286 ↔ characters/supporting/CHR-106-bach-uyen.md:15 | «**Hồn hạch** là lõi bản hồn còn lại trong xác hồn thú» ↔ «Kinh Hồng Nhất Kiếm xuyên vai ở CH-09 (EVT-127) làm tổn thương hồn hạch» | weapons:286 câu đầu → «**Hồn hạch** là lõi bản hồn của hồn thú; khi hồn thú chết, nó còn lại trong xác và lấy ra làm vật liệu được, xếp phẩm theo niên hạn như hồn hoàn.» CHR-106:15 giữ nguyên |
| P0-04 | SEC-01 vẫn được tả đấu đơn «hàng đầu đại lục» sau khi bảng đổi: D01 rơi khỏi top 3 (hạng 2 → 4, thắng 50,7%, thua D06, D08, D10, D11); dòng S01 hạng 10 ở Linh, 7 ở Bảo, chỉ mạnh ở Thánh (hạng 3) | Thấp | Cân bằng tông | Thế mạnh S01 (C49) | factions/SEC-01-thien-phong-kiem-cac.md:107 ↔ systems/weapons.md:171, :223, :241, :259; systems/divine-weapons.md §3.2 | «Đấu đơn và truy kích hàng đầu đại lục» ↔ weapons:171 «Thám hiểm, truy/thoát (đấu đơn mạnh ở Thánh)» · divine-weapons §3.2 dòng D01 «101 (4)» | SEC-01:107 cột Thế mạnh → «Truy kích và thám hiểm hàng đầu đại lục; đấu đơn mạnh khi có Thánh khí». Cột Điểm yếu giữ nguyên. CHR-002:186 giữ nguyên (nói về lối chơi của nhân vật, không xếp hạng) |
| P1-01 | Câu sửa ở FAC-01 nói sau HL 1003 không ai còn hiểu lời gợi ở tầng tám. Chi Mặc Ẩn ở Thiên Cơ Lâu và Hoàn Nguyên Giáo đều còn giữ tri thức về nghi thức suốt thời gian đó | Thấp | Logic tri thức | Diêu Quang Bia (C112) | factions/FAC-01-dai-chieu-hoang-trieu.md:145 ↔ factions/SEC-08-thien-co-lau.md:47, :80, :123; factions/FAC-02-hoan-nguyen-giao.md:93 | «Từ khi Thái Hằng diệt vong (HL 1003), không ai còn hiểu nó, cho tới CH-04.» ↔ SEC-08:47 «Ông thuộc lòng một phần nghi thức (phần "vị trí và thứ tự" cộng minh) và truyền khẩu lại» · FAC-02:93 «**Nửa nghi thức "đảo chiều"** lấy từ ký ức Mặc Uyên» | FAC-01:145 → «Từ khi Thái Hằng diệt vong (HL 1003), trong triều không còn ai hiểu nó, cho tới CH-04.» |
| P1-02 | Lệ mới chỉ cho bậc Tri Âm trở lên dự nghe Âm Quyển, trong khi Cầm Vân Khanh ở bậc nội môn tới 2001.04 mà CH-05 (1999.03) đã nhận ra đoạn mở đầu. Bản cũ («toàn Các tấu») giải thích được việc này, bản mới thì không | Thấp | Logic tri thức | Lệ tấu Âm Quyển (C118) | factions/SEC-09-huyen-am-cac.md:99 ↔ main-story/chapter-05.md:37; characters/supporting/CHR-104-cam-van-khanh.md:77; SEC-09:68 | «chỉ đệ tử từ bậc Tri Âm trở lên được dự nghe trong đình» ↔ CH-05:37 «Cầm Vân Khanh nhận ra giai điệu cô bé ngân giống đoạn mở đầu của khúc thiêng **Âm Quyển**» · CHR-104:77 «Cô vẫn ở bậc nội môn; bậc chân truyền (Tri Âm) … chỉ mở sau khi cô lên R5 (2001.04)» | SEC-09:99 → «4. Mỗi đêm trăng tròn, Các chủ tấu Âm Quyển một lần ở Tịch Âm Đình; chỉ đệ tử từ bậc Tri Âm trở lên được dự nghe trọn khúc trong đình. Đoạn mở đầu vang qua mặt hồ nên cả đảo đều quen tai.» Khớp SEC-09:46 (mặt hồ khuếch đại âm thanh) và SEC-09:147 |

## 3. Kết quả theo từng thay đổi

### 3.1. CHANGELOG 1.16 (luật nền & cân bằng)

| Thay đổi | Kết quả | Ghi chú kiểm |
|---|---|---|
| P0-01 quần chiến | Ổn | `O * D / enemyOutF` đúng §5.3. Thêm 20 KC làm điểm quần chiến tăng ở cả 12 cốt (+2,2 đến +3,6). Bỏ *U Minh Loạn Hồn*: D09 giảm 7,5 điểm |
| P0-02 chống thả diều | Ổn | `X.r.antiKite` đúng §5.2. Bỏ hiệu ứng: D11 giảm 0,5 điểm đấu đơn, 9 điểm truy/thoát |
| P0-03 chặn đòn chí tử | Ổn | Tính như khiên ở cả đấu đơn và `selfSustain`. Bỏ hiệu ứng: D05 giảm 6,5 điểm đấu đơn |
| P0-04 hư ảnh 65% | Ổn | Một hằng `K.SUMMON_HIT` cho bảng giá, đấu đơn và tình huống đội; §5.2 đã ghi |
| P0-05 nhược điểm D07, D08 | Ổn | D07: mọi chức năng của châm trong `kit` đều chịu mất châm. D08: mọi hiệu ứng của đặc năng nhân `setupF` = 0,883 ở đấu đơn, cộng 10 giây không ra đòn khi bị phục kích. Tác động đo lại ≈ 14 điểm trục (D07) và ≈ 20 (D08), trước là 4 và 2; nay cùng khoảng với các cốt khác (8–57). §5.2 mô tả khớp mã |
| Chỉnh trục 12 cốt | Ổn | Σ trục, chi phí, hoàn trả của cả 12 cốt không đổi; tổng 560; mọi trục từ 0 tới 187 (trần 196). 12/12 đạt (a)–(g). «Phần lớn các trục lệch không quá 8 điểm» đúng: 80/84. PT 0 của D11 hợp lệ theo §3.8 và khớp mô tả «người cầm mỏng manh» |
| Mô tả điểm mạnh/yếu theo bảng mới | Có vấn đề (P0-04) | D01–D12 §9, weapons §3.3 (11 dòng × 3 cấp), power-balance §5.4, SEC-02…SEC-09, CHR-002…004, sect-founding:83 đã đối chiếu; chỉ SEC-01:107 lệch |
| P0-06 kiểm đầu vào | Ổn | Trục âm và `special_cost: 77` đều trượt (budget) |
| P0-07 bản chép một cốt | Có vấn đề (P0-02) | Kết quả đúng: cả 12 bản chép đạt. Phần in ra và phần luật chưa theo |
| P0-08 đổi profile | Ổn | Khớp sect-founding §5, sect-development §1.2 |
| P0-09 thế mạnh S02 | Ổn | Khớp hạng ở weapons §3.5 và D02 |
| P0-10 tôi thân | Ổn | Không còn chỗ nào nói chỉ số vĩnh viễn |
| P0-11 lợi thế bí truyền | Ổn | 5 656 / 5 454 = 1,037 ≈ +4% |
| P0-12 pháp bảo | Ổn | Rà 11 pháp bảo ở §4 và các mẫu §3: không món nào vượt trần 15% theo cách quy đổi mới (hút máu 5% ≈ 6,8 / 23,1 điểm) |
| P0-13 Vô Tướng quên mặt | Ổn | Khớp CHR-201:108, :134 |
| P0-14 chưa rèn cấp Thần | Ổn | Khớp world-rules §4.1, divine-weapons §6 |
| P0-15 Suối Thanh Tâm | Ổn | |
| P0-16 Địa phẩm từ nội môn | Có vấn đề (P0-01) | SEC-09 và CHR-401 đúng; sót CHR-505, CHR-506 |
| P0-17 Hồn Phệ 2 tầng | Ổn | min(2; 90/60) = 1,5, giá trị 23,4 không đổi |
| P0-18 lý do khắc chế D11 | Ổn | D11 – D07 = 63/37 |
| P0-19 trần 3 địch D10 | Ổn | |
| P0-20 công thức Ước Phản | Ổn | Bảng giá trị ra 12,3, khai báo 12 |
| P0-21 câu dưới §3.5 | Ổn | S07 hạng 11/10/10, S09 hạng 7/11/11 |
| P0-22 bước cường hóa | Ổn | Khớp world-map LOC-27, LOC-19 |
| P0-23 hồn hạch | Có vấn đề (P0-03) | Phần nguồn hợp pháp đúng world-rules §4.2 |
| P0-24 phi hành khí | Ổn | |
| P0-25 Cô Vương | Ổn | |
| P0-26 dẫn mục đấu giá | Ổn | |
| P0-27 Diện Cụ khi R6 | Ổn | |
| P0-28 kiểm profile WE-02, WE-06 | Ổn | |

### 3.2. CHANGELOG 1.16.1 (thế giới, sự kiện, chương)

| Thay đổi | Kết quả | Ghi chú kiểm |
|---|---|---|
| P1-01 tầng tám / tầng chín | Có vấn đề (P1-01) | world-history:27, :39, :55, CHR-701:69, D12:45 khớp nhau và khớp CH-04, CH-09, CHR-001:160, world-map:108; chỉ câu ở FAC-01 lệch |
| P1-02 dây thứ bảy | Ổn | divine-weapons:167, D09:102, D12:84 khớp SEC-09, CHR-309; không còn «khúc thứ tám» |
| P1-03 mục tiêu Bạch Uyên | Ổn | |
| P1-04 nguồn của S4 | Ổn | Khớp CHR-311, CH-05, CH-09 |
| P1-05 sơ đồ Công Dã Tử | Ổn | Khớp C82 |
| P1-06 lời đề từ D11 | Ổn | |
| P1-07 đêm trước lễ rèn | Ổn | Khớp SEC-09:44 |
| P1-08 lệ học y – độc | Ổn | |
| P1-09 lệ tấu Âm Quyển | Có vấn đề (P1-02) | Người tấu và nơi tấu đúng D09, CHR-309 |
| P1-10 Thương Ngô ≈ −7960 | Ổn | |

## 4. Độ phủ

Đã kiểm **39/39** thay đổi (108/108 hunk của diff). Chưa kiểm: **0**.

## 5. Ngoài phạm vi

- **P3, P7** – player-progression/disciple-management.md §6.1 cho nội môn từ R3 học «Công pháp Địa», còn cultivation-techniques:20 đặt cảnh giới tối thiểu của Địa phẩm là R4. Có thể hiểu là học ở R3, trang bị từ R4; nên ghi một câu cho rõ.
- **P7** – systems/divine-weapons.md §6 gọi Phó Viêm là «nhân vật đầu tiên phác ra bản thiết kế» Ngụy Thần, còn CHR-304:123 nói Công Dã Phong đã phác một bản năm 1980 rồi đốt. Nên thêm «còn lưu lại» sau «bản thiết kế».
- **Gợi ý** – systems/weapons.md §3.3 dòng S06: ngoặc «(thám hiểm, hỗ trợ đội hạng 7–8)» có thể thêm «quần chiến», vì sau khi sửa mã S06 đứng hạng 8 ở cả ba cấp. Câu hiện tại không sai.
