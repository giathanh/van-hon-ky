// Art of the first map, kept in git: built by design/dung-son-thon.py and design/chuan-hoa-sprite.py.
// A key found here wins over the file of the same name in public/assets.
const files = import.meta.glob<string>(['./son-thon/**/*.png', './son-thon/**/*.jpg'], { eager: true, query: '?url', import: 'default' });
const REPO_ART = new Map(Object.entries(files).map(([path, url]) => [path.slice('./son-thon/'.length).replace(/\.\w+$/, ''), url]));
export const artUrl = (key: string) => REPO_ART.get(key) ?? `assets/${key}.png`;
