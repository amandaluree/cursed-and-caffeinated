// Captures App Store screenshots at 1320x2868 (440x956 CSS px at 3x) via headless Chrome + CDP.
// Usage: [SIZE=402x874] node scripts/app-store-shots.mjs <game folder> <out folder> [shot numbers, e.g. 2,5]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const [game, out, only] = process.argv.slice(2);
const [W, Ht] = (process.env.SIZE || '440x956').split('x').map(Number); // CSS px at 3x: 440x956 = 6.9" (1320x2868), 402x874 = 6.3" (1206x2622)
mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let server = null;
try { await fetch('http://127.0.0.1:5174/'); } catch { server = spawn(process.execPath, [game + '/scripts/serve.mjs'], { stdio: 'ignore' }); await sleep(800); }

const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + out + '/../.chrome-prof', '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let targets;
for (let i = 0; i < 40; i++) { try { targets = await (await fetch('http://127.0.0.1:9333/json')).json(); break; } catch { await sleep(250); } }
const page = targets.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let n = 0; const wait = {};
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } });
const cdp = (method, params = {}) => new Promise(r => { const id = ++n; wait[id] = r; ws.send(JSON.stringify({ id, method, params })); });
const js = async expr => { const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(expr + '\n' + JSON.stringify(r.result.exceptionDetails)); return r.result.result.value; };

await cdp('Emulation.setDeviceMetricsOverride', { width: W, height: Ht, deviceScaleFactor: 3, mobile: true });
await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await cdp('Page.enable');
const load = async () => { await cdp('Page.navigate', { url: 'http://127.0.0.1:5174/' }); await sleep(2500); };
await load();
await js(`localStorage.clear(); localStorage.setItem('lc-player-v1', JSON.stringify({pr:'f',name:'Sam',own:'',look:'p1'})); localStorage.setItem('lc-quick-v1','on'); 1`);
await load();
const HIDE = `(()=>{const s=document.createElement('style');s.textContent='#toast,.toast{display:none!important}';document.head.appendChild(s);return 1})()`;
await js(HIDE);

const H = `window.click=(act,id,kind)=>{const el=document.querySelector('[data-act="'+act+'"]'+(id?'[data-id="'+id+'"]':'')+(kind?'[data-kind="'+kind+'"]':''));if(!el)throw new Error('no '+act+' '+(id||kind||''));el.click();};
window.R=()=>{LCDebug.render();window.scrollTo(0,0)};1`;
await js(H);
let k = 0;
const shot = async name => {
  k++; await sleep(1800);
  const r = await cdp('Page.captureScreenshot', { format: 'png' });
  const f = `${out}/${String(k).padStart(2, '0')}-${name}.png`;
  if (!only || only.split(',').includes(String(k))) writeFileSync(f, Buffer.from(r.result.data, 'base64'));
  console.log('saved', f);
};

// 1. title
await shot('title');
// start a run, skip the prologue
await js(`click('newRun');1`); await sleep(300);
await js(`click('begin');1`); await sleep(300);
await js(`for(let i=0;i<20&&LCDebug.state().screen==='prologue';i++) click('nextPage'); LCDebug.state().screen`);
// a week in progress: Monday, people met, some hearts
await js(`(()=>{const S=LCDebug.state();
  S.loop=9; S.sugar=23; Object.assign(S.met,{pip:1,ruthie:1,bea:1,mabel:1,tala:1,gia:1,kay:1,nova:1,lolly:1,amira:1,isla:1,tess:1,jo:1,dot:1,agatha:1,marigold:1});
  Object.assign(S.keeps,{pip:2,bea:3,nova:2,gia:1,isla:2,tess:1,jo:2,mabel:1,kay:1,lolly:1,amira:1,tala:1,ruthie:1});
  Object.assign(S.known,{bea:1,pip:1,nova:1});
  S.idx=1; S.night.with=null; S.screen='choose'; R(); return 1})()`);
// 2. Bea at the counter, after her favourite and a question
await js(`click('sit','bea');1`); await sleep(400);
await js(`click('openSheet',null,'ask');1`); await sleep(400);
await js(`document.querySelector('.sheet button.pick').click();1`); await sleep(400);
await js(`click('openSheet',null,'drink');1`); await sleep(400);
await js(`click('serve','cocoa');1`); await sleep(400);
await js(`window.scrollTo(0,0);1`);
await shot('counter');
// 3. the drink menu, with Gia
await js(`(()=>{const S=LCDebug.state(); S.idx=2; S.night.with=null; S.screen='choose'; R(); return 1})()`); await sleep(300);
await js(`click('sit','gia');1`); await sleep(400);
await js(`click('openSheet',null,'drink');1`);
await shot('drinks');
// 4. the break
await js(`(()=>{const S=LCDebug.state(); S.idx=5; S.night.with=null; S.screen='break'; R(); document.querySelector('.sheet')&&0; return 1})()`);
await shot('break');
// 5. a break scene: Nova's studio
await js(`click('go', LCDebug.state() && (window.LC.VISITORS.find(v=>v.id==='nova').place.id));1`);
await js(`window.scrollTo(0,0);1`);
await shot('scene');
// 6. midnight
await js(`click('toMidnight');1`); await js(`window.scrollTo(0,0);1`);
await shot('midnight');
// 7. your page
await js(`click('me');1`); await js(`window.scrollTo(0,0);1`);
await shot('me');
// 8. the scrapbook, with a good part of it found
await js(`(()=>{const b=JSON.parse(localStorage.getItem('lc-book-v1')||'{}'),t=Date.now(),put=(k,id)=>{b[k]=b[k]||{};b[k][id]=t};
  LC.VISITORS.forEach(v=>put('met',v.id)); LC.VISITORS.slice(0,12).forEach(v=>put('favs',v.id));
  LC.VISITORS.filter(v=>v.love).forEach((v,i)=>(v.break||[]).filter(x=>x.at<=(i%3)+1).forEach(x=>put('scenes',v.id+':'+x.at)));
  localStorage.setItem('lc-book-v1',JSON.stringify(b)); return 1})()`);
await load(); await js(HIDE); await js(H);
await js(`click('book');1`); await js(`window.scrollTo(0,0);1`);
await shot('scrapbook');

ws.close(); chrome.kill(); if (server) server.kill();
process.exit(0);
