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
    { mood: 'ngacnhien', text: 'Khoan, cái ánh sáng trên người ngươi… giống hệt ánh sáng trong miếu đêm qua.' },
    { mood: 'vui', text: 'Thôi, lành hay dữ cũng là người thôn này. Đói thì ghé nhà ta, cơm lúc nào cũng còn.' }] },
  'npc-ly': { mood: 'lanh', more: [
    { mood: 'buon', text: 'Đêm qua ta không kịp cứu hai người. Đan thì đủ, chỉ là ta đến chậm.' },
    { mood: 'vui', text: 'Ngươi biết hái Linh Thảo à? Vậy lần sau đi cùng, ta chỉ cho cách nhận linh thảo trăm năm.' }] },
  'npc-thuong': { mood: 'gian', more: [
    { mood: 'ngacnhien', text: 'Cái búa này nặng bốn mươi cân, ngươi nhấc bằng một tay?' },
    { mood: 'vui', text: 'Được lắm! Mang quặng về đây, ta rèn cho ngươi thứ tử tế hơn.' }] },
  'npc-vuong': { mood: 'buon', more: [
    { mood: 'ngodao', text: 'Hồi Ức Châu không giữ ký ức. Nó giữ những lần ta không chịu buông.' },
    { mood: 'lanh', text: 'Đi đi. Khi nào ngươi nhớ ra tên ta, ta sẽ kể nốt.' }] },
  'npc-laonong': { mood: 'vui', more: [
    { mood: 'buon', text: 'Năm ngoái hạn quá, cả cánh đồng cháy khô. Ta ngồi đây nhìn mà không làm được gì.' },
    { mood: 'ngodao', text: 'Rồi ta hiểu ra: đất nghỉ một mùa, mùa sau lại xanh. Tu hành chắc cũng vậy.' }] },
  'npc-tudo': { mood: 'lanh', more: [
    { mood: 'gian', text: 'Kẻ nào bảo lửa chỉ biết hủy diệt, bảo hắn tới gặp ta.' },
    { mood: 'vui', text: 'Ngươi không lùi? Tốt. Cửu Tiêu Tông cần người như vậy.' }] },
  'npc-hongdiep': { mood: 'lanh', more: [
    { mood: 'ngacnhien', text: 'Ngươi nhìn theo kịp thân pháp của ta sao?' },
    { mood: 'ngodao', text: 'Nhanh nhất không phải là chạy trước, mà là đứng sẵn ở nơi đối thủ sẽ tới.' }] },
  'npc-liumi': { mood: 'lanh', more: [
    { mood: 'vui', text: 'Đừng nhìn vào mắt ta lâu quá, không thì quên cả đường về đấy.' },
    { mood: 'buon', text: 'Ta từng dùng ảo thuật cho một người sắp chết thấy quê nhà. Đó là lần duy nhất ta không thấy hối hận.' }] },
  'npc-thanhthuy': { mood: 'lanh', more: [
    { mood: 'gian', text: 'Huyết Ma giết cả tổ đội của ta. Món nợ đó ta tự đòi.' },
    { mood: 'ngodao', text: 'Sấm tan rồi trời mới trong. Giận xong rồi, tay mới vững.' }] },
  'npc-thacsam': { mood: 'gian', more: [
    { mood: 'vui', text: 'Ha! Đấm ta một quyền xem. Không đau thì ngươi phải mời rượu.' },
    { mood: 'buon', text: 'Tộc Cổ Thần giờ còn lại mấy người đâu. Uống với ai cũng như nhau.' }] },
  'npc-thienvan': { mood: 'ngodao', more: [
    { mood: 'ngacnhien', text: 'Lạ thật. Sợi tơ của ngươi không nối với quá khứ, mà nối ngược từ tương lai về.' },
    { mood: 'lanh', text: 'Có những quẻ ta bói ra rồi mà không nói. Quẻ của ngươi là một.' }] },
  'npc-chudat': { mood: 'lanh', more: [
    { mood: 'ngodao', text: 'Kiếm tốt nhất ta từng rút là thanh kiếm ta đã không rút.' },
    { mood: 'vui', text: 'Có rượu không? Có rượu thì ta dạy ngươi nửa chiêu.' }] },
  'npc-langthienhau': { mood: 'lanh', more: [
    { mood: 'gian', text: 'Lui một bước, sau lưng ngươi còn bao nhiêu người phải lui theo?' },
    { mood: 'vui', text: 'Mắt sáng đấy. Mặc giáp vào, ta cho ngươi đứng cạnh soái kỳ.' }] },
  'npc-dontien': { mood: 'buon', more: [
    { mood: 'gian', text: 'Luyện Hồn Tông nhốt chúng trong cờ. Ta sẽ mở từng lá một.' },
    { mood: 'lanh', text: 'Ngươi chưa từng thấy ta ở đây. Nhớ kỹ.' }] },
  'npc-dieutichtuyet': { mood: 'buon', more: [
    { mood: 'ngodao', text: 'Bông tuyết chạm đất không mất đi. Nó thành nước, rồi lại lên trời.' },
    { mood: 'vui', text: 'Cảm ơn ngươi đã đứng nghe. Ở đây chẳng mấy ai dừng lại.' }] },
  'npc-vuonglam-end': { mood: 'lanh', more: [
    { mood: 'buon', text: 'Đi tới cuối cầu, ta mới biết thứ mình tìm nằm ở đầu cầu bên kia.' },
    { mood: 'ngodao', text: 'Nghịch thiên không phải để thắng trời. Là để giữ lại những người trời muốn lấy đi.' }] },
};

/** One scene per main chapter (progression.ts CHAPTERS), told by the person it happens around. */
export const SCENES: Scene[] = [
  { giver: 'npc-truong', where: 'Sơn Thôn', lines: [
    { mood: 'buon', text: 'Đêm qua yêu thú tràn xuống. Nửa thôn còn đang vá mái, bọn trẻ thì chưa đứa nào dám ngủ.' },
    { mood: 'gian', text: 'Tổ tiên lập miếu là để trấn chúng. Vậy mà kẻ nào đó đã cạy phong ấn!' },
    { by: 'npc-ly', mood: 'ngacnhien', text: 'Trưởng thôn, viên châu trong miếu… nó đang nằm trong tay người này.' },
    { by: 'npc-vuong', mood: 'lanh', text: 'Châu chọn người, không phải người chọn châu.' },
    { mood: 'vui', text: 'Vậy thì hỏi thăm bà con một vòng đi. Thức tỉnh rồi, đường của ngươi bắt đầu từ thôn này.' }] },
  { giver: 'npc-tudo', where: 'Cửu Tiêu Tông', lines: [
    { mood: 'lanh', text: 'Từ sơn thôn lên đây? Mỗi năm ba nghìn người gõ cửa, giữ lại được ba mươi.' },
    { by: 'uyen-nhi', mood: 'vui', text: 'Sư huynh đừng dọa người ta. Ngày đầu huynh lên núi cũng ngủ quên trước cổng còn gì.' },
    { mood: 'ngacnhien', text: 'Chuyện đó… ai kể cho muội?' },
    { by: 'uyen-nhi', mood: 'ngodao', text: 'Tông môn không cho ngươi sức mạnh, chỉ cho ngươi chỗ để quay về. Chọn một nơi rồi hãy đi xa.' }] },
  { giver: 'npc-liumi', where: 'Vực Ngoại Chiến Trường', lines: [
    { mood: 'lanh', text: 'Vực Ngoại không hỏi ngươi là đệ tử nhà ai. Nó chỉ hỏi ngươi còn đứng được không.' },
    { by: 'npc-thanhthuy', mood: 'gian', text: 'Chiến hồn lại dậy rồi! Lũ này năm nào cũng giết, năm nào cũng về.' },
    { mood: 'buon', text: 'Vì chẳng ai nhớ tên chúng để đưa tiễn. Chúng từng là người của cả hai phe.' },
    { by: 'npc-thanhthuy', mood: 'ngodao', text: 'Vậy hạ chúng cho gọn. Năm con thôi, xem như năm nén hương.' }] },
  { giver: 'npc-thienvan', where: 'Huyết Hải', lines: [
    { mood: 'ngodao', text: 'Biển này vốn trong. Máu của người đoạt bảo nhuộm nó thành như vậy.' },
    { by: 'npc-hualiquoc', mood: 'lanh', text: 'Chủ nhân, bảo vật ở đáy biển vẫn đang gọi. Đừng trả lời nó.' },
    { by: 'npc-thacsam', mood: 'vui', text: 'Sợ gì! Tu vi đủ thì xuống, không đủ thì luyện thêm. Ta đứng trên bờ giữ dây cho.' },
    { mood: 'ngacnhien', text: 'Khoan đã. Sợi tơ này nối thẳng vào ngươi. Người đặt bảo vật ở đó… chính là ngươi?' }] },
  { giver: 'npc-hongdiep', where: 'Cửu Tiêu Tông', lines: [
    { mood: 'buon', text: 'Tu vi càng cao, ta càng quên mùi khói bếp. Có lúc ta sợ chính mình.' },
    { by: 'uyen-nhi', mood: 'buon', text: 'Hôm qua có đứa trẻ hỏi ta sống bao lâu rồi. Ta… không nhớ nổi.' },
    { by: 'uyen-nhi', mood: 'ngacnhien', text: 'Ngươi muốn xuống núi, sống như phàm nhân?' },
    { mood: 'ngodao', text: 'Hái cỏ, phơi thuốc, ngủ một giấc không vận công. Sáu cây Linh Thảo thôi, rồi ngươi sẽ hiểu hóa phàm là gì.' }] },
  { giver: 'npc-langthienhau', where: 'Hỏa Phượng Quốc', lines: [
    { mood: 'lanh', text: 'Hỏa Phượng Tử không phải tước vị. Đó là người cuối cùng còn đứng khi thành sập.' },
    { by: 'npc-chudat', mood: 'lanh', text: 'Bách chiến. Thiếu một trận cũng chưa đủ tư cách nói chuyện với phượng.' },
    { mood: 'gian', text: 'Kẻ địch đã tới chân thành! Ai còn đứng nhìn thì cởi giáp ra!' },
    { by: 'npc-chudat', mood: 'vui', text: 'Đi đi. Ta giữ rượu lại đây, một trăm chiến công thì về uống.' }] },
];

export const sceneOf = (chapter: number): Scene | undefined => SCENES[chapter - 1];

/** The lines of one conversation: the greeting first, then the chapter's scene if this person tells it, otherwise their own words. */
export function linesFor(npcId: string, greeting: string, chapter: number): Line[] {
  const talk = Object.hasOwn(TALKS, npcId) ? TALKS[npcId] : undefined, scene = sceneOf(chapter);
  const first: Line = { mood: talk?.mood ?? 'lanh', text: greeting };
  return scene?.giver === npcId ? [first, ...scene.lines] : [first, ...(talk?.more ?? [])];
}
