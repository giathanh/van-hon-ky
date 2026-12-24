# Story Review độc lập – lần 3 (trên bản v1.5.3)

> Người review: Story Reviewer độc lập (Giai đoạn 6, đặc tả §15). Không tham gia viết bộ tài liệu. Báo cáo này chỉ ghi nhận vấn đề và đề xuất; **không sửa** file nào ngoài chính báo cáo này (đặc tả §15, Giai đoạn 6).
> Bản review trước được lưu ở [story-review-v2.md](story-review-v2.md) (trên bản v1.4.1) và [story-review-v1.md](story-review-v1.md).

## 1. Tóm tắt

### 1.1. Phạm vi đã đọc
- Đặc tả gốc `soul-land-worldbuilder.md`, đọc toàn bộ (11 tiêu chí ở §15 Giai đoạn 6; nguyên tắc §6.1, §9, §12, §13, §16).
- Toàn bộ `story/` trừ `reviews/`: README, registry, CHANGELOG (đọc kỹ v1.5 → v1.5.3), `world/` (5 file), `systems/` (9 file), `factions/` (13 file), `characters/` (55 file), `weapons/divine/` (12 file), `main-story/` (12 file), `side-stories/` (14 file), `player-progression/` (6 file), `relationships/` (5 file), `tools/` (mã nguồn, 3 tệp mẫu), `visualization/` (HTML, graph.json).
- Chia việc cho 5 subagent theo nhóm file (A: nhân vật chính/phụ/phản diện/lịch sử/thần cấp; B: tông chủ, trưởng lão, đệ tử, NPC, tông môn; C: luật khóa, player-progression, world-events; D: cốt truyện chính, timeline, quan hệ, thần binh; E: sơ đồ HTML và build-map). Mọi phát hiện mức **Cao** và **Trung bình** dưới đây đã được chính người review kiểm lại bằng cách mở file và trích nguyên văn dòng gốc; một số phát hiện của subagent bị hạ mức hoặc loại sau khi kiểm (xem §7).

### 1.2. Cách kiểm
| Công cụ | Kết quả |
|---|---|
| `node story/tools/build-map.mjs --check --all` | 190 node, 1 881 edge · **0 lỗi · 0 cảnh báo** |
| `node story/tools/balance-sim.mjs` | **12/12** Nguyên Cốt đạt đủ (a)–(g) và điều kiện ngân sách; điểm tổng hợp 95,4–104,0 |
| `node story/tools/balance-sim.mjs --check-docs` | "Mọi khối sinh tự động khớp nguồn" |
| `--candidate examples/nguy-than-hop-le.json` | ĐẠT (tổng hợp 103,0) |
| `--candidate examples/nguy-than-don-cong.json` | TRƯỢT (a)(b)(e)(g), đúng như tệp mẫu mô tả; lưu ý (f) vẫn **đạt** với 101,5, tức điểm tổng hợp một mình không đủ để phát hiện thiết kế dồn công – các tiêu chí còn lại bắt được |
| `--candidate examples/profile-tien-tong.json` | ĐẠT cả Linh/Bảo/Thánh |
| Build thử trên **bản copy** (subagent E) rồi diff với `visualization/` | Chỉ khác trường `generated`; HTML và graph.json đang có là bản sinh từ nguồn hiện tại. Chrome headless mở được cả 4 góc nhìn, không lỗi console |
| Tiêm lỗi vào **bản copy** để thử luật build-map | Bắt được: OWN_OVERLAP, TIME_BORN, REALM_AGE (realm_end), REL_DIR, MONOPOLY (owners), TANUOC_ATTUNE, RING_YEAR (khi có năm), DOCS_STALE. **Không** bắt được: bảng cảnh giới theo chương lệch `realm_end` hoặc tụt tầng không lý do, `sect_history.from` trước năm sinh, `SEC.divine_weapons` lệch `owners`, `weapon.events` lệch `participants` (xem 10.5) |
| Script đối chiếu riêng (`/private/tmp/claude-501/s/725374156616/scratchpad/review3/me/x.mjs` và các script trong `review3/A…E/`) | tuổi ↔ năm sinh; `events` ↔ `participants`; `chapters` ↔ `characters`; bảng "Theo dõi theo chương" ↔ `realm_end`/bảng cảnh giới; tên nhân vật xuất hiện trong văn bản chương ↔ danh sách chương; sở hữu Nguyên Cốt theo năm (owners + `divine_weapons`); causes/effects và thứ tự thời gian; quan hệ tông đối xứng; số học cảnh giới, thời gian lập tông, ví dụ chuyển tông |

**Lưu ý trung thực:** trong lúc review, một subagent ghi nhận có file thay đổi giữa hai lần đọc (một nhận định cũ về CHR-406 bị loại sau khi đọc lại). Mọi trích dẫn trong báo cáo là trạng thái file tại thời điểm kiểm lại cuối cùng. Nếu bộ tài liệu tiếp tục được sửa song song (ví dụ sơ đồ HTML), một số dòng có thể đã dịch.

### 1.3. Đánh giá tổng quan
Bộ tài liệu đã tiến bộ rõ so với v2: con đường nhận chủ D12 (cưỡng ép, con đường 4) **nhất quán** giữa 10 file và **không** phạm `divine-weapons §1.1–§1.2` hay `world-rules §1.4`; "đảo chiều không trọn" năm 1003 đã có căn cứ luật; công cụ cân bằng có tiêu chí biên độ (e)(f)(g), kiểm chéo bộ kỹ năng và `--candidate` thực sự phân biệt được mẫu đạt/trượt; bảng sinh tự động khớp nguồn. Frontmatter nhân vật – sự kiện – chương đối xứng hoàn toàn.

Phần còn yếu nằm ở **văn bản không được script đọc**: một số câu cũ chưa được rà khi sửa luật (đếm "chín cốt", "mười hai người cầm binh khí" năm 1003, "Thú Đình nhận Cốt", "2001.03 trao"), và ở **các file gameplay viết song song** (disciple-management, sect-switching, sect-development, world-events) có ngưỡng và quy tắc lệch nhau. Không có vấn đề nào phá luật khóa hoặc làm cốt truyện chính mất logic.

### 1.4. Số vấn đề theo mức độ

| Mức | Số lượng |
|---|---|
| Nghiêm trọng | 0 |
| Cao | 6 |
| Trung bình | 34 |
| Thấp | 38 |
| **Tổng** | **78** |

Thang mức: **Cao** = mâu thuẫn liên file rõ ràng chạm logic cốt truyện chính hoặc một quy tắc/số liệu gameplay cốt lõi, hoặc lỗ hổng gameplay chặn tiến trình; **Trung bình** = thiếu sót thật hoặc mâu thuẫn nhỏ có ảnh hưởng; **Thấp** = câu chữ, trình bày, số liệu phụ.

Ký hiệu *(hồi quy)* = vấn đề mới do chính lần sửa v1.5–v1.5.3 gây ra hoặc sửa chưa lan hết.

---

## 2. Bảng vấn đề

Đường dẫn tính từ `story/`. "CH-xx" = `main-story/chapter-xx.md`.

### Nhóm 0 – Nguyên tắc chung (§12, §13, §16)

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 0.1 | Sửa v1.5 mục 1.5 ("bỏ 'Thú Đình lần đầu nhận một Nguyên Cốt'") chưa lan hết *(hồi quy)* | Trung bình | `characters/antagonists/CHR-205-xich-van.md:152`; `characters/supporting/CHR-106-bach-uyen.md:93`; CH-10:143 | CHR-205: "khiến Thú Đình **lần đầu** chấp nhận một Nguyên Cốt (Bạch Uyên cầm D05)". CHR-106: "Đây là lần đầu tiên Thú Đình chạm vào một Nguyên Cốt. Bà nhận với tư cách cá nhân". CH-10:143: "Thú Đình (nhận Cốt)". Đối chiếu CH-10:36: "Thú Đình vẫn từ chối sở hữu Cốt và D05 vẫn thuộc Vạn Linh Cốc" | CHANGELOG v1.5 ghi đã bỏ ý "Thú Đình nhận Cốt"; ba chỗ còn lại nói ngược | Viết lại theo mẫu `CHR-001:187`: "lần đầu một hồn thú (Bạch Uyên) giữ Nguyên Cốt với tư cách cá nhân; Thú Đình không đứng tên" |
| 0.2 | Sửa v1.5 mục 9.2 (mốc trao cốt 2001.02) chưa lan sang §18 của ba tông chủ *(hồi quy)* | Trung bình | `characters/leaders/CHR-304-cong-da-phon.md:127`; `CHR-307-on-to-tam.md:133`; `CHR-309-tich-dao.md:133` | CHR-304: "… · 2001.03 trao D04 · 2001.06 Tân Ước". CHR-307: "… · 2001.03 trao D07." CHR-309: "… · 2001.03 trao D09." Frontmatter cùng file và CH-10 §4 Phân cảnh 1: trao ở tổng động viên "mồng 10 tháng 2" | Nếu trao 2001.03 thì người nhận không đủ 30 ngày đồng nhịp trước chí cực 15/3 (`world-rules §1.4` điều kiện 2) – đọc theo chữ là phạm luật khóa | Đổi thành "2001.02 trao D0x (tổng động viên)" |
| 0.3 | Sửa v1.5 mục 1.6 (tuổi thật tối đa ≈ 32 000) chưa lan sang FAC-03 *(hồi quy)* | Trung bình | `factions/FAC-03-mang-hoang-thu-dinh.md:45` | "không hồn thú nào sống quá khoảng 30 000 năm". Đối chiếu `world/world-rules.md:15`: "không sinh linh nào có tuổi thật lớn hơn khoảng 32 000 năm"; `CHR-311` summary: "tuổi thật khoảng 31 500" | Thương Ngô (31 500) vượt câu của FAC-03 | Đổi thành "khoảng 32 000 năm (world-rules §1.1)" |
| 0.4 | CHANGELOG mô tả sai mức giá mượn Tông khí của SEC-01…05 | Thấp | `CHANGELOG.md` dòng v1.5.1, mục 3.1 | "SEC-06…09: thêm giá mượn Tông khí theo cùng mức SEC-01…05 (Bảo khi R4, 1 500–1 600; Thánh khi R6 …, 15 000–16 000)". Thực tế `SEC-01:157` "mượn Phong Lôi Kiếm (khi R6, 20 000 Kiếm Công…)", SEC-02 "18 000 Huyết Công" | Mô tả lịch sử sửa đổi lệch dữ liệu | Thêm dòng đính chính: SEC-01…05 là 1 500–2 000 / 15 000–20 000 |
| 0.5 | Link Markdown hỏng | Thấp | `characters/protagonists/CHR-004-tieu-chieu-nguyet.md:129` | "([divine-weapons §1.2](../../systems/divine-weapons.md))(../../weapons/divine/WPN-D10-chieu-thien-an.md)" | Phần "(../../weapons/…)" nằm ngoài cú pháp link | Viết lại thành link tới WPN-D10 |
| 0.6 | Danh sách nhân vật của chương/sự kiện lệch văn bản | Thấp | CH-09:30; CH-08 frontmatter; CH-10 frontmatter; `world/timeline.md:55` | CH-09:30: "Mạnh Kình dẫn một đội nhỏ Thương Tông canh ngoài vòng di chỉ" nhưng `characters` của CH-09 không có CHR-107. CH-08 liệt kê CHR-503, CHR-506, CHR-705; CH-10 liệt kê CHR-702, CHR-703, CHR-603 – văn bản chương không nhắc tên. EVT-119 thiếu CHR-102 dù CH-06 mục 4 có Thạch Kiên | Sơ đồ "theo dõi nhân vật" dựa vào các trường này | Đồng bộ danh sách với văn bản (thêm hoặc bỏ) |
| 0.7 | Schema README chưa ghi ngoại lệ `age` của hồn thú | Thấp | `README.md` §3.1 | "age: 15  # tuổi tại HL 1998". Đối chiếu `world-rules §2` mục 4: "Hồ sơ hồn thú ghi cả hai: `age` là niên hạn, `born` là năm sinh thật" (CHR-311 `age: 310000`) | Hai định nghĩa cho cùng một trường | Thêm một dòng ngoại lệ vào README §3.1 |

### Tiêu chí 1 – Tính logic của thế giới

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **1.1** | **Ký ức đêm 1003 có "mười hai người cầm binh khí", trái tiền đề vừa khóa "thiếu D12"** *(hồi quy v1.5 mục 1.2)* | **Cao** | CH-03:49; `characters/historical/CHR-703-mac-vo-cuc.md:55` | CH-03: "Trên một đài đá 12 góc, mười hai người cầm binh khí sáng rực, một người đàn ông cầm gương (Mặc Vô Cực) đứng giữa." CHR-703:55: "tay cầm gương tròn phản chiếu ánh sáng của mười hai binh khí." Đối chiếu `world-rules.md:40`: "khi Mặc Vô Cực đổi hướng lúc D12 còn chưa được mang tới"; `world-history.md:73`: "Thiếu D12, vòng không đủ 11 cốt hiện diện quanh D11"; CHR-703:66 "triệu tập 11 người giữ cốt" | Năm 1003 trên đài tối đa 11 cốt, trong đó D11 nằm trong tay chính Mặc Vô Cực, tức 10 người khác cầm cốt. "12 người + Mặc Vô Cực" phá đúng điểm tựa của sửa đổi 1.2 và là manh mối người chơi thấy ở CH-03 | CH-03:49: "mười người cầm binh khí sáng rực đứng quanh; một người đàn ông cầm gương và lưỡi liêm (Mặc Vô Cực) đứng giữa; một vị trí trong vòng còn trống". CHR-703:55: "mười một binh khí" |
| 1.2 | Mặc Uyên cầm và dùng D11 ở chế độ Chiến Đấu mà không có con đường nhận chủ | Trung bình | `weapons/divine/WPN-D11-diet-hon-liem.md:24, 53`; `factions/FAC-02-hoan-nguyen-giao.md:45` | WPN-D11:24 owner "Mặc Uyên", from 1003: "mang liêm trốn khỏi Cộng Minh Đài". :53: "Là người đầu tiên dùng Đoạn Hoàn lên người sống". FAC-02:45: "Mặc Uyên **nhặt** Diệt Hồn Liêm". Đối chiếu `divine-weapons.md` §1: "Kẻ cướp **không** dùng được ở chế độ Chiến Đấu nếu chưa nhận chủ" | Luật khóa chỉ có 4 con đường (§1.1); không file nào nói Mặc Uyên nhận chủ bằng đường nào. Nếu ngầm hiểu là con đường 4 thì mâu thuẫn với CH-10 "lần cưỡng ép duy nhất của Giáo hợp lệ" | Thêm một câu ở WPN-D11 §lịch sử và FAC-02:45: Mặc Vô Cực để lại **di mệnh** (con đường 2) cho Mặc Uyên trên đài trước khi chết – khớp "chỉ nghe được nửa câu cuối của thầy" (FAC-02:53) |
| 1.3 | Thủ tục nhận chủ D12 (và D11 các kỳ sau) sau Tân Ước không khớp con đường nào của §1.1 | Trung bình | `systems/divine-weapons.md` §1.1 (bảng, dòng con đường 3), §5.2; CH-10:87 | §1.1 con đường 3: "Chủ trước chết mà không chỉ định. Thế lực đứng tên sở hữu (§5) làm lễ…; sau Tân Ước, Thập Nhị Hội làm thay khi thế lực sở hữu không còn". §5.2: "người dẫn được bầu … rồi nhận chủ D12 qua nghi lễ của Thập Nhị Hội". CH-10:87: "Liên kết nhận chủ của cậu với D12 đứt." | Sau 2001 Tần Mặc còn sống nhưng liên kết đứt; D12 chưa từng có thế lực đứng tên; Hội "chỉ giữ hộ". Theo đúng chữ, chỉ còn con đường 4 (cưỡng ép) áp được – điều Hội không thể dùng. Với D11, người giữ kỳ trước còn sống thì cũng không phải con đường 3 | Thêm một câu vào §1.1 hoặc §5.2: "liên kết đứt do tia Nguyên Tâm rút về / do Hội thu hồi sau kỳ nghi thức được coi như chủ trước mất mà không chỉ định; Thập Nhị Hội làm lễ theo con đường 3" (ghi CHANGELOG) |
| 1.4 | WPN-D12 ghi SEC-06 là "Thế lực sở hữu", trái tiền đề "thật sự vô chủ" của con đường 4 | Trung bình | `weapons/divine/WPN-D12-vo-danh-cot.md:41`; `relationships/weapon-ownership.md` (bảng sinh, dòng D12/LOC-20) | WPN-D12:41: "Thế lực sở hữu / SEC-06 (niêm phong, 0–1003) → thất lạc tại [LOC-20] (1003–2001) → Thập Nhị Hội". Đối chiếu `divine-weapons.md:28`: "không thế lực nào đứng tên sở hữu (SEC-06 chỉ trông giữ theo Hội Thề…)"; `SEC-06:88`: "tông được giao **trông giữ** …, không sở hữu" | Theo §1.1, nếu SEC-06 (còn tồn tại năm 2000) là thế lực sở hữu thì cưỡng ép bị "đóng". Nhãn này làm lung lay lập luận hợp lệ của CH-10; bảng sinh còn ghi LOC-20 có trạng thái "Sở hữu" | Đổi tiêu đề dòng thành "Trông giữ"; trong build-map, owner kiểu LOC hiển thị "Thất lạc" |
| 1.5 | Gọi đợt thú triều cục bộ giữa hai chu kỳ là "Hồn Triều" | Thấp | `characters/supporting/CHR-107-manh-kinh.md:67`; `CHR-108-khau-ba.md:65` | "Mạnh Úc tử trận năm 1990 trong một đợt Hồn Triều nhỏ"; "Trẻ mồ côi sau một đợt Hồn Triều ở Tây Lương" | `world-rules §1.2`: Hồn Triều ≈ 1 000 năm/lần; đợt cục bộ là Mạch Triều/thú triều (WE-11) | Đổi thành "Mạch Triều" hoặc "thú triều" |
| 1.6 | Vô Tướng dừng đảo chiều giữa chừng mà không có xung kích | Thấp | CH-10:64 (Phân cảnh 3 mục 4); `world-rules.md:40` | CH-10: "Vô Tướng dừng tay. Không còn ai giữ D11 trong nhịp đảo chiều, vòng của Giáo tan." world-rules: "Thiếu một trong các điều kiện ấy, đảo chiều **không trọn**: phong ấn không mở, nhịp lệch dội ngược thành xung kích" | Luật không nói rõ trường hợp dừng chủ động; dễ bị đọc là mâu thuẫn | Thêm nửa câu ở CH-10 (xung kích nhỏ, D06 của Kiên chắn) hoặc làm rõ luật chỉ áp khi đảo chiều được đẩy tới cùng |
| 1.7 | WE-11 nói Đại triều chỉ ở chí cực nhưng ví dụ canon là năm 1720 (còn từ v1) | Thấp | `side-stories/world-events/WE-11-thu-trieu.md:24, 64` | :24 "Đại triều / > 10 000 / ≥ 10 vạn năm (≈R9) / Liên vùng; chỉ ở pha chí cực". :64 "Bắc Cương Băng Kiếp (EVT-020) là Đại triều HL 1720" | 1720 là phong ấn rò rỉ, không phải chí cực | Thêm ngoại lệ "hoặc phong ấn rò rỉ (world-rules §3.4)" |

### Tiêu chí 2 – Tính nhất quán của cảnh giới

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **2.1** | **Độ tương thích của hồn hoàn hệ Vô khác nhau giữa hai file luật khóa** | **Cao** | `systems/soul-rings.md:71`; `systems/martial-souls.md:51` | soul-rings §4: "Thuộc tính Vô / 70". martial-souls: "Vô / không khắc, không bị khắc; hồn hoàn Vô tương thích 80% với mọi võ hồn" | 70 rơi vào bậc "60 – 74%: Hồn kỹ 75%; tỉ lệ thất bại đột phá +10%", 80 rơi vào "75 – 89%: Hồn kỹ 90%" – hệ quả gameplay khác nhau thật, cả hai file đều là luật khóa | Chọn một số (đề xuất 80), sửa file còn lại, ghi CHANGELOG |
| 2.2 | Mốc cảnh giới nhân vật chính lệch giữa story-timeline, bảng theo dõi và chương | Trung bình | `main-story/story-timeline.md:79, 108`; `characters/protagonists/CHR-003-ha-hau-liet.md:178`; `CHR-004-tieu-chieu-nguyet.md:186` | story-timeline:79 (EVT-124, 2000.04): "Mốc: TM R4-T5, TY R4-T6, HL R5-T1, CN R4-T7" – cùng file :114 "Hết CH-08 (2000.04) / R4-T5 / R4-T4 / R5-T1 / R4-T3", CH-08:85 "Thanh Y R4-T4, Liệt R5-T1, Chiêu Nguyệt R4-T3". CHR-003:178 "CH-09 / Tranh chết / R5-T3" – CH-09:111 "Liệt R5-T1 vs Tranh R7-T1", story-timeline:115 ghi "–". CHR-004:186 "CH-02 / … / R3-T3" – story-timeline:108 "R3-T4 (phần phụ)" | Một mốc ghi Chiêu Nguyệt R4-T7 ở 2000.04 rồi R4-T5 ở 2000.11 là tụt tầng không lý do | story-timeline:79 → "TY R4-T4, CN R4-T3"; CHR-003:178 → R5-T1; thống nhất CH-02/CH-03 của Chiêu Nguyệt |
| 2.3 | Ghi chú cân bằng dùng cảnh giới NPC sai so với hồ sơ | Trung bình | CH-09:112; CH-07:100; `characters/supporting/CHR-104-cam-van-khanh.md:83, 145` | CH-09:112: "Tranh R7-T1 gây trọng thương Ách R8-T4" – `CHR-406:89`: "(R8-T4 → R8-T5)" năm 1999.09. CH-07:100 (EVT-120, 1999.09): "Thạch Kiên R4 chịu đòn của Tranh R6" – `CHR-204:95`: "**R7-T1** (1999.06, Đoạt Hoàn)". CHR-104:83 "R4-T4 (CH-05)" – :145 "CH-05 / … / R4-T5" | Ghi chú cân bằng là chỗ chứng minh trận hợp lệ theo `cultivation-realms §4`; sai cảnh giới làm phép tính tỉ lệ UL sai | Sửa CH-09:112 thành R8-T5 (tính lại tỉ lệ), CH-07:100 thành R7, CHR-104:145 thành R4-T4 |
| 2.4 | Nhân vật mang chức vụ / bí truyền vượt ngưỡng cảnh giới của chính tông | Trung bình | `characters/disciples/CHR-501-lam-tieu-man.md:73, 85`; `CHR-505-nhac-linh.md:84`; `CHR-504-trinh-di.md:88`; `CHR-502-sa-lam.md:19`; `factions/SEC-06:71`, `SEC-07:68`, `SEC-09:68`; `CHR-002:18` | CHR-501:85 "**Thiên Phong Tâm Kinh** bậc 1 (bí truyền, từ khi vào nội môn)" (realm_end R3-T5); CHR-505:84 "**Huyền Âm Thanh Tâm Khúc** bậc 1" (realm_end R3-T4); CHR-504:88 "**Thanh Hà Bách Thảo Kinh** bậc 2" (nội môn, R5); CHR-501:73 (1999.07, còn R2) "Sau trận được thăng nội môn". "đệ tử chân truyền" gán cho Sa Lâm (R3-T9 năm 1998), Thạch Kiên (R4), Ôn Dư (R4), Cầm Vân Khanh (R4), Thanh Y từ 1987 (6 tuổi). Đối chiếu `SEC-01:156` "Bí truyền bậc 1 khi R4", `SEC-02:158` "Chân truyền / R5 + …", `SEC-07:152` "Bí truyền bậc 2 khi R6", `sect-switching §5.1` "1 / R4", "2 / R6" | Trái tiêu chí cảnh giới của bí truyền; build-map không kiểm | Đổi "chân truyền" → "thân truyền" (quan hệ thầy trò, không phải bậc thành viên); bí truyền dưới R4 → "học trước phần nhập môn"; Trình Dĩ bậc 2 → bậc 1 hoặc "học lén"; dời mốc thăng nội môn của Tiểu Mãn sang 1999.09 |
| 2.5 | WE-11 quy đổi niên hạn đầu đàn sang cảnh giới sai so với bảng khóa | Trung bình | `side-stories/world-events/WE-11-thu-trieu.md:22, 23`; `systems/cultivation-realms.md` §6 | WE-11: "1 vạn năm (≈R7)", "3–5 vạn năm (≈R8)". cultivation-realms: "10 000 – 49 999 / R6 – R7", "50 000 – 99 999 / R8"; Bạch Uyên 32 000 năm là R7-T4 | Độ khó thú triều được định cỡ sai một đại cảnh giới | Sửa thành ≈R6 và ≈R7 |
| 2.6 | Âu Dã Bình (võ hồn hệ Băng) hấp thụ hồn hoàn Hỏa Tích Dịch – tương thích dưới 60% (còn từ v1) | Trung bình | `characters/elders/CHR-403-au-da-binh.md:64, 87`; `systems/soul-rings.md` §4; `martial-souls.md:48` | CHR-403:64 "Võ hồn Hàn Thiết Chùy hệ Băng"; :87 "Vòng 3 · Hàn Khôi · Kim Hoàn (1 450 năm) · săn · Hỏa Tích Dịch". soul-rings §4: "Thuộc tính bị võ hồn khắc / khắc võ hồn / 45", "< 60% / **Không thể hấp thụ**"; martial-souls: "Thủy/Băng → Hỏa → …" | 45 (+5 hình thái tối đa) < 60, không hấp thụ được | Đổi nguồn vòng 3 sang hồn thú hệ Băng/Thổ hoặc Hoàn Ấn có giao ước, hoặc ghi rõ ngoại lệ có lý do |
| 2.7 | "Có ba ngoại lệ" nhưng liệt kê bốn | Thấp | `systems/cultivation-realms.md:114–118` | "Có ba ngoại lệ" rồi 4 gạch đầu dòng (Phá Áp từng phần thêm ở v1.1) | Câu chữ trong file khóa | "Có bốn ngoại lệ" |
| 2.8 | Ninh Thu Thủy: mốc mượn Bảo khí và lệ họ Lạc | Thấp | `characters/elders/CHR-401-ninh-thu-thuy.md:22, 69, 72, 120` | :22 "WPN-S01-B, from: 1955 … Lưu Vân Kiếm thời chân truyền" – :69 "1946–1960: ngoại môn". :72 "người không mang họ Lạc đầu tiên giữ chức này" – :120 "bãi bỏ quy định 'Truyền Công phải là người họ Lạc'" | Ngoại môn chưa mượn được Bảo khí; nếu quy định còn hiệu lực thì bà không thể giữ chức năm 1971 | Dời `from` sang sau 1960; :120 đổi thành "lệ ngầm" |
| 2.9 | Niên hạn vòng 8 của Mặc Vô Cực hai giá trị (còn từ v1) | Thấp | `CHR-703:83`; `CHR-201:129` | "Tinh Hoàn (125 000 năm)" và "Tinh (140 000) / Cổ Hoàn – vòng thứ 8 của Mặc Vô Cực" | Một hồn hoàn, hai niên hạn | Thống nhất, hoặc ghi rõ Cổ Hoàn tăng niên hạn theo thời gian |

### Tiêu chí 3 – Tính cân bằng giữa các tông môn

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 3.1 | SEC-07 ↔ SEC-09 ghi `alliance` nhưng điểm dưới ngưỡng Liên minh | Thấp | `factions/SEC-07:24`, `SEC-09:23`; `relationships/faction-relationships.md:9` | "kind: alliance, score: 50" – thang: "≥ 60 / **Liên minh**" | Quyền lợi Liên minh về số học chưa áp ở mốc 1998 | Nâng điểm lên 60 hoặc ghi "liên minh danh nghĩa" |
| 3.2 | Vạn Tượng Thành có controller SEC-08 nhưng mô tả "không ai cai quản" | Thấp | `world/world-map.md:13`; `factions/SEC-08-thien-co-lau.md:48, 97` | world-map: "Vạn Tượng Thành … controller: SEC-08". SEC-08:48 "vùng giao thương không ai cai quản trực tiếp"; :97 "Lâu không có lãnh địa quân sự" | Lệch định nghĩa territory | Chú thích "controller = trụ sở tổng lâu, thành tự do" |

Không phát hiện tông nào độc quyền nguồn sức mạnh tối thượng (§6.1, §12.7). Bảng quan hệ tông đối xứng cả `kind` lẫn `score` (script).

### Tiêu chí 4 – Tính cân bằng giữa các thần binh cùng cấp

Không phát hiện vấn đề mới. Đã kiểm: tổng 560, trần 35%, hoàn ≤ 8%, chi phí 10–22% (bảng sinh); mô phỏng 12/12 đạt (a)–(g); `--check-docs` khớp; ba tệp mẫu `--candidate` cho kết quả đúng như mô tả; Ngụy Thần chịu cùng yêu cầu R8 cho chế độ Chiến Đấu (`power-balance §2`, dòng Thần khí). Nhận xét về giới hạn của mô hình ở §3.

### Tiêu chí 5 – Tính hợp lý của cơ chế chuyển tông môn

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **5.1** | **Thang chức vụ chuẩn khác nhau giữa disciple-management, sect-switching và file tông** | **Cao** | `player-progression/disciple-management.md:123–126`; `player-progression/sect-switching.md:53`; `factions/SEC-01:156–158`, `SEC-02:158–159` | disciple-management §6.1: "Nội môn / R3 hoặc 3 000 cống hiến", "Chân truyền / R4+", và :103 "Trưởng lão / R5+ (Tiểu Tông) hoặc R6+ (Trung Tông trở lên)". sect-switching §3.1: "**Ngưỡng chức vụ chuẩn** (cống hiến tích lũy): Nội môn 500 · Chân truyền 3 000 · Trưởng lão 10 000. Tông người chơi dùng ngưỡng chuẩn." File tông: "Chân truyền / R5 + …", "Trưởng lão / R7 + …" | disciple-management tự nhận "dùng chung cho tông NPC và tông người chơi". Nội môn lệch 6 lần và dùng "hoặc" (chỉ cần R3); toàn bộ ví dụ sect-switching §6 dựa trên Nội môn 400–500 | Một nguồn duy nhất: disciple-management §6.1 trỏ về sect-switching §3.1 cho cống hiến, ghi ngưỡng cảnh giới chuẩn một lần (Nội môn R3, Chân truyền R5, Trưởng lão R6/R7 có chú thích "chức quản sự" vs "bậc bí truyền 3") |
| 5.2 | Lặp Xuất Sư – quay lại để lấy Tư khí Thánh giá rẻ bằng Chuyển Hóa Ấn | Trung bình | `sect-switching.md` §4 (bảng), §9 | §4: "nhận một **Chuyển Hóa Ấn** ghi cấp Tông khí cao nhất họ từng được mượn"; "đổi Ấn tại Thiên Công Lô Phủ … lấy một **Tư khí** cùng cấp bậc 1 … trả 30% giá thị trường". §9: "Xuất Sư rồi quay lại tông cũ không bị giới hạn này." "Quay lại tông cũ sau Xuất Sư: khôi phục bí truyền 100% và cống hiến ở mức 50%" | Ấn ghi cấp cao nhất trong cả đời, nên mọi lần Xuất Sư đều sinh Ấn-Thánh; đổi được không giới hạn; quay lại không bị trần tần suất – đúng loại "mượn tông khí rồi bỏ" | Ấn chỉ ghi cấp Tông khí đã hoàn trả ở tông đang rời; đổi Ấn tại SEC-04 tối đa 1 lần/N năm; quay lại tông cũ vẫn tính vào giới hạn 1 lần/năm |
| 5.3 | Ví dụ chuyển tông bắt đầu từ trạng thái không thể có | Trung bình | `sect-switching.md:129`; `factions/SEC-01:157` | sect-switching: "chân truyền Kiếm Các với 8 000 Kiếm Công tích lũy, … Tông khí **Phong Lôi Kiếm**". SEC-01: "mượn Phong Lôi Kiếm (khi R6, 20 000 Kiếm Công, giới hạn 7 thanh)"; chính ví dụ đối chứng: "mượn Trấn Bắc Kích cần … 15 000 khả dụng" | Khả dụng ≤ tích lũy, nên 8 000 không thể đã trả 20 000 | Tích lũy ≥ 20 000 (Danh vọng chung vẫn bị trần, kết quả không đổi) |
| 5.4 | Người giữ Nguyên Cốt rời tông: hai quy tắc trái nhau | Trung bình | `player-progression/character-switching.md:85`; `sect-switching.md` §3.3 bảng ngưỡng và §8 | character-switching: "Rời tông sở hữu cốt thì **phải trao lại liên kết** trước kỳ cộng minh định kỳ kế tiếp." sect-switching §8: "Bắt buộc nghi lễ chuyển giao trước khi rời / Không được Thoát Ly khi đang giữ cốt" | Một bên cho rời rồi mới trao (kỳ kế tiếp ≈ HL 2999), bên kia bắt trao trước khi rời | Sửa character-switching theo sect-switching §8 |
| 5.5 | Bí truyền của kẻ Phản Tông: "phong ấn hoàn toàn" hay "có hiệu lực ở tông nhận" | Trung bình | `sect-switching.md` §2; `side-stories/world-events/WE-09-phan-boi.md:22, 62` | sect-switching: Phản Tông → "**Phong ấn hoàn toàn**". WE-09:22 "Mang bí truyền bậc ≤ đã học"; :62 "Bí truyền kẻ phản mang theo chỉ có hiệu lực ở tông nhận nếu tông đó không cùng tài khoản…" | Hai luật cho cùng một trạng thái | WE-09: kẻ phản không dùng được; tông nhận chỉ được "tài liệu nghiên cứu" (sect-development §3) |
| 5.6 | Trần rút Kho Tài Khoản "20% mỗi tuần" vô hiệu khi tua thời gian | Trung bình | `character-switching.md:55`; `world-time.md` (bảng tua nhanh, dòng 3) | "Rút tối đa 20% số dư mỗi tuần cho một nhân vật mới (chống đẩy nhân vật mới lên quá nhanh)". world-time: các file chỉ ghi thời hạn bằng thời gian thế giới; nghỉ/chờ "người chơi chọn số ngày" | Tuần thế giới tua mất vài giây, nên rào chắn không có tác dụng; nếu là tuần thực thì trái quy ước world-time | Giới hạn theo tiến độ (mỗi tầng/đại cảnh giới), hoặc ghi rõ giờ thực và ngoại lệ ở world-time |

### Tiêu chí 6 – Tính khả thi của việc thành lập tông môn

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **6.1** | **Thánh Tông không thể đạt: vòng phụ thuộc Đại Điện 6 ↔ Thánh Mạch ↔ Hộ Tông Đại Trận 6** | **Cao** | `player-progression/sect-development.md:16` (⑦), `:40`, `:44`, `:80` | :16 "⑦ Công trình (cấp Đại Điện) – **bắt buộc** … 6" cho Thánh Tông. :40 "Cấp tối đa của mọi công trình **≤ cấp Đại Điện**." :44 "Cấp 6 yêu cầu Thánh Mạch." :80 "Đại → Thánh: 10 Triều Tinh + Hộ Tông Đại Trận cấp 6 + 5 năm" | Thánh Mạch cần Hộ Tông Đại Trận 6 → cần Đại Điện ≥ 6 → cần Thánh Mạch. Thánh Tông (cấp cao nhất, đặc tả §10.5) bị khóa; quyền "công trình tối đa cấp 6" của Thượng Tông và Hộ Hồn Đan +25% (Đan Phòng 6) cũng không dùng được | Đổi điều kiện Đại → Thánh thành "Hộ Tông Đại Trận cấp 5", hoặc cho Đại Điện 6 cần "đang nuôi mạch Đại → Thánh" |
| 6.2 | "Danh vọng cá nhân tổng ≥ 2 000" không có định nghĩa và không đạt được trên thang hiện có | Trung bình | `player-progression/sect-founding.md:12`; `relationships/faction-relationships.md:3`; `WE-07:42` | sect-founding: "Danh vọng cá nhân tổng ≥ 2 000 **và** quan hệ cá nhân ≥ Hữu hảo (20+)…". Thang duy nhất: "Điểm số −100 → +100"; WE-07: "danh vọng cá nhân ≥ 40 … trên thang −100 … +100" | Nếu là tổng theo 12 thế lực thì tối đa 1 200 – không ai lập tông được; nếu là chỉ số riêng thì chưa file nào định nghĩa | Định nghĩa "Danh tiếng cá nhân" (nguồn, thang) ở một chỗ, các file trỏ về |
| 6.3 | Luyện Khí Phường cấp 4 rèn được Thánh khí nhưng Trung Tông bị giới hạn Bảo | Trung bình | `sect-development.md:31, 49` | :31 "Trung Tông / 200 / 5 / cấp 4 / Bậc 1 / Bảo". :49 "Rèn dòng binh khí của tông: cấp 2 Linh · cấp 3 Bảo · cấp 4–5 Thánh" | Trung Tông xây được công trình cấp 4 nên rèn được Thánh, trái cột "Binh khí dòng tối đa" | "cấp 5 Thánh", hoặc nâng trần Trung Tông |
| 6.4 | Máy chủ chung: chưa rõ NPC có tên và tông canon tu luyện/xét cấp theo lịch nào | Trung bình | `player-progression/world-time.md:82–83`; `sect-development.md:24`; `WE-08:55` | world-time: "Tick / … / Tu luyện, bế quan ngoại tuyến…"; "Niên Lịch / … / tuổi và tuổi thọ của NPC có tên, cấp bậc và người đứng đầu của chín tông canon". sect-development: "**Xét lại** mỗi tick tháng" | Nếu NPC có tên tu luyện theo tick nhưng già theo Niên Lịch, họ tiến nhanh gấp 15 lần; mốc "HL 2006–2007" của WE-08 đến sau ~10 ngày thực thay vì ~5 tháng | Ghi rõ ở world-time §5.4: tu luyện, đột phá (WE-08) và xét cấp của NPC có tên và tông canon chạy theo Niên Lịch |
| 6.5 | Số NPC sáng lập cần cho bản single-player lệch nhau | Trung bình | `sect-founding.md:13`; `character-switching.md:97` | sect-founding: "**hoặc** có ≥ 1 NPC chiêu mộ (bản single-player: ≥ 2 NPC)". character-switching: "quy tắc '≥ 2 tài khoản' … được thay bằng '≥ 1 NPC chiêu mộ'" | Điều kiện lập tông hai con số | Thống nhất (đề xuất 1 NPC) |
| 6.6 | Bảo hộ Tân Lập Phái thiếu thời hạn ở hai file; vế "trừ khi chính họ tuyên chiến" vô nghĩa | Thấp | `side-stories/world-events/README.md:109`; `WE-05:61`; `sect-development.md:29, 128` | README/WE-05: được bảo hộ (không ghi hạn). sect-development:128 "trong 2 năm đầu … trừ khi chính họ tuyên chiến"; :29 Tân Lập Phái "Không tuyên chiến được" | Đọc file tóm tắt sẽ hiểu bảo hộ vô hạn | Thêm "(2 năm đầu, sect-development §7.5)"; bỏ vế thừa |
| 6.7 | Chi phí xây cấp 6 tính sai | Thấp | `sect-development.md:58` | "×2,5 mỗi cấp (cấp 1 Đại Điện ≈ 10 000 hồn thạch; cấp 6 ≈ 2,4 triệu)" | 10 000 × 2,5⁵ ≈ 0,98 triệu (2,4 triệu là cấp 7) | "≈ 1 triệu" |
| 6.8 | Trấn giữ bí cảnh 3 năm "trong thoái triều" dài hơn chính thoái triều | Thấp | `sect-development.md:148`; `WE-01:43`; `world-rules.md` §1.2 | "trấn giữ một tiểu bí cảnh … trong thoái triều … 3 năm"; world-rules: "Thoái triều / 1–2 năm" | Thời hạn vượt pha; thoái triều kế tiếp ~HL 3000 | Ghi "bắt đầu trong thoái triều, giữ 3 năm" hoặc gắn với Mạch Triều |

### Tiêu chí 7 – Chất lượng cốt truyện từng nhân vật

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 7.1 | Cảnh chết canon của Vô Tướng có hai lời cuối và hai khuôn mặt | Trung bình | CH-10:84, 117–118; `characters/antagonists/CHR-201-mac-thanh-hang.md:177, 181`; `CHR-001:187` | CH-10:84 (canon): "Trước khi ngã, bà nói với Tần Mặc: *'Nói với Cơ Huyền… Thái Hằng đã làm xong việc của mình.'*"; :118 "Không đủ ký ức nhưng vẫn theo canon → bà chết với khuôn mặt mượn". CHR-201:177 (Canon): "khuôn mặt cuối cùng trở lại rõ nét. Lời cuối với Tần Mặc: *'Hóa ra tôi trông như thế này.'*"; :181 xếp lời nhắn Cơ Huyền vào biến thể "tỉnh ngộ trọn vẹn". CHR-001:187: "Vô Tướng chết với khuôn mặt thật" | Cao trào của phản diện chính có hai phiên bản canon | Chọn một: lời cuối theo CH-10:84; định nghĩa canon = "đủ ký ức" để khuôn mặt thật khớp CHR-201/CHR-001; sửa CH-10:118 |
| 7.2 | Lý do Vô Tướng "chờ tới 2000.11" mâu thuẫn với việc Giáo săn Tần Mặc từ 1998 | Trung bình | `CHR-201:105`; CH-01:74; `story-overview.md:9` | CHR-201: "bà chỉ cần cậu **ở rìa Vực từ ba tháng trước chí cực** … Bắt sớm nghĩa là phải giữ một đứa trẻ mang tia Nguyên Tâm suốt hai năm". CH-01:74: "Hoàn Nguyên Giáo / Bắt 'vật chứa' trước khi Hồn Triều được công bố"; story-overview:9: "Hoàn Nguyên Giáo tàn sát làng Sương Khẩu … để bắt Tần Mặc" | Năm 1998 Giáo dồn sức bắt cậu, tức đã chấp nhận giữ cậu ba năm; lý do "không muốn bắt sớm" chỉ đúng sau 1998.12 | Thêm một câu: năm 1998 bà muốn giữ cậu trước khi Thiên Cơ Lâu công bố triều; thất bại và cậu được Thú Đình che chở thì bà đổi sang chờ ba tháng trước chí cực |
| 7.3 | Lời cuối của Tranh hai phiên bản | Thấp | `CHR-204:149`; CH-09:55 | CHR-204: "Lời cuối: *'Cha nói đúng một điều… ngươi biết nhẫn. Đừng nhẫn với ta.'*". CH-09 (canon): "*'Mang đao của cha… về Trung Nguyên. Thay anh.'*" | Hai "lời cuối" | Đổi nhãn ở CHR-204 thành "câu giữa trận" |
| 7.4 | Ôn Dư "phát hiện tín vật giả" trái §18 của chính file | Thấp | `CHR-103:147` | "CH-05 / Hội nghị Vạn Linh; phát hiện tín vật giả" – CH-05:40/44 và CHR-504:77: kim châm giả, tín vật thật bị trộm | Lệch chi tiết điều tra | "phát hiện kim châm giả" |
| 7.5 | Tên đao không tồn tại | Thấp | `CHR-105:28`; `CHR-003:38` | "sửa Huyết Nha Đao cho Liệt" | Đao của Liệt là Sa Thiết Đao / Liệt Sa Đao; "Huyết Nha Đao" không có ở file nào khác | Đổi tên đúng |
| 7.6 | Màn giả chết của Khâu Bá: túp lều của ai, mấy xác | Thấp | `CHR-108:72`; CH-09:68; `FAC-02:49` | CHR-108: "túp lều sập … bên trong có xác một thợ săn già và một trẻ sơ sinh"; CH-09: "Ông đốt túp lều của mình cùng một xác cháy"; FAC-02: "hai xác cháy" | Một hay hai xác | Thống nhất "hai xác" |
| 7.7 | "Biến mất bốn năm" sai số học | Thấp | `CHR-104:102, 110` | "không hỏi vì sao bạn biến mất bốn năm" (1999.03); "gửi thư … suốt bốn năm … tìm ra Vạn Linh Cốc (EVT-104)" (1998.04) | Chiêu Nguyệt trốn năm 1996 (EVT-026) | "ba năm" / "hai năm" |
| 7.8 | Phó Viêm "người trẻ nhất" trong 12 người | Thấp | `factions/SEC-04:136` | "người trẻ nhất và cảnh giới thấp nhất trong 12 người" | Phó Viêm sinh 1981; Tần Mặc 1983, Chiêu Nguyệt 1982 | Chỉ giữ "cảnh giới thấp nhất" |
| 7.9 | Số thành viên Hội đồng Đại tượng sư | Thấp | `CHR-403:96`; `SEC-04:58` | "một trong năm thành viên" – SEC-04: "Hội đồng 9 Đại tượng sư" | 5 ≠ 9 | "một trong chín" |
| 7.10 | Cốt Đà biết "đại ý" hay "từng câu" bức thư | Thấp | `CHR-402:114, 120` | "biết nội dung đại ý … (qua truyền khẩu)" – "đọc to lá thư … bằng trí nhớ … Nội dung khớp từng câu" | Tự mâu thuẫn | :114 → "thuộc lòng nguyên văn" |
| 7.11 | Ô Cốt Bà săn hồn hoàn trong khoảng thời gian có thể đã ở Vạn Linh Cốc | Thấp | `CHR-405:18, 89, 90`; `SEC-05:97` | "SEC-05, from: 1907"; "săn (trước 1921)" ×2; SEC-05: "tông duy nhất cấm hẳn Săn Hoàn" | "Trước 1921" phủ cả giai đoạn ở Cốc | "săn (trước 1907, khi còn ở làng)" |
| 7.12 | Mặc Vô Cực "cầm D11 lâu nhất lịch sử" | Thấp | `CHR-703:20`; `WPN-D11:24, 52` | "cầm 143 năm, lâu nhất trong lịch sử" – owners: Mặc Uyên 1003–1150 (147 năm) | Sai so sánh | Bỏ "lâu nhất" |

### Tiêu chí 8 – Liên kết giữa các tuyến truyện

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **8.1** | **Liên minh có 8 cốt nhưng ba chương viết "chín cốt"** | **Cao** | CH-08:33, 71; CH-09:117; CH-10:31 (2 lần), 47 | CH-08:71 "liên minh buộc phải mang chín cốt của mình tới rìa vực"; CH-09:117 "Giáo có Tần Mặc và ba cốt. Thập Nhị Minh có chín cốt"; CH-10:31 "phải mang chín cốt tới rìa vực … còn chín cốt của liên minh lại hoàn tất vòng đảo chiều"; :47 "Chín cốt trong tay nhóm trẻ"; CH-08:33 "đại diện của 9 người giữ cốt". Đối chiếu CH-08:89 "Giáo giữ 3 cốt: D06, D10, D11"; `FAC-02:156` "tám cốt còn lại do chính liên minh mang tới rìa Vực"; bảng CH-10 Phân cảnh 1 chỉ có 8 lần trao/giữ (D01–D05, D07–D09) | 12 − 3 (Giáo) − 1 (D12 dưới vực) = 8. Phép đếm là lõi của "thế kẹt" (đủ 11 cốt hiện diện cho đảo chiều) | Đổi "chín" → "tám" ở 5 chỗ; CH-08:33 → "đại diện 9 tông (8 người giữ cốt và người kế của Huyền Thuẫn)" |
| 8.2 | FAC-03 kể sai phần phụ của Chiêu Nguyệt ở CH-09 | Trung bình | `factions/FAC-03-mang-hoang-thu-dinh.md:136`; CH-09:74; `story-timeline.md:67` | FAC-03: "Một Cổ Mộc Linh Viên của Thú Đình trao Hoàn Ấn cho Chiêu Nguyệt." CH-09: "gặp **Ngân Nguyệt Hồ** … hứa sẽ trao nàng Hoàn Ấn 3 000 năm khi nàng đủ Viên Mãn … không thể trao trước". story-timeline:67: Cổ Mộc Linh Viên trao Hoàn Ấn cho Ôn Dư (1999.10) | Sai người trao, sai việc (trao/hứa), sai người nhận | Sửa FAC-03 theo CH-09 |
| 8.3 | CH-10 đếm 11 người giữ cốt sau Tân Ước, nhưng Tần Mặc đã đứt liên kết | Trung bình | CH-10:125, 87; `WPN-D12` owners | :125 "11 người tham gia còn sống trở thành người giữ cốt. D11, D12 do Thập Nhị Hội giữ hộ." :87 "Liên kết nhận chủ của cậu với D12 đứt." WPN-D12: CHR-001 from 2001 to 2001, sau đó "Thập Nhị Hội" | Thực tế 10 người (D01–D10) | "10 người cầm D01–D10 trở thành người giữ cốt; Tần Mặc mất liên kết D12" |
| 8.4 | Quy mô phe Xích Vẫn hai con số | Trung bình | `CHR-205:114`; CH-05:55; `story-timeline.md:53`; CH-10:50 | CHR-205: "mang theo khoảng 40 hồn thú trên 10 000 năm và hàng nghìn hồn thú cấp thấp". CH-05/story-timeline/CH-10: "khoảng 300 hồn thú" | Lệch một bậc độ lớn, ảnh hưởng quy mô mặt trận CH-10 | CHR-205: "khoảng 300 hồn thú, trong đó ~40 trên 10 000 năm" |
| 8.5 | Điểm gốc trôi của thù Kiếm – Đao sau đình chiến | Trung bình | CH-06:79; `faction-relationships.md:16` | CH-06: "SEC-01 ↔ SEC-02: −90 → **−10**, với gốc trôi mới −10." faction-relationships: "thù Kiếm – Đao có gốc −40 sau đình chiến, chứ không phải 0." | Hai đường điểm khác nhau từ 1999.07 (trôi xuống 1 điểm/tháng hay không) | Thống nhất (đề xuất −10 theo chương, sửa ví dụ §1) |
| 8.6 | Thời điểm đọc thư Hạ Hầu Viêm | Thấp | `CHR-705:67`; CH-06:58 | "1999.06 (EVT-117): Lạc Thanh Y tìm thấy thư. Lạc Thiên Hành đọc to…" – CH-06 đặt việc đọc to ở EVT-119 (1999.07) | Gộp hai mốc | Tách "1999.06 tìm thấy / 1999.07 đọc to" |
| 8.7 | Thời điểm tha chết Lệ Thừa Chu | Thấp | `CHR-004:137`; `CHR-202:147`; CH-10:91 | "Ở CH-08 cô tha chết cho hắn"; "Sau Tân Ước, nữ đế Chiêu Nguyệt **không xử tử** hắn"; CH-10: "Tháng 4 – Chiêu Kinh: Lệ Thừa Chu bị kết án lưu đày" | Ba thời điểm | Theo CH-10 (tháng 4/2001, nhiếp chính) |
| 8.8 | FAC-02 gọi D06/D10 là "chưa có chủ" | Thấp | `FAC-02:156`, `:94` | :156 "D06, D10 chưa có chủ cắm làm cốt 'hiện diện'" – :94 "D06 còn di mệnh … D10 còn người nhận chủ sống là Quốc sư Vân Hạc" | Tự mâu thuẫn | "Giáo giữ nhưng không nhận chủ được" |
| 8.9 | "Hèn nhát 2 400 năm" – đọc năm thành độ dài (v2 ghi đã giải quyết nhưng còn) | Thấp | CH-05:55 | "Thú Đình đã hèn nhát 2 400 năm." – EVT-006 `year: -2400`; CHR-205:74 "trong 4 400 năm" | Ước Mãng Hoang ở −2400, tới 1999 là ~4 400 năm | "4 400 năm" |

### Tiêu chí 9 – Tính logic của các sự kiện

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| **9.1** | **Giáo đã chiếm Thái Hằng Di Chỉ từ 2000.04–07 theo story-timeline, nhưng CH-09 cho đội nhỏ vào Di Chỉ tháng 8 và ở 6 tuần không bị phát hiện** | **Cao** | `main-story/story-timeline.md:80`; CH-09:30, 50, 93; `FAC-02:113` | story-timeline: "2000.04 → 07 / — / LOC-26 → LOC-21 / … Giáo dời lực lượng về Thái Hằng Di Chỉ, mang theo D06 và D10." CH-09:50 "Sáu tuần sau khi nhóm vào mộng, Giáo phát hiện cửa Mộng Cảnh đã mở"; :93 (Ảnh hưởng của CH-09) "Thái Hằng Di Chỉ bị Giáo chiếm làm tiền trạm"; FAC-02:113 "**Căn cứ tiền phương** từ CH-09" | Nếu Giáo đóng quân ở Di Chỉ với D06, D10 từ tháng 4–7 thì việc mang "vật chứa" vào mở Mộng Cảnh dưới Cộng Minh Đài suốt 6 tuần là vô lý; ba file còn lại nói Di Chỉ chỉ bị chiếm từ CH-09 | story-timeline:80 đổi đích thành "rìa Vực Khởi Nguyên / hang Cốt Sơn"; ghi rõ Di Chỉ bị chiếm sau EVT-127 |
| 9.2 | EVT-126 và EVT-127 thiếu người tham gia có hành động trong chương | Trung bình | `world/timeline.md:62, 63`; CH-09:51, 53, 63 | EVT-126 participants "[CHR-003, CHR-204, CHR-502]" – CH-09:51 "Bạch Uyên chặn cánh trái"; :53 Ách phóng Phệ Hồn Trùng, bị Tranh chém trọng thương. EVT-127 participants "[CHR-001, CHR-003, CHR-502, CHR-201, CHR-203, CHR-106, FAC-02]" – CH-09:63 "Tô Vấn kích hoạt trận thoát hiểm Thiên Cơ, đưa Cầm Vân Khanh, Nhạc Linh, Liệt và Sa Lâm đi" | Ách (bị trọng thương ở EVT-126 – nguyên nhân cái chết của hắn ở CH-10) và Tô Vấn không xuất hiện khi "theo dõi nhân vật" trên sơ đồ | Thêm CHR-406, CHR-106 vào EVT-126; CHR-101, CHR-104, CHR-505 vào EVT-127; cập nhật `events` từng file |
| 9.3 | Tháng của EVT-115 | Thấp | `faction-relationships.md:56`; `FAC-02:27`; `FAC-03:27` | "cờ `war` bật ở [EVT-115] (1999.03)" – timeline: EVT-115 `month: 4`; CH-05:54 "tháng 4" | Lệch 1 tháng | 1999.04 |
| 9.4 | Thời gian, địa điểm Liệt săn Hỏa Tích Dịch | Thấp | `story-timeline.md:77`; CH-08:55; `CHR-003:112` | "2000.02 / — / LOC-16 / … Liệt săn Hỏa Tích Dịch" – CH-08: "trong tuần hội nghị [2000.01] … ở sườn núi lửa"; soul-rings: Hỏa Tích Dịch ở LOC-08 | Lệch mốc | 2000.01, LOC-08 |
| 9.5 | Mốc Hồn Triều trong WPN-D12 và CH-10 | Thấp | `WPN-D12:51`; CH-10:88 | "HL 998 – 1003 · Hồn Triều HL 1000" (tiền triệu 1000); CH-10:88 "Hồn Triều chuyển sang thoái triều" ngay 15/3 – timeline: thoái triều 2001.05 → 2003 | Lệch mốc pha | "HL 1000 – 1003"; "bắt đầu rút về thoái triều" |
| 9.6 | Số người Kiếm Các chết ở Lạc Nhật ghi thiếu ở hai chỗ (v2 9.5 sửa chưa hết) | Thấp | CH-03:59; `story-timeline.md:40` | "Xác hai đệ tử Kiếm Các nằm lại."; "2 đệ tử Kiếm Các chết" – CH-03:38 "Chấp sự dẫn đoàn Viên Hữu Chính và hai đệ tử Kiếm Các chết" | Thiếu chấp sự | Bổ sung chấp sự |
| 9.7 | EVT-123 có WPN-D10 trong participants dù ấn không còn ở đó (còn từ v1) | Thấp | `timeline.md:59`; CH-08:64 | participants "[…, WPN-D10, …]" – CH-08: "**Chiêu Thiên Ấn không còn ở đó.**" | Sơ đồ nối D10 với trận | Bỏ WPN-D10 |

### Tiêu chí 10 – Tính chính xác của sơ đồ HTML

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 10.1 | Không hiển thị "những sự kiện ảnh hưởng đến nhiều tuyến truyện" (§14.1) | Trung bình | `tools/build-map.mjs:549–550`; `tools/story-map.template.html`; `visualization/graph.json` | build-map: "const multi = parts.filter((p) => /^(SEC\|FAC)-/.test(p)).length >= 3 \|\| …" chỉ dùng để in "★" vào `event-connections.md`; graph.json: 0 lần "multi"; template không có cờ tương ứng | Mục bắt buộc của §14.1 chỉ có trong Markdown, không có trong sơ đồ (sau khi bỏ góc nhìn Toàn cảnh ở v1.5.3) | Ghi cờ `multi` vào node event; đánh dấu ở Dòng thời gian, Cốt truyện, Trọng tâm |
| 10.2 | Trường `events`/`chapters` của file thần binh không vào sơ đồ | Trung bình | `build-map.mjs:329–364`; `WPN-D01-thien-phong-kiem.md:28` | Vòng lặp vũ khí chỉ tạo cạnh từ `origin_event` và `owners`. WPN-D01: "events: [EVT-008, EVT-009, EVT-013, EVT-019, EVT-023, EVT-102, EVT-118, EVT-122, EVT-129]" nhưng Trọng tâm WPN-D01 hiện "Sự kiện tham gia · 2" | Lịch sử thần binh trên sơ đồ ít hơn tài liệu gốc (57 tham chiếu event, 36 tham chiếu chương bị rơi); không luật nào kiểm `weapon.events` ↔ `participants` | Tạo cạnh từ `weapon.events/chapters`; thêm luật bất đối xứng |
| 10.3 | Lọc theo loại và theo thời kỳ (§14.2) chỉ có một phần; còn mã chết của bộ lọc chương | Trung bình | `story-map.template.html:195, 571, 577` | :195 chỉ có nút "Tiền sử & trước truyện", "Nhân vật", "Đường nhân quả" ở góc nhìn Cốt truyện; :571 "let chapterSet=null; function computeChapterSet(){}"; :577 tham chiếu `state.chapter` không được gán ở đâu | Không chọn riêng được Loạn Kỷ/Tông Môn Kỷ…; không có bộ lọc loại toàn cục; tab Dòng thời gian không lọc được | Thêm lọc kỷ/chương/loại dùng chung cho các góc nhìn và tab Dòng thời gian; xóa mã chết |
| 10.4 | Góc nhìn Thế lực thiếu D12; cờ `custody`/`anomaly` bị rơi nên Giáo hiện là "Thế lực sở hữu" D06/D10 | Trung bình | `story-map.template.html:148, 229`; `build-map.mjs:348` | :148 "E.forEach(e=>{ if(e.type==='owns') clusterOf.set(e.t,e.s); });" → D12 gom vào LOC-20, không có hub. :229 "case 'owns': … label:'Thế lực sở hữu'". build-map:348 tạo cạnh `owns`/`holds` chỉ kèm năm, không kèm cờ | Sơ đồ nói Giáo sở hữu D06/D10 trong khi WPN-D06/D10 ghi `anomaly` "chiếm giữ, không nhận chủ được"; CHR-202 `custody: true` hiện như người cầm | Đưa cờ vào cạnh; nhãn "Chiếm giữ / Bất thường / Thất lạc"; gom owner không phải SEC/FAC vào nhóm riêng |
| 10.5 | build-map tuyên bố kiểm rộng hơn thực tế | Trung bình | `README.md` §5; `build-map.mjs:179–183, 312, 397–417, 444` | README §5: "sở hữu thần binh", "**độc quyền Nguyên Cốt ở mọi mốc năm**", "hồn hoàn theo năm … đọc từ bảng hồn kỹ, bảng cảnh giới theo chương". Mã: :312 "for (const w of arr(d.divine_weapons)) edge(s.id, w, 'owns', 'sở hữu');" (không đối chiếu); :179–183 REALM_AGE chỉ xét `realm_end`; RING_YEAR chỉ lấy năm 4 chữ số ở cột Nguồn (8/145 vòng so được; vòng của CHR-001…003 không ghi năm); :444 "if (!cand.length) continue;" | Tiêm lỗi trên bản copy: bảng chương "Cuối CH-10 / R6-T1" khác `realm_end`, tụt R4-T1 → R2-T5 không lý do, `sect_history.from` trước năm sinh, SEC giữ 2 cốt qua `divine_weapons` – đều **0 lỗi**. Đây là lý do các mục 2.2, 2.3 lọt | Thêm: bảng theo chương ↔ `realm_end` và đơn điệu; `sect_history.from ≥ born`; `SEC.divine_weapons` ↔ owners; cảnh báo khi vòng không xác định được năm; TANUOC báo cốt không có người giữ. Hoặc thu hẹp câu chữ README §5 |
| 10.6 | Lỗi hiển thị và nhãn nhỏ | Thấp | `story-map.template.html:232, 239, 385, 422, 593, 158, 162` | :232 "case 'appears': return ct==='chapter'?catG('app','Nhân vật')" (tông xuất hiện trong chương bị gọi là "Nhân vật"); :239 `related` dùng chung key cho sự kiện thế giới và tiền sử; :422 biến `k` tính rồi bỏ, nhãn quan hệ sai chiều khi rê chuột; :385 chỉ vẽ quan hệ phe `\|score\| >= 40` mà không chú thích; `DESC` :593 thiếu 13 mã (RING_YEAR, REL_DIR, TANUOC_ATTUNE, DOCS_STALE…); :158 "10 chương", :162 `center:'CHR-001'` viết cứng; cạnh `holds` sinh hai lần (từ nhân vật và từ thần binh) làm phồng số liên kết | Không sai dữ liệu nguồn nhưng gây đọc nhầm | Sửa nhãn, dùng `KIND_VI[k]`, chú thích ngưỡng, bổ sung DESC, lấy hằng số từ dữ liệu, khử cạnh trùng |

### Tiêu chí 11 – Khả năng mở rộng nội dung trong tương lai

| ID | Vấn đề | Mức | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất |
|---|---|---|---|---|---|---|
| 11.1 | Trigger WE-01 loại trừ pha "bình thường" nhưng tần suất lại cho tỉ lệ "bình thường"; thiếu Mạch Triều | Trung bình | `side-stories/world-events/WE-01-bi-canh-xuat-hien.md:6, 7`; `WE-11:34` | trigger: "Pha Hồn Triều khác 'bình thường', HOẶC Linh Mạch / tàn tích cổ bị đánh thức…"; frequency: "Bình thường 2%/tick toàn đại lục"; WE-11: Mạch Triều "WE-01 bí cảnh Tiểu/Trung tăng tần suất" | Sau 2003 thế giới ở pha bình thường tới ~HL 2999; đọc theo trigger thì nguồn bí cảnh chính tắt trong toàn bộ Tân Ước Kỷ | Thêm "HOẶC Mạch Triều" và "HOẶC nền 2%/tick" vào trigger |
| 11.2 | Hai bộ điều kiện phản bội cho cùng một hệ thống | Trung bình | `WE-09-phan-boi.md:6, 23`; `player-progression/disciple-management.md:106, 165` | WE-09: "Trung thành < 20 VÀ (Tham vọng ≥ 70 HOẶC bị thế lực đối địch mua chuộc HOẶC …)". disciple-management: "Trung thành < 20 **và** Tham vọng ≥ 70 **và** một sự kiện châm ngòi". Trưởng lão: WE-09 "Trung thành < 20 + bị mua chuộc" – disciple-management "Quan hệ với tông chủ < −30 và Tham vọng ≥ 70" | §12.14 (không tạo hệ thống trùng chức năng); tần suất phản bội khác nhau tùy đọc file nào | WE-09 trỏ về disciple-management §5, §7.3 |
| 11.3 | Hai bộ quy tắc hộ pháp đột phá | Thấp | `WE-08:26`; `sect-development.md:96–97`; `soul-rings.md:35` | WE-08: "Trưởng lão hộ pháp (cao hơn ≥ 1 đại cảnh giới) + trận pháp hộ pháp / −5 mỗi loại"; sect-development: "Trưởng lão Hộ Pháp R7+ có mặt / +10% giới hạn hấp thụ", "Hộ Pháp Đường / −2% tỉ lệ thất bại mỗi cấp, tối đa −10%" | Điều kiện và hiệu ứng khác nhau, không nói có cộng dồn | Một nguồn (sect-development §6), WE-08 trỏ về |
| 11.4 | Tần suất WE-04 không khớp phân bố phẩm võ hồn / Hồn Căn | Thấp | `WE-04:6, 7`; `martial-souls.md:22–24, 36–38` | trigger "Thượng phẩm trở lên KÈM Hồn Căn Ưu trở lên"; frequency "~0,3% số trẻ thức tỉnh". martial-souls: Thượng+ ≈ 15%, Ưu+ = 15% | 15% × 15% ≈ 2,25%, gấp ~7,5 lần | Siết trigger (Cực phẩm hoặc Tuyệt+) hoặc sửa tỉ lệ |
| 11.5 | Thuật ngữ và tham chiếu lệch trong world-events | Thấp | `WE-08:24, 49, 50`; `WE-09:22, 45, 52`; `WE-10:29, 57`; `WE-11:55`; `WE-12:29`; `WE-07:28, 42`; `sect-switching.md:36` vs `world-events/README.md:120` | "Hồn Căn / Thường +5" (danh mục: Phàm); "Đột phá R9 (Phong Hào)" (thế giới dùng Hồn Danh); "Nhân hậu", "Nghiêm khắc", "Truy cầu chân lý", "Phản nghịch / Tự do" không có trong danh mục đặc điểm/mục tiêu; "[sect-switching §3]" cho Phế Pháp (đúng là §2); "[sect-development §2]" (đúng §1.1); "hòa ước đặt về tối đa −19" vs faction-relationships "tối thiểu −19"; "≥ 40 … tức Hữu hảo" (Hữu hảo bắt đầu từ 20); "Danh vọng chung" dùng cho hai khái niệm | §12.14, §13 | Chuẩn hóa theo danh mục và sửa link |

---

## 3. Đánh giá theo từng tiêu chí

| # | Tiêu chí | Điểm /10 | Nhận xét |
|---|---|---|---|
| 1 | Logic thế giới | 7,5 | Luật lõi (Hồn Triều, Hồi Quy, phá dễ hơn xây, bốn con đường nhận chủ) chặt và đã giải quyết được nút D12 mà v2 coi là nghiêm trọng. Còn sót một ký ức 1003 trái luật (1.1), hai khoảng trống thủ tục (Mặc Uyên 1.2, D12 sau Tân Ước 1.3) |
| 2 | Nhất quán cảnh giới | 7 | Công thức UL, bảng tuổi – tầng, hồn hoàn trước R(k+1) đều khớp khi kiểm số học. Lỗi nằm ở hai file luật mâu thuẫn (2.1), các mốc phụ trong story-timeline/ghi chú cân bằng (2.2, 2.3) và ngưỡng chức vụ của đệ tử (2.4) – phần build-map không đọc |
| 3 | Cân bằng tông môn | 8 | Không còn tông độc quyền; giá mượn, hình phạt rời tông đã về thang chung; quan hệ đối xứng. Chỉ còn lệch nhỏ |
| 4 | Cân bằng thần binh | 8,5 | Một nguồn số liệu (`kit`), tiêu chí biên độ và kiểm chéo, `--candidate` có mẫu đạt/trượt hoạt động. Giới hạn: mô hình trừu tượng do chính nhóm viết hiệu chỉnh (4 hằng số còn lại có bảng lý do); (f) đơn lẻ không bắt được thiết kế dồn công, cần cả bộ (a)–(g) – đã được áp |
| 5 | Chuyển tông | 7 | Mô hình ba lớp và ví dụ số đúng tinh thần §9. Thang chức vụ ba nơi ba số (5.1), một vòng khai thác Ấn (5.2) và hai luật mâu thuẫn (5.4, 5.5) |
| 6 | Lập tông | 6,5 | Lộ trình tới Đại Tông khả thi và khớp world-time; Thánh Tông bị khóa bởi vòng phụ thuộc (6.1); điều kiện danh vọng lập tông chưa định nghĩa (6.2) |
| 7 | Chất lượng nhân vật | 8 | Mọi hồ sơ có đủ 20 mục và tuyến riêng; NPC Phùng chưởng quầy, Hà Bà đã có lựa chọn và hệ quả. Còn cảnh chết của Vô Tướng hai phiên bản và nhiều lệch chi tiết nhỏ |
| 8 | Liên kết tuyến truyện | 7 | Các tuyến hội tụ ở CH-10 có chủ đích; chiều quan hệ đã sạch. Lỗi đếm "chín cốt" lặp ở ba chương (8.1) |
| 9 | Logic sự kiện | 7,5 | Script: mọi cause/effect tồn tại, đối xứng, đúng thứ tự thời gian; chương ↔ sự kiện ↔ địa điểm khớp. Còn mốc Giáo chiếm Di Chỉ (9.1) và thiếu người tham gia ở hai sự kiện CH-09 |
| 10 | Sơ đồ HTML | 7 | Sinh từ nguồn, khớp dữ liệu, chạy được, tìm kiếm và theo dõi tốt. Thiếu hiển thị sự kiện đa tuyến, lịch sử thần binh, bộ lọc kỷ/loại; công cụ kiểm hẹp hơn README nói |
| 11 | Khả năng mở rộng | 7,5 | 12 WE có chống khai thác, Mạch Triều thay chu kỳ dài, Ngụy Thần có kiểm. Còn trigger WE-01 và các bộ quy tắc song song (11.1, 11.2) |

---

## 4. Điểm mạnh

- **Nút D12 được gỡ đúng cách:** con đường 4 nhất quán giữa `divine-weapons §1.1–§1.2`, CH-09, CH-10, WPN-D12, CHR-001, CHR-201, FAC-02, story-overview, story-timeline, weapon-holders-canon: bắt đầu 2000.11 ở rìa Vực, Vô Tướng chủ trì, vết khuyết làm vật dẫn, chín sau 4 tháng (trong khung 3–6), Tần Mặc chạm trước vì xích đã bị cắt, đồng nhịp tính từ lúc nghi thức bắt đầu (`attune: "2000-11"`). Luật khóa chỉ thêm một mệnh đề có lý do.
- **"Phá dễ hơn xây"** trở thành cơ chế dẫn truyện thật: giải thích vì sao Giáo giữ D06/D10, vì sao trưởng bối phải trao cốt, vì sao 1003 thất bại.
- **Công cụ cân bằng trưởng thành:** một nguồn số liệu, bảng sinh tự động, `DOCS_STALE`, tiêu chí biên độ (e)(f) và kiểm chéo (g); mô phỏng mở rộng xuống Linh/Bảo/Thánh; tệp mẫu trượt minh họa đúng loại thiết kế cần chặn.
- **Dữ liệu cơ học sạch:** tuổi = 1998 − năm sinh cho mọi nhân vật người; `events` ↔ `participants`, `chapters` ↔ `characters` đối xứng 100%; quan hệ tông đối xứng cả `kind` lẫn `score`; owners thần binh khớp `weapons` của nhân vật; năm hồn hoàn 7/8 của các tông chủ đúng luật.
- **Số học gameplay đúng:** bảng UL, tuổi vào R2…R9, thời gian lên R6 sau CH-10, ví dụ chuyển tông (−8,9% / 0% / đủ bộ sau ~3 tháng), quy đổi giờ chơi ↔ tick ↔ Niên Lịch đều tính lại khớp.
- **Chống khai thác** có ở cả 12 WE với cooldown, trần lợi ích và cờ `player_caused`.

---

## 5. Đối chiếu với review v2

### 5.1. Trạng thái 54 vấn đề của v2

| ID v2 | Vấn đề (v2) | Trạng thái | Căn cứ |
|---|---|---|---|
| 0.1 | Thuật ngữ "mảnh xương / mảnh Nguyên Tâm" | Đã giải quyết | Chỉ còn ở `world-rules:70`, `WPN-D12:52` với nghĩa phủ định (tia, không phải mảnh) |
| 0.2 | Câu khuôn Tân Ước lặp | Đã giải quyết | §13 các CHR-30x dẫn link `divine-weapons §1.2` |
| 0.3 | Frontmatter không thống nhất | Đã giải quyết | CHR-311 `gender: nam`, `soul: null`; CHR-205, 801 `soul: null` |
| 0.4 | NPC "công cụ" | Đã giải quyết | CHR-601, CHR-603 có mục tiêu, lựa chọn, hệ quả gameplay |
| 1.1 | D12 ngoài bốn con đường (Nghiêm trọng) | Đã giải quyết | Con đường 4 hợp lệ, nhất quán 10 file. Phát sinh hai điểm phụ: 1.3, 1.4 |
| 1.2 | Kiếp Hoàn Nguyên 1003 trái "phá dễ hơn xây" | Giải quyết một phần | Luật và world-history, CHR-703 §8, WPN-D12 đã sửa; CH-03:49 và CHR-703:55 còn "mười hai" → **1.1 (hồi quy)** |
| 1.3 | "Nguồn Phá Áp duy nhất" | Đã giải quyết | CH-10 lời Mạnh Hàn Sương đổi động cơ; không còn cụm từ ngoài CHANGELOG |
| 1.4 | Ghế người dẫn cho hậu duệ Thái Hằng | Đã giải quyết | `faction-relationships §4` không còn; CH-10 "luân phiên" |
| 1.5 | Bạch Uyên "đại diện Thú Đình" | Giải quyết một phần | Đã bỏ "đại diện"; còn "Thú Đình lần đầu nhận/chạm Cốt" → **0.1 (hồi quy)** |
| 1.6 | Tuổi Thương Ngô / giới hạn tuổi | Giải quyết một phần | world-rules:15 và CHR-311 đã sửa; FAC-03:45 còn "30 000" → **0.3 (hồi quy)** |
| 1.7 | Dòng truyền thừa đứt; Hội giữ hai cốt | Đã giải quyết | `divine-weapons §5.1.3` (Hội giữ hộ), `WE-05 §3` (thủ tục, hạn 10 năm) |
| 1.8 | Tiêu Liệt nhận D10 không nêu con đường | Đã giải quyết | CHR-704, WPN-D10: di mệnh (con đường 2) |
| 1.9 | "Thuốc giải mọi loại Hồn Phệ" | Đã giải quyết | Hồi Hồn Đan có giới hạn, `soul-rings §6.4` |
| 1.10 | CHANGELOG mô tả D03 "duy nhất" | Đã giải quyết | Đính chính nằm trong dòng v1.5 (mục 1.10) |
| 2.1 | Hồn hoàn sau năm lên R9 | Đã giải quyết | CHR-302, 306, 308 dời năm; subagent B kiểm khớp |
| 2.2 | Tiểu Mãn tiến hóa ở R2 | Đã giải quyết | Chỉ nứt ở EVT-118, tiến hóa 1999.09. Còn "thăng nội môn khi R2" → 2.4 |
| 2.3 | Nhân vật chính R5 cuối CH-10 | Đã giải quyết | world-time §6, sect-founding §9 tính lại, kiểm số học khớp |
| 2.4 | WE-08 Mạnh Kình / thoái triều | Đã giải quyết | WE-08:55 R5-T3, Mạch Triều |
| 2.5 | Dưỡng Hoàn sai đối tượng | Đã giải quyết | CHR-703 săn; CHR-604 Tang Linh Thụ |
| 2.6 | CHR-106 ở CH-01 | Đã giải quyết | Ghi rõ tụt tạm R7-T3; `realm_drop_reason` EVT-127 |
| 3.1 | Tông khí SEC-06…09 | Đã giải quyết | Có giá mượn; mô tả CHANGELOG lệch → 0.4 |
| 3.2 | Phạt rời tông quá nặng | Đã giải quyết | SEC-03 nợ quân tịch, SEC-04 Hỏa Cấm 2 năm |
| 3.3 | `war` trong ma trận đầu game | Đã giải quyết | `enemy` ở 1998.03; lệch tháng EVT-115 → 9.3 |
| 3.4 | Ngưỡng danh vọng WE-07 không đạt được | Đã giải quyết | "≥ 40" trên thang −100…+100 (nhãn "Hữu hảo" lệch → 11.5). Vấn đề cùng loại ở sect-founding → 6.2 (mới) |
| 4.1 | Tiêu chí chỉ xếp hạng | Đã giải quyết | (e)(f)(g); 12/12 đạt |
| 4.2 | Ngụy Thần chỉ có điều kiện cần | Đã giải quyết | `--candidate`, mẫu đạt/trượt, power-balance §3.8 |
| 4.3 | Tham số đặt tay | Đã giải quyết | `contractF` thay bằng `avail`; 4 hằng số còn lại có bảng lý do |
| 4.4 | Văn bản kỹ năng lệch §4 | Đã giải quyết | Sinh từ `kit`; `--check-docs` khớp |
| 4.5 | Thánh khí chi phí cố định 10% | Đã giải quyết | Chi phí = giá trị đặc năng, `--tier` mô phỏng 11/11 |
| 5.1 | SEC-02 "phế tu vi" | Đã giải quyết | Phế bí truyền Lớp 2 + trục xuất |
| 5.2 | Linh thú khi Xuất Sư | Đã giải quyết | Luật độ gắn bó ≥ 70 ở sect-switching §8 |
| 5.3 | Đếm sai người giữ cốt | Đã giải quyết | "Ba nhân vật". Cùng câu đó mâu thuẫn quy tắc rời tông → 5.4 (mới) |
| 6.1 | Máy chủ chung nhịp quá nhanh | Giải quyết một phần | Hai lịch Tick / Niên Lịch; chưa nói NPC có tên tu luyện theo lịch nào → 6.4 |
| 7.1 | Mẹ Chiêu Nguyệt hai tên | Đã giải quyết | Không còn "Diệp Lan Nhân" |
| 7.2 | Tranh giết thủ vệ | Đã giải quyết | CHR-204 khớp CH-01, SEC-02 |
| 7.3 | Trình Dĩ lộ lúc nào | Đã giải quyết | 2000 (CH-08) thống nhất |
| 7.4 | Số Tế Tự | Đã giải quyết | CHR-406: năm Tế Tự đương nhiệm |
| 7.5 | Năm Nhạc Linh bái sư | Đã giải quyết | 1995 kèm cặp / 1998 thân truyền |
| 7.6 | Năm Âu Dã Bình nhận Phó Viêm | Đã giải quyết | 1993 |
| 7.7 | Khâu Bá kể hay Hà Bà đoán | Đã giải quyết | CHR-108 sửa |
| 8.1 | Biến thể Hạ Hầu Trấn tự cầm D02 | Đã giải quyết | Trao cho Sa Lâm (CH-10 §7, CHR-302 §20) |
| 8.2 | Chiều `kind` | Đã giải quyết | Luật REL_DIR mới; tiêm lỗi bắt được |
| 8.3 | Thiếu người tham gia | Giải quyết một phần | EVT-123, EVT-128 đã bổ sung; EVT-126, EVT-127 còn thiếu → 9.2 |
| 8.4 | Kinh Hồng đánh Thiên Hành | Đã giải quyết | CHR-203, CH-06, SEC-01 thống nhất |
| 9.1 | Cửu Trọng Cấm Trận hai cách | Đã giải quyết | Ba lớp, khớp CH-08, WPN-D03, các CHR |
| 9.2 | Tháng trao D10 | Giải quyết một phần | D10 và §13 đã 2001.02; §18 của CHR-304/307/309 còn "2001.03 trao" → **0.2 (hồi quy)** |
| 9.3 | Thời điểm trao D01 | Đã giải quyết | EVT-119 |
| 9.4 | Lý do Huyền Thuẫn mất D12 | Đã giải quyết | CH-07 lời Bàn Vân khớp canon |
| 9.5 | Số người Kiếm Các chết | Giải quyết một phần | CH-03:38, CHR-203, SEC-01 đúng; CH-03:59 và story-timeline:40 còn "2 đệ tử" → 9.6 |
| 9.6 | "Ba mươi năm không rời vỏ" | Đã giải quyết | CH-10 Xích Nham Ma Đao mang về từ Tranh |
| 10.1 | build-map không kiểm phần lớn lỗi | Giải quyết một phần | Thêm RING_YEAR, REL_DIR, TANUOC_ATTUNE, DOCS_STALE; vẫn không đọc bảng cảnh giới theo chương, `divine_weapons`, `sect_history` → 10.5 |
| 10.2 | Bảng sinh rơi cờ custody/anomaly | Giải quyết một phần | `weapon-ownership.md` có cột Trạng thái; sơ đồ HTML vẫn rơi cờ → 10.4 |
| 11.1 | Sáu WE thiếu chống khai thác | Đã giải quyết | WE-01…09 có mục "Chống khai thác" |
| 11.2 | Ba nguồn số liệu thần binh | Đã giải quyết | Một nguồn `kit`, `lib/frontmatter.mjs` dùng chung |

**Thống kê:** Đã giải quyết **45** · Giải quyết một phần **9** · Còn tồn tại **0** (trên 54 vấn đề của v2). Trong 9 mục giải quyết một phần, 4 mục để lại hồi quy (1.2 → 1.1, 1.5 → 0.1, 1.6 → 0.3, 9.2 → 0.2).

### 5.2. Vấn đề v1 mà v2 ghi "Còn tồn tại"
| ID v1 | Trạng thái hiện tại | Căn cứ |
|---|---|---|
| 1.7 WE-11 Đại triều 1720 | Còn tồn tại | → 1.7 |
| 1.9 "2 400 năm" (v2 ghi Đã giải quyết) | **Còn tồn tại** – v2 đánh giá nhầm | CH-05:55 "hèn nhát 2 400 năm" → 8.9 |
| 2.6 Âu Dã Bình vòng 3 | Còn tồn tại | → 2.6 (kiểm lại bằng bảng tương thích: không hấp thụ được) |
| 2.10 Vòng 8 Mặc Vô Cực | Còn tồn tại | → 2.9 |
| 8.8 Kiếm – Đao trôi về thù | Còn tồn tại (dạng khác) | Gốc −40 vs −10 → 8.5 |
| 9.6 EVT-123 có WPN-D10 | Còn tồn tại | → 9.7 |
| 2.12, 3.5–3.8, 4.6, 4.8, 5.3, 7.7, 9.5, 10.3, 11.1 | Chưa đánh giá lại | Không nằm trong 54 vấn đề của v2 và review này không kiểm lại đủ để kết luận là vấn đề thật (một số là ý kiến thiết kế); xem §7 |

### 5.3. Hồi quy do lần sửa v1.5–v1.5.3
| ID | Nguồn gốc |
|---|---|
| 1.1 | v1.5 mục 1.2 ("đảo chiều không trọn vì thiếu D12") không rà ký ức CH-03 và mô tả CHR-703 |
| 0.1 | v1.5 mục 1.5 bỏ "Thú Đình nhận Cốt" chưa lan sang CHR-205, CHR-106, CH-10 §11 |
| 0.2 | v1.5 mục 9.2 sửa §13 nhưng bỏ sót §18 của CHR-304/307/309 |
| 0.3 | v1.5 mục 1.6 sửa world-rules nhưng không rà FAC-03 |
| 7.2 | v1.5 bổ sung lời giải "vì sao chờ tới 2000.11" (CHR-201:105) nhưng lời giải trái với hành động của Giáo năm 1998 |
| 1.4 | v1.5 khẳng định D12 "không thế lực nào đứng tên" nhưng bảng WPN-D12 §1 vẫn ghi SEC-06 là "Thế lực sở hữu" |
| 10.3 | v1.5.3 bỏ góc nhìn Toàn cảnh, để lại mã chết bộ lọc chương; lọc kỷ chỉ còn một nút |

Không phát hiện hồi quy trong phần cân bằng v1.5.2: tiêu chí (e)(f)(g), `--candidate`, các luật khóa sửa tối thiểu ở power-balance §2, §3.7, §3.8, §4 và divine-weapons §6 nhất quán với nhau và với dữ liệu.

---

## 6. Gợi ý không bắt buộc

(Không đánh số, không tính vào tổng số vấn đề.)

- Viết một script "rà câu chữ sau khi sửa luật": khi CHANGELOG ghi bỏ một cụm (ví dụ "Thú Đình lần đầu", "2001.03 trao", "chín cốt"), grep toàn bộ `story/` và liệt kê chỗ còn sót. Phần lớn hồi quy ở §5.3 thuộc loại này.
- Cho phép cột Nguồn của bảng hồn kỹ ghi `CH-xx` để RING_YEAR lấy năm từ `period` của chương, giúp luật này bao phủ nhân vật chính.
- Thêm vào CH-09 hoặc CHR-201 một dòng giải thích vì sao liên minh đợi tới 10/2 mới trao cốt dù biết điều kiện 30 ngày từ 2000.09 (ví dụ: tông chủ cần cốt để giữ các mặt trận trong mùa dâng triều). Không phải mâu thuẫn, nhưng người chơi dễ hỏi.
- Trong `--candidate`, in thêm cảnh báo khi điểm tổng hợp đạt (f) nhưng trượt (a)/(e), để người thiết kế hiểu vì sao "trung bình 101" vẫn bị loại.
- Sơ đồ: thêm chế độ "dòng đời thần binh" (chủ sở hữu theo năm, trạng thái Chiếm giữ/Bất thường/Nhận chủ) – dữ liệu đã có trong `weapon-ownership.md`.

---

## 7. Những gì chưa kiểm được và lý do

- **Thao tác chuột thật trên sơ đồ** (kéo thả, double-click, cảm ứng): chỉ đọc mã và gọi hàm qua Chrome DevTools Protocol. Chưa thử trình duyệt khác Chrome. Không có bản HTML trước v1.5.3 để so chính xác góc nhìn Toàn cảnh đã có những gì; nhận định 10.1, 10.3 dựa trên bản hiện tại.
- **Mô hình mô phỏng:** đọc mã tiêu chí, hằng số và hàm `checkCandidate`/`checkProfile`, chạy các tệp mẫu; không kiểm độc lập tính đúng của từng giá trị trong bảng hiệu ứng `V` (đó là thiết kế, không có nguồn đối chiếu).
- **Khoảng cách địa lý** (100 dặm giữa trại, Di Chỉ và Vực): world-map không có số liệu khoảng cách để kiểm.
- **Lịch ngày cụ thể** (ví dụ "33 ngày" từ 10/2 tới 15/3 giả định tháng 2 có 28 ngày): world-time không định nghĩa độ dài tháng HL.
- **Danh mục MS-01…46** của martial-souls: chỉ đọc lướt, đối chiếu khi nhân vật trích.
- **Các mục v1 "Còn tồn tại" theo v2** liệt kê ở §5.2 dòng cuối (Sa Lâm lệnh "giết cả hai", SEC-04 dồn lợi thế, bí truyền giảm nhược điểm cốt của tông, FAC-01 quyền lực kép, pháp bảo 40% ngân sách, AI thế lực thiếu trọng số, HTML không hỗ trợ cảm ứng…): chưa đánh giá lại; một số là lựa chọn thiết kế cần người dùng quyết.
- **Phát hiện của subagent đã loại hoặc hạ mức sau khi kiểm lại:** "Khai Hồn muộn không giải thích" (world-rules ghi "thường 6 tuổi", không phải luật cứng – loại); "trưởng lão R6 trái ngưỡng R7" (disciple-management cho phép R6+, nên gộp vào 5.1 như mâu thuẫn thang chứ không phải lỗi nhân vật); "quan hệ tông mới ↔ tông cũ hai bộ số" (sect-switching và WE-06 nói về hai tình huống khác nhau – loại); "Tranh/Liệt, Ách hồi phục" và "Vô Tướng thọ còn ~9 năm nếu tu tiếp" (không đủ căn cứ là mâu thuẫn – loại); các lỗi nhãn sơ đồ hạ xuống Thấp vì không sai dữ liệu nguồn.
- File có thể đã thay đổi trong lúc review do được sửa song song (đã ghi ở §1.2).
