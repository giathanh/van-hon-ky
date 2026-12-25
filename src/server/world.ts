export const MAPS = {
 "village": {
  "name": "Sương Khẩu",
  "theme": "village"
 },
 "sect": {
  "name": "Thiên Phong Sơn",
  "theme": "sect"
 },
 "battlefield": {
  "name": "Xích Sa Mạc",
  "theme": "battlefield"
 },
 "sea": {
  "name": "Huyết Nham Hiệp",
  "theme": "sea"
 },
 "cave": {
  "name": "Động Phủ Cá Nhân",
  "theme": "cave"
 },
 "chutuoc": {
  "name": "Thiên Công Thành",
  "theme": "chutuoc"
 },
 "tuyetvuc": {
  "name": "Bắc Cương",
  "theme": "tuyetvuc"
 },
 "thienvan": {
  "name": "Vạn Tượng Thành",
  "theme": "thienvan"
 },
 "lathien": {
  "name": "Diêu Quang Mộng Cảnh",
  "theme": "lathien"
 },
 "dongphugioi": {
  "name": "Thái Hằng Di Chỉ",
  "theme": "dongphugioi"
 },
 "tiencuong": {
  "name": "Vạn Linh Cốc",
  "theme": "tiencuong"
 },
 "dapthien": {
  "name": "Vực Khởi Nguyên",
  "theme": "dapthien"
 },
 "nongtrai": {
  "name": "Nông Trại",
  "theme": "nongtrai"
 }
} as const;
export const PORTALS = [
 {
  "id": "p-village-sect",
  "map": "village",
  "x": 800,
  "y": 150,
  "to": "sect",
  "tx": 800,
  "ty": 900,
  "label": "Thiên Phong Sơn"
 },
 {
  "id": "p-sect-village",
  "map": "sect",
  "x": 800,
  "y": 980,
  "to": "village",
  "tx": 800,
  "ty": 240,
  "label": "Sương Khẩu"
 },
 {
  "id": "p-sect-battle",
  "map": "sect",
  "x": 1450,
  "y": 300,
  "to": "battlefield",
  "tx": 180,
  "ty": 550,
  "label": "Xích Sa Mạc"
 },
 {
  "id": "p-battle-sect",
  "map": "battlefield",
  "x": 100,
  "y": 550,
  "to": "sect",
  "tx": 1360,
  "ty": 300,
  "label": "Thiên Phong Sơn"
 },
 {
  "id": "p-battle-sea",
  "map": "battlefield",
  "x": 1480,
  "y": 850,
  "to": "sea",
  "tx": 220,
  "ty": 850,
  "label": "Huyết Nham Hiệp"
 },
 {
  "id": "p-sea-battle",
  "map": "sea",
  "x": 120,
  "y": 850,
  "to": "battlefield",
  "tx": 1390,
  "ty": 850,
  "label": "Xích Sa Mạc"
 },
 {
  "id": "p-sea-chutuoc",
  "map": "sea",
  "x": 1450,
  "y": 220,
  "to": "chutuoc",
  "tx": 220,
  "ty": 850,
  "label": "Thiên Công Thành"
 },
 {
  "id": "p-chutuoc-sea",
  "map": "chutuoc",
  "x": 120,
  "y": 850,
  "to": "sea",
  "tx": 1360,
  "ty": 220,
  "label": "Huyết Nham Hiệp"
 },
 {
  "id": "p-chutuoc-tuyet",
  "map": "chutuoc",
  "x": 1450,
  "y": 220,
  "to": "tuyetvuc",
  "tx": 220,
  "ty": 850,
  "label": "Bắc Cương"
 },
 {
  "id": "p-tuyet-chutuoc",
  "map": "tuyetvuc",
  "x": 120,
  "y": 850,
  "to": "chutuoc",
  "tx": 1360,
  "ty": 220,
  "label": "Thiên Công Thành"
 },
 {
  "id": "p-tuyet-thienvan",
  "map": "tuyetvuc",
  "x": 1450,
  "y": 220,
  "to": "thienvan",
  "tx": 220,
  "ty": 850,
  "label": "Vạn Tượng Thành"
 },
 {
  "id": "p-thienvan-tuyet",
  "map": "thienvan",
  "x": 120,
  "y": 850,
  "to": "tuyetvuc",
  "tx": 1360,
  "ty": 220,
  "label": "Bắc Cương"
 },
 {
  "id": "p-thienvan-lathien",
  "map": "thienvan",
  "x": 1450,
  "y": 220,
  "to": "lathien",
  "tx": 220,
  "ty": 850,
  "label": "Diêu Quang Mộng Cảnh"
 },
 {
  "id": "p-lathien-thienvan",
  "map": "lathien",
  "x": 120,
  "y": 850,
  "to": "thienvan",
  "tx": 1360,
  "ty": 220,
  "label": "Vạn Tượng Thành"
 },
 {
  "id": "p-lathien-dongphu",
  "map": "lathien",
  "x": 1450,
  "y": 220,
  "to": "dongphugioi",
  "tx": 220,
  "ty": 850,
  "label": "Thái Hằng Di Chỉ"
 },
 {
  "id": "p-dongphu-lathien",
  "map": "dongphugioi",
  "x": 120,
  "y": 850,
  "to": "lathien",
  "tx": 1360,
  "ty": 220,
  "label": "Diêu Quang Mộng Cảnh"
 },
 {
  "id": "p-dongphu-tiencuong",
  "map": "dongphugioi",
  "x": 1450,
  "y": 220,
  "to": "tiencuong",
  "tx": 220,
  "ty": 850,
  "label": "Vạn Linh Cốc"
 },
 {
  "id": "p-tiencuong-dongphu",
  "map": "tiencuong",
  "x": 120,
  "y": 850,
  "to": "dongphugioi",
  "tx": 1360,
  "ty": 220,
  "label": "Thái Hằng Di Chỉ"
 },
 {
  "id": "p-tiencuong-dapthien",
  "map": "tiencuong",
  "x": 1450,
  "y": 220,
  "to": "dapthien",
  "tx": 220,
  "ty": 850,
  "label": "Vực Khởi Nguyên"
 },
 {
  "id": "p-dapthien-tiencuong",
  "map": "dapthien",
  "x": 120,
  "y": 850,
  "to": "tiencuong",
  "tx": 1360,
  "ty": 220,
  "label": "Vạn Linh Cốc"
 },
 {
  "id": "p-village-farm",
  "map": "village",
  "x": 420,
  "y": 810,
  "to": "nongtrai",
  "tx": 1360,
  "ty": 650,
  "label": "Nông Trại"
 },
 {
  "id": "p-farm-village",
  "map": "nongtrai",
  "x": 1490,
  "y": 650,
  "to": "village",
  "tx": 515,
  "ty": 800,
  "label": "Sương Khẩu"
 }
];
export const NPCS = [
 {
  "id": "npc-laonong",
  "name": "Lão Nông",
  "role": "Trông coi nông trại",
  "map": "nongtrai",
  "x": 800,
  "y": 530,
  "color": "#d8c078",
  "dialogue": "Đất này là của ngươi. Lại gần ô ruộng để gieo hạt, chín thì gặt. Heo ăn lúa, dê ăn rau cải, bò ăn bắp; cho ăn rồi chờ một lúc là có thịt, có sữa. Nông sản thừa cứ bán ở bảng Nông trại."
 },
 {
  "id": "npc-ly",
  "name": "Ôn Dư",
  "role": "Y sư Thanh Hà Dược Cốc",
  "map": "village",
  "x": 525,
  "y": 800,
  "color": "#bfe7c8",
  "dialogue": "Thuốc này cứu được người, ta không hỏi người đó thuộc phe nào. Linh thảo quanh ruộng đang vào mùa, ta hái một ít rồi lại đi."
 },
 {
  "id": "npc-vuong",
  "name": "Tàn Niệm",
  "role": "Hồn trong Cổ Hoàn",
  "map": "village",
  "x": 1330,
  "y": 290,
  "color": "#bfe7df",
  "dialogue": "Ngươi đến rồi. Ta gọi tên ngươi suốt đêm qua, dù ta và ngươi chưa từng gặp nhau."
 },
 {
  "id": "npc-truong",
  "name": "Trưởng Thôn",
  "role": "Sương Khẩu",
  "map": "village",
  "x": 712,
  "y": 585,
  "color": "#d8b078",
  "dialogue": "Đêm qua hồn thú tràn xuống, đúng lúc miếu cổ sau thôn phát sáng. Bầy thỏ còn quanh bìa rừng phía đông, ngươi đuổi bớt giúp bà con."
 },
 {
  "id": "npc-thuong",
  "name": "Âu Dã Bình",
  "role": "Trưởng lão Thiên Công Lô Phủ",
  "map": "village",
  "x": 470,
  "y": 580,
  "color": "#f2d38a",
  "dialogue": "Dựng lại cả một ngôi làng, thứ thiếu nhất là đinh chứ không phải thần binh. Ra bìa rừng thì tập với bầy thỏ trước, hồ ly khó đối phó hơn."
 },
 {
  "id": "npc-tudo",
  "name": "Hạ Hầu Liệt",
  "role": "Huyết Nham Đao Môn",
  "map": "sect",
  "x": 620,
  "y": 360,
  "color": "#ffb08a",
  "dialogue": "Người Đao Môn đứng trên núi của Kiếm Các, lạ lắm hả? Ta lên thăm bạn, tiện thể ăn chực."
 },
 {
  "id": "npc-hongdiep",
  "name": "Lạc Thanh Y",
  "role": "Thiên Phong Kiếm Các",
  "map": "sect",
  "x": 980,
  "y": 360,
  "color": "#b9dcff",
  "dialogue": "Kiếm Thê có 81 bậc. Ngươi leo tới đây là đủ tư cách hỏi ta một câu."
 },
 {
  "id": "npc-liumi",
  "name": "Tịch Dao",
  "role": "Các chủ Huyền Âm Các",
  "map": "battlefield",
  "x": 520,
  "y": 420,
  "color": "#e7b7ff",
  "dialogue": "Gió cát ở đây có nhịp. Ngươi đứng yên một khắc, tự khắc sẽ nghe ra."
 },
 {
  "id": "npc-thanhthuy",
  "name": "Tô Vấn",
  "role": "Thiên Cơ Lâu",
  "map": "battlefield",
  "x": 1050,
  "y": 650,
  "color": "#a8c8ff",
  "dialogue": "Ta nói ba câu thì một câu là thật. Câu này là câu thứ mấy, ngươi đoán xem?"
 },
 {
  "id": "npc-thacsam",
  "name": "Hạ Hầu Trấn",
  "role": "Môn chủ Huyết Nham Đao Môn",
  "map": "sea",
  "x": 760,
  "y": 430,
  "color": "#d6a06a",
  "dialogue": "Đao Môn sống bằng đao, không bằng lời than. Ngươi tới để luyện hay để kể khổ?"
 },
 {
  "id": "npc-thienvan",
  "name": "Vân Hạc",
  "role": "Đạo sĩ du phương",
  "map": "sea",
  "x": 1120,
  "y": 700,
  "color": "#d9d2ff",
  "dialogue": "Đi chậm thôi, người trẻ. Ở hẻm núi này, kẻ vội thường ngã trước kẻ yếu."
 },
 {
  "id": "npc-hualiquoc",
  "name": "Tàn niệm lưu vong",
  "role": "Hồn phách dẫn đường",
  "map": "sea",
  "x": 430,
  "y": 650,
  "color": "#b8f2d0",
  "dialogue": "Chủ nhân, hẻm núi này sâu sáu trăm trượng. Bước theo ta, đừng nhìn xuống."
 },
 {
  "id": "npc-chudat",
  "name": "Kiếm khách áo trắng",
  "role": "Người chờ đúc kiếm",
  "map": "chutuoc",
  "x": 620,
  "y": 420,
  "color": "#ffffff",
  "dialogue": "Lò Địa Hỏa chưa bao giờ tắt. Ta chờ thanh kiếm của mình ở đây đã ba mùa."
 },
 {
  "id": "npc-langthienhau",
  "name": "Mạnh Kình",
  "role": "Phá Quân Thương Tông",
  "map": "chutuoc",
  "x": 1050,
  "y": 560,
  "color": "#e7bd65",
  "dialogue": "Ta tới nhận quân giới cho Thiết Bích Quan. Trong thành cấm động binh, muốn tỉ thí thì ra ngoài."
 },
 {
  "id": "npc-dontien",
  "name": "Lữ khách áo đen",
  "role": "Không rõ lai lịch",
  "map": "tuyetvuc",
  "x": 620,
  "y": 420,
  "color": "#3b4252",
  "dialogue": "Tuyết ở đây xóa dấu chân rất nhanh. Vì thế ta mới thích nơi này."
 },
 {
  "id": "npc-dieutichtuyet",
  "name": "Cầm Vân Khanh",
  "role": "Huyền Âm Các",
  "map": "tuyetvuc",
  "x": 1050,
  "y": 560,
  "color": "#ffffff",
  "dialogue": "Suỵt. Sông băng đang chuyển mình, tiếng của nó thấp hơn mọi dây đàn ta có."
 },
 {
  "id": "npc-tontai",
  "name": "Đệ tử Thiên Cơ Lâu",
  "role": "Người bày trận",
  "map": "thienvan",
  "x": 620,
  "y": 420,
  "color": "#d9d2ff",
  "dialogue": "Ở Vạn Tượng Thành cái gì cũng có giá. Thẻ trận của ta cũng vậy, nhưng lời khuyên đầu tiên thì miễn phí."
 },
 {
  "id": "npc-lynguyenphong",
  "name": "Chủ sạp hồn hoàn",
  "role": "Chợ hồn hoàn Vạn Tượng",
  "map": "thienvan",
  "x": 1050,
  "y": 560,
  "color": "#a8c8ff",
  "dialogue": "Đồng, ngân, kim, ngọc, sạp ta đủ cả. Hoàn không rõ gốc gác thì ta không bán, người mua cũng đừng hỏi."
 },
 {
  "id": "npc-thanhlam",
  "name": "Người giữ cửa mộng",
  "role": "Diêu Quang Mộng Cảnh",
  "map": "lathien",
  "x": 620,
  "y": 420,
  "color": "#b8f2d0",
  "dialogue": "Đây là ký ức, không phải nơi chốn. Thấy người quen thì đừng gọi tên."
 },
 {
  "id": "npc-trandao",
  "name": "Phó Viêm",
  "role": "Thợ rèn Thiên Công Lô Phủ",
  "map": "lathien",
  "x": 1050,
  "y": 560,
  "color": "#f2d38a",
  "dialogue": "Ngươi gõ thử tảng đá này xem! Ở trong mộng mà tiếng vẫn chắc như thật. Ta phải đo cho bằng được!"
 },
 {
  "id": "npc-chuongton",
  "name": "Người canh di chỉ",
  "role": "Thái Hằng Di Chỉ",
  "map": "dongphugioi",
  "x": 620,
  "y": 420,
  "color": "#f2d38a",
  "dialogue": "Tông môn này cháy từ ngàn năm trước. Tro thì nguội, nhưng người tới đào bới thì chưa bao giờ hết."
 },
 {
  "id": "npc-mocbangmi",
  "name": "Băng nữ",
  "role": "Hồn phách trong băng",
  "map": "dongphugioi",
  "x": 1050,
  "y": 560,
  "color": "#a8dcff",
  "dialogue": "Có những ký ức dù đóng băng ngàn năm, vẫn không tan."
 },
 {
  "id": "npc-thatthai",
  "name": "Người giữ Ước Thạch",
  "role": "Vạn Linh Ngự Thú Cốc",
  "map": "tiencuong",
  "x": 620,
  "y": 420,
  "color": "#f2a7c3",
  "dialogue": "Trên tảng đá này khắc lời hẹn giữa người và hồn thú. Vào cốc thì tra đao vào vỏ."
 },
 {
  "id": "npc-laonhan",
  "name": "Lão nhân đánh cờ",
  "role": "Khách của Vạn Linh Cốc",
  "map": "tiencuong",
  "x": 1050,
  "y": 560,
  "color": "#ffffff",
  "dialogue": "Phía trước là đường xuống Vực Khởi Nguyên. Ngồi đánh với ta một ván rồi hãy quyết."
 },
 {
  "id": "npc-vuonglam-end",
  "name": "Tần Mặc",
  "role": "Thợ săn Sương Khẩu",
  "map": "dapthien",
  "x": 800,
  "y": 300,
  "color": "#bfe7df",
  "dialogue": "Đi săn thì phải nghe trước khi nhìn. Dưới kia có tiếng gì đó, ngươi nghe thấy không?"
 }
];
export const MONSTERS = [
 {
  "id": "mob-0",
  "map": "village",
  "name": "Linh Thỏ",
  "level": 1,
  "hp": 55,
  "maxHp": 55,
  "color": "#e8e2d4",
  "x": 1250,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-1",
  "map": "village",
  "name": "Linh Thỏ",
  "level": 1,
  "hp": 55,
  "maxHp": 55,
  "color": "#e8e2d4",
  "x": 1330,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-2",
  "map": "village",
  "name": "Linh Hồ",
  "level": 2,
  "hp": 85,
  "maxHp": 85,
  "color": "#e59a5a",
  "x": 1400,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-3",
  "map": "sect",
  "name": "Thủ Sơn Khôi Lỗi",
  "level": 3,
  "hp": 130,
  "maxHp": 130,
  "color": "#9fb7c9",
  "x": 350,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-4",
  "map": "sect",
  "name": "Phong Điêu",
  "level": 4,
  "hp": 160,
  "maxHp": 160,
  "color": "#ff8a5c",
  "x": 1200,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-5",
  "map": "sect",
  "name": "Huyễn Điệp",
  "level": 4,
  "hp": 145,
  "maxHp": 145,
  "color": "#a8dcff",
  "x": 800,
  "y": 520,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-6",
  "map": "battlefield",
  "name": "Cuồng Lang Sa Mạc",
  "level": 6,
  "hp": 230,
  "maxHp": 230,
  "color": "#b79cff",
  "x": 650,
  "y": 300,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-7",
  "map": "battlefield",
  "name": "Tàn Binh Cổ Thành",
  "level": 7,
  "hp": 300,
  "maxHp": 300,
  "color": "#8fa3b8",
  "x": 950,
  "y": 420,
  "alive": true,
  "respawnAt": 0,
  "boss": false
 },
 {
  "id": "mob-8",
  "map": "battlefield",
  "name": "Sa Hạt",
  "level": 8,
  "hp": 360,
  "maxHp": 360,
  "color": "#d95d6a",
  "x": 1250,
  "y": 600,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-9",
  "map": "sea",
  "name": "Nham Giáp Quy",
  "level": 10,
  "hp": 520,
  "maxHp": 520,
  "color": "#8d7bff",
  "x": 820,
  "y": 560,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-10",
  "map": "sea",
  "name": "Xích Nham Giải",
  "level": 9,
  "hp": 420,
  "maxHp": 420,
  "color": "#d95d8f",
  "x": 1150,
  "y": 360,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-11",
  "map": "sea",
  "name": "Huyết Nham Tích",
  "level": 8,
  "hp": 340,
  "maxHp": 340,
  "color": "#57c7b8",
  "x": 560,
  "y": 820,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-12",
  "map": "chutuoc",
  "name": "Hỏa Tích Dịch",
  "level": 12,
  "hp": 700,
  "maxHp": 700,
  "color": "#ff7a45",
  "x": 850,
  "y": 520,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-13",
  "map": "chutuoc",
  "name": "Viêm Giác Câu",
  "level": 11,
  "hp": 600,
  "maxHp": 600,
  "color": "#e59a5a",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-14",
  "map": "chutuoc",
  "name": "Địa Hỏa Khôi Lỗi",
  "level": 10,
  "hp": 520,
  "maxHp": 520,
  "color": "#9fb7c9",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-15",
  "map": "tuyetvuc",
  "name": "Sương Ưng",
  "level": 13,
  "hp": 820,
  "maxHp": 820,
  "color": "#a8dcff",
  "x": 850,
  "y": 500,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-16",
  "map": "tuyetvuc",
  "name": "Tuyết Lang",
  "level": 11,
  "hp": 580,
  "maxHp": 580,
  "color": "#ffffff",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-17",
  "map": "tuyetvuc",
  "name": "Băng Giáp Tượng",
  "level": 12,
  "hp": 760,
  "maxHp": 760,
  "color": "#b79cff",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-18",
  "map": "thienvan",
  "name": "U Hồn Quỷ Thị",
  "level": 14,
  "hp": 900,
  "maxHp": 900,
  "color": "#8affb0",
  "x": 850,
  "y": 520,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-19",
  "map": "thienvan",
  "name": "Thiên Cơ Khôi Lỗi",
  "level": 13,
  "hp": 800,
  "maxHp": 800,
  "color": "#d9d2ff",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-20",
  "map": "thienvan",
  "name": "Tà Tu Quỷ Thị",
  "level": 15,
  "hp": 1050,
  "maxHp": 1050,
  "color": "#b79cff",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-21",
  "map": "lathien",
  "name": "Mộng Giao",
  "level": 16,
  "hp": 1200,
  "maxHp": 1200,
  "color": "#8fa3ff",
  "x": 850,
  "y": 500,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-22",
  "map": "lathien",
  "name": "Mộng Cốt Vương",
  "level": 15,
  "hp": 1080,
  "maxHp": 1080,
  "color": "#f2d38a",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-23",
  "map": "lathien",
  "name": "Mộng Thủy Quái",
  "level": 17,
  "hp": 1400,
  "maxHp": 1400,
  "color": "#57c7b8",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-24",
  "map": "dongphugioi",
  "name": "Cốt Ma",
  "level": 18,
  "hp": 1600,
  "maxHp": 1600,
  "color": "#b79cff",
  "x": 850,
  "y": 520,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-25",
  "map": "dongphugioi",
  "name": "Cửu Đầu Mãng",
  "level": 19,
  "hp": 1850,
  "maxHp": 1850,
  "color": "#8fa3ff",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-26",
  "map": "dongphugioi",
  "name": "Thủ Đài Thạch Linh",
  "level": 18,
  "hp": 1550,
  "maxHp": 1550,
  "color": "#f2d38a",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-27",
  "map": "tiencuong",
  "name": "Thiết Bối Hùng",
  "level": 20,
  "hp": 2100,
  "maxHp": 2100,
  "color": "#f2a7c3",
  "x": 850,
  "y": 500,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-28",
  "map": "tiencuong",
  "name": "Thanh Xà Đầm",
  "level": 21,
  "hp": 2400,
  "maxHp": 2400,
  "color": "#d6a06a",
  "x": 1200,
  "y": 720,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-29",
  "map": "tiencuong",
  "name": "Lôi Vũ Ưng",
  "level": 22,
  "hp": 2800,
  "maxHp": 2800,
  "color": "#ffffff",
  "x": 450,
  "y": 700,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-30",
  "map": "dapthien",
  "name": "Cổ Hồn Thủ Vực",
  "level": 25,
  "hp": 5000,
  "maxHp": 5000,
  "color": "#ffffff",
  "x": 1100,
  "y": 450,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 },
 {
  "id": "mob-31",
  "map": "dapthien",
  "name": "Cửu Vĩ Tàn Hồn",
  "level": 23,
  "hp": 3200,
  "maxHp": 3200,
  "color": "#d9d2ff",
  "x": 650,
  "y": 650,
  "alive": true,
  "respawnAt": 0,
  "boss": true
 }
];
/** The secret realm: where the visitor arrives and who waits there. */
export const DUNGEON = {
  arrival: { x: 800, y: 850 },
  monsters: [
    { name: 'Bí Cảnh Hồn Thú', level: 12, hp: 700, x: 650, y: 500 }, { name: 'Bí Cảnh Khôi Lỗi', level: 13, hp: 850, x: 950, y: 500 },
    { name: 'Thạch Sư Thủ Môn', level: 15, hp: 1600, x: 800, y: 300 },
  ],
};
