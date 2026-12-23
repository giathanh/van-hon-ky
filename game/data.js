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
    lair: { x: 2640, y: 1060, r: 330 },  // nơi linh thú giữ mạch đá
    retry: { x: 2290, y: 1200 },         // Bia Tái Luyện
    vein: { x: 2860, y: 560 },           // Mạch Đá Cạn
  };

  // Kịch bản mục 3: Tu Vi tích lũy, không trừ về 0 khi đột phá.
  PT.REALMS = [
    { name: 'Phàm Nhân', from: 0, max: 100, power: 1, hp: 100 },
    { name: 'Luyện Khí Kỳ', from: 100, max: 250, power: 1.5, hp: 150 },
    { name: 'Trúc Cơ Kỳ', from: 250, max: 500, power: 2.2, hp: 220 },
    { name: 'Kim Đan Kỳ', from: 500, max: 1000, power: 3.2, hp: 320 },
    { name: 'Viên Mãn – Độ Kiếp', from: 1000, max: 1000, power: 4.5, hp: 450 },
  ];
  PT.LAST_REALM = 3;
  // Trúc Cơ kẹt ở 500 tới khi có linh thú; Kim Đan dừng ở 999 vì mốc 1.000 cần hạ Ảnh Vệ Phong Thần (chương sau).
  PT.tuViCap = (realm) => (realm < 3 ? 500 : 999);

  PT.TUNE = {
    atk: 10, speed: 215, mana: 100,
    stoneTuVi: 5, stoneCourt: 7, stoneField: 6, stoneRespawn: 11,
    dummyTuVi: 1, dummyMax: 25,
    meditateRate: 8,           // kịch bản mục 7: 8–10 Tu Vi/giây
    khiMax: 40, khiRegen: 0.8, khiPerKill: 3, // linh khí quanh thân: tọa thiền rút cạn, diệt Tà Linh trả lại
    arrayKillBonus: 1.5,
    steleTuVi: 15, tameTuVi: 60, veinTuVi: 20,
    tameHp: 0.3, tameRange: 210, tameTime: 1.5, arrayBeastBonus: 1.3,
    petSense: 430, petRange: 340, // linh thú đánh kẻ địch quanh chủ trong petSense; chiêu C đặt xa nhất petRange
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
      beast: 'Băng Hỏa Kỳ Lân', rideText: 'Máu tối đa +35%, giảm 30% sát thương nhận vào',
      ride: { hp: 1.35, taken: 0.7, control: 1, pickup: 1 },
      // Linh thú đồng hành: vuốt (claw) và auto tự ra, cast do người chơi nhấn C. mul nhân với công lực của chủ.
      pet: {
        speed: 270, claw: { mul: 0.75, cd: 1.1, reach: 62 }, color: '#8fdcff',
        auto: { name: 'Băng Tức', kind: 'ice', n: 6, spread: 1, speed: 330, mul: 0.5, cd: 6, slow: 2, color: '#8fdcff' },
        cast: { name: 'Liệt Hỏa Thiên Giáng', kind: 'fire', n: 5, r: 80, ring: 95, delay: 0.55, mul: 1.2, burn: 2.5, cd: 13, mana: 30, color: '#ff7a35' },
      },
      cd: 0.5, mul: 0.85, speed: 430, splash: 58, manaRegen: 9,
      q: { r: 135, dur: 6, cd: 10, mana: 45, tick: 0.5, mul: 0.45, meditate: 1.6 },
    },
    phu: {
      name: 'Phù Chú Các', glyph: '符', color: '#ffc94a', role: 'Đạo sĩ khống chế',
      desc: 'Ném bùa tự tìm mục tiêu. Đủ ba lá bùa dính trên một mục tiêu thì trói chân nó.',
      attack: 'Trấn Tà Phù', array: 'Thiên Can Địa Chi Trận',
      arrayDesc: 'Gây choáng rồi giữ chân kẻ địch, tăng sát thương lên kẻ bị trói',
      beast: 'Cửu Vĩ Hồ', rideText: 'Khống chế lâu hơn 40%, phạm vi hút linh khí rộng gấp đôi',
      ride: { hp: 1, taken: 1, control: 1.4, pickup: 2.2 },
      pet: {
        speed: 290, claw: { mul: 0.6, cd: 0.9, reach: 58 }, color: '#ff9d5c',
        auto: { name: 'Hồ Hỏa', kind: 'foxfire', n: 5, spread: 1.3, speed: 300, mul: 0.5, cd: 5.5, burn: 2, homing: true, color: '#ff9d5c' },
        cast: { name: 'Cửu Vĩ Mê Hồn', kind: 'charm', n: 0, r: 155, delay: 0.5, mul: 1.3, stun: 2.2, cd: 13, mana: 30, color: '#ff7ac8' },
      },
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

  // Linh thú thí luyện. moves: chuỗi chiêu lặp lại, dưới 50% máu thì ra chiêu dồn dập hơn.
  PT.BEASTS = {
    phap: { name: 'Băng Hỏa Kỳ Lân', hp: 1700, speed: 120, r: 38, reach: 100, heavy: 0.05, elite: true, gap: 1.1, moves: ['charge', 'fire', 'ice'] },
    phu: { name: 'Cửu Vĩ Hồ', hp: 1700, speed: 135, r: 34, reach: 95, heavy: 0.05, elite: true, gap: 1.0, moves: ['foxfire', 'blink', 'charm'] },
  };
  PT.BEAST_DMG = { claw: 22, charge: 32, fire: 26, ice: 15, foxfire: 15, charm: 20 };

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
      ['Rìa núi', 'Phía bắc, Đài Phong Thần lơ lửng giữa tầng mây. Tấm bảng vàng trên đỉnh đài tỏa sáng, trong khi cỏ cây dưới chân núi héo úa.'],
      ['Rìa núi', 'Gần đó có một bia tuần sơn vỡ vụn. Kẽ đá ánh lên sắc vàng.'],
    ],
    stele: () => [
      ['Bia tuần sơn vỡ', 'Trên mặt bia hằn một ấn ký kim sắc, giống hệt vết trên mảnh đá quê nhà.'],
      ['Bia tuần sơn vỡ', 'Bạn áp tay lên đá. Linh khí đang chảy ngược lên trời, không phải chảy vào hang yêu.'],
    ],
    trucCo: (s) => [
      [`Trưởng môn ${s.name} (truyền âm)`, 'Trúc Cơ đã thành! Chớ vội về núi: một linh thú cổ đại vừa nổi loạn ở rìa linh mạch.'],
      [`Trưởng môn ${s.name} (truyền âm)`, `Đó là ${s.beast}, đang gào thét giữ mạch đá ở phía đông. Dụ nó vào trận pháp mà bào mòn, khi nó kiệt sức hãy dùng Thu Phục Ấn. Chớ giết nó.`],
    ],
    beast: (s) => [
      [s.beast, s.beast === 'Cửu Vĩ Hồ'
        ? 'Chín chiếc đuôi xòe rộng chắn ngang mạch đá. Tiếng gào của nó nghe như lời cảnh báo hơn là khiêu chiến.'
        : 'Nửa thân phủ băng, nửa thân rực lửa, nó đứng chắn ngang mạch đá. Tiếng gào của nó nghe như lời cảnh báo hơn là khiêu chiến.'],
    ],
    slain: (s) => [
      ['', `${s.beast} gục xuống, nhưng tinh hồn không tan biến. Nó hóa thành vệt sáng bay về Bia Tái Luyện ở phía tây khu vực.`],
      ['', 'Đến bia và nhấn F để triệu hồi lại thí luyện. Lần này hãy dừng tay khi nó còn dưới 30% máu.'],
    ],
    tamed: (s) => [
      [s.beast, `Ấn thu phục lặng lẽ tan vào trán linh thú. ${s.beast} cúi đầu quy thuận.`],
      [s.beast, 'Nó không tấn công nữa mà quay đầu nhìn về phía bắc, như muốn dẫn bạn tới một nơi. Hãy đi theo, hoặc nhấn R để cưỡi.'],
      [s.beast, `Từ nay nó kề vai chiến đấu cùng bạn: tự vồ Tà Linh và thi triển ${s.pet.auto.name}. Nhấn C để ra lệnh dùng ${s.pet.cast.name} tại nơi bạn trỏ.`],
    ],
    vein: (s) => [
      ['Mạch Đá Cạn', 'Lòng mạch trơ đáy, không còn một tia linh khí. Dưới đáy vết nứt lại là ấn ký kim sắc ấy.'],
      ['Mạch Đá Cạn', `${s.beast} áp mình lên vết nứt, như thể bấy lâu nay vẫn làm vậy. Có thật nó là kẻ phá hoại linh mạch?`],
    ],
    needBeast: (s) => [
      ['', `500 Tu Vi, Trúc Cơ viên mãn. Muốn kết Kim Đan, trước hết phải thu phục được ${s.beast} ở phía đông.`],
    ],
    tamedMaster: (s) => [
      [`Trưởng môn ${s.name}`, `${s.beast} đã nhận con làm chủ? Tốt. Tích lũy đủ 500 Tu Vi rồi kết Kim Đan. Còn chuyện mạch đá... con chớ hỏi nhiều.`],
    ],
    // Hỏi trưởng môn trong sân, theo từng cảnh giới.
    masterPham: (s) => [
      [`Trưởng môn ${s.name}`, 'Muốn cứu quê nhà thì trước hết phải tụ được khí. Linh Thạch quanh sân, hình nhân gỗ, một chỗ ngồi yên tĩnh: bấy nhiêu là đủ để nhập môn.'],
      [`Trưởng môn ${s.name}`, 'Mảnh đá trên tay con ư? Vết vuốt yêu thú thôi. Cất đi, đừng để tâm.'],
    ],
    masterTrucCo: (s) => [
      [`Trưởng môn ${s.name}`, `${s.beast} vẫn còn gào thét ở phía đông. Dụ nó vào trận pháp mà bào mòn, dưới ba phần máu thì thi triển Thu Phục Ấn. Chớ giết nó.`],
    ],
    masterKimDan: (s) => [
      [`Trưởng môn ${s.name}`, 'Kim Đan đã thành, con nay là trụ cột của tông môn. Ngày được khắc danh lên Bảng Phong Thần không còn xa.'],
      [`Trưởng môn ${s.name}`, 'Mật thất sau chính điện? Nơi đó phong ấn đã lâu, không có gì đáng xem.'],
    ],
    kimDan: (s) => [
      ['', 'Kim Đan ngưng tụ trong đan điền. Từ Đài Phong Thần trên tầng mây, tấm bảng vàng chợt lóe lên như đáp lời.'],
      ['', 'Mảnh đá quê nhà bỗng nóng rực: quanh sơn môn còn ba điểm linh mạch khô cạn, và một mật thất bị phong ấn.'],
      ['', `Bí mật tông môn và Ảnh Vệ Phong Thần sẽ mở ở chương sau. Bạn vẫn có thể cùng ${s.beast} tiếp tục trừ Tà Linh.`],
    ],
    cap: () => [
      ['', '999 Tu Vi. Bước cuối tới viên mãn phải vượt qua Ảnh Vệ Phong Thần ở chương sau. Hết phần chơi của bản này.'],
    ],
  };
})(globalThis);
