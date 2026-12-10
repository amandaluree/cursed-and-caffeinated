/* Builds one HTML script per character (and one for the festivals) from data.js, for upload as Google Docs.
   Usage: node scripts/export-scripts.js <game folder> <output folder>
   Each line is tagged (greet.first, break.4.text...) so edited docs can be mapped back into data.js. */
const fs = require('fs'), path = require('path');
const game = process.argv[2], out = process.argv[3];
global.window = {}; require(path.join(game, 'data.js')); const L = window.LC;
fs.mkdirSync(out, { recursive: true });

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* keep <em> as italics, escape everything else */
const inline = s => esc(s).replace(/&lt;em&gt;/g, '<i>').replace(/&lt;\/em&gt;/g, '</i>').replace(/&lt;br&gt;/g, '<br>');
const tag = k => `<p style="color:#8a8a8a;font-size:9pt;margin:14pt 0 2pt 0">${esc(k)}</p>`;
const MARK = { '{fade}': 'fade to black', '{cut}': 'Tasteful skips from here…', '{resume}': '…to here' };
const paras = t => String(t).split(/\n\n+/).map(p => MARK[p.trim()]
  ? `<p style="text-align:center"><b>${p.trim()}</b> <span style="color:#8a8a8a">(${MARK[p.trim()]})</span></p>`
  : `<p>${inline(p).replace(/\n/g, '<br>')}</p>`).join('');
const block = (k, t) => (t ? tag(k) + paras(t) : '');
const line = (k, t) => (t ? tag(k) + `<p>${inline(t)}</p>` : '');

const intro = name => `<p><i>Every line ${name} has in the game. Edit the text freely. Please leave the small grey tags (like greet.first) where they are: they tell the game where each line goes. {name} is the player's name, {day} is the day of the week, and in the love scenes {cut} and {resume} mark the part players on the Tasteful setting skip.</i></p>`;

const greetName = { first: 'The first time you meet', again: 'Every night after that', together: 'Once you are together (after your moment)', storm: 'On the storm night (Thursday the 5th, the power is out)' };
const breakWhen = b => b.after ? `Plays at ${b.at}♥, once you have had your moment together` : b.beat ? `Plays at ${b.at}♥: your moment together` : b.at ? `Plays at ${b.at}♥` : 'Plays the first time you visit';

/* the month's special nights: what each character adds (tag, bold label, text) */
const EVENT_LABELS = {
  'upset.peek': 'A rough night (Wednesday the 20th): when you are choosing who to sit with',
  'upset.greet': 'A rough night: walking in upset',
  'upset.why': 'A rough night: when you ask what\'s wrong',
  'stormLine': 'The storm (Thursday the 5th): their moment, when you ride it out together on your break',
  'meeting.speech': 'The town meeting (Monday the 9th): what they stand up and say, if you haven\'t found this clue yet',
  'market.line': 'The Fog Market (Sunday the 24th): when you take them on your break',
  'market.gift': 'The Fog Market: the little present they buy you (shown on their profile)',
  'gift.name': 'The Fog Market: the perfect present for them, sold at one of the stalls',
  'gift.desc': 'The Fog Market: the present, as the stall describes it',
  'gift.give': 'The Fog Market: when you give them the present at the counter',
};
const marketLines = id => {
  const m = (L.MARKET_LINES || {})[id] || {}, g = (L.GIFTS || []).find(x => x.for === id) || {};
  return [['market.line', m.line], ['market.gift', m.gift], ['gift.name', g.name], ['gift.desc', g.desc], ['gift.give', g.give]];
};
const eventLines = id => {
  const u = (L.UPSET_LINES || {})[id] || {}, clue = Object.keys(L.MEETING_SPEECH || {}).find(f => f.startsWith(id));
  return [['upset.peek', u.peek], ['upset.greet', u.greet], ['upset.why', u.why], ['stormLine', (L.STORM_LINES || {})[id]], ['meeting.speech', clue && L.MEETING_SPEECH[clue]],
    ...marketLines(id)].filter(([, t]) => t);
};

function visitorDoc(v) {
  const id = v.id, love = !!v.love;
  let h = `<h1>${esc(v.name)}</h1>` + intro(v.name);
  h += `<h2>Who ${v.they ? 'they are' : 'she is'}</h2>` + line('full', v.full) + line('what', v.what) + line('peek', v.peek);
  if (love && v.place) h += line('place.name', v.place.name) + line('place.desc', v.place.desc);
  h += `<h2>Hello</h2>`;
  for (const [k, t] of Object.entries(v.greet).sort(([a], [b]) => ["first","again","together"].concat(Object.keys(v.greet)).indexOf(a) - ["first","again","together"].concat(Object.keys(v.greet)).indexOf(b))) h += tag('greet.' + k) + `<p><b>${esc(greetName[k] || (k.startsWith('night') ? 'On night ' + k.slice(5) : k))}</b></p>` + paras(t);
  h += `<h2>${v.they ? 'Their' : 'Her'} favourite drink</h2>`;
  const fav = L.DRINKS.find(d => d.id === v.fav);
  if (fav) h += `<p><i>${esc(fav.name)}</i></p>`;
  h += block('loved.text', v.loved.text);
  if (v.loved.again) h += tag('loved.again') + `<p><b>Every time after that</b></p>` + paras(v.loved.again.text);
  if (v.loved.together) h += tag('loved.together') + `<p><b>Once you are together</b></p>` + paras(v.loved.together.text);
  if (v.other) h += tag('other') + `<p><b>Any other drink</b></p>` + paras(v.other.text);
  const bl = (L.BREW_LINES || {})[id];
  if (bl) {
    h += `<h2>How well you made it</h2><p><i>Shown above the drink line when you serve ${v.they ? 'them' : 'her'} anything: Perfect, Good or Messy, or the heart line when you pour ${v.they ? 'them' : 'her'} a heart in latte art.</i></p>`;
    for (const k of ['perfect', 'good', 'messy', 'heart']) h += block('brew.' + k, bl[k]);
  }
  if (v.asks && v.asks.length) {
    h += `<h2>Things you can ask</h2>`;
    for (const a of v.asks) h += line('asks.' + a.id + '.label', a.label) + block('asks.' + a.id + '.text', a.text);
  }
  if (v.break && v.break.length) {
    h += `<h2>Break scenes</h2>`;
    for (const b of v.break) h += `<h3>${esc(b.title)}</h3><p><i>${esc(breakWhen(b))}</i></p>` + line('break.' + b.at + '.title', b.title) + block('break.' + b.at + '.text', b.text);
  }
  const fl = (L.FEST_LINES || {})[id];
  if (fl) h += `<h2>At the festival</h2><p><i>What ${esc(v.name)} adds when you take ${v.they ? 'them' : 'her'} to the festival on Saturday the 30th.</i></p>` + block('festLine', fl);
  if (v.ending) {
    h += `<h2>Ending</h2>` + line('ending.title', v.ending.title) + line('ending.kicker', v.ending.kicker) + block('ending.text', v.ending.text) + block('ending.after', v.ending.after);
  }
  const ev = eventLines(id);
  if (ev.length) {
    h += `<h2>This month's events</h2><p><i>The special nights: the shared scenes are in the Events doc. These are ${esc(v.name)}'s own lines.</i></p>`;
    for (const [k, t] of ev) h += tag(k) + `<p><b>${esc(EVENT_LABELS[k])}</b></p>` + paras(t);
  }
  const notes = (L.PROFILES || {})[id];
  if (notes) {
    h += `<h2>Profile notes</h2><p><i>Shown on ${esc(v.name)}'s profile page, unlocking as you get closer${love ? ' (hearts)' : ' (nights you have sat together)'}.</i></p>`;
    for (const [at, t] of notes) h += line('profile.' + at, t);
  }
  return h;
}

function festDoc() {
  let h = `<h1>Festivals</h1>` + intro('the festivals');
  h += `<p><i>One festival runs on Saturday the 30th, picked by the real month: Winter Lights in December and January, the Séance in February and March, the Flower Show in April and May, the Pool Party in June and July, the Fire Festival in August and September, and Fright Night in October and November. {who} is the love interest you took.</i></p>`;
  for (const f of L.FESTIVALS) {
    h += `<h2>${esc(f.icon || '')} ${esc(f.name)}</h2>`;
    for (const k of ['name', 'desc', 'text', 'close']) if (f[k]) h += block(k, f[k]);
    h += tag('kiss') + `<p><b>Kiss (4♥)</b></p>` + paras(f.kiss);
    h += tag('sneak') + `<p><b>Sneak off (5♥)</b></p>` + paras(f.sneak);
  }
  return h;
}

function eventsDoc() {
  let h = `<h1>Events</h1>` + intro('the special nights');
  h += `<p><i>The month's special nights, besides the full moon and the festival. {who} is the love interest you're with, and {she}, {her}, {s} and the like fit their pronouns. Each character's own lines for these nights are in their doc, under This month's events.</i></p>`;
  const sec = (title, when, o, keys) => { h += `<h2>${esc(title)}</h2><p><i>${esc(when)}</i></p>`; for (const [k, label] of keys) if (o[k]) h += tag(k) + `<p><b>${esc(label)}</b></p>` + paras(o[k]); };
  if (L.UPSET) sec('A rough night', 'Wednesday the 20th. Whoever you are closest to comes in upset. No warning.', L.UPSET, [['peek', 'When you are choosing who to sit with (unless they have their own)'], ['ask', 'The button'], ['sub', 'Under the button'], ['memory', 'On their profile afterwards']]);
  if (L.STORM) sec('The storm', 'Thursday the 5th. The power goes out, and your break is in the café.', L.STORM, [['warn', 'On the radio, the night before'], ['toast', 'When the night starts'], ['banner', 'At the top of the counter all night'], ['title', 'Scene title'], ['name', 'Where'], ['pick', 'Choosing who to ride it out with'], ['text', 'The scene (their own moment goes after this)'], ['close', 'The end of the scene'], ['kiss', 'Kiss (4♥)'], ['alone', 'Riding it out alone']]);
  if (L.MEETING) sec('The town meeting', 'Monday the 9th. On your break, the meeting about the clock at Town Hall.', L.MEETING, [['warn', 'Taped to the café door, the night before'], ['banner', 'At the top of the counter all night'], ['title', 'Scene title'], ['name', 'Where'], ['pick', 'On the break screen'], ['text', 'The scene ({with} is where the next line goes)'], ['with', 'If you brought someone'], ['clock', 'If you didn\'t know who winds the clock'], ['nothing', 'If you\'ve found every clue (otherwise someone stands up and says one)'], ['close', 'The end'], ['closeWith', 'The end, if you brought someone']]);
  if (L.MARKET) {
    sec('The Fog Market', 'Sunday the 24th, then every Sunday. On your break, a craft market in the square; spend the sugar from your tip jar. Each character\'s present is in their own doc.', L.MARKET, [['warn', 'Pinned up on the square, the night before'], ['banner', 'At the top of the counter, opening night'], ['bannerAgain', 'At the top of the counter, later Sundays'], ['title', 'Scene title'], ['name', 'Where'], ['pick', 'On the break screen, opening night'], ['pickAgain', 'On the break screen, later Sundays'], ['text', 'The scene (their own moment goes after this)'], ['alone', 'Going on your own'], ['again', 'Later Sundays'], ['close', 'The end of the scene, before the stalls'], ['shop', 'Heading over the stalls'], ['shopSub', 'Under the heading'], ['broke', 'Not enough sugar'], ['giveSub', 'Under the give button']]);
    h += `<h3>The stalls</h3>`;
    for (const st of L.STALLS || []) h += line('stall.' + st.id + '.name', st.name) + block('stall.' + st.id + '.keeper', st.keeper);
  }
  if (L.TIP_FIRST) h += `<h2>The tip jar</h2><p><i>Every drink you serve tips sugar into the jar.</i></p>` + tag('tipFirst') + `<p><b>The first time you get a tip</b></p>` + paras(L.TIP_FIRST);
  return h;
}

const wrap = (title, body) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title></head><body style="font-family:Georgia,serif;font-size:12pt">${body}</body></html>`;
const files = [];
const order = L.VISITORS.slice().sort((a, b) => (b.love ? 1 : 0) - (a.love ? 1 : 0));
order.forEach((v, i) => {
  const title = `Cursed & Caffeinated script: ${v.name}`;
  const f = path.join(out, `${String(i + 1).padStart(2, '0')}-${v.id}.html`);
  fs.writeFileSync(f, wrap(title, visitorDoc(v))); files.push([title, f]);
});
const ff = path.join(out, `${String(order.length + 1).padStart(2, '0')}-festivals.html`);
fs.writeFileSync(ff, wrap('Cursed & Caffeinated script: Festivals', festDoc())); files.push(['Cursed & Caffeinated script: Festivals', ff]);
const fe = path.join(out, `${String(order.length + 2).padStart(2, '0')}-events.html`);
fs.writeFileSync(fe, wrap('Cursed & Caffeinated script: Events', eventsDoc())); files.push(['Cursed & Caffeinated script: Events', fe]);
const crypto = require('crypto');
for (const [t, f] of files) console.log(JSON.stringify({ title: t, ref: 'sha256:' + crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') + ':' + f.replace(/\\/g, '/'), kb: Math.round(fs.statSync(f).size / 1024) }));
