# Story Review độc lập – lần 2 (trên bản v1.4.1)

> Người review: Story Reviewer độc lập (agent riêng, không dựa vào kết quả của agent xây dựng).
> Ngày: 2026-12-23. Đặc tả đối chiếu: `soul-land-worldbuilder.md` §15 Giai đoạn 6 (11 tiêu chí), nguyên tắc §6.1, §9, §12, §13, §16.
> Bản review trước đã lưu ở `story-review-v1.md`. Theo §15, review này **không sửa** vấn đề nào; mọi đề xuất chờ người dùng quyết.

---

## 1. Tóm tắt

**Phạm vi.** Toàn bộ `story/` trừ `reviews/`. Soi kỹ các chỗ sửa từ CHANGELOG v1.3 tới v1.4.1 (luật "phá dễ hơn xây", điều kiện Tân Ước, trao cốt trước trận, bầu người dẫn luân phiên, cân bằng thần binh, thời gian thế giới, thang cống hiến).

**Cách kiểm.**
- Đọc trọn: đặc tả, README, CHANGELOG, registry, world-rules, timeline (62 EVT), power-balance, divine-weapons (§1, §2, §4–§6), story-overview, weapon-holders-canon, các file player-progression; đọc chọn lọc các file khác (xem mục 6).
- Chạy `node story/tools/build-map.mjs --check --all`: 190 node, 1 875 cạnh, **0 lỗi, 0 cảnh báo**.
- Chạy `node story/tools/balance-sim.mjs` (cả `--matrix --values`): 12/12 cốt đạt tiêu chí công cụ; win% đấu đơn 46,2–53,2.
- Đọc mã nguồn hai công cụ để biết chúng **không** kiểm gì.
- Script riêng trong scratchpad: trung bình nhân điểm tình huống của mỗi cốt; thử profile Ngụy Thần cực đoan; bảng chương ↔ cảnh giới ↔ overview; người tham gia sự kiện ↔ chương; build thử story-map sang thư mục tạm và so với bản trong repo (khớp, chỉ khác timestamp).
- Mọi phát hiện Nghiêm trọng và Cao đã được kiểm lại bằng cách trích nguyên văn dòng gốc (bằng `sed -n`).

**Đánh giá tổng quan.** Bộ tài liệu đã rất đầy đủ và phần dữ liệu có cấu trúc (frontmatter, quan hệ, ma trận thế lực, số liệu thần binh) sạch. Điểm yếu tập trung ở hai chỗ:
1. **Các lần sửa v1.3–v1.4 chưa lan hết.** Luật mới ("phá dễ hơn xây", người dẫn bầu luân phiên, Bạch Uyên cầm cốt tư cách cá nhân, trưởng bối trao cốt trước trận) được viết đúng ở file hệ thống nhưng còn bản cũ ở file nhân vật/thế lực/quan hệ, và chính cảnh cao trào CH-10 dựa vào một cách nhận chủ D12 nằm ngoài bốn con đường đã khóa.
2. **Văn xuôi tiểu sử lệch nhau** ở nhiều chi tiết sự kiện mà công cụ không thể bắt (năm hấp thụ hồn hoàn, ai làm gì trong một trận, tháng trao cốt).

**Số vấn đề theo mức độ:**

| Mức | Số lượng |
|---|---|
| Nghiêm trọng | 1 |
| Cao | 16 |
| Trung bình | 30 |
| Thấp | 7 |
| **Tổng** | **54** |

**Cách phân mức đã dùng.** Mâu thuẫn trong tiểu sử nhân vật phụ xếp **Cao** khi nó chạm vào một sự kiện cốt truyện có EVT hoặc một luật đã khóa; xếp **Trung bình** khi chỉ là chi tiết bên lề không đổi diễn biến.

---

## 2. Bảng vấn đề

### Nhóm 0 – Nguyên tắc chung (§6.1, §12, §16)

| ID | Vấn đề | Mức | File (dòng) | Nội dung (trích) | Lý do | Đề xuất (giữ thế giới gốc) |
|---|---|---|---|---|---|---|
| 0.1 | Thuật ngữ cũ "mảnh xương / mảnh Nguyên Tâm" còn sót | Trung bình | `CHR-105:101`; `CHR-801:21, 66, 68, 93`; `CHR-311:126, 133`; `CHR-201:35` | CHR-105: "mảnh xương"; CHR-801: "mảnh Nguyên Tâm … thai nhi" | README/glossary đã thống nhất "Nguyên Cốt / đại cốt / hồn mảnh". Dùng lẫn làm người đọc tưởng Nguyên Cốt là mảnh vỡ | Thay bằng thuật ngữ trong bảng thuật ngữ; giữ "hồn mảnh" cho đúng nghĩa hồn lực |
| 0.2 | Câu khuôn về Tân Ước lặp nguyên khối ở 6–8 file | Thấp | `weapon-holders-canon:5`, `CHR-107:91`, `CHR-303`, `story-overview:70`, các WPN-D… | "chưa từng mở chế độ Chiến Đấu và đồng nhịp ≥ 30 ngày…" | Lặp lại làm tài liệu dài và dễ lệch khi luật đổi | Giữ định nghĩa ở `divine-weapons §1.2`; các file khác chỉ dẫn link |
| 0.3 | Frontmatter không thống nhất | Thấp | `CHR-311:7` `gender: đực`; `CHR-205:12`, `CHR-801:12`, `CHR-311:12` `soul: none` so với `CHR-106:12` `soul: null` | – | Trường enum lẫn giá trị tự do; công cụ sau này dễ lỗi | Chọn một giá trị rỗng (`null`) và enum giới tính cho hồn thú |
| 0.4 | NPC "công cụ" | Trung bình | `CHR-601` Phùng chưởng quầy, `CHR-603` Hà Bà | Vai trò chính là mở đường hầm / giữ lời hứa cho nhân vật khác | §12.11 yêu cầu NPC có mục tiêu riêng, không chỉ phục vụ tuyến chính | Thêm một mâu thuẫn cá nhân và một lựa chọn có hệ quả cho mỗi người |

### Tiêu chí 1 – Tính logic của thế giới

| ID | Vấn đề | Mức | File (dòng) | Nội dung (trích) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **1.1** | **Tần Mặc nhận chủ D12 ngoài bốn con đường đã khóa; điều kiện 30 ngày không có căn cứ** *(hồi quy v1.3)* | **Nghiêm trọng** | `chapter-10:61`; `WPN-D12:72`; `CHR-001:23`; `weapon-holders-canon:20`; luật: `world-rules:63`, `divine-weapons:20–23, 34` | CH-10:61: "**Tần Mặc chạm vào trước** … Cậu nhận chủ D12 với tư cách người dẫn. Bốn tháng bị xích cạnh thành vực, vết khuyết của cậu đã đồng nhịp với khúc xương từ lâu: chính kế hoạch "nam châm" của Vô Tướng làm cậu đủ điều kiện 30 ngày." WPN-D12:72: "ở rìa vực năm 2001 cả Vô Tướng lẫn Tần Mặc đều có thể nhận chủ ngay". Luật: world-rules:63 "Có **đúng bốn** con đường"; divine-weapons:23 đường 4 "Cưỡng ép Thái Hằng" chỉ với cốt "thật sự vô chủ" và mất 3–6 tháng; divine-weapons:34 "30 ngày đồng nhịp được tính từ lúc **ý chí trao có hiệu lực**" | D12 chưa từng có chủ, nên không có "trao tay", "di mệnh" hay "ý chí trao"; nghi lễ thế lực (đường 3) cần thế lực sở hữu làm lễ 7 ngày; đường 4 cần nghi thức 3–6 tháng. "Chạm vào trước rồi nhận chủ ngay" không thuộc con đường nào, trong khi đây là khoảnh khắc cao trào của cốt truyện chính và là điều kiện để Tân Ước thành. Thêm mâu thuẫn vị trí: `chapter-09:67` "Trong **ngục tạm ở sườn nam Cốt Sơn**" so với "bốn tháng bị xích cạnh thành vực" | (a) Viết rõ: Giáo đã tiến hành **đường 4** (Cưỡng ép Thái Hằng) trên D12 suốt 4 tháng với Tần Mặc làm vật dẫn (D12 vô chủ, SEC-06 chỉ niêm phong); nghi thức gần xong thì Tần Mặc chạm trước và hưởng phần đồng nhịp đã tích. Đổi CH-09:67 thành "ngục ở thành vực". Hoặc (b) thêm vào `divine-weapons §1.1` một ngoại lệ khóa riêng cho D12 + người mang vết khuyết, kèm dòng CHANGELOG. Không nên để "chạm là nhận" |
| **1.2** | **Kiếp Hoàn Nguyên 1003 trái luật "phá dễ hơn xây"** *(hồi quy v1.3)* | **Cao** | luật: `world-rules:40`, `divine-weapons:32`, `chapter-08:71`; trái: `WPN-D12:44`, `CHR-703:67`, `world-history:73` | world-rules:40: "Đảo chiều chỉ cần: người dẫn; Diệt Hồn Liêm (D11) được kích hoạt …; và **11 cốt còn lại hiện diện** trong vòng cộng minh." WPN-D12:44: "Mặc Vô Cực đảo chiều cộng minh **trước khi D12 được mang tới**." CHR-703:67: "giữa nghi thức, **trước khi Vô Danh Cốt được đưa tới**, ông đổi hướng cộng minh" | Luật mới viết ở v1.3 để giải thích CH-10 lại làm cho sự kiện nền móng năm 1003 thành bất khả: thiếu D12 thì không đủ "11 cốt còn lại" (với D11 là cốt kích hoạt) | Ghi rõ trong world-rules §1.4: đảo chiều 1003 là **đảo chiều không trọn** vì thiếu D12, nên chỉ gây Kiếp Hoàn Nguyên (xung kích, mất Thái Hằng) chứ không đưa ai lên Thần Cảnh. Điều này còn giải thích vì sao Mặc Vô Cực thất bại |
| **1.3** | **"Mất Phá Quân Kích = mất nguồn Phá Áp duy nhất" sai luật** | **Cao** | `chapter-10:35`; `story-overview:70`; `weapon-holders-canon:11`; `CHR-107:91`; luật: `cultivation-realms:115`, `soul-skills:43`, `CHR-107:114` | CH-10:35: *"Không có Phá Quân Kích, không ai trong chúng ta phá được Hồn Áp của Vô Tướng."* weapon-holders-canon:11: "Mạnh Hàn Sương mất nguồn Phá Áp duy nhất của liên quân". Luật: cultivation-realms:115 "Hiệu ứng mang nhãn **Phá Áp** (ví dụ đặc năng của Phá Quân Kích, **trận pháp quy mô lớn của Thiên Cơ Lâu**)"; soul-skills:43 "Tinh … Hiệu ứng mang nhãn **Phá Áp** nếu là Tuyệt kỹ"; CHR-107:114 dùng "Phá Áp từng phần ×0,3 của trận ≥ 5 người" | (1) Hồn Áp chỉ áp khi UL < 25% mục tiêu; Cơ Huyền R9 so với Vô Tướng R9-T6 không bị Hồn Áp. (2) Các tông chủ có hồn hoàn Tinh (CHR-302:110, CHR-306:104, CHR-301:112) đều có Tuyệt kỹ Phá Áp. Lý do chiến lược "cầm chân" ở CH-10 vì thế thiếu logic | Đổi động cơ: mất D03 làm mất **cách phá Cửu Trọng Cấm Trận / khiên tường** quanh Cộng Minh Đài tạm, hoặc trưởng bối buộc cầm chân vì không được để Vô Tướng chết trước khi D11 rời tay bà. Bỏ chữ "duy nhất" ở cả 4 nơi |
| **1.4** | **Còn sót "ghế người dẫn cho hậu duệ Thái Hằng"** *(bản cũ sau v1.4)* | **Cao** | `faction-relationships:64`; `SEC-08:128` | faction-relationships:64: "Tân Ước lập ghế "người dẫn" **cho hậu duệ Thái Hằng**". Luật: `divine-weapons:153` "Người dẫn do Thập Nhị Hội bầu cho mỗi kỳ Hồn Triều, **luân phiên** giữa các thế lực" | Mâu thuẫn trực tiếp với luật v1.4 và lại tạo độc quyền huyết thống (§9 cấm thế lực độc quyền sức mạnh/vai trò tối thượng) | Sửa thành "Tân Ước lập ghế người dẫn do Hội bầu luân phiên; danh dự Thái Hằng được phục hồi" |
| **1.5** | **Bạch Uyên "đại diện Thú Đình" là bản cũ** | **Cao** | `SEC-05:83`; `FAC-03:96`; `faction-relationships:65`; `factions/README:39`; đúng: `registry:22`, `chapter-10:36, 97`, `weapon-holders-canon` | SEC-05:83: "Bạch Uyên (2001.03 →, **đại diện Thú Đình**)". FAC-03:96: "Thú Đình là **người giữ đại diện**". faction-relationships:65: "Thú Đình **lần đầu nhận một Nguyên Cốt**". registry:22: "Bạch Uyên giữ D05 **với tư cách cá nhân**, quyền sở hữu vẫn thuộc SEC-05" | Hai cách hiểu về địa vị chính trị của Thú Đình sau Tân Ước, ảnh hưởng ma trận quan hệ và WE-12 | Thống nhất theo registry: "tư cách cá nhân"; sửa 4 dòng |
| 1.6 | Tuổi Thương Ngô và giới hạn tuổi trong world-rules lệch số học *(hồi quy v1.3)* | Trung bình | `world-rules:15`; `CHR-311:59` | world-rules:15: "ra đời **sau** sự tan rã (≈ -30 000). Không sinh linh nào có tuổi thật lớn hơn khoảng 30 000 năm." CHR-311:59: "Tuổi thật: khoảng 29 500 năm. Ông sinh khoảng HL −29 500" | Sinh −29 500 thì đến 2001 là ≈ 31 500 tuổi, vượt mức "khoảng 30 000" | Viết "khoảng 32 000 năm" ở world-rules và sửa tuổi CHR-311 thành ≈ 31 500 |
| 1.7 | Chưa định nghĩa hệ quả khi dòng truyền thừa Tân Ước đứt; Hội giữ hai cốt | Trung bình | `weapon-holders-canon:19–20`; `WE-05:29`; `divine-weapons §6` | weapon-holders-canon:20: "→ Thập Nhị Hội giữ hộ". WE-05:29: "cốt về Thập Nhị Hội giữ hộ … thuộc quyền Hội cho tới khi" Hội bỏ phiếu thế lực đứng tên mới | Sau 2001 D11 và D12 đều do Hội giữ, trái nguyên tắc mỗi thế lực tối đa một cốt; cơ chế bỏ phiếu cũng mở đường cho người chơi "lách" để có Nguyên Cốt | Khai báo Hội là ngoại lệ (người giữ hộ, không phải thế lực sở hữu) và nói rõ điều kiện, thời hạn trước kỳ Hồn Triều kế tiếp |
| 1.8 | Tiêu Liệt nhận chủ D10 năm 1003 không nêu con đường | Trung bình | `CHR-704`; `WPN-D10` §lịch sử | – | Mọi lần nhận chủ phải thuộc một trong bốn con đường | Ghi "nghi lễ của FAC-01 (đường 3)" |
| 1.9 | "Thuốc giải mọi loại Hồn Phệ" không có trong hệ thống | Trung bình | `SEC-07:120` | "Hồi Hồn Thảo, vị chính của thuốc giải **mọi loại Hồn Phệ**" | Hồn Phệ là cơ chế phạt cốt lõi; thuốc giải toàn năng phá giá trị của nó và chưa có ở `systems/` | Giới hạn: giảm một bậc Hồn Phệ, hoặc chỉ giải Hồn Phệ do trùng độc; thêm vào systems |
| 1.10 | CHANGELOG mô tả D03 là "nguồn phá khiên/trận duy nhất" | Trung bình | `CHANGELOG` 1.4; `divine-weapons:129`; `WPN-D08:57` | divine-weapons:129 D08 "Thiên Cơ Biến Trận … *Khốn Trận*…" (Sát Trận phá khiên) | Ghi chú thay đổi sai so với dữ liệu, dễ khiến người sửa sau "chữa" nhầm | Sửa câu trong CHANGELOG (bản ghi lịch sử, chỉ thêm dòng đính chính) |

### Tiêu chí 2 – Tính nhất quán của cảnh giới

| ID | Vấn đề | Mức | File (dòng) | Nội dung (trích) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **2.1** | **Ba tông chủ có hồn hoàn sau năm đột phá R9** (luật "vào R cần hồn hoàn thứ R−1") | **Cao** | `CHR-302:81, 109, 110`; `CHR-306:77, 102, 104`; `CHR-308:83, 107` | CHR-302:81 "1951 … Đột phá R9" nhưng :110 vòng 8 "Cổ Hoàn từ bí cảnh … **mở năm 1952**". CHR-306:77 "1858 … Đột phá R9" và :102 vòng 6 "(1858)", :104 vòng 8 "cuộc nổi loạn 1858". CHR-308:83 "1921 … Đột phá R9" nhưng :107 vòng 6 "Cổ Hoàn mua lại … **(1950)**" | Vào R9 cần đủ 8 vòng. CHR-302 có vòng 8 sau R9 một năm; CHR-308 có vòng 6 sau R9 29 năm; CHR-306 lấy vòng 6, 7, 8 cùng năm vào R9 (không thể với giới hạn hấp thụ) | Dời năm hồn hoàn về trước năm đột phá (vd. CHR-308 vòng 6 → 1890; CHR-302 bí cảnh mở 1950) hoặc dời năm Hồn Danh |
| **2.2** | **Lâm Tiểu Mãn tiến hóa võ hồn ở R2** | **Cao** | `chapter-06:52, 102`; luật `martial-souls:26`; `CHR-501:74, 90` | CH-06:52: "võ hồn **tiến hóa lên Trung phẩm** ngay tại chỗ". CH-06:102: "Lâm Tiểu Mãn **R2** cản một Hắc Y Vệ R3". martial-souls:26: "Hạ → Trung … có thể xảy ra sớm từ **R3**". CHR-501:74: "**1999.09:** được ban thưởng hồn hoàn thứ hai, lên R3; võ hồn tiến hóa". CHR-501:90: vòng 2 "Đây là kỹ năng dùng trong **EVT-118**" | EVT-118 (1999.07) trước khi có vòng 2 (1999.09); tiến hóa ở R2 phá luật khóa; chương và tiểu sử lệch nhau | Giữ cảnh nhưng đổi: ở CH-06 Thanh Trúc "nứt tiết thứ chín" (dấu hiệu), tiến hóa thật xảy ra 1999.09 khi lên R3; kỹ năng ở EVT-118 dùng vòng 1 |
| 2.3 | "Nhân vật chính R5 cuối CH-10" sai với dữ liệu | Trung bình | `sect-founding:128`; `world-time:95` | sect-founding:128: "Nhân vật chính (R5 cuối CH-10)" | Ba trong bốn nhân vật chính kết thúc ở R4 (realm_end) | Ghi "R4–R5 cuối CH-10" và tính lại thời gian lên R6 |
| 2.4 | WE-08 lấy sai cảnh giới Mạnh Kình và mốc thoái triều | Trung bình | `WE-08:55`; `CHR-107:14`; `world-rules:25` | WE-08:55: "Mạnh Kình (**R5-T9** cuối HL 2001) … HL 2004 … Hồn Triều thoái triều". CHR-107:14 `realm_end: R5-T3` | Sai 6 tầng; thoái triều kéo 1–2 năm sau chí cực 2001 nên 2004 là biên | Sửa R5-T3 và mốc 2002–2003 hoặc tăng thời gian chờ |
| 2.5 | Dưỡng Hoàn dùng sai đối tượng | Trung bình | `CHR-703:81`; `CHR-604:77`; luật `soul-rings:56` | soul-rings:56: Dưỡng Hoàn "Chỉ cho võ hồn **Thực vật** … hoặc **Mộc**; tối đa Kim Hoàn". CHR-703:81 "Vòng 1–5: săn và Dưỡng Hoàn (≤ 9 500 năm)"; CHR-604:77 "Dưỡng Hoàn (tằm nuôi)" | 9 500 năm vượt Kim Hoàn; tằm là hồn thú, không phải linh thực | Đổi CHR-703 thành "săn"; CHR-604 thành "hoàn thú nuôi" (nếu hệ thống có) hoặc võ hồn Mộc |
| 2.6 | CHR-106 ở CH-01 thấp hơn realm_start | Thấp | `chapter-01`; `CHR-106` frontmatter | "≈R7-T3" so với `realm_start: R7-T4` | Có thể do Hiến Hoàn nhưng không giải thích | Thêm chú thích hoặc chỉnh một tầng |

### Tiêu chí 3 – Tính cân bằng giữa các tông môn

| ID | Vấn đề | Mức | File (dòng) | Nội dung (trích) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 3.1 | Tông khí SEC-06..09 lệch thang chung, thiếu giá mượn | Trung bình | `SEC-06`…`SEC-09` §Tông khí; `sect-switching §3` | – | SEC-01..05 có giá mượn theo thang cống hiến chung, bốn tông sau thì không | Bổ sung theo cùng bảng |
| 3.2 | Hình phạt rời tông quá nặng ở hai tông | Trung bình | `SEC-03` (truy nã khi rời trước hạn quân tịch); `SEC-04` (Hỏa Cấm) | – | Lệch biên độ phạt chung của sect-switching (tối đa −8,9%) | Hạ về "nợ cống hiến" hoặc truy nã có thời hạn |
| 3.3 | Quan hệ `war` có ngay trong ma trận đầu game | Trung bình | `FAC-03`, `FAC-02` frontmatter; `faction-relationships` | – | Chiến tranh mở ra ở EVT-115 nhưng ma trận đầu game đã là `war` | Đặt `hostile` ở mốc 1998 và đổi sang `war` theo EVT |
| 3.4 | Ngưỡng danh vọng không thể đạt | Trung bình | `WE-07:42` | "cần danh vọng ≥ **1 500** với cả hai bên" | Thang danh vọng ±100 | Đổi thành ≥ 60 |

### Tiêu chí 4 – Tính cân bằng giữa các thần binh cùng cấp

| ID | Vấn đề | Mức | File (dòng) | Nội dung | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **4.1** | **Tiêu chí công cụ chỉ xếp hạng, che biên độ lệch theo tình huống** | **Cao** | `tools/balance-sim.mjs` (tiêu chí c); `power-balance §5` | Kết quả `--matrix --values` (100 = trung bình nhóm): Truy/thoát D01 **287**, D11 193 so với D04 **15**, D06 22; Công/thủ thành D06 157 so với D02 70. Trung bình nhân 7 tình huống: D01 **115**, D04 **81**, D06 83 | Tiêu chí (c) chỉ đòi "không cốt nào top 3 / bottom 3 ở mọi tình huống", không đặt trần biên độ. D01 có trung bình cộng 128, trung bình nhân 115 và không có tình huống nào dưới 79: thực chất là cốt mạnh nhất mọi mặt. Đấu đơn 46–53% che điều này | Thêm tiêu chí (e): trung bình nhân mỗi cốt trong 90–110 và mỗi tình huống trong 33–300. Giảm tầm Hư Bộ/Tốc Kích của D01 hoặc tăng cơ động của D04/D06 |
| **4.2** | **Ngụy Thần Binh của người chơi chỉ có điều kiện cần** | **Cao** | `power-balance §2`; `divine-weapons §2`; script `scratchpad/ngythan.mjs` | Profile ST196 / PT95 / SS196 với bộ kỹ năng D01 vẫn hợp lệ (ngân sách 560, trần trục 35%) nhưng thắng trung bình **83,8%** đấu đơn, tệ nhất 70,9% | Luật chặn ngân sách và trần trục, nhưng không chặn tổ hợp dồn công. Không có danh mục đặc năng Ngụy Thần, mô phỏng chỉ là công cụ cho người làm, nên trong game người chơi có thể tự tạo thần binh vượt 12 cốt | Thêm điều kiện đủ: Ngụy Thần phải qua mô phỏng (win% 40–60) trước khi rèn, hoặc dùng danh mục đặc năng cố định có giá đã kiểm |
| 4.3 | Mô phỏng có các tham số đặt tay và chỗ không có tác dụng | Trung bình | `balance-sim.mjs` | `p.contractF = ct ? 1 : 1` (D05 được hoàn trả 6 điểm nhược điểm giao ước nhưng nhược điểm không tác động gì); hệ số riêng: setup ct×1,05, boss×1,02, windup th/tk×0,85, loyalScale th×0,95; tiêu chí (d) suy chi phí từ chính bảng giá trị (vòng tròn) | Kết quả "đạt" phụ thuộc vào các hệ số này | Mô phỏng thật nhược điểm D05; ghi lý do từng hệ số trong power-balance; tách nguồn giá trị khỏi nguồn chi phí |
| 4.4 | Văn bản kỹ năng trong file WPN lệch bảng §4 | Trung bình | `WPN-D01, D05, D07, D09, D12` so với `divine-weapons §4` | – | Hai nguồn số liệu (file WPN và §4, cộng thêm KITS trong mã) | Coi §4 là nguồn duy nhất, file WPN chỉ dẫn link hoặc sinh tự động |
| 4.5 | Thánh khí: chi phí đặc năng cố định 10% bất kể tác dụng; cấp dưới Thần không được mô phỏng | Trung bình | `power-balance`; `weapons.md` | – | Thánh khí là thứ người chơi dùng nhiều nhất trước R8 | Áp quy tắc 7 cho Thánh khí và chạy mô phỏng cấp thấp |

### Tiêu chí 5 – Tính hợp lý của cơ chế chuyển tông môn

| ID | Vấn đề | Mức | File (dòng) | Nội dung (trích) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 5.1 | Tông quy SEC-02 "phế tu vi" trái luật chuyển tông | Trung bình | `SEC-02:99`; `sect-switching:41` | SEC-02:99: "Người bỏ đồng đội trong trận bị **phế tu vi**." sect-switching:41: "Phản Tông **không làm mất Lớp 1**" | Phạt tu vi không có trong hệ thống | Đổi thành "phế bí truyền Đao Môn" (Lớp 2) |
| 5.2 | Linh thú khi Xuất Sư khỏi SEC-05 | Trung bình | `SEC-05:173`; `sect-switching:174` | SEC-05:173 "Xuất Sư: … **Giữ linh thú đồng hành**". sect-switching:174: "Linh thú tự quyết định theo độ gắn bó (≥ 70 đi theo) \| Linh thú ở lại \| Linh thú ở lại" | Hai luật khác nhau cho cùng tình huống | Lấy luật độ gắn bó làm chung; Lời Hứa Cuối cộng thêm độ gắn bó |
| 5.3 | Đếm sai người giữ cốt trong nhóm nhân vật chính | Thấp | `character-switching:85` | "**Bốn** nhân vật là người giữ cốt" | Chỉ ba người (Thanh Y D01, Liệt D02, Chiêu Nguyệt D10); Tần Mặc mất liên kết D12 | Sửa "ba" |

### Tiêu chí 6 – Tính khả thi của việc thành lập tông môn

| ID | Vấn đề | Mức | File (dòng) | Nội dung | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 6.1 | Máy chủ chung: nhịp thế giới quá nhanh so với lập tông | Trung bình | `world-time` §máy chủ chung | 1 tick = 4 giờ thực; thoái triều chỉ khoảng 5 ngày thực; file tự nêu NPC có tên chết sau vài tháng | Lập tông cần R6 và nhiều năm thế giới; trên máy chủ chung tông NPC và nhân vật có tên tiêu hao quá nhanh | Tách lịch "sự kiện lớn" khỏi tick, hoặc làm chậm tuổi thọ NPC có tên |

### Tiêu chí 7 – Chất lượng cốt truyện từng nhân vật

| ID | Vấn đề | Mức | File (dòng) | Nội dung (trích) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **7.1** | **Mẹ Chiêu Nguyệt có hai tên và hai năm mất** | **Cao** | `SEC-05:66` so với `SEC-05:121`, `FAC-01`, `CHR-004` | SEC-05:66: "Mẹ nàng, **Diệp Lan Nhân** … mất năm HL **1996**". SEC-05:121: "cái chết của Thục phi **Mộc Thanh Dao (1995)**" | Cái chết này là động cơ của tuyến tể tướng; mâu thuẫn ngay trong một file | Giữ Mộc Thanh Dao (1995) như đa số file |
| **7.2** | **Hạ Hầu Tranh có giết thủ vệ khi phản môn không** | **Cao** | `CHR-204:87` so với `chapter-01:58`, `CHR-003:86`, `SEC-02:50` | CHR-204:87: "đánh trọng thương hai thủ vệ (**không giết**)". CH-01:58: "Hạ Hầu Tranh **giết hai đệ tử canh kho** rồi bỏ trốn" | EVT-028 là sự kiện khởi đầu tuyến Liệt; ảnh hưởng độ bi kịch của Tranh và lý do Liệt bị nghi | Chọn một phiên bản; nếu giữ "không giết" thì đổi CH-01 thành tin đồn sai và để Liệt phát hiện |
| **7.3** | **Trình Dĩ bị lộ lúc nào** | **Cao** | `FAC-02:69`; `SEC-07:71` so với `CHR-504:88`, `SEC-07:118` | FAC-02:69: "Ám Tử từ trước 1998, **công khai theo Giáo sau CH-04**". CHR-504:88: "**chưa bị Cốc phát hiện cho tới 2000**" | Thời điểm lộ nội gián quyết định tuyến Thanh Hà Dược Cốc ở CH-05–07 | Thống nhất "lộ năm 2000" và sửa FAC-02, SEC-07:71 |
| 7.4 | Số Tế Tự của Giáo | Trung bình | `CHR-406:63` so với `FAC-02:62` | CHR-406: "một trong **ba** Tế Tự". FAC-02: "**5** (trước 1983 là 6)" | Chi tiết tổ chức | Sửa CHR-406 thành "năm" |
| 7.5 | Năm Nhạc Linh bái sư | Trung bình | `CHR-505:68` so với `CHR-104:76` | "**1995:** Cầm Vân Khanh nhận làm đệ tử" / "**1998:** chân truyền; bắt đầu dạy Nhạc Linh" | Lệch 3 năm | Chọn một mốc |
| 7.6 | Năm Âu Dã Bình nhận Phó Viêm | Trung bình | `CHR-403:71` so với `CHR-105:68` | "**1991:** … chọn Phó Viêm" / "Năm **1993**, lúc 12 tuổi, Khai Hồn … nhận làm học việc" | Phó Viêm chưa Khai Hồn năm 1991 | Sửa CHR-403 thành 1993 |
| 7.7 | Khâu Bá kể hay Hà Bà tự đoán | Thấp | `CHR-108:102` so với `CHR-603:98` | "người duy nhất ông **kể** quá khứ" / "bà nhận ra hình xăm … và **đoán được**" | Sắc thái quan hệ | Đổi CHR-108 thành "người duy nhất biết" |

### Tiêu chí 8 – Liên kết giữa các tuyến truyện

| ID | Vấn đề | Mức | File (dòng) | Nội dung (trích) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **8.1** | **Biến thể "Hạ Hầu Trấn tự cầm D02" phạm luật Tân Ước** *(bản cũ sau v1.4)* | **Cao** | `CHR-302:143`; `SEC-02:142` so với `story-overview:115`, `chapter-10:120` | CHR-302:143: "**Biến thể:** không đình chiến ở CH-06 thì ông **tự cầm D02** trong nghi thức". story-overview:115: "Hạ Hầu Trấn không trao D02 cho đứa con … mà **trao cho Sa Lâm (R4)**" | Hạ Hầu Trấn đã mở chế độ Chiến Đấu; đứng vào vị trí là chết, nhánh biến thể vì thế mâu thuẫn với nhánh trong overview | Sửa hai file theo overview (trao Sa Lâm) |
| 8.2 | Chiều `kind` của quan hệ bị đảo nghĩa | Trung bình | các cặp 402↔502, 303↔503, 406↔504, 702↔403, 204↔402; `CHR-301→102 betrothed` | – | build-map chỉ kiểm cặp đảo có tồn tại, không kiểm teacher/student đúng chiều | Rà lại 6 cặp; thêm luật chiều vào build-map |
| 8.3 | Thiếu người tham gia sự kiện | Trung bình | `timeline` EVT-128 thiếu CHR-304/307/309; EVT-123 thiếu CHR-001 | – | Theo CH-08, CH-10 các nhân vật này có mặt | Bổ sung vào `participants` |
| 8.4 | Cách Kinh Hồng đánh trọng thương Thiên Hành và năm bắt đầu cộng tác | Thấp | `chapter-06:49–50` so với `CHR-203:116`; `SEC-01:121` so với `CHR-203:89` | CH-06: "Kinh Hồng Nhất Kiếm … kinh mạch bị trùng phá hủy"; CHR-203:116: "Phệ Hồn Trùng của Ách phong một vòng hồn hoàn … rồi **Đoạn Thiên** đánh trúng". SEC-01:121 "từ khoảng HL **1990**"; CHR-203 "1985 – Chiêu mộ" | Tên chiêu khác nhau; "khoảng 1990" ứng với món quà đầu tiên chứ không phải năm chiêu mộ | Thống nhất tên chiêu; SEC-01 ghi 1985 |

### Tiêu chí 9 – Tính logic của các sự kiện

| ID | Vấn đề | Mức | File (dòng) | Nội dung (trích) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **9.1** | **Cửu Trọng Cấm Trận ở Chiêu Kinh (EVT-123) bị phá theo hai cách** | **Cao** | `WPN-D03:47`; `CHR-303:113`; `CHR-202:116` so với `chapter-08:60–61` | WPN-D03:47: "với **Phá Trận** phá vỡ trận phòng thủ hoàng thành". CH-08:60: "Huyền Âm Các … dùng **âm công vô hiệu Cửu Trọng Cấm Trận**"; :61: "Tần Mặc và Mạnh Kình **theo đường hầm phá trận nhãn**" | Cùng một sự kiện, ba nguồn khác nhau về ai phá trận | Ghép thành ba lớp: âm công làm nhiễu, đội hầm phá trận nhãn, Phá Trận đánh vỡ lớp cuối; sửa câu ở cả hai phía |
| **9.2** | **Tháng trao Chiêu Thiên Ấn lệch 2001.02 / 2001.03, đe dọa điều kiện 30 ngày** | **Cao** | `CHR-404:100` so với `WPN-D10:19`, `CHR-004:129`; ký hiệu "→ 2001.03" ở `SEC-02:84`, `SEC-03:89`, `SEC-04:86`, `SEC-05:83`, `SEC-06:87`, `FAC-02:94`, §13 của CHR-302…309 | CHR-404:100: "Năm **2001.03**, ông trao nhận chủ cho Chiêu Nguyệt". WPN-D10:19: "nhận chủ từ Vân Hạc bằng ấn ký (**2001.02**)". CHR-004:129: "HL **2001.02**, ở tổng động viên, Vân Hạc đồng ý trao" | Nghi thức diễn ra ngày chí cực 2001.03; nếu trao tháng 3 thì không đủ 30 ngày, Tân Ước thất bại. Các dòng "Linh Hựu (1890 → 2001.03)" cũng đọc như tháng trao, trái CH-10 (trao ở tổng động viên 2001.02) | Sửa CHR-404 thành 2001.02; quy ước "→ 2001.03" là "liên kết kết thúc khi nghi thức xong" hoặc đổi thành "→ 2001.02 (trao)" |
| **9.3** | **Thời điểm Lạc Thiên Hành trao D01** | **Cao** | `CHR-203:119` so với `chapter-06:57+`, `CHR-002:23, 146` | CHR-203:119: "Thiên Hành kịp truyền nhận chủ cho Thanh Y **trước khi ngất đi**" (EVT-118). CHR-002:146: "**EVT-119:** tại lễ đình chiến … Cha trao nhận chủ Thiên Phong Kiếm cho cô" | Trao ở EVT-118 hay EVT-119 đổi nghĩa cảnh đình chiến (trao như lời xin lỗi tổ tiên) | Giữ EVT-119; sửa CHR-203 |
| **9.4** | **Lý do Huyền Thuẫn mất D12 năm 1003 có hai phiên bản** | **Cao** | `chapter-07:41` so với `SEC-06:46`, `WPN-D06:46`, `CHR-306:126` | CH-07:41: "cốt bị hút xuống Vực Khởi Nguyên khi các tổ tiên Huyền Thuẫn **bỏ vị trí để tấn công Mặc Vô Cực**". WPN-D06:46: "Bàn Vân lúc ấy đang dùng Huyền Quy Thuẫn **chắn xung kích cho liên quân** … nên không về kịp" | Đây chính là bí mật được tiết lộ ở CH-07, nên lời tiết lộ phải khớp canon | Sửa CH-07 theo ba file còn lại ("rời điện để chắn xung kích cho liên quân") |
| 9.5 | Số đệ tử Kiếm Các chết ở Lạc Nhật | Trung bình | `CHR-203:140, 162` so với `chapter-03:38`, `CHR-002:143`, `story-timeline:40` | "khiến **4** đệ tử chết" / "**Hai** đệ tử Kiếm Các chết" | Chi tiết phụ | Sửa CHR-203 thành 2 |
| 9.6 | Thanh Thánh khí "ba mươi năm không rời vỏ" | Trung bình | `chapter-10:52` so với `CHR-302:22` | CH-10:52: "thanh Thánh khí đã ba mươi năm không rời vỏ"; CHR-302:22: "Xích Nham Ma Đao – thanh Liệt mang về sau khi Tranh chết" | Đao bị Tranh trộm năm 1997, mới về tay Đao Môn năm 2001 | Đổi thành "thanh đao vừa trở về" hoặc chỉ rõ một thanh khác |

### Tiêu chí 10 – Tính chính xác của sơ đồ HTML

| ID | Vấn đề | Mức | File (dòng) | Nội dung | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 10.1 | build-map "0 lỗi" nhưng không kiểm các loại lỗi chiếm phần lớn review này | Trung bình | `tools/build-map.mjs` | Không kiểm: năm hồn hoàn ≤ năm đột phá; chiều teacher/student; tuổi thọ, cảnh giới theo năm (chỉ so realm_end với MIN_AGE); điều kiện Tân Ước và tháng trao | Các lỗi 2.1, 8.2, 9.2 lọt qua | Thêm ba kiểm tra: hồn hoàn theo năm, chiều quan hệ, trao cốt ≥ 30 ngày trước EVT-129 |
| 10.2 | File quan hệ sinh tự động làm rơi cờ custody/anomaly | Thấp | `relationships/weapon-ownership.md` (sinh) | Cờ ở frontmatter WPN-D11/D12/SEC-06 không hiện trong bảng | Người đọc bảng không thấy "giữ hộ / niêm phong" | Xuất thêm cột ghi chú |

### Tiêu chí 11 – Khả năng mở rộng nội dung trong tương lai

| ID | Vấn đề | Mức | File (dòng) | Nội dung | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 11.1 | Sáu WE thiếu mục "Chống khai thác" | Trung bình | `WE-01, 02, 03, 05, 08, 09` | `grep -c "Chống khai thác"` = 0 ở 6 file; WE-02 có thu hoạch 1%/tick ở mỏ | Sự kiện thế giới lặp lại là chỗ người chơi farm nhiều nhất | Thêm mục theo mẫu WE-04/06/07 |
| 11.2 | Ba nguồn số liệu thần binh song song | Trung bình | `divine-weapons §4`, file WPN-D…, khối KITS trong `balance-sim.mjs` | – | Mỗi lần thêm hay đổi cốt phải sửa ba nơi; 4.4 cho thấy đã lệch | Sinh KITS và bảng trong file WPN từ một nguồn |

---

## 3. Đánh giá theo từng tiêu chí

| # | Tiêu chí | Điểm /10 | Nhận xét |
|---|---|---|---|
| 1 | Logic thế giới | 6 | Luật lõi chặt, nhưng các bản vá v1.3 tạo hai hồi quy (1.1, 1.2) và còn sót bản cũ (1.4, 1.5) |
| 2 | Nhất quán cảnh giới | 6,5 | Bảng chương ↔ cảnh giới sạch; lỗi nằm ở năm hồn hoàn trong tiểu sử (2.1) và một cảnh tiến hóa trái luật (2.2) |
| 3 | Cân bằng tông môn | 7,5 | Mỗi tông có bản sắc và điểm yếu; không ai độc quyền sức mạnh. Còn lệch phạt và tông khí |
| 4 | Cân bằng thần binh | 6,5 | Ngân sách và đấu đơn khớp; biên độ tình huống bị che và Ngụy Thần người chơi chưa bị chặn |
| 5 | Chuyển tông | 8 | Hệ thống ba lớp rõ, có ví dụ số; chỉ lệch tông quy riêng |
| 6 | Lập tông | 7,5 | Mốc rõ ràng, khả thi sau CH-10; máy chủ chung còn nhịp quá nhanh |
| 7 | Chất lượng nhân vật | 7 | Đủ 20 mục, có động cơ riêng; nhiều chi tiết tiểu sử lệch nhau |
| 8 | Liên kết tuyến truyện | 7 | Ma trận quan hệ đối xứng; biến thể và chiều quan hệ còn sai |
| 9 | Logic sự kiện | 6 | Bốn sự kiện có hai phiên bản (9.1–9.4) |
| 10 | Sơ đồ HTML | 8,5 | Khớp nguồn, đủ chức năng; công cụ kiểm còn hẹp |
| 11 | Khả năng mở rộng | 7,5 | 12 WE phủ đủ 10 loại; thiếu chống khai thác và một nguồn số liệu |

---

## 4. Điểm mạnh

- **Dữ liệu có cấu trúc sạch:** build-map 0 lỗi / 0 cảnh báo trên 190 node và 1 875 cạnh; quan hệ hai chiều đầy đủ; ma trận thế lực đối xứng 100%.
- **Số liệu thần binh khớp nhau:** frontmatter, `divine-weapons §2`, §4 và mô phỏng thống nhất; giá trị ròng khớp khai báo trong ±1; đấu đơn 46–53%, cặp tệ nhất 35,6%.
- **Điều kiện Tân Ước được tính kỹ cho thế hệ trẻ:** cả mười người giữ cốt trẻ chưa mở chế độ Chiến Đấu; ngày trao 10/2 cách chí cực 33 ngày (trừ lệch tháng ở 9.2).
- **Bảng chương ↔ cảnh giới ↔ overview §9 sạch;** người tham gia mỗi EVT đều có trong danh sách chương.
- **Hồn hoàn của Tần Mặc** nằm trong giới hạn hấp thụ (1 080 năm).
- **Bản đồ HTML** sinh lại cho kết quả giống hệt repo; có zoom, kéo, lọc loại / chương / thời kỳ, tìm kiếm, theo dõi, tab Kiểm tra.
- **Chuyển tông** có ví dụ số (tổn thất tối đa −8,9%), không làm người chơi mất nền tảng.
- **Nhân vật:** mọi file đủ 20 mục và có tuyến truyện riêng; nhóm phản diện có động cơ đáng tin.
- **Sự kiện thế giới:** 12 WE phủ đủ 10 loại ở §11.
- **Hướng sửa v1.4 đúng:** bầu người dẫn luân phiên, trưởng bối trao cốt vì luật chứ không vì cốt truyện cần.

---

## 5. Đối chiếu với review v1

*(Viết sau khi đã hoàn tất mục 2–4; xem ghi chú ở mục 6.)*

Đọc `story-review-v1.md` sau khi đã viết xong mục 2–4. v1 có **72 vấn đề**. Trạng thái được kiểm lại trên file hiện tại (grep hoặc `sed -n`), không dựa vào CHANGELOG.

**Thống kê:** Đã giải quyết **36** · Giải quyết một phần **20** · Còn tồn tại **16**. Vấn đề mới do chính các lần sửa gây ra (**hồi quy**): **9** (xem bảng 5.2).

### 5.1. Trạng thái từng vấn đề của v1

| ID v1 | Vấn đề (v1) | Trạng thái | Bằng chứng ngắn |
|---|---|---|---|
| 0.1 | Phạm vi chuyển thể tự quyết | Đã giải quyết | README:278 A1 "**Người dùng đã xác nhận ngày 2026-12-23**" |
| 0.2 | Quy trình sửa luật khóa chưa chặt | Giải quyết một phần | CHANGELOG ghi đủ các lần sửa, nhưng luật mới v1.3 chưa lan hết (1.1, 1.2, 1.4, 8.1 của bản này) |
| 1.1 | Hồn thú sinh trước khi có hồn | Giải quyết một phần | Năm sinh đã sửa (CHANGELOG 1.3.2); còn lệch số học tuổi CHR-311:59 và world-rules:15 → 1.6 (**hồi quy**) |
| 1.2 | Chu kỳ Hồn Triều vượt ±5 năm | Đã giải quyết | Tính giữa hai chí cực; timeline EVT-032 `year: -1` |
| 1.3 | Vô Danh Cốt nứt năm 1983 | Đã giải quyết | world-rules 1.3: vết nứt do phong ấn rò rỉ; CHR-201:100 |
| 1.4 | Mảnh Nguyên Tâm hay mảnh D12 | Giải quyết một phần | Luật đổi thành "tia Nguyên Tâm"; thuật ngữ "mảnh" còn ở CHR-105, CHR-801, CHR-311, CHR-201 → 0.1 |
| 1.5 | Khâu Bá năm 1983 mâu thuẫn | Đã giải quyết | CHR-201:34 "giả chết cùng 'vật chứa' năm 1983" khớp CHR-406:84, CHR-108 |
| 1.6 | Bản đồ chưa đạt §2.1, thiếu khoảng cách | Giải quyết một phần | Có 32 mục LOC, LOC-01 đủ năm mục; chỉ 2 chỗ nói khoảng cách. Chưa đọc kỹ (mục 6) |
| 1.7 | WE-11 gọi biến cố 1720 là Đại triều | Còn tồn tại | WE-11:24 "chỉ ở pha chí cực" và WE-11:64 "Đại triều HL 1720" |
| 1.8 | Diêu Quang R10 tới 2001 | Đã giải quyết | world-rules:83 "Ngoại lệ duy nhất: **tàn niệm** của Diêu Quang" |
| 1.9 | Lỗi "2 400 năm" | Đã giải quyết | grep "2 400 năm / tám nghìn năm" không còn kết quả |
| 2.1 | Vòng 2 Cổ Hoàn của Tần Mặc | Đã giải quyết | MS-01 sửa có ghi CHANGELOG 1.3 (Cổ Hoàn do tàn niệm chủ động trao) |
| 2.2 | Vòng 7 của Ách | Đã giải quyết | CHR-406:111 đoạt năm 1962 từ Cừu Thiên Lý R8-T1 |
| 2.3 | Dàn phụ lên cấp quá nhanh | Giải quyết một phần | CHR-002:103, CHR-004:114 thêm lý do (điểm triều, tài nguyên); chưa tính lại theo disciple-management |
| 2.4 | Vòng 4 Chiêu Nguyệt ba phiên bản | Đã giải quyết | CHR-004:124, CH-09:74 cùng Ngân Nguyệt Hồ 3 000 năm; Cổ Mộc Linh Viên là của Ôn Dư (CHR-103:93) |
| 2.5 | Thanh Y cầm Bảo khí ở R3 | Đã giải quyết | CH-01:52–53 kiếm đấu cấp Linh / Thanh Phong Kiếm cấp Linh |
| 2.6 | Âu Dã Bình không hấp thụ được vòng 3 | Còn tồn tại | CHR-403:86 vòng 3 "Hỏa Tích Dịch" với võ hồn hệ Băng (CHR-403:64) |
| 2.7 | Cổ Mộc Linh Viên Vương hai tuổi | Đã giải quyết | CHR-405:70 con bị giết là "Cổ Mộc Linh Viên 12 000 năm", khác con Vương |
| 2.8 | Thọ Mặc Thanh Hằng | Đã giải quyết | CHR-201:72–75 cộng lại khoảng 168 năm, thọ tới ≈ 2016 |
| 2.9 | Năm Tranh lên R7 | Đã giải quyết | CHR-204:95 R7-T1 1999.06; CH-09:51 Tranh R7-T1 |
| 2.10 | Vòng 8 Mặc Vô Cực hai niên hạn | Còn tồn tại | CHR-703:83 "125 000 năm" và CHR-201:129 "140 000" |
| 2.11 | Trận sát ngưỡng Hồn Áp | Giải quyết một phần | CH-10:152 nêu đội hình ≥ 5; CHR-108 §18 chưa kiểm lại |
| 2.12 | Lệnh không khả thi cho Sa Lâm | Còn tồn tại | CHR-502:72 "nếu nó gặp Tranh mà không ra tay, giết cả hai" |
| 2.13 | Lệch nhỏ nhãn cảnh giới | Giải quyết một phần | CHR-106:15 `realm_drop_reason` ghi EVT-126, :29 ghi EVT-127 |
| 3.1 | Đường Ngụy Thần tự mâu thuẫn | Đã giải quyết | divine-weapons:162 và sect-development:32 cùng "Đại Tông + Luyện Khí Phường 5". (Lỗ hổng mới về điều kiện đủ → 4.2) |
| 3.2 | Tẩy Hoàn Đan độc quyền SEC-07 | Đã giải quyết | SEC-07:91 "Sau Tân Ước … mọi tông cấp Đại Tông luyện được (60%)" |
| 3.3 | Dòng Mặc kiểm soát ba cốt | Giải quyết một phần | divine-weapons:153 bầu luân phiên; còn faction-relationships:64 "cho hậu duệ Thái Hằng" → 1.4 |
| 3.4 | Nguyên Cốt lọt ra sự kiện động sau 2001 | Giải quyết một phần | divine-weapons §5.1 khóa, WE-05:29 đưa cốt về Hội; còn cơ chế bỏ phiếu thế lực đứng tên mới → 1.7 |
| 3.5 | SEC-04 dồn quá nhiều lợi thế | Còn tồn tại | SEC-04:31, :49 vẫn là "nơi duy nhất" giữ thiết kế cộng minh và rèn Thánh khí ổn định |
| 3.6 | Bí truyền làm nhẹ nhược điểm cốt của chính tông | Còn tồn tại | SEC-02:162 "bậc 3 kháng cuồng hóa"; SEC-06:173 "giảm 50% thì thầm Hồi Quy" |
| 3.7 | FAC-01 quyền lực kép | Còn tồn tại | FAC-01:31 vẫn "kiểm soát tông môn bằng Sắc Phong" cùng D10 (bị xóa chỉ sau 2001) |
| 3.8 | Bản sắc tông theo công thức | Còn tồn tại | Không có thay đổi được ghi; cấu trúc SEC-01/SEC-06 giữ nguyên |
| 3.9 | Lệch chủ quản, Sắc Phong | Giải quyết một phần | SEC-05:25 đã giải thích "Được Sắc Phong nhưng giữ quyền tự trị"; world-map:13 LOC-09 vẫn `controller: SEC-08` |
| 4.1 | Kiểm tra cân bằng không phát hiện được lệch | Giải quyết một phần | Có balance-sim 12/12; nhưng tiêu chí chỉ xếp hạng, che biên độ → 4.1 |
| 4.2 | 36 kỹ năng chủ động ngoài ngân sách | Đã giải quyết | power-balance quy tắc 7 (CHANGELOG 1.4); số liệu mô phỏng khớp ±1 |
| 4.3 | Nhược điểm D11 vô hại | Đã giải quyết | Đoạn Hoàn khóa hồn kỹ 15 s, Hồn Phệ −6% UL được mô phỏng |
| 4.4 | Chi phí đặc năng lệch hiệu ứng | Đã giải quyết | Chi phí = đặc năng + 3 kỹ năng, sai số ±10%. (CHANGELOG mô tả sai "D03 duy nhất" → 1.10) |
| 4.5 | 6/12 cốt trượt tiêu chí | Đã giải quyết | balance-sim: 12/12 đạt |
| 4.6 | Ngang sức chỉ trên lý thuyết (D05, D10, D12) | Giải quyết một phần | Không còn yêu cầu "≥ 20 người" ở WPN-D10; WPN-D05:69 vẫn cần thú ≥ 50 000 năm cho Chiến Đấu |
| 4.7 | D04 chế độ rèn chưa định nghĩa | Đã giải quyết | divine-weapons §1 (CHANGELOG 1.3) |
| 4.8 | Pháp bảo gần nhân đôi trang bị | Còn tồn tại | artifacts:3, :19 vẫn 40% ngân sách, trần trục 50%, trần cộng dồn 40% |
| 5.1 | Ví dụ số liệu sai thời gian ~5 lần | Đã giải quyết | sect-switching:138 ví dụ tính lại theo tháng (~2,7 tháng tới bậc 2) |
| 5.2 | Ngưỡng cống hiến lệch | Giải quyết một phần | Có thang chung (§3); SEC-06..09 vẫn thiếu giá mượn → 3.1 |
| 5.3 | Chưa định nghĩa hiệu ứng từng bậc bí truyền | Còn tồn tại | cultivation-techniques:22 vẫn chỉ "+25% … R4 (bậc 1) → R6 (bậc 2) → R8 (bậc 3)" |
| 6.1 | Không có tỉ lệ thời gian thực ↔ tick | Đã giải quyết | world-time.md (README A2). Nhịp máy chủ chung còn vấn đề → 6.1 |
| 7.1 | Tuyến Mạnh Kình bỏ dở | Đã giải quyết | CHR-107:113–114 thú nhận ở CH-08, ghim Ách ở EVT-128 |
| 7.2 | Phản diện chần chừ không lý do | Đã giải quyết | CHR-201:105 "Vì sao bà chờ tới 2000.11"; CHR-202:116 |
| 7.3 | Tranh: năm mẹ mất | Đã giải quyết | CHR-302:83 "1970 … khi Tranh mới 7 tuổi" khớp CHR-204:78 |
| 7.4 | Hồ sơ lệch cảnh CH-06 | Giải quyết một phần | Hộp thư đã thống nhất; còn tiến hóa Tiểu Mãn (2.2) và thời điểm trao D01 (9.3) |
| 7.5 | Tên hồn kỹ Tần Mặc lệch | Đã giải quyết | grep "Băng Ảnh Kính / Vô Ảnh Hồi Âm / Thanh Quang Đồng Mạch" ở CH-01/03/05 không còn |
| 7.6 | Lỗ hổng nhỏ tuyến cá nhân | Giải quyết một phần | CH-07:41 Tô Vấn kéo Thạch Kiên tới nghe trăng trối (đã sửa); CHR-104:109 vẫn "không biết bạn ở đâu" mà thư dẫn tới Vạn Linh Cốc |
| 7.7 | Hồ sơ đệ tử chưa đều | Còn tồn tại | CHR-503, CHR-505 không có nhánh phản bội (grep = 0) |
| 8.1 | Lời nói dối của Huyền Thuẫn hai phiên bản | Đã giải quyết | SEC-06 và WPN-D06:46 cùng "bị nghịch tông Thái Hằng cướp mất". (Lý do mất cốt ở CH-07 vẫn lệch → 9.4) |
| 8.2 | Mẹ Chiêu Nguyệt hai tên | Còn tồn tại | SEC-05:66 "Diệp Lan Nhân … 1996" và SEC-05:121 "Mộc Thanh Dao (1995)". Bản này nâng lên Cao (7.1) vì vẫn chưa sửa và gắn với động cơ tuyến tể tướng |
| 8.3 | Hai nhân vật tên "Thạch Bàn" | Đã giải quyết | CHR-102:122 và SEC-06:58 chỉ còn Đại trưởng lão Thạch Bàn |
| 8.4 | Bức thư Hạ Hầu Viêm | Đã giải quyết | CHR-203:137 "chưa từng mở hộp; niêm phong vẫn nguyên"; khớp CH-06:35 |
| 8.5 | Người lập Huyền Âm Các | Đã giải quyết | SEC-09:7, :46, :52 thống nhất Tịch Lan Âm (478–560) |
| 8.6 | Trùng lặp sinh mâu thuẫn | Giải quyết một phần | Còn "Thú Đình lần đầu nhận một Nguyên Cốt" ở faction-relationships:65 → 1.5 |
| 8.7 | Vị trí Thanh Y ở CH-09 | Đã giải quyết | CHR-002:114, :180 phòng thủ Thiên Phong Sơn, khớp CH-09 |
| 8.8 | Kiếm–Đao tự trôi về thù | Còn tồn tại | faction-relationships:16 vẫn "trôi về gốc 1 điểm/tháng" |
| 8.9 | Lệch ngày đăng cơ | Đã giải quyết | CHR-404:126 và story-timeline:100 cùng 2001.05 |
| 8.10 | Bảng tuyến viết tay lệch | Đã giải quyết | side-stories/README:17 bỏ bảng chép tay, dẫn về frontmatter và sơ đồ |
| 9.1 | Luật nhận chủ và đảo chiều tự mâu thuẫn | Giải quyết một phần | Bốn con đường và "đồng nhịp từ xa" giải quyết D06/D10; nhưng D12 ở CH-10 lại nằm ngoài bốn con đường → 1.1 (**hồi quy**) |
| 9.2 | Trưởng bối trao cốt trước trận | Đã giải quyết | Điều kiện Tân Ước (world-rules §1.4) cho lý do trong thế giới. Động cơ phụ "mất Phá Áp" lại sai → 1.3 (**hồi quy**) |
| 9.3 | Nghi thức dựa vào phản diện tự đổi ý | Đã giải quyết | CH-10:42 "Phương án B: nếu thiếu D11, người dẫn … tự lấp vị trí" |
| 9.4 | Trigger sự kiện động bị khai thác | Đã giải quyết | WE-12:59, WE-11:72 có mục "Chống khai thác". (Sáu WE khác còn thiếu → 11.1) |
| 9.5 | AI thế lực thiếu trọng số | Còn tồn tại | grep "trọng số" trong `factions/*.md`: không có |
| 9.6 | Lệch nhỏ dữ liệu sự kiện | Còn tồn tại | timeline:59 EVT-123 vẫn có `WPN-D10`; timeline:19 EVT-013 vẫn thiếu SEC-03, SEC-08 |
| 10.1 | build-map kiểm ít hơn tuyên bố | Giải quyết một phần | Đã đọc `events/chapters` của tông; vẫn không kiểm năm hồn hoàn, chiều quan hệ, Tân Ước → 10.1 |
| 10.2 | ~19 cạnh quan hệ sai chiều | Giải quyết một phần | 501→401, 505→104 đã đúng; còn 402→502 `teacher`, 204→402 `student`, 303→503 và 406→504 `superior`; cặp mới 702↔403 sai chiều (**hồi quy** từ 1.4.1) → 8.2 |
| 10.3 | HTML không hỗ trợ cảm ứng | Còn tồn tại | grep "touch" trong story-map.html = 0 |
| 11.1 | Mở rộng gắn với Hồn Triều HL 3000 | Giải quyết một phần | WE-11:65 sửa thành chí cực ≈ 2999; trục thời gian vẫn bị khóa bởi chu kỳ 1 000 năm |

### 5.2. Hồi quy (vấn đề mới do chính các lần sửa v1.3–v1.4.1 gây ra)

| ID bản này | Mô tả | Lần sửa gây ra |
|---|---|---|
| 1.1 | Tần Mặc nhận chủ D12 ngoài bốn con đường | v1.3 (khóa "đúng bốn con đường") + v1.4 (CH-10 viết "nam châm" đủ 30 ngày) |
| 1.2 | Đảo chiều 1003 thiếu D12, trái "phá dễ hơn xây" | v1.3 |
| 1.3 | "Nguồn Phá Áp duy nhất" làm động cơ cầm chân | v1.3–v1.4 (sửa v1 9.2) |
| 1.6 | Tuổi Thương Ngô vượt giới hạn world-rules:15 | v1.3 / v1.3.2 |
| 1.10 | CHANGELOG ghi D03 là nguồn phá khiên/trận duy nhất | v1.4 |
| 4.3 | `contractF = ct ? 1 : 1`: nhược điểm D05 được hoàn trả nhưng không có tác dụng | v1.4 (balance-sim) |
| 8.1 | Biến thể Hạ Hầu Trấn tự cầm D02 thành phạm luật | v1.3 (điều kiện Tân Ước) chưa lan sang CHR-302, SEC-02 |
| 8.2 (một phần) | Cặp quan hệ mới 702↔403 sai chiều; 1.4.1 báo REL_KIND = 0 nhưng vẫn còn cặp đảo nghĩa | v1.4.1 |
| 9.2 | Tháng trao D10 "2001.03" làm hỏng điều kiện 30 ngày | v1.3.1 (đồng nhịp từ xa) chưa lan sang CHR-404 và ký hiệu "→ 2001.03" |

Ngoài ra còn ba **bản cũ sót lại** sau khi sửa (không phải lỗi mới, nhưng lần sửa chưa lan hết): 1.4 (ghế người dẫn cho hậu duệ Thái Hằng), 1.5 (Bạch Uyên đại diện Thú Đình), 0.1 (thuật ngữ "mảnh").

---

## 6. Những gì chưa kiểm được

- **Chưa đọc trọn văn bản** CH-01 tới CH-09 (chỉ đọc các đoạn liên quan qua grep và bảng tự động); CH-10 đọc khoảng 100 dòng đầu và các đoạn trích.
- **Chưa đọc kỹ:** `world-map`, `world-history` (chỉ đoạn 1003), `artifacts`, `cultivation-techniques`, `soul-rings` (chỉ bảng nguồn), `disciple-management` (dòng 60–120), `weapons.md` (dòng 1–80).
- **Chưa đối chiếu từng dòng** khối KITS trong `balance-sim.mjs` với §4 cho đủ 12 cốt; 4.4 dựa trên so sánh của agent phụ cho 5 cốt.
- **Không có mô phỏng kinh tế** (thang cống hiến, Triều Tinh, giá Tông khí) nên chưa kết luận được về lạm phát.
- Một số mục Trung bình (3.1, 3.2, 3.3, 1.8, 8.2, 8.3) dựa trên báo cáo của agent phụ đã đọc file; chưa trích lại từng dòng.
- `scratchpad/realm_check.py` bắt quá ít dòng nên không dùng để kết luận; 2.1 được tìm bằng đọc tay.
- **Ghi chú minh bạch:** trong lúc grep "nguồn Phá Áp" toàn thư mục (trước khi viết xong mục 2), kết quả có lẫn hai dòng tiêu đề của `story-review-v1.md` (mục 4.4 và 9.2) và một agent phụ thấy lướt một dòng của bản review cũ (mục 8.2). Không file nào trong số đó được mở; các phát hiện liên quan (1.3, 7.1) đã được kiểm lại độc lập từ file gốc.
