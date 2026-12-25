---
name: story-review-loop
description: Review và sửa bộ tài liệu worldbuilding ở docs/story/ của dự án soul-land (Vạn Hồn Ký) theo TỪNG GIAI ĐOẠN của thế giới và cốt truyện (luật nền → cổ sử → loạn kỷ → tiền truyện → chính truyện 1998/1999/2000–2001 → Tân Ước Kỷ & gameplay → công cụ), mỗi lần chạy chỉ làm một lô (hai giai đoạn nhỏ hoặc một giai đoạn lớn) rồi dừng: review độc lập song song các giai đoạn trong lô → sửa trọn cụm sự thật (agent Sonnet) → kiểm → review thu hẹp các chỗ đã sửa → khóa; vấn đề Thấp cũng sửa ngay trong lần chạy (không dồn tới nghiệm thu), cuối cùng review toàn bộ để nghiệm thu. Dùng skill này mỗi khi người dùng muốn chạy review độc lập, review lại, sửa các vấn đề trong story-review.md hoặc review giai đoạn, "giải quyết toàn bộ vấn đề", "sửa tới khi sạch", "review rồi sửa", "chạy vòng/giai đoạn tiếp", hoặc hỏi tiến độ review/sửa – kể cả khi họ không nói chữ "skill". Không dùng cho việc chỉ sửa một lỗi nhỏ đã chỉ rõ file.
---

# Story review loop (theo giai đoạn)

Bộ tài liệu `docs/story/` được kiểm theo 11 tiêu chí của Giai đoạn 6 trong `docs/soul-land-worldbuilder.md`. Người dùng muốn Claude **tự quyết, không hỏi lại**: chọn phương án tối ưu, giữ thế giới gốc, rồi làm. Luật và cốt truyện của giai đoạn đã khóa là chuẩn, giai đoạn sau phải theo. Nếu thật sự không còn cách nào ngoài đổi chúng: chọn thay đổi nhỏ nhất, ghi lý do vào CHANGELOG, rồi làm tiếp.

## Vì sao làm theo giai đoạn

Ba vòng review toàn bộ (v1: 72 vấn đề → v2: 54 → v3: 78) không hội tụ. Đọc lại cả ba bản cho thấy năm nguyên nhân, mỗi nguyên nhân có một cơ chế chặn trong skill này:

| Hiện tượng qua v1–v3 | Nguyên nhân | Cơ chế chặn |
|---|---|---|
| Mỗi vòng "phát hiện mới" hàng chục lỗi ở chỗ vòng trước chưa đọc (v2 không đọc trọn CH-01…09; v3 thêm 38 lỗi Thấp) | Review toàn bộ ~1,5 MB nên reviewer **lấy mẫu**; mỗi vòng thấy một mẫu khác | Review từng giai đoạn trên **hồ sơ giai đoạn** (`phase-index.mjs`) liệt kê mọi file:dòng chạm giai đoạn; báo cáo phải có mục Độ phủ |
| Sửa xong vẫn còn bản cũ ở file khác: "Thú Đình nhận Cốt" 3 vòng, "2001.03 trao", "mười hai người cầm binh khí", tuổi Thương Ngô 3 vòng. v2 có 9 hồi quy, v3 có 7 | Agent sửa grep theo **cụm từ**, không theo **ý**; chia nhóm theo tiêu chí nên một sự thật trải qua nhiều nhóm; verify chỉ kiểm cơ học | Sửa theo **cụm sự thật**, một agent ôm trọn một cụm; mỗi sự thật đã chốt có dòng trong `canon-decisions.md` §1 và `canon-lint.mjs` chặn cách viết cũ quay lại |
| Vấn đề kéo dài 3 vòng không ai sửa (Âu Dã Bình vòng 3, vòng 8 Mặc Vô Cực, WE-11 1720, EVT-123 có D10) và 12 mục v1 bị bỏ quên | Mục "Còn tồn tại" chỉ nằm ở bảng đối chiếu, không vào bảng đánh số → không được giao | Mục chưa giải quyết **bắt buộc** chép lại vào bảng đánh số; tồn đọng cũ nằm ở `canon-decisions.md` §3 có giai đoạn phụ trách |
| Lời giải mới tự gây mâu thuẫn (v3 7.2 "vì sao chờ tới 2000.11" trái hành động năm 1998; v2 1.1 D12 ngoài bốn con đường) | Agent sửa chỉ nhìn một vấn đề, không thấy dòng thời gian quanh nó | Agent sửa có hồ sơ giai đoạn và canon các giai đoạn trước; phải đọc lại đoạn đã sửa trong ngữ cảnh |
| Đổi luật khóa ở v1.3 kéo theo hồi quy rải khắp các thời kỳ | Luật đổi giữa chừng khi cốt truyện đã viết trên luật cũ | Giai đoạn **P0 Luật nền** làm trước; sửa theo thứ tự thời gian (nguyên nhân trước hệ quả); đổi sự thật của giai đoạn đã khóa phải "mở lại" có kiểm soát |

## Các file

Trong skill (`SK=.claude/skills/story-review-loop`):
- `references/phases.json`: định nghĩa giai đoạn (khoảng năm, file thuộc trọn, trọng tâm). Sửa ở đây nếu muốn chia lại.
- `references/prompts.md`: mẫu lời giao việc: 1 reviewer giai đoạn, 2 agent sửa, 3 reviewer toàn bộ (F), 4 reviewer thu hẹp, 5 đoạn bổ sung cho công cụ.
- `references/fix-rules.md`: tóm tắt luật đã khóa và quy tắc làm việc cho agent sửa.
- `scripts/phase-index.mjs`: không tham số → bảng khối lượng và cỡ (lớn/nhỏ) để chia lô; `--phase Pk` lập hồ sơ giai đoạn; `--locate file:dòng`; `--map-review review.md` gán giai đoạn cho vấn đề.
- `scripts/canon-lint.mjs`: chặn cách viết cũ theo `canon-decisions.md` §1; `--test "<regex>"` để grep theo ý.
- `scripts/list-issues.mjs`: trích bảng vấn đề (theo mức độ, cụm, tiêu chí).
- `scripts/merge-changelog.mjs`: gộp ghi chú CHANGELOG và quyết định chuẩn của các agent.
- `scripts/verify.sh`: build-map, cân bằng thần binh, khớp tài liệu, canon-lint, build sơ đồ.
- `scripts/preview.mjs`: build thử sơ đồ ra file tạm.

Trong dự án (main giữ, agent sửa không ghi):
- `docs/story/reviews/phases/STATUS.md`: tiến độ từng giai đoạn. Đọc đầu tiên khi bắt đầu hoặc tiếp tục.
- `docs/story/reviews/phases/Pk-review.md`: review mới nhất của giai đoạn k; bản cũ lưu `Pk-review-r{n}.md`.
- `docs/story/reviews/canon-decisions.md`: §1 quyết định chuẩn (nguồn của canon-lint), §2 quyết định thiết kế đã chấp nhận, §3 tồn đọng chưa phân xử (phát hiện thuộc giai đoạn khác), §4 vấn đề Thấp chờ nghiệm thu.
- `docs/story/reviews/story-review.md`: review toàn bộ (bước nghiệm thu), theo đúng đường dẫn đặc tả yêu cầu.

Mọi lệnh chạy từ thư mục gốc repo, dùng đường dẫn tương đối; script `.sh` chạy bằng Bash tool (Git Bash). Đặt `SCRATCH=<scratchpad của phiên>`.

## Các giai đoạn

| ID | Giai đoạn | Phạm vi |
|---|---|---|
| P0 | Luật nền & cân bằng | world-rules, world-overview, world-map, systems/, README. Luật tự nhất quán, kit thần binh, cân bằng tông |
| P1 | Cổ sử | HL −30 000 → 999: Nguyên Linh, Diêu Quang, Cốt Tranh, rèn 12 cốt, các tông lập phái |
| P2 | Loạn kỷ | 1000 → 1859: Kiếp Hoàn Nguyên 1003, Cấm Ước, Huyết Sa 1450, Băng Kiếp 1720 |
| P3 | Tiền truyện | 1860 → 1998.02: năm sinh, hồn hoàn, cảnh giới theo năm, lịch sử tông của mọi nhân vật; registry |
| P4 | Chính truyện I | 1998.03 → 1998.12, CH-01 → CH-04 |
| P5 | Chính truyện II | 1999, CH-05 → CH-07 |
| P6 | Chính truyện III | 2000.01 → 2001.06, CH-08 → CH-10, story-overview |
| P7 | Tân Ước Kỷ & gameplay | 2001.07 →: luật sau Tân Ước, world-events, player-progression, quan hệ thế lực |
| P8 | Công cụ & sơ đồ | tools/, sơ đồ HTML, README §5 |
| F | Nghiệm thu | Review toàn bộ độc lập, đi lần lượt từng phân cảnh của từng chương CH-01 → CH-10 rồi hậu truyện, sau đó chấm 11 tiêu chí |

Thứ tự là P0 → P8 → F. **Giai đoạn sau phải theo cốt truyện và luật của các giai đoạn trước đã khóa** (người dùng chốt 2026-12-24): khi hai bên lệch nhau, sửa giai đoạn sau; không sửa ngược giai đoạn đã khóa cho khớp với giai đoạn sau. Mỗi lần review một giai đoạn, reviewer **bắt buộc đối chiếu** từng nhân vật, sự kiện, thần binh, bí mật của giai đoạn đó với trạng thái cuối ở các giai đoạn trước (mẫu 1, bước 4). Hai giai đoạn trong cùng lô được review song song, nên trước khi sửa giai đoạn sau, main đối chiếu các đề xuất của nó với những gì vừa sửa ở giai đoạn trước. Một file nhân vật trải qua nhiều giai đoạn: mỗi giai đoạn chỉ chịu trách nhiệm các dòng thuộc khoảng thời gian của nó (theo hồ sơ), cộng các file thuộc trọn.

## Quy trình

### Phạm vi mỗi lần chạy (một lô)
Người dùng chốt (2026-12-24): **mỗi lần chạy skill chỉ làm một lô rồi dừng**, không chạy hết các giai đoạn.
- Kích thước giai đoạn lấy từ `node $SK/scripts/phase-index.mjs` (cột "Khối lượng" = dòng của file thuộc trọn + dòng có mốc). **Lớn** khi khối lượng ≥ 1 500 dòng.
- **Một lô** = hai giai đoạn nhỏ liền nhau theo thứ tự, hoặc một giai đoạn lớn. Bước nghiệm thu F là một lô riêng.
- Với dữ liệu hiện tại, các lô là: [P2 + P3] · [P4 + P5] · [P6] · [P7] · [P8] · [F]. Lập lại bảng khối lượng ở đầu mỗi lần chạy, vì sửa có thể làm khối lượng đổi.
- Làm xong lô (mọi giai đoạn trong lô đã khóa, `verify.sh` đạt): cập nhật STATUS.md, báo cáo, **dừng**. Ghi rõ lô kế tiếp trong STATUS.md.

### Bước 0: Chuẩn bị (đầu mỗi lần chạy)
1. Đọc `docs/story/reviews/phases/STATUS.md`. Nếu chưa có, tạo theo mẫu ở cuối file này. Lô làm tiếp là lô chứa giai đoạn đầu tiên chưa "Đã khóa" (hoặc đang "Mở lại").
2. Đọc 2–3 mục cuối của `docs/story/CHANGELOG.md`. Nếu có luật khóa vừa đổi mà `references/fix-rules.md` chưa ghi, cập nhật mục "Tóm tắt luật đã khóa" trước. Bản tóm tắt lỗi thời khiến agent sửa ngược lại luật mới.
3. Chạy `bash $SK/scripts/verify.sh --no-build`. Còn lỗi thì sửa trước khi review (reviewer cần một bản sạch về cơ học).

### Vòng 1: review đầy đủ, song song trong lô
Đo thời gian thực tế (P0, P1): review đầy đủ 15–21 phút, review thu hẹp 5–8 phút, agent sửa 3–20 phút. Chậm chủ yếu vì mọi bước chạy nối tiếp và vòng 2 đọc lại toàn bộ hồ sơ. Vì vậy:
1. **Lập hồ sơ** cho mọi giai đoạn trong lô: `node $SK/scripts/phase-index.mjs --phase Pk --out $SCRATCH/phases`.
2. **Review song song.** Spawn **một reviewer mới cho mỗi giai đoạn trong lô, trong cùng một lượt** (mẫu 1, chạy nền). Review chỉ đọc nên chạy cùng lúc trên một bản tài liệu là an toàn. Chỉ giai đoạn **lớn** mới nên chia hồ sơ cho agent con; giai đoạn nhỏ để reviewer tự đọc (đo ở P1: chia 4 agent con không nhanh hơn). Trong lúc chờ, không đụng vào `docs/story/`.
3. **Đọc kết quả** từng giai đoạn: `node $SK/scripts/list-issues.mjs docs/story/reviews/phases/Pk-review.md`. Kiểm mục "Độ phủ" và bảng "Đối chiếu với các giai đoạn đã khóa": thiếu thì gửi tiếp cho chính reviewer đó (SendMessage) đọc nốt.
   - **Vấn đề mức Thấp sửa luôn trong lần chạy** (người dùng chốt 2026-12-24): đưa vào danh sách sửa của vòng 1 cùng các vấn đề Trung bình trở lên, nhưng giao cho một agent Sonnet riêng (nhóm "thap") để không làm chậm các cụm chính. Thấp không làm giai đoạn cần thêm vòng: giai đoạn chỉ có vấn đề Thấp thì sửa xong là khóa, không cần vòng 2 riêng cho nó (các sửa Thấp vẫn được review thu hẹp của lô kiểm cùng).
   - Phát hiện ngoài giai đoạn → §3 với giai đoạn phụ trách (nếu thuộc giai đoạn khác **trong cùng lô**, chuyển thẳng vào danh sách sửa của giai đoạn đó).
   - Giai đoạn không có vấn đề nào và độ phủ đủ → khóa luôn, không cần vòng 2.
4. **Sửa theo thứ tự thời gian** (giai đoạn sớm trước, vì sửa ở giai đoạn sớm có thể làm phát hiện ở giai đoạn sau lỗi thời). Với từng giai đoạn:
   - Chia các vấn đề Nghiêm trọng / Cao / Trung bình theo **cụm sự thật** (cột "Cụm"); một cụm chỉ giao cho một agent; từ 8 vấn đề trở xuống một agent, nhiều hơn tối đa 4 agent. Các vấn đề Thấp giao cho một agent riêng (nhóm "thap"), trừ vấn đề Thấp thuộc đúng cụm của một vấn đề lớn hơn thì giao chung cụm đó. Mọi agent của giai đoạn giao trong cùng một lượt (mẫu 2).
   - **Agent sửa dùng `model: "sonnet"`** (nhanh và rẻ hơn): mẫu review bắt buộc ghi giá trị chuẩn, câu thay thế và danh sách vị trí, nên việc sửa gần như cơ học. Vấn đề cần phán đoán (lặp hai vòng, chạm luật khóa, đề xuất của reviewer không đủ rõ) thì main tự sửa hoặc chốt phương án trước rồi mới giao.
   - Agent sửa giai đoạn sau phải **kiểm từng vấn đề còn đúng không** trên file hiện tại trước khi sửa (giai đoạn trước vừa sửa xong).
   - Vấn đề trong `CHANGELOG.md` thì main tự sửa. Mọi vấn đề đều là sửa một câu có sẵn câu thay thế thì main có thể tự sửa thay vì giao agent.
5. **Điều phối.** Phát hiện thuộc cụm của agent khác → chuyển ngay bằng SendMessage (agent đó đã xong thì main tự sửa). Giới hạn API (429 / usage limit): ghi giờ reset, resume **chính agent đó** bằng SendMessage, không spawn agent mới thay.
6. **Gộp và kiểm** sau khi mọi agent của lô xong:
   ```bash
   node $SK/scripts/merge-changelog.mjs $SCRATCH --round <P2P3-r1> --dry   # xem trước
   node $SK/scripts/merge-changelog.mjs $SCRATCH --round <P2P3-r1>
   bash $SK/scripts/verify.sh                                            # phải in "KẾT QUẢ: ĐẠT"
   ```
   `verify.sh` báo lỗi thì sửa (Edit hoặc giao lại agent của cụm đó) tới khi đạt. canon-lint báo chỗ sót nghĩa là cụm đó sửa chưa trọn: sửa nốt, đừng nới regex trừ khi dòng đó thật sự đúng (thêm vào cột "Bỏ qua").

### Vòng 2: review thu hẹp (một reviewer cho cả lô)
Vòng 2 **không** đọc lại toàn bộ hồ sơ. Một reviewer mới (mẫu 4 trong `references/prompts.md`) kiểm **mọi thay đổi** trong các dòng CHANGELOG của vòng 1 của lô: sửa đúng ý chưa, có sinh mâu thuẫn mới với đoạn xung quanh, luật khóa, canon-decisions §1 và các file nói cùng sự thật không, số học đúng không. Thay đổi nhiều (trên khoảng 40) thì reviewer chia cho 2–3 agent con. Vấn đề mới mà vòng 1 bỏ sót là việc của bước nghiệm thu F.
- Kết quả thu hẹp: mọi vấn đề, kể cả Thấp, main tự sửa ngay (hoặc giao một agent Sonnet với phương án đã chốt), chạy `verify.sh` tới khi đạt, rồi **khóa mà không review lại**. Ghi vào STATUS.md "sửa sau review thu hẹp chưa được review lại" để bước F soi.

### Khóa giai đoạn
Cập nhật STATUS.md: trạng thái "Đã khóa", số vòng, số vấn đề mỗi vòng (vòng 1 đầy đủ, vòng 2 thu hẹp), số vấn đề Thấp đã sửa, phiên bản CHANGELOG, và lô kế tiếp.

### Tiêu chí khóa
Ba vòng review đầu của P0 (33 → 11 → 11 vấn đề, mọi vấn đề cũ đều đã giải quyết) cho thấy mỗi reviewer mới luôn đào ra được một lớp chi tiết nhỏ hơn trong cùng phạm vi, nên tiêu chí "0 vấn đề kể cả mức Thấp" không hội tụ. Người dùng đã chốt:
- **Khóa giai đoạn** khi không còn vấn đề Nghiêm trọng, Cao, Trung bình, và không có hồi quy từ mức Trung bình trở lên.
- **Vấn đề Thấp** (câu chữ, chú thích, số phụ không đổi diễn biến hay luật) **được sửa ngay trong lần chạy** cùng các vấn đề khác (người dùng chốt 2026-12-24, thay cho cách dồn tới nghiệm thu), nhưng không làm giai đoạn mở thêm vòng. `canon-decisions.md` §4 chỉ còn giữ các mục Thấp tồn từ trước hoặc chưa sửa được trong lần chạy (ghi lý do).
- **Tối đa 2 vòng**: vòng 1 review đầy đủ, vòng 2 review thu hẹp. Sau vòng 2 main sửa nốt rồi khóa.

### Chống lặp vòng vo
Một vấn đề xuất hiện lại (tồn từ vòng trước, hoặc cùng cụm bị báo lại) ở **hai vòng liên tiếp** của cùng giai đoạn: main không giao lại y như cũ mà xử lý tận gốc:
1. Tự đọc mọi vị trí liên quan (dùng `canon-lint --test` để grep theo ý).
2. Chọn phương án dứt điểm. Nếu không còn cách nào khác thì chỉnh luật đã khóa ở mức tối thiểu.
3. Ghi phương án, giá trị chuẩn và danh sách đủ các chỗ phải sửa thẳng vào lời giao việc; thêm dòng §1 canon-decisions trước khi giao để canon-lint kiểm được kết quả.

### Mở lại giai đoạn đã khóa (ngoại lệ hiếm)
Mặc định là **không mở lại**: lệch thì sửa giai đoạn sau. "Đã khóa" nghĩa là không còn mâu thuẫn nào **được tìm thấy**, nên vẫn có thể có lỗi sót. Chỉ mở lại để sửa **lỗi sót** ấy: chính các giai đoạn đã khóa mâu thuẫn với nhau hoặc với luật khóa, nên không có cách sửa nào ở giai đoạn sau (ví dụ P2 r1: world-rules đòi nghi thức ở rìa Vực, world-map chỉ ghi một đài ở Thái Hằng Di Chỉ). Không dùng ngoại lệ này để đổi cốt truyện đã khóa cho hợp với giai đoạn sau. Lý do "sửa ở giai đoạn trước gọn hơn" không được tính. Agent sửa không tự quyết việc này mà báo main; main **sửa luôn ở mức nhỏ nhất, không hỏi và không cần báo riêng cho người dùng** (người dùng chốt 2026-12-24), main tự chọn câu **thích hợp nhất** rồi sửa câu kia cho khớp: ưu tiên câu đúng luật khóa, rồi câu hợp mạch truyện và nhân quả hơn, rồi câu được nhiều file nhắc hơn (ít phải sửa hơn). Chỉ ghi vào CHANGELOG hai câu nào trái nhau và đã chọn câu nào. Khi đã phải mở lại:
1. Main chốt phương án, rồi sửa (hoặc giao agent sửa) trọn sự thật đó ở mọi nơi và ghi quyết định chuẩn (có regex cách viết cũ).
2. Main ghi vào STATUS.md: giai đoạn đó "Mở lại", kèm sự thật đã đổi.
3. Trước khi sang giai đoạn kế tiếp, chạy một vòng review **thu hẹp** cho giai đoạn mở lại (mẫu 4), phạm vi chỉ là các vị trí của sự thật đã đổi và các đoạn phụ thuộc nó (`phase-index --locate` giúp tìm). Sạch thì khóa lại.

Đổi **luật khóa** (P0) là trường hợp nặng nhất: sau khi đổi, mọi giai đoạn đã khóa có dòng chạm luật đó đều "Mở lại" theo cách trên.

### Bước cuối F: Nghiệm thu theo từng phân cảnh của từng chương
**Nghiệm thu đi theo từng phân cảnh trong từng chương, không chia lẻ theo nhóm file** (người dùng chốt 2026-12-24). Lý do: ở F vòng 3, 4 trong 6 vấn đề Trung bình là nhánh rẽ ở một chương mà các chương sau không nối tiếp; chia theo nhóm file thì không ai đi hết mạch truyện. Một reviewer đi hết CH-01 → CH-10 → hậu truyện, mang theo sổ trạng thái qua từng chương, và cho kết quả đạt/chưa đạt **từng phân cảnh**; chương chỉ đạt khi mọi phân cảnh của nó đạt.

Khi P0–P8 đều "Đã khóa":
1. **Sửa danh sách chờ Thấp còn lại (nếu có).** Đọc `canon-decisions.md` §4. Kiểm từng mục còn đúng không (giai đoạn sau có thể đã sửa hoặc đổi dòng). Chia các mục còn đúng theo cụm cho tối đa 4 agent sửa (mẫu 2, `model: "sonnet"`, ID là mã ở §4), hoặc main tự sửa nếu ít. Gộp, chạy `verify.sh` tới khi đạt, rồi đánh dấu từng mục §4 "Đã sửa (CHANGELOG v…)" hoặc "Không còn đúng".
2. Lưu `docs/story/reviews/story-review.md` cũ thành `story-review-v{K}.md` (số kế tiếp), nếu chưa có bản cùng nội dung.
3. Spawn reviewer toàn bộ theo mẫu 3, chạy nền. Reviewer này đi tuần tự từng chương cùng mọi hồ sơ chương đó chạm tới, rồi mới chấm 11 tiêu chí ở tầm toàn cục, soi kỹ các giai đoạn "khóa sau 2 vòng" (và P0 "khóa sau vòng 4").
4. `node $SK/scripts/list-issues.mjs`:
   - Mọi chương và cả hai phần Nền, Hậu truyện & gameplay đều "Đạt" (không còn vấn đề Trung bình trở lên) → main tự sửa các vấn đề Thấp của bản review này (hoặc giao một agent), chạy `verify.sh` tới khi đạt → xong, sang Báo cáo.
   - Còn vấn đề Trung bình trở lên: `node $SK/scripts/phase-index.mjs --map-review docs/story/reviews/story-review.md` gợi ý giai đoạn cho từng vấn đề (main kiểm lại, nhất là các vấn đề không xác định được). Mở lại đúng các giai đoạn đó, chạy vòng giai đoạn cho từng giai đoạn theo thứ tự thời gian (giới hạn 2 vòng vẫn áp), rồi chạy lại F.

Bị giới hạn API giữa chừng: STATUS.md đã ghi đang ở giai đoạn nào, vòng nào; tiếp tục từ đó sau giờ reset.

## Báo cáo cho người dùng
Viết bằng tiếng Việt, ngắn gọn:

```
**Lô {tên lô}**
**P{k} {tên}: vòng 1 {số} vấn đề ({Cao}/{TB}/{Thấp}) → thu hẹp {số} → khóa (đã sửa {n} vấn đề Thấp).** CHANGELOG v{x}–v{y}.
- Quyết định đáng chú ý: {1–3 dòng, nhất là chi tiết mới thêm vào truyện; lỗi sót ở giai đoạn đã khóa chỉ cần ghi CHANGELOG}
{… mỗi giai đoạn trong lô một khối …}
**Lô kế tiếp:** {lô} (đã ghi trong STATUS.md).
**Nghiệm thu F:** {bảng từng chương: số phân cảnh đạt / tổng, phân cảnh chưa đạt (ID)} · {sạch | còn n vấn đề → đã mở lại P…}
Kiểm: build-map 0 lỗi / 0 cảnh báo · cân bằng 12/12 · tài liệu khớp nguồn · canon-lint 0.
Tiến độ: docs/story/reviews/phases/STATUS.md · Review: docs/story/reviews/… · Sơ đồ: docs/story/visualization/story-map.html
```

Người dùng hỏi tiến độ giữa chừng: trả lời ngắn theo STATUS.md (giai đoạn nào đã khóa, đang ở giai đoạn/vòng nào, các vấn đề Cao đã xử lý chưa). Không chép lại cả bảng vấn đề.

## Những điều không làm
- Không lập trình gameplay hay dựng game 3D. Đặc tả cấm việc này.
- Không publish sơ đồ hay tài liệu ra ngoài máy.
- Không để reviewer sửa file. Không để agent sửa ghi vào `reviews/`, `CHANGELOG.md` hay `visualization/`.
- Không chấp nhận báo cáo review thiếu phủ hồ sơ giai đoạn.
- Không để mục "Còn tồn tại" chỉ nằm ở bảng đối chiếu mà không có ID trong bảng đánh số.
- Không đổi cốt truyện của giai đoạn đã khóa để chiều theo giai đoạn sau.
- Không đổi luật đã khóa khi vẫn còn cách sửa tài liệu cho khớp với luật. Nếu buộc phải đổi, chọn thay đổi nhỏ nhất, ghi lý do vào CHANGELOG và mở lại các giai đoạn bị ảnh hưởng.

## Mẫu STATUS.md

```markdown
# Tiến độ review theo giai đoạn

| Giai đoạn | Trạng thái | Vòng | Số vấn đề theo vòng | CHANGELOG | Ghi chú |
|---|---|---|---|---|---|
| P0 Luật nền & cân bằng | Chưa bắt đầu | 0 | – | – | |
| … | | | | | |
| F Nghiệm thu | Chưa bắt đầu | 0 | – | – | |

Trạng thái: Chưa bắt đầu · Đang review vòng n · Đang sửa vòng n · Đã khóa · Mở lại (lý do).
```
