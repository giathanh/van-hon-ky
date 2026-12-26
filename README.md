# Vạn Hồn Vấn Đạo: bản chạy trên máy

MMORPG tu tiên 2D trên trình duyệt. Client Phaser 4 (Vite, TypeScript), server Colyseus 0.18 giữ toàn bộ luật chơi, dữ liệu trong PostgreSQL. Một server phục vụ cả trang game, API và WebSocket trên cổng 2567.

Thư mục này là bản đã sửa của gói `cuu-tieu-tien-canh-production.zip`. Danh sách lỗi đã sửa và phần chưa làm nằm trong [FIXES.md](FIXES.md).

## Chạy thử

Cần Docker.

```bash
docker compose up -d --build
```

Mở <http://localhost:2567>, nhập đạo hiệu rồi bấm **Chơi khách ngay**. Server tự tạo bảng khi khởi động.

- Dừng, giữ dữ liệu: `docker compose down`
- Dừng, xóa luôn dữ liệu: `docker compose down -v`

Nếu không đặt `AUTH_SECRET`, server tự sinh khóa mới mỗi lần khởi động và mọi người phải đăng nhập lại. Nhân vật khách khi đó không lấy lại được, nên hãy gắn email trong tab Tài khoản nếu muốn giữ.

### Server test không giới hạn

Để kiểm tra đồ hoạ và animation trên máy hoặc staging, chạy cạnh bản chính ở cổng 2568. Xem [test-server/README.md](test-server/README.md).

### Trên macOS bằng Apple `container` (không cần Docker)

Dành cho macOS 26+ trên Apple Silicon (`arm64`):

```bash
brew install container
sh scripts/start-container.sh up
```

Script tự bật dịch vụ Apple `container`, tạo volume PostgreSQL (`PGDATA=/var/lib/postgresql/data/pgdata`), build image từ `Dockerfile`, chạy cả database và server tại <http://localhost:2567>.

Các lệnh dùng lại hằng ngày:

```bash
sh scripts/start-container.sh up --no-build   # Lần sau bật nhanh, không build lại image
sh scripts/start-container.sh up              # Build lại sau khi sửa code rồi chạy
sh scripts/start-container.sh pg              # Chỉ bật PostgreSQL để dev với pnpm run dev:*
sh scripts/start-container.sh status          # Xem trạng thái container và /health
sh scripts/start-container.sh logs -f         # Xem log server (hoặc `logs pg -f`)
sh scripts/start-container.sh stop            # Dừng tạm, giữ container và dữ liệu
sh scripts/start-container.sh down            # Dừng và xóa container, giữ dữ liệu DB
sh scripts/start-container.sh reset           # Xóa cả container lẫn dữ liệu DB
```

#### Dung lượng ổ cứng

Hằng ngày dùng `up --no-build`, chỉ bỏ `--no-build` khi code đã đổi. Mỗi lần build, Apple `container` giữ cache trong một container riêng tên `buildkit`. `stop` và `down` không tắt cũng không xóa container này, nên cache có thể lớn dần.

```bash
container system df                  # Xem image, container và volume đang chiếm bao nhiêu
container builder delete --force     # Xóa cache build khi không có lần build nào đang chạy; lần build sau sẽ chậm hơn
container image prune                # Xóa image cũ không còn tên
```

Các lệnh trên không đụng tới dữ liệu game. Nhân vật nằm trong volume `cuutieu-pgdata`: đừng chạy `reset`, `container volume rm` hoặc `container volume prune` nếu muốn giữ. Mỗi file đĩa hiện khoảng 550GB trong Finder chỉ là dung lượng tối đa; xem dung lượng thật bằng `du -sh "$HOME/Library/Application Support/com.apple.container"`.

Có thể ghi đè biến môi trường khi cần, ví dụ `AUTH_SECRET="$(openssl rand -hex 32)" PORT=2567 sh scripts/start-container.sh up --no-build`.

## Phát triển

Cần Node.js 22 trở lên và pnpm. Node 22 và 24 có sẵn corepack: chạy `corepack enable`. Node 25 trở lên: `npm install -g corepack` rồi `corepack enable`. Corepack tự dùng đúng phiên bản pnpm ghi trong `package.json`.

```bash
pnpm install
docker compose up -d postgres
export DATABASE_URL=postgres://cuutieu:cuutieu_dev@127.0.0.1:5432/cuutieu
pnpm run dev:server   # :2567
pnpm run dev:client   # :5173, chạy ở cửa sổ khác
```

Dùng Apple `container` thì thay lệnh `docker compose` bằng `sh scripts/start-container.sh pg`. Nếu server trong container đang chạy ở cổng 2567, dừng nó trước bằng `container stop cuutieu-server`.

PowerShell dùng `$env:DATABASE_URL = "..."` thay cho `export`.

## Kiểm tra

```bash
pnpm run typecheck
pnpm test                 # cần PostgreSQL đang chạy, mỗi file test tự tạo rồi xóa database riêng
node test/load.mjs        # LOAD_CLIENTS=50 để đổi số người chơi giả lập
```

Test dùng PostgreSQL thật vì khóa hàng và transaction là phần dễ sai nhất. Đặt `TEST_DATABASE_URL` nếu PostgreSQL không ở địa chỉ mặc định.

## Phím

| Phím | Việc |
|---|---|
| WASD | Di chuyển |
| Chuột trái, chạm | Đi tới chỗ bấm trên bản đồ; giữ và rê ngón tay để đi theo ngón tay |
| Space, 1–4 | Đánh thường, kỹ năng |
| G, H | Pháp bảo, dùng Hồi Xuân Đan |
| P, B | Bật/tắt PvP, gọi boss thế giới |
| F | Nói chuyện, đóng hội thoại, qua cổng |
| T, X | Treo máy (cài đặt ở **Nhiều hơn > Treo máy**), thiền |
| V | Đổi tạo hình Đạo Ảnh |
| C, L, J | Bảng nhân vật, nhiệm vụ, danh sách phím |
| Z | Bản đồ lớn có chú giải |
| Y, U, O, Q | Chợ và đấu giá, thư và bạn, tông môn cùng bang và tổ đội, Đạo Ảnh |
| I / E, K | Túi đồ, Tu luyện trên thanh dưới |
| M | Nhạc |
| Esc | Đóng hội thoại, bảng nhân vật hoặc phím, bảng của từng mục |

Ô chiêu, ô đan, danh mục và thẻ nhiệm vụ trên màn hình đều bấm được.

Điểm danh, chợ, đấu giá, động phủ, thư, tông môn, bang hội và các hệ khác nằm trong nút **Nhiều hơn**.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/server/WorldRoom.ts` | Phòng chơi: di chuyển, chiến đấu, boss, bí cảnh, PvP |
| `src/server/character.ts` | Đọc, khóa và ghi nhân vật. Mọi API đổi nhân vật đều đi qua đây |
| `src/server/{auth,economy,social,progression,life,extras}.ts` | API theo từng hệ |
| `src/server/stats.ts` | Cảnh giới, HP, sát thương, tốc độ |
| `src/server/rules.ts` | Kỹ năng, thời gian hồi chiêu, mốc cảnh giới. Server và client dùng chung |
| `src/server/world.ts` | 11 map, cổng, NPC, quái |
| `src/client/main.ts`, `panel.ts` | Màn chơi và bảng của từng mục |
| `src/client/hud.ts`, `hud.css` | HUD bằng HTML/CSS đặt trên canvas, khung HTML nằm trong `index.html` |
| `design/anh-hud.py` | Tạo icon và chân dung WebP cho HUD vào `public/assets/hud/` |
| `db/schema.sql` | Bảng và ràng buộc, chạy lại nhiều lần được |
| `design/dong-atlas.py`, `design/catalog.py` | Đóng sprite thành atlas theo bản đồ, dựng lại catalog |
| `scripts/assets.lock`, `scripts/fetch-assets.sh`, `scripts/rebuild-art.sh` | Bản phát hành ảnh nguồn đã ghim (tag và SHA-256), script tải có kiểm tra, quy trình tạo lại ảnh một lệnh |
| `portal/` | Trang giới thiệu tĩnh kèm catalog sprite, mở `portal/index.html` |
| `assets-unused/` | Ảnh không còn dùng, không vào bản build |

Khi thêm API đổi tiền hoặc vật phẩm: khóa hàng nhân vật trước (nhiều nhân vật thì theo thứ tự id), rồi mới khóa hàng khác. Làm ngược thứ tự có thể gây deadlock.

## Tạo lại ảnh chuyển động và atlas

Ảnh nguồn (`public/assets`, `src/client/assets-raw`) không nằm trong git. Chúng được tải từ bản phát hành GitHub ghi trong `scripts/assets.lock` (repo, tag và mã SHA-256). Script tải kiểm tra mã này trước khi giải nén: sai mã thì dừng, không giải nén gì. Đổi tag hoặc ảnh thì cập nhật cả ba dòng trong `scripts/assets.lock`; khóa cache của CI và dấu `.release` trong từng thư mục ảnh đi theo file này nên không máy nào dùng nhầm ảnh cũ.

Từ một bản clone sạch, chỉ cần một lệnh (cần Python 3.12 trở lên, `pnpm install` đã chạy):

```bash
python3 -m pip install -r design/requirements.txt
pnpm run art          # tải và kiểm tra ảnh nguồn, cắt lại ảnh chuyển động, chạy mọi kiểm tra chuẩn hóa. Không ghi gì vào file đã theo dõi
pnpm run art:write    # như trên, rồi tạo lại src/client/{son-thon,quai,lop,trang-suc,atlas,icon} và catalog; xem `git status` trước khi commit
```

`pnpm run art` cũng chạy trong CI. Lệnh báo lỗi (thoát khác 0) khi: tải sai mã SHA-256; một bộ `anim-*`/`cast-*` cắt từ ảnh gốc bị thiếu, rỗng hoặc lệch cỡ canvas (`design/kiem-khung.py`); một khung chuyển động trong atlas lệch canvas hoặc chân không ở mép dưới (`design/dong-atlas.py --check`); hoặc ảnh nhân vật, quái, atlas dưới 95 điểm chuẩn hóa (`design/chuan-hoa-sprite.py --check`, `design/dong-atlas.py --check`). Ảnh trong `public/assets` vẫn lấy từ bản phát hành; bước cắt chỉ để kiểm tra, không ghi đè lên đó.

## Giới hạn

- Chỉ chạy một tiến trình server. Muốn chạy nhiều tiến trình phải thêm Redis và cách khác để đồng bộ nhân vật đang online.
- Có 6 chương chính tuyến. Chưa có công thành, raid, sư đồ, đạo lữ, sự kiện xoay vòng.
- Trên điện thoại nên xoay ngang. Màn dọc chơi được nhưng khung hình nhỏ.
