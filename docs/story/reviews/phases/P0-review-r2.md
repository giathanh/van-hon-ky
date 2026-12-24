# Review giai đoạn P0 · Luật nền & cân bằng – vòng 2

Reviewer độc lập, 2026-12-24. Bảng sự thật chi tiết: scratchpad `review-P0-r2/facts.md` (41 dòng).

## 1. Tóm tắt

**Phạm vi:** 13 file mục A của hồ sơ P0 (đọc toàn bộ) và frontmatter `kit` cùng §1–§9 của 12 file `weapons/divine/WPN-D*` (đọc toàn bộ phần này; lịch sử chủ sở hữu chỉ ghi nhận sang §7). Đối chiếu thêm với `canon-decisions.md`, `CHANGELOG.md` (soi kỹ 1.7, 1.7.1, 1.7.2), `disciple-management §6.1`, mã `tools/balance-sim.mjs` và phần kiểm tuổi, cảnh giới, ngân sách của `tools/build-map.mjs`.

**Cách kiểm:**
- `verify.sh --no-build`: ĐẠT (build-map 0 lỗi, 0 cảnh báo; balance-sim 12/12; `--check-docs` khớp; canon-lint 41 quyết định, 0 chỗ sót).
- `balance-sim` mặc định và `--tier linh|bao|thanh`: 12/12 cốt và 11/11 dòng mỗi cấp đều đạt. `--candidate` với 3 file mẫu cho kết quả đúng nhãn: `nguy-than-hop-le` ĐẠT, `nguy-than-don-cong` TRƯỢT (a, b, e, g), `profile-tien-tong` ĐẠT cả ba cấp.
- Tính lại toàn bộ số học: bảng UL 10 cảnh giới, bảng tuổi tối thiểu, ngân sách và tỉ lệ bậc/cấp, ngân sách pháp bảo, 11 profile tông, tổng ngân sách 12 cốt, các tỉ lệ dân số, các ví dụ tương thích, các ví dụ số trong file D (D05 2,5/3; D10 64%; D11 143/147 năm; D12 995 năm).
- Lập bảng sự thật 41 luật/con số. Mỗi luật vừa sửa ở 1.7–1.7.2 đều được grep theo ý bằng `canon-lint --test` (Hồn Áp "dưới/< 25%", điểm triều "×2/gấp đôi", "1/10 tuổi/niên hạn", "Vô … 80", "tuổi tối thiểu"…).
- Săn đủ 10 loại A–J của Danh mục lỗi lặp lại.

**Kết quả:** 11 vấn đề: **0 Nghiêm trọng · 0 Cao · 6 Trung bình · 5 Thấp.** Các luật khóa chính (Hồn Áp ≤ 25%, nguồn B binh khí, điểm triều ×1,5, bảng tuổi tối thiểu, bốn con đường nhận chủ ở hai file luật, tương thích hai thuộc tính, cấm săn ≥ 10 000 năm, tiến hóa võ hồn) tự nhất quán và không còn bản cũ sót. Các vấn đề còn lại gồm: điều kiện "thì thầm Hồi Quy" phát biểu lệch nhau; nguồn Tinh Hoàn qua Hiến Hoàn bất khả về số học; mục Nhận chủ §7 của chín file D; một câu tự mâu thuẫn trong mô hình mô phỏng; thiếu quy trình Tẩy Hoàn; mô tả mạnh/yếu dòng tông lệch kết quả mô phỏng; cùng một số lỗi trình bày.

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P0-01 | Ai nghe "thì thầm" Hồi Quy, và khi nào, được phát biểu khác nhau ở luật nền, luật thần binh và danh mục võ hồn | Trung bình | 4, 5 (nhất quán luật) | Thì thầm Hồi Quy – điều kiện | world/world-rules.md:27; systems/divine-weapons.md:13; systems/martial-souls.md:83; weapons/divine/WPN-D01-thien-phong-kiem.md:104 | world-rules:27 «Bình thường lực này không đáng kể. Ở pha chí cực, nó đủ mạnh để gây "thì thầm" trong tâm trí người ở gần Cốt Sơn hoặc người cầm Nguyên Cốt lâu năm.» ↔ divine-weapons:13 «người giữ Nguyên Cốt hơn 50 năm, hoặc ở gần Cốt Sơn trong pha chí cực, nghe "tiếng gọi"» (người giữ lâu năm nghe không cần chí cực) ↔ martial-souls:83 MS-01 «"thì thầm" Hồi Quy mạnh» (Tần Mặc không giữ cốt, nghe từ 1998, CHR-001:153) ↔ WPN-D01:104 «kiếm "chỉ về Cốt Sơn" mỗi đêm trăng non. Thực chất đây là thì thầm Hồi Quy» | **Chuẩn:** thì thầm yếu có thể xảy ra ngoài chí cực với (a) người giữ Nguyên Cốt hơn 50 năm và (b) người mang tia Nguyên Tâm (MS-01); ở pha chí cực, nó đủ mạnh với mọi người ở gần Cốt Sơn. Đây là phương án ít file phải đổi nhất: chỉ sửa một câu ở world-rules (thêm hai trường hợp ngoài chí cực), divine-weapons:13 thêm vế "(b)". Các file còn lại đã khớp chuẩn này. **Sửa:** world/world-rules.md:27; systems/divine-weapons.md:13. Ghi CHANGELOG vì chạm luật khóa. |
| P0-02 | Luật Hoàn Ấn 1/10 niên hạn khiến Tinh Hoàn qua Hiến Hoàn là bất khả, nhưng bảng phẩm hoàn vẫn ghi Hiến Hoàn là nguồn chính | Trung bình | 4 (luật hồn hoàn), G | Nguồn hoàn ≥ 10 000 năm qua Hiến Hoàn | systems/soul-rings.md:13, 12, 55; world/world-rules.md:57; characters/leaders/CHR-311-thuong-ngo.md:111 | soul-rings:13 «**Tinh Hoàn** \| 100 000+ \| … \| Cực hiếm; gần như chỉ qua Hiến Hoàn hoặc bí cảnh Hồn Triều» ↔ soul-rings:55 «Niên hạn tối đa của Hoàn Ấn = 1/10 **niên hạn** của người trao». Tinh Hoàn 100 000 năm cần người trao ≥ 1 000 000 năm tu. Hồn thú già nhất trong canon là Thương Ngô 310 000 năm tu, CHR-311:111 «tối đa 1/10 tuổi tu (khoảng 31 000 năm)». Ngọc Hoàn (soul-rings:12 «Hiến Hoàn của hồn thú cổ») cũng cần người trao ≥ 100 000 năm tu | **Chuẩn:** giữ luật 1/10 (C14). Nguồn Tinh Hoàn = Cổ Hoàn trong bí cảnh Hồn Triều; Hiến Hoàn chỉ cho tới khoảng 31 000 năm (giới hạn của Thương Ngô). Khớp với CHR-701 và CHR-703, vốn lấy Tinh Hoàn từ Cổ Hoàn. **Sửa:** soul-rings:13 → «Cực hiếm; gần như chỉ là Cổ Hoàn trong bí cảnh Hồn Triều (Hiến Hoàn cần người trao ≥ 1 000 000 năm tu, chưa từng có)»; soul-rings:12 thêm «(Hiến Hoàn cần người trao ≥ 100 000 năm tu)». Không phải đổi file khác. |
| P0-03 | **Hồi quy một phần** (sửa 1.7 theo P0-24 r1 đã chép mẫu D06/D08 sang D04, D05, D07, D09). Mục Nhận chủ §7 của chín file D gán con đường 1–3 cho **người đứng đầu tông**, trong khi §1.1 gán cho **người nhận chủ đương nhiệm**. Từ 2001 người giữ D01–D09 phần lớn không phải tông chủ | Trung bình | 6 (thần binh), D | Mục Nhận chủ §7 file D | weapons/divine/WPN-D01:85; WPN-D02:84; WPN-D03:84; WPN-D04:82; WPN-D05:83; WPN-D06:85; WPN-D07:84; WPN-D08:84; WPN-D09:84 | D02:84 «Môn chủ trao tay hoặc để di mệnh; nếu Môn chủ chết không chỉ định thì Đao Môn làm nghi lễ "Huyết Thệ"» (từ 2001 người giữ D02 là Liệt, không phải Môn chủ). Các file khác cùng mẫu: D01 «Các chủ trao tay, di mệnh của Các chủ», D03 «Tông chủ trao tay», D04 «Phủ chủ trao tay», D05/D07 «Cốc chủ trao tay», D06 «tông chủ trao tay», D09 «Các chủ trao tay»; D08 «Lâu chủ trao tay, di mệnh, hoặc nghi lễ» (thiếu điều kiện "chết không chỉ định"). ↔ divine-weapons:20-22 «Chủ trước còn sống, tự nguyện đồng ý … Chủ trước chỉ định người kế … Chủ trước chết mà không chỉ định … sau Tân Ước, Thập Nhị Hội làm thay khi thế lực sở hữu không còn». Mẫu đúng: WPN-D10:88 «người nhận chủ đương nhiệm (hoàng đế hoặc Quốc sư) trao tay hay để di mệnh, hoặc nghi lễ của hoàng triều khi người nhận chủ chết không chỉ định» | **Chuẩn:** theo divine-weapons §1.1 (C27), viết như mẫu D10: «người nhận chủ đương nhiệm trao tay hoặc để di mệnh; khi người nhận chủ chết không chỉ định, [thế lực] làm nghi lễ "[tên lệ]" (7 ngày); sau Tân Ước, nếu [thế lực] không còn thì Thập Nhị Hội làm thay ([divine-weapons §5.1](…))». Giữ các lệ nội bộ (hội đồng, thử thách, chứng kiến) như hiện có. **Sửa:** WPN-D01:85, D02:84, D03:84, D04:82, D05:83, D06:85, D07:84, D08:84, D09:84. Nên thêm một mẫu canon-lint cho `(Các\|Môn\|Tông\|Phủ\|Cốc\|Lâu) chủ trao tay`. |
| P0-04 | Câu dẫn của bảng "hệ số nhược điểm còn đặt tay" nói mọi hệ số dưới 6%, nhưng chính bảng và mã có hệ số cơ động ×0,75 (giảm 25%) cho D04 | Trung bình | 11 (cân bằng có kiểm chứng), J | Hệ số đặt tay < 6% | systems/power-balance.md:135, 142; tools/balance-sim.mjs:340 | power-balance:135 «Hệ số nhược điểm còn đặt tay (chỉ áp ở tình huống mà cơ chế gốc không mô phỏng được, mỗi hệ số dưới 6%)» ↔ power-balance:142 «Đứng yên (D04 *Định Đỉnh*) \| công/thủ thành phần giữ ×0,98; cơ động ×0,75» ↔ balance-sim.mjs:340 `if (has(kit, 'immobile')) p.mob *= 0.75;` (áp ở mọi tình huống dùng cơ động: thám hiểm, truy/thoát). Các hệ số khác đều dưới 6% (D02 5%/3%, D09 ≤ 5,5%/3%/5%, D10 ≤ 3,75%) | **Chuẩn:** giữ số liệu (12/12 cốt đạt với ×0,75), sửa câu chữ cho đúng công cụ. **Sửa:** power-balance:135 → «… mỗi hệ số dưới 6%, trừ hệ số cơ động ×0,75 của D04: đây là quy đổi cơ chế "không di chuyển được" theo phần thời gian đặc năng và *Tam Túc Trấn Địa* hoạt động (8/45 + 6/30 ≈ 38%), áp cho thám hiểm và truy/thoát». Không đổi mã. Chạm luật khóa nên ghi CHANGELOG. |
| P0-05 | Tẩy Hoàn đòi "hấp thụ vòng mới trong 30 ngày", nhưng quy trình hấp thụ duy nhất (§5) yêu cầu Viên Mãn và cho kết quả "lên T1 cảnh giới mới". Không có quy trình thay vòng, nên cơ chế "sửa lựa chọn sai" gần như không dùng được | Trung bình | 4, 10 (gameplay) | Tẩy Hoàn – hấp thụ thay thế | systems/soul-rings.md:114, 90-93 | soul-rings:114 «Hệ quả: mất hồn kỹ của vòng đó, tụt 1 tầng, phải hấp thụ vòng mới trong 30 ngày, nếu không sẽ tụt 1 đại cảnh giới. Cơ chế này để người chơi **sửa lựa chọn sai**» ↔ soul-rings:90 «1. Đạt **Viên Mãn** (T9) của cảnh giới hiện tại.» và :93 «thành công → lên T1 cảnh giới mới + 1 hồn kỹ» | **Chuẩn:** thêm vào §6.3 một đoạn "hấp thụ thay vòng". Không cần Viên Mãn; niên hạn theo giới hạn của **vị trí vòng bị gỡ** (§2); tương thích ≥ 60%; thiền 1–7 ngày; thành công thì lấy lại tầng đã tụt và nhận hồn kỹ mới, không lên cảnh giới; thất bại thì hồn hoàn tan, còn thời hạn 30 ngày vẫn chạy. **Sửa:** systems/soul-rings.md:114 (thêm 2–3 câu). Ghi CHANGELOG. |
| P0-06 | Bảng "Điểm mạnh – điểm yếu theo dòng" của weapons §3.3 lệch kết quả mô phỏng sinh tự động ở §3.5 của cùng file | Trung bình | 11, B, J | Mạnh/yếu dòng tông ↔ mô phỏng | systems/weapons.md:169, 170, 171 ↔ :221-223, 239-241, 257-259 | :170 «S02 \| Đấu đơn, boss (bền nhờ hút máu)» nhưng đánh boss của S02 hạng 9/11 ở cả ba cấp (Linh «97 (9)», Bảo «95 (9)», Thánh «93 (9)»). :171 «S03 \| Phá đội hình, công thành» nhưng công/thủ thành hạng 8/7/8 («99 (8)», «100 (7)», «97 (8)»), quần chiến hạng 7. :169 «S01 \| Đấu đơn, truy kích» nhưng đấu đơn Linh «96 (10)», Bảo «99 (7)» (chỉ Thánh «114 (3)») | **Chuẩn:** kết quả mô phỏng §3.5 (nguồn sinh tự động) là sự thật; sửa §3.3 cho khớp. S01: mạnh «Thám hiểm, truy kích (đấu đơn mạnh từ Thánh)». S02: mạnh «Đấu đơn, thám hiểm, truy/thoát», yếu «Quần chiến, công/thủ thành, hỗ trợ = 0». S03: mạnh «Đấu đơn và truy kích ở Bảo/Thánh, toàn diện», yếu «Không đỉnh ở tình huống đội». Hoặc thêm một câu nói §3.3 là ý đồ phong cách và dẫn tới §3.5 cho hạng thực. **Sửa:** systems/weapons.md:169-171. |
| P0-07 | **Hồi quy một phần** (dải ×2,1–×3,2 do sửa 1.7 theo P0-03 r1). Bảng khả năng vượt cấp đếm theo tầng nhưng bỏ qua bước nhảy ×1,255 khi qua ranh giới đại cảnh giới, nên dải tỉ lệ sai và để hở khoảng ×3,2–×4 | Thấp | 1 (cảnh giới), G | Bảng vượt cấp §4.3 | systems/cultivation-realms.md:128, 129, 131 | :128 «1–3 tầng \| ×1,06 – ×1,19» (R5-T9 → R6-T1 là 1 tầng nhưng ×1,255; R5-T9 → R6-T3 là ×1,41). :131 «1 đại cảnh giới + vài tầng \| ×2,1 – ×3,2» trong khi :132 bắt đầu từ «≥ ×4». R5-T2 so với R7-T1 = ×3,77 không thuộc dòng nào | **Chuẩn:** phân dòng theo **tỉ lệ UL** (đúng cách Định luật Hồn Áp dùng), ghi chú bước nhảy ×1,255. Đề xuất: «< ×1,26 \| ×1,26 – < ×2 \| ×2 \| > ×2 – < ×4 \| ≥ ×4», cột "Chênh lệch" ghi "ví dụ cùng đại cảnh giới". **Sửa:** systems/cultivation-realms.md:128-131 (chỉ cột tỉ lệ và nhãn, không đổi luật). |
| P0-08 | Luật cấm săn nói "hai ngoại lệ" nhưng nêu ba trường hợp độc lập; quyết định chuẩn C16 cũng đếm ba | Thấp | 4, G | Số ngoại lệ cấm săn ≥ 10 000 năm | world/world-rules.md:76 | «Mệnh đề (b) có hai ngoại lệ: hồn thú dị biến không có Hồn Ngữ (Cốt Ma ở Cốt Sơn); và hồn thú tấn công người trước (…) hoặc được Thú Đình chấp thuận cho diệt (…)» ↔ canon-decisions C16 «ngoại lệ: dị biến không Hồn Ngữ (Cốt Ma), hồn thú tấn công người trước hoặc Thú Đình chấp thuận cho diệt» (ba trường hợp) | **Chuẩn:** «ba ngoại lệ», tách thành ba vế. **Sửa:** world/world-rules.md:76 (câu chữ, không đổi luật). |
| P0-09 | Quy tắc 4 cho phép đặc năng độc nhất tốn tới 22% mà không giới hạn cấp, trong khi §2 khóa Bảo/Thánh ở 3–15% (balance-sim cũng kiểm 15%) | Thấp | 11, I | Khung chi phí đặc năng | systems/power-balance.md:38 ↔ :25-26 | :38 «Đặc năng **độc nhất** (…) được phép tốn tới 22% nhưng **phải kèm** nhược điểm hoặc điều kiện.» ↔ :25 «1 đặc tính, chi phí **3–15%**» (Bảo), :26 «1 đặc năng, chi phí **3–15%**» (Thánh) | **Chuẩn:** §2 (khớp `TIERS.cost` của balance-sim). **Sửa:** power-balance:38 → «Đặc năng độc nhất của **Thần khí** được phép tốn tới 22% …; Bảo khí và Thánh khí tối đa 15% (§2)». |
| P0-10 | **Hồi quy** (bảng §4.4 thêm ở 1.7 theo P0-19 r1 không có R10, mã vẫn giữ). Bảng tuổi tối thiểu nói R10 không kiểm và là nguồn của `MIN_AGE`, nhưng `MIN_AGE` có thêm mục R10 = 100 không có trong bảng | Thấp | J | MIN_AGE ↔ bảng §4.4 | systems/cultivation-realms.md:138-144; tools/build-map.mjs:188 | doc:138 «Bảng này là nguồn của hằng `MIN_AGE` trong build-map», :144 «R1 không kiểm (…); R10 là truyền thuyết.» ↔ build-map:188 `const MIN_AGE = { 1: 0, 2: 6, … 9: 90, 10: 100 };` (R10 bị kiểm với ngưỡng 100) | **Chuẩn:** bảng §4.4. Bỏ khóa `10: 100` khỏi `MIN_AGE` (hoặc nếu muốn giữ, thêm cột R10 = 100 vào bảng kèm lý do). Kết quả hiện tại không đổi: CHR-701 qua cả hai cách. **Sửa:** tools/build-map.mjs:188 (hoặc cultivation-realms:140-144). |
| P0-11 | Ví dụ "trường hợp ngược lại" về Hồn Căn và phẩm võ hồn không phải là ngược lại | Thấp | Trình bày | Ví dụ Hồn Căn MS-31 | systems/martial-souls.md:42 | «có thể có võ hồn Hạ phẩm với Hồn Căn Tuyệt ([Lâm Tiểu Mãn] là trường hợp ngược lại, Hồn Căn Lương với võ hồn Hạ phẩm)». Lương + Hạ phẩm cùng chiều với ví dụ trước (Hồn Căn hơn phẩm võ hồn), không ngược | **Sửa:** martial-souls:42 → «… với Hồn Căn Tuyệt; [Lâm Tiểu Mãn] là trường hợp nhẹ hơn cùng chiều: Hồn Căn Lương với võ hồn Hạ phẩm». |

## 3. Đánh giá theo tiêu chí

Đánh giá theo 11 tiêu chí của đặc tả §15 Giai đoạn 6, chỉ ở phạm vi luật nền và cân bằng.

| # | Tiêu chí | Đánh giá | Ghi chú |
|---|---|---|---|
| 1 | Cảnh giới là nền tảng, công thức nhất quán | Đạt, còn lỗi nhỏ | Công thức UL và bảng 10 cảnh giới đúng số học; Hồn Áp ≤ 25% nhất quán khắp nơi; bảng §4.3 trình bày dải tỉ lệ thiếu chính xác (P0-07) |
| 2 | Võ hồn quyết định thiên phú, phong cách | Đạt | 14 cơ chế lõi, 46 võ hồn có chủ; luật tiến hóa (C18) và trần tương thích theo loại khớp công thức soul-rings; P0-11 chỉ là câu chữ |
| 3 | Công pháp quyết định cách tu và kỹ năng | Đạt | B công pháp, bậc bí truyền R4/R6/R8 khớp disciple-management §6.1; SEC-04 không chạm ngân sách (C32) |
| 4 | Hồn hoàn / hồn kỹ có luật rõ, có cái giá | Đạt một phần | Giới hạn vòng, tương thích hai thuộc tính, Hiến Hoàn 1/10 nhất quán; nguồn Tinh Hoàn bất khả (P0-02); Tẩy Hoàn thiếu quy trình (P0-05); điều kiện thì thầm lệch (P0-01); số ngoại lệ cấm săn (P0-08) |
| 5 | Không tùy tiện đổi quy tắc | Đạt | Mọi sửa 1.7–1.7.2 có dòng CHANGELOG; không thấy luật khóa đổi mà không ghi |
| 6 | Thần binh cùng cấp tương đương | Đạt | 12/12 cốt đạt (a)–(g) và ngân sách; số liệu một nguồn (frontmatter), `--check-docs` khớp; mục Nhận chủ §7 của chín file D lệch §1.1 (P0-03) |
| 7 | Không tông nào độc quyền sức mạnh | Đạt | Ngụy Thần có điều kiện đủ (`--candidate`), lò rèn mở cho Đại Tông; mẫu đạt/trượt hoạt động đúng |
| 8–9 | Chuyển tông / lập tông | Ngoài P0 | Chỉ đối chiếu thang chức vụ: khớp |
| 10 | Hệ thống không trùng chức năng | Đạt | world-overview §6 khớp nội dung các file hệ thống; pháp bảo không vào ΣB (C-P0-05) đã nhất quán ở ba file |
| 11 | Cân bằng có kiểm chứng (công cụ ↔ tài liệu) | Đạt, còn lỗi nhỏ | balance-sim đúng như power-balance §5 mô tả, trừ câu "mỗi hệ số dưới 6%" (P0-04); weapons §3.3 lệch §3.5 (P0-06); `MIN_AGE` có thêm R10 (P0-10) |

## 4. Độ phủ

| File | Đã đọc (toàn bộ / phần) | Người đọc |
|---|---|---|
| README.md | toàn bộ (299 dòng) | reviewer |
| systems/artifacts.md | toàn bộ | reviewer |
| systems/cultivation-realms.md | toàn bộ | reviewer |
| systems/cultivation-techniques.md | toàn bộ | reviewer |
| systems/divine-weapons.md | toàn bộ | reviewer |
| systems/martial-souls.md | toàn bộ | reviewer |
| systems/power-balance.md | toàn bộ | reviewer |
| systems/soul-rings.md | toàn bộ | reviewer |
| systems/soul-skills.md | toàn bộ | reviewer |
| systems/weapons.md | toàn bộ (gồm frontmatter `specials`) | reviewer |
| world/world-map.md | toàn bộ | reviewer |
| world/world-overview.md | toàn bộ | reviewer |
| world/world-rules.md | toàn bộ | reviewer |
| WPN-D01 Thiên Phong Kiếm | toàn bộ file (kit, §1–§11) | reviewer |
| WPN-D02 … WPN-D12 (11 file) | phần: frontmatter (axes, chi phí, hoàn, kit) và §1–§9 đầy đủ; §10–§11 không thuộc phạm vi | reviewer |
| Đối chiếu thêm | canon-decisions.md (toàn bộ), CHANGELOG.md (toàn bộ, soi 1.7–1.7.2), disciple-management §6.1, tools/balance-sim.mjs (toàn bộ mô hình, tiêu chí, sinh tài liệu), tools/build-map.mjs (kiểm nhân vật, tuổi, ngân sách) | reviewer |

Không dùng subagent; mọi phát hiện đều được kiểm bằng cách trích nguyên văn dòng gốc.

## 5. Đối chiếu với vòng trước

Mỗi mục được kiểm bằng cách đọc lại file hiện tại theo ý (không chỉ grep cụm cũ), kể cả các file ngoài P0 mà r1 nêu (sect-switching, SEC-02, SEC-04, character-switching, balance-sim).

| ID r1 | Nội dung r1 (tóm tắt) | Trạng thái | Bằng chứng hiện tại |
|---|---|---|---|
| P0-01 | B "binh khí vượt cấp +20%" không xảy ra được | Đã giải quyết | cultivation-realms:107, power-balance:29 theo bậc cường hóa đúng cấp; sect-switching:140, :154-155 dùng Tư khí Thánh-1; canon-lint C31 0 |
| P0-02 | Bí truyền SEC-04 cộng ngân sách | Đã giải quyết | cultivation-techniques:37; SEC-04:78, :161 «binh khí rèn ra vẫn đúng ngân sách cấp» |
| P0-03 | Ngưỡng Hồn Áp < 25% lệch "hai đại cảnh giới" | Đã giải quyết | cultivation-realms:116, :119, :132; character-switching:91 «UL ≤ 25%». Phần trình bày dải ×2,1–×3,2 sinh vấn đề mới P0-07 |
| P0-04 | SEC-02 giảm cuồng hóa của D02 | Đã giải quyết | SEC-02:164 «kháng cuồng hóa của **võ hồn** … Không tác động lên Huyết Phệ»; WPN-D02:79 |
| P0-05 | Pháp bảo không có chỗ trong công thức chiến lực | Đã giải quyết | cultivation-realms:111; power-balance:3; artifacts:3 (không vào ΣB, trần riêng) |
| P0-06 | Hóa Độ ≥ 90% với võ hồn Khí/Nguyên tố/Biến dị/Đặc biệt | Đã giải quyết | martial-souls:28 (trần theo loại), :84 (MS-02 sớm nhất R7), :93 (MS-09 cần Hoàn Ấn) |
| P0-07 | Thiếu quy tắc hai thuộc tính; Vô nhận khác hệ 65 hay 70 | Đã giải quyết | soul-rings:71, :79; martial-souls:53 |
| P0-08 | MS-43 Khí mang Dị phẩm; MS-41/43 thiếu nhược điểm | Đã giải quyết | martial-souls:138 (MS-41 ✘), :139 (MS-43 Biến dị, ✘ tổn thọ) |
| P0-09 | Điểm triều ba giá trị | Đã giải quyết | world-rules:22; cultivation-realms:153; world-map:150 đều ×1,5 suốt kỳ triều |
| P0-10 | Phạm vi cấm săn > 10 000 năm | Đã giải quyết | world-rules:76 «Ở mọi nơi»; soul-rings:54, :132, :140, :142. Câu chữ "hai ngoại lệ" → P0-08 mới (Thấp) |
| P0-11 | Hiến Hoàn "1/10 tuổi" | Đã giải quyết | world-rules:57; soul-rings:55; CHR-405:96. Hệ quả số học với Tinh Hoàn → P0-02 mới |
| P0-12 | Cốt Ma > 10 000 năm mà không Hồn Ngữ | Đã giải quyết | world-rules:56; cultivation-realms:171; world-map:124; soul-rings:140 |
| P0-13 | Vòng rừng Mãng Hoang lệch bảng hồn thú | Đã giải quyết | world-map:199; soul-rings:11, :137-138 |
| P0-14 | Chế độ rèn D04 vừa không bắt buộc vừa là điều kiện | Đã giải quyết | divine-weapons:14; WPN-D04:77, :84 |
| P0-15 | D05 §7 lệch kit (hư ảnh ước văn) | Đã giải quyết | WPN-D05:86-87 (avail 0,83 ≈ 2,5/3; ô trống không triệu được) |
| P0-16 | Con đường 3 ở world-rules thiếu trường hợp hết hạn | Đã giải quyết | world-rules:66-67 và divine-weapons:22-23 khớp từng mệnh đề |
| P0-17 | Nguồn số liệu thần binh nói ngược nhau | Đã giải quyết | README:44, :186; divine-weapons:3, :42; mục sinh §5/§6/§9 trong cả 12 file D |
| P0-18 | "Cấp lớn tăng ~70%" | Đã giải quyết | power-balance:29 «~75–80%», tính lại khớp |
| P0-19 | Kiểm tuổi – cảnh giới: cảnh báo ↔ lỗi, MIN_AGE không có tài liệu | Đã giải quyết | cultivation-realms:137-144; build-map:188-199 (err). Phần dư R10 → P0-10 mới |
| P0-20 | "Bất hoại" thiếu nguyên nhân rò rỉ | Đã giải quyết | divine-weapons:12 |
| P0-21 | world-rules "hai chế độ" thiếu chế độ rèn | Đã giải quyết | world-rules:69 |
| P0-22 | Tên sai "Thiên Công Lô" | Đã giải quyết | divine-weapons:14 |
| P0-23 | Thuộc tính "Độc", "Tinh thần" | Đã giải quyết | WPN-D07:17 Mộc/Ám; WPN-D09:17 Phong/Ám; weapons:91; divine-weapons:53, :55 |
| P0-24 | §7 của bốn cốt thiếu di mệnh/nghi lễ; hội đồng như con đường thứ năm | Đã giải quyết (đúng phạm vi r1) | WPN-D04:82, D05:83, D07:84, D09:84 đủ ba con đường, lệ nội bộ ghi rõ. Mẫu "người đứng đầu tông" chép từ D06/D08 sinh vấn đề mới P0-03 (hồi quy một phần) |
| P0-25 | "Phá khiên" là chức năng riêng D03 | Đã giải quyết | WPN-D01:12, :80; WPN-D03:12; C39 |
| P0-26 | Tự mô tả balance-sim lệch mã | Đã giải quyết | balance-sim:4 (7 tiêu chí), :13-16 (frontmatter), :60 (10 HP/giây); `--candidate` profile in «đặc năng: chưa khai báo, không kiểm» |
| P0-27 | Cấm Ước chưa ghi hết hiệu lực | Đã giải quyết | world-rules:75 |
| P0-28 | Thang Tri Kỷ gán sai cho disciple-management | Đã giải quyết | soul-rings:106 |
| P0-29 | Thiên Cơ Lâu có "công pháp" che ánh hoàn | Đã giải quyết | soul-rings:16; artifacts:44; cultivation-techniques:41, :44 |
| P0-30 | Uy lực "nhân với tương thích" | Đã giải quyết | soul-skills:46 |
| P0-31 | D01 tiến hóa "Thần-2 → Thần-3" | Đã giải quyết | WPN-D01:91 |
| P0-32 | "(review 4.6)" trong canon | Đã giải quyết | grep `(review` trong weapons/divine: 0 dòng |
| P0-33 | README "script duy nhất" | Đã giải quyết | README:6, :29, :266 |

**Thống kê:** 33 vấn đề r1: **33 đã giải quyết · 0 giải quyết một phần · 0 còn tồn tại.** Vì vậy bảng §2 không có dòng "tồn từ r1".

**Hồi quy do lần sửa 1.7–1.7.2 (3):**
- **P0-03** (một phần): sửa P0-24 ở 1.7 chép mẫu «[người đứng đầu tông] trao tay, di mệnh của [người đứng đầu tông]» của D06/D08 sang D04, D05, D07, D09. D01, D02, D03, D06, D08 vốn đã có mẫu này từ trước.
- **P0-07** (một phần): sửa P0-03 ở 1.7 ghi dải «×2,1 – ×3,2» cho dòng "1 đại cảnh giới + vài tầng", để hở khoảng ×3,2–×4.
- **P0-10**: bảng tuổi tối thiểu thêm ở 1.7 (P0-19) ghi «R10 là truyền thuyết», trong khi `MIN_AGE` vẫn kiểm R10 = 100.

Các mục sửa ở 1.7.1 (nguồn B, SEC-04, SEC-02, pháp bảo, D05, nguồn số liệu, thuộc tính D07/D09) và 1.7.2 (tương thích, MS-43, cấm săn, Hiến Hoàn, vòng Mãng Hoang, che ánh hoàn) không gây hồi quy về số học hay về luật khóa.

## 6. Phân xử tồn đọng §3 và đề xuất quyết định thiết kế

Không có. Mọi mục P0 ở canon-decisions §3 đã được phân xử ở vòng 1 (v1 3.5, 3.6, 3.7, 3.8, 4.6, 4.8). Vòng này không phát sinh mục tồn đọng P0 mới, và không có đề xuất quyết định thiết kế mới.

## 7. Ngoài giai đoạn

| Giai đoạn đích | File : dòng | Mô tả |
|---|---|---|
| P4 | characters/protagonists/CHR-001-tan-mac.md:90, 153 | Tần Mặc nghe thì thầm Hồi Quy từ CH-03 (1998, chưa chí cực). Hợp lệ nếu P0-01 sửa theo chuẩn đề xuất; nếu chọn hướng khác thì phải sửa ở đây |
| P5 | weapons/divine/WPN-D01-thien-phong-kiem.md:45 ↔ :26, :55 | Bảng ghi «Người nhận chủ (từ 1999.07)», trong khi owners và §3 ghi trao ở lễ đình chiến EVT-119 (sau EVT-118). Cần đối chiếu tháng của EVT-119 |
| P6 | WPN-D02:45, D03:45, D04:44, D06:46, D07:45, D08:45, D09:45 ↔ §3 từng file | Bảng ghi «Người nhận chủ (từ 2001.03)», trong khi §3 ghi trao tay ở tổng động viên 2001.02 (cốt có mặt, nên nhận chủ hoàn tất ngay). D05:44 ghi «từ 2001.02». Cần thống nhất mốc |
| P6 | WPN-D11:44 | «Thái Hằng Tông (HL 0–1003) → FAC-02 (1005–2001)»: hai năm 1003–1005 Mặc Uyên giữ với tư cách cá nhân; kiểm năm lập FAC-02 (EVT-016) |
| P7 | characters/leaders/CHR-311-thuong-ngo.md:111 | «tối đa 1/10 tuổi tu (khoảng 31 000 năm)»: đúng số, nên đổi "tuổi tu" → "niên hạn" cho khớp cách viết C14 |
| P8 | tools/balance-sim.mjs (hàm `report`, `CRIT_TEXT.a`) | Với `--tier linh/bao/thanh`, chú thích vẫn in «(a) tỉ lệ thắng trung bình đấu đơn 45–55%» trong khi ngưỡng thật là 40–60% (S07, S09 ở 40,8–44,6% vẫn "đạt"). Bảng power-balance §5.4 thì đúng |
| P8 | tools/balance-sim.mjs:49 | Chú thích dòng `SUSTAIN_CAP` dính chú thích của `TH_DMG` («… // TH: tận dụng địa hình …») |
| P8 | tools/build-map.mjs:195-199, 222-224 | `REALM_AGE` và `WEAPON_REALM` chỉ kiểm theo `realm_end` (tuổi ở 2001/lúc mất). Một nhân vật vượt bảng tuổi ở mốc 1998 nhưng hợp lệ ở 2001 không bị bắt (khe tối đa 3 năm). Không mâu thuẫn tài liệu, chỉ là giới hạn công cụ |

## 8. Gợi ý không bắt buộc

- divine-weapons §1.1 con đường 2 nói «Di mệnh vô hiệu nếu người kế chết hoặc từ chối», nhưng không nói rõ khi đó áp con đường 3. Có thể thêm «… thì coi như chủ trước chết không chỉ định (con đường 3)», để khớp với cách con đường 4 tính "người kế còn sống".
- divine-weapons §6 «Khác biệt duy nhất … không chịu thì thầm Hồi Quy»: Ngụy Thần mượn nguyên bộ kit, mà kit của D11/D12 có hậu quả ngoài trận (mất thọ, xói mòn bản ngã, "thì thầm gấp ba"). Nên ghi rõ Ngụy Thần chỉ mượn phần trong trận.
- soul-skills §3: nhãn Phá Áp của Tuyệt kỹ Tinh gần như không bao giờ có tác dụng, vì người có Tinh Hoàn ít nhất là R8, mà Hồn Áp đòi mục tiêu ≥ ×4 UL (chỉ có ở Thần Cảnh hay boss). Có thể ghi đó là móc nối cho boss, hoặc bỏ đi.
- world-rules §1.2: tiền triệu (~1 năm) + dâng triều (1–2 năm) = 2–3 năm, trong khi câu trên nói «luôn mất khoảng 3 năm». Ghi dâng triều «khoảng 2 năm» sẽ khít hơn.
- soul-rings §6.2: câu điều kiện Hồn Kỹ Dung Hợp có hai ngoặc lồng nhau, khó đọc; nên tách thành hai câu.
- Thêm mẫu canon-lint cho cách viết "người đứng đầu tông trao tay" (P0-03) và cho «Tinh Hoàn … Hiến Hoàn» (P0-02) sau khi sửa.

## 9. Những gì chưa kiểm được và lý do

- Không kiểm lại toàn bộ mô hình balance-sim bằng tay (công thức Lanchester, hàm bão hòa). Chỉ kiểm rằng tài liệu mô tả đúng mã và các hệ số đặt tay đúng như khai.
- Các hệ số trong bảng giá trị §5.1 không có nguồn suy diễn (+1% sát thương = 1,9; đặt tay "immobile = 22", "needleLoss = 24"…). Chỉ kiểm được rằng chúng nhất quán giữa tài liệu và mã, không kiểm được tính "đúng".
- §10–§11 và lịch sử chủ sở hữu của 12 file D không thuộc phạm vi P0; các điểm thấy lướt qua đã ghi ở §7.
- Hệ quả của P0-01 và P0-02 lên các file nhân vật/chương (ai nghe thì thầm khi nào; vòng Hiến Hoàn của từng nhân vật có vượt 1/10 không) thuộc các giai đoạn sau.
