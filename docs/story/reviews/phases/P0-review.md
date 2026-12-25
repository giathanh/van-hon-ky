# Review giai đoạn P0 · Luật nền & cân bằng (vòng 5)

## 1. Tóm tắt

- **Phạm vi:** 13 file luật nền trong hồ sơ P0, cộng frontmatter `kit` và mục kỹ năng, đặc năng, điều kiện, điểm mạnh/yếu của 12 file `weapons/divine/WPN-D*`. Không xét cốt truyện và lịch sử chủ sở hữu.
- **Cách kiểm:** đọc trọn các file (reviewer chính và ba agent con), tính lại công thức và ví dụ, đọc mã `balance-sim.mjs`, chạy lại mô phỏng trên bản copy ngoài dự án với từng chỗ sửa. Mọi trích dẫn trong bảng đã được mở lại tại đúng dòng.
- **Trạng thái cơ học:** `verify.sh --no-build` ĐẠT (0 lỗi, 0 cảnh báo, 12/12 cốt, canon-lint sạch).
- **Số vấn đề:** 0 Nghiêm trọng · 3 Cao · 12 Trung bình · 13 Thấp (28).
- **Điểm chính:** kết quả "12/12 cốt đạt" dựa trên ba lỗi trong mã mô phỏng, đều trái với mô hình ghi ở power-balance §5. Sửa đúng cả ba thì còn 9/12 (D05, D08, D11 trượt). Đã thử được một bộ trục cho ba cốt này đưa kết quả về 12/12. Phần luật chữ (cảnh giới, hồn hoàn, võ hồn, bản đồ) gần như sạch.

## 2. Bảng vấn đề

Đường dẫn tính từ `story/`.

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P0-01 | Điểm quần chiến tính ngược dấu: khống chế, câm lặng, đánh nhầm, suy yếu của người cầm làm điểm của chính họ **giảm** | Cao | Cân bằng thần binh, tông (J, F) | Mã balance-sim | tools/balance-sim.mjs:487, :498 ↔ systems/power-balance.md:121 | Tài liệu: «sức mạnh = đầu ra × sinh lực hiệu dụng × (1 / đầu ra còn lại của địch)». Mã: `enemyOutF = (1 - ccA) * (1 - silA) * …` là đầu ra **còn lại**, nhưng dòng 498 nhân: `res.qc = O * D * enemyOutF / 1e5`. Đo: +20 KC làm điểm quần chiến giảm 2,7–3,5% ở cả 12 cốt; bỏ *U Minh Loạn Hồn* thì điểm D09 tăng 87,3 → 96,2 | Chuẩn: power-balance §5.3 (tình huống Hỗ trợ đội ở dòng 536 cũng chia đúng). Sửa :498 thành `O * D / enemyOutF / 1e5`. Chỉ riêng chỗ này: 11/12, D08 trượt (c) vì quần chiến từ hạng 11 lên 5; D09 9 → 2, D01 8 → 11. Linh, Bảo, Thánh vẫn 11/11 nhưng hạng quần chiến đổi (cả ba cấp: S08 9 → 5, S09 4 → 1, S01 8 → 9). Sửa cùng lượt với P0-02, P0-03, chỉnh trục (ghi chú dưới bảng), chạy `--write`, rồi sửa tay: weapons/divine/WPN-D08-thien-co-ban.md:97 (bỏ «nên yếu ở quần chiến»), systems/weapons.md:171 (S01 thêm «quần chiến» vào cột Yếu), :178 (S08 bỏ «Quần chiến» khỏi cột Yếu, thêm «quần chiến» vào ngoặc hạng 5–6), và rà lại :173–:181. Kiểm lại ví dụ «80%» ở power-balance.md:42 và danh sách dòng ở :163. **Không** sửa factions/SEC-09-huyen-am-cac.md:104 «Quần chiến mạnh nhất»: sau khi sửa mã, S09 đúng là hạng 1 |
| P0-02 | *Câu Hồn* của D11 (chống thả diều) gây hại cho chính người cầm trong đấu đơn | Cao | Cân bằng thần binh (J) | Mã balance-sim | tools/balance-sim.mjs:399 ↔ systems/power-balance.md:98; weapons/divine/WPN-D11-diet-hon-liem.md:14 | Mã: `const kite = (Y.r.antiKite ? 0.5 : 1) * … (Y.mob + … - X.mob - …)`, rồi `out *= 1 - kite` trừ vào đầu ra của X. Tức khi **đối thủ** Y nhanh hơn và có Câu Hồn thì X được giảm nửa hình phạt. Tài liệu: «chống thả diều = 3» là lợi ích; kit: «kéo một mục tiêu … về phía mình (khóa thả diều …)». Đo: bỏ `antiKite` thì tỉ lệ thắng D11 **tăng** 52,3% → 58,5% | Chuẩn: tài liệu. Sửa thành `X.r.antiKite`. Khi đó D11 thắng trung bình 58,7%, trượt (a) và phải giảm trục; D08 tụt khỏi top 3 đấu đơn. Sửa cùng P0-01, P0-03. Phải sửa: tools/balance-sim.mjs:399; `axes` của WPN-D11 (và D05, D08); mọi khối sinh |
| P0-03 | Hiệu ứng "chặn đòn chí tử" bị chia thời gian hai lần, nên *Ước Văn Hộ Mệnh* của D05 (giá 26 điểm) gần như không có tác dụng trong mô phỏng | Cao | Cân bằng thần binh (J) | Mã balance-sim | tools/balance-sim.mjs:329, :414, :460 ↔ systems/power-balance.md:98 | Tài liệu: «chặn đòn chí tử = như khiên». Mã :329 `r.cheat += fx.p * K.HP * f` đã là HP/giây; :414 lại chia `X.r.cheat / Math.max(30, T)`; :460 cộng HP/giây vào sinh lực (`K.HP / mit + p.r.cheat * 0.5`). Đo: bỏ hẳn kỹ năng, mọi tình huống của D05 đổi ≤ 0,1 điểm | Chuẩn: tính như khiên. :414 dùng `X.r.cheat` (không chia); :460 bỏ `p.r.cheat * 0.5` và cộng `p.r.cheat` vào `selfSustain` (:463) như `r.shield`. Chỉ sửa :414: D05 thắng 47,6% → 50,8%, D05 và D08 trượt (c), 10/12. Phải sửa: tools/balance-sim.mjs:414, :460, :463; `axes` của D05; mọi khối sinh |
| P0-04 | Hư ảnh triệu hồi được định giá với 65% trúng đích nhưng đấu đơn mô phỏng 100% trúng | Trung bình | Cân bằng thần binh (J) | Mã balance-sim | tools/balance-sim.mjs:388 ↔ :176, :450; systems/power-balance.md:94, :107 | Bảng giá: «theo sát thương hư ảnh (đánh trúng 65%)». Mã :176 và :450 nhân 0,65; :388 `summon = (…) * X.r.summonDps` không nhân. §5.2 không nêu ngoại lệ | Chuẩn: áp 0,65 thống nhất ở :388 (cùng một hiệu ứng, một giả định). Riêng thay đổi này làm D04 còn 44,8%, D05 còn 43,3% (trượt a), nên phải làm **trong cùng lượt** chỉnh trục với P0-01…03. Nếu main muốn giữ 100% ở đấu đơn thì ghi rõ vào power-balance.md:107: «hư ảnh trong đấu đơn coi như luôn trúng vì chỉ có một mục tiêu» |
| P0-05 | Nhược điểm của D07 và D08 được hoàn trả 24 và 27 điểm nhưng gần như không tác động trong mô phỏng | Trung bình | Cân bằng thần binh | Hoàn trả nhược điểm D07, D08 | systems/power-balance.md:37, :102 ↔ tools/balance-sim.mjs:212, :213, :347, :351, :385; WPN-D07-thanh-moc-cham.md:71; WPN-D08-thien-co-ban.md:72 | Luật: «Nhược điểm phải có tác động thật trong chiến đấu»; «chấm trên cùng thang, theo tác động trong trận». Mã: `needleLoss: v += 24` (hằng số); D08 bị làm nhẹ thêm `r[k] *= 0.4 + 0.6 * p.setupF`, không ghi trong tài liệu, và 6 đòn chuẩn của *Sát Trận* không bị giảm dù kit nói «trận chỉ còn 30% hiệu lực». Đo bằng cách bỏ nhược điểm rồi quy về điểm trục: D08 ≈ 2, D07 ≈ 4 (so với D01 ≈ 38 cho 16 điểm hoàn) | Chuẩn: quy tắc 3. Cho nhược điểm tác động đủ: D08 nhân thẳng `setupF` (bỏ `0.4 + 0.6 ×`) và áp cả cho `burst`, `burstAoE` của đặc năng; tính 10 s bố trí đầu. D07 áp phần mất châm cho cả hồi phục và câm lặng, không chỉ độc và đòn kỹ năng. Nếu tác động vẫn thấp thì giảm `drawback_refund` và trục tương ứng. Làm cùng lượt P0-01…04. Phải sửa: tools/balance-sim.mjs:212–213, :347–351, :385; WPN-D07, D08 frontmatter nếu đổi hoàn trả; mô tả ở power-balance.md:111 |
| P0-06 | Phép kiểm Ngụy Thần (`--candidate`) không kiểm đầu vào: trục âm và chi phí tự khai vẫn đạt | Trung bình | Gameplay (J) | Kiểm Ngụy Thần | tools/balance-sim.mjs:677–680, :657 ↔ systems/power-balance.md:43, :45 | Tài liệu: Ngụy Thần dùng «cùng chi phí và hoàn trả của cốt đó»; «lò rèn chạy đúng phép kiểm này». Mã: `cost = cand.special_cost ?? …` và không kiểm trục ≥ 0 (profile tông thì có, :699). Đã thử: bộ D01 với HT −20, KC 63 → ĐẠT; khai `special_cost: 77` thay vì 83 rồi thêm 6 KC → ĐẠT | Trong `checkCandidate`: khi có `base` và không có `kit` thì luôn lấy `base.cost`, `base.refund` (bỏ qua giá trị khai); thêm tiêu chí mọi trục ≥ 0 vào `crit.budget`. Phải sửa: tools/balance-sim.mjs:677–680, :657, chú thích :666 |
| P0-07 | Bản Ngụy Thần chép nguyên trục của D05 hoặc D08 bị đánh trượt (c), dù bản gốc đạt | Thấp | Gameplay (J) | Kiểm Ngụy Thần | tools/balance-sim.mjs:633, :648 ↔ systems/power-balance.md:43 | (c) đếm hạng trên 13 binh khí (`x >= ids.length - 2`), trong khi mốc là 12 Nguyên Cốt. Đã thử 12 bản chép: D05, D08 trượt c, 10 cốt còn lại đạt | Xếp hạng ứng viên so với 12 cốt mốc (hạng = 1 + số cốt có điểm cao hơn; ngưỡng ≤ 3 và ≥ 10). Kiểm lại sau khi chỉnh trục ở P0-01…05. Phải sửa: tools/balance-sim.mjs:633–648 |
| P0-08 | Luật khóa cấm đổi profile, tiến trình tông người chơi cho đổi một lần | Trung bình | Nhất quán luật (I) | Đổi profile | systems/power-balance.md:176 ↔ player-progression/sect-founding.md:81; player-progression/sect-development.md:33 | «**Đổi profile** \| Không được» ↔ «Đổi được **1 lần** khi lên Đại Tông (phải rèn lại toàn bộ dòng binh khí của tông)» và «đổi profile binh khí 1 lần» | Chuẩn: giữ quyền lợi Đại Tông (đã có giá và phép kiểm), ghi ngoại lệ vào luật khóa. Sửa power-balance.md:176 thành «Không được với binh khí đã rèn. Ngoại lệ duy nhất: dòng SP của tông người chơi đổi profile 1 lần khi lên Đại Tông, phải rèn lại cả dòng và qua kiểm §3.8 ([sect-founding §5](../player-progression/sect-founding.md))». Phải sửa: systems/power-balance.md:176 (ghi CHANGELOG) |
| P0-09 | Dòng S02/D02 được ghi mạnh ở đánh boss, trong khi mô phỏng và C49 ghi yếu | Trung bình | Cân bằng tông (A) | Thế mạnh S02 | factions/SEC-02-huyet-nham-dao-mon.md:108; characters/protagonists/CHR-003-ha-hau-liet.md:184 ↔ systems/weapons.md:172; systems/divine-weapons.md:108 | «Đấu đơn và đánh boss nhờ hút máu và bền bỉ»; «bền, mạnh ở đấu đơn và đánh boss» ↔ S02 cột Yếu có «đánh boss» (hạng 9 ở cả ba cấp), D02 đánh boss hạng 10 | Chuẩn: weapons §3.3 (C49). SEC-02:108 → «Đấu đơn, thám hiểm và truy kích nhờ hút máu và bền bỉ». CHR-003:184 → «bền, mạnh ở đấu đơn và truy kích». Các lỗi mã ở P0-01…03 không đổi hạng boss của S02 |
| P0-10 | SEC-02 tặng +5% sinh lực vĩnh viễn khi nhập môn, nằm ngoài mọi khung sức mạnh và giữ được sau khi rời tông | Trung bình | Cân bằng tông, chuyển tông (I) | Thưởng nhập môn SEC-02 | factions/SEC-02-huyet-nham-dao-mon.md:150 ↔ player-progression/sect-switching.md:160 | «một lần tôi thân trong Lò Huyết Nham (+5% sinh lực vĩnh viễn, chỉ một lần đời)» ↔ «Tông NPC chỉ cung cấp **đường tắt** … Nó không cung cấp **trần** cao hơn» | Chuẩn: sect-switching §7. Không tông nào khác có thưởng loại này, nên ghé SEC-02 một lần rồi rời đi là lựa chọn tối ưu cho mọi nhân vật. Sửa thành «một lần tôi thân trong Lò Huyết Nham (+5% sinh lực trong 30 ngày, chỉ một lần đời)». Phải sửa: SEC-02:150. (Khác mục §3 «sinh lực +10%» của bí truyền bậc 1) |
| P0-11 | Lợi thế của bí truyền so với Thiên phẩm ghi ≈ +10%, tính lại chỉ ≈ +4% chiến lực | Trung bình | Công thức (G) | Lợi thế bí truyền | systems/cultivation-techniques.md:26 ↔ player-progression/sect-switching.md:24, :129–:140 | «Tổng lợi thế ≈ +10% so với Thiên phẩm.» ↔ Tông Ý «+5% hiệu quả đặc năng, không tính vào ΣB»; đối chứng Thiên phẩm 5 454 so với 5 656 = −3,6% | Câu này cộng +5 điểm ΣB với +5% **của riêng đặc năng**, hai đại lượng khác gốc. Đặc năng Thánh khí chỉ chiếm 3–15% ngân sách nên +5% của nó là dưới 1%. Sửa thành «Tổng lợi thế ≈ +4% chiến lực so với Thiên phẩm (ví dụ ở [sect-switching §6](../player-progression/sect-switching.md)), chưa kể bị động tâm pháp.» Phải sửa: systems/cultivation-techniques.md:26 (luật khóa, ghi CHANGELOG) |
| P0-12 | Đặc tính chiến đấu của pháp bảo không có giá và không có trần | Trung bình | Cân bằng trang bị | Đặc tính pháp bảo | systems/artifacts.md:11–19, :25, :38, :41, :42 ↔ systems/power-balance.md:3, :41; systems/cultivation-realms.md:111 | §2 chỉ có ngân sách và trần **trục**. Nhưng §3–§4 cho «Chặn 1 đòn chí tử», «Hút máu +5%», «Linh thú đồng hành R+1», «Miễn khống chế 2 s khi sinh lực < 30%», không nói có trừ ngân sách. Bảo khí S02 phải trả 7 điểm cho đúng hiệu ứng hút máu 5% (systems/weapons.md:192) | Quyết định D05 (§2) chỉ chấp nhận mức 40%, chưa phủ đặc tính. Thêm vào cuối artifacts §2: «**Đặc tính** của pháp bảo Bảo và Thánh chấm giá theo [power-balance §5.1](power-balance.md), tối đa 15% ngân sách pháp bảo và trừ trước khi chia trục; pháp bảo Linh chỉ có đặc tính tiện ích. Hiệu ứng không có trong bảng §5.1 chỉ được là tiện ích phi chiến đấu.» Sửa :41 «Linh thú đồng hành R+1» → «Linh thú đồng hành +10% chỉ số» (R+1 là ×2 UL). Phải sửa: systems/artifacts.md:19, :41 (luật khóa, ghi CHANGELOG) |
| P0-13 | Ngưỡng 100 tầng *xói mòn bản ngã* không khớp với ví dụ Vô Tướng chỉ có khoảng 30 tầng | Trung bình | Luật thần binh (B, G) | Hồn Phệ D11 | weapons/divine/WPN-D11-diet-hon-liem.md:81 ↔ :71; characters/antagonists/CHR-201-mac-thanh-hang.md:73, :108, :134 | «ở 100 tầng xói mòn bản ngã, người cầm **bắt đầu** quên … Vô Tướng đã quên khuôn mặt thật của mình, vừa do Hồn Phệ vừa do võ hồn» ↔ mỗi lần dùng tích một tầng; «khoảng 30 lần trong 140 năm» | Chuẩn: CHR-201:108 (quên mặt do võ hồn). Sửa câu thứ hai của WPN-D11:81 thành «Vô Tướng mới tích khoảng 30 tầng; bà quên khuôn mặt thật của mình là do võ hồn Vô Tướng Diện, còn Hồn Phệ góp phần gây các vết nứt trên tay bà.» Phải sửa: WPN-D11:81 |
| P0-14 | Lý do "chưa từng rèn cấp Thần vì Cấm Ước" trái nội dung Cấm Ước | Trung bình | Nhất quán luật (F) | Rèn cấp Thần trước 2001 | factions/SEC-04-thien-cong-lo-phu.md:123; characters/leaders/CHR-304-cong-da-phon.md:123 ↔ world/world-rules.md:75; systems/divine-weapons.md:175 | «chưa từng thử vì Cấm Ước»; «tự tay đốt đi vì Cấm Ước» ↔ Cấm Ước chỉ «cấm tập hợp từ 3 Nguyên Cốt trở lên»; Ngụy Thần chỉ cần «một lần cộng minh với **một** Nguyên Cốt», mà Lô Phủ có sẵn D04 | Chuẩn: world-rules §4.1. SEC-04:123 → «… nhưng chưa từng thử: mỗi binh khí cần 5 Triều Tinh, thứ chỉ có nhiều trong thoái triều hoặc nằm trong Cốt Sơn Cấm Địa, và sau năm 1003 không ai muốn bị nghi đang nghịch cộng minh Nguyên Cốt.» CHR-304:123 → «… rồi tự tay đốt đi, vì không có đủ Triều Tinh và sợ bị nghi nghịch cộng minh Nguyên Cốt.» Phải sửa: SEC-04:123, CHR-304:123 |
| P0-15 | Suối Thanh Tâm giảm 5% rủi ro đột phá nhưng không có trong bảng "nguồn duy nhất" | Trung bình | Nhất quán luật (I) | Hệ số đột phá | factions/SEC-01-thien-phong-kiem-cac.md:90 ↔ player-progression/sect-development.md:96, §6.2 | «giảm 5% rủi ro đột phá cho đệ tử nội môn» ↔ «Mục này là **nguồn duy nhất** cho mọi hệ số điều chỉnh khi đột phá đại cảnh giới». Lần bổ sung ở CHANGELOG 1.14 thêm ba hệ số nhưng sót mục này | Bỏ con số ở file tông để không tạo lợi thế chỉ SEC-01 có: «**Suối Thanh Tâm**: nơi đệ tử nội môn tĩnh tọa tu tâm pháp.» world-map.md:111 («hỗ trợ tu tâm pháp») giữ nguyên. Phải sửa: SEC-01:90 |
| P0-16 | Công pháp Địa phẩm được dạy cho đệ tử ngoại môn | Trung bình | Nhất quán luật (A, I) | Nguồn Địa phẩm (C52) | factions/SEC-09-huyen-am-cac.md:145; characters/elders/CHR-401-ninh-thu-thuy.md:84 ↔ systems/cultivation-techniques.md:20, :59; player-progression/disciple-management.md:124–125 | «Thính Đồng (ngoại môn) \| Nhập môn \| Trúc Địch, Thất Huyền Cầm Phổ (phổ thông)»; «(Địa phẩm, dạy cho đệ tử ngoại môn)» ↔ Thất Huyền Cầm Phổ là «Địa»; Địa phẩm: «Tông môn (nội môn …)»; ngoại môn chỉ có «Công pháp Huyền» | Chuẩn: C52. SEC-09:145 → «Trúc Địch, Thanh Tâm Quyết» và thêm «Thất Huyền Cầm Phổ» vào quyền lợi bậc nội môn ở dòng ngay dưới. CHR-401:84 → «(Địa phẩm, dạy cho đệ tử nội môn)». Phải sửa: SEC-09:145 và dòng nội môn cùng bảng; CHR-401:84 |
| P0-17 | "Cộng dồn tối đa 5 tầng" của Hồn Phệ không bao giờ đạt được | Thấp | Số liệu thần binh | Hồn Phệ D11 | weapons/divine/WPN-D11-diet-hon-liem.md:16 (kit), :71; systems/divine-weapons.md:144 | «(hồi 60 s)»; «−6% UL trong 90 s (cộng dồn tối đa 5 tầng)». Hồi 60 s, hiệu lực 90 s thì nhiều nhất 2 tầng cùng lúc; mã dùng trung bình 1,5 | Đổi `max: 5` → `max: 2` trong kit WPN-D11:16 rồi chạy `--write`. Không đổi kết quả mô phỏng (min(max, 90/60) = 1,5) |
| P0-18 | Lý do khắc chế nhắc "tàng hình" trong khi đấu đơn không mô phỏng tàng hình | Thấp | Trình bày | Lý do khắc chế D11 | systems/divine-weapons.md:123 ↔ tools/balance-sim.mjs:544, :553 | «liêm nhanh, câm lặng một hồn kỹ và tàng hình thắng người chữa trị mỏng manh». `r.stealth` chỉ dùng ở thám hiểm và truy/thoát; bỏ nó, đấu đơn D11 không đổi | → «liêm nhanh, sát thương cao và phong ấn được một hồn kỹ nên thắng người chữa trị mỏng manh». Kiểm lại cặp D11–D07 sau khi chỉnh trục |
| P0-19 | Số địch chịu suy yếu của *Thiên Mệnh Sở Quy* tính tối đa 3 nhưng câu mô tả không ghi trần | Thấp | Số liệu thần binh | Kit D10 | weapons/divine/WPN-D10-chieu-thien-an.md:12 | `{t: debuff, p: 0.15, dur: 20, n: 3, oath: true}` ↔ text «kẻ địch từng mang thề ước với hoàng triều mà phản bội −{2.p%} mọi chỉ số» | Sửa text trong kit: «tối đa {2.n} kẻ địch từng mang thề ước với hoàng triều mà phản bội −{2.p%} mọi chỉ số», chạy `--write` |
| P0-20 | Công thức giá trị *Ước Phản* thiếu vế phản phệ, và `avail` định nghĩa khác kit | Thấp | Trình bày công thức | Ước Phản D05 (C35) | systems/power-balance.md:111 ↔ tools/balance-sim.mjs:209–210; weapons/divine/WPN-D05-van-linh-an.md:16, :86 | «(`avail`, phần trận hư ảnh còn dưới khế ước) … giá trị nhược điểm = `(1 − avail) × giá trị triệu hồi`» cho 5,9; khai báo là 12. Mã cộng thêm phản phệ 6,5 (5% × 2,49 hư ảnh × một nửa bị diệt) = 12,3 | Sửa cuối dòng: «(`avail` = 0,83, phần giao ước sẵn sàng trung bình): sát thương và số hư ảnh nhân `avail`, giá trị nhược điểm = `(1 − avail) × giá trị triệu hồi` + phản phệ (5% sinh lực × nửa số hư ảnh bị diệt mỗi lần triệu).» |
| P0-21 | Câu giải thích dưới bảng §3.5 không đúng với cấp Linh (sót của bản 1.15.1) | Thấp | Trình bày (A) | Đấu đơn dưới cấp Thần | systems/weapons.md:272 ↔ :223, :231, :233; systems/power-balance.md:163 | «Dưới cấp Thần, binh khí chỉ có một đặc năng … nên dòng hỗ trợ (S07, S09) đấu đơn kém hơn dòng công kích». Linh khí không có đặc năng; ở Linh S09 (98) hơn S01 (96) và S11 (97) | → «Dưới cấp Thần, binh khí có nhiều nhất một đặc năng (Linh khí không có), không có bộ kỹ năng để bù vai trò, nên dòng hỗ trợ (S07 ở mọi cấp, S09 ở Bảo, Thánh) đấu đơn kém hơn dòng công kích.» |
| P0-22 | Bảng vật liệu thiếu bước cường hóa Bảo 1 → 3 và Thánh 1 → 3 | Thấp | Gameplay thiếu | Vật liệu rèn | systems/weapons.md:277–282 ↔ systems/power-balance.md:172 | Bảng chỉ có «Linh bậc 1 → 3» rồi các bước đột phá cấp; luật: «Lên 1 bậc trong cùng cấp … Vật liệu theo vùng» áp cho mọi cấp | Thêm hai dòng: «Bảo bậc 1 → 3 \| Tinh Thiết \| LOC-27» (sau :280) và «Thánh bậc 1 → 3 \| Cốt Tinh \| LOC-19 (khai thác hạn chế)» (sau :281) |
| P0-23 | "Hồn hạch" dùng làm vật liệu nhưng không file hệ thống nào định nghĩa; nguồn hồn hạch Ngọc Hoàn không nói rõ là hợp Ước | Thấp | Thuật ngữ | Vật liệu rèn | systems/weapons.md:280, :281 ↔ world/world-rules.md:76; characters/leaders/CHR-307-on-to-tam.md:82 | «Cốt Tinh + hồn hạch Ngọc Hoàn \| LOC-19 (khai thác hạn chế), bí cảnh». Ngọc Hoàn là 10 000+ năm, thuộc diện cấm săn; CHR-307 nói lấy hồn hạch loại này là phạm Ước | Thêm dưới bảng: «**Hồn hạch** là lõi bản hồn còn lại trong xác hồn thú, xếp phẩm theo niên hạn như hồn hoàn. Hồn hạch Ngọc Hoàn hợp pháp đến từ Cốt Ma ở Cốt Sơn hoặc hồn thú thuộc các ngoại lệ của Ước Mãng Hoang ([world-rules §4.2](../world/world-rules.md)).» |
| P0-24 | Phi hành khí không nói tác dụng với R7 | Thấp | Trình bày | Phi hành khí | systems/artifacts.md:27 ↔ systems/cultivation-realms.md:22 | «Lướt không cho người dưới R7; với R8+ chỉ tăng tốc» | → «Lướt không cho người dưới R7; với R7+ chỉ tăng tốc» (R7 đã có lướt không) |
| P0-25 | Cô Vương viết như cả ấn chỉ còn 40% | Thấp | Trình bày | Cô Vương D10 (C56) | factions/FAC-01-dai-chieu-hoang-trieu.md:134 ↔ weapons/divine/WPN-D10-chieu-thien-an.md:75, :102 | «Một mình thì Ấn chỉ còn 40%» ↔ chỉ đặc năng, *Kim Ô Hiệu Lệnh*, *Phong Tước* giảm; D10 «vẫn đấu đơn ngang nhóm» | → «Một mình thì đặc năng của Ấn chỉ còn 40% hiệu lực (nhược điểm Cô Vương)» |
| P0-26 | Dẫn sai mục khi nói về đấu giá Triều Tinh | Thấp | Tham chiếu | Triều Tinh | player-progression/world-time.md:83 ↔ systems/divine-weapons.md:177 | «đấu giá Triều Tinh theo quý ([divine-weapons §5.2](…))»; §5.2 là ghế người dẫn, đấu giá nằm ở §6 | Đổi «§5.2» → «§6» |
| P0-27 | Ảnh Sứ (R5) được cấp Thiên Cơ Diện Cụ, pháp bảo cấp Thánh đòi R6 | Thấp | Nhất quán luật | Thiên Cơ Diện Cụ | factions/SEC-08-thien-co-lau.md:162 ↔ systems/artifacts.md:16, :34, :44 | «Bí truyền bậc 2 khi R6; Thiên Cơ Diện Cụ; … mượn Bát Môn Trận Kỳ (khi R6, …)»: riêng Diện Cụ không ghi điều kiện | → «Thiên Cơ Diện Cụ (khi R6)» |
| P0-28 | Profile "hợp lệ" của tông NPC mới và cổ binh chỉ ghi điều kiện cần | Thấp | Nhất quán luật (I) | Kiểm profile | side-stories/world-events/WE-02-than-binh-co-binh-phat-hien.md:28; side-stories/world-events/WE-06-tong-mon-moi-thanh-lap.md:29, :51 ↔ systems/power-balance.md:44, :186 | «profile binh khí hợp lệ (tổng 100, trần 35)» ↔ mọi binh khí mới phải «đạt mọi tiêu chí cấp dưới Thần ở §5.4» | WE-02:28 và WE-06:29: «(tổng 100, trần 35 và đạt kiểm [power-balance §3.8](../../systems/power-balance.md))»; WE-06:51: «profile binh khí hợp lệ (như §3)» |

**Ghi chú cho người sửa P0-01…03.** Đã thử trên bản copy: sửa ba chỗ mã (:399, :414, :498) thì 9/12 đạt; D05, D08 trượt (c), D11 trượt (a) với 58,5%. Bộ trục sau, giữ nguyên chi phí, hoàn trả và Σ trục, đưa kết quả về **12/12**:

| Cốt | ST | PT | TĐ | KC | SS | HT | TH | Đấu đơn sau sửa |
|---|---|---|---|---|---|---|---|---|
| D05 | 84 | 52 | 78 | 94 | 57 | 74 | 30 | 47,1% (hạng 12) |
| D08 | 75 | 73 | 44 | 164 | 38 | 45 | 56 | 53,3% (hạng 2; yếu ở đánh boss, hạng 10) |
| D11 | 153 | 7 | 153 | 89 | 15 | 0 | 96 | 54,8% (hạng 1) |

Đây là bằng chứng có nghiệm, không phải bộ số bắt buộc. Bộ này chưa gồm P0-04, P0-05 và phần :460/:463 của P0-03; làm cả cụm thì phải chỉnh trục lại một lần cuối. Sau đó cập nhật ví dụ ở `tools/examples/` nếu mẫu "đạt/trượt" đổi kết quả.

## 3. Đánh giá theo tiêu chí

- **Luật khóa tự nhất quán:** tốt. world-rules, cultivation-realms, soul-rings, martial-souls, soul-skills khớp nhau sau khi tính lại. Chỗ lệch còn lại: đổi profile (P0-08), lợi thế bí truyền (P0-11), lý do Cấm Ước (P0-14).
- **Công thức cảnh giới, hồn hoàn:** đúng toàn bộ ở file luật (UL, bảng vượt cấp, giới hạn từng vòng, trần +50%, 1/10 niên hạn, Hóa Độ 90/90/85/80, tuổi tối thiểu). Một số hồ sơ nhân vật áp sai (mục 7).
- **Cân bằng thần binh:** ngân sách, trần trục, giá từng hiệu ứng, bảng sinh tự động đều khớp nguồn. Phần mô phỏng thì chưa tin được cho tới khi sửa P0-01…05: tiêu chí "đủ" đang chạy trên mô hình khác với tài liệu.
- **Cân bằng tông:** profile, quyền lợi bí truyền, giá mượn Tông khí đều nhau. Hai lợi thế riêng ngoài khung: SEC-02 (P0-10), SEC-01 (P0-15).
- **Gameplay:** lộ trình rèn, Ngụy Thần, Triều Tinh, Thánh Mạch không có vòng phụ thuộc. Cần bịt phép kiểm Ngụy Thần (P0-06) và đặc tính pháp bảo (P0-12).

## 4. Độ phủ

Người đọc: **RC** = reviewer chính; **A** = agent con luật nền; **B** = agent con binh khí và D01–D06; **C** = agent con cân bằng và D07–D12. Hồ sơ P0 chỉ có phần A (không có phần B, C).

| File | Đã đọc | Người đọc |
|---|---|---|
| README.md | Toàn bộ | RC, A |
| systems/artifacts.md | Toàn bộ | RC, B |
| systems/cultivation-realms.md | Toàn bộ | RC, A, B |
| systems/cultivation-techniques.md | Toàn bộ | RC, A, B |
| systems/divine-weapons.md | Toàn bộ | RC, B, C |
| systems/martial-souls.md | Toàn bộ | RC, A, B |
| systems/power-balance.md | Toàn bộ | RC, B, C |
| systems/soul-rings.md | Toàn bộ | RC, A, B |
| systems/soul-skills.md | Toàn bộ | RC, A, B |
| systems/weapons.md | Toàn bộ | RC, B |
| world/world-map.md | Toàn bộ | RC, A |
| world/world-overview.md | Toàn bộ | RC, A |
| world/world-rules.md | Toàn bộ | RC, A, B, C |
| weapons/divine/WPN-D01 … D06 (6 file) | Frontmatter `kit`, §5–§9 toàn bộ; §3–§4 đọc lướt | B toàn bộ; RC phần `kit` (D01, D05), §6–§9 |
| weapons/divine/WPN-D07 … D12 (6 file) | Như trên | C toàn bộ; RC phần `kit` (D08, D10, D11, D12), §6–§9 |
| tools/balance-sim.mjs | Toàn bộ mô hình (dòng 1–723) và phần sinh bảng | RC tới dòng 723; C toàn bộ |
| reviews/canon-decisions.md, CHANGELOG.md | canon-decisions toàn bộ; CHANGELOG các mục 1.10–1.15.1 và lướt các mục cũ | RC; A, B, C phần canon-decisions |

Không file nào trong hồ sơ bị bỏ sót.

## 5. Đối chiếu với vòng trước

Đọc sau khi viết xong mục 2. Kiểm bằng file hiện tại.

**P0-review-r4 (10 vấn đề): 10 đã giải quyết · 0 một phần · 0 còn tồn tại.**

| ID r4 | Nội dung | Trạng thái | Bằng chứng hiện tại |
|---|---|---|---|
| r4 P0-01 | Giới hạn R8 và đặc năng bị động | Đã giải quyết | cultivation-realms.md:83 |
| r4 P0-02 | Điều kiện Tông Ý lệch bốn nơi | Đã giải quyết | cultivation-techniques.md:26; weapons.md:60; sect-switching.md:118; sect-development.md:75; CHR-002:108. Con số «≈ +10%» trong cùng đoạn là vấn đề khác, xem P0-11 |
| r4 P0-03 | Hệ số ×0,75 của D04 trong đấu đơn | Đã giải quyết | power-balance.md:111, :135, :142 |
| r4 P0-04 | "Hư Bộ" cho cơ động nền | Đã giải quyết | power-balance.md:131; balance-sim.mjs:55 |
| r4 P0-05 | Mốc hồn thú giữ Nguyên Cốt | Đã giải quyết | world-rules.md:71 |
| r4 P0-06 | Lý do (c) → (cw) | Đã giải quyết | power-balance.md:163. Câu cùng ý ở weapons.md:272 còn sót, xem P0-21 |
| r4 P0-07 | Tuyết Linh Miêu "chỉ Hiến Hoàn" | Đã giải quyết | soul-rings.md:136 |
| r4 P0-08 | Hai cốt cùng "nặng nhất" | Đã giải quyết | WPN-D06:80 |
| r4 P0-09 | Thái Hằng ở Cốt Sơn | Đã giải quyết | world-map.md:124 |
| r4 P0-10 | Thiếu dòng CHANGELOG | Đã giải quyết | CHANGELOG 1.10 |

**P0-P1-thu-hep, phần P0:** không có vấn đề P0 nào; các chỗ sửa được xác nhận vẫn đúng.
**P0-P1-kiem-cuoi, phần P0:** P0-01 (tổng tỉ lệ thất bại vượt 100%) đã giải quyết (sect-development.md:107 «sàn 5%, trần 100%»); mục ngoài phạm vi về nguồn Hồn Căn đã giải quyết (:111).

**Hồi quy và sửa thiếu chỗ:**
- P0-15: lần bổ sung hệ số ở 1.14 sót Suối Thanh Tâm.
- P0-16: phần còn lại của r3 P0-02 (C52); lần đó chỉ sửa cultivation-techniques, chưa sửa SEC-09 và CHR-401.
- P0-21: lần sửa 1.15.1 bỏ sót weapons.md:272.
- P0-09: phần còn lại của C49.

**Khác kết luận r4:** r4 ghi luật nền "khớp mã" và cân bằng thần binh "Đạt". P0-01…P0-03 là lỗi có sẵn từ trước, không phải hồi quy; các vòng trước đối chiếu bảng giá và ngưỡng nhưng chưa thử bỏ hoặc tăng từng hiệu ứng để xem điểm có đổi đúng chiều không. Nhóm P0-05 (nhược điểm giá cố định) r4 chỉ nêu ở mục gợi ý, chưa đo tác động.

## 6. Phân xử tồn đọng §3 và đề xuất quyết định thiết kế

Các mục §3 có giai đoạn P0 (v1 3.5, 3.6, 3.7, 3.8, 4.6, 4.8) đều đã phân xử ở vòng 1; không còn mục P0 nào mở. Các mục P8 về chú thích balance-sim đã sửa (kiểm lại: dòng 44, 45, 55).

Đề xuất chuyển sang §2 (không phải lỗi):
- **Bản sao Nguyên Cốt không được hưởng miễn kiểm.** Ngụy Thần luôn qua đủ tiêu chí cấp Thần kể cả khi chép trục của cốt có sẵn; sau khi sửa P0-07 thì bản chép sẽ đạt tự nhiên.
- **Ví dụ schema trong README là minh họa.** Ví dụ WPN-D01 dùng EVT-115/CH-05, LOC-05 dùng `kind: city`: không cần trùng dữ liệu thật, chỉ cần đúng quy tắc (đã chỉnh có chủ ý ở CHANGELOG 1.12.1).

## 7. Ngoài giai đoạn

Tìm thấy khi đối chiếu luật P0 với các file khác. Không đánh số; mức ghi trong ngoặc là mức đề nghị.

| Giai đoạn đích | Phát hiện | Đề xuất |
|---|---|---|
| P3 (Cao) | CHR-405:90 «Vòng 2 · Thổ Căn … Thiết Bối Hùng (chịu đòn)»: võ hồn MS-29 hệ Mộc khắc Thổ → tương thích 45, dưới ngưỡng 60 «Không thể hấp thụ» (soul-rings §4) | Đổi sang hồn thú hệ Mộc hoặc trung tính, giữ thú tính "chịu đòn" |
| P3 (Cao) | CHR-107:85 «Vòng 1 · Lang Bôn Truy Kích … Tuyết Lang»: võ hồn MS-10 hệ Lôi khắc Băng → 45, cộng +5 của Khí cũng chỉ 50 | Đổi sang lang thú hệ Lôi hoặc Phong, giữ "đuổi bám"; ghi thuộc tính của Hàn Giáp Mãng Tượng ở :88 (không được là Băng) |
| P3 (Trung bình) | Cổ Mộc Linh Viên Vương giữ 115 000 năm ở cả ba thời điểm: CHR-305:109, CHR-405:93 (1960), FAC-03:68 (1998). Hai lần Hiến Hoàn (11 000 và 6 000 năm) làm mất 85 000 năm theo tỉ lệ 5:1 | Giữ 115 000 cho năm 1998; CHR-405:93 ghi "khi trao ≈ 145 000", CHR-305:109 "khi trao ≈ 200 000" |
| P3, P7 (Trung bình) | Tên tâm pháp bí truyền lệch danh mục khóa cultivation-techniques §3: CHR-302:96 «Huyết Nham Đoán Thể Quyết», CHR-304:89 «Thiên Công Hỏa Hầu Quyết», CHR-105:86 «Địa Hỏa Đoán Tâm Pháp», CHR-702:77 «Thiên Công Đỉnh Văn Quyết», CHR-305:98 «Vạn Linh Đồng Tâm Kinh», CHR-309:92 «Huyền Âm Tâm Kinh», CHR-310:97 và CHR-704:80 «Chiêu Dương Đế Kinh», CHR-107:82 «Phá Quân Chiến Ý Quyết». Cùng loại với CHR-308 đã có ở §3 | Dùng tên danh mục, sửa cả cụm một lần. CHR-704:80 bỏ chữ «Thiên» (bí truyền là phẩm riêng) |
| P4–P7 (Trung bình) | Bậc bí truyền vượt cảnh giới (sect-switching §5.1: R4/R6/R8): CHR-405:84 «bậc 3» khi ở R7; CHR-107:82 «bậc 2» khi R4–R5; CHR-103:87 *Độc Vụ Mê Tung* «bậc 1», trong khi SEC-07:164 xếp ở bậc 2 (R6); CHR-504:89 tương tự; CHR-004:117 học «từ nhỏ» | CHR-405 → bậc 2; CHR-107 → bậc 1; CHR-103, CHR-504 ghi "học nhập môn, chưa mở bậc"; CHR-004 ghi "thuộc khẩu quyết từ nhỏ, bậc 1 mở khi R4" |
| P7 (Trung bình) | Bốn cặp trùng cơ chế lõi + thú tính + vị trí vòng, trái soul-skills §5 luật 1: CHR-101:96 – CHR-406:106 (C03, vòng 2, độc); CHR-102:90 – CHR-401:89 (C06, vòng 3, giáp cứng); CHR-506:85 – CHR-602:77 (C10, vòng 1, ẩn nấp); CHR-603:83 – CHR-701:87 (C08, vòng 2, dẫn đường) | Đổi thú tính của người ít quan trọng hơn (CHR-406, CHR-401, CHR-602, CHR-603) |
| P7 (Trung bình) | Trần đệ tử sect-development §1.2 (Đại Tông 400, Thượng Tông 800) tự nhận dùng chung cho tông NPC, nhưng SEC-01:107 ≈ 1 200, SEC-02:72 ≈ 3 500 | Ghi trần §1.2 chỉ áp cho tông người chơi, hoặc chỉ đếm từ nội môn |
| P3 (Thấp) | CHR-405:70 giết Cổ Mộc Linh Viên 12 000 năm «vào trung vực»; trung vực là 1 000–9 999 năm (world-map LOC-16), loài này ở thâm vực, 20 000+ (soul-rings §7) | "vào rìa thâm vực", và ghi là cá thể non |
| P3 (Thấp) | CHR-303:106 vòng 5 lấy Cổ Hoàn ở LOC-04 trước khi bí cảnh lộ ra (1998) | Đổi sang một bí cảnh sông băng khác lộ ra trong Mạch Triều |
| P4 (Thấp) | CH-03:96 «UL ≈ 4 254» của R6-T6; đúng là 3 200 × 1,06⁵ ≈ 4 282 | Sửa số; kết luận Hồn Áp không đổi |
| P5 (Thấp) | CH-06:100 «hệ số ≈ 0,4» nằm ngoài khung 0,5–1,5 (cultivation-realms §4.1) | Ghi 0,5 (mức sàn) |
| P2, P4 (Thấp) | Tên cơ chế lõi sai: CHR-705:72 «C06 Hộ Vệ» (Phản Chấn), CHR-108:44 «C10 Ẩn Tung» (Ẩn Hình) | Dùng tên ở martial-souls §5 |
| P7 (Thấp) | WE-02:22 vật liệu Ngụy Thần «Cốt Tinh thượng phẩm, bản thiết kế rèn» không có trong điều kiện ở divine-weapons §6 | Ghi Cốt Tinh là vật liệu của bước Bảo-3 → Thánh-1 |

## 8. Gợi ý không bắt buộc

- Thêm phép thử đơn điệu vào balance-sim: tăng một trục, hoặc bỏ một nhược điểm, không được làm giảm điểm tình huống nào. Phép thử này sẽ tự bắt P0-01 và P0-02.
- *Kim Ô Hiệu Lệnh* của D10 (giá 6) không tác động ở tình huống nào (`r.tele` được cộng nhưng không dùng). Có thể cho nó góp vào công/thủ thành hoặc quần chiến.
- SEC-03:112 ghi điểm yếu «đấu tay đôi tinh tế»: đúng với D03 (hạng 9), không đúng với dòng S03 (hạng 3/2/2). Nên ghi "khi dùng Phá Quân Kích".
- *Huyết Nguyệt Trảm* và *Thú Hồn Phụ Thể* vừa là chiến pháp bí truyền vừa là kỹ năng của D02, D05; đổi tên một bên cho đỡ nhầm.
- build-map có thể kiểm thêm: tương thích hồn hoàn ≥ 60, bậc bí truyền theo cảnh giới.

## 9. Những gì chưa kiểm được

- Độ đúng của chính các hằng số mô phỏng (`K`, `V`, logistic TAU…) so với gameplay thật: chưa có dữ liệu chơi; chỉ kiểm được mã có khớp tài liệu không.
- Bộ trục đề xuất chưa thử với P0-04, P0-05 và phần `selfSustain` của P0-03.
- Phép đo "tác động nhược điểm" (P0-05) dựa trên điểm tổng hợp, chỉ là ước lượng bậc độ lớn.
- Danh sách nhân vật ở mục 7 đến từ đối chiếu theo luật P0, không phải review trọn hồ sơ nhân vật.
