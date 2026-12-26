# Chuẩn phong cách đồ họa

Nguồn: ảnh mẫu trong [issue #45](https://github.com/giathanh/tu-tien-web/issues/45). Áp dụng cho mọi art mới, và cho art cũ khi sửa lại.

## Nhân vật, NPC, quái

| Mục | Chuẩn |
|---|---|
| Tỉ lệ người | 4,5 đến 5 đầu. Issue ghi "khoảng 3 đầu", nhưng đo trên ảnh mẫu là khoảng 4,5 đầu, và bộ mặc định cùng NPC Sơn Thôn đang ở mức này |
| Không dùng | Chibi (khoảng 3 đầu trở xuống), khung còn viền tím chroma-key |
| Viền | Một màu `#261820`, dày 3 px trong file, khoảng 1 px trên màn hình |
| Canvas | Cao 246 px, hình cao tối đa 240 px, mọi khung của một bộ cùng cỡ |
| Pivot | Thân ở trục giữa, chân ở mép dưới (`FOOT = 42` trong `src/client/fx.ts`) |
| Cỡ vẽ | Người 0.34, thỏ 0.2, hồ ly 0.26 (`monsterScale` trong `src/client/monster-tex.ts`) |

`python design/chuan-hoa-sprite.py` tạo các file này, `--check` chấm điểm. Cổng là 95/100: viền tím 30, viền tối 30, chiều cao 15, chân 15, cùng canvas 10. Điểm chỉ đo kỹ thuật, không đo tỉ lệ đầu hay nét vẽ, nên chibi vẫn phải xem bằng mắt.

### Còn phải vẽ lại

Script không đổi được tỉ lệ cơ thể. Các bộ sau là chibi:

- `anim-uyennhi`, `anim-tuyetvu`, `anim-chudat2`, `anim-liumy` (khung đi)
- `cast-uyennhi`, `cast-lamnghich` (khung ra chiêu)
- `mob-rabbit`

## Khung chuyển động

Từ [issue #46](https://github.com/giathanh/tu-tien-web/issues/46). Số khung, thời lượng và tư thế nằm trong `src/client/poses.ts`; `src/client/animator.ts` chạy chúng trong scene.

| Động tác | Số khung | Khi nào chạy |
|---|---|---|
| idle | 4, lặp | Đứng yên: người chơi, NPC, quái, boss |
| walk | 4, lặp | Quái và boss tuần tra, đuổi |
| attack | 4 | Quái và boss ra đòn thường |
| charge | 3, lặp | Boss gồng, trong lúc vùng đỏ cảnh báo tuyệt kỹ |
| cast | 4 | Bộ chưa có khung ra chiêu vẽ riêng |
| hurt | 3 | Bị trúng đòn |
| death | 6 | Hết máu, thân tan dần thành hạt linh khí |
| bend, sit | 5 và 2 | Nhặt đồ, trồng cây; câu cá, thiền định |

- Mặc định các khung được sinh lúc chạy bằng cách uốn một ảnh tĩnh, hàng pixel dưới chân giữ nguyên nên không nhảy pivot. Quái mới chỉ cần một ảnh là có đủ động tác.
- Khung vẽ tay thay khung sinh khi có dòng trong bảng `DRAWN` của `poses.ts`. Hiện chỉ có `mob-fox*`, cắt từ `design/mau-hanh-dong.png` bằng `design/chuan-hoa-sprite.py`. `char-hurt-*` và `char-death-*` vẽ người chơi nam cũ nên game không dùng nữa.
- Hàng idle trong ảnh mẫu không dùng, vì áo khác bộ khung đi hiện có.
- Ảnh nhìn nghiêng phải khai hướng trong bảng `FACING`, nếu không sẽ không được lật theo mục tiêu.
- Quái, boss và thú cưỡi của các bản đồ khác nằm trong `src/client/quai/`, cùng chuẩn viền và canvas.
- Khung nằm, quỳ được phép thấp hơn khung đứng; phần còn lại chấm như trên.

## Chân dung hội thoại

Từ [issue #51](https://github.com/giathanh/tu-tien-web/issues/51). Mỗi ảnh 160x190 pixel, sáu biểu cảm: `vui`, `gian`, `buon`, `ngacnhien`, `lanh`, `ngodao`.

| Nhóm | Nguồn ảnh |
|---|---|
| Toàn bộ 12 Đạo Ảnh và 5 NPC Sơn Thôn, Nông Trại (17 nhân vật chính) | Cắt từ bảng vẽ 3×2 trong `design/chan-dung-mau/<slug>.webp` bằng `python3 design/chan-dung.py --sheets`. Bảng của 12 Đạo Ảnh có nền magenta phẳng: script tách nền, canh sáu ô theo ô bình thản rồi vẽ nền trời và quầng sáng phía sau. Bảng gốc ở repo catalog, `assets/sheets/chan-dung/` |
| 9 NPC phụ | Bán thân cắt từ sprite, một vẻ mặt duy nhất |

- Tóc, mũ, áo luôn khớp sprite vì cùng một ảnh gốc. Đổi `art` trong `src/client/looks.ts` thì đổi cả bảng `DRAWN`, `CAST` hoặc `MINOR` trong `design/chan-dung.py` rồi chạy lại script.
- Tọa độ mắt, lông mày, miệng trong `CAST` đo tay trên sprite gốc.
- Biểu cảm đi theo từng câu trong `src/client/story-lines.ts`, không theo nhân vật.

## Hiệu ứng chiêu

| Cảnh giới | Lớp thêm vào |
|---|---|
| Ngưng Khí | Một vệt sáng, đòn nổ nhỏ |
| Trúc Cơ | Trận văn dưới chân |
| Kết Đan | Hư ảnh vũ khí xòe quạt rồi lao tới, ấn pháp |
| Nguyên Anh | Nguyên anh hiện sau lưng, vòng pháp luân |
| Hóa Thần trở lên | Lĩnh vực phủ mặt đất, đá bay, sét |

Màu theo hệ của vũ khí: hỏa (Đao, Quyền), băng (Kiếm, Trượng), lôi (Thương, Bút), mộc (Cung, Quạt). Lớp sáng lưu màu trắng trong `src/client/chieu/`, game nhuộm màu lúc vẽ. Vệt, kiếm, ấn, sét, nguyên anh cắt từ `design/mau-chieu-thuc.webp`; trận văn, pháp luân, vòng cảnh báo, đá vẽ bằng script. Mức hiệu ứng (phím N): tự động, đầy đủ, gọn.

## Thời trang tách lớp

- Tóc, y phục, đai, giày là lớp tô lại trên chính khung đi, theo bản đồ lớp cùng cỡ canvas, nên đổi đồ không làm nhảy pivot. Vũ khí và ngọc quan vẽ thẳng vào khung.
- Bộ mặc định không vẽ sẵn vũ khí. Vũ khí của từng hệ được đặt vào tay: ảnh trong `src/client/trang-suc/binh-khi/` do `design/binh-khi.py` cắt từ icon binh khí, chỗ cầm ở `HELD`, vị trí nắm tay của từng khung ở `FIST` trong `src/client/wardrobe.ts`. Hệ Quyền để tay không. Vũ khí thời trang được ưu tiên hơn vũ khí của hệ.
- Cánh, hào quang, pháp bảo, dấu chân là ảnh rời quanh người. Cánh ở sau thân, trừ khi nhìn từ sau lưng.
- Mỗi món ghi rõ nguồn: nét vẽ mới, biến thể màu, hay hình có sẵn.

## Cuộc sống và thời tiết

- Hạc và thuyền trong `src/client/son-thon/life/` cắt từ tranh mẫu `design/mau-cuoc-song.webp` bằng `design/cat-cuoc-song.py`: khoanh tay, trả màu hoàng hôn về trung tính, cánh hạc co giãn quanh vai thành bốn khung.
- Khói, cá, vệt kiếm quang, mưa, tuyết, sao băng vẽ bằng code. Dân làng dùng lại `npc-villager2-*`, bước đi do `poses.ts` uốn từ ảnh tĩnh.
- Người bay ở depth 7,6: trên mái nhà, dưới lớp ánh sáng (8). Thời tiết ở depth 8,2: dưới tên và thanh HP (8,4 trở lên).
- Đèn trong nhà chỉ sáng khi trời tối và chủ nhà đã về. Đèn lồng ngoài đường sáng theo giờ.
- Chớp là một quầng sáng tắt dần trong nửa giây, cách nhau ít nhất 6 giây. Người bật giảm chuyển động không thấy chớp, sao băng, khói.

## Giao diện

- Khung gỗ góc mây (`khung.webp`), khung rồng của thanh boss (`boss.webp`) cắt từ `design/mau-giao-dien.webp`; icon chiêu (`chieu.webp`) ghép từ hiệu ứng và binh khí trong kho. Tất cả do `design/giao-dien.py` dựng vào `src/client/giao-dien/`.
- Bảng lớn có góc chạm mây, bề mặt nhỏ chỉ có viền gỗ chỉ vàng. Tiêu đề dùng Charm, chữ đọc dùng Alegreya Sans.
- Ban ngày nền ngọc nhạt chữ mực, ban đêm (`body.dem`) nền ngọc sẫm chữ ngà. Chữ màu ngọc và chu sa dùng `--chu-ngoc`, `--chu-son`, không dùng `--ngoc`, `--son` là màu nền.
- Bản đồ nhỏ và bản đồ lớn vẽ bằng `map-sketch.ts` từ đúng những vật đang có trên bản đồ. Thêm loại cảnh vật mới thì thêm ký hiệu ở đó.

## Bản đồ

- Màu lấy từ ảnh mẫu: cỏ vàng ấm, đường đá màu kem, nước xanh ngọc, đèn lồng đỏ làm điểm nhấn.
- Nền chỉ vẽ bóng tiếp xúc ngay dưới chân vật. Bóng nắng do `src/client/lighting.ts` vẽ theo giờ.
- Giờ, màu ánh sáng, mùa và vị trí đèn nằm trong `src/client/daylight.ts`. Thêm vật phát sáng thì thêm một dòng vào `LAMPS`.
- Chất liệu nền (cỏ, tuyết, lá, đất, đá, nước, vách) cắt từ ảnh mẫu của [issue #52](https://github.com/giathanh/tu-tien-web/issues/52) (`design/mau-dia-hinh.webp`). `design/chat_lieu.py` may các mảnh nhỏ thành tấm lớn không thấy đường ghép, và đổi màu theo vùng mà giữ nét vẽ.
- Không xếp ô vuông trên bản đồ. Bờ nước, mép đường, vách đá và ranh giới cỏ, cát, tuyết đều là mặt nạ có mép sờn theo nhiễu, vẽ một lần bằng `design/dung-nen.py` ra ảnh 1600x1100, dưới 420 KB mỗi bản đồ.
- Bờ nước gồm bốn dải theo cùng một đường viền: cát khô, cát ướt, bọt trắng, nước sâu dần.
- Chuyển động riêng từng vùng nằm trong `src/client/accents.ts`: sóng đỏ Huyết Hải, bão tuyết Tuyết Vực, sao rơi ở các bản đồ sao, mây cuộn Cầu Đạp Thiên, bọt dung nham Hỏa Phượng Quốc, hồ sen và thác Sơn Thôn.
- Sơn Thôn: sửa `src/client/village.json`, chạy `python design/dung-son-thon.py`, rồi chạy `test/village.test.mjs`.
- Nhà Sơn Thôn đều vẽ quay mặt xuống bên trái. Nhà ở phía tây đường chính thì thêm giá trị thứ năm `true` trong `village.json` để lật ngang, cho hai bên đường quay vào nhau. Cửa và ống khói của nhà nằm trong `src/server/village-life.ts`, dời hoặc lật nhà thì sửa theo.

## Atlas

- Mỗi bản đồ một atlas, cộng atlas `chung` (nhân vật, hiệu ứng dùng mọi nơi) và một atlas cho mỗi Đạo Ảnh. Danh sách sprite do `design/liet-ke-sprite.mjs` lấy thẳng từ luật game.
- `python design/dong-atlas.py` khử viền tím, bỏ mảnh vụn, đưa nhân vật về cùng canvas có chân ở mép dưới. `--check` chấm lại theo thang trên; dưới 95 điểm là phải sửa.
- Trang ảnh có cạnh là lũy thừa của 2, tối đa 2048, lưu WebP không mất dữ liệu với 128 màu. WebP nén mất dữ liệu làm lem màu tím vào viền tối và kéo điểm xuống dưới 95, nên chỉ dùng cho hiệu ứng phát sáng và Đạo Ảnh.
- Trạng thái trong catalog: "đã vào gameplay" khi mã nguồn có thể gọi tới sprite, "đã loại" khi hình bị cắt cụt hoặc chỉ là mảnh vụn, còn lại là "chỉ catalog".
