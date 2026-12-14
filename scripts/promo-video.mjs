// Records promo/promo.html (the 15-second vertical promo) to an MP4 with the game's own score, via headless Chrome + CDP.
// Usage: [PAGE=trailer] node scripts/promo-video.mjs <game folder> <out.mp4>   (PAGE picks promo/<page>.html: promo = the 15s Short, trailer = the 16:9 trailer)
//        node scripts/promo-video.mjs <game folder> <out folder> --stills 1,4,10   (PNG frames at those seconds, to check the look)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
const [game, out, flag, at] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));

let server = null;
try { await fetch('http://127.0.0.1:5174/'); } catch { server = spawn(process.execPath, [game + '/scripts/serve.mjs'], { stdio: 'ignore' }); await sleep(800); }

const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9334', '--user-data-dir=' + resolve(game, 'promo/.chrome-prof'),
  '--no-first-run', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', 'about:blank'], { stdio: 'ignore' });
let targets;
for (let i = 0; i < 120; i++) { try { targets = await (await fetch('http://127.0.0.1:9334/json')).json(); break; } catch { await sleep(250); } }
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let n = 0; const wait = {};
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; wait[id] = r; ws.send(JSON.stringify({ id, method, params })); });
const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails)); return r.result.result.value; };

await cdp('Emulation.setDeviceMetricsOverride', { width: 540, height: 960, deviceScaleFactor: 1, mobile: false });
await cdp('Page.navigate', { url: 'http://127.0.0.1:5174/promo/' + (process.env.PAGE || 'promo') + '.html?rec' });
await sleep(1500);
try {
  if (flag === '--stills') {
    mkdirSync(out, { recursive: true });
    await js('load()');
    for (const s of at.split(',')) {
      const url = await js(`(frame(${s}), document.getElementById('c').toDataURL('image/png'))`);
      writeFileSync(join(out, `promo-${s}s.png`), Buffer.from(url.split(',')[1], 'base64'));
    }
  } else {
    mkdirSync(dirname(out), { recursive: true });
    const r = await js('record()');
    writeFileSync(out, Buffer.from(r.b64, 'base64'));
    console.log(r.type, Math.round(r.b64.length * .75 / 1024) + ' KB');
  }
} finally { ws.close(); chrome.kill(); if (server) server.kill(); }
process.exit(0);
