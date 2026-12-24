# Review giai đoạn P0 · Luật nền & cân bằng – vòng 3

Reviewer độc lập (không tham gia viết bộ tài liệu). Ngày 2026-12-24.

## 1. Tóm tắt

**Phạm vi.** Trọn 13 file mục A của hồ sơ `phases/P0.md` (README, 9 file `systems/`, `world/world-map.md`, `world/world-overview.md`, `world/world-rules.md`) và frontmatter `kit` cùng §1–§9 của 12 file `weapons/divine/WPN-D*` (phần lịch sử chủ sở hữu §2–§4, §10–§11 để giai đoạn sau). Đối chiếu thêm `player-progression/disciple-management.md` §6.1, `CHANGELOG.md` 1.7–1.8.2, `reviews/canon-decisions.md`, mã `tools/balance-sim.mjs` và phần kiểm tuổi – cảnh giới của `tools/build-map.mjs`.

**Cách kiểm.**
- Chạy `verify.sh --no-build`: build-map 0 lỗi, 0 cảnh báo; balance-sim 12/12; `--check-docs` khớp; canon-lint 50 quyết định, 0 chỗ còn cách viết cũ.
- Chạy `balance-sim` ở cấp Thần và `--tier linh|bao|thanh` (11/11 mỗi cấp), cùng `--candidate` với ba file mẫu (hợp lệ: đạt; dồn công: trượt a, b, e, g; profile Tiễn Tông: đạt). Chạy thêm `--values` và gọi trực tiếp `profile()` để đo các hệ số đặt tay.
- Đọc toàn bộ 13 file và phần kit, §1–§9 của 12 file D. Lập bảng sự thật 40 dòng (`{SCRATCH}/review-P0-r3/facts.md`), tính lại mọi bảng số: công thức UL và 9 giá trị T9, mọi ví dụ trong bảng vượt cấp, bảng tuổi tối thiểu, Σ trục + chi phí − hoàn của 12 cốt, tổng profile 11 dòng, ngân sách pháp bảo, khung chi phí đặc năng theo bậc, các câu "có N ngoại lệ". Viết script đối chiếu bảng mạnh/yếu weapons §3.3 với hạng sinh tự động ở §3.5 (khớp 11/11).
- Soi từng thay đổi ở CHANGELOG 1.7–1.8.2 và grep theo ý trên toàn `story/` (canon-lint `--test`) cho thì thầm Hồi Quy, Hiến Hoàn / Hoàn Ấn kèm niên hạn, Tinh Hoàn / Ngọc Hoàn, "ngoại lệ", pha Hồn Triều, Địa phẩm – chức vụ.

**Kết quả.** Các lần sửa 1.8, 1.8.1, 1.8.2 đúng và tự nhất quán: điều kiện thì thầm ở world-rules §1.2 và divine-weapons §1 khớp nhau; giới hạn Hiến Hoàn ~30 000 năm đúng số học (310 000 − 10 000 = 300 000 → 30 000); quy trình hấp thụ thay vòng không đụng luật khác; bảng vượt cấp đúng mọi ví dụ; ba ngoại lệ cấm săn được liệt kê đủ ba vế ở mọi nơi; `MIN_AGE` khớp bảng §4.4; mục Nhận chủ §7 của D01–D10 theo đúng mẫu C42; câu dẫn hệ số D04 khớp mã (23,5 → 17,6; −4,8%); bảng mạnh/yếu dòng khớp hạng mô phỏng; trần 15% cho Bảo/Thánh khớp `TIERS`. Không có vấn đề Nghiêm trọng hay Cao. Cả 11 vấn đề của r2 đã giải quyết (§5); có 1 hồi quy một phần (P0-06). Còn 11 vấn đề nhỏ: một câu cũ về thì thầm ở cultivation-realms chưa theo luật mới, một chỗ lệch về công pháp theo chức vụ, hai chỗ tài liệu cân bằng nói khác mã, và bảy lỗi câu chữ hoặc số học nhỏ.

| Mức độ | Số vấn đề |
|---|---|
| Nghiêm trọng | 0 |
| Cao | 0 |
| Trung bình | 4 |
| Thấp | 7 |
| **Tổng** | **11** |

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P0-01 | Giới hạn của R9 vẫn gắn thì thầm Hồi Quy với cảnh giới, trái luật thì thầm đã chốt (chỉ hai hạng người ngoài chí cực; mọi người gần Cốt Sơn trong chí cực) | Trung bình | 1, 2 | Thì thầm Hồi Quy | systems/cultivation-realms.md:89 ↔ world/world-rules.md:27; systems/divine-weapons.md:13 | cultivation-realms:89 «**Giới hạn:** bị "thì thầm" Hồi Quy ảnh hưởng mạnh nhất khi ở gần Cốt Sơn.» ↔ world-rules:27 «ngoài pha chí cực, nó chỉ gây "thì thầm" trong tâm trí hai hạng người: người giữ Nguyên Cốt hơn 50 năm, và người mang tia Nguyên Tâm … Ở pha chí cực, nó đủ mạnh để gây "thì thầm" trong tâm trí mọi người ở gần Cốt Sơn, và mạnh hơn hẳn ở hai hạng người trên.» | **Chuẩn:** world-rules §1.2 (luật khóa gốc, C43). Mức thì thầm theo hạng người, không theo cảnh giới. Sửa cultivation-realms.md:89 thành: «**Giới hạn:** người R9 thường đã giữ Nguyên Cốt nhiều năm; người giữ cốt hơn 50 năm chịu thì thầm Hồi Quy cả ngoài pha chí cực, và mạnh nhất khi ở gần Cốt Sơn trong pha chí cực ([world-rules §1.2](../world/world-rules.md)).» Một dòng, một file (luật khóa, ghi CHANGELOG). Đã grep "thì thầm" toàn `story/`: không còn chỗ nào khác gắn thì thầm với cảnh giới. |
| P0-02 | Công pháp Địa phẩm: file công pháp nói tông cấp cho ngoại môn, thang chức vụ chuẩn nói nội môn mới được | Trung bình | 3 | Công pháp theo chức vụ | systems/cultivation-techniques.md:20 ↔ player-progression/disciple-management.md:124–125 | cultivation-techniques:20 «\| **Địa** \| +10% \| ×1,3 \| R4 \| Tông môn (ngoại môn), đấu giá, bí cảnh \|» ↔ disciple-management:124 «\| Ngoại môn \| R1 \| … \| Công pháp Huyền, …» và :125 «\| Nội môn \| R3 \| 500 \| – \| Công pháp Địa; …» | **Chuẩn:** disciple-management §6.1 (CHANGELOG 1.6.2 mục 5.1: thang chức vụ có một nguồn duy nhất). Địa phẩm cấp từ **nội môn**. Sửa ô "Nguồn" ở cultivation-techniques.md:20 thành «Tông môn (nội môn, [disciple-management §6.1](../player-progression/disciple-management.md)), đấu giá, bí cảnh». Một ô trong luật khóa (ghi CHANGELOG). Đã grep: không file tông nào ghi Địa phẩm cho ngoại môn theo thang (CHR-401:84 là chiến pháp riêng do trưởng lão tự dạy, không thuộc thang, giữ nguyên). |
| P0-03 | Hệ số đặt tay ×0,98 của D04 *Định Đỉnh*: tài liệu nói áp vào phần giữ ở công/thủ thành, mã áp vào sinh lực hiệu dụng ở quần chiến | Trung bình | 4 | Hệ số đặt tay §5.3 | systems/power-balance.md:142 ↔ tools/balance-sim.mjs:497 (khối quần chiến, trước `res.qc` ở :498); khối công/thủ thành :501–509 không có `immobile` | power-balance:142 «\| Đứng yên (D04 *Định Đỉnh*) \| công/thủ thành phần giữ ×0,98; cơ động binh khí cộng thêm ×0,75 …» ↔ balance-sim:497 `if (has(kit, 'immobile')) D *= 0.98;` nằm trong khối «// --- Quần chiến: 10 đấu 10 …», `res.qc = O * D * enemyOutF / 1e5;` | **Chuẩn:** mã (kết quả mô phỏng 12/12 hiện hành sinh từ đó; sửa tài liệu không đổi số nào). Sửa ô "Hệ số" ở power-balance.md:142 thành «quần chiến sinh lực hiệu dụng ×0,98; cơ động binh khí cộng thêm ×0,75 (cơ động tổng ≈ −4,8%)»; ô "Lý do" giữ «bị dồn vị trí khi đội hình dịch chuyển; …». Một ô trong luật khóa (ghi CHANGELOG, cùng kiểu đính chính C48). Nếu muốn giữ ý "công/thủ thành" thì phải dời dòng mã sang khối `res.ct` rồi `--write` và chạy lại tiêu chí; không khuyến nghị. |
| P0-04 | Giá hút máu: bảng §5.1 ghi 1,8 điểm cho mỗi 1% hút máu trung bình, nhưng mã nhân thêm ×0,75 cả khi định giá lẫn khi mô phỏng, nên đặc tính "hút 5%" của Liệt Sa Đao được chấm 6,8 điểm (theo bảng phải là 9) và trong trận chỉ hút 3,75% | Trung bình | 4 | Bảng giá trị §5.1 ↔ mã | systems/power-balance.md:91 ↔ tools/balance-sim.mjs:172, :314; systems/weapons.md:7, :192 | power-balance:91 «\| Hút máu \| 1% trung bình trên sát thương binh khí = **1,8** \|» ↔ balance-sim:172 `case 'lifesteal': return V.LIFESTEAL * 100 * (fx.lo + fx.hi) / 2 * 0.75;` và :314 `r.lifesteal += (fx.lo + fx.hi) / 2 * 0.75` ↔ weapons:192 «\| WPN-S02-B \| *Liệt Sa* (bị động) \| hút 5% sát thương của đao thành sinh lực \| 6,8 \| 7 \|» (5 × 1,8 = 9; lệch 22%, vượt sai số ±10% của quy tắc §3.7) | **Chuẩn:** mã (mọi tiêu chí và chi phí khai báo đang khớp mã). Ghi hệ số vào bảng: sửa power-balance.md:91 thành «\| Hút máu \| 1% hút máu danh nghĩa trên sát thương binh khí = **1,8 × 0,75 = 1,35** (hút máu chỉ có ích khi đã mất sinh lực; mô phỏng cũng dùng 75% mức danh nghĩa) \|». Không phải sửa weapons.md (số sinh tự động sẽ khớp bảng mới). Một ô trong luật khóa (ghi CHANGELOG). |
| P0-05 | Bảng §5.1 thiếu giá cho năm loại hiệu ứng mà mã đang định giá trong kit 12 cốt, nên không thể dùng bảng (quy tắc §3.7) để chấm lại chi phí D03, D07, D09, D10, D11 bằng tay | Thấp | 4 | Bảng giá trị §5.1 ↔ mã | systems/power-balance.md:80–98 ↔ tools/balance-sim.mjs:164 (`debuff` thề ước ×0,5), :165 (`antiHeal`), :188 (`antiCC`), :189 (`antiKnock`), :190 (`antiKite`); kit WPN-D07:12, WPN-D09:13, WPN-D10:12, WPN-D03:15, WPN-D11:14 | power-balance:41 «**Chi phí đặc năng = giá trị theo bảng §5.1, ở mọi cấp có đặc năng.**» ↔ balance-sim:165 `case 'antiHeal': return V.DEBUFF * fx.p * 100 * 0.3;` (17,1 điểm trong 50,8 điểm của *Sinh Tử Nhất Niệm* D07), :188 `case 'antiCC': return V.CC * 0.15 * fx.p * 100 * G(n) * 0.4;`, :164 `(fx.oath ? 0.5 : 1)`, :189 `case 'antiKnock': return 1;`, :190 `case 'antiKite': return 3;` – không dòng nào trong bảng §5.1 | **Chuẩn:** mã. Thêm vào dòng "Tiện ích khác" của power-balance §5.1 (:98): «giảm hồi phục của mục tiêu 1% = 1,9 × 0,3; kháng khống chế +1% cho 1 người = 2,08 × 0,15 × 0,4 (nhân G(n)); suy yếu chỉ tác động kẻ mang thề ước ×0,5; kháng đẩy lùi = 1; chống thả diều = 3». Một ô trong luật khóa (ghi CHANGELOG), không đổi số liệu. |
| P0-06 | **Hồi quy một phần** (1.8.1, theo r2 P0-09). Checklist §7 đòi nhược điểm cho mọi đặc năng trên 10%, trong khi quy tắc 4 (vừa viết lại ở 1.8.1) chỉ đòi nhược điểm cho đặc năng độc nhất của Thần khí; Bảo/Thánh được tới 15% mà không cần | Thấp | 4 | Điều kiện nhược điểm theo chi phí | systems/power-balance.md:183 ↔ :38, :25–26 | power-balance:183 «- [ ] Đặc năng có chi phí khai báo; nếu > 10% thì có nhược điểm.» ↔ :38 «Đặc năng **độc nhất** … của **Thần khí** được phép tốn tới 22% nhưng **phải kèm** nhược điểm hoặc điều kiện. Bảo khí và Thánh khí tối đa 15%, kể cả với đặc năng độc nhất (§2).» | **Chuẩn:** quy tắc 4 (§3, quy tắc bắt buộc; checklist §7 chỉ tóm tắt). Sửa power-balance.md:183 thành «- [ ] Đặc năng có chi phí khai báo trong khung của cấp (§2); Thần khí kèm nhược điểm hoặc điều kiện (§3.4).» Một dòng, một file. Hiện chưa binh khí nào bị ảnh hưởng (đặc năng Bảo/Thánh lớn nhất 16/215 = 7,4%). |
| P0-07 | Đặc năng Bảo/Thánh có chi phí cố định cho cả ba bậc, nên ở Bảo-3 (ngân sách 260) ba đặc năng chi phí 7 chỉ còn 2,7%, dưới sàn 3% của khung; công cụ chỉ kiểm bậc 2 | Thấp | 4 | Khung chi phí theo bậc | systems/power-balance.md:25 ↔ systems/weapons.md:7, :11, :16, :65, :185 | power-balance:25 «\| **Bảo khí** \| 1 / 2 / 3 \| 180 / 215 / 260 \| R4 \| 1 đặc tính, chi phí **3–15%** …» ↔ weapons:65 «Chỉ số = `(ngân sách − chi phí đặc năng) × profile`» và frontmatter `WPN-S02-B … cost: 7`, `WPN-S06-B … cost: 7`, `WPN-S11-B … cost: 7` (7 / 260 = 2,69%) | **Chuẩn:** giữ khung 3–15% và nói rõ nó tính ở bậc 2 (bậc đại diện mà §3.2, §3.5 và `TIERS` dùng). Thêm vào cuối ô "Đặc năng" của power-balance.md:25 và :26: «(khung tính ở bậc 2; đặc năng giữ nguyên chi phí ở bậc 1 và 3)». Một file luật khóa (ghi CHANGELOG). Phương án khác (nhân chi phí theo bậc) đụng mã và nhiều bảng, không khuyến nghị. |
| P0-08 | Lý do nới tiêu chí (a) cho binh khí dòng tông ở power-balance không khớp dữ liệu và khác lý do ở weapons.md: S05 không cần nới (45,1–52,2%), dòng vượt 45–55% là S02/S03/S06 (cao) và S07/S09 (thấp) | Thấp | 3 | Tiêu chí (a) dưới cấp Thần | systems/power-balance.md:163 ↔ systems/weapons.md:272, §3.5 :242–268 | power-balance:163 «(a) nới thành 40–60% vì profile tổng quát (S03, S05) cố ý không có đỉnh» ↔ weapons:272 «nên dòng hỗ trợ (S07, S09) đấu đơn kém hơn dòng công kích. Khung đấu đơn vì thế rộng hơn cấp Thần (40–60%)»; §3.5: S03 57,2% (Bảo), 57,3% (Thánh); S07 40,9%, S09 40,8% (Thánh) | **Chuẩn:** lý do ở weapons §3.5 (khớp số mô phỏng). Sửa power-balance.md:163 thành «(a) nới thành 40–60% vì dưới cấp Thần chỉ có một đặc năng, không có bộ kỹ năng bù vai trò: dòng hỗ trợ (S07, S09) đấu đơn thấp, dòng công/thủ (S02, S03, S06) đấu đơn cao ([weapons §3.5](weapons.md)); (c) đổi thành (cw) vì profile tổng quát (S03, S05) cố ý không có đỉnh, …». Một dòng, một file (luật khóa, ghi CHANGELOG). |
| P0-09 | Câu "đội 5 người đã thề … 64%" của D10 không khớp quy tắc tuyến tính của chính *Cô Vương*: 5 người đã thề cho 70%; 64% là khi đội 5 người gồm cả người cầm (4 người đã thề) | Thấp | 4 | Cô Vương – cách đếm người trung thành | weapons/divine/WPN-D10-chieu-thien-an.md:89 ↔ WPN-D10:16 (kit), :75; tools/balance-sim.mjs:258 | WPN-D10:89 «Đội 5 người đã thề chỉ cho khoảng 64% hiệu lực đặc năng; đủ 10 người mới trọn.» ↔ kit :16 «tỉ lệ với số người trung thành trong vùng: đủ hiệu lực khi ≥ {0.full} người, {0.alone%} khi một mình» (`alone: 0.4, full: 10`); mã :258 `ls.alone + (1 - ls.alone) * Math.min(1, ctx.loyal / ls.full)` → 4 người: 0,64; 5 người: 0,70 | **Chuẩn:** mã và kit (đếm người đã thề, không gồm người cầm). Sửa WPN-D10.md:89 thành «Đội 5 người (người cầm và 4 người đã thề) chỉ cho khoảng 64% hiệu lực đặc năng; cần 10 người đã thề mới trọn.» Một câu, một file (ngoài khối sinh). |
| P0-10 | Mức phát huy thần binh ở chế độ Chiến Đấu: cultivation-realms tách R8 (đặc năng "vài lần" mỗi trận) với R9 ("phát huy toàn bộ"), divine-weapons và mô phỏng coi mọi người R8+ dùng toàn bộ | Thấp | 2, 4 | Mức phát huy thần binh theo cảnh giới | systems/cultivation-realms.md:83, :86 ↔ systems/divine-weapons.md:10; power-balance.md:106 | cultivation-realms:83 «**Giới hạn:** thần binh tiêu hao hồn lực rất lớn; mỗi trận chỉ dùng đặc năng được vài lần.» và :86 «Lĩnh Vực bán kính 300 trượng, phát huy toàn bộ thần binh.» ↔ divine-weapons:10 «*Chiến Đấu*: người nhận chủ ở **R8+**, dùng toàn bộ chỉ số và đặc năng.» | **Chuẩn:** divine-weapons §1 (cùng giả định với mô phỏng §5.2 "cả hai mở chế độ Chiến Đấu", không phân biệt R8/R9). Sửa cultivation-realms.md:83 thành «**Giới hạn:** thần binh tiêu hao hồn lực rất lớn, nên đặc năng chỉ dùng được theo hồi chiêu ([divine-weapons §4](divine-weapons.md)), vài lần mỗi trận.» và bỏ vế «phát huy toàn bộ thần binh» ở :86. Một file luật khóa (ghi CHANGELOG). |
| P0-11 | Luật "không thần binh nào thuộc về hồn thú cho đến khi Tân Ước ra đời" lệch với việc Bạch Uyên giữ D05 từ tổng động viên 2001.02 (trước Tân Ước 2001.03) và với việc D05 vẫn thuộc SEC-05 sau Tân Ước | Thấp | 1 | Hồn thú giữ Nguyên Cốt | world/world-rules.md:71 ↔ weapons/divine/WPN-D05-van-linh-an.md:44; systems/divine-weapons.md:155; factions/FAC-03-mang-hoang-thu-dinh.md:88 | world-rules:71 «Vì vậy không thần binh nào thuộc về hồn thú cho đến khi Tân Ước ra đời.» ↔ WPN-D05:44 «\| Người giữ cốt (từ 2001.02) \| Bạch Uyên – với tư cách cá nhân \|» ↔ divine-weapons:155 «D05 vẫn thuộc SEC-05, người giữ là Bạch Uyên» ↔ FAC-03:88 «Tân Ước chỉ thêm một ngoại lệ cá nhân» | **Chuẩn:** C01 (Bạch Uyên giữ D05 với tư cách cá nhân, Thú Đình không đứng tên) và mốc trao 2001.02 (C03). Sửa world-rules.md:71 câu cuối thành «Vì vậy trước kỳ Hồn Triều 2001 không hồn thú nào giữ Nguyên Cốt; ngoại lệ duy nhất là Bạch Uyên giữ D05 với tư cách cá nhân từ tổng động viên 2001.02 (D05 vẫn thuộc SEC-05, Thú Đình không đứng tên, [divine-weapons §5](../systems/divine-weapons.md)).» và FAC-03.md:88 «Tân Ước chỉ thêm …» → «Tổng động viên 2001.02 và Tân Ước chỉ thêm …» (FAC-03 thuộc giai đoạn sau, sửa cùng cụm). |

## 3. Đánh giá theo tiêu chí

Chỉ áp các tiêu chí liên quan tới luật nền (đặc tả §15 Giai đoạn 6). Tiêu chí 5–10 không thuộc phạm vi P0, trừ phần luật nền chúng dựa vào.

| # | Tiêu chí | Đánh giá |
|---|---|---|
| 1 | Tính logic của thế giới | **Tốt.** Vũ trụ quan, Hồn Triều, phong ấn, nghi thức đảo chiều / gia cố / Tân Ước, bốn con đường nhận chủ và luật xã hội tự nhất quán giữa world-rules, divine-weapons và 12 file D. Luật thì thầm mới khớp ở world-rules và divine-weapons; còn một câu cũ ở cultivation-realms (P0-01). Câu về hồn thú giữ cốt cần chỉnh theo mốc 2001.02 (P0-11). |
| 2 | Tính nhất quán của cảnh giới | **Tốt.** Công thức UL, bảng T9, bước ×1,255, Hồn Áp ≤ 25%, bảng vượt cấp theo tỉ lệ UL, giới hạn hồn hoàn, tuổi tối thiểu và `MIN_AGE` đều khớp và đúng số học. Lệch nhỏ: cách mô tả mức phát huy thần binh R8/R9 (P0-10). |
| 3 | Cân bằng giữa các tông môn | **Tốt.** 11 profile tổng 100, trần 35; mô phỏng 11/11 ở ba cấp; bảng mạnh/yếu §3.3 khớp hạng §3.5. Lệch: nguồn công pháp Địa (P0-02), lý do nới tiêu chí (a) (P0-08). |
| 4 | Cân bằng giữa các thần binh cùng cấp | **Tốt.** 12/12 đạt (a)–(g) và điều kiện ngân sách; Σ trục + chi phí − hoàn = 560 ở cả 12 cốt (tính tay); D03 là nguồn duy nhất phá trận pháp/tường, Phá Áp hồi 90 s ≥ 60 s; ví dụ Ngụy Thần dồn công bị bắt đúng. Tài liệu cân bằng còn bốn chỗ nói khác mã hoặc thiếu (P0-03, P0-04, P0-05, P0-07), một chỗ checklist lệch quy tắc (P0-06), một câu số học ở D10 (P0-09). Không có lỗ hổng làm lệch kết quả mô phỏng. |
| 5–10 | Chuyển tông, lập tông, cốt truyện, sự kiện, sơ đồ | Ngoài phạm vi P0. Phần luật nền dùng chung (thang chức vụ, bí truyền bậc 1/2/3 = R4/R6/R8, Tông khí) khớp disciple-management §6.1, trừ P0-02. |
| 11 | Khả năng mở rộng | **Tốt.** Ngụy Thần và profile tông người chơi có điều kiện đủ kiểm bằng `--candidate`; nguồn số liệu một chỗ (frontmatter → `--write`). Bảng §5.1 cần đủ dòng (P0-05) để người thiết kế tự chấm giá không phải đọc mã. |

## 4. Độ phủ

| File | Đã đọc (toàn bộ / phần) | Người đọc |
|---|---|---|
| README.md | Toàn bộ (299 dòng) | Reviewer |
| systems/artifacts.md | Toàn bộ (50) | Reviewer |
| systems/cultivation-realms.md | Toàn bộ (192) | Reviewer |
| systems/cultivation-techniques.md | Toàn bộ (65) | Reviewer |
| systems/divine-weapons.md | Toàn bộ (180) | Reviewer |
| systems/martial-souls.md | Toàn bộ (169) | Reviewer |
| systems/power-balance.md | Toàn bộ (189) | Reviewer |
| systems/soul-rings.md | Toàn bộ (151) | Reviewer |
| systems/soul-skills.md | Toàn bộ (85) | Reviewer |
| systems/weapons.md | Toàn bộ (285, gồm frontmatter `specials`) | Reviewer |
| world/world-map.md | Toàn bộ (238) | Reviewer |
| world/world-overview.md | Toàn bộ (56) | Reviewer |
| world/world-rules.md | Toàn bộ (88) | Reviewer |
| weapons/divine/WPN-D01-thien-phong-kiem.md | Phần: frontmatter (`axes`, `kit`, trừ `owners`), §1, §5–§9 | Reviewer |
| weapons/divine/WPN-D02-huyet-nguyet-dao.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D03-pha-quan-kich.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D04-thien-cong-dinh.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D05-van-linh-an.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D06-huyen-quy-thuan.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D07-thanh-moc-cham.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D08-thien-co-ban.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D09-tich-am-cam.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D10-chieu-thien-an.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D11-diet-hon-liem.md | Phần: như trên | Reviewer |
| weapons/divine/WPN-D12-vo-danh-cot.md | Phần: như trên | Reviewer |

Đọc thêm để đối chiếu: `reviews/canon-decisions.md` (toàn bộ), `CHANGELOG.md` (toàn bộ, soi kỹ 1.7–1.8.2), `player-progression/disciple-management.md` §6.1, `player-progression/sect-development.md` §6, `tools/balance-sim.mjs` (hằng số, `fxValue`, `drawbackValue`, `profile`, khối tình huống, `CRIT`/`TIERS`), `tools/build-map.mjs` (`MIN_AGE`, `REALM_DROP`, `REALM_AGE`, `WEAPON_REALM`), các dòng hồn hoàn / Hiến Hoàn liên quan trong CHR-004, 311, 405, 501, 505, 701, 703, 704. Độ phủ: **đủ** theo hồ sơ.

## 5. Đối chiếu với vòng trước

Đọc `P0-review-r2.md` sau khi đã viết xong §2. Trạng thái kiểm bằng đọc file hiện tại theo ý (không chỉ theo dòng r2 nêu).

| ID r2 | Vấn đề r2 | Trạng thái | Bằng chứng ở bản hiện tại |
|---|---|---|---|
| P0-01 | Ai nghe thì thầm Hồi Quy, khi nào | Đã giải quyết (các vị trí r2 nêu) | world-rules:27 nêu hai hạng người ngoài chí cực và mọi người gần Cốt Sơn trong chí cực; divine-weapons:13 khớp; WPN-D01 §11 đổi thành "lực Hồi Quy yếu ớt", không còn gọi là thì thầm; canon-lint C43 sạch. Cùng cụm còn một vị trí r2 không liệt kê: cultivation-realms:89 gắn thì thầm với R9 → **P0-01 mới** (bản cũ còn sót, không do lần sửa 1.8 gây ra) |
| P0-02 | Nguồn Ngọc Hoàn / Tinh Hoàn qua Hiến Hoàn | Đã giải quyết | soul-rings:12, :13, :148; CHR-311:111 "1/10 niên hạn (khoảng 30 000 năm sau lần trao 1999)"; số học đúng (310 000 − 5 × 2 000 = 300 000 → 30 000) |
| P0-03 | Mục Nhận chủ §7 gán con đường 1–3 cho người đứng đầu tông | Đã giải quyết | D01:85, D02:84, D03:84, D04:82, D05:83, D06:85, D07:84, D08:84, D09:84 theo mẫu C42; D10:88 có "(7 ngày)" và vế Thập Nhị Hội (1.8.2); canon-lint C42 sạch |
| P0-04 | Câu dẫn "mỗi hệ số dưới 6%" và ×0,75 của D04 | Đã giải quyết | power-balance:135, :142 khớp mã :340 (23,5 → 17,6; −4,8%); các hệ số khác < 6% (D09 tính được −5,5%). Cùng dòng :142 còn ×0,98 ghi sai tình huống, có từ trước, r2 không nêu → **P0-03 mới** (không phải hồi quy) |
| P0-05 | Tẩy Hoàn không có quy trình thay vòng | Đã giải quyết | soul-rings §6.3 :116–:120; tự nhất quán với §2, §5 và cultivation-realms §1 |
| P0-06 | Bảng mạnh/yếu dòng lệch mô phỏng | Đã giải quyết | weapons §3.3 :167–:181 khớp hạng §3.5 ở 11/11 dòng (kiểm bằng script) |
| P0-07 | Bảng vượt cấp bỏ qua bước ×1,255 | Đã giải quyết | cultivation-realms:126–:136; mọi ví dụ tính lại đúng |
| P0-08 | "Hai ngoại lệ" nhưng nêu ba | Đã giải quyết | world-rules:76 "ba ngoại lệ" với ba vế đánh số; soul-rings:12 liệt kê đủ ba |
| P0-09 | Quy tắc 4 cho 22% không giới hạn cấp | Đã giải quyết | power-balance:38 chỉ cho Thần khí; Bảo/Thánh tối đa 15% khớp `TIERS`. Vế mới "Bảo khí và Thánh khí tối đa 15%, kể cả với đặc năng độc nhất" làm lộ rõ lệch với checklist §7 → **P0-06 mới (hồi quy một phần)** |
| P0-10 | `MIN_AGE` có khóa R10 | Đã giải quyết | build-map:188 không còn `10: 100`; R2–R9 khớp bảng §4.4 |
| P0-11 | Ví dụ Hồn Căn "ngược lại" | Đã giải quyết | martial-souls:42 có chiều ngược thật (Cực phẩm + Hồn Căn Phàm) và ghi Lâm Tiểu Mãn "trường hợp nhẹ hơn của chiều thứ nhất" |

**Thống kê:** 11 vấn đề r2 → **Đã giải quyết 11**, Giải quyết một phần 0, Còn tồn tại 0. Không có vấn đề chưa giải quyết nào cần thêm dòng "tồn từ r2".

**Hồi quy do lần sửa 1.8–1.8.2 (1, một phần):**
- **P0-06** (hồi quy một phần, 1.8.1 theo r2 P0-09): quy tắc 4 viết lại nói rõ Bảo/Thánh được tới 15% kể cả đặc năng độc nhất mà không đòi nhược điểm, trong khi checklist §7 vẫn đòi nhược điểm cho mọi đặc năng trên 10%.

Các thay đổi khác ở 1.8 (luật thì thầm, giới hạn Hiến Hoàn, nguồn Tinh/Ngọc Hoàn, hấp thụ thay vòng, bảng vượt cấp, ba ngoại lệ, `MIN_AGE`, ví dụ Hồn Căn), 1.8.1 (§7 của D01–D09, câu dẫn hệ số D04, bảng mạnh/yếu dòng) và 1.8.2 (§7 D10) không sinh mâu thuẫn mới và đúng số học. P0-01, P0-03 là chỗ sót có từ trước, nằm cùng cụm với vấn đề r2 nhưng r2 không liệt kê.

## 6. Phân xử tồn đọng §3 và đề xuất quyết định thiết kế

**Tồn đọng §3 thuộc P0:** không còn mục nào chưa phân xử (v1 3.5, 3.6, 3.7, 3.8, 4.6, 4.8 đã phân xử ở P0 r1). Các mục §3 còn lại thuộc giai đoạn khác, không nêu lại.

**Đề xuất quyết định thiết kế:** Không có.

## 7. Ngoài giai đoạn

| Giai đoạn đích | File : dòng | Mô tả ngắn |
|---|---|---|
| P7 | player-progression/sect-development.md §6.2 (bảng "Tỉ lệ thất bại") | Mục này tự nhận là "nguồn duy nhất cho mọi hệ số điều chỉnh khi đột phá", nhưng thiếu ba hệ số đã có trong luật khóa: tương thích 60–74% +10% (soul-rings §4), võ hồn Biến dị +5% (martial-souls §1), Thanh Tâm Quyết −5% (cultivation-techniques §4). Nên thêm ba dòng trỏ về nguồn. |
| P7 | factions/FAC-03-mang-hoang-thu-dinh.md:158 | "săn hồn thú **trên** 10 000 năm ngoài các ngoại lệ của Ước" – luật là "từ 10 000 năm trở lên" (world-rules §4.2). |
| P8 | tools/balance-sim.mjs:409 | Nhược điểm D04 trong đấu đơn dùng hệ số đặt tay `inc *= 1 + 0.12 × …` (tới +12%), lớn hơn mức "dưới 6%" mà power-balance §5.3 nêu cho hệ số đặt tay; §5.2 chỉ mô tả định tính "đứng yên bị đánh trúng nhiều hơn". Nên ghi hệ số vào §5.2. |

## 8. Gợi ý không bắt buộc

- `drawbackValue` chấm ba nhược điểm bằng hằng số đúng bằng hoàn trả khai báo (*Định Đỉnh* 22, *Châm Tận* 24, *Khúc Đoạn* 24), nên tiêu chí (d) không kiểm được phần hoàn trả của D04, D07, D09. Có thể suy giá trị này từ chính mô phỏng (chênh điểm khi bật/tắt nhược điểm) để (d) có ý nghĩa với cả ba.
- power-balance §7, dòng đầu checklist ("Đúng ngân sách cấp, sai số ±5%") nên thêm "Thần khí: đúng bằng ngân sách" cho khớp quy tắc 1.
- world-rules §1.2: pha "Tiền triệu ~1 năm" + "Dâng triều 1–2 năm" cho 2–3 năm, câu trên nói "luôn mất khoảng 3 năm"; hai kỳ canon là 3,2 và 2,75 năm. Có thể ghi "Dâng triều khoảng 2 năm" cho chặt.
- Cơ động nền `K.MOB_BASE` được ghi là "thân pháp (Hư Bộ)", nhưng Hư Bộ là năng lực R8; mô phỏng cấp Linh/Bảo/Thánh (R2–R7) cũng dùng mức nền này. Nên ghi "thân pháp chung của hồn sư cùng UL" để khỏi gợi ý R2 có Hư Bộ.
- README §1 cây thư mục ghi `reviews/ ← story-review.md`; thư mục này nay có cả `canon-decisions.md` và `phases/`.
- divine-weapons §6 nói "Khác biệt duy nhất" giữa Ngụy Thần và Nguyên Cốt là Cộng Minh nghi thức và thì thầm; Ngụy Thần còn không cần nhận chủ theo bốn con đường. Có thể thêm vế này.
- WPN-D08 §9 (phần viết tay) nói "khi có thời gian chuẩn bị (công/thủ thành, đánh boss) đạt mức khá", nhưng đánh boss hạng 8/12 (97). Có thể chỉ giữ công/thủ thành.

## 9. Những gì chưa kiểm được và lý do

- Chưa chạy `build-map` ở chế độ sinh sơ đồ (chỉ `--check --all` qua verify.sh `--no-build`), vì sơ đồ thuộc P8.
- Chưa kiểm lịch sử chủ sở hữu (`owners`, §2–§4, §10–§11 của file D) và các mốc 2001.02/2001.03, vì hồ sơ dành cho giai đoạn sau và đã có mục ở canon-decisions §3.
- Chưa dò lại mọi hồn hoàn của mọi nhân vật theo giới hạn Hiến Hoàn mới; chỉ kiểm các dòng Hiến Hoàn / Hoàn Ấn có niên hạn ≥ 10 000 tìm được bằng grep (tất cả là niên hạn người trao, Hoàn Ấn ≤ 1/10). Việc rà đủ thuộc P1–P7.
- Chưa kiểm độ nhạy của mô phỏng với từng hằng số `K` (chỉ đối chiếu hằng số với tài liệu), vì ngoài phạm vi review tài liệu.
