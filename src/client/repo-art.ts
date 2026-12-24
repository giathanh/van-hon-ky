// Art kept in git: the first map (son-thon), and the monsters, bosses and mounts of the others (quai).
// Built by design/dung-son-thon.py and design/chuan-hoa-sprite.py.
// Fashion pieces keep their folder in the key ('lop/char-up-0', 'trang-suc/linh-chau'); built by design/tach-lop.py.
// A key found here wins over the file of the same name in public/assets.
const files = import.meta.glob<string>(['./son-thon/**/*.png', './son-thon/**/*.jpg', './quai/*.png', './lop/*.png', './trang-suc/*.webp'], { eager: true, query: '?url', import: 'default' });
const REPO_ART = new Map(Object.entries(files).map(([path, url]) => [path.replace(/^\.\/((son-thon|quai)\/)?|\.\w+$/g, ''), url]));
export const artUrl = (key: string) => REPO_ART.get(key) ?? `assets/${key}.png`;
