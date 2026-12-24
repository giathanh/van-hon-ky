import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { usedSprites } from './design/sprite-dung.mjs';

/** public/assets holds every sprite ever drawn for the project; players get only those the game can ask for. */
const dropUnusedSprites = (): Plugin => ({
  name: 'drop-unused-sprites', apply: 'build',
  closeBundle() {
    const dir = path.resolve('dist/assets'), { mayLoad } = usedSprites();
    if (!fs.existsSync(path.resolve('public/assets'))) return;
    for (const f of fs.readdirSync(path.resolve('public/assets')))
      if (f.endsWith('.png') && !mayLoad(f.slice(0, -4))) fs.rmSync(path.join(dir, f), { force: true });
  },
});

const target = 'http://localhost:2567';
export default defineConfig({
  plugins: [dropUnusedSprites()],
  server: {
    proxy: {
      '/matchmake': target, '/api': target, '/health': target,
      // Colyseus opens ws://host/<processId>/<roomId>?sessionId=…; Vite's own HMR socket must not match.
      '^/[\\w-]+/[\\w-]+\\?.*sessionId=': { target, ws: true },
    },
  },
});
