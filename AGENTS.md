# AGENTS.md — Vạn Hồn Vấn Đạo

Hướng dẫn và quy ước bắt buộc khi làm việc với repo `tu-tien-web`.

## Tổng quan & Tech Stack

- **Thể loại**: MMORPG tu tiên 2D trên trình duyệt.
- **Client**: Phaser 4 + Vite 8 + TypeScript (`src/client/`, build ra `dist/`).
- **Server**: Colyseus 0.18 + Express 5 + PostgreSQL (`src/server/`, build ra `dist-server/`).
- **Runtime**: một tiến trình Node.js phục vụ cả static client, REST API (`/api/*`), `/health` và WebSocket trên cổng `2567`.
- **Package manager**: `pnpm` (phiên bản khóa trong `package.json`), ESM (`"type": "module"`).

## Lệnh thường dùng

```bash
pnpm install
docker compose up -d postgres
export DATABASE_URL=postgres://cuutieu:cuutieu_dev@127.0.0.1:5432/cuutieu

pnpm run dev:server     # :2567 (tsx watch)
pnpm run dev:client     # :5173 (vite.config.ts proxy REST + Colyseus WS sang :2567)

pnpm run typecheck      # tsc --noEmit && tsc -p tsconfig.server.json --noEmit
pnpm run build          # vite build && pnpm run build:server
pnpm test               # build server rồi chạy test/*.test.mjs trên PostgreSQL thật
node test/load.mjs      # load test 20 client (LOAD_CLIENTS=N để đổi số lượng)

# Khôi phục public/assets (bị gitignore, phân phối qua GitHub Release ghim trong scripts/assets.lock, có kiểm tra SHA-256)
FETCH_ONLY=public/assets sh scripts/fetch-assets.sh
pnpm run art            # tải ảnh nguồn, cắt lại ảnh chuyển động, chạy kiểm tra chuẩn hóa (Python 3.12+ và design/requirements.txt)
pnpm run art:write      # như trên và tạo lại son-thon, quai, lop, trang-suc, atlas, icon, catalog
```

- Test yêu cầu PostgreSQL thật (mỗi file test tự tạo và xóa DB riêng). Đổi địa chỉ bằng `TEST_DATABASE_URL` nếu khác `postgres://cuutieu:cuutieu_dev@127.0.0.1:5432/cuutieu`.

## Cấu trúc chính

| Đường dẫn | Vai trò |
|---|---|
| `src/server/WorldRoom.ts` | Phòng chơi Colyseus: di chuyển, chiêu thức, quái/boss, bí cảnh, PvP, reconnect, `savePlayer`/`reloadPlayer` |
| `src/server/character.ts` | Đọc, khóa hàng và ghi nhân vật (`withMyCharacter`, `withCharacters`, `lockCharacters`, `withDefaults`) |
| `src/server/stats.ts` | Nguồn chân lý cho `REALMS`, `TITLE_BONUSES`, `beastBonus`, `computeBonus`, `derivedStats`, `guildBonusPct`, `partyBonusPct` |
| `src/server/rules.ts` | Luật thuần dùng chung giữa server và client (`SKILLS`, `COOLDOWN_MS`, `TOP_LAYER`, `LAYER_CULTIVATION`, `tribulationNeed`, `realmProgress`) — không import module chỉ có ở server |
| `src/server/sects.ts` | 9 tông môn và bảng đổi tên tông cũ (dùng chung). Lý do ghép: `docs/story/game-name-mapping.md` |
| `src/server/world.ts` | Dữ liệu 12 bản đồ, cổng, NPC và quái (`bicanh:*` tạo động trong room, `nongtrai:<characterId>` là nông trại riêng) |
| `src/server/farm.ts`, `farm-rules.ts` | Nông trại: API `/api/farm/*` và luật thuần dùng chung với client (giống cây, vật nuôi, giá, vị trí ô ruộng và chuồng, `baseMap`) |
| `src/server/passages.ts` | Luật đứng ở đâu thì sang được bản đồ khác (dùng chung): gần cổng, hoặc bước vào khu ruộng Sơn Thôn để tới nông trại (không có cổng) |
| `src/client/farm.ts`, `farm.json`, `farm/*.png` | Cảnh nông trại, bố cục trang trí và hình pixel art (sinh bằng `pixel-art/nong-trai/build.py`, nằm trong git) |
| `src/server/{auth,economy,social,progression,life,extras}.ts` | REST routers theo từng hệ |
| `src/client/main.ts` | Phaser scene, bản đồ, VFX, điều khiển |
| `src/client/panel.ts` | Bảng của từng mục (16 mục: 3 trên thanh dưới, 13 trong lưới "Nhiều hơn") gọi REST API và gửi room message |
| `src/client/hud.ts`, `hud.css`, `index.html` | HUD bằng HTML/CSS đặt trên canvas |
| `src/client/giao-dien/`, `skill-icons.ts` | Khung gỗ, khung boss và 42 icon chiêu, sinh bằng `design/giao-dien.py` |
| `src/client/hud-fold.ts` | Trạng thái thu nhỏ của avatar, bảng nhiệm vụ, nhóm nút chiêu: đọc, lưu trên máy người chơi (luật thuần, `test/hud-fold.test.mjs`) |
| `src/client/fullscreen.ts` | Toàn màn hình trên điện thoại: tự bật khi vào game, nút Phóng to/Thu nhỏ trong cụm nút (`test/fullscreen.test.mjs`) |
| `src/client/map-sketch.ts` | Vẽ tay bản đồ nhỏ và bản đồ lớn từ cảnh vật thật, kèm ký hiệu và chú giải |
| `src/client/village.json` | Bố cục vẽ tay của Sơn Thôn (kiểm tra tự động bởi `test/village.test.mjs`) |
| `src/client/son-thon/`, `repo-art.ts` | Art của bản đồ đầu, nằm trong git và được ưu tiên hơn file cùng tên trong `public/assets`; sinh bằng `design/dung-son-thon.py` và `design/chuan-hoa-sprite.py` |
| `src/client/nen/`, `accents.ts` | Nền vẽ liền của 10 bản đồ ngoài làng (`design/dung-nen.py`), ô nào là nước hoặc hư không (`nen.json`, kiểm tra bởi `test/ground.test.mjs`) và chuyển động riêng từng vùng |
| `src/client/quai/` | Quái, boss và thú cưỡi đã chuẩn hóa, cũng do `repo-art.ts` nạp; sinh bằng `design/chuan-hoa-sprite.py` |
| `src/client/looks.ts`, `story-lines.ts`, `portraits.ts`, `chan-dung/` | Hội thoại: sprite và chân dung của từng NPC, lời thoại kèm biểu cảm theo 6 chương, ảnh sinh bằng `design/chan-dung.py` (`test/story-lines.test.mjs`) |
| `src/client/held-keys.ts` | Phím di chuyển đang giữ, tự nhả khi trình duyệt có thể nuốt mất `keyup` (Cmd trên macOS, menu chuột phải, mất focus) |
| `src/client/auto-farm.ts` | Treo máy: chọn mục tiêu, chiêu, hồi máu, điểm dừng (luật thuần, `test/auto-farm.test.mjs`) và cài đặt lưu trên máy người chơi |
| `src/client/walk-target.ts` | Điểm đến khi click chuột hoặc chạm (`WalkTarget`), ngón tay giữ trên bản đồ để lái (`SteeringFinger`): hướng đi, dừng khi tới, giới hạn vùng đi được, đổi tọa độ trang sang bản đồ (luật thuần) |
| `src/server/terrain.ts`, `water-map.ts`, `scenery.ts` | Nước, nhà, cây và đồ vật chặn mọi nhân vật, qua nước chỉ bằng cầu: luật dùng chung cho server và client, kèm tìm đường vòng cho click chuột và treo máy. `water-map.ts` do `design/vung-nuoc.py` sinh. `scenery.ts` do `design/vat-can.mjs` sinh: vật gì đứng ở đâu trên mọi bản đồ (client vẽ các vùng ngoài làng từ đây) và phần chân không đi qua được |
| `src/client/region.ts` | Cây, nhà, đạo cụ, người và thú nhỏ của từng bản đồ (`REGIONS`), chỗ đặt chúng (`dress`), art của NPC (`npcArt`) |
| `src/client/atlas.ts`, `atlas/` | Nạp và giải phóng atlas theo bản đồ. Ảnh trong atlas vẫn gọi bằng tên sprite cũ; sinh bằng `design/dong-atlas.py` |
| `src/client/icon/` | Icon trang bị và linh thú cho bảng, cũng do `design/dong-atlas.py` sinh |
| `design/sprite-dung.mjs`, `catalog.py`, `portal/` | Danh sách sprite mà game có thể gọi tới, và trang catalog ghi trạng thái từng sprite |
| `src/client/poses.ts`, `animator.ts` | Khung chuyển động của mọi nhân vật (số liệu thuần và phần chạy trong scene) |
| `src/client/skill-tiers.ts`, `skill-fx.ts`, `chieu/` | Lớp hiệu ứng chiêu theo cảnh giới, màu theo hệ, mức hiệu ứng (số liệu thuần, phần vẽ, và ảnh sinh bằng `design/chieu-canh-gioi.py`) |
| `src/server/fashion-rules.ts`, `src/client/{wardrobe,dressing,fashion-panel}.ts` | Thời trang: danh mục và mã `look` dùng chung, tô lớp và vị trí đồ (số liệu thuần), ghép khung, bảng thử đồ |
| `src/client/lop/`, `trang-suc/` | Bản đồ lớp của 32 khung đi mặc định và các món cắt từ ảnh mẫu; sinh bằng `design/tach-lop.py` |
| `src/client/daylight.ts`, `lighting.ts` | Ánh sáng, bóng đổ và đèn theo giờ, theo mùa (số liệu thuần và phần vẽ) |
| `src/server/village-life.ts`, `src/client/village-view.ts` | Lịch sinh hoạt của người Sơn Thôn (luật thuần theo giờ, dùng chung) và phần vẽ: dân làng, khói bếp, thuyền, cá, hạc, người ngự kiếm |
| `src/server/weather.ts`, `src/client/weather-view.ts` | Thời tiết từng vùng (luật thuần theo giờ, dùng chung) và phần vẽ mưa, giông, bão tuyết, sao băng, tro lửa |
| `src/server/world-clock.ts`, `clock.ts`, `src/client/world-time.ts` | Đồng hồ thế giới theo giờ Việt Nam, chung cho mọi người chơi |
| `db/schema.sql` | Schema idempotent chạy lại mỗi lần server khởi động |
| `test-server/` | Server test không giới hạn chạy bằng Docker Compose (cổng 2568) để kiểm tra đồ hoạ. `patch.mjs` gỡ giới hạn lúc build image; đổi dòng nó thay thì sửa theo (`test/test-server.test.mjs`) |
| `test/review-fixes.test.mjs` | Test hồi quy cho các lỗi review đã sửa |

## Quy tắc kỹ thuật & bất biến

### 1. TypeScript & Module
- Import tương đối trong `src/server/*` bắt buộc có đuôi `.js` (`moduleResolution: "NodeNext"`).
- Giữ `useDefineForClassFields: false` ở cả `tsconfig.json` và `tsconfig.server.json` (cần cho decorator `@type` của Colyseus Schema).

### 2. PostgreSQL, Transaction & Đồng bộ online
- **Thứ tự khóa chống deadlock**: luôn khóa hàng `characters` trước (đã sort theo `id` qua `lockCharacters`/`withCharacters`), sau đó mới khóa bảng khác (`market_listings`, `auctions`, `trades`, `parties`).
- Mọi REST API thay đổi nhân vật phải đi qua `withMyCharacter` hoặc `withCharacters`. Không ghi trực tiếp bảng `characters` bỏ qua cơ chế flush/reload.
- `WorldRoom.savePlayer` lưu theo phần chênh (`delta`) so với `savedBase` và **không** ghi đè `realm`.
- API chỉ đọc không được kích hoạt `reload()` (tránh vòng lặp client `syncState` → `GET /story`).
- Thay đổi schema trong `db/schema.sql` phải idempotent (`add column if not exists`, `create index if not exists`) và đặt ở cuối file.

### 3. Server Authority & Bảo mật
- Không tin chỉ số chiến đấu gửi từ client (`setBonus` cố ý là handler rỗng). Mọi bonus tính trên server trong `src/server/stats.ts`.
- Mọi khóa tra bảng do client gửi lên phải đi qua `pick()` hoặc `Object.hasOwn` để chặn `constructor`/`__proto__`. Kiểm tra số lượng tiền/giá bằng `amount()`.
- Production (`NODE_ENV=production`) bắt buộc `AUTH_SECRET` tối thiểu 32 ký tự. Không thêm header CORS mở rộng.
- Trên client, mọi dữ liệu từ người chơi/server phải gán qua `textContent` (không dùng `innerHTML`).

### 4. Luật gameplay, kinh tế & cân bằng
- **Boss**: chỉ `world-boss` (`Thái Cổ Lôi Long`) ghi `bossDamage`, chia thưởng thêm `600` Linh Thạch / `300` tu vi và chia `30` chiến công theo sát thương. Boss thường thưởng theo cấp (`level * 8` LT, `25 + level * 10` tu vi), `+10` chiến công cho người kết liễu, hồi sinh sau `60s`.
- **Vùng đỏ boss (telegraph)**: giãn nhịp tối thiểu `4.5s` giữa hai boss cùng bản đồ (`mapUltReadyAt`), `12s` mỗi boss (`bossUltReadyAt`), chỉ báo khi có người trong tầm `650px`.
- **Bí cảnh**: tính thời gian chờ (`DUNGEON_COOLDOWN_MS`) ngay khi vào (`dungeon enter`), không chờ tới lúc mở rương.
- **PvP**: chỉ thưởng chiến công và Linh Thạch khi **cả hai** đều có `characterId` (không tính khách). Khóa hồi chiêu theo `winnerId|loserId`, không dùng tên nhân vật.
- **Tương thích chỉ số khởi đầu**: `test/worldroom.test.mjs` kiểm tra sát thương/bonus khởi đầu chính xác (chưa danh hiệu, chưa bang, chưa đội, linh thú cấp 1). `beastBonus` chỉ cộng khi `level > 1` hoặc đã tiến hóa.
- **Nông trại**: mỗi nhân vật một bản đồ riêng; so tên bản đồ của người chơi với cổng/NPC phải qua `baseMap()`. Tiến độ nằm ở `state.farm`, thời gian chín do server tính. Phím F không bao giờ mua vật nuôi.
- **Đồng hồ thế giới**: người, ánh sáng, thời tiết theo `worldClock` (giờ Việt Nam). Cây trồng, thời gian chờ, giới hạn ngày vẫn theo `Date.now()`. Muốn xem trước một giờ khác thì đặt `WORLD_CLOCK=2026-12-24T18:30` và `WORLD_CLOCK_SPEED`; test chạy ở giờ trời quang (`test/helpers.mjs`).
- **NPC Sơn Thôn đi lại**: vị trí lấy từ `state.npcs`, không lấy từ `NPCS`. Mọi điểm dừng trong `PLACES` phải thoáng, `test/village-life.test.mjs` kiểm tra. NPC có tên không bao giờ vào trong nhà, để lúc nào cũng có người nói chuyện.
- **Sông hồ, nhà, cây**: `terrain.ts` chặn cả người đi bộ, cưỡi thú và ngự kiếm; quái không bị chặn. Đổi nền bản đồ (`dung-nen.py`, `dung-son-thon.py`) thì chạy lại `python3 design/vung-nuoc.py`. Đổi `village.json`, `farm.json`, `region.ts`, vị trí trong `world.ts` hoặc ảnh vật cảnh thì chạy lại `node design/vat-can.mjs`; phần tử thứ năm `true` của một dòng `scenery` là vật lật ngang. Chỉ phần chân (móng nhà, gốc cây) chặn đường, mái và tán thì không. `test/terrain.test.mjs` kiểm tra mọi cổng, NPC, quái vẫn tới được và hai bờ Sơn Thôn chỉ nối nhau qua cầu.
- **Mưa** tự tưới ruộng khi người chơi mở nông trại và tăng tu vi khi câu cá (mưa 1,5 lần, giông 2 lần).
- **Treo máy** chỉ gửi đúng message và gọi đúng API như khi chơi tay; không tự bật PvP, qua cổng, vào bí cảnh hay độ kiếp. Server đánh mục tiêu gần nhất (người trước, quái sau), nên client phải kiểm tra mục tiêu đó trước khi ra chiêu. Tổng nhận được lấy từ message `gain`.
- **Xếp hạng**: luôn sắp theo `bridge desc`, thứ tự cảnh giới trong `REALMS`, `layer desc`, rồi mới tới `cultivation desc`.
- **Thành tựu**: mọi điều kiện danh hiệu phải đạt được trong dữ liệu hiện có (ví dụ `Đạo Tâm Kiên Định` = `4` khớp 4 trải nghiệm `HOA_PHAM`).

### 5. Bản đồ, HUD & Asset
- `public/assets/` bị gitignore và tải qua `scripts/fetch-assets.sh` (POSIX `sh`, ưu tiên `curl`/`wget`). Giữ bước tải/cache trong cả `Dockerfile` và `.github/workflows/ci.yml`.
- **Nguồn hình chính thức** là repo [`ntrhieu98/van-hon-van-dao-story-catalog`](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog): sheet gốc đã duyệt nằm ở `assets/sheets/` (nhân vật ở `nhan-vat/`, chân dung ở `chan-dung/`), gói ảnh cho game là GitHub Release `v*-assets` được ghim trong `scripts/assets.lock`. Vẽ và duyệt hình mới ở repo đó trước, phát hành tag mới, rồi đổi cả ba dòng `ASSET_REPO`, `ASSET_TAG`, `ASSET_SHA256` ở đây. Không quay lại gói cũ của `ntrhieu98/mmorpg2d-tu-tien` vì không còn tải được (404).
- Khung `anim-*`/`cast-*` cắt từ `src/client/assets-raw` bằng `design/cat-sprite.py`: mọi khung của một bộ chung một cỡ canvas, chân ở mép dưới (riêng khung gốc của Đạo Ảnh lệch cỡ, `dong-atlas.py` chuẩn hóa khi đóng atlas). Sửa ảnh xong phải phát hành tag asset mới và đổi `ASSET_TAG` cùng `ASSET_SHA256` trong `scripts/assets.lock`.
- Thêm hoặc đổi sprite trên bản đồ (`region.ts`, `world.ts`, `monster-tex.ts`) thì chạy lại `pnpm run build:server && python design/dong-atlas.py && python design/catalog.py`. `test/atlas.test.mjs` báo nếu quên. Sprite chưa có trong atlas vẫn hiện, nhưng phải tải bằng file lẻ.
- Rời bản đồ thì atlas của nó bị giải phóng. Đừng giữ tham chiếu tới texture của bản đồ cũ; lấy lại theo tên khi vẽ.
- Art nhân vật, quái và bản đồ theo `design/chuan-phong-cach.md`. Chữ và thanh HP phải nằm trên lớp ánh sáng (depth 8) để đọc được ban đêm.
- Không để vật trang trí trên bản đồ che spawn, cổng, NPC hoặc quái:
  - Sơn Thôn (`village.json`) được kiểm tra tự động bởi `test/village.test.mjs` (và không dùng tên từ nguyên tác).
  - Các bản đồ ngoài làng (hàm `scatter` trong `design/vat-can.mjs`) phải dùng đúng đạo cụ/hạt theo theme (không đặt tre/hoa đào/liễu ở Huyết Hải, Tuyết Vực, Hỏa Phượng, map vũ trụ/bí cảnh) và đi qua kiểm tra vùng thoáng `isClear`.
- Hiệu ứng chiêu đi qua `planFor` trong `skill-tiers.ts`: đánh thường không dùng lớp lớn, lĩnh vực chỉ phủ mặt đất (dưới nhân vật và vùng đỏ của boss). Vùng cảnh báo chạy theo giờ thật và tắt khi đòn nổ.
- Thời trang không được đụng chỉ số. Đổi khung đi của `char`/`charf` thì chạy lại `design/tach-lop.py` để bản đồ lớp khớp từng điểm ảnh.
- Chiêu 4 (`rageMode`) không được phủ tối hoặc đặt chân dung lớn che giữa màn hình trong lúc boss đánh.
- Cửa sổ nhỏ dùng chuột (`@media(max-width:1000px),(max-height:560px)`): `#system` phải chừa khoảng trống phía dưới (`calc(100vh - 108px)` / `100dvh`) để không che hàng nút chiêu `.chieu`. Trên cảm ứng (`pointer: coarse`) `#system` chiếm toàn màn hình, cách mép 8px; riêng điện thoại cầm ngang thì `#system` là một cột ở giữa (khối cuối `hud.css`), chừa cụm nút bên phải để chuyển bảng.
- Điện thoại chơi ngang: cầm dọc chỉ hiện `#rotate`; bố cục ngang thấp (từ 667×375, và 798×275 khi còn thanh địa chỉ) nằm trong khối `@media(pointer:coarse) and (orientation:landscape) and (max-height:560px)` của `hud.css`, kèm hai khối nhỏ cho màn hẹp (dưới 740px) và thấp (dưới 340px). Không có cần điều khiển trên màn hình: chạm vào bản đồ để đi. Nút chat ở góc trái dưới, khung chat mở cạnh nút đó (tự lên mép trên khi gõ chữ, vì bàn phím che nửa dưới), chiêu ở giữa, cụm nút bên phải, dưới bản đồ nhỏ là thanh "Nhiệm vụ" (bấm để gập, mở nội dung), rộng bằng cụm nút. Bảng Nhân vật ở đây bỏ các dòng khung avatar đã có (lớp `trung` trong `drawSheet`). Người dùng muốn giao diện ở đây thật nhỏ, nên riêng khối này: ô chiêu nhận chạm 36×40, nút trong cụm nút và trong bảng cao 38, chữ phụ 10px (`--co-10`, không dùng ở màn hình khác); vùng chiêu không có nút thu gọn.
- Khi đổi tên quái trong `src/server/world.ts`, giữ khớp sprite mapping ở `src/client/monster-tex.ts` và chạy `test/monster-tex.test.mjs`.

## Quy ước Git: Commit & Branch

- Commit theo [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). `type` được dùng: `feat`, `fix`, `build`, `chore`, `ci`, `docs`, `style`, `refactor`, `perf`, `test`, `revert`.
- Nhánh theo [Conventional Branch 1.1.0](https://conventionalbranch.org/). `type` được dùng: `feature/` hoặc `feat/`, `bugfix/` hoặc `fix/`, `hotfix/`, `release/`, `chore/`; nhánh do AI agent tạo dùng thêm `ai/`, `claude/`, `codex/`, `copilot/`, `cursor/`. Có số ticket thì đưa vào tên, ví dụ `feature/issue-123-new-login`.
- **Ngôn ngữ bắt buộc (tiếng Anh)**: mọi tên nhánh (branch name), commit message, và comment (comment trong code, PR/issue comment) do agent tạo phải viết bằng **tiếng Anh** (không dùng tiếng Việt có dấu hoặc không dấu).
- **Issue viết bằng tiếng Việt**: tiêu đề và nội dung issue do agent tạo hoặc sửa phải là **tiếng Việt có dấu**, dễ hiểu với người không đọc code, kể cả tên các mục (`Cần làm gì`, `Tiêu chí hoàn thành`, `Bị chặn bởi`). Giữ nguyên tên file, hàm, lệnh, nhãn, thông báo lỗi và tiền tố `type(scope):` nếu có, ví dụ `fix(farm): bỏ phản hồi nông trại cũ sau khi đăng xuất`. Câu hỏi gửi người dùng trong comment của issue cũng viết bằng tiếng Việt; các comment khác vẫn theo quy tắc tiếng Anh ở trên.
- **Artifacts bắt buộc khi tạo PR**: mọi PR do agent tạo phải có bằng chứng lấy từ đúng code của PR, đăng ở cả tab **Artifacts** của PR và mục `## Artifacts` trong mô tả:
  - Thay đổi nhìn thấy được (gameplay, HUD, bản đồ, hiệu ứng): ảnh chụp màn hình, thêm GIF hoặc video nếu là chuyển động; sửa giao diện có sẵn thì kèm ảnh trước và sau.
  - Thay đổi không nhìn thấy được (server, DB, build): phần kết quả chính của lệnh đã chạy (`pnpm test`, `node test/load.mjs`, output của API). PR chỉ sửa tài liệu thì ghi `N/A` kèm lý do trong mô tả, không cần đăng lên tab.
  - Đăng lên tab: viết báo cáo Markdown bằng tiếng Anh rồi chạy `gh pr-artifact publish <PR> --name verification-report --body-file report.md --attach ./demo.mp4`. Mọi ảnh và video đính kèm phải được nhắc tới trong báo cáo. Push thêm commit làm đổi kết quả thì đăng lại cùng `--name` để cập nhật.
  - Đưa ảnh và video vào mô tả: `gh pr edit <PR> --body-file body.md --attach ./demo.mp4`.
  - Lệnh `gh pr-artifact` cần extension `github/gh-pr-artifact` (public preview). Chưa có thì hỏi người dùng trước khi cài; không dùng được thì vẫn giữ mục trong mô tả và báo người dùng.
  - Không dùng đường dẫn trên máy cá nhân, không commit ảnh và video vào nhánh code. Không để lộ token, email hoặc dữ liệu người chơi thật.

## Quy trình sửa & kiểm tra

- Đọc `FIXES.md` trước khi đổi tên nhân vật, địa danh, tông môn hoặc file ảnh (có danh sách tên/ảnh theo nguyên tác còn tồn đọng).
- Không tự ý sửa bộ template trong `.claude/` trừ khi được yêu cầu.
- Với sửa lỗi gameplay/kinh tế/bảo mật: bổ sung test hồi quy vào `test/review-fixes.test.mjs` (hoặc file test tương ứng).
- Trước khi hoàn tất: chạy `pnpm run typecheck && pnpm run build` và `pnpm test` (thêm `node test/load.mjs` nếu chạm `WorldRoom.ts`, khóa DB hoặc giao dịch đồng thời).
- Không tự commit/push khi chưa được yêu cầu; khi làm theo PR thì tách nhánh riêng theo từng mục thay đổi và đặt tên nhánh theo Conventional Branch.

## Agent skills

### Issue tracker

Issue và spec nằm trong GitHub Issues của `giathanh/tu-tien-web` (dùng `gh`). Xem `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: một `GLOSSARY.md` và `docs/adr/` ở gốc repo, chỉ tạo khi cần. Xem `docs/agents/domain.md`.
