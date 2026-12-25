# Quy tắc chung cho agent sửa lỗi (đọc trước khi làm)

Dự án: tài liệu thiết kế thế giới và cốt truyện cho game tu tiên "Vạn Hồn Ký: Huyền Châu". Thư mục tài liệu: `docs/story/` (tính từ thư mục gốc dự án; mọi lệnh chạy từ thư mục gốc). Đây là thế giới gốc, không dùng IP có sẵn, và người dùng đã xác nhận điều này.

Việc sửa được chia theo **giai đoạn** của thế giới/cốt truyện. Review của giai đoạn nằm ở `docs/story/reviews/phases/Pk-review.md`. Nhiệm vụ: sửa **mọi vấn đề được giao, ở mọi mức độ**, sao cho vòng review sau của giai đoạn không còn vấn đề nào và không sinh vấn đề mới ở giai đoạn khác. Giữ thế giới gốc.

**Nguồn chuẩn là các file luật đã khóa**, không phải bản tóm tắt bên dưới:
- `docs/story/world/world-rules.md`
- `docs/story/systems/*.md`
- `docs/story/world/world-map.md` (mục Cốt Mạch)
- `docs/story/world/timeline.md`
- `docs/story/README.md`
- `docs/story/player-progression/disciple-management.md` §6.1 (thang chức vụ chuẩn)

Sau đó là `docs/story/reviews/canon-decisions.md` §1: các sự thật đã được phân xử. Bản tóm tắt bên dưới chỉ giúp đọc nhanh và có thể chậm hơn các file đó. Nếu lệch nhau, **file luật đúng**. Muốn biết luật đã đổi gì, xem các mục cuối của `docs/story/CHANGELOG.md`.

## Tóm tắt luật đã khóa (tham khảo nhanh)
1. **Niên hạn ≠ tuổi thật của hồn thú.**
   - Mọi sinh linh sinh sau EVT-001 (≈ −30 000), nên tuổi thật tối đa khoảng 32 000 năm (world-rules §1.1).
   - Niên hạn ("năm tu") tăng nhanh khi sống trên Cốt Mạch, trong Hồn Triều, hoặc khi nuốt bản hồn đồng loại.
   - Frontmatter của hồn thú: `age` là niên hạn, `born` là năm sinh **thật**, không được sớm hơn EVT-001.
2. **Hồn Triều:** chí cực ≈ HL −1 (Cốt Tranh, tiền triệu ≈ −4), HL 1003.03 (tiền triệu **HL 1000**, không phải 998), HL 2001.03. Từ tiền triệu tới chí cực luôn ≈ 3 năm.
   - Thiên Cơ Lâu dự báo năm 1998 bằng chuỗi chí cực lịch sử cộng với quy luật "chí cực ≈ tiền triệu + 3 năm".
   - Con số "998 năm" chỉ đo được **sau** 2001. Không dùng nó làm cơ sở dự báo trước 2001.
   - Thú triều cục bộ giữa hai kỳ gọi là thú triều / **Mạch Triều**, không gọi "Hồn Triều". "Đại triều" chỉ ở pha chí cực hoặc khi phong ấn rò rỉ (Băng Kiếp 1720).
3. **Vết nứt D12 năm 1983** do **phong ấn rò rỉ** giữa hai kỳ triều (tiền lệ: Băng Kiếp 1720), không phải do Hồn Triều.
   - Qua vết nứt, **một tia Nguyên Tâm** (không phải mảnh xương D12) đi theo **Bắc Mạch** (Cốt Mạch) lên Sương Khẩu và cấy vào trẻ sơ sinh, tạo vết khuyết Không Hồn.
   - D12 không mất cốt tủy; vết nứt tự liền.
   - Sau nghi thức 2001, tia Nguyên Tâm rút về **Nguyên Tâm** (không phải "về cốt").
4. **Bốn con đường nhận chủ** (divine-weapons §1.1): trao tay; **di mệnh** (chủ chỉ định người kế rồi chết, người kế chạm vào là nhận chủ); nghi lễ thế lực sở hữu (7 ngày); cưỡng ép Thái Hằng.
   - Cưỡng ép mất 3–6 tháng và **chỉ hiệu lực với cốt thật sự vô chủ**. Nếu có chủ còn sống, có người kế được chỉ định còn sống, hoặc thế lực sở hữu còn tồn tại, nghi thức thất bại dù kéo dài bao lâu.
   - **D06:** Thạch Trấn Nhạc truyền di mệnh cho Thạch Kiên trước khi chết (EVT-120, 1999.09). Vì vậy Giáo cưỡng ép thất bại suốt 1999.09–2001.03, và Kiên nhận chủ ở CH-10 theo con đường di mệnh.
   - **D10:** Vân Hạc, người nhận chủ thay hoàng đế, còn sống. Giáo tưởng liên kết đã đứt khi hoàng đế chết nên cưỡng ép vô ích (2000.02–2001.03).
   - **D11:** Mặc Uyên nhận chủ theo di mệnh thầy (con đường 2). **D12:** Tần Mặc nhận chủ theo con đường 4 (cưỡng ép trên cốt thật sự vô chủ; SEC-06 chỉ "trông giữ", không đứng tên), nghi thức bắt đầu 2000.11.
   - Liên kết với D11, D12 **hết hạn theo kỳ** Hồn Triều; sau Tân Ước, Thập Nhị Hội làm lễ nhận chủ theo con đường 3 (divine-weapons §1.1, §5.2).
5. **Phá dễ hơn xây.**
   - Đảo chiều (Hoàn Nguyên) chỉ cần: người dẫn, D11 được kích hoạt bởi người đã nhận chủ, và 11 cốt còn lại **hiện diện**. Cốt chưa có chủ vẫn cộng hưởng thụ động.
   - Gia cố cần đủ 12 người nhận chủ.
   - Đêm 1003 (canon C04, C68): 10 người cầm cốt D01–D10 quanh đài + Mặc Vô Cực ở **tâm** (gương, liêm); D12 chưa tới, vị trí cuối vòng (D11, dành cho Mặc Uyên) trống, nên đảo chiều không trọn.
6. **Thiết kế mới của Diêu Quang (Tân Ước):**
   - Người giữ cốt khi làm nghi thức phải **chưa từng mở chế độ Chiến Đấu** với Nguyên Cốt.
   - Mỗi người phải **đồng nhịp ≥ 30 ngày** ở chế độ Cộng Minh trước chí cực (đồng nhịp từ xa: divine-weapons §1.2).
   - Người đã mở chế độ Chiến Đấu vẫn có thể đứng một vị trí, nhưng chết vì mất toàn bộ hồn mảnh. Đây là cách Vô Tướng chết ở vị trí D11.
   - Nếu thiếu một cốt, người dẫn mang vết khuyết tự lấp vị trí ấy và **hóa thành phong ấn** thay Diêu Quang.
   - Hệ quả: các tông chủ **buộc phải** trao cốt cho thế hệ trẻ ở buổi tổng động viên **2001.02** (mồng 10 tháng 2), tức ≥ 30 ngày trước chí cực. Họ vào trận chỉ với Thánh khí.
7. **MS-01:** Không Hồn nhận Cổ Hoàn nếu **tàn niệm chủ cũ chủ động trao**. Vòng 2 của Tần Mặc là tàn niệm Mặc Lan tự nguyện trao.
8. **Sau Tân Ước** (divine-weapons §5.1, §5.2):
   - Thế lực giữ cốt không thể bị "tiêu diệt"; nếu sụp đổ thì cốt về Thập Nhị Hội (giữ hộ, không phải thế lực đứng tên).
   - Giết người giữ cốt không cho kẻ giết quyền nhận chủ.
   - Thập Nhị Hội chỉ giữ hộ D11 và D12.
   - Tuyên chiến với thế lực giữ cốt bị phủ quyết nếu ≥ 7/12 ghế chống.
   - Người dẫn do Thập Nhị Hội bầu **luân phiên**, và người giữ D08 không được kiêm người dẫn.
   - D12: người dẫn nhận chủ qua nghi lễ của Hội sau khi học khẩu quyết SEC-06 và dây thứ bảy của Âm Quyển SEC-09. Huyết mạch Mặc hay vết khuyết chỉ giúp đồng nhịp nhanh hơn.
   - D11: Hội bỏ phiếu ≥ 8/12 chọn người giữ, người đó không được mở chế độ Chiến Đấu.
   - Thú Đình **không nhận Cốt**: D05 vẫn thuộc SEC-05, Bạch Uyên giữ **với tư cách cá nhân** (không thay mặt Thú Đình).
9. **Ngụy Thần Binh:** lò rèn của SEC-04 **hoặc** của bất kỳ tông cấp Đại Tông nào có Luyện Khí Phường cấp 5, không cần Thánh Mạch.
   - Triều Tinh sinh liên tục từ Cốt Mạch, khoảng 24 viên/năm.
   - Thập Nhị Hội chia: mỗi thế lực ký Tân Ước 1 viên/năm, phần còn lại đấu giá mỗi quý ở Thiên Công Thành (LOC-08).
10. **Tẩy Hoàn Đan:** SEC-07 giữ công thức gốc (90%), bán theo danh vọng (Thân thiện trở lên), người Phản Tông mua giá ×2. Sau Tân Ước, mọi tông cấp Đại Tông luyện được (60%).
11. **Thần binh, hồn hoàn và quan hệ:**
    - D11 Đoạn Hoàn khóa **1 hồn kỹ trong 15 giây**, không khóa đặc năng thần binh.
    - Hồn Phệ gây −6% UL trong 90 giây, cộng dồn.
    - Cân bằng 12 cốt theo `systems/power-balance.md` §5 và `tools/balance-sim.mjs` (tiêu chí a–g, budget, luật).
    - Hồn hoàn hệ Vô: thành phần thuộc tính = 70 (soul-rings §4 là nguồn công thức).
    - Chiều `kind` của quan hệ: README §3.
12. **Thang chức vụ** (disciple-management §6.1, cần đủ cảnh giới + cống hiến + điều kiện): Nội môn R3/500, Chân truyền R5/3 000, bậc Trưởng lão R7/10 000; bí truyền bậc 1/2/3 khi R4/R6/R8. **Thân truyền** là quan hệ thầy trò, không phải bậc; **chân truyền** là bậc cần R5.

13. **Bổ sung ở CHANGELOG 1.7–1.19:** điểm triều ×1,5 áp suốt kỳ Hồn Triều; bậc bí truyền phải khớp cảnh giới (bậc 1/2/3 khi R4/R6/R8, sect-switching §5.1); dải niên hạn hồn thú, ngoại lệ cá thể non / cá thể vương và loài ra khỏi vùng: soul-rings §7; hai Cộng Minh Đài (đài tông môn ở LOC-21 còn tới nay, đài nghi thức ở rìa Vực LOC-20 vỡ năm 1003); phần thiếu của Âm Quyển là **dây thứ bảy**; nửa "đảo chiều" của Giáo đến từ ký ức Mặc Uyên, nửa tàn quyển chỉ có từ 1998.09; Long Văn Trấn Quốc Ấn chỉ dành cho hoàng đế, thân vương và người được triều đình ban.
14. **Bổ sung ở CHANGELOG 1.25–1.27 (Tân Ước Kỷ):** người dẫn và người giữ D11 được bầu (≥ 8/12) khi tiền triệu của kỳ xuất hiện, ngoài kỳ triều ghế người dẫn trống và D11, D12 không có chủ (divine-weapons §5.2); Chuyển Hóa Ấn ghi cao nhất cấp Thánh, không nhận Ngụy Thần Binh qua Ấn; Thiếu tông chủ cần R6, ngoại lệ R4+ cho người giữ Nguyên Cốt của tông khi có người R7+ cầm quyền; danh vọng chỉ có với 11 thế lực, Thập Nhị Hội không có điểm danh vọng; Hằng Hồn hấp thụ hồn hoàn theo luật hệ Vô; mục tiêu AI thế lực chỉ ghi ở world-events/README §3; gốc quan hệ sau Tân Ước ở faction-relationships §1.

## Sửa một cụm sự thật (năm bước, bắt buộc)

Các vòng review v1–v3 cho thấy hồi quy chủ yếu đến từ việc sửa một nửa: đổi sự thật ở file A, còn nguyên ở file B, C, hoặc còn ở mục khác trong chính file A (§13 đã sửa, §18 chưa). Vì vậy mỗi cụm được giao phải đi đủ năm bước:

1. **Chốt giá trị chuẩn.** Theo đề xuất của review, trừ khi có cách tốt hơn. Khi hai bản ghi mâu thuẫn, chọn bản khớp nhiều nguồn hơn, theo thứ tự ưu tiên: luật khóa > canon-decisions §1 > cốt truyện của giai đoạn đã khóa > chương (main-story) > world/timeline > registry > hồ sơ nhân vật / tông. Không được chọn giá trị trái với một giai đoạn đã khóa; nếu buộc phải vậy, báo main (xem "Chạm giai đoạn khác").
2. **Tìm mọi chỗ theo ý, không theo cụm từ.** Danh sách vị trí trong review chỉ là điểm xuất phát. Grep toàn bộ `docs/story/` với mọi cách diễn đạt của cùng ý:
   - số viết bằng chữ và bằng số ("chín cốt" / "9 cốt", "mười hai" / "12"), năm có và không có tháng ("2001.03" / "tháng 3/2001" / "2001"), số có khoảng trắng nghìn ("2 400" / "2400");
   - tên gọi khác của cùng thực thể (tên riêng, danh hiệu, ID, tên hồn thú / hồn hoàn);
   - động từ đồng nghĩa ("nhận / chạm / chấp nhận / giữ"), cách nói phủ định;
   - mọi nơi một sự thật thường được chép lại: frontmatter, bảng hồn hoàn, §tiểu sử, §13, §18, bảng "Theo dõi theo chương", registry, story-timeline, world/timeline, file WPN, file FAC/SEC, chương, ghi chú cân bằng trong chương, world-events.

   Dùng `node .claude/skills/story-review-loop/scripts/canon-lint.mjs --test "<regex>" [--allow "<regex>"]` để grep có chuẩn hóa khoảng trắng và dấu trừ.
3. **Sửa hết** bằng Edit. Đổi tuổi, năm sinh, cảnh giới hoặc thế lực thì sửa cả `registry.md`. Không thêm chi tiết mới nếu không cần cho việc sửa.
4. **Ghi quyết định chuẩn** cho mỗi sự thật đã đổi hoặc đã chốt giữa hai bản: thêm một dòng vào `<SCRATCH>/canon-<nhóm>.md`, cùng cột với bảng §1 của `docs/story/reviews/canon-decisions.md`:
   ```
   | C? | Pk | <sự thật> | <giá trị chuẩn> (<ID vấn đề>) | <nguồn chuẩn> | `<regex cách viết CŨ>` | `<regex dòng đúng cần bỏ qua>` hoặc — |
   ```
   Regex phải bắt được cách viết cũ (cả các biến thể ở bước 2) và **không** bắt nhầm câu đúng: thêm biên từ `(?<![\w-])` khi bắt đầu bằng số (tránh khớp ID như `LOC-19`), dùng cột "Bỏ qua" cho câu phủ định hợp lệ ("không phải mảnh xương"). Dấu `|` trong regex viết là `\|`. Thử bằng:
   ```
   node .claude/skills/story-review-loop/scripts/canon-lint.mjs --extra <SCRATCH>/canon-<nhóm>.md
   ```
   Sau khi sửa xong, lệnh này phải báo 0 chỗ cho các dòng của bạn. Không viết được regex an toàn (sự thật quá chung) thì ghi `—` ở cột regex và nêu lý do trong báo cáo.
5. **Đọc lại trong ngữ cảnh.** Mở lại từng đoạn đã sửa cùng đoạn trước và sau nó, và các vị trí khác của cùng thực thể trong hồ sơ giai đoạn. Đặc biệt khi bạn **thêm** một lời giải thích hay động cơ mới: đặt nó vào dòng thời gian của giai đoạn và các giai đoạn trước, chắc rằng nó không trái một hành động đã có hay một luật khóa (một lời giải "vì sao chờ tới 2000.11" từng trái việc Giáo săn Tần Mặc từ 1998).

## Chạm giai đoạn khác
- Sự thật bạn sửa có nhắc ở giai đoạn **sau**: sửa luôn cho khớp (cùng một sự thật phải nhất quán ở mọi nơi).
- **Giai đoạn sau phải theo giai đoạn trước đã khóa** (người dùng chốt 2026-12-24). Lệch nhau thì sửa giai đoạn của bạn, không đổi sự thật của giai đoạn đã khóa, kể cả khi sửa ở đó gọn hơn. Nếu thấy không có cách nào sửa ở giai đoạn của bạn, **đừng tự sửa**: ghi trong báo cáo cuối "chạm giai đoạn đã khóa Pj: <sự thật>, vì sao không sửa được ở giai đoạn này" để main quyết.
- Phát hiện lỗi khác thuộc giai đoạn khác mà không liên quan cụm của bạn: đừng sửa. Ghi vào báo cáo: giai đoạn, file:dòng, đề xuất.

## Cách chọn phương án
- Người dùng muốn **tự chọn phương án tối ưu, không hỏi lại**.
- **Không tự sửa luật đã khóa** (`world/world-rules.md`, `systems/*`, `README.md`) khi main chưa chốt trong lời giao việc. Sửa tài liệu cho khớp luật. Nếu thấy không còn cách nào khác, ghi vào báo cáo để main quyết; khi main đã chốt thì sửa ở mức tối thiểu và nêu lý do trong ghi chú CHANGELOG.

## Làm việc song song an toàn
- Nhiều agent chạy cùng lúc và **có thể chạm vào cùng một file**:
  - Chỉ dùng **Edit** (thay chuỗi chính xác). **Không** dùng Write hay script ghi đè cả file đã có.
  - Đọc lại đoạn cần sửa ngay trước khi Edit. Nếu Edit báo không khớp, đọc lại rồi sửa tiếp.
- Những file **không được sửa**: `docs/story/CHANGELOG.md`, `docs/story/reviews/`, `docs/story/visualization/` (main tự build).
- `docs/story/tools/*.mjs` và `docs/story/tools/story-map.template.html` chỉ do agent giai đoạn P8 sửa.
- Thấy sự thật thuộc cụm của agent khác: đừng sửa, ghi vào báo cáo.

## Dữ liệu có cấu trúc
- Số liệu thần binh chỉ có **một nguồn** là frontmatter `kit` trong các file WPN-D. Sửa ở đó, rồi chạy:
  1. `node docs/story/tools/balance-sim.mjs --write`
  2. `node docs/story/tools/balance-sim.mjs`: phải đạt 12/12
  3. `node docs/story/tools/balance-sim.mjs --check-docs`
- Kiểm tra đặc biệt: tuổi và năm sinh (`MIN_AGE` theo cảnh giới), cảnh giới theo năm, năm và tháng của sự kiện, `participants` của EVT ↔ ai hành động trong chương, quan hệ hai chiều (quy ước `kind` ở README §3).
- **Không trùng lặp thông tin:** khi đã có nguồn chuẩn thì link tới đó, không chép lại. Nếu đang sửa một đoạn chép lại, cân nhắc thay bằng link – bớt một nơi phải giữ đồng bộ.
- Giữ schema frontmatter (README §3). Chuỗi có dấu `:` hoặc `,` phải đặt trong ngoặc kép.

## Trước khi báo xong
- Chạy `bash .claude/skills/story-review-loop/scripts/verify.sh --no-build`.
  - Lỗi build-map do phần bạn sửa phải hết; lỗi thuộc phần agent khác thì chỉ ghi lại.
  - canon-lint chạy trên bảng chính; các dòng mới của bạn kiểm bằng `--extra` như bước 4.
- Ghi chú CHANGELOG vào `<SCRATCH>/changelog-notes-<nhóm>.md`, mỗi dòng một thay đổi: `ID – thay đổi – file`.
- **Báo cáo cuối dưới 250 từ:** từng ID xử lý thế nào (một dòng mỗi ID), các quyết định tự đặt (nhất là khi chạm luật khóa hoặc giai đoạn đã khóa), số dòng quyết định chuẩn đã ghi, phát hiện ngoài phạm vi, việc còn lại.
