// Renders promo/channel/channel-art.html to youtube-banner.png (2560x1440) and youtube-picture.png (800x800) via headless Chrome + CDP.
// Usage: node scripts/channel-art.mjs <game folder> <out folder>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const [game, out] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(out, { recursive: true });
let server = null;
try { await fetch('http://127.0.0.1:5174/'); } catch { server = spawn(process.execPath, [game + '/scripts/serve.mjs'], { stdio: 'ignore' }); await sleep(800); }
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9335', '--user-data-dir=' + resolve(game, 'promo/.chrome-prof'), '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let targets;
for (let i = 0; i < 120; i++) { try { targets = await (await fetch('http://127.0.0.1:9335/json')).json(); break; } catch { await sleep(250); } }
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let n = 0; const wait = {};
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; wait[id] = r; ws.send(JSON.stringify({ id, method, params })); });
try {
  await cdp('Page.navigate', { url: 'http://127.0.0.1:5174/promo/channel/channel-art.html?rec' }); await sleep(1500);
  const r = await cdp('Runtime.evaluate', { expression: 'render()', awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  const v = r.result.result.value;
  writeFileSync(join(out, 'youtube-banner.png'), Buffer.from(v.banner.split(',')[1], 'base64'));
  writeFileSync(join(out, 'youtube-picture.png'), Buffer.from(v.avatar.split(',')[1], 'base64'));
} finally { ws.close(); chrome.kill(); if (server) server.kill(); }
process.exit(0);
