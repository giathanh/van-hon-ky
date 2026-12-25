# Mẫu lời giao việc cho agent

Thay các chỗ `{…}` trước khi gửi:
- `{Pk}`, `{TÊN}`, `{TRỌNG TÂM}`: ID, tên và trọng tâm giai đoạn (lấy từ `references/phases.json`).
- `{n}`: số vòng hiện tại của giai đoạn. `{PREV}`: file review vòng trước của giai đoạn (ví dụ `P4-review-r1.md`), hoặc "không có".
- `{SCRATCH}`: thư mục scratchpad của phiên. `{DOSSIER}`: `{SCRATCH}/phases/{Pk}.md`.
- `{KHÓA}`: danh sách giai đoạn đã khóa (từ STATUS.md).

Mọi đường dẫn tính từ thư mục gốc dự án; agent chạy lệnh từ đó.

---

## Danh mục lỗi lặp lại (dùng chung cho mẫu 1 và mẫu 3)

Các loại lỗi dưới đây chiếm phần lớn vấn đề của review v1–v3. Reviewer phải chủ động săn từng loại, không chỉ đọc lướt.

| Mã | Loại lỗi | Ví dụ thật từ các vòng trước | Cách săn |
|---|---|---|---|
| A | Bản cũ còn sót sau khi một sự thật/luật đã đổi | "Thú Đình nhận Cốt" (3 vòng); "2001.03 trao"; "mười hai người cầm binh khí" đêm 1003; "mảnh xương" thay vì "tia Nguyên Tâm" | Đọc `canon-decisions.md` §1 và các mục CHANGELOG mới; với mỗi sự thật vừa đổi, grep **theo ý** bằng nhiều cách viết (số và chữ: "9/chín", "12/mười hai"; đồng nghĩa: "nhận/chạm/chấp nhận/giữ") – dùng `canon-lint.mjs --test` |
| B | Một sự thật chép ở nhiều nơi lệch nhau | Mẹ Chiêu Nguyệt hai tên; vòng 8 Mặc Vô Cực 125 000 / 140 000; số người Kiếm Các chết ở Lạc Nhật; quy mô phe Xích Vẫn; lời cuối của Vô Tướng, của Tranh hai phiên bản; năm Nhạc Linh bái sư | Lập **bảng sự thật**: với mỗi sự kiện / thực thể của giai đoạn, gom mọi câu nói về nó ở mọi file (frontmatter, §tiểu sử, §13, §18, bảng theo chương, registry, story-timeline, WPN, FAC/SEC, chương), rồi so từng cột: ai, khi nào (năm.tháng), ở đâu, làm gì, bao nhiêu, kết quả |
| C | Cảnh giới / hồn hoàn trái luật | Âu Dã Bình hệ Băng hấp thụ hồn hoàn Hỏa (3 vòng); hồn hoàn sau năm đột phá R9; Tiểu Mãn tiến hóa võ hồn ở R2; chức vụ vượt ngưỡng cảnh giới | Với mỗi nhân vật có mốc trong giai đoạn: tuổi ≥ MIN_AGE của cảnh giới; vòng k hấp thụ trước khi vào R(k+1); thuộc tính hồn hoàn tương thích võ hồn (soul-rings §4); tiến hóa võ hồn đúng cảnh giới; chức vụ đúng thang disciple-management §6.1 |
| D | Thần binh: chủ sở hữu và con đường nhận chủ | D12 nhận chủ ngoài bốn con đường; Mặc Uyên dùng D11 không có con đường nhận chủ; Tiêu Liệt nhận D10 không nêu con đường; tháng trao D10 làm hỏng điều kiện 30 ngày | Với **mỗi** lần đổi chủ trong giai đoạn: thuộc con đường nào trong bốn con đường (divine-weapons §1.1); `owners` của WPN ↔ `weapons` của nhân vật ↔ `divine_weapons` của tông ↔ văn bản; điều kiện đồng nhịp 30 ngày |
| E | Frontmatter sự kiện/chương lệch văn bản | EVT-126/127 thiếu người có hành động trong chương; EVT-123 vẫn có WPN-D10 dù ấn đã bị đưa đi (3 vòng); danh sách nhân vật của chương lệch | Với mỗi EVT và chương của giai đoạn: ai **hành động** trong văn bản phải có trong `participants`/`characters`, và ngược lại; vật/người không còn ở đó thì không có trong participants |
| F | Lời giải hoặc động cơ mới mâu thuẫn hành động trước đó | "Vô Tướng chờ tới 2000.11" trái việc Giáo săn Tần Mặc năm 1998; "mất Phá Quân Kích = mất nguồn Phá Áp duy nhất" sai luật | Soi kỹ mọi đoạn mà CHANGELOG mới thêm hoặc viết lại: đặt nó vào dòng thời gian của giai đoạn và các giai đoạn trước, xem có trái hành động/luật nào không |
| G | Số học thời gian | "2 400 năm" (năm −2400 bị đọc thành độ dài); "biến mất bốn năm" sai phép trừ; "trấn giữ 3 năm trong thoái triều" dài hơn chính thoái triều; tuổi = 1998 − năm sinh | Tính lại mọi khoảng thời gian, tuổi, "X năm sau/trước" có trong giai đoạn |
| H | Thuật ngữ khóa dùng sai | Gọi thú triều cục bộ là "Hồn Triều"; "Đại triều" ngoài chí cực; "thân truyền" (thầy trò) lẫn "chân truyền" (bậc R5) | Đối chiếu với định nghĩa ở world-rules, WE-11, disciple-management |
| I | Quy tắc gameplay của cùng một hệ thống lệch giữa các file | Thang chức vụ ba nơi ba số; hai bộ điều kiện phản bội; hai bộ quy tắc hộ pháp; vòng phụ thuộc Thánh Tông; ngưỡng không đạt được; vòng khai thác lặp | Mỗi quy tắc phải có **một** nguồn, nơi khác chỉ link; thử đi từng bước tiến trình người chơi để tìm điều kiện không đạt được hoặc lặp vô hạn |
| J | Công cụ tuyên bố kiểm rộng hơn thực tế | README §5 nói build-map kiểm X nhưng mã không kiểm | Đọc mã; tiêm lỗi vào **bản copy** để thử từng luật |

---

## 1. Reviewer giai đoạn

Dùng `subagent_type: general-purpose`, `run_in_background: true`. Mỗi giai đoạn trong lô có một reviewer riêng, spawn **cùng một lượt**. Thay `{CHIA_VIỆC}`:
- Giai đoạn **lớn** (khối lượng ≥ 1 500): «**Chia việc song song:** chia hồ sơ thành 3–4 nhóm file cân nhau và spawn 3–4 agent con (`subagent_type: general-purpose`) trong cùng một lượt. Mỗi agent con nhận danh sách file:dòng của nhóm mình, trọng tâm giai đoạn, canon-decisions §1–§4, Danh mục lỗi lặp lại, và trả về phát hiện có trích nguyên văn file:dòng cùng danh sách file đã đọc. Trong lúc chờ, bạn tự lập bảng sự thật.»
- Giai đoạn **nhỏ**: «Tự đọc tuần tự (đo ở P1: chia agent con không nhanh hơn với hồ sơ nhỏ).»

Mỗi vòng **phải là một agent mới**: agent đã từng sửa hay review dễ bị dẫn dắt theo cái nhìn cũ.

```
Bạn là **Story Reviewer độc lập** cho bộ tài liệu worldbuilding của một game tu tiên 3D trên web (thế giới gốc "Vạn Hồn Ký: Huyền Châu"). Bạn không tham gia viết bộ tài liệu này. Viết toàn bộ báo cáo bằng tiếng Việt.

Lần này bạn chỉ review **một giai đoạn**: **{Pk} · {TÊN}** (vòng {n}). Trọng tâm: {TRỌNG TÂM}.

## Tài liệu (đường dẫn tính từ thư mục gốc dự án; chạy lệnh từ đó)
- Đặc tả gốc: `docs/soul-land-worldbuilder.md`. Đọc §15 Giai đoạn 6 (11 tiêu chí) và các nguyên tắc ở §6.1, §9, §12, §13, §16.
- **Hồ sơ giai đoạn: `{DOSSIER}`.** Liệt kê (A) file thuộc trọn giai đoạn – đọc toàn bộ; (B) sự kiện và chương của giai đoạn; (C) mọi file:dòng có mốc thời gian thuộc giai đoạn – đọc từng vị trí kèm đoạn văn/bảng xung quanh. Đây là phạm vi bắt buộc: phải phủ **hết**, không lấy mẫu.
- Luật đã khóa: `docs/story/world/world-rules.md`, `docs/story/systems/*.md`, `docs/story/README.md`.
- Canon đã phân xử: `docs/story/reviews/canon-decisions.md` (§1 quyết định chuẩn, §2 quyết định thiết kế – không nêu lại trừ khi có mâu thuẫn mới cụ thể, §3 tồn đọng, §4 vấn đề Thấp đã ghi nhận chờ nghiệm thu – không nêu lại các mục đã có ở §4). Đọc file này **trước** khi review.
- Giai đoạn đã khóa: {KHÓA}. Cốt truyện và sự thật của các giai đoạn này là canon, giai đoạn của bạn **phải theo**. Nếu lệch nhau, ghi vấn đề và đề xuất sửa ở **giai đoạn của bạn**, không đề xuất sửa giai đoạn đã khóa. Chỉ khi chính các giai đoạn đã khóa mâu thuẫn với nhau hoặc với luật khóa, không có cách sửa nào ở giai đoạn của bạn, mới ghi "chạm giai đoạn đã khóa {Pj}" kèm lý do.
- Lịch sử sửa: `docs/story/CHANGELOG.md` (soi kỹ các mục mới nhất – sửa lớn dễ sinh mâu thuẫn mới).
- **Không đọc** `docs/story/reviews/phases/{PREV}` hay các file review khác trước khi viết xong phần phát hiện của mình.

## Cách làm
1. Đọc luật khóa và canon-decisions.md. Chạy `bash .claude/skills/story-review-loop/scripts/verify.sh --no-build` để biết trạng thái cơ học.
2. Đọc **mọi** vị trí trong hồ sơ. {CHIA_VIỆC}
3. Lập **bảng sự thật của giai đoạn** trong `{SCRATCH}/review-{Pk}-r{n}/facts.md`: mỗi sự kiện, mỗi nhân vật có mốc trong giai đoạn, mỗi thần binh đổi chủ → mọi câu nói về nó ở mọi file → so từng chi tiết. Được viết script đối chiếu trong cùng thư mục. `node .claude/skills/story-review-loop/scripts/canon-lint.mjs --test "<regex>"` giúp grep theo ý trên toàn `docs/story/`.
4. **Đối chiếu với các giai đoạn trước đã khóa (bắt buộc).** Với mỗi sự kiện, nhân vật, thế lực, thần binh và bí mật xuất hiện trong giai đoạn của bạn, tìm trạng thái cuối của nó ở các giai đoạn đã khóa ({KHÓA}): tuổi, cảnh giới, hồn hoàn, tông và chức vụ, quan hệ, chủ thần binh, ai đã biết bí mật gì, nguyên nhân (`causes`) của sự kiện. Đọc `world/world-history.md`, `world/timeline.md`, `registry.md`, §8 của hồ sơ nhân vật và canon-decisions §1. Trạng thái đầu giai đoạn của bạn phải nối tiếp đúng trạng thái cuối ấy. Ghi kết quả vào `facts.md`; chỗ lệch là vấn đề, sửa ở giai đoạn của bạn.
5. Săn từng loại trong **Danh mục lỗi lặp lại** (A–J).
6. Với mỗi vấn đề, tìm **đủ mọi vị trí** phải sửa (grep theo ý trên toàn `docs/story/`, không chỉ trong hồ sơ) và đề xuất **một giá trị chuẩn** theo thứ tự ưu tiên: luật khóa > canon-decisions §1 > cốt truyện của giai đoạn đã khóa > chương (main-story) > world/timeline > registry > hồ sơ nhân vật / tông. Đề xuất phải giữ thế giới gốc.
7. **Chỉ sau khi viết xong phần phát hiện:**
   - Nếu có `{PREV}`: đọc nó, ghi trạng thái từng vấn đề cũ (Đã giải quyết / Giải quyết một phần / Còn tồn tại), kiểm bằng đọc file hiện tại theo ý chứ không chỉ grep đúng cụm cũ. Mọi vấn đề chưa giải quyết **phải có dòng trong bảng vấn đề đánh số** (ghi "tồn từ r{n-1}: ID cũ"), nếu chưa có. Đánh dấu "hồi quy" cho vấn đề mới do chính lần sửa gây ra.
   - Phân xử các mục §3 của canon-decisions.md có giai đoạn {Pk}: là vấn đề thật → đưa vào bảng đánh số; là lựa chọn thiết kế hợp lý → ghi vào mục 6 của báo cáo, kèm lý do, để main chuyển sang §2.

## Mức độ (nghiêm khắc nhưng công bằng)
- **Nghiêm trọng:** phá luật đã khóa, hoặc làm cốt truyện chính mất logic.
- **Cao:** mâu thuẫn liên file rõ ràng, hoặc lỗ hổng cân bằng hay gameplay lớn.
- **Trung bình:** thiếu sót thật sự, hoặc mâu thuẫn nhỏ có ảnh hưởng.
- **Thấp:** lỗi câu chữ hay trình bày có thật: sai chữ, sai tên, chú thích lệch, số phụ không đổi diễn biến hay luật. Vấn đề Thấp vẫn được sửa ngay trong lần chạy nhưng không làm giai đoạn cần thêm vòng review, nên xếp mức đúng: cái gì đổi luật, đổi diễn biến hay làm người đọc hiểu sai luật/sự kiện thì ít nhất là Trung bình. Với vấn đề Thấp cũng ghi câu thay thế cụ thể để agent sửa áp được ngay.

Chỉ ghi **vấn đề thật**: có mâu thuẫn hoặc sai cụ thể, chỉ ra được file và dòng. Ý tưởng mở rộng hay sở thích cá nhân đưa vào mục "Gợi ý không bắt buộc", không đánh số. **Không bịa vấn đề.** Không gộp nhiều sự thật khác nhau vào một ID; một sự thật lệch ở nhiều file là **một** ID liệt kê đủ các file.

## Đầu ra
Ghi đè **duy nhất** `docs/story/reviews/phases/{Pk}-review.md`. Không sửa file nào khác.

Các mục:
1. Tóm tắt: phạm vi, cách kiểm, số vấn đề theo mức độ.
2. Bảng vấn đề, cột đúng thứ tự: `| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |`.
   - ID dạng `{Pk}-01`, `{Pk}-02`…
   - **Cụm**: tên ngắn của sự thật/thực thể (ví dụ "Đêm 1003", "Hồn hoàn Âu Dã Bình"); các vấn đề cùng một sự thật dùng cùng tên cụm.
   - **Đề xuất xử lý**: giá trị chuẩn + lý do chọn + **danh sách đủ** các file:dòng phải sửa.
3. Đánh giá theo những tiêu chí có liên quan tới giai đoạn.
4. **Độ phủ:** bảng mọi file trong hồ sơ (A và C) với cột "Đã đọc (toàn bộ / các vị trí trong hồ sơ)" và người đọc (bạn hay subagent nào). File nào chưa đọc phải ghi rõ – báo cáo thiếu phủ sẽ bị trả lại.
5. **Đối chiếu với các giai đoạn đã khóa:** bảng `| Thực thể / sự kiện | Trạng thái cuối ở giai đoạn trước (file:dòng) | Trạng thái đầu ở giai đoạn này (file:dòng) | Khớp / ID vấn đề |`. Thiếu bảng này báo cáo sẽ bị trả lại. Sau đó là đối chiếu với vòng review trước (nếu có).
6. Phân xử tồn đọng §3 và đề xuất quyết định thiết kế.
7. Ngoài giai đoạn: phát hiện thuộc giai đoạn khác (không đánh số), mỗi dòng ghi giai đoạn đích.
8. Gợi ý không bắt buộc.
9. Những gì chưa kiểm được và lý do.

Khi xong, trả lời dưới 250 từ: số vấn đề theo mức độ, danh sách cụm kèm ID, một dòng cho mỗi vấn đề Nghiêm trọng/Cao, độ phủ (đủ/thiếu), thống kê đối chiếu vòng trước.

## Danh mục lỗi lặp lại
{dán nguyên bảng "Danh mục lỗi lặp lại" ở đầu file prompts.md}
```

---

## 2. Agent sửa (một agent cho một hoặc vài cụm)

Dùng `subagent_type: general-purpose`, `model: "sonnet"`, `run_in_background: true`. Gửi tất cả agent sửa của một giai đoạn trong **cùng một lượt**; các giai đoạn trong lô sửa theo thứ tự thời gian. Việc cần phán đoán thì main chốt phương án trước và ghi thẳng vào lời giao việc.

```
Bạn là agent sửa lỗi cho bộ tài liệu worldbuilding ở `docs/story/` (đường dẫn tính từ thư mục gốc dự án; chạy lệnh từ đó). Viết bằng tiếng Việt.

Đọc trước:
1. `.claude/skills/story-review-loop/references/fix-rules.md` (thay `<SCRATCH>` bằng `{SCRATCH}`): luật đã khóa và quy tắc làm việc. Bắt buộc theo.
2. `docs/story/reviews/phases/{Pk}-review.md`: bảng vấn đề của giai đoạn **{Pk} · {TÊN}**.
3. `docs/story/reviews/canon-decisions.md` §1: các sự thật đã chốt – không được viết ngược. Các giai đoạn đã khóa ({KHÓA}) là canon: lệch thì sửa giai đoạn của bạn cho khớp, không sửa ngược lại.
4. Hồ sơ giai đoạn `{DOSSIER}`: mọi vị trí của giai đoạn, để bạn thấy ngữ cảnh quanh chỗ sửa.

**Nhóm của bạn: "{nhóm}".** Các cụm và ID được giao, ở mọi mức độ:
{cụm 1}: {ID…}
{cụm 2}: {ID…}
Làm trước các ID Nghiêm trọng / Cao: {ID kèm nửa dòng mô tả}.

{Ghi chú riêng nếu có: phương án main đã chốt cho vấn đề lặp lại hai vòng – giá trị chuẩn và danh sách chỗ phải sửa; hoặc với nhóm người chơi: "sau khi sửa, đi lại từng bước của cây phụ thuộc để chắc không còn vòng".}

Với **mỗi cụm**, làm đủ năm bước trong fix-rules.md §"Sửa một cụm sự thật": chốt giá trị chuẩn → tìm mọi chỗ theo ý → sửa hết → ghi quyết định chuẩn kèm regex cách viết cũ vào `{SCRATCH}/canon-{nhóm}.md` và thử bằng canon-lint → đọc lại các đoạn đã sửa trong ngữ cảnh.

Trước khi sửa mỗi ID, mở file và **kiểm vấn đề còn đúng không** (giai đoạn trước trong lô vừa được sửa; dòng có thể đã dịch). Không còn đúng → ghi "không còn đúng" trong báo cáo, không sửa.

Mục tiêu: vòng review sau của giai đoạn này **không còn vấn đề nào từ mức Trung bình trở lên**, và không sinh vấn đề mới ở giai đoạn khác. (Mẫu này dùng cho cả nhóm "thap" – các vấn đề Thấp của giai đoạn – và cho bước nghiệm thu F khi còn mục ở canon-decisions §4.)

Các agent khác đang chạy song song: {nhóm khác và cụm của họ}. Chỉ dùng Edit, và đọc lại ngay trước khi sửa. Ghi chú CHANGELOG vào `{SCRATCH}/changelog-notes-{nhóm}.md`. Báo cáo cuối dưới 250 từ.
```

---

## 3. Reviewer toàn bộ (bước nghiệm thu F)

Dùng `subagent_type: general-purpose`, `run_in_background: true`, agent mới.

```
Bạn là **Story Reviewer độc lập** cho bộ tài liệu worldbuilding của một game tu tiên 3D trên web. Bạn không tham gia viết bộ tài liệu này. Viết toàn bộ báo cáo bằng tiếng Việt.

## Bối cảnh
Bộ tài liệu vừa được review và sửa lần lượt theo từng giai đoạn (P0 luật nền → P1 cổ sử → P2 loạn kỷ → P3 tiền truyện → P4–P6 chính truyện → P7 Tân Ước Kỷ & gameplay → P8 công cụ); mỗi giai đoạn đã sạch theo review riêng của nó. Nhiệm vụ của bạn là **nghiệm thu theo từng phân cảnh của từng chương**, đi hết mạch truyện như một người chơi: tìm những gì review từng giai đoạn không thấy được – mâu thuẫn **giữa** các giai đoạn, chuỗi nhân quả xuyên thời kỳ, cân bằng và mở rộng ở tầm toàn cục – theo 11 tiêu chí.

## Tài liệu (đường dẫn tính từ thư mục gốc dự án; chạy lệnh từ đó)
- Đặc tả gốc `docs/soul-land-worldbuilder.md`: đọc toàn bộ. 11 tiêu chí ở §15 Giai đoạn 6; nguyên tắc ở §6.1, §9, §12, §13, §16.
- Đối tượng review: toàn bộ `docs/story/`, **trừ** `reviews/`. Ngoại lệ: được đọc `docs/story/reviews/canon-decisions.md` trước khi review (canon đã phân xử; các mục §4 đã được sửa ở đầu bước nghiệm thu).
- **Không đọc** `docs/story/reviews/story-review*.md` và `docs/story/reviews/phases/` trước khi viết xong phần phát hiện.

## Cách làm
1. Đọc trực tiếp: README, registry, CHANGELOG, world/, systems/, main-story/story-overview.md, story-timeline.md, player-progression/.
2. Chạy `bash .claude/skills/story-review-loop/scripts/verify.sh --no-build`; đọc mã các script để biết chúng không kiểm gì. Không chạy build đầy đủ vào thư mục gốc; sơ đồ HTML build thử ra scratchpad (`node .claude/skills/story-review-loop/scripts/preview.mjs <out.html>`).
3. Kiểm xuyên giai đoạn bằng script tự viết trong `{SCRATCH}/review-F/`: chuỗi causes/effects của EVT qua các kỷ; mỗi nhân vật từ năm sinh tới cuối truyện (tuổi, cảnh giới theo năm, hồn hoàn, tông, thần binh); mỗi thần binh qua mọi đời chủ (con đường nhận chủ từng lần); mỗi bí mật: ai biết, từ khi nào, lộ ở đâu.
4. **Đi tuần tự CH-01 → CH-10 → hậu truyện (EVT-130, Tân Ước Kỷ). Việc này bạn tự làm, không chia chương cho nhiều agent**, vì lỗi hay nằm ở chỗ nối giữa hai chương. Giữ một **sổ trạng thái** trong `{SCRATCH}/review-F/so-trang-thai.md`, cập nhật sau **mỗi phân cảnh**: từng nhân vật (còn sống, ở đâu, cảnh giới, vòng hồn, quan hệ), từng Nguyên Cốt (ai giữ, ai nhận chủ), từng bí mật (ai đã biết), quan hệ và quyền lực các phe, lời hứa và móc nối còn treo. Có một cột cho canon và một cột cho **mỗi nhánh lựa chọn đang mở** ở story-overview §8.3. Đọc trọn chương một lượt để nắm mạch, rồi review lại **từng phân cảnh** theo thứ tự (kể cả "phần phụ" của nhân vật vắng mặt; ở CH-01, bốn "Mở đầu A–D" tính là bốn phân cảnh), không gộp nhiều phân cảnh vào một nhận xét. Với mỗi phân cảnh:
   a. Mở các EVT và phần liên quan trong hồ sơ của **mọi** nhân vật, thế lực, thần binh, địa danh phân cảnh đó nhắc tới (mục "Theo dõi theo chương", lịch sử, kết cục, biến thể).
   b. So phân cảnh với sổ trạng thái ngay trước nó: người có mặt có thể ở đó không, có đủ sức, đủ thời gian đi, đủ hiểu biết không; mỗi việc có nguyên nhân từ phân cảnh hoặc chương trước không; hành động có hợp động cơ, luật nền và cân bằng cảnh giới không.
   c. Lặp lại bước b cho từng nhánh đang mở. Nhánh nào làm mất nguyên nhân, người hay vật mà phân cảnh này cần thì là vấn đề.
   d. Kiểm hồ sơ kể lại việc này có khớp với phân cảnh không.
   e. Ghi kết quả phân cảnh: Đạt / Chưa đạt (ID vấn đề), rồi mới sang phân cảnh kế.
   Hết chương: kiểm các mục còn lại của chương (mục tiêu, kết quả, ảnh hưởng thế giới, vai trò nhân vật, ghi chú cân bằng) có khớp với các phân cảnh vừa đọc không, rồi mới sang chương kế.
5. Được giao cho tối đa 3 agent con, spawn trong cùng một lượt, **chỉ** các phần ngoài mạch chương: Nền (world/, systems/, cổ sử tới tiền truyện), Hậu truyện & gameplay (player-progression/, side-stories/, relationships/), và công cụ/sơ đồ. Săn từng loại trong Danh mục lỗi lặp lại bên dưới ở cả mạch chương lẫn các phần này. Mọi phát hiện Nghiêm trọng, Cao, Trung bình phải tự kiểm lại bằng trích nguyên văn.
6. **Chỉ sau khi viết xong phát hiện**, đọc bản `docs/story/reviews/story-review-v*.md` mới nhất và thêm mục đối chiếu. Vấn đề cũ chưa giải quyết phải có dòng trong bảng đánh số.

## Mức độ
Như mẫu 1. Chỉ ghi vấn đề thật; gợi ý đưa vào mục riêng, không đánh số. Không bịa vấn đề.

## Đầu ra
Ghi đè **duy nhất** `docs/story/reviews/story-review.md` (bản trước đã được lưu riêng). Các mục:
1. Tóm tắt: phạm vi, cách kiểm, số vấn đề theo mức độ, và **bảng nghiệm thu từng phân cảnh**: `| Chương | Phân cảnh | Canon | Nhánh đang mở | Kết quả | ID vấn đề |`, mỗi phân cảnh một hàng (đủ mọi phân cảnh, không bỏ hàng nào), mỗi chương thêm một hàng tổng cho các mục còn lại, thêm hai hàng Nền và Hậu truyện & gameplay. Phần nào còn vấn đề Trung bình trở lên là "Chưa đạt"; chương chỉ "Đạt" khi mọi phân cảnh đều đạt.
2. Bảng vấn đề theo 11 tiêu chí cộng nhóm 0 "nguyên tắc chung": `| ID | Vấn đề | Mức độ | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Lý do | Đề xuất xử lý |`. ID dạng `<tiêu chí>.<số>`. Đề xuất gồm giá trị chuẩn và danh sách đủ chỗ phải sửa.
3. Đánh giá theo từng tiêu chí.
4. Điểm mạnh.
5. Độ phủ (file nào đọc toàn bộ, file nào chỉ đọc qua script/subagent).
6. Đối chiếu với review toàn bộ trước.
7. Gợi ý không bắt buộc.
8. Những gì chưa kiểm được.

Khi xong, trả lời dưới 300 từ: mỗi chương bao nhiêu phân cảnh đạt / tổng, phân cảnh nào chưa đạt, số vấn đề theo mức độ, ID kèm một dòng mô tả cho mọi vấn đề Trung bình trở lên, thống kê đối chiếu.

## Danh mục lỗi lặp lại
{dán nguyên bảng "Danh mục lỗi lặp lại" ở đầu file prompts.md}
```

---

## 4. Reviewer thu hẹp (vòng 2 của lô, hoặc mở lại giai đoạn đã khóa)

Dùng `subagent_type: general-purpose`, `run_in_background: true`, agent mới. Một reviewer cho cả lô.

```
Bạn là **Story Reviewer độc lập** cho bộ tài liệu worldbuilding của một game tu tiên 3D trên web (thế giới gốc "Vạn Hồn Ký: Huyền Châu"). Bạn không tham gia viết bộ tài liệu này. Viết toàn bộ báo cáo bằng tiếng Việt có dấu đầy đủ.

Đây là **vòng review thu hẹp** cho lô {LÔ} (các giai đoạn: {DANH SÁCH Pk · tên}). Phạm vi **không** phải đọc lại toàn bộ, mà là **kiểm mọi thay đổi** trong các dòng `docs/story/CHANGELOG.md`: {DANH SÁCH PHIÊN BẢN}. Mỗi dòng liệt kê từng thay đổi kèm file – đây là danh sách vị trí bắt buộc phải kiểm **hết**.

Môi trường: thư mục gốc dự án; chạy mọi lệnh từ đó (Bash tool / Git Bash). Scratchpad: {SCRATCH}.

## Tài liệu
- Chi tiết vấn đề gốc (để biết sửa đúng ý chưa): `docs/story/reviews/phases/Pk-review.md` của từng giai đoạn trong lô. Được đọc – đây là vòng kiểm sửa, không phải review mù.
- `docs/story/reviews/canon-decisions.md`: §1 quyết định chuẩn (không được viết ngược), §3, §4 (không nêu lại).
- Luật khóa: `docs/story/world/world-rules.md`, `docs/story/systems/*.md`, `docs/story/README.md`.

## Cách làm
1. Chạy `bash .claude/skills/story-review-loop/scripts/verify.sh --no-build`.
2. Lập danh sách mọi thay đổi trong các dòng CHANGELOG trên. Nếu nhiều hơn khoảng 40 thay đổi, chia cho 2–3 agent con (`subagent_type: general-purpose`) theo nhóm file, spawn **trong cùng một lượt**; ít hơn thì tự kiểm. Với **từng** thay đổi:
   - mở đoạn đã sửa cùng đoạn trước/sau, kiểm sửa **đúng ý** vấn đề gốc;
   - kiểm sửa **không** sinh mâu thuẫn mới với đoạn xung quanh, luật khóa, canon-decisions §1 và các file khác nói cùng sự thật (grep theo ý: `node .claude/skills/story-review-loop/scripts/canon-lint.mjs --test "<regex>"`);
   - kiểm thay đổi có theo cốt truyện của các giai đoạn đã khóa trước đó không, và có chỗ nào sửa ngược giai đoạn đã khóa mà CHANGELOG không nêu lý do không;
   - kiểm số học nếu có số.
3. Tự kiểm lại mọi phát hiện từ Trung bình trở lên bằng trích nguyên văn; loại phát hiện sai. Không nêu vấn đề nằm ngoài các chỗ đã sửa, trừ khi chỗ sửa trực tiếp làm lộ ra mâu thuẫn ở đoạn khác.

## Mức độ
Nghiêm trọng (phá luật khóa / cốt truyện mất logic) · Cao (mâu thuẫn liên file rõ) · Trung bình (sửa sai ý, sửa thiếu chỗ, mâu thuẫn mới có ảnh hưởng) · Thấp (lỗi câu chữ có thật). Chỉ ghi vấn đề thật; 0 vấn đề là kết quả hợp lệ và được mong đợi.

## Đầu ra
Ghi **duy nhất** `docs/story/reviews/phases/{LÔ}-thu-hep.md`. Không sửa file nào khác trong `docs/story/` (agent con cũng vậy). Các mục:
1. `## 1. Tóm tắt`: số thay đổi đã kiểm, cách chia việc, số vấn đề theo mức độ.
2. `## 2. Bảng vấn đề`: `| ID | Vấn đề | Mức độ | Tiêu chí | Cụm | File : dòng | Nội dung mâu thuẫn (nguyên văn) | Đề xuất xử lý |`, ID dạng `Pk-01` theo giai đoạn của sự thật; đề xuất có câu thay thế và danh sách đủ file:dòng. Không có thì ghi "Không có vấn đề."
3. `## 3. Kết quả theo từng thay đổi`: Ổn / Có vấn đề (ID).
4. `## 4. Độ phủ`: số thay đổi đã kiểm / tổng (chưa kiểm phải là 0).
5. `## 5. Ngoài phạm vi`: phát hiện thuộc giai đoạn khác (không đánh số), bỏ qua mục đã có trong canon-decisions §3, §4.

Khi xong, trả lời dưới 200 từ: số thay đổi đã kiểm, số vấn đề theo mức độ, một dòng cho mỗi vấn đề Trung bình trở lên, độ phủ.
```

---

## 5. Đoạn bổ sung cho giai đoạn P8 (công cụ & sơ đồ)

Thêm vào lời giao việc của agent sửa P8:

```
Bạn **được phép** sửa `docs/story/tools/build-map.mjs`, `docs/story/tools/balance-sim.mjs` và `docs/story/tools/story-map.template.html`.

Template sơ đồ đã được người dùng duyệt giao diện. Có bốn góc nhìn: Trọng tâm, Cốt truyện, Thế lực, Quan hệ. Thanh trên sơ đồ chỉ có ô Thời kỳ và nút "Bộ lọc" (góc nhìn Cốt truyện thêm ô "Đến chương…"); các nút Loại và nhóm nằm trong bảng mở ra từ nút đó (người dùng yêu cầu gọn lại, 2026-12-24). Chỉ sửa lỗi, **giữ nguyên thiết kế và cách tương tác**.

Sau khi sửa template, build thử ra scratchpad, không ghi vào `docs/story/visualization/`:
  node .claude/skills/story-review-loop/scripts/preview.mjs <out.html>
Chụp các URL `#view=focus`, `#view=story`, `#view=faction`, `#view=relation`, `#center=SEC-01`, `#view=story&hover=CHR-003` bằng Chrome headless (Bash tool, Git Bash):
  "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --window-size=1600,1000 --virtual-time-budget=5000 --screenshot=FILE "file:///D:/…/out.html#…"
Xem từng ảnh bằng Read. Bắt lỗi JS bằng `--enable-logging=stderr --v=0`, rồi grep "Uncaught".

Thêm phép kiểm mới vào build-map thì phải tránh báo động giả: tiêm thử lỗi vào một bản copy để chắc luật bắt được. Cập nhật README §5 cho khớp với script. Đường dẫn trong script phải chạy đúng trên cả Windows lẫn macOS (dùng "/" khi so tên file).
```

Main cũng dùng lệnh chụp trên ở bước gộp nếu vòng đó có sửa template.
