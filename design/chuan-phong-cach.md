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

## Bản đồ

- Màu lấy từ ảnh mẫu: cỏ vàng ấm, đường đá màu kem, nước xanh ngọc, đèn lồng đỏ làm điểm nhấn.
- Nền chỉ vẽ bóng tiếp xúc ngay dưới chân vật. Bóng nắng do `src/client/lighting.ts` vẽ theo giờ.
- Giờ, màu ánh sáng, mùa và vị trí đèn nằm trong `src/client/daylight.ts`. Thêm vật phát sáng thì thêm một dòng vào `LAMPS`.
- Sơn Thôn: sửa `src/client/village.json`, chạy `python design/dung-son-thon.py`, rồi chạy `test/village.test.mjs`.
