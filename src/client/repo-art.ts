// Art kept in git: the first map (son-thon), the monsters, bosses and mounts of the others (quai), and their painted grounds (nen).
// Built by design/dung-son-thon.py, design/chuan-hoa-sprite.py and design/dung-nen.py.
// Skill layers keep their folder in the key ('chieu/ring'); built by design/chieu-canh-gioi.py.
// Fashion pieces keep their folder in the key ('lop/char-up-0', 'trang-suc/linh-chau'); built by design/tach-lop.py.
// Weapons in the hand of the default figures ('trang-suc/binh-khi/thuong'); built by design/binh-khi.py.
// A key found here wins over the file of the same name in public/assets.
const files = import.meta.glob<string>(['./son-thon/**/*.png', './son-thon/**/*.jpg', './quai/*.png', './nen/*.webp', './chieu/*.webp', './lop/*.png', './trang-suc/**/*.webp'], { eager: true, query: '?url', import: 'default' });
const REPO_ART = new Map(Object.entries(files).map(([path, url]) => [path.replace(/^\.\/((son-thon|quai)\/)?|\.\w+$/g, ''), url]));
export const artUrl = (key: string) => REPO_ART.get(key) ?? `assets/${key}.png`;
