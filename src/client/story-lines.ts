// What people say after their greeting, and the scene that opens each main chapter. Pure data and lookups: no DOM, no Phaser.
// Every line carries its own mood, so the portrait changes with the words.

export const MOODS = ['vui', 'gian', 'buon', 'ngacnhien', 'lanh', 'ngodao'] as const;
export type Mood = typeof MOODS[number];
/** `by` names the speaker when it is not the person we talk to: an NPC id, or 'uyen-nhi'. */
export interface Line { mood: Mood; text: string; by?: string }
export interface Scene { giver: string; where: string; lines: Line[] }

/** The mood of the greeting the server sends, then the lines that follow it. */
export const TALKS: Record<string, { mood: Mood; more: Line[] }> = {
  'npc-truong': { mood: 'buon', more: [
    { mood: 'ngacnhien', text: 'Khoan, ánh sáng trên người ngươi… giống hệt ánh sáng trong miếu đêm qua.' },
    { mood: 'vui', text: 'Thôi, lành hay dữ cũng là người thôn này. Đói thì ghé nhà ta, cơm lúc nào cũng còn.' }] },
  'npc-ly': { mood: 'lanh', more: [
    { mood: 'buon', text: 'Đêm qua ta không kịp cứu hai người. Thuốc thì đủ, chỉ là ta đến chậm.' },
    { mood: 'vui', text: 'Ngươi hái Linh Thảo kiểu đó thì hỏng nửa gốc. Lần sau đi cùng, ta chỉ cho cách giữ rễ.' }] },
  'npc-thuong': { mood: 'gian', more: [
    { mood: 'ngacnhien', text: 'Cái búa này nặng bốn mươi cân, ngươi nhấc bằng một tay?' },
    { mood: 'vui', text: 'Được lắm! Thứ gì đã có người làm ra thì ta làm lại được. Mang quặng về đây, ta rèn cho.' }] },
  'npc-vuong': { mood: 'buon', more: [
    { mood: 'ngodao', text: 'Cổ Hoàn không giữ ký ức. Nó giữ những lần ta không chịu buông.' },
    { mood: 'lanh', text: 'Đi đi. Khi nào ngươi nhớ ra tên ta, ta sẽ kể nốt.' }] },
  'npc-laonong': { mood: 'vui', more: [
    { mood: 'buon', text: 'Năm ngoái hạn quá, cả cánh đồng cháy khô. Ta ngồi đây nhìn mà không làm được gì.' },
    { mood: 'ngodao', text: 'Rồi ta hiểu ra: đất nghỉ một mùa, mùa sau lại xanh. Tu hành chắc cũng vậy.' }] },
  'npc-tudo': { mood: 'vui', more: [
    { mood: 'gian', text: 'Kẻ nào nói Đao Môn chỉ biết phá, bảo hắn ra đây nói trước mặt ta!' },
    { mood: 'vui', text: 'Ngươi không lùi? Tốt. Lát nữa xuống bếp, ta chia cho nửa cái đùi gà.' }] },
  'npc-hongdiep': { mood: 'lanh', more: [
    { mood: 'ngacnhien', text: 'Ngươi nhìn theo kịp đường kiếm vừa rồi sao?' },
    { mood: 'ngodao', text: 'Ta từng nghĩ thừa nhận mình sai là thua. Sau này mới biết đó là chiêu khó nhất.' }] },
  'npc-liumi': { mood: 'lanh', more: [
    { mood: 'vui', text: 'Ngươi nghe ra rồi? Hiếm đấy. Đệ tử của ta có người mất ba năm.' },
    { mood: 'buon', text: 'Có những khúc nhạc bị cát vùi cùng người gảy nó. Ta tới đây tìm lại từng nốt.' }] },
  'npc-thanhthuy': { mood: 'vui', more: [
    { mood: 'gian', text: 'Kẻ bày cơ quan dưới thành cổ này thật thiếu đạo đức. Ta suýt mất một chiếc giày.' },
    { mood: 'ngodao', text: 'Quân cờ cũng có lúc muốn tự chọn ô để đứng. Câu này là thật.' }] },
  'npc-thacsam': { mood: 'gian', more: [
    { mood: 'vui', text: 'Ha! Đỡ được một đao của ta mà còn đứng, vậy ở lại uống rượu.' },
    { mood: 'buon', text: 'Tấm bia kia khắc 312 cái tên. Mỗi lần rút lui, ta luôn đi sau cùng.' }] },
  'npc-thienvan': { mood: 'ngodao', more: [
    { mood: 'ngacnhien', text: 'Hồn lực của ngươi có nhịp lạ. Đừng lo, lạ không có nghĩa là xấu.' },
    { mood: 'lanh', text: 'Có điều ta thấy mà chưa nói, vì chưa đủ chứng cứ. Chuyện của ngươi là một.' }] },
  'npc-chudat': { mood: 'lanh', more: [
    { mood: 'ngodao', text: 'Kiếm tốt nhất ta từng rút là thanh kiếm ta đã không rút.' },
    { mood: 'vui', text: 'Có rượu không? Có rượu thì ta dạy ngươi nửa chiêu.' }] },
  'npc-langthienhau': { mood: 'lanh', more: [
    { mood: 'gian', text: 'Lui một bước, sau lưng ngươi còn bao nhiêu người phải lui theo?' },
    { mood: 'vui', text: 'Mắt sáng đấy. Mặc giáp vào, ta cho ngươi đứng cạnh quân kỳ.' }] },
  'npc-dontien': { mood: 'buon', more: [
    { mood: 'gian', text: 'Đừng hỏi ta từ đâu tới. Người hỏi câu đó trước ngươi giờ không hỏi được nữa.' },
    { mood: 'lanh', text: 'Ngươi chưa từng thấy ta ở đây. Nhớ kỹ.' }] },
  'npc-dieutichtuyet': { mood: 'buon', more: [
    { mood: 'ngodao', text: 'Bông tuyết chạm đất không mất đi. Nó thành nước, rồi lại lên trời, như một khúc nhạc quay về nốt đầu.' },
    { mood: 'vui', text: 'Cảm ơn ngươi đã đứng nghe. Ở đây chẳng mấy ai dừng lại.' }] },
  'npc-vuonglam-end': { mood: 'lanh', more: [
    { mood: 'buon', text: 'Mười năm người ta gọi ta là phế hồn. Nghe mãi rồi cũng quen, chỉ là không thích.' },
    { mood: 'ngodao', text: 'Có người từng tin ta trước khi ta làm được gì. Giờ tới lượt ta làm thế với người khác.' }] },
};

/** One scene per main chapter (progression.ts CHAPTERS), told by the person it happens around. */
export const SCENES: Scene[] = [
  { giver: 'npc-truong', where: 'Sương Khẩu', lines: [
    { mood: 'buon', text: 'Đêm qua hồn thú tràn xuống. Nửa thôn còn đang vá mái, bọn trẻ thì chưa đứa nào dám ngủ.' },
    { mood: 'gian', text: 'Miếu cổ yên lành bao nhiêu năm. Vậy mà kẻ nào đó đã cạy cửa đá!' },
    { by: 'npc-ly', mood: 'ngacnhien', text: 'Trưởng thôn, chiếc Cổ Hoàn trong miếu… nó đang nằm trong tay người này.' },
    { by: 'npc-vuong', mood: 'lanh', text: 'Hoàn chọn người, không phải người chọn hoàn.' },
    { mood: 'vui', text: 'Vậy thì hỏi thăm bà con một vòng đi. Đường của ngươi bắt đầu từ thôn này.' }] },
  { giver: 'npc-tudo', where: 'Thiên Phong Sơn', lines: [
    { mood: 'vui', text: 'Từ Sương Khẩu lên đây? Leo hết 81 bậc mà còn thở được, khá!' },
    { by: 'uyen-nhi', mood: 'vui', text: 'Đừng nghe huynh ấy khoe. Lần đầu lên núi, huynh ấy ngủ quên ngay trước cổng.' },
    { mood: 'ngacnhien', text: 'Chuyện đó… ai kể cho muội?' },
    { by: 'uyen-nhi', mood: 'ngodao', text: 'Tông môn không cho ngươi sức mạnh, chỉ cho ngươi chỗ để quay về. Chọn một nơi rồi hãy đi xa.' }] },
  { giver: 'npc-liumi', where: 'Xích Sa Mạc', lines: [
    { mood: 'lanh', text: 'Sa mạc không hỏi ngươi là đệ tử nhà ai. Nó chỉ hỏi ngươi còn đứng được không.' },
    { by: 'npc-thanhthuy', mood: 'gian', text: 'Lại có thứ bò lên từ dưới cát! Ta vừa mới ngồi xuống uống trà!' },
    { mood: 'buon', text: 'Dưới cát là cả một tòa thành. Người ở đó đi vội quá, chẳng ai kịp tiễn.' },
    { by: 'npc-thanhthuy', mood: 'ngodao', text: 'Vậy dọn đường cho gọn. Năm con thôi, xem như năm nén hương.' }] },
  { giver: 'npc-thienvan', where: 'Huyết Nham Hiệp', lines: [
    { mood: 'ngodao', text: 'Đá ở đây đỏ vì lửa dưới lòng đất. Người Đao Môn mượn chính lửa ấy để luyện thân.' },
    { by: 'npc-hualiquoc', mood: 'lanh', text: 'Chủ nhân, lò dưới kia đang gọi. Chưa đủ sức thì đừng trả lời nó.' },
    { by: 'npc-thacsam', mood: 'vui', text: 'Sợ gì! Tu vi đủ thì xuống, không đủ thì luyện thêm. Ta đứng trên này giữ dây cho.' },
    { mood: 'ngacnhien', text: 'Khoan đã. Ngọn lửa vừa cúi xuống khi ngươi bước tới. Ngươi đã tới đây bao giờ chưa?' }] },
  { giver: 'npc-hongdiep', where: 'Thiên Phong Sơn', lines: [
    { mood: 'buon', text: 'Dạo này kiếm của ta nhanh hơn, mà tay ta lại nặng. Ninh trưởng lão bảo ta nên nghỉ.' },
    { by: 'uyen-nhi', mood: 'buon', text: 'Muội cũng vậy. Hôm qua có đứa trẻ hỏi muội thích gì, muội… không trả lời được ngay.' },
    { by: 'uyen-nhi', mood: 'ngacnhien', text: 'Ngươi muốn xuống núi hái thuốc cùng bọn ta?' },
    { mood: 'ngodao', text: 'Hái cỏ, phơi thuốc, ngủ một giấc không vận công. Sáu cây Linh Thảo thôi, rồi ngươi sẽ thấy tay mình nhẹ đi.' }] },
  { giver: 'npc-langthienhau', where: 'Thiên Công Thành', lines: [
    { mood: 'lanh', text: 'Thần binh không chọn người đánh thắng nhiều nhất. Nó chọn người còn đứng khi hàng ngũ đã vỡ.' },
    { by: 'npc-chudat', mood: 'lanh', text: 'Một trăm chiến công. Thiếu một trận cũng chưa đủ tư cách đứng cạnh lò.' },
    { mood: 'gian', text: 'Trong thành cấm động binh, muốn chứng minh thì ra ngoài cổng! Đừng đứng nhìn!' },
    { by: 'npc-chudat', mood: 'vui', text: 'Đi đi. Ta giữ rượu lại đây, đủ một trăm thì về uống.' }] },
];

export const sceneOf = (chapter: number): Scene | undefined => SCENES[chapter - 1];

/** The lines of one conversation: the greeting first, then the chapter's scene if this person tells it, otherwise their own words. */
export function linesFor(npcId: string, greeting: string, chapter: number): Line[] {
  const talk = Object.hasOwn(TALKS, npcId) ? TALKS[npcId] : undefined, scene = sceneOf(chapter);
  const first: Line = { mood: talk?.mood ?? 'lanh', text: greeting };
  return scene?.giver === npcId ? [first, ...scene.lines] : [first, ...(talk?.more ?? [])];
}
