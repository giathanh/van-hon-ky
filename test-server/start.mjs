// Entry point of the image: refuses an open server without a key, starts the game, then makes sure the test accounts exist.
const { TEST_BIND, TEST_KEY = '', PORT = '2567' } = process.env;
if (TEST_BIND !== '127.0.0.1' && TEST_KEY.length < 16) {
  console.error('Other machines can reach this server and it has no limits: set TEST_KEY to at least 16 characters (openssl rand -hex 16).');
  process.exit(1);
}
await import('./dist-server/index.js');
const [{ pool }, { FASHION }, { REALMS, TITLE_BONUSES }, { SKILLS }, { DAO_ANH }, { CROPS, FARM_PRICES }] = await Promise.all(
  ['db', 'fashion-rules', 'stats', 'rules', 'progression', 'farm-rules'].map(f => import(`./dist-server/${f}.js`)));

async function post(path, body, token) {
  const r = await fetch(`http://127.0.0.1:${PORT}${path}`, { method: 'POST', body: JSON.stringify(body),
    headers: { 'content-type': 'application/json', cookie: 'vhk_test_key=' + encodeURIComponent(TEST_KEY), ...(token && { authorization: 'Bearer ' + token }) } });
  const data = await r.json();
  if (!r.ok) throw new Error(`${path}: ${data.error}`);
  return data;
}
const pills = ['Ngưng Khí Đan', 'Trúc Cơ Đan', 'Kết Đan Hoàn', 'Nguyên Anh Đan', 'Hồi Xuân Đan'];
const inventory = Object.fromEntries(['Linh Thảo', 'Linh Ngư', 'Thú Cốt', ...pills, ...Object.keys(CROPS), ...Object.keys(FARM_PRICES)].map(k => [k, 999]));
// One account per weapon, each at another realm: the first five show the five levels of skill effects.
const realms = ['Ngưng Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần', 'Vấn Đỉnh', 'Đại Thiên Tôn', 'Đạp Thiên'];
const weapons = ['Kiếm', 'Đao', 'Trượng', 'Quyền', 'Cung', 'Quạt', 'Thương', 'Bút'];
for (const [i, weapon] of weapons.entries()) {
  const email = `test${i + 1}@test.local`, name = 'Test ' + weapon, realm = realms[i];
  if (!SKILLS[weapon] || !REALMS.includes(realm)) throw new Error(`Unknown weapon or realm: ${weapon}, ${realm}`);
  if ((await pool.query('select 1 from characters where name=$1', [name])).rows[0]) continue;
  await pool.query('delete from users where email=$1', [email]); // left by a start that stopped halfway
  const { token } = await post('/api/auth/register', { email, password: 'test12345' });
  const { character } = await post('/api/auth/character', { name, gender: i % 2 ? 'nữ' : 'nam', weapon }, token);
  const state = { ...character.state, inventory, daoAnh: Object.keys(DAO_ANH), titles: Object.keys(TITLE_BONUSES), daoTam: 30, fashion: { owned: Object.keys(FASHION), worn: {} },
    mounts: ['Tiên Hạc', 'Cửu Vĩ Hồ Cưỡi', 'Hỏa Phượng Linh Cưỡi', 'Thái Cổ Lôi Long Cưỡi'], wings: ['Băng Lam Chi Dực', 'Hỏa Diễm Chi Dực', 'Thất Thải Tiên Dực'] };
  await pool.query('update characters set realm=$1,layer=$2,cultivation=$3,spirit_stones=999999,state=$4 where id=$5',
    [realm, i ? 1 : 5, i ? 999999 : 480, JSON.stringify(state), character.id]);
}
console.log('Test accounts ready: test1@test.local to test8@test.local');
