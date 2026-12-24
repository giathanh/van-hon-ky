# Kiểm cuối P0 – P1 (CHANGELOG 1.13, 1.14, 1.14.1)

Người kiểm: Story Reviewer độc lập · Ngày: 2026-12-24 · `verify.sh --no-build`: ĐẠT (build-map 0 lỗi; balance-sim 12/12; `--check-docs` khớp; canon-lint 0 chỗ còn cách viết cũ).

## 1. Tóm tắt
- Đã kiểm **23 thay đổi** (C01 – C23) trong ba dòng CHANGELOG `1.13`, `1.14` và `1.14.1`. Riêng C16 gồm sáu file WPN-D.
- Cách chia việc: hai agent con (general-purpose) chạy song song trong cùng một lượt, chỉ đọc.
  - (a) C03 – C15: bảng phân bố Nguyên Cốt và §1.2 ở `systems/divine-weapons.md`, `sect-development` §6.2, chú thích `balance-sim.mjs`, cụm ngưỡng «từ … trở lên».
  - (b) C01, C02, C16 – C23: các file WPN-D, CHR-311, CHR-106 và phần 1.13.
  - Sau đó tôi tự kiểm lại mọi phát hiện bằng trích nguyên văn.
- Số vấn đề:

| Mức độ | Số vấn đề |
|---|---|
| Nghiêm trọng | 0 |
| Cao | 0 |
| Trung bình | 1 |
| Thấp | 1 |

## 2. Bảng vấn đề

| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |
|---|---|---|---|---|---|---|---|
| P1-01 | Sửa thiếu chỗ. WPN-D11 và canon C99 nay ghi năm 1003 – 1005 không thế lực nào giữ liêm, Mặc Uyên giữ với tư cách cá nhân. Nhưng mục Thần binh của FAC-02 vẫn ghi liêm thuộc Giáo từ 1003, trong khi Giáo lập năm 1005. | Trung bình | Sửa thiếu chỗ; mâu thuẫn với canon §1 C99 | Chủ D11 giai đoạn 1003 – 1005 (C17) | `story/factions/FAC-02-hoan-nguyen-giao.md:100` ↔ `story/weapons/divine/WPN-D11-diet-hon-liem.md:44`, `:58`; `story/reviews/canon-decisions.md:113` (C99); `story/systems/divine-weapons.md:153` | FAC-02:100 «Nguyên Cốt của Thái Hằng Tông, nằm trong tay Giáo từ HL 1003.» ↔ WPN-D11:58 «từ 1003 tới 1005 liêm chỉ thuộc Mặc Uyên với tư cách cá nhân; Hoàn Nguyên Giáo giữ từ 1005» ↔ C99 «Không thế lực nào; Mặc Uyên giữ với tư cách cá nhân (di mệnh thầy) tới khi lập FAC-02 năm 1005 (EVT-016)» | Sửa `story/factions/FAC-02-hoan-nguyen-giao.md:100` thành: «Nguyên Cốt của Thái Hằng Tông; Mặc Uyên giữ với tư cách cá nhân từ HL 1003, thuộc Giáo từ khi lập giáo năm 1005 ([EVT-016](../world/timeline.md)).» Có thể bổ sung regex của C99 để bắt `trong tay Giáo từ HL 1003`. Đã grep toàn `story/`: không còn chỗ nào khác gán D11 cho Giáo từ 1003. |
| P0-01 | Ba dòng mới ở §6.2 (Biến dị +5, tương thích 60 – 74% +10, Thanh Tâm Quyết −5) làm tổng tỉ lệ thất bại cao nhất vượt 100%. Bảng chỉ có sàn 5%, không có trần. Trước khi sửa, tổng cao nhất là 40 + 5 + 25 + 20 = 90%; sau khi sửa là 40 + 5 + 5 + 10 + 25 + 20 = 105%. | Thấp | Số học bảng; lộ ra trực tiếp từ C07 | `sect-development` §6.2 (C07) | `story/player-progression/sect-development.md:107`, `:110` – `:113`, `:118`, `:120`; `story/systems/cultivation-realms.md:191` | sect-development:107 «Điều chỉnh tính bằng điểm phần trăm, cộng dồn, sàn 5%.» · :118 «+5 mỗi 10% vượt (trong trần +50%)» · :120 «Bị phá ngang giữa chừng \| +20» · cultivation-realms:191 «Tỉ lệ thất bại cơ bản: 10% ở R2 → 40% ở R9.» | Sửa `story/player-progression/sect-development.md:107` thành: «Điều chỉnh tính bằng điểm phần trăm, cộng dồn, sàn 5%, trần 100% (từ 100% trở lên là thất bại chắc chắn).» |

## 3. Kết quả theo từng thay đổi

| # | CHANGELOG | Thay đổi | File : dòng đã kiểm | Kết quả |
|---|---|---|---|---|
| C01 | 1.13 | Note `owners` của Mặc Sơ: giữ nghi thức Thập Nhị Cộng Minh, làm nghi thức nhận chủ cho mười một người giữ cốt năm HL 0 | WPN-D11:22, :51 ↔ world-history:54 – 55, divine-weapons:23, C93, C95, weapon-ownership:125 | Ổn |
| C02 | 1.13 | CHR-106: «tự tai nghe thấy nó» → «nhịp ấy» | CHR-106:109 | Ổn |
| C03 | 1.14 | Bảng §5 divine-weapons, dòng 1003 – 1998: tách mốc theo `owners` của D03, D08, D10, D11 | divine-weapons:153 ↔ WPN-D03:27, WPN-D08:24, :27, WPN-D10:23, :27, WPN-D11:24, :27, C96 (tổng 12 cốt) | Ổn |
| C04 | 1.14 | Dòng bất thường 1998.12 – 2001.03: Lệ Thừa Chu giữ D10; Giáo giữ 3 cốt; mốc 2000.11; D12 không tính | divine-weapons:154 ↔ `owners` D06, D10, D12, EVT-113, EVT-120, EVT-127, story-timeline:77, :87, FAC-02:113 | Ổn |
| C05 | 1.14 | Dòng 2001: «Thập Nhị Hội giữ hộ D11 và D12» | divine-weapons:155 ↔ world-rules:66 – 67, WPN-D11:28, WPN-D12:25 | Ổn |
| C06 | 1.14 | §1.2: «Giáo giữ D06 và D10 ở Thái Hằng Di Chỉ» | divine-weapons:35 ↔ chapter-10:39, story-timeline:87, :96, weapon-holders-canon:14 | Ổn |
| C07 | 1.14 | sect-development §6.2 thêm ba hệ số có link nguồn | sect-development:111 – 113 ↔ martial-souls:13, soul-rings:85, cultivation-techniques:52 | Có vấn đề (P0-01) |
| C08 | 1.14 | balance-sim: chú thích và câu in ra (`--tier`, TH_DMG, MOB_BASE) | balance-sim.mjs:44, :45, :55, :937 ↔ :265, :397, :430, power-balance:131, :153; chạy `--tier thanh` in «40–60%» | Ổn |
| C09 | 1.14 | FAC-03: các ngưỡng 10 000 / 50 000 viết theo dạng «từ … trở lên» | FAC-03:31, :48, :112, :154, :158 ↔ world-rules:56, :76, C97, cultivation-realms:170 – 175 | Ổn |
| C10 | 1.14 | world-map LOC-18: «từ 50 000 năm tu trở lên» | world-map:207 ↔ FAC-03:60, factions/README:39 | Ổn |
| C11 | 1.14 | CHR-504: ngưỡng «từ 10 000 năm trở lên» | CHR-504:71 | Ổn |
| C12 | 1.14 | CHR-405: ngưỡng «từ 10 000 năm trở lên» | CHR-405:70 | Ổn |
| C13 | 1.14 | CHR-307: ngưỡng «từ 10 000 năm trở lên» | CHR-307:82 | Ổn |
| C14 | 1.14 | CHR-311 Hồn Ngữ Vương Âm: ngưỡng 10 000 | CHR-311:100 ↔ world-rules:56 (C25) | Ổn |
| C15 | 1.14 | CHR-205: «khoảng 40 con từ 10 000 năm tu trở lên» | CHR-205:114 ↔ chapter-05:55, chapter-10:50. Grep cụm ngưỡng: không còn chỗ sót | Ổn |
| C16 | 1.14.1 | Bảng §1 «Người nhận chủ (từ 2001.02)» ở D02, D03, D04, D07, D08, D09; D06, D10 giữ 2001.03 | Sáu file WPN-D dòng 44 / 45 ↔ §3 dòng 53 – 55, `attune: "2001-02"`, C03, C98; D06:46, D10:48 | Ổn |
| C17 | 1.14.1 | WPN-D11 bảng §1 và §4: năm 1003 – 1005 không thế lực nào giữ | WPN-D11:44, :58 ↔ `owners`, timeline:22 (EVT-016), C96, C99 | Có vấn đề (P1-01) |
| C18 | 1.14.1 | WPN-D05: niên hạn Bạch Uyên ≈ 26 000 năm tu | WPN-D05:88 ↔ CHR-106:46, :57, C100 (32 000 − 2 000 − ≈ 4 000 = 26 000); ngưỡng Cộng Minh ≥ 1 000 (WPN-D05:84) | Ổn |
| C19 | 1.14.1 | CHR-106: chỗ đeo ấn (cổ tay trái / cổ chân trước bên trái); chủ ngữ «Linh Hựu» | CHR-106:93 ↔ WPN-D05:40, :47, C101, world-rules §1.4 | Ổn |
| C20 | 1.14.1 | WPN-D12: giải thích «nặng bằng mười một cốt» | WPN-D12:47 ↔ WPN-D04:79, :100, C73, world-rules:62 | Ổn |
| C21 | 1.14.1 | CHR-311: −29 500 là năm sinh, Thú Kỷ ≈ −29 000 → −8 000 | CHR-311:82 ↔ timeline:78, world-history:13, CHR-801:63; tuổi ≈ 31 500 (:50, :59), ≈ 21 500 (:64, :83) | Ổn |
| C22 | 1.14.1 | CHR-311 HL 1003: lý do không ra tay | CHR-311:85 – 86 ↔ FAC-03:57, C102, EVT-013; canon-lint sạch | Ổn |
| C23 | 1.14.1 | CHR-106: «tự tai» → «tận tai» | CHR-106:109 «…đã tận tai nghe thấy nhịp ấy.»; toàn `story/` không còn «tự tai» | Ổn |

## 4. Độ phủ

| Hạng mục | Số thay đổi |
|---|---|
| Đã kiểm | 23 / 23 |
| Chưa kiểm | 0 |

## 5. Ngoài phạm vi
- **P0, `sect-development` §6.2.** Dòng Hồn Căn ghi nguồn là martial-souls §3. Nhưng bảng ở `systems/martial-souls.md:34-41` chỉ có hệ số tu luyện, không có hệ số tỉ lệ thất bại (`sect-development.md:110`). Có sẵn từ trước, không do C07 gây ra.
- **P1 / P6, FAC-03.** Ranh giới Sứ Giả ghi «10 000 – 50 000 năm tu» (`FAC-03:72`) chồng lên mốc «≥ 50 000» của Hội đồng (`FAC-03:60`). Nên ghi «10 000 – 49 999», khớp `cultivation-realms.md:170`.
- **P6, CHR-106.** Dòng quan hệ ghi «Ôn Dư: cô thầy thuốc dám khâu vết thương cho một hồn thú 32 000 năm» (`CHR-106:102`). Lúc đó là sau CH-09, khi bà chỉ còn ≈ 26 000. Có thể đọc như một cách gọi, nhưng nên bỏ con số.
- **P6, timeline.** `world/timeline.md:114` ghi chí cực «HL 2001.02 → 2001.04», còn C03 ghi tổng động viên 2001.02 là «≥ 30 ngày trước chí cực 2001.03». Cần nói rõ một lần «chí cực» ở đây là pha hay là đỉnh.
