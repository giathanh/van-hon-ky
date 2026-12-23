// Dữ liệu cân bằng + lời thoại. Chỉnh game ở đây trước khi đụng tới code khác.
(function (g) {
  const PT = (g.PT = g.PT || {});

  PT.WORLD = {
    w: 3000, h: 1600,
    wallX: 1100,               // tường sơn môn: bên trái là sân tông môn, bên phải là rìa núi
    gateY0: 690, gateY1: 910,
    spawn: { x: 560, y: 860 },
    master: { x: 560, y: 590 },
    stele: { x: 1760, y: 470 },
  };

  // Kịch bản mục 3: Tu Vi tích lũy, không trừ về 0 khi đột phá.
  PT.REALMS = [
    { name: 'Phàm Nhân', from: 0, max: 100, power: 1, hp: 100 },
    { name: 'Luyện Khí Kỳ', from: 100, max: 250, power: 1.5, hp: 150 },
    { name: 'Trúc Cơ Kỳ', from: 250, max: 500, power: 2.2, hp: 220 },
    { name: 'Kim Đan Kỳ', from: 500, max: 1000, power: 3.2, hp: 320 },
    { name: 'Viên Mãn – Độ Kiếp', from: 1000, max: 1000, power: 4.5, hp: 450 },
  ];
  PT.LAST_REALM = 2;           // bản này dừng ở Trúc Cơ: lên Kim Đan cần thu phục linh thú (Giai đoạn 4)
  PT.TUVI_CAP = 500;

  PT.TUNE = {
    atk: 10, speed: 215, mana: 100,
    stoneTuVi: 5, stoneCourt: 7, stoneField: 6, stoneRespawn: 11,
    dummyTuVi: 1, dummyMax: 25,
    meditateRate: 8,           // kịch bản mục 7: 8–10 Tu Vi/giây
    khiMax: 40, khiRegen: 0.8, khiPerKill: 3, // linh khí quanh thân: tọa thiền rút cạn, diệt Tà Linh trả lại
    arrayKillBonus: 1.5,
    steleTuVi: 15,
    pickup: 135, waveGap: 3.5, eliteEvery: 4,
  };

  PT.ELEMENTS = [
    { id: 'kim', name: 'Kim', color: '#f4e3a1' },   // sát thương cao hơn
    { id: 'moc', name: 'Mộc', color: '#6fdc8c' },   // hồi máu
    { id: 'thuy', name: 'Thủy', color: '#5db8ff' }, // làm chậm
    { id: 'hoa', name: 'Hỏa', color: '#ff7a4d' },   // thiêu đốt
    { id: 'tho', name: 'Thổ', color: '#d6a25e' },   // đẩy lùi
  ];

  PT.SECTS = {
    kiem: { name: 'Kiếm Tông', glyph: '劍', color: '#5aa9ff', locked: true, role: 'Cận chiến, ngự kiếm' },
    cung: { name: 'Cung Thần Điện', glyph: '弓', color: '#ff8a4c', locked: true, role: 'Xạ thủ tầm xa' },
    phap: {
      name: 'Pháp Tông', glyph: '法', color: '#b07cff', role: 'Pháp sư Ngũ Hành',
      desc: 'Sát thương diện rộng, hồi linh lực nhanh. Mỗi đòn luân chuyển Kim, Mộc, Thủy, Hỏa, Thổ.',
      attack: 'Ngũ Hành Đạn', array: 'Bát Quái Ngũ Hành Trận',
      arrayDesc: 'Gây sát thương liên tục, đứng trong trận tọa thiền nhanh hơn',
      beast: 'Băng Hỏa Kỳ Lân',
      cd: 0.5, mul: 0.85, speed: 430, splash: 58, manaRegen: 9,
      q: { r: 135, dur: 6, cd: 10, mana: 45, tick: 0.5, mul: 0.45, meditate: 1.6 },
    },
    phu: {
      name: 'Phù Chú Các', glyph: '符', color: '#ffc94a', role: 'Đạo sĩ khống chế',
      desc: 'Ném bùa tự tìm mục tiêu. Đủ ba lá bùa dính trên một mục tiêu thì trói chân nó.',
      attack: 'Trấn Tà Phù', array: 'Thiên Can Địa Chi Trận',
      arrayDesc: 'Gây choáng rồi giữ chân kẻ địch, tăng sát thương lên kẻ bị trói',
      beast: 'Cửu Vĩ Hồ',
      cd: 0.4, mul: 1, speed: 540, splash: 0, manaRegen: 5.5,
      q: { r: 140, dur: 5.5, cd: 11, mana: 45, tick: 0.5, mul: 0.22, stun: 1.5, restun: 2.4 },
      stacks: 3, root: 1.6, rootBonus: 1.25,
    },
  };

  // Toàn bộ là Tà Linh vô chủ: sinh từ linh khí vẩn đục, không phải yêu thú có trí tuệ.
  PT.ENEMIES = {
    ta: { name: 'Tà Linh', hp: 30, speed: 88, dmg: 7, tuVi: 2, r: 17, reach: 38, wind: 0.42, cd: 1.1 },
    phieu: { name: 'Phiêu Hồn Tà Linh', hp: 24, speed: 70, dmg: 8, tuVi: 3, r: 15, ranged: 290, wind: 0.55, cd: 2.1 },
    troc: { name: 'Trọc Khí Tà Linh', hp: 95, speed: 50, dmg: 15, tuVi: 5, r: 27, reach: 58, wind: 0.65, cd: 1.6, heavy: 0.4 },
    dai: { name: 'Đại Tà Linh', hp: 340, speed: 56, dmg: 22, tuVi: 14, r: 42, reach: 105, wind: 0.85, cd: 2.2, heavy: 0.12, elite: true },
  };

  PT.STORY = {
    start: (s) => [
      ['', 'Sáng hôm sau đêm Bảng Phong Thần khai mở, bạn rời ngôi làng có giếng nước cạn trơ đáy, trong tay là mảnh đá nứt hằn một vết ấn kim sắc mờ ảo.'],
      [`Trưởng môn ${s.name}`, 'Yêu ma trỗi dậy, cướp mất linh mạch. Đạt Luyện Khí rồi xuống núi diệt trừ yêu khí, giữ lấy linh mạch.'],
      [`Trưởng môn ${s.name}`, 'Trước hết hãy nhặt Linh Thạch quanh sân, tập đòn lên hình nhân gỗ và tọa thiền tụ khí.'],
    ],
    luyenKhi: (s) => [
      [`Trưởng môn ${s.name}`, `Khí đã tụ thành dòng. Nay ta truyền cho con ${s.array}.`],
      [`Trưởng môn ${s.name}`, 'Sơn môn phía đông đã mở. Dụ Tà Linh vào trận pháp mà diệt, tinh khí thu được sẽ dồi dào hơn.'],
    ],
    field: () => [
      ['Rìa núi', 'Sương đục tràn qua lối mòn. Những bóng đen trôi dạt không có tiếng nói, không có mắt nhìn: Tà Linh vô chủ, sinh ra từ linh khí bị vẩn đục.'],
      ['Rìa núi', 'Gần đó có một bia tuần sơn vỡ vụn. Kẽ đá ánh lên sắc vàng.'],
    ],
    stele: () => [
      ['Bia tuần sơn vỡ', 'Trên mặt bia hằn một ấn ký kim sắc, giống hệt vết trên mảnh đá quê nhà.'],
      ['Bia tuần sơn vỡ', 'Bạn áp tay lên đá. Linh khí đang chảy ngược lên trời, không phải chảy vào hang yêu.'],
    ],
    trucCo: (s) => [
      [`Trưởng môn ${s.name} (truyền âm)`, 'Trúc Cơ đã thành! Mau trở về: một linh thú cổ đại vừa nổi loạn ở rìa linh mạch.'],
      ['', `${s.beast} đang gào thét giữ mạch đá. Thí luyện thu phục sẽ mở ở chương kế tiếp; trong lúc chờ, hãy tiếp tục trừ Tà Linh để tích lũy tới 500 Tu Vi.`],
    ],
    cap: (s) => [
      ['', `500 Tu Vi, Trúc Cơ viên mãn. Muốn kết Kim Đan phải thu phục được ${s.beast}. Hết phần chơi của bản này.`],
    ],
  };
})(globalThis);
