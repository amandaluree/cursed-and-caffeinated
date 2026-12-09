// Copies the game into www/ for the iOS / Android app (Capacitor).
//   npm run build   (npm run sync also copies it into the native projects)
import { rmSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const out = join(root, 'www');
const FILES = ['index.html', 'style.css', 'native.js', 'music.js', 'sfx.js', 'data.js', 'brew.js', 'game.js'];
const DIRS = ['art', 'fonts'];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of FILES) {
  if (!existsSync(join(root, f))) throw new Error('missing ' + f);
  cpSync(join(root, f), join(out, f));
}
for (const d of DIRS) if (existsSync(join(root, d))) cpSync(join(root, d), join(out, d), { recursive: true });
console.log('build: www/ ready');
