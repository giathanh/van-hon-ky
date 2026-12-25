# BẢNG QUY ĐỔI TÊN TRONG GAME: TÔNG MÔN VÀ CHIÊU

> Duyệt ngày 25/12/2026. Ghi lại tên cũ, tên mới và lý do, để tra khi dữ liệu người chơi hoặc log còn mang tên cũ.
> Nguồn chạy thật là code: `src/server/sects.ts` (tông) và `SKILLS` trong `src/server/rules.ts` (chiêu). Sửa code thì sửa bảng này.
> Bản đồ, nhân vật, Đạo Ảnh: PR #114. Quái: PR #115.

Chỉ tên thay đổi. Sát thương, hồi chiêu, linh lực, hình và màu hiệu ứng giữ nguyên.

## 1. Người đã vào tông cũ

Tên tông lưu trong `state.sect`. Khi máy chủ nạp nhân vật, `withDefaults()` đổi tên cũ sang tên mới; cống hiến và số nhiệm vụ trong ngày giữ nguyên. Tên lạ không bị xóa.

| Tông cũ | Tông mới | Lý do ghép |
|---|---|---|
| Cửu Tiêu Tông | Thiên Phong Kiếm Các | Cùng gợi trời cao, là tông đầu danh sách |
| Huyền Đạo Tông | Huyền Thuẫn Tông | Gần tên nhất |
| Vân Thiên Tông | Thanh Hà Dược Cốc | Ghép theo cảm nhận, không có căn cứ chắc |
| Luyện Hồn Tông | Huyền Âm Các | Cùng đánh vào tinh thần |
| Thiên Cơ Tông | Thiên Cơ Lâu | Gần như trùng tên |

Bốn tông không có người cũ chuyển tới: Huyết Nham Đao Môn, Phá Quân Thương Tông, Thiên Công Lô Phủ, Vạn Linh Ngự Thú Cốc.

## 2. Tên chiêu

Người chơi vào tông nào cũng được, không phụ thuộc hệ vũ khí. Tên hệ (Kiếm, Đao, …) lưu trong nhân vật nên giữ nguyên; tên chiêu không lưu.

| Hệ | Lấy tên từ | Đánh thường | Chiêu 1 | Chiêu 2 | Chiêu 3 (hồi máu) | Tuyệt chiêu |
|---|---|---|---|---|---|---|
| Kiếm | SEC-01 | Kiếm Khí → **Lưu Vân Thứ** | Phi Kiếm → **Phong Hồi** | Kiếm Vũ → **Tật Phong Hoàn** | Ngự Kiếm Hộ Thể → **Thanh Phong Bất Tuyệt** | Sát Lục Tiên Quyết → **Thập Tam Kiếm Ảnh** |
| Đao | SEC-02 | Đao Mang → **Bán Nguyệt** | Liệt Hỏa Đao → **Cuồng Lang Đột** | Cuồng Đao Trảm → **Sa Bạo Trảm** | Hỏa Diễm Hộ Thân → **Huyết Nham Luyện Thể** | Phần Thiên Đao Ý → **Huyết Nguyệt Đương Không** |
| Thương | SEC-03 | Thương Mang → **Phá Giáp Thứ** | Phá Quân Thương → **Hồi Mã Thương** | Long Nha Đột Thứ → **Tuyết Lạc Liên Thứ** | Kim Chung Tráo → **Thiết Bích Trận** | Thiên Long Phá → **Phá Quân Nhất Kích** |
| Quyền | SEC-06 | Cổ Thần Quyền → **Sơn Hoành** | Sơn Băng Quyền → **Nham Tiết** | Địa Liệt → **Sơn Băng** | Kim Cương Thể → **Định Căn** | Cổ Thần Nhất Kích → **Thất Thủ Quy Nhất** |
| Trượng | SEC-07 | Thủy Tiễn → **Lạc Diệp** | Băng Phong → **Xuyên Huyệt** | Cam Lộ Thuật → **Thanh Vụ** | Thủy Mạc Thiên Hoa → **Hồi Xuân Liên Châm** | Huyền Băng Tiên Pháp → **Bách Mạch Quy Nguyên** |
| Bút | SEC-08 | Mặc Kiếm → **Tinh La** | Cấm Chế Phù → **Thiên La Võng** | Sơn Hà Đồ → **Tử Môn** | Định Thân Thuật → **Hưu Môn** | Nhân Quả Bút Ý → **Bát Môn Kim Tỏa** |
| Quạt | SEC-09 | Phong Nhận → **Loạn Huyền** | Cuồng Phong → **Đoạn Huyền** | Mê Hồn Phiến → **Khấp Huyết Điệu** | Thanh Phong Hộ Thể → **Lưu Thủy** | Cửu Thiên Cương Phong → **Vọng Nguyệt** |
| Cung | Tán tu | Linh Tiễn | Truy Hồn Tiễn | Vạn Tiễn Tề Phát | Phong Hành Thuật | Lý Quảng Thần Tiễn → **Xuyên Vân Thần Tiễn** |

- Truyện không có tông dùng quyền, trượng, quạt hay bút, nên bốn hệ này mượn chiến pháp của tông có tính chất gần nhất.
- **Trượng** gượng nhất: chiêu trong truyện dùng châm, hiệu ứng trong game vẫn màu xanh băng.
- **Cung** không thuộc tông nào ([weapons.md](systems/weapons.md)). Chỉ tuyệt chiêu đổi tên, vì Lý Quảng là nhân vật lịch sử có thật. "Xuyên Vân Thần Tiễn" đặt riêng cho game, không có trong truyện.
- "Huyết Nham Luyện Thể" là tên rút gọn của tâm pháp Huyết Nham Luyện Thể Quyết, dùng cho phím hồi máu.

## 3. Chỗ tên chưa khớp với tác dụng

Vài chiêu trong truyện có tác dụng khác, ví dụ Thiết Bích Trận cần ba người và Định Căn chống đẩy lùi. Trong game, chiêu 3 của mọi hệ chỉ hồi máu cho bản thân. Làm đúng tác dụng là việc cân bằng riêng.
