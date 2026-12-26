// Who an NPC is on screen: the sprite on the map and the portrait of the same person in conversation.
// The portraits are cut from these very sprites by design/chan-dung.py, so change both together.
export interface Look { art: string; face: string; realm: string }

export const LOOKS: Record<string, Look> = {
  'npc-truong': { art: 'npc3-sect-10', face: 'truong-thon', realm: 'Phàm nhân' },
  'npc-ly': { art: 'npc3-sect-12', face: 'diep-thanh-hoa', realm: 'Trúc Cơ' },
  'npc-thuong': { art: 'npc3-town-10', face: 'tho-ren', realm: 'Phàm nhân' },
  'npc-vuong': { art: 'donghua-nu-9', face: 'tan-hon', realm: 'Tàn hồn Hóa Thần' },
  'npc-laonong': { art: 'npc3-town-9', face: 'lao-nong', realm: 'Phàm nhân' },
  'npc-tudo': { art: 'daoanh-tudonam', face: 'nam-cung-liet', realm: 'Nguyên Anh' },
  'npc-hongdiep': { art: 'daoanh-hongdiep', face: 'diep-vu', realm: 'Nguyên Anh' },
  'npc-liumi': { art: 'daoanh-lieumi', face: 'tu-mi-nhi', realm: 'Kết Đan' },
  'npc-thanhthuy': { art: 'daoanh-thanhthuy', face: 'thanh-loi', realm: 'Nguyên Anh' },
  'npc-thacsam': { art: 'daoanh-thacsam', face: 'cu-nham', realm: 'Hóa Thần' },
  'npc-thienvan': { art: 'daoanh-thienvantu', face: 'thien-co-tu', realm: 'Vấn Đỉnh' },
  'npc-chudat': { art: 'daoanh-chudat', face: 'bach-kiem-sinh', realm: 'Anh Biến' },
  'npc-langthienhau': { art: 'daoanh-langthienhau', face: 'kim-giap-hau', realm: 'Anh Biến' },
  'npc-dontien': { art: 'daoanh-donthien', face: 'anh-vo-tung', realm: 'Hóa Thần' },
  'npc-dieutichtuyet': { art: 'daoanh-dieutichthuyet', face: 'tuyet-vu-dao', realm: 'Hóa Thần' },
  'npc-vuonglam-end': { art: 'daoanh-vuonglam', face: 'lam-nghich', realm: 'Đạp Thiên' },
  // Minor people have one calm portrait.
  'npc-hualiquoc': { art: 'donghua-nu-7', face: 'ma-tieu-quy', realm: 'Hồn phách' },
  'npc-tontai': { art: 'npc-phu-01-7', face: 'ton-thai', realm: 'Kết Đan' },
  'npc-lynguyenphong': { art: 'npc-phu-03-3', face: 'ly-nguyen-phong', realm: 'Âm Hư' },
  'npc-thanhlam': { art: 'npc-phu-02-1', face: 'thanh-lam', realm: 'Kim Tôn' },
  'npc-trandao': { art: 'npc-pho-viem', face: 'tran-dao', realm: 'Hóa Thần' },
  'npc-chuongton': { art: 'npc-phu-04-2', face: 'chuong-ton', realm: 'Đại Thiên Tôn' },
  'npc-mocbangmi': { art: 'npc-phu-04-1', face: 'moc-bang-mi', realm: 'Vấn Đỉnh' },
  'npc-thatthai': { art: 'npc-phu-02-4', face: 'that-thai', realm: 'Thiên Tôn' },
  'npc-laonhan': { art: 'npc-phu-01-9', face: 'lao-nhan', realm: 'Không rõ' },
};
/** Speaks in the story without standing on a map: the walking Dao Anh wears the same peony, brown hair and white-pink robe. */
export const UYEN_NHI: Look = { art: 'anim-uyennhi-down-1', face: 'uyen-nhi', realm: 'Kết Đan' };
/** `id` is an NPC id or 'uyen-nhi'. */
export const lookOfSpeaker = (id: string): Look | undefined => (id === 'uyen-nhi' ? UYEN_NHI : Object.hasOwn(LOOKS, id) ? LOOKS[id] : undefined);
export const npcArt = (n: { id: string }): string => lookOfSpeaker(n.id)?.art ?? 'donghua-nu-10';
