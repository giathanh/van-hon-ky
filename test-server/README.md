# Server test không giới hạn

Bản game riêng để người hoặc agent kiểm tra đồ hoạ UI và animation. Có PostgreSQL và dữ liệu riêng, chạy cùng lúc với bản chính (cổng 2567) được.

**Khác bản chính:** chiêu không tốn linh lực và cách nhau 0,45 giây, không cần có quái vẫn ra hiệu ứng, không chết, không hết Linh Thạch hay vật phẩm, không phải chờ bí cảnh, boss, câu cá, hái thuốc, cây chín sau 10–50 giây. Muốn xem hồi chiêu dài hoặc thông báo "không đủ" thì dùng bản chính.

## Chạy trên máy

Cần Docker. Chạy ở thư mục gốc của repo:

```bash
docker compose -f test-server/docker-compose.yml up -d --build --wait
```

Mở <http://localhost:2568>. Lần đầu phải tải thư viện và bộ hình, các lần sau dùng cache của Docker.

| Việc | Lệnh (thêm `docker compose -f test-server/docker-compose.yml` phía trước) |
|---|---|
| Tắt, giữ dữ liệu | `down` |
| Mở lại, không build | `up -d --wait` |
| Cập nhật theo code mới | `up -d --build --wait` |
| Xoá sạch, tạo lại 8 tài khoản ở lần mở sau | `down -v` |
| Xem log | `logs -f server` |

## Chạy ở staging

Server này không có giới hạn và mật khẩu tài khoản test nằm trong file này, nên khi máy khác vào được thì bắt buộc có khóa. Thiếu `TEST_KEY` (tối thiểu 16 ký tự) server sẽ không khởi động.

```bash
export TEST_KEY=$(openssl rand -hex 16) AUTH_SECRET=$(openssl rand -hex 32)
echo "$TEST_KEY"   # cất vào nơi giữ mật khẩu của team, không commit
TEST_BIND=0.0.0.0 docker compose -f test-server/docker-compose.yml up -d --build --wait
```

- Mỗi trình duyệt mở `http://<máy staging>:2568/?key=<TEST_KEY>` một lần, sau đó dùng bình thường.
- Có reverse proxy trên cùng máy thì đặt `TEST_BIND=127.0.0.1` và vẫn đặt `TEST_KEY`. Nên có HTTPS, vì khóa đi qua mạng.
- Khóa chặn trang game, API, phòng chơi và `/dev`. Đừng dùng server này với dữ liệu người chơi thật.

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `TEST_BIND` | `127.0.0.1` | Địa chỉ nhận kết nối |
| `TEST_PORT` | `2568` | Cổng |
| `TEST_KEY` | trống | Khóa truy cập, bắt buộc khi `TEST_BIND` khác `127.0.0.1` |
| `AUTH_SECRET` | ngẫu nhiên mỗi lần mở | Đặt cố định để không phải đăng nhập lại |
| `WORLD_CLOCK` | `2026-12-24T13:21` | Giờ trong game lúc khởi động |

## Tài khoản

`test1@test.local` đến `test8@test.local`, mật khẩu `test12345`. Có sẵn mọi thú cưỡi, cánh, thời trang, danh hiệu và Đạo Ảnh.

| Số | Nhân vật | Cảnh giới | Số | Nhân vật | Cảnh giới |
|---|---|---|---|---|---|
| 1 | Test Kiếm | Ngưng Khí tầng 5 | 5 | Test Cung | Hóa Thần |
| 2 | Test Đao | Trúc Cơ | 6 | Test Quạt | Vấn Đỉnh |
| 3 | Test Trượng | Kết Đan | 7 | Test Thương | Đại Thiên Tôn |
| 4 | Test Quyền | Nguyên Anh | 8 | Test Bút | Đạp Thiên |

## Hướng dẫn cho agent

- Mỗi agent dùng một tài khoản riêng: đăng nhập trùng thì phiên cũ bị đá ra.
- Phím: Space và 1–4 là chiêu, G pháp bảo, H đan, F tương tác, Z bản đồ.
- Trước khi xem hiệu ứng, chạy `localStorage.setItem('cuutieu-hieu-ung','full')` trong console rồi tải lại trang, nếu không game tự giảm hiệu ứng khi máy chậm.
- Đổi trạng thái bằng `/dev` (GET) khi nhân vật đang trong game, ghép tham số tuỳ ý:

```text
/dev                                              người online và mọi giá trị hợp lệ
/dev?name=Test Cung&map=tuyetvuc&x=700&y=500      sang bản đồ khác
/dev?name=Test Cung&realm=Kết Đan&weapon=Đao      đổi cảnh giới, vũ khí
/dev?name=Test Cung&hour=21&weather=baotuyet      đổi giờ, thời tiết
/dev?name=Test Cung&hp=0                          ngã xuống rồi hồi sinh
/dev?name=Test Cung&god=0                         cho phép chết như bình thường
```

Giờ và thời tiết chung cho cả server, nên khi nhiều agent chạy cùng lúc chỉ để một agent đổi.

## Khi sửa code game

Giới hạn được gỡ lúc build image bằng `patch.mjs`, trong code game không có công tắc nào. Nếu `test/test-server.test.mjs` báo lỗi thì một dòng mà `patch.mjs` thay đã đổi: sửa lại dòng đó trong `patch.mjs`.
