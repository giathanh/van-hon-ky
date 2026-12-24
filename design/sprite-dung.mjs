// Which files of public/assets the game can ask for: in an atlas, named in the source, or matched by a name built in the source ('boss2-' + number).
// Used by vite.config.ts to leave the rest out of dist, and by design/catalog.py for the catalog page.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function usedSprites() {
  const client = path.join(root, 'src/client');
  const atlas = JSON.parse(fs.readFileSync(path.join(client, 'atlas/atlas.json'), 'utf8'));
  const files = [client, path.join(root, 'src/server')].flatMap((dir) => fs.readdirSync(dir).filter((f) => /\.(ts|json|css)$/.test(f)).map((f) => path.join(dir, f)));
  const source = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n') + fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const packed = new Set(Object.values(atlas).flatMap((g) => Object.keys(g.frames)));
  const named = new Set([...source.matchAll(/['"`/]([a-z][\w-]*)(?=['"`.])/g)].map((m) => m[1]));
  const list = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir).map((f) => path.basename(f, '.webp')) : [];
  const icons = new Set([...list(path.join(client, 'icon')), ...list(path.join(root, 'public/assets/hud'))]); // drawn by the HUD and the panel
  const built = [...new Set([...source.matchAll(/[`'"]([a-z][\w-]*-)\$\{/g)].map((m) => m[1]))];
  /** Shown in this version of the game. */
  const inGame = (key) => packed.has(key) || named.has(key) || icons.has(key);
  return { inGame, /** Might still be asked for, so the file must be served. */ mayLoad: (key) => inGame(key) || built.some((p) => key.startsWith(p)), built };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { inGame, mayLoad, built } = usedSprites(), keys = fs.readdirSync(path.join(root, 'public/assets')).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4));
  console.log(JSON.stringify({ game: keys.filter(inGame), kept: keys.filter(mayLoad).length, all: keys.length, built }));
}
