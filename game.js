/* Cursed & Caffeinated: game engine and screens. All the writing is in data.js.
   Built on the Kiss Me, Killer engine: the same toast queue, card stack, bottom sheets, paint() router,
   swipe handling, music toggle and native bridge. */
(() => {
  'use strict';
  const L = window.LC;
  const N = window.Native || { haptic() {} };
  const $screen = document.getElementById('screen');
  const $toast = document.getElementById('toast');
  const SAVE = 'lc-save-v1', PLAYER = 'lc-player-v1', ENDINGS = 'lc-endings-v1';

  /* ---------- helpers ---------- */
  const byId = (list, id) => list.find(x => x.id === id);
  const vis = id => byId(L.VISITORS, id);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  /* hearts last all week: one a night at most, 4 for your moment, all 5 to watch the sunrise together */
  const BOND = { max: 5, needs: 5 };
  const loves = () => L.VISITORS.filter(v => v.love);
  const heartsOf = v => S.keeps[v.id] || 0;
  const maxOf = () => BOND.max, needsOf = () => BOND.needs;
  /* the curse's last two weeks: S.loop is the night number, 1 (Saturday the 31st) to 14 (Friday the 13th) */
  const LAST = L.DAYS.length;
  const dayOf = n => L.DAYS[clamp(n, 1, LAST) - 1];
  const isLastNight = () => S.loop >= LAST;
  const visitorsAt = i => L.VISITORS.filter(v => v.hour === L.HOURS[i]
    || (v.hour === 'any' && (v.appears || []).every(has) && S.loop >= (v.from || 1) && !(S.night.logs[v.id] || []).length));
  /* she / they, for the few lines the engine writes about a person */
  const P = v => (v.they ? { she: 'they', She: 'They', her: 'them', hers: 'their', s: '', has: 'have', was: 'were' }
    : { she: 'she', She: 'She', her: 'her', hers: 'her', s: 's', has: 'has', was: 'was' });
  /* someone you haven't met yet may go by a description instead of a name */
  const inCount = list => list.filter(v => v.hour !== 'any').length; // who came in the door (not who was already here)
  const shownName = v => (v.unmet && !S.met[v.id] ? v.unmet.name : v.name);
  const shownWhat = v => (v.unmet && !S.met[v.id] ? v.unmet.what : v.what);
  const byPlace = id => loves().find(v => v.place && v.place.id === id);
  const placeOf = id => (id === L.SHOP.id ? L.SHOP : L.STORM && id === L.STORM.id ? L.STORM : L.MEETING && id === L.MEETING.id ? L.MEETING : L.MARKET && id === L.MARKET.id ? L.MARKET : byId(L.FESTIVALS, id) || byPlace(id).place);
  /* the storm night: the power's out, nobody leaves, and your break is in the café with someone you sat with tonight */
  const stormNight = () => !!(L.STORM && S && S.loop === L.STORM.night);
  const stormTonight = () => stormNight() && !S.night.stormed;
  const stormWith = () => loves().filter(v => diaryDay().sat.includes(v.id));
  /* the town meeting: on your break, someone at Town Hall says a clue you haven't found */
  const meetingTonight = () => !!(L.MEETING && S && S.loop === L.MEETING.night && !S.night.met);
  /* a rough night: the love interest you're closest to comes in upset */
  const upsetOne = () => {
    const met = loves().filter(v => S.met[v.id] && (L.UPSET_LINES || {})[v.id]);
    return met.sort((a, b) => heartsOf(b) - heartsOf(a) || ((S.visits || {})[b.id] || 0) - ((S.visits || {})[a.id] || 0))[0];
  };
  const isUpset = v => !!(v && S.night.upset === v.id);
  const meetingClue = () => Object.keys(L.MEETING_SPEECH).find(f => !S.facts[f]);
  /* the tip jar, and the Fog Market: Sunday nights. On opening night you can bring someone. */
  const sugar = () => S.sugar || 0;
  const pocket = () => (S.pocket = S.pocket || []);
  const marketNight = () => !!(L.MARKET && S && L.MARKET.nights.includes(S.loop));
  const marketOpening = () => !!(L.MARKET && S && S.loop === L.MARKET.nights[0]);
  const marketTonight = () => marketNight() && !S.night.marketed;
  const owned = g => pocket().includes(g.id) || !!(S.given || {})[g.id];
  const giftFor = v => (L.GIFTS || []).find(g => g.for === v.id && pocket().includes(g.id));
  /* "a Shade Fern", "the Lily Perfume" */
  const bare = g => g.name.replace(/^(A|An) /, '');
  const giftName = g => (/^(A|An) /.test(g.name) ? g.name[0].toLowerCase() + g.name.slice(1) : 'the ' + g.name);
  let popJar = false; // sugar just went in or out: the jar bounces on the next screen
  /* this season's festival, by the real month; a week keeps the one it started with */
  const festNow = () => L.FESTIVALS.find(f => f.months.includes(new Date().getMonth())) || L.FESTIVALS[0];
  const festival = () => (S && byId(L.FESTIVALS, S.fest)) || festNow();
  const festTonight = () => S.loop === L.FESTIVAL_NIGHT && !S.night.fested;
  /* what a festival can lead to, by her hearts: a kiss at 4♥, slipping away together at 5♥ */
  /* festival scenes are written for anyone: {who} is her name, and {she} {her} {hers} {herself} {s} {es} {is} {was} {has} {does} follow her pronouns */
  function festFill(t, v) {
    const p = P(v), they = !!v.they, cap = w => w[0].toUpperCase() + w.slice(1);
    const m = { who: v.name, she: p.she, She: p.She, her: p.her, hers: p.hers, Hers: cap(p.hers), herself: they ? 'themself' : 'herself',
      s: they ? '' : 's', es: they ? '' : 'es', is: they ? 'are' : 'is', was: they ? 'were' : 'was', has: they ? 'have' : 'has', does: they ? 'do' : 'does' };
    let s = String(t || '');
    for (const [a, b] of (L.SHARED_SWAPS || {})[v.id] || []) s = s.split(a).join(b); // lines that don't fit her, swapped for ones that do
    return s.replace(/\{(\w+)\}/g, (x, k) => (k in m ? m[k] : x));
  }
  const festOptions = v => [heartsOf(v) >= 4 && 'kiss', heartsOf(v) >= 5 && 'sneak'].filter(Boolean);
  const endingOf = id => (id === L.TOWN_ENDING.id ? L.TOWN_ENDING : id === L.STONE_ENDING.id ? L.STONE_ENDING : id === L.BORROWED_ENDING.id ? L.BORROWED_ENDING : vis(id).ending);
  const lostEnding = id => id === L.STONE_ENDING.id || id === L.BORROWED_ENDING.id; // the curse wasn't broken
  const endingTotal = () => loves().filter(v => v.ending).length + 1;
  /* the stone and borrowed-time endings are game overs, not prizes, so they aren't counted */
  const endingsFound = () => Object.keys(loadEndings()).filter(id => !lostEnding(id)).length;

  /* ---------- cases: who the curse is on this month ----------
     data.js is written as Bea's case. Every other case in LC.CASES carries a patch (see the note above LC.CURES),
     laid over a clean copy of the data whenever a run in that case starts or is picked up again. */
  const BASE = JSON.parse(JSON.stringify(L));
  const CASES_DONE = 'lc-cases-v1';
  const caseOf = id => L.CASES.find(c => c.id === id) || L.CASES[0];
  const thisCase = () => caseOf(S && S.case);
  let caseNow = null;
  function patchAt(path, val) {
    const seg = path.split('.');
    const find = (arr, s) => s[0] === '#' ? +s.slice(1) : s[0] === '@' ? arr.findIndex(x => String(x.at) === s.slice(1))
      : arr.findIndex(x => x && (x.id === s || (Array.isArray(x) && String(x[0]) === s)));
    let o = L;
    for (let i = 0; i < seg.length; i++) {
      const s = seg[i], last = i === seg.length - 1;
      if (last && s === '+') return o.push(val);
      const k = Array.isArray(o) ? find(o, s) : s;
      if (k === -1 || (!last && (o[k] === undefined || o[k] === null))) throw new Error('no ' + path);
      if (!last) { o = o[k]; continue; }
      if (val === null) return Array.isArray(o) ? o.splice(k, 1) : delete o[k];
      if (val && val.swap) {
        if (!String(o[k]).includes(val.swap[0])) throw new Error('nothing to swap at ' + path + ': ' + val.swap[0].slice(0, 40));
        o[k] = String(o[k]).split(val.swap[0]).join(val.swap[1]); return;
      }
      o[k] = JSON.parse(JSON.stringify(val));
    }
  }
  function useCase(id) {
    const c = caseOf(id);
    if (caseNow === c.id) return;
    const touched = new Set([].concat(...L.CASES.map(k => (k.patch || []).map(([p]) => p.split('.')[0]))));
    touched.forEach(k => { L[k] = JSON.parse(JSON.stringify(BASE[k])); });
    (c.patch || []).forEach(([p, v]) => { try { patchAt(p, v); } catch (e) { console.error('Case ' + c.id + ': ' + e.message); } });
    caseNow = c.id;
  }
  function loadCasesDone() { try { return JSON.parse(localStorage.getItem(CASES_DONE)) || {}; } catch (e) { return {}; } }
  /* players who broke the curse before cases existed broke Bea's */
  function casesDone() { const d = loadCasesDone(); if (!d.bea && endingsFound() > 0) d.bea = 1; return d; }
  function solveCase(id) { const d = loadCasesDone(); if (!d[id]) { d[id] = Date.now(); localStorage.setItem(CASES_DONE, JSON.stringify(d)); } }
  /* your first month is always Bea's. After that: a case you haven't broken yet, and never the same one twice running */
  function pickCase() {
    const done = casesDone(), ids = L.CASES.map(c => c.id), prev = (loadSave() || {}).case;
    if (!Object.keys(done).length) return ids[0];
    let pool = ids.filter(id => !done[id]);
    if (!pool.length) pool = ids;
    if (pool.length > 1) pool = pool.filter(id => id !== prev);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  let S = null;            // the run: everything you keep across the week, plus tonight
  let sheet = null;        // an open bottom sheet: 'drink' | 'ask'
  let cardAt = null;       // which conversation card is showing (null = the newest)
  let revealCard = false, lastView = '';
  let striking = false; // the clock just struck: XIII shakes the screen
  let menuScreen = 'title';
  let player = loadPlayer();

  function loadPlayer() {
    try { const p = JSON.parse(localStorage.getItem(PLAYER)); if (p && p.pr) {
      if (p.pr === 'st') { p.pr = 'own'; p.own = 'she/they'; } // an option that was briefly in the game
      return Object.assign({ name: '', own: '', look: 'p1' }, p);
    } } catch (e) {}
    return { pr: 'f', name: '', own: '', look: 'p1' };
  }
  const savePlayer = () => localStorage.setItem(PLAYER, JSON.stringify(player));
  function save() { if (S) localStorage.setItem(SAVE, JSON.stringify(S)); }
  function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.v === 3) { s.case = s.case || 'bea'; return s; } return null; } catch (e) { return null; } }
  function loadEndings() { try { return JSON.parse(localStorage.getItem(ENDINGS)) || {}; } catch (e) { return {}; } }
  function foundEnding(id) { const e = loadEndings(), fresh = !e[id]; e[id] = e[id] || Date.now(); localStorage.setItem(ENDINGS, JSON.stringify(e)); return fresh; }
  /* the café keeps hours: two nights a day (by the player's own calendar), until they've broken the curse once.
     Every night that starts counts, in any run. The count lives outside the save, so starting over doesn't reset it. */
  const GATE = 'lc-gate-v1', NIGHTS_A_DAY = 2;
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function loadGate() { try { const g = JSON.parse(localStorage.getItem(GATE)); return g && g.day === today() ? g : { day: today(), n: 0 }; } catch (e) { return { day: today(), n: 0 }; } }
  function countNight() { const g = loadGate(); g.n++; localStorage.setItem(GATE, JSON.stringify(g)); }
  const gated = () => endingsFound() === 0 && loadGate().n >= NIGHTS_A_DAY;
  function untilTomorrow() { const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), mins = Math.max(1, Math.ceil((m - n) / 60000)); return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`; }
  let gateTimer = null; // while the café is shut, tick the countdown and open up when the day turns
  function watchGate(on) {
    clearInterval(gateTimer); gateTimer = null;
    if (!on) return;
    gateTimer = setInterval(() => { const el = document.querySelector('.gate-time'); if (!gated()) { clearInterval(gateTimer); gateTimer = null; if (S && S.screen === 'midnight') render(); } else if (el) el.textContent = untilTomorrow(); }, 30000);
  }
  /* the scrapbook: everything you've found in any week, kept across every week you play.
     kinds: met (people), favs (favourite drinks), scenes ('id:at' break scenes), fests ('fest:id', 'fest:kiss', 'fest:sneak'), rules (proven),
     gifts (presents you gave, by gift id), got (who gave you something at the market), cases ('case:won', 'case:stone', 'case:borrowed') */
  const BOOK = 'lc-book-v1';
  function loadBook() { try { return JSON.parse(localStorage.getItem(BOOK)) || {}; } catch (e) { return {}; } }
  function keep(kind, id, loud) {
    const b = loadBook(); b[kind] = b[kind] || {};
    if (b[kind][id]) return;
    b[kind][id] = Date.now(); localStorage.setItem(BOOK, JSON.stringify(b));
    if (loud) toast('📖 New in your scrapbook');
  }
  /* fill the scrapbook in from a week in progress (weeks played before the scrapbook existed, too) */
  function bookFrom(s) {
    if (!s) return;
    Object.keys(s.met || {}).forEach(id => keep('met', id));
    Object.keys(s.known || {}).forEach(id => keep('favs', id));
    Object.keys(s.rules || {}).filter(id => s.rules[id].proven).forEach(id => keep('rules', id));
    L.VISITORS.forEach(v => (v.break || []).forEach(b => ((s.memories || {})[v.id] || []).includes(b.title) && keep('scenes', v.id + ':' + b.at)));
    Object.keys(s.given || {}).forEach(id => keep('gifts', id));
    Object.keys(s.gifted || {}).forEach(id => keep('got', id));
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NAME_MAX = 16, OWN_MAX = 20;
  /* you can clock in once you have a name, and your own pronouns if you picked "Pick your own" */
  const canClockIn = () => !!player.name.trim() && (player.pr !== 'own' || !!player.own.trim());
  /* pronouns as shown in the Rules journal */
  const myPronouns = p => (p.pr === 'own' ? p.own : (byId(L.PRONOUNS, p.pr) || L.PRONOUNS[0]).label.replace(' / ', '/').toLowerCase());
  /* {name}, {day}; a blank line starts a new paragraph */
  function fill(text) {
    const me = S && S.player ? S.player : player;
    const map = { name: esc(me.name || 'hon'), day: dayOf(S ? S.loop : 1).name };
    return String(text || '').replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  }
  /* a paragraph that is just {fade} (old scenes) is dropped: scenes stay in the room now.
     Steamy scenes mark {cut} where they turn explicit and {resume} at the aftermath: on Tasteful the part between
     is left out and the scene jumps ahead past a small break; on Steamy the markers just vanish. */
  const SPICE = 'lc-spice-v1';
  const tasteful = () => localStorage.getItem(SPICE) === 'tasteful';
  const paras = text => {
    let skip = false;
    return String(text || '').split(/\n\n+/).map(p => p.trim()).map(p => {
      if (p === '{cut}') { skip = tasteful(); return skip ? '<p class="cut" aria-label="Later">✦ ✦ ✦</p>' : ''; }
      if (p === '{resume}') { skip = false; return ''; }
      return skip || p === '{fade}' ? '' : `<p>${fill(p)}</p>`;
    }).join('');
  };

  /* ---------- custom emoji: an emoji in any text becomes art/emoji/<name>.png once that file exists ----------
     Same idea as Kiss Me, Killer's UI icons, but each one is optional: at startup we check which files are
     there, and anything missing stays a normal emoji. Add new pairs here when you add new emoji to data.js. */
  const EMOJI = {
    '☕': 'coffee', '🍫': 'cocoa', '🪦': 'chai', '🧊': 'hibiscus', '🍵': 'matcha',
    '📜': 'rules', '♥': 'heart', '♡': 'heart-empty', '🔒': 'lock', '💬': 'ask', '🧠': 'memory',
    '🕰': 'tower', '📻': 'radio', '🪱': 'shop',
    '🌫': 'latte', '🍦': 'whipped', '🥤': 'eggcream', '💪': 'shake',
    '🪻': 'lavender', '⚡': 'espresso', '⚗': 'pourover', '🫙': 'coldbrew',
    '📚': 'library', '🏥': 'roof', '👀': 'stairs', '🏙': 'penthouse', '🔧': 'garage',
    '🌅': 'sunrise', '🚣': 'dock', '🚲': 'alley', '🔨': 'woodshop', '🏋': 'gym',
    '🍮': 'caramel', '🍎': 'cider', '🍊': 'bloodorange', '🫖': 'tea',
    '🫧': 'laundromat', '🐾': 'clinic', '🎬': 'theater', '🚌': 'bus',
    '🪙': 'coin', '🧺': 'market', '🎁': 'gift',
  };
  const haveEmoji = new Set();
  /* a custom icon by name, or the fallback until its file exists */
  const icon = (name, fallback) => (haveEmoji.has(name) ? `<img class="emo" src="art/emoji/${name}.png" alt="">` : fallback);
  const EXTRA_ICONS = ['serve', 'stamp-true', 'stamp-rumor', 'jar'];
  const EMOJI_RE = new RegExp('(' + Object.keys(EMOJI).join('|') + ')️?', 'gu');
  /* only text between tags, never inside an attribute */
  const iconize = html => !haveEmoji.size ? html : html.replace(/>([^<]+)(?=<)/g, (m, text) => '>' + text.replace(EMOJI_RE, (e, k) =>
    haveEmoji.has(EMOJI[k]) ? `<img class="emo" src="art/emoji/${EMOJI[k]}.png" alt="${k}">` : e));
  let redrawSoon = null;
  Object.values(EMOJI).concat(EXTRA_ICONS).forEach(name => {
    const img = new Image();
    img.onload = () => { haveEmoji.add(name); clearTimeout(redrawSoon); redrawSoon = setTimeout(() => (S ? render() : renderMenu()), 50); };
    img.src = `art/emoji/${name}.png`;
  });

  const titleArt = new Image();
  titleArt.onload = () => document.body.classList.add('title-painted');
  titleArt.src = 'art/title.jpg';

  /* pop-ups queue, so two things learned from one line both get seen */
  const toasts = [];
  function toast(msg) {
    if (toasts.includes(msg) || toasts.length >= 3) return; // one burst of news shouldn't keep popping for a minute
    toasts.push(msg); if (toasts.length === 1) showToast();
  }
  let toastTimer = 0;
  function showToast() {
    if (!toasts.length) return;
    $toast.innerHTML = iconize('<span>' + toasts[0] + '</span>') + '<i class="toast-x" aria-hidden="true">✕</i>'; $toast.classList.add('show');
    const words = toasts[0].replace(/<[^>]+>/g, '').split(/\s+/).length;
    toastTimer = setTimeout(hideToast, clamp(3500 + words * 300, 4500, 8000)); // long enough to read, at a relaxed pace
  }
  function hideToast() {
    clearTimeout(toastTimer);
    if (!$toast.classList.contains('show')) return;
    $toast.classList.remove('show'); setTimeout(() => { toasts.shift(); showToast(); }, 300);
  }
  $toast.addEventListener('click', hideToast);
  let toastY = null;
  $toast.addEventListener('touchstart', e => { toastY = e.touches[0].clientY; }, { passive: true });
  $toast.addEventListener('touchend', e => { if (toastY != null && e.changedTouches[0].clientY - toastY < -15) hideToast(); toastY = null; }, { passive: true });

  /* ---------- a new run, and a new night ---------- */
  function freshNight() { return { with: null, served: {}, asked: {}, logs: {}, learned: [], warmed: {} }; }
  function newRun() {
    const kase = pickCase(); useCase(kase);
    S = { case: kase, v: 3, player: Object.assign({}, player), fest: festNow().id, loop: 1, rules: {}, facts: {}, keeps: {}, known: {}, asked: {}, met: {}, seen: {},
      rulesSeen: 0, screen: 'prologue', page: 0, idx: 0, night: freshNight(), scene: null, ending: null, back: null };
    save();
  }
  function startNight() {
    S.idx = 0; S.scene = null; cardAt = null; S.night.steps0 = stepsDone(); countNight();
    enterHour();
  }
  /* a new hour: with one regular in, you sit with her; with more, you choose */
  function enterHour() {
    const list = visitorsAt(S.idx);
    S.night.with = null; cardAt = null;
    if (list.length === 1) sit(list[0].id); else S.screen = 'choose';
  }
  function sit(id) {
    const firstMeet = !S.met[id];
    S.visits = S.visits || {}; S.visits[id] = (S.visits[id] || 0) + 1;
    S.night.with = id; S.met[id] = true; S.screen = 'shift'; keep('met', id);
    arriving = true; if (vis(id).hour !== 'any') fx('bell'); // the bell over the door (Hollis and Vivian are already here)
    if (stormNight()) setTimeout(() => fx('thunder'), 900); // and the storm outside
    const day = diaryDay(); if (!day.sat.includes(id)) day.sat.push(id);
    enterVisitor(firstMeet);
  }
  function nextNight() {
    S.loop++; S.night = freshNight();
    if (S.loop === 2 && L.NOTE) { apply(L.NOTE.give); toast(L.NOTE.toast); }
    if (S.loop === L.FESTIVAL_NIGHT) toast(`${festival().icon} Tonight: ${festival().name}`);
    if (stormNight()) toast(L.STORM.toast);
    if (L.UPSET && S.loop === L.UPSET.night) { const u = upsetOne(); if (u) S.night.upset = u.id; }
    startNight();
  }

  /* ---------- knowledge: what lines need, and what they give ---------- */
  function has(token) {
    if (token[0] === '!') return !has(token.slice(1)); // !fact:blessing = not yet
    const [k, x] = token.split(':');
    if (k === 'night') return S.loop >= +x; // night:9 = from the 9th night on
    if (k === 'rule') return !!S.rules[x];
    if (k === 'proven') return !!(S.rules[x] && S.rules[x].proven);
    if (k === 'fact') return !!S.facts[x];
    if (k === 'known') return !!S.known[x];
    if (k === 'asked') return !!S.asked[x.replace('.', ':')]; // asked:tala.care = you asked Tala that question
    return false;
  }
  const ruleCount = () => Object.keys(S.rules).length;
  const provenCount = () => Object.values(S.rules).filter(r => r.proven).length;
  const unseenRules = () => Math.max(0, ruleCount() + provenCount() - (S.rulesSeen || 0));
  const stampWord = id => (L.RULES[id].truth === 'true' ? 'TRUE' : 'RUMOR');

  /* apply a line's gives; returns little notes to show under the line */
  function apply(gives, by) {
    let notes = '';
    (gives || []).forEach(g => {
      const [k, x] = g.split(':');
      if (k === 'rule' && !S.rules[x]) {
        S.rules[x] = { n: ruleCount() + 1, by: by || null, proven: false };
        S.night.learned.push(g);
        notes += `<div class="gain rule">📜 New rule: <b>${L.RULES[x].text}</b></div>`;
        toast(`📜 New rule in your journal`);
      } else if (k === 'prove') {
        if (!S.rules[x]) S.rules[x] = { n: ruleCount() + 1, by: by || null, proven: false };
        if (!S.rules[x].proven) {
          S.rules[x].proven = true; S.night.learned.push(g); keep('rules', x);
          notes += `<div class="gain stamp ${L.RULES[x].truth}">Rule #${S.rules[x].n} stamped <b>${stampWord(x)}</b></div>`;
          toast(`Rule #${S.rules[x].n}: <b>${stampWord(x)}</b>`); N.haptic('heavy'); fx('stamp');
        }
      } else if (k === 'fact' && !S.facts[x]) {
        S.facts[x] = true; S.night.learned.push(g);
      } else if (g === 'love+1') {
        const v = by && vis(by);
        if (!v || !v.love) return;
        if ((S.keeps[v.id] || 0) >= maxOf(v)) return;
        S.night.warmed = S.night.warmed || {};
        if (S.night.warmed[v.id]) { notes += `<div class="gain heart capped">♡ ${v.name} is already smiling at you tonight. <small>One ♥ a night.</small></div>`; return; }
        S.night.warmed[v.id] = true;
        S.keeps[v.id] = (S.keeps[v.id] || 0) + 1;
        notes += `<div class="gain heart">♥ ${v.name} warms to you</div>`;
        popHeart = v.id; fx('pop'); N.haptic('medium');
      } else if (k === 'known') {
        S.known[x] = true; keep('favs', x);
      }
    });
    return notes;
  }

  /* the furthest step you've reached wins */
  function hunch() {
    if (has('fact:agathaStory') && !whoKnown()) return L.FINALE.whoHint;
    if (has('fact:agathaStory') && !howKnown()) return howHint();
    if (has('fact:blessing')) return `You have the key. On your break you'll have to say who the curse is on, and how it breaks. Get both right, and you'll choose who to watch the sunrise with. They need to have had their moment with you (a break at their place at 4♥) and all ${BOND.needs}♥. Before midnight on Friday.`;
    if (has('fact:agathaSpell') && !has('night:' + L.PACE.story)) return `You found the hourglass. Agatha knows you were in there, and she's avoiding your eye. Give her time: she'll be ready to talk on ${dayOf(L.PACE.story).name}.`;
    if (has('fact:agathaStory')) return has('night:' + L.PACE.key) ? `Agatha has the clock key ready for you. Ask her for it once you're sure who the curse is on, and how it breaks: after that, the end comes fast.` : `Agatha will give you the clock key on ${dayOf(L.PACE.key).name}. Until then, get to know people.`;
    if (has('fact:agathaSpell')) return `You found the hourglass. Tell Agatha.`;
    if ((has('fact:agathaNervous') || has('fact:kayLock')) && !has('night:' + L.SHOP.from)) return `Agatha is hiding something in the back of her shop, but she checks that lock twice a night. From ${dayOf(L.SHOP.from).name} she gets careless. Until then, get to know people.`;
    if (has('fact:agathaNervous')) return `Agatha is hiding something. Spend your break at her shop.`;
    if (has('fact:kayLock')) return `Kay built a vault lock on the bait shop's back room, and she can open it. Spend your break at Agatha's shop.`;
    if ((has('fact:mabelBook') || has('fact:agathaSand') || has('fact:agathaClock')) && !has('night:' + L.PACE.talk)) return `Agatha winds that clock, but she hardly knows you yet. She won't talk about it before ${dayOf(L.PACE.talk).name}. Until then, get to know people.`;
    if (has('fact:mabelBook')) return `Agatha has had a book on time spells out of the library since 1926. Ask her about it.`;
    if (has('fact:agathaSand')) return `Agatha's been hauling white sand around. Ask Agatha what it's for.`;
    if (has('fact:agathaClock')) return `Agatha winds that clock. Ask her why it struck thirteen.`;
    if (!has('rule:clock13')) return `Dot loves to talk. Serve her something and listen.`;
    if (!has('proven:clock13')) return `Dot swears the clock never strikes thirteen. Stay until midnight and count.`;
    return `You heard the clock strike thirteen. Somebody in at 6 PM might know who looks after it: Dot, or Ruthie.`;
  }

  /* ---------- breaking the curse: the steps, and the clues around town ----------
     Winning is breaking the curse: six steps, the last one being a sunrise. The town clues are extra: each one
     brings someone to the clock tower on the big night. */
  function curseSteps() {
    const won = S.screen === 'ending' && S.ending && !lostEnding(S.ending.id);
    const steps = [
      { done: has('proven:clock13'), title: 'The thirteenth bell', got: 'You counted. The town clock struck thirteen, and somebody screamed.' },
      { done: has('fact:agathaClock'), title: 'Who keeps the clock', got: L.FACTS.agathaClock },
      { done: has('fact:agathaNervous') || has('fact:kayLock'), title: `Agatha's secret`, got: has('fact:agathaNervous') ? L.FACTS.agathaNervous : has('fact:kayLock') ? L.FACTS.kayLock : '', skip: `Agatha had something to hide. You found it.` },
      { done: has('fact:agathaSpell'), title: 'The back room', got: L.FACTS.agathaSpell },
      { done: whoKnown(), own: true, title: L.FINALE.whoStep, got: L.FINALE.whoGot },
      { done: howKnown(), own: true, title: L.FINALE.howStep, got: L.FINALE.howGot },
      { done: has('fact:blessing'), title: 'The key to the clock', got: L.FINALE.keyStep },
      { done: won, title: 'Sunrise', got: L.FINALE.sunStep },
    ];
    /* a later step done means the ones before it are too; who and how (own) are only done when you actually know */
    for (let k = steps.length - 2; k >= 0; k--) {
      if (steps[k].own && !won) continue;
      const next = steps.slice(k + 1).find(x => !x.own);
      if (!steps[k].done && next && next.done) Object.assign(steps[k], { done: true, got: steps[k].skip || steps[k].got });
    }
    return steps;
  }
  const stepsDone = () => curseSteps().filter(x => x.done).length;
  function townClues() {
    return L.FINALE.pieces.map(([f]) => {
      const who = L.VISITORS.find(v => factsFrom(v).includes(f));
      return { f, got: has('fact:' + f), who };
    });
  }
  const readyLoves = () => loves().filter(v => S.met[v.id] && v.ending && !notReady(v));
  /* the journal: three tabs, picked from the menu on the HUD */
  let jmenu = false; // the menu is open
  const JTABS = [['steps', '🗝️', 'The steps', 'Breaking the curse, step by step'], ['casebook', '🔍', 'Clues & casebook', 'What you know, and who you suspect'], ['rules', '📜', 'Rules & rumors', 'What Fogbottom says about monsters']];
  /* the journal's pages, in swipe order: the menu above opens three of them */
  const JPANES = [['steps', '🗝️', 'Steps'], ['casebook', '📓', 'Casebook'], ['clues', '🔍', 'Clues'], ['people', '👥', 'People'], ['rules', '📜', 'Rules']];
  const jtab = () => (JPANES.some(t => t[0] === S.tab) ? S.tab : 'steps');

  /* ---------- swiping ----------
     A screen split into pages has one .swipe area. data-prev / data-next say what a swipe right / left does:
     "act|key=value", run like a tap on a button with those data- attributes. Tabs and arrows still work too. */
  let slide = null; // 'next' or 'prev': the next paint slides the new page in from that side
  const turnAttrs = (list, at, act, key) => {
    const i = list.findIndex(x => x[0] === at), p = list[i - 1], n = list[i + 1];
    return `${p ? ` data-prev="${act}|${key}=${p[0]}"` : ''}${n ? ` data-next="${act}|${key}=${n[0]}"` : ''}`;
  };
  const slideFrom = (list, from, to) => { const a = list.findIndex(x => x[0] === from), b = list.findIndex(x => x[0] === to); if (a !== b && !slide) slide = b > a ? 'next' : 'prev'; };
  /* a row of tabs: icon over a short word, the current one lit */
  const tabBar = (list, at, act, badge) => `<nav class="pg-tabs" role="tablist">${list.map(([id, ic, name]) => `<button role="tab" aria-selected="${id === at}" class="${id === at ? 'on' : ''}" data-act="${act}" data-tab="${id}"><span aria-hidden="true">${ic}</span>${name}${badge && badge(id) ? `<em class="badge">${badge(id)}</em>` : ''}</button>`).join('')}</nav>`;
  const pageDots = (n, at) => `<div class="pg-dots" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k === at ? 'on' : ''}"></i>`).join('')}</div>`;
  /* the casebook: your own marks, like a detective's notebook */
  const MARKS = [['', '', 'Tap to mark'], ['maybe', '?', 'Maybe'], ['no', '✗', 'Ruled out'], ['yes', '✓', 'It\'s them']];
  const markOf = (k, id) => ((S.notes || {})[k] || {})[id] || '';
  const markWord = (k, m) => (k === 'how' && m[0] === 'yes' ? 'This is how' : m[2]);
  const markChip = (k, id) => { const m = MARKS.find(x => x[0] === markOf(k, id)); return m[0] ? `<span class="cb-mark m-${m[0]}">${m[1]} ${markWord(k, m)}</span>` : ''; };
  const byMark = k => (a, b) => { const r = id => ({ yes: 0, maybe: 1, '': 2, no: 3 })[markOf(k, id)]; return r(a.id) - r(b.id); };
  function casebook() {
    const people = L.VISITORS.filter(v => S.met[v.id]);
    /* a grid of faces (and of ways to break it): each tap goes maybe, ruled out, it's them, blank */
    const tile = (k, id, inner, name, c) => { const m = MARKS.find(x => x[0] === markOf(k, id)); return `<button class="cb-tile m-${m[0] || 'none'}" data-act="note" data-k="${k}" data-id="${id}" ${c ? `style="--c:${c}"` : ''} aria-label="${name}: ${markWord(k, m)}. Tap to change">${inner}${m[0] ? `<span class="cb-badge m-${m[0]}" aria-hidden="true">${m[1]}</span>` : ''}</button>`; };
    return `<div class="casebook">
      <div class="case-top"><small>Your casebook</small><b>Who, and how?</b></div>
      <p class="muted small">Your own notes. Tap a face to mark it: <b>?</b> maybe, <b>✗</b> ruled out, <b>✓</b> that's it. On the big night you get one try, and your marks will be there to help.</p>
      <h4>Who is the curse on?</h4>
      <div class="cb-grid">${people.map(v => tile('who', v.id, `${portrait(v, 'sm')}<b>${v.name}</b>`, v.name, v.color)).join('')}</div>
      <h4>How does it break?</h4>
      <div class="cb-grid how">${L.CURES.map(c => has('rule:' + c.rule)
        ? tile('how', c.id, `<span class="p-icon">${c.icon}</span><b>${c.label}</b>`, c.label)
        : `<div class="cb-tile locked"><span class="p-icon">🔒</span><b>Not heard yet</b></div>`).join('')}</div>
    </div>`;
  }
  /* the town clues, all of them (the Clues tab) */
  let clueOpen = null; // the town clue you tapped, read out under the grid
  function cluesPanel() {
    const clues = townClues(), got = clues.filter(c => c.got).length;
    const known = clues.filter(c => !c.got && c.who && S.met[c.who.id]), hidden = clues.filter(c => !c.got).length - known.length;
    return `<div class="case case-clues">
      <div class="case-top"><small>Clues around town</small><b>${got} / ${clues.length}</b></div>
      <div class="case-bar thin">${clues.map(c => `<i class="${c.got ? 'on' : ''}"></i>`).join('')}</div>
      <p class="muted small">Not needed to win, but each one brings someone to the clock tower on the big night.</p>
      <div class="cb-grid clue-grid">${clues.map(c => {
        const met = c.who && S.met[c.who.id], on = clueOpen === c.f;
        return met ? `<button class="cb-tile${c.got ? ' m-got' : ' m-no-yet'}${on ? ' open' : ''}" data-act="clue" data-f="${c.f}" style="--c:${c.who.color}" aria-expanded="${on}" aria-label="${c.who.name}: ${c.got ? 'read the clue' : 'not found yet'}">${portrait(c.who, 'sm')}<b>${c.who.name}</b><span class="cb-badge ${c.got ? 'm-yes' : 'm-lock'}" aria-hidden="true">${c.got ? '✓' : '🔒'}</span></button>`
          : `<div class="cb-tile locked"><span class="p-icon">❔</span><b>Not met</b></div>`;
      }).join('')}</div>
      ${(c => c ? `<p class="clue-open${c.got ? '' : ' muted'}">${c.got ? '🧠 ' + L.FACTS[c.f] : `🔒 Something ${c.who.name} knows. Keep asking.`}</p>`
        : `<p class="muted small clue-tip">Tap a face to read what they told you.${hidden ? ` ${hidden} more from people you haven't met yet.` : ''}</p>`)(clues.find(c => c.f === clueOpen))}
    </div>`;
  }
  /* full: every step (the journal's Steps tab); otherwise the bar and what to do next (midnight) */
  function casePanel(full) {
    const steps = curseSteps(), n = steps.filter(x => x.done).length, at = steps.findIndex(x => !x.done);
    const clues = townClues(), got = clues.filter(c => c.got).length, fresh = !full && S.night.steps0 != null && n > S.night.steps0;
    const bar = `<div class="case-bar" role="img" aria-label="${n} of ${steps.length} steps done">${steps.map((x, k) => `<i class="${x.done ? 'on' : k === at ? 'next' : ''}"></i>`).join('')}</div>`;
    const step = (x, k) => x.done ? `<li class="done"><b>✓ ${x.title}</b><span>${x.got}</span></li>`
      : k === at ? `<li class="next"><b>➜ ${x.title}</b><span>${hunch()}</span></li>`
      : `<li class="locked"><b>🔒 ???</b></li>`;
    const ready = readyLoves();
    return `<div class="case${fresh ? ' fresh' : ''}">
      <div class="case-top"><small>Breaking the curse</small><b>${n === steps.length ? 'Broken!' : `Step ${n + 1} of ${steps.length}`}</b></div>
      ${bar}
      ${fresh ? `<p class="case-new">✦ New step: <b>${steps[n - 1].title}</b></p>` : ''}
      ${full ? `<ol class="case-steps">${steps.map(step).join('')}</ol>` : at >= 0 ? `<p class="case-next"><small>Next</small>${hunch()}</p>` : ''}
      <div class="case-clues"><div class="case-top"><small>Clues around town</small><b>${got} / ${clues.length}</b></div>
        <div class="case-bar thin">${clues.map(c => `<i class="${c.got ? 'on' : ''}"></i>`).join('')}</div>
        ${full ? `<button class="btn ghost small" data-act="rules" data-tab="clues">🔍 See your clues ›</button>` : `<p class="muted small">Not needed to win, but each one brings someone to the clock tower on the big night.</p>`}
      </div>
      ${full && has('fact:blessing') ? `<p class="case-ready"><small>Ready to watch the sunrise with you</small>${ready.length ? ready.map(v => v.name).join(', ') + ', or the whole town.' : `The whole town. For a sweetheart, win ${BOND.needs}♥ and have your moment together.`}</p>` : ''}
    </div>`;
  }

  /* ---------- the counter ---------- */
  const here = () => vis(S.night.with);
  let arriving = false; // she just walked in: her portrait slides in on the next screen
  let dealCard = false; // only a brand-new card slides in; re-renders (opening a menu) leave it still
  function addCard(id, html) { (S.night.logs[id] = S.night.logs[id] || []).push(html); cardAt = null; revealCard = true; dealCard = true; }
  /* the first time you meet someone she says hello; after that, she says hi again */
  function enterVisitor(firstMeet) {
    const v = here(); if (!v) return;
    if (!(S.night.logs[v.id] || []).length) {
      const notes = apply(v.give, v.id);
      /* some people have a line for one particular night (greet.night5, say), once you've met them */
      const tonight = !firstMeet && (v.greet['night' + S.loop] || (stormNight() && v.greet.storm));
      addCard(v.id, paras(firstMeet ? v.greet.first : isUpset(v) ? L.UPSET_LINES[v.id].greet : (tonight || (S.seen[v.id] && v.greet.together) || (S.known[v.id] && v.greet.known) || v.greet.again || v.greet.first)) + notes);
    }
  }
  const asksFor = v => v.asks.filter(a => (a.again || !S.asked[v.id + ':' + a.id]) && (a.need || []).every(has));

  /* ---------- making and serving a drink ---------- */
  const fx = name => window.Sfx && Sfx.play(name);
  const QUICK = 'lc-quick-v1', BREWS = 'lc-brew-v1';
  const quickServe = () => localStorage.getItem(QUICK) === 'on';
  /* Larger text: for anyone who'd rather not squint. Everything is compact by default. */
  const BIG = 'lc-bigtext-v1';
  const bigText = () => localStorage.getItem(BIG) === 'on';
  const drawBig = () => document.documentElement.classList.toggle('big-text', bigText());
  drawBig();
  /* Perfect pours, counted across every week: they earn new latte art */
  function loadBrews() { try { return JSON.parse(localStorage.getItem(BREWS)) || {}; } catch (e) { return {}; } }
  const artShapes = () => (L.ART_UNLOCKS || [['heart', 0]]).filter(([, n]) => (loadBrews().perfect || 0) >= n).map(([k]) => k);
  /* the drink menu: her favourite and five others, shuffled, the same six for the whole visit */
  function menuFor(v) {
    S.night.menu = S.night.menu || {};
    if (!S.night.menu[v.id]) {
      const others = L.DRINKS.map(d => d.id).filter(id => id !== v.fav).sort(() => Math.random() - .5).slice(0, 5);
      S.night.menu[v.id] = others.concat(v.fav).sort(() => Math.random() - .5);
      save();
    }
    return S.night.menu[v.id].map(id => byId(L.DRINKS, id)).filter(Boolean);
  }
  function serveDrink(v, d, made) {
    const loved = d.id === v.fav, q = made.quality, how = (L.BREW_LINES || {})[v.id] || {};
    /* her favourite: the first time it's a discovery, after that she's glad you remembered */
    /* once you've had your moment together, she flirts about it */
    const r = !loved ? v.other : S.known[v.id] && S.seen[v.id] && v.loved.together ? v.loved.together : S.known[v.id] && v.loved.again ? v.loved.again : v.loved;
    S.night.served[v.id] = d.id;
    /* how well you made it: a heart in the foam says something, and a perfect one can win a ♥ on its own */
    const heart = made.shape === 'heart' && q !== 'messy' && how.heart;
    const said = made.skipped ? '' : heart ? how.heart : how[q] || '';
    S.night.face = S.night.face || {};
    S.night.face[v.id] = q === 'messy' ? '' : heart ? 'blush' : q === 'perfect' || loved ? 'smile' : '';
    if (!made.skipped && q === 'perfect') {
      const before = artShapes().length, b = loadBrews(); b.perfect = (b.perfect || 0) + 1; localStorage.setItem(BREWS, JSON.stringify(b));
      const now = artShapes(); if (now.length > before) { const k = now[now.length - 1], sh = Brew.SHAPES[k]; toast(`${sh.icon} New latte art: <b>${sh.name}</b>`); }
    }
    const gives = (r.give || []).concat(r === v.loved ? r.first || [] : []).concat(heart && q === 'perfect' && !loved ? ['love+1'] : []);
    /* the tip jar: sugar for every drink that wasn't a mess, a little more for her favourite or a heart */
    const T = L.TIPS || {};
    let tip = made.skipped ? T.good || 0 : T[q] || 0;
    if (tip) tip += (loved ? T.fav || 0 : 0) + (heart ? T.heart || 0 : 0);
    let tipNote = '';
    if (tip) {
      S.sugar = sugar() + tip; popJar = true; setTimeout(() => fx('coin'), 450);
      if (!S.tipped && L.TIP_FIRST) toast(L.TIP_FIRST);
      S.tipped = true;
      tipNote = `<div class="gain tip">🪙 ${v.name} puts <b>${tip} sugar</b> in the tip jar.</div>`;
    } else if (T.good) tipNote = `<div class="gain tip none">🪙 No tip this time.</div>`;
    const notes = apply(gives, v.id) + tipNote;
    const badge = made.skipped ? '' : ` <span class="q-badge q-${q}">${{ perfect: '✦ Perfect', good: 'Good', messy: 'Messy' }[q]}</span>`;
    addCard(v.id, `<div class="you-did">${d.icon} You serve ${v.name} ${/^[AEIOU]/.test(d.name) ? 'an' : 'a'} ${d.name}.${badge}</div>` + (said ? `<p class="reacts">${fill(said)}</p>` : '') + paras(r.text) + notes);
    if (made.skipped) fx('clink');
    N.haptic(loved ? 'medium' : 'light'); save(); render();
  }

  /* ---------- the break ---------- */
  const curesKnown = () => L.CURES.filter(c => has('rule:' + c.rule));
  /* the two things you have to know before the big night: who it's on, and how it breaks (LC.CASES who / how) */
  const whoKnown = () => { const C = thisCase(); return !C.who || C.who.filter(f => has('fact:' + f)).length >= (C.whoNeed || 2); };
  const howKnown = () => { const C = thisCase(), cure = byId(L.CURES, C.cure); return has('rule:' + cure.rule) && (!C.how || C.how.some(f => has('fact:' + f))); };
  const howHint = () => { const h = thisCase().howHint || ''; return Array.isArray(h) ? h[has('fact:hollisCurse') ? 1 : 0] : h; };
  const finaleReady = () => has('fact:blessing') && whoKnown() && howKnown() && !stormNight(); // nobody leaves the café in the storm
  const placeOpen = p => !p.locked || ((has('fact:agathaNervous') || has('fact:kayLock')) && S.loop >= (p.from || 1));
  const placeWhy = p => (has('fact:agathaNervous') || has('fact:kayLock')) && p.early ? `${p.early} (Try again ${dayOf(p.from).name}.)` : p.locked;
  /* the break places: the shop, plus every love interest you've sat with */
  const breakPlaces = () => loves().filter(v => S.met[v.id] && v.place).map(v => v.place).concat(L.SHOP);
  /* her break scene: the highest "at" her hearts reach, whose need you meet */
  /* "after" scenes are for once you've had your moment together */
  const breakScene = v => v.break.filter(b => b.at <= heartsOf(v) && (!b.after || S.seen[v.id]) && (b.need || []).every(has)).sort((a, b) => b.at - a.at)[0];
  /* can she watch the sunrise with you? returns why not, or '' */
  /* her moment (4♥) is due but waits on something you haven't done yet: a hint, or '' */
  function momentWait(v) {
    const m = (v.break || []).find(b => b.beat);
    if (!m || S.seen[v.id] || heartsOf(v) < m.at) return '';
    const miss = (m.need || []).filter(x => !has(x)), p = P(v);
    if (!miss.length) return '';
    const rule = miss.find(x => x.startsWith('rule:'));
    if (rule) {
      const w = L.VISITORS.find(o => o.id !== v.id && JSON.stringify([o.loved, o.asks, o.other]).includes('"' + rule + '"'));
      return `There's a rumor about ${p.her} you haven't heard yet${w && S.met[w.id] ? `. ${w.name} might know it` : ''}.`;
    }
    return `${p.She} ${p.has} something to tell you first. Ask ${p.her} more questions at the counter.`;
  }
  function notReady(v) {
    if (!S.seen[v.id] && momentWait(v)) return momentWait(v);
    if (!S.seen[v.id]) return `You haven't had your moment with ${P(v).her} yet. Spend a break at ${v.place.name} once ${P(v).she} ${P(v).has} 4♥.`;
    const n = heartsOf(v), need = needsOf(v);
    const p = P(v);
    if (n < need) return `${p.She} need${p.s} ${need}♥ (${p.she} ${p.has} ${n}).`;
    return '';
  }
  function sceneThen(sc, extraHtml, place) {
    S.scene = { title: fill(sc.title), html: paras(sc.text) + (extraHtml || ''), place };
    diaryDay().brk = { place, title: S.scene.title, who: (byPlace(place) || {}).id || S.night.fested || S.night.stormed || S.night.met || S.night.marketed || null };
    S.screen = 'scene';
  }
  function ending(id, wrong) {
    const fresh = foundEnding(id), C = thisCase();
    S.ending = { id, fresh, wrong: wrong || null };
    if (!lostEnding(id)) { apply(['prove:' + byId(L.CURES, C.cure).rule]); solveCase(C.id); }
    keep('cases', C.id + ':' + (id === L.STONE_ENDING.id ? 'stone' : id === L.BORROWED_ENDING.id ? 'borrowed' : 'won'));
    S.screen = 'ending'; N.haptic('heavy');
  }

  /* ---------- actions ---------- */
  const A = {
    continue() { S = loadSave(); if (S) { useCase(S.case); render(); } },
    newRun() { S = null; menuScreen = 'you'; renderMenu(); },
    begin() { player.name = (player.name || '').trim(); player.own = (player.own || '').trim(); if (!canClockIn()) return; savePlayer(); newRun(); render(); },
    nextPage() { S.page++; if (S.page >= L.PROLOGUE.length) startNight(); save(); render(); },
    prevPage() { if (S.page > 0) S.page--; save(); render(); },

    openSheet(el) { sheet = el.dataset.kind; fx('swish'); render(); const b = document.querySelector('.sheet button.pick'); b && b.focus(); },
    closeSheet() { sheet = null; render(); },
    /* pick a drink, make it (the mini-game in brew.js, unless Quick serve is on), then serve it */
    serve(el) {
      const v = here(); sheet = null;
      if (S.night.served[v.id] || window.Brew && Brew.open()) return render();
      const d = byId(L.DRINKS, el.dataset.id), how = (L.BREW || {})[d.id];
      render();
      if (quickServe() || !how || !window.Brew) return serveDrink(v, d, { quality: 'good', skipped: true });
      const k = EMOJI[String(d.icon).replace('️', '')], pic = k && haveEmoji.has(k) ? `<img class="emo" src="art/emoji/${k}.png" alt="">` : d.icon;
      Brew.run({ drink: Object.assign({}, d, { icon: pic }), kind: how.kind, cup: how.cup, color: how.color, foam: how.foam, who: v, shapes: artShapes(),
        onDone: r => { if (here() === v && !S.night.served[v.id]) serveDrink(v, d, r); } });
    },
    ask(el) {
      const v = here(); sheet = null;
      if (S.night.asked[v.id]) return render();
      const a = byId(v.asks, el.dataset.id);
      if (!a || !(a.need || []).every(has)) return render();
      S.night.asked[v.id] = a.id; S.asked[v.id + ':' + a.id] = true;
      const notes = apply(a.give, v.id);
      /* now: what follows if its need is met tonight (Agatha's key); wait: what she says instead */
      const now = a.now && (a.now.need || []).every(has), more = now ? a.now.text : a.wait || '';
      const offer = now && a.now.warn; // the key: she holds it out, and you choose
      if (offer) S.night.offer = { who: v.id, ask: a.id };
      addCard(v.id, `<div class="you-said">${a.label}.</div>` + paras(a.text) + (more ? paras(more) : '') + notes
        + (offer ? `<p class="end-warn">⏳ ${a.now.warn}</p>` : now ? apply(a.now.give, v.id) : ''));
      N.haptic('light'); save(); render();
    },
    sit(el) { sit(el.dataset.id); N.haptic('light'); save(); render(); },
    /* Agatha's key: take it (the big night can come on any break after this) or leave it with her */
    takeKey() {
      const o = S.night.offer, v = here(), a = o && v && v.id === o.who && byId(v.asks, o.ask);
      if (!a || !a.now) return;
      S.night.offer = null;
      addCard(v.id, `<div class="you-did">🗝️ ${a.now.take}.</div>` + paras(a.now.took) + apply(a.now.give, v.id));
      N.haptic('medium'); fx('coin'); save(); render();
    },
    leaveKey() {
      const o = S.night.offer, v = here(), a = o && v && v.id === o.who && byId(v.asks, o.ask);
      if (!a || !a.now) return;
      S.night.offer = null;
      addCard(v.id, `<div class="you-did">${a.now.leave}.</div>` + paras(a.now.left));
      N.haptic('light'); save(); render();
    },
    next() {
      S.idx++; cardAt = null; S.night.offer = null;
      if (S.idx >= L.HOURS.length) { S.night.with = null; S.screen = finaleReady() ? 'finale' : 'break'; }
      else enterHour();
      save(); render();
    },
    notYet() { if (isLastNight()) return; S.night.fin = null; S.screen = 'break'; save(); render(); },
    /* who is it on, then how to break it: right on both and the night goes on to the sunrise */
    finWho(el) { if (!S.met[el.dataset.id]) return; S.night.fin = { who: el.dataset.id }; N.haptic('light'); save(); render(); },
    finBack() { S.night.fin = null; render(); },
    finHow(el) {
      const fin = S.night.fin, C = thisCase(), cure = byId(L.CURES, el.dataset.id);
      if (!fin || !fin.who || !cure || !has('rule:' + cure.rule)) return;
      fin.how = cure.id;
      if (fin.who !== C.victim) { ending(L.STONE_ENDING.id, 'who'); fx('gong'); striking = true; }
      else if (fin.how !== C.cure) { ending(L.BORROWED_ENDING.id); fx('gong'); striking = true; }
      else { fin.ok = true; N.haptic('medium'); }
      save(); render();
    },
    sunrise(el) {
      const id = el.dataset.id;
      if (!(S.night.fin || {}).ok) return; // name who it's on, and how, first
      if (id !== L.TOWN_ENDING.id && notReady(vis(id))) return;
      ending(id); save(); render();
    },
    cardPrev() { const n = (S.night.logs[here().id] || []).length; cardAt = Math.max(0, (cardAt ?? n - 1) - 1); render(); },
    cardNext() { const n = (S.night.logs[here().id] || []).length; cardAt = Math.min(n - 1, (cardAt ?? n - 1) + 1); if (cardAt === n - 1) cardAt = null; render(); },

    go(el) {
      const id = el.dataset.id, SC = L.SCENES;
      if (id === L.SHOP.id) {
        if (!placeOpen(L.SHOP)) return;
        if (!has('fact:agathaSpell')) sceneThen(SC.shopFind, apply(['fact:agathaSpell', 'prove:witch13']), id);
        else sceneThen(has('fact:blessing') ? SC.shopWait : has('fact:agathaStory') && SC.shopSoon || SC.shopAgain, '', id);
      } else {
        const v = byPlace(id); if (!v || !S.met[v.id]) return;
        const b = breakScene(v);
        if (b.beat) S.seen[v.id] = true;
        S.memories = S.memories || {}; const mem = (S.memories[v.id] = S.memories[v.id] || []);
        if (!mem.includes(b.title)) mem.push(b.title);
        keep('scenes', v.id + ':' + b.at, true);
        const wait = momentWait(v);
        sceneThen(b, apply(b.give, v.id) + (wait ? `<p class="muted small">💭 ${wait}</p>` : ''), id);
      }
      N.haptic('medium'); save(); render();
    },
    fest(el) {
      const f = festival(), v = vis(el.dataset.id);
      if (!festTonight() || !v || !v.love || !S.met[v.id]) return;
      S.night.fested = v.id;
      if (S.night.warmed) delete S.night.warmed[v.id]; // a festival is worth one more ♥, even if she already warmed to you tonight
      S.memories = S.memories || {}; const mem = (S.memories[v.id] = S.memories[v.id] || []);
      if (!mem.includes(f.name)) mem.push(f.name);
      keep('fests', f.id + ':' + v.id, true);
      const who = t => festFill(t, v);
      sceneThen({ title: f.name, text: [who(f.text), (L.FEST_LINES || {})[v.id], who(f.close)].filter(Boolean).join('\n\n') }, apply(['love+1'], v.id), f.id);
      S.scene.fest = v.id;
      N.haptic('medium'); save(); render();
    },
    /* the storm: ride it out in the café with someone you sat with tonight (worth an extra ♥), or alone */
    storm(el) {
      const T = L.STORM, v = el.dataset.id && vis(el.dataset.id);
      if (!stormTonight()) return;
      if (!v) { S.night.stormed = 'alone'; sceneThen({ title: T.title, text: T.alone }, '', T.id); }
      else {
        if (!stormWith().includes(v)) return;
        S.night.stormed = v.id;
        if (S.night.warmed) delete S.night.warmed[v.id]; // like a festival, the storm is worth one more ♥
        S.memories = S.memories || {}; const mem = (S.memories[v.id] = S.memories[v.id] || []);
        if (!mem.includes(T.title)) mem.push(T.title);
        const who = t => festFill(t, v);
        sceneThen({ title: T.title, text: [who(T.text), (L.STORM_LINES || {})[v.id], who(T.close)].filter(Boolean).join('\n\n') }, apply(['love+1'], v.id), T.id);
        S.scene.storm = v.id;
      }
      N.haptic('medium'); save(); render();
    },
    meeting(el) {
      const T = L.MEETING, v = el.dataset.id && vis(el.dataset.id);
      if (!meetingTonight() || (v && !stormWith().includes(v))) return;
      S.night.met = v ? v.id : 'alone';
      const who = t => (v ? festFill(t, v) : ''), clue = meetingClue(), gives = [];
      if (!S.facts.agathaClock) gives.push('fact:agathaClock');
      if (clue) gives.push('fact:' + clue);
      if (v) {
        if (S.night.warmed) delete S.night.warmed[v.id]; // like the festival and the storm, worth one more ♥
        gives.push('love+1');
        S.memories = S.memories || {}; const mem = (S.memories[v.id] = S.memories[v.id] || []);
        if (!mem.includes(T.title)) mem.push(T.title);
      }
      const text = [T.text.replace('{with}', who(T.with)), !S.facts.agathaClock && T.clock, clue ? L.MEETING_SPEECH[clue] : T.nothing, T.close, who(T.closeWith)].filter(Boolean).join('\n\n');
      sceneThen({ title: T.title, text }, apply(gives, v && v.id), T.id);
      N.haptic('medium'); save(); render();
    },
    /* the Fog Market: on opening night, with someone you sat with tonight (worth an extra ♥, and a present for you) or alone;
       on the later Sundays, just you and your tips */
    market(el) {
      const T = L.MARKET, v = el.dataset.id && vis(el.dataset.id);
      if (!marketTonight() || (v && (!marketOpening() || !stormWith().includes(v)))) return;
      S.night.marketed = v ? v.id : 'alone';
      const ML = (v && (L.MARKET_LINES || {})[v.id]) || {};
      let extra = '';
      if (v) {
        if (S.night.warmed) delete S.night.warmed[v.id]; // like the other special nights, worth one more ♥
        S.memories = S.memories || {}; const mem = (S.memories[v.id] = S.memories[v.id] || []);
        if (!mem.includes(T.title)) mem.push(T.title);
        if (ML.gift) { S.gifted = S.gifted || {}; S.gifted[v.id] = ML.gift; keep('got', v.id, true); extra = `<div class="gain gift">🎁 ${v.name} got you something: <b>${ML.gift}</b></div>`; }
      }
      const text = [marketOpening() ? T.text : T.again, v ? ML.line : marketOpening() ? T.alone : ''].filter(Boolean).join('\n\n');
      sceneThen({ title: T.title, text }, (v ? apply(['love+1'], v.id) : '') + extra, T.id);
      S.scene.market = true;
      N.haptic('medium'); save(); render();
    },
    buy(el) {
      const g = byId(L.GIFTS || [], el.dataset.id);
      if (!g || !S.scene || !S.scene.market || owned(g) || sugar() < g.price || boughtOut()) return;
      S.sugar = sugar() - g.price; pocket().push(g.id); popJar = true; S.night.bought = (S.night.bought || 0) + 1;
      toast(`${g.icon} You bought ${giftName(g)}. Give it to ${vis(g.for).name} at the counter.`);
      fx('coin'); N.haptic('light'); save(); render();
    },
    give(el) {
      const v = here(), g = byId(L.GIFTS || [], el.dataset.id);
      if (!v || !g || g.for !== v.id || !pocket().includes(g.id)) return;
      S.pocket = pocket().filter(x => x !== g.id); S.given = S.given || {}; S.given[g.id] = true; keep('gifts', g.id, true);
      if (S.night.warmed) delete S.night.warmed[v.id]; // a present is worth one more ♥ tonight
      S.night.face = S.night.face || {}; S.night.face[v.id] = 'blush';
      addCard(v.id, `<div class="you-did">🎁 You give ${v.name} ${giftName(g)}.</div>` + paras(g.give) + apply(['love+1'], v.id));
      N.haptic('medium'); save(); render();
    },
    listen() {
      const v = here(), T = L.UPSET;
      if (!isUpset(v) || S.night.listened) return;
      S.night.listened = true;
      if (S.night.warmed) delete S.night.warmed[v.id]; // worth one more ♥ tonight
      S.memories = S.memories || {}; const mem = (S.memories[v.id] = S.memories[v.id] || []);
      if (!mem.includes(T.memory)) mem.push(T.memory);
      addCard(v.id, `<div class="you-said">${T.ask}.</div>` + paras(festFill(L.UPSET_LINES[v.id].why, v)) + apply(['love+1'], v.id));
      N.haptic('medium'); save(); render();
    },
    stormKiss() {
      const T = L.STORM, v = S.scene && S.scene.storm && vis(S.scene.storm);
      if (!v || S.scene.stormDone || heartsOf(v) < 4) return;
      S.scene.stormDone = true;
      S.scene.html += `<div class="you-did">💋 You kiss ${v.name}.</div>` + paras(festFill(T.kiss, v));
      const mem = S.memories[v.id], note = 'A kiss in the storm';
      if (!mem.includes(note)) mem.push(note);
      N.haptic('medium'); save(); render();
    },
    /* after the festival, if she's warm enough: a kiss, or slipping away together */
    festMore(el) {
      const f = festival(), v = S.scene && S.scene.fest && vis(S.scene.fest), kind = el.dataset.kind;
      if (!v || S.scene.festDone || !festOptions(v).includes(kind)) return;
      S.scene.festDone = kind;
      S.scene.html += `<div class="you-did">${kind === 'kiss' ? '💋 You kiss' : '🌙 You sneak off with'} ${v.name}.</div>` + paras(festFill(f[kind], v));
      const mem = S.memories[v.id], note = kind === 'kiss' ? `A kiss at ${f.name}` : `Snuck off from ${f.name}`;
      if (!mem.includes(note)) mem.push(note);
      keep('fests', f.id + ':' + kind, true);
      N.haptic('medium'); save(); render();
    },
    toMidnight() {
      if (isLastNight()) { ending(L.STONE_ENDING.id); fx('gong'); striking = true; save(); return render(); } // Friday, midnight, and the curse wasn't broken
      if (S.loop === 1) apply(['rule:clock13', 'prove:clock13']);
      S.screen = 'midnight'; N.haptic('heavy'); fx('gong'); striking = true; save(); render();
    },
    nextNight() { if (gated()) return render(); nextNight(); save(); render(); },

    profile(el) {
      if (S.screen !== 'profile') S.pback = S.screen;
      S.profile = el.dataset.id; S.screen = 'profile'; sheet = null; N.haptic('light'); save(); render();
    },
    profileBack() { S.screen = S.pback || 'shift'; S.pback = null; save(); render(); },
    /* tap the day in the corner: you, and your week */
    me() {
      if (S.screen === 'me') return A.meBack();
      S.mback = S.screen === 'rules' ? S.back || 'shift' : S.screen; S.screen = 'me'; sheet = null; N.haptic('light'); save(); render(); window.scrollTo(0, 0);
    },
    meBack() { S.screen = S.mback || 'shift'; S.mback = null; save(); render(); },
    journal() { jmenu = !jmenu; N.haptic('light'); render(); },
    rules(el) {
      if (S.screen !== 'rules') { S.back = S.screen; slide = null; } else slideFrom(JPANES, jtab(), el && el.dataset.tab);
      S.screen = 'rules'; S.tab = (el && el.dataset.tab) || jtab(); jmenu = false;
      if (S.tab === 'rules') S.rulesSeen = ruleCount() + provenCount();
      sheet = null; save(); render(); window.scrollTo(0, 0);
    },
    /* the casebook: tap to mark someone (or a way to break it) maybe, ruled out, or it's them */
    note(el) {
      const k = el.dataset.k, id = el.dataset.id;
      S.notes = S.notes || {}; const m = (S.notes[k] = S.notes[k] || {});
      const i = MARKS.findIndex(x => x[0] === (m[id] || ''));
      m[id] = MARKS[(i + 1) % MARKS.length][0]; if (!m[id]) delete m[id];
      N.haptic('light'); save(); render();
    },
    back() { S.screen = S.back || 'shift'; S.back = null; save(); render(); },
    again() { newRun(); S.page = L.PROLOGUE.length; startNight(); save(); render(); },

    title() { S = null; menuScreen = 'title'; renderMenu(); },
    clue(el) { clueOpen = clueOpen === el.dataset.f ? null : el.dataset.f; N.haptic('light'); render(); },
    howto() { S = null; menuScreen = 'howto'; howAt = 0; renderMenu(); },
    howTurn(el) { const d = +el.dataset.d; howAt = clamp(howAt + d, 0, L.HOWTO.length); if (!slide) slide = d > 0 ? 'next' : 'prev'; fx('swish'); renderMenu(); },
    meTab(el) { slideFrom(ME_TABS, meTab, el.dataset.tab); meTab = el.dataset.tab; N.haptic('light'); render(); },
    book() { S = null; menuScreen = 'book'; renderMenu(); window.scrollTo(0, 0); },
    bookTab(el) { slideFrom(BOOK_TABS, bookTab, el.dataset.tab); bookTab = el.dataset.tab; N.haptic('light'); renderMenu(); },
    bookWho(el) { bookAt = +el.dataset.i; fx('swish'); renderMenu(); },
    bookTurn(el) { const d = +el.dataset.d; if (!slide) slide = d > 0 ? 'next' : 'prev'; bookAt += d; fx('swish'); renderMenu(); },
    myPr(el) { player.pr = el.dataset.g; savePlayer(); N.haptic('light'); renderMenu(); if (player.pr === 'own') { const i = document.getElementById('my-pr'); i && i.focus(); } },
    sfx() { window.Sfx && Sfx.toggle(); N.haptic('light'); S ? render() : renderMenu(); },
    spice(el) { const want = el && el.dataset.g ? el.dataset.g : tasteful() ? 'steamy' : 'tasteful'; localStorage.setItem(SPICE, want); N.haptic('light'); fx('clink'); S ? render() : renderMenu(); },
    bigText() { localStorage.setItem(BIG, bigText() ? 'off' : 'on'); drawBig(); N.haptic('light'); fx('clink'); S ? render() : renderMenu(); },
    quick() { localStorage.setItem(QUICK, quickServe() ? 'off' : 'on'); N.haptic('light'); fx('clink'); S ? render() : renderMenu(); },
    myLook(el) { player.look = el.dataset.id; savePlayer(); N.haptic('light'); renderMenu(); },
  };

  /* ---------- pieces ---------- */
  /* face: '' (neutral), 'smile' or 'blush'. A missing expression falls back to the neutral picture */
  function portrait(v, cls = '', face = '') {
    const base = `art/regulars/${v.id}.jpg`, src = face ? `art/regulars/${v.id}-${face}.jpg` : base;
    const onerr = face ? `if(!this.dataset.f){this.dataset.f=1;this.src='${base}'}else this.remove()` : 'this.remove()';
    /* in Hollis's month the town forgets them, and so does their picture */
    const F = S && thisCase().fades, fading = F && F.who === v.id && S.loop >= F.from ? ' fading' : '';
    return `<div class="portrait ${cls}${fading}" style="--c:${v.color}"><span class="sigil">${v.sigil}</span><img src="${src}" alt="" onerror="${onerr}"></div>`;
  }
  /* at the counter she smiles once you've served her favourite or warmed her up tonight */
  const faceAt = v => { const f = (S.night.face || {})[v.id]; return f != null ? f : (S.night.warmed || {})[v.id] || S.night.served[v.id] === v.fav ? 'smile' : ''; };
  /* your own portrait: one of LC.LOOKS */
  function me(look, cls = 'xs') {
    const k = look || byId(L.LOOKS, (S && S.player ? S.player : player).look) || L.LOOKS[0];
    return `<div class="portrait ${cls}" style="--c:${k.color}"><span class="sigil">${k.sigil}</span><img src="art/player/${k.id}.jpg" alt="" onerror="this.remove()"></div>`;
  }
  const hearts = (n, max, pop) => (pop && n ? '♥'.repeat(n - 1) + '<i class="pop">♥</i>' : '♥'.repeat(n)) + '♡'.repeat(Math.max(0, max - n));
  let popHeart = null; // who just won a heart: their newest one pops in on the next screen
  function bond(v) {
    if (!v.love) return '';
    const n = heartsOf(v), max = maxOf(v);
    return `<div class="bond" aria-label="${v.name}: ${n} of ${max} hearts"><span class="h">${hearts(n, max, popHeart === v.id)}</span></div>`;
  }
  /* what the clock says on the screen you came from */
  const timeOf = scr => (scr === 'shift' || scr === 'choose' ? L.HOURS[S.idx] : scr === 'midnight' ? 'Midnight'
    : scr === 'me' && S.mback && S.mback !== 'me' ? timeOf(S.mback) : scr === 'rules' && S.back && S.back !== 'rules' ? timeOf(S.back) : '11 PM');
  function hud(time) {
    const n = unseenRules();
    /* the pages you step away to get a back button up top, beside the day and the time */
    const back = { rules: 'back', me: 'meBack', profile: 'profileBack' }[S.screen];
    return `<header class="hud">
      ${back ? `<button class="hud-back" data-act="${back}" aria-label="Back">‹</button>` : ''}
      <button class="when${isLastNight() ? ' last' : ''}${S.screen === 'me' ? ' on' : ''}" data-act="me" aria-label="${dayOf(S.loop).name}, ${time}. Your calendar"><small>${dayOf(S.loop).short} ${dayOf(S.loop).date}</small><b class="clock">${time}</b></button>
      ${time === 'Midnight' ? '' : `<span class="jar${popJar ? ' pop' : ''}" role="img" aria-label="${sugar()} sugar in the tip jar">${icon('jar', '🪙')}<b>${sugar()}</b></span>`}
      <button class="music-btn" data-act="music">${musicIcon()}</button>
      <button class="rules-btn${S.screen === 'rules' || jmenu ? ' on' : ''}" data-act="journal" aria-haspopup="menu" aria-expanded="${jmenu}" ${n ? `aria-label="Journal, ${n} new"` : 'aria-label="Journal"'}>📜<span>Journal</span><i class="caret" aria-hidden="true">▾</i>${n && !jmenu ? `<em class="badge" aria-hidden="true">${n}</em>` : ''}</button>
      ${jmenu ? `<nav class="j-menu" role="menu">${JTABS.map(([id, ic, name, sub]) => `<button role="menuitem" data-act="rules" data-tab="${id}" class="${S.screen === 'rules' && jtab() === id ? 'on' : ''}"><span class="j-ic">${ic}</span><span><b>${name}</b><small>${sub}</small></span>${id === 'rules' && n ? `<em class="badge">${n}</em>` : ''}</button>`).join('')}</nav>` : ''}
    </header>`;
  }
  function cardStack(id) {
    const log = S.night.logs[id] || [], n = log.length;
    if (!n) return '';
    const i = cardAt == null ? n - 1 : clamp(cardAt, 0, n - 1), behind = Math.min(2, i), deal = dealCard; dealCard = false;
    return `<div class="card-stack swipe depth${behind}" data-prev="cardPrev" data-next="cardNext">
      <div class="line card${i < n - 1 ? ' past' : ''}${deal ? ' deal' : ''}" aria-live="polite">${i < n - 1 ? `<small class="card-tag">Earlier · ${i + 1} of ${n}</small>` : ''}${log[i]}</div>
      ${n > 1 ? `<div class="card-nav">
        <button class="btn ghost" data-act="cardPrev" ${i === 0 ? 'disabled' : ''}>‹ Earlier</button>
        <span>${i + 1} / ${n}</span>
        <button class="btn ghost" data-act="cardNext" ${i === n - 1 ? 'disabled' : ''}>${i < n - 1 ? 'Later ›' : 'Latest'}</button>
      </div>` : ''}
    </div>`;
  }
  function learnedList(list) {
    const items = list.map(g => {
      const [k, x] = g.split(':');
      if (k === 'rule' && list.includes('prove:' + x)) return ''; // heard and proven the same night: just say proven
      if (k === 'rule') return `<li>📜 Heard: <b>${L.RULES[x].text}</b></li>`;
      if (k === 'prove') return `<li class="stamped ${L.RULES[x].truth}">✦ Proven ${stampWord(x)}: ${L.RULES[x].text}</li>`;
      if (k === 'fact') return `<li>🧠 ${L.FACTS[x]}</li>`;
      return '';
    }).join('');
    return items ? `<ul class="learned">${items}</ul>` : '<p class="muted">Nothing new tonight. It happens. Try somebody else\'s favourite drink, or a different question.</p>';
  }

  /* ---------- the Fog Market's stalls: everything for sale, and what you've already bought ---------- */
  /* you can carry MARKET.limit presents home from each market */
  const boughtOut = () => !!(L.MARKET.limit && (S.night.bought || 0) >= L.MARKET.limit);
  function stallsPanel() {
    const T = L.MARKET, n = S.night.bought || 0;
    return `<div class="market">
      <div class="market-top"><h3>${T.shop}</h3><span class="jar${popJar ? ' pop' : ''}">${icon('jar', '🪙')}<b>${sugar()}</b></span></div>
      <p class="muted small">${T.shopSub}</p>
      ${T.limit ? `<p class="apron">${Array.from({ length: T.limit }, (_, k) => k < n ? '🎁' : '◻️').join(' ')} <span>${boughtOut() ? 'Your apron is full. That\'s all you can carry tonight.' : `Room for ${T.limit - n} more tonight.`}</span></p>` : ''}
      ${L.STALLS.map(st => `<div class="stall">
        <h4>${st.icon} ${st.name}</h4>
        <p class="stall-keeper">${st.keeper}</p>
        ${L.GIFTS.filter(g => g.stall === st.id).map(g => {
          const to = vis(g.for), got = owned(g), given = (S.given || {})[g.id];
          return `<div class="gift${got ? ' got' : ''}" style="--c:${to.color}">
            <span class="g-icon" aria-hidden="true">${g.icon}</span>
            <span class="g-text"><b>${g.name}</b><small>${g.desc}</small><em>${S.met[to.id] ? `♥ ${to.name} would love this` : `Somebody you haven't met yet would love this`}</em></span>
            <button class="buy" data-act="buy" data-id="${g.id}" ${got || sugar() < g.price || boughtOut() ? 'disabled' : ''} aria-label="${got ? `${g.name}: yours` : `Buy ${g.name} for ${g.price} sugar`}">${got ? (given ? 'Given ✓' : 'Yours ✓') : `${icon('coin', '🪙')} ${g.price}`}</button>
          </div>`;
        }).join('')}
      </div>`).join('')}
    </div>`;
  }

  /* ---------- the bookshelf: the Rules for Sapphic Monsters books, each cover a link to the author's site ---------- */
  function shelf(kicker) {
    if (!(L.BOOKS || []).length) return '';
    return `<aside class="shelf" aria-label="The Rules for Sapphic Monsters books">
      <p class="kicker">${kicker}</p>
      <h3>Rules for Sapphic Monsters</h3>
      <p class="shelf-sub">Six books of sapphic monsters, by Les Beans.</p>
      <div class="shelf-row">${L.BOOKS.map(b => `<a class="cover" href="${L.BOOKS_URL}" target="_blank" rel="noopener" aria-label="Book ${b.n}: ${esc(b.title)}, on lesbeansbooks.com">
        <img src="art/books/book${b.n}.jpg" alt="" loading="lazy" onerror="this.parentNode.classList.add('no-art')"><span>${esc(b.title)}</span></a>`).join('')}</div>
      <a class="shelf-link" href="${L.BOOKS_URL}" target="_blank" rel="noopener">Read them at lesbeansbooks.com ›</a>
    </aside>`;
  }

  /* ---------- the scrapbook page: everything there is to find, and what you've found ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /* every keepsake there is, each with got / not, in the order the page shows them.
     Each sweetheart has a page of her own: her drink, every break scene (one of them your moment), a sunrise,
     a festival together, the present you gave her, the one she gave you, and, if the curse can fall on her, breaking it. */
  function bookEntries() {
    const b = loadBook(), ends = loadEndings(), solved = casesDone(), has = (k, id) => !!(b[k] || {})[id];
    const caseOf = id => (L.CASES || []).find(c => c.victim === id);
    const people = loves().map(v => {
      const gift = (L.GIFTS || []).find(g => g.for === v.id), back = ((L.MARKET_LINES || {})[v.id] || {}).gift, kase = caseOf(v.id);
      const fests = L.FESTIVALS.filter(f => has('fests', f.id + ':' + v.id));
      return { v, met: has('met', v.id), items: [
        { k: 'fav', got: has('favs', v.id) },
        ...(v.break || []).map(br => ({ k: 'scene', br, got: has('scenes', v.id + ':' + br.at) })),
        ...(v.ending ? [{ k: 'end', got: !!ends[v.id] }] : []),
        { k: 'fest', fests, got: fests.length > 0 },
        ...(gift ? [{ k: 'gift', gift, got: has('gifts', gift.id) }] : []),
        ...(back ? [{ k: 'got', back, got: has('got', v.id) }] : []),
        ...(kase ? [{ k: 'case', kase, got: !!solved[kase.id] }] : []),
      ] };
    });
    const fests = L.FESTIVALS.map(f => ({ f, who: loves().filter(v => has('fests', f.id + ':' + v.id)), kiss: has('fests', f.id + ':kiss'), sneak: has('fests', f.id + ':sneak') }));
    const rules = Object.keys(L.RULES).map(id => ({ id, got: has('rules', id) }));
    const cases = (L.CASES || []).map(c => ({ c, won: !!solved[c.id], stone: has('cases', c.id + ':stone'), borrowed: has('cases', c.id + ':borrowed') }));
    const gifts = (L.GIFTS || []).map(g => ({ g, got: has('gifts', g.id) }));
    return { people, town: !!ends[L.TOWN_ENDING.id], fests, rules, cases, gifts };
  }
  function bookTally() {
    const e = bookEntries();
    const items = [].concat(...e.people.map(p => p.items)).map(i => i.got)
      .concat(e.town, e.fests.map(x => x.who.length > 0), e.rules.map(r => r.got), e.cases.map(c => c.won), e.gifts.map(g => g.got));
    return { got: items.filter(Boolean).length, all: items.length };
  }
  /* the scrapbook is a book: tabs along the top, and the sweethearts section is one page each */
  const BOOK_TABS = [['loves', '💕', 'Hearts'], ['curses', '🗝️', 'Curses'], ['fests', '🎉', 'Festivals'], ['gifts', '🎁', 'Presents'], ['rules', '📜', 'Rules']];
  let bookTab = 'loves', bookAt = 0, howAt = 0;
  function bookPage() {
    bookFrom(loadSave());
    const e = bookEntries(), t = bookTally(), now = festNow();
    const people = e.people.slice().sort((a, b) => b.met - a.met);
    bookAt = clamp(bookAt, 0, people.length - 1);
    const count = list => list.filter(i => i.got).length;
    const tabGot = { loves: [count([].concat(...e.people.map(p => p.items))), [].concat(...e.people.map(p => p.items)).length + 1],
      curses: [count(e.cases.map(c => ({ got: c.won }))), e.cases.length], fests: [e.fests.filter(x => x.who.length).length, e.fests.length],
      gifts: [count(e.gifts), e.gifts.length], rules: [count(e.rules), e.rules.length] };
    tabGot.loves[0] += e.town ? 1 : 0;

    const line = (v, p, i) => {
      const poss = p.hers;
      if (i.k === 'fav') { const d = byId(L.DRINKS, v.fav); return i.got ? `<li class="got">${d.icon} ${d.name}</li>` : `<li>🔒 ${poss[0].toUpperCase() + poss.slice(1)} favourite drink</li>`; }
      if (i.k === 'scene') return i.got ? `<li class="got${i.br.beat ? ' beat' : ''}">${i.br.beat ? '💋 Your moment: ' : '✦ '}${i.br.title}</li>`
        : `<li>🔒 ${i.br.beat ? 'Your moment: a' : 'A'} break at ${v.place.name}${i.br.at ? ` at ${i.br.at}♥` : ''}${i.br.need ? `, once you know ${poss} rule` : ''}</li>`;
      if (i.k === 'end') return i.got ? `<li class="got sun">🌅 ${v.ending.title}</li>` : `<li>🔒 Watch the sunrise together</li>`;
      if (i.k === 'fest') return i.got ? `<li class="got">${i.fests.map(f => f.icon).join(' ')} Went to ${i.fests.map(f => f.name).join(', ')} together</li>` : `<li>🔒 Take ${p.her} to a festival</li>`;
      if (i.k === 'gift') return i.got ? `<li class="got">${i.gift.icon} You gave ${p.her} ${giftName(i.gift)}</li>` : `<li>🔒 Find ${p.her} the perfect present at the Fog Market</li>`;
      if (i.k === 'got') return i.got ? `<li class="got">🎀 ${p.She} got you ${i.back[0].toLowerCase() + i.back.slice(1)}</li>` : `<li>🔒 Take ${p.her} to the Fog Market on opening night</li>`;
      return i.got ? `<li class="got sun">🗝️ You broke ${poss} curse: ${i.kase.title}</li>` : `<li>🔒 A month when the curse falls on ${p.her}</li>`;
    };
    const personPage = ({ v, met, items }) => {
      const p = P(v), n = count(items), done = n === items.length;
      return `<article class="bk-page${done ? ' done' : ''}${met ? '' : ' unmet'}" style="--c:${v.color}">
        <span class="tape" aria-hidden="true"></span>
        <div class="bk-who">${portrait(v, 'sm', done ? 'blush' : n ? 'smile' : '')}<div><b>${met ? v.name : '???'}</b><small>${met ? v.what.split(' · ')[0] : 'Not met yet'}</small></div><span class="bk-n">${done ? '★' : `${n}/${items.length}`}</span></div>
        <ul>${items.map(i => line(v, p, i)).join('')}</ul>
      </article>`;
    };
    const fest = ({ f, who, kiss, sneak }) => {
      const when = `${MONTHS[f.months[0]]}–${MONTHS[f.months[1]]}`, on = f.id === now.id;
      return `<div class="bk-fest${who.length ? ' got' : ''}">
        <span class="bk-f-icon">${who.length ? f.icon : '🔒'}</span>
        <div><b>${f.name}</b><small>${when}${on ? ' · <em>on now</em>' : ''}</small>
        <p>${who.length ? `You went with ${who.map(v => v.name).join(', ')}.${kiss ? ' 💋' : ''}${sneak ? ' 🌙' : ''}` : on ? `On this season. Take someone on ${dayOf(L.FESTIVAL_NIGHT).name}.` : `Comes round in ${when}. Play then to find it.`}</p></div>
      </div>`;
    };
    const curse = ({ c, won, stone, borrowed }) => {
      const v = vis(c.victim), seen = won || stone || borrowed;
      return `<div class="bk-fest bk-case${won ? ' got' : ''}" style="--c:${v.color}">
        <span class="bk-f-icon">${won ? '🗝️' : '🔒'}</span>
        <div><b>${seen || c.id === 'bea' ? c.title : '???'}</b><small>${seen ? `The curse on ${v.name}` : 'A month you haven\'t lived yet'}</small>
        <p class="stamps"><span class="${won ? 'on' : ''}">🌅 Broken</span><span class="${borrowed ? 'on' : ''}">⏳ Right person, wrong way</span><span class="${stone ? 'on' : ''}">🪨 Too late, or the wrong person</span></p></div>
      </div>`;
    };
    const p = people[bookAt];
    const body = bookTab === 'loves' ? `
        <p class="muted small">A page for each sweetheart. Tap a face, or turn the pages.</p>
        <div class="bk-strip no-swipe">${people.map((x, k) => `<button class="bk-thumb${k === bookAt ? ' on' : ''}${x.met ? '' : ' unmet'}${count(x.items) === x.items.length ? ' done' : ''}" data-act="bookWho" data-i="${k}" style="--c:${x.v.color}" aria-label="${x.met ? x.v.name : 'Not met yet'}">${portrait(x.v, 'xs')}</button>`).join('')}</div>
        <div class="bk-turn">
          <button class="btn ghost" data-act="bookTurn" data-d="-1" ${bookAt === 0 ? 'disabled' : ''} aria-label="Previous page">‹</button>
          <span>Page ${bookAt + 1} of ${people.length}</span>
          <button class="btn ghost" data-act="bookTurn" data-d="1" ${bookAt === people.length - 1 ? 'disabled' : ''} aria-label="Next page">›</button>
        </div>
        ${personPage(p)}
        <div class="bk-fest${e.town ? ' got' : ''}"><span class="bk-f-icon">${e.town ? '🌅' : '🔒'}</span><div><b>${e.town ? L.TOWN_ENDING.title : 'The whole town'}</b><p>${e.town ? 'You watched the sunrise with all of Fogbottom.' : 'Break the curse, and choose the whole town.'}</p></div></div>`
      : bookTab === 'curses' ? `<p class="muted small">Every month the curse falls on someone. Break each one, and see every way it can end.</p><div class="bk-fests">${e.cases.map(curse).join('')}</div>`
      : bookTab === 'fests' ? `<p class="muted small">One a season, by the real calendar. 💋 a kiss, 🌙 snuck off.</p><div class="bk-fests">${e.fests.map(fest).join('')}</div>`
      : bookTab === 'gifts' ? `<p class="muted small">The Fog Market only lets you carry a few home each month. Give every sweetheart the perfect present.</p>
        <div class="bk-gifts">${e.gifts.map(({ g, got }) => { const v = vis(g.for); return `<div class="bk-gift${got ? ' got' : ''}" style="--c:${v.color}"><span class="g-icon">${got ? g.icon : '🎁'}</span><b>${got ? g.name : '???'}</b><small>For ${loadBook().met && loadBook().met[v.id] ? v.name : 'someone'}</small></div>`; }).join('')}</div>`
      : `<ul class="bk-rules">${e.rules.map(r => r.got ? `<li class="got ${L.RULES[r.id].truth}"><b>${stampWord(r.id)}</b> ${L.RULES[r.id].text}</li>` : `<li>🔒 ???</li>`).join('')}</ul>`;
    return `<section class="page book">
      <p class="kicker">Kept behind the register</p>
      <h2>The Scrapbook</h2>
      <p class="muted">Everything you've found, in every month you've worked. Some things only happen with the right person, on the right night, or at the right time of year. Play again to fill it in.</p>
      <div class="bk-total"><b>${t.got}<small> / ${t.all}</small></b><span class="bk-bar"><i style="width:${Math.round(100 * t.got / t.all)}%"></i></span></div>
      <nav class="bk-tabs" role="tablist">${BOOK_TABS.map(([id, ic, name]) => `<button role="tab" aria-selected="${id === bookTab}" class="${id === bookTab ? 'on' : ''}" data-act="bookTab" data-tab="${id}"><span>${ic}</span>${name}<small>${tabGot[id][0]}/${tabGot[id][1]}</small></button>`).join('')}</nav>
      <div class="bk-section swipe"${bookTab === 'loves' ? `${bookAt > 0 ? ' data-prev="bookTurn|d=-1"' : ''}${bookAt < people.length - 1 ? ' data-next="bookTurn|d=1"' : ''}` : turnAttrs(BOOK_TABS, bookTab, 'bookTab', 'tab')}>${body}</div>
      <button class="btn primary" data-act="title">← Title screen</button>
    </section>`;
  }

  /* ---------- you: your name tag, the week on a calendar, and a diary of each night ---------- */
  const FULL_MOON = L.FULL_MOON; // Tess comes in as a wolf
  const diaryDay = () => { S.diary = S.diary || {}; return (S.diary[S.loop] = S.diary[S.loop] || { sat: [], brk: null }); };
  const ME_TABS = [['cal', '📅', 'Calendar'], ['diary', '📖', 'Diary'], ['jar', '🪙', 'Tips'], ['settings', '⚙️', 'Settings']];
  let meTab = 'cal';
  function mePage() {
    const p = S.player || player, f = festival(), left = LAST - S.loop + 1;
    const now = new Date(), mName = (k, o) => new Date(now.getFullYear(), now.getMonth() + k, 1).toLocaleString('en-US', { month: o || 'long' });
    const marks = i => [i === FULL_MOON && ['🌕', 'Full moon'], i === L.FESTIVAL_NIGHT && [f.icon, f.name], L.STORM && i === L.STORM.night && [L.STORM.icon, 'A storm (the power goes out)'], L.MEETING && i === L.MEETING.night && [L.MEETING.icon, 'Town meeting about the clock'], L.MARKET && L.MARKET.nights.includes(i) && [L.MARKET.icon, i === L.MARKET.nights[0] ? 'The Fog Market opens on the square' : 'The Fog Market'], i === LAST && ['💀', 'The curse comes due at midnight']].filter(Boolean);
    const cells = L.DAYS.map((d, k) => {
      const i = k + 1, cls = [i < S.loop && 'past', i === S.loop && 'today', i === LAST && 'doom'].filter(Boolean).join(' ');
      return `<li class="${cls}${d.m && d.date === 1 ? ' new-month' : ''}" aria-label="${d.name}${i < S.loop ? ', done' : i === S.loop ? ', tonight' : ''}"><small>${d.m && d.date === 1 ? mName(1, 'short') : d.short}</small><b>${d.date}</b><span class="cal-mark">${marks(i).map(m => m[0]).join('')}</span></li>`;
    }).join('');
    const ahead = L.DAYS.map((d, k) => [k + 1, d]).filter(([i]) => i >= S.loop && marks(i).length)
      .map(([i, d]) => marks(i).map(([ic, t]) => `<li>${ic} <b>${d.short} ${d.date}${i === S.loop ? ' (tonight)' : ''}:</b> ${t}</li>`).join('')).join('');
    const diary = Object.keys(S.diary || {}).map(Number).filter(i => i <= S.loop).sort((a, b) => b - a).map(i => {
      const day = S.diary[i], d = dayOf(i), brk = day.brk, bw = brk && brk.who && vis(brk.who);
      const where = !brk ? (i === S.loop ? 'Your break is still ahead.' : 'No break.')
        : brk.place === f.id ? `${f.name}${bw ? `, with ${bw.name}` : ''}`
        : `${brk.title} · ${placeOf(brk.place).name}${bw && [L.STORM, L.MEETING, L.MARKET].some(e => e && e.id === brk.place) ? `, with ${bw.name}` : ''}`;
      return `<li><small class="d-day">${d.short} ${d.date}${i === S.loop ? ' · tonight' : ''}</small>
        <div class="d-faces">${day.sat.map(id => vis(id)).filter(Boolean).map(v => portrait(v, 'xxs')).join('')}</div>
        <p>${day.sat.length ? `You sat with ${day.sat.map(id => shownName(vis(id))).join(', ')}.` : 'You haven\'t sat with anyone yet.'}<br><span class="muted">🌙 ${where}</span></p></li>`;
    }).join('');
    const nRules = ruleCount(), nProven = provenCount(), nMet = loves().filter(v => S.met[v.id]).length;
    return `<section class="page me">
      <div class="me-head">
        ${me(null, 'lg')}
        <div class="name-tag me-tag">
          <div class="tag-band"><small>The Last Drop · Night Staff</small><b>Hello</b><span>my name is</span></div>
          <p class="tag-name">${esc(p.name || 'hon')}</p>
          <p class="me-pr">${esc(myPronouns(p))}</p>
        </div>
      </div>
      ${tabBar(ME_TABS, meTab, 'meTab')}
      <div class="swipe"${turnAttrs(ME_TABS, meTab, 'meTab', 'tab')}>
      ${meTab === 'cal' ? `<div class="calendar">
        <div class="cal-top"><span class="ring"></span><span class="ring"></span><b>${mName(0)} · ${mName(1)}</b><small>${L.TOWN} · ${L.CAFE}</small></div>
        <ol class="cal-days">${cells}</ol>
        <div class="cal-left${isLastNight() ? ' last' : ''}">${isLastNight() ? `<b>Last night</b><span>The curse comes due at midnight.</span>` : `<b>${left}</b><span>nights left, counting tonight.<br>The curse comes due at midnight on Friday the 13th.</span>`}</div>
        ${ahead ? `<ul class="cal-ahead">${ahead}</ul>` : ''}
      </div>`
      : meTab === 'diary' ? `<h3>Your month so far</h3>
      <ul class="diary">${diary || '<li><p class="muted">Nothing yet. Go sit with someone.</p></li>'}</ul>`
      : meTab === 'jar' ? `<h3>The tip jar</h3>
      <div class="me-jar">
        <p><span class="jar big">${icon('jar', '🪙')}<b>${sugar()}</b></span> sugar, from tips. ${L.MARKET ? `Spend it at the Fog Market on Sunday nights${S.loop > L.MARKET.nights[L.MARKET.nights.length - 1] ? ' (the last one has been and gone this month)' : ''}.` : ''}</p>
        ${pocket().length ? `<p class="muted small">In your apron pocket, to give at the counter:</p><ul class="pocket">${pocket().map(id => byId(L.GIFTS, id)).filter(Boolean).map(g => `<li>${g.icon} <b>${g.name}</b> <small>for ${vis(g.for).name}</small></li>`).join('')}</ul>` : ''}
      </div>
      <h3>Your notes</h3>
      <ul class="me-stats">
        <li><b>${nRules}</b><small>rules heard</small></li>
        <li><b>${nProven}</b><small>proven</small></li>
        <li><b>${nMet}</b><small>love interests met</small></li>
        <li><b>${endingsFound()}/${loves().filter(v => v.ending).length + 1}</b><small>endings found</small></li>
      </ul>`
      : settings()}
      </div>
      <button class="btn primary" data-act="meBack">← Back</button>
    </section>`;
  }

  /* sound effects and Quick serve: on your page, and under How to play */
  function settings() {
    const sw = (act, on, label, sub) => `<button class="switch" data-act="${act}" role="switch" aria-checked="${on}"><span><b>${label}</b><small>${sub}</small></span><i aria-hidden="true">${on ? 'On' : 'Off'}</i></button>`;
    return `<h3>Settings</h3><div class="settings">
      ${sw('sfx', !!(window.Sfx && Sfx.on()), 'Sound effects', 'The door bell, pouring, steaming, the clock. Separate from the music.')}
      ${sw('spice', !tasteful(), 'Steamy scenes', tasteful() ? 'Off: love scenes stop at the door and pick up afterwards. The story is the same.' : 'On: love scenes play out in full. Turn off to skip to afterwards.')}
      ${sw('bigText', bigText(), 'Larger text', 'Bigger words in the story, the journal and the scrapbook.')}
      ${sw('quick', quickServe(), 'Quick serve', 'Skip making the drinks: every drink comes out Good. The story is the same.')}
    </div>`;
  }

  /* ---------- profiles: everything you know about someone, filling in as you go ---------- */
  /* the facts someone can tell you: every fact in anything she says or does */
  function factsFrom(v) {
    const gives = [].concat(v.give || [], v.loved.give || [], v.loved.first || [], (v.loved.again || {}).give || [], (v.other || {}).give || [],
      ...v.asks.map(a => a.give || []), ...(v.break || []).map(b => b.give || []));
    return [...new Set(gives.filter(g => g.startsWith('fact:')).map(g => g.slice(5)))];
  }
  function profilePage(v) {
    const p = P(v), love = !!v.love, visits = (S.visits || {})[v.id] || 0, lvl = love ? heartsOf(v) : visits;
    const notes = (L.PROFILES || {})[v.id] || [], shown = notes.filter(([at]) => at <= lvl), next = notes.find(([at]) => at > lvl);
    const face = S.seen[v.id] ? 'blush' : (love ? lvl >= 2 : visits >= 2) ? 'smile' : '';
    const drink = S.known[v.id] && byId(L.DRINKS, v.fav);
    const facts = factsFrom(v).filter(f => S.facts[f]);
    const rules = Object.keys(S.rules).filter(id => S.rules[id].by === v.id).sort((a, b) => S.rules[a].n - S.rules[b].n);
    const talks = v.asks.filter(a => S.asked[v.id + ':' + a.id]).map(a => a.label.replace(/^Ask /, 'You asked ').replace(/^Tell /, 'You told '));
    const moments = ((S.memories || {})[v.id] || []);
    const ended = love && v.ending && loadEndings()[v.id];
    const gave = (L.GIFTS || []).filter(g => g.for === v.id && (S.given || {})[g.id]), gotGift = (S.gifted || {})[v.id];
    const presents = gave.map(g => `<li>🎁 You gave ${p.her} ${giftName(g)}.</li>`).join('') + (gotGift ? `<li>🎁 ${p.She} bought you something at the Fog Market: <b>${gotGift}</b></li>` : '');
    const About = p.She === 'They' ? 'them' : 'her';
    const lock = !next ? '' : love ? `Win ${p.her} to ${next[0]}♥ to learn more.` : `Sit with ${p.her} again to learn more.`;
    const nights = visits ? `You've sat with ${p.her} ${visits === 1 ? 'one night' : visits + ' nights'} this month.` : `You haven't sat with ${p.her} yet.`;
    return `<section class="page profile" style="--c:${v.color}">
      <div class="profile-head">
        ${portrait(v, 'lg', face)}
        <p class="kicker">${v.what}</p>
        <h2>${v.name}</h2>
        <p class="full">${v.full}</p>
        ${love ? bond(v) : ''}
        <p class="muted small">${nights}${S.seen[v.id] ? ' <span class="moment">✦ You\'ve had your moment.</span>' : ''}</p>
      </div>
      <h3>About ${About}</h3>
      <ul class="prof-notes">${shown.map(([, t]) => `<li>${fill(t)}</li>`).join('')}${lock ? `<li class="locked">🔒 ${lock}</li>` : ''}</ul>
      <h3>${p.She === 'They' ? 'Their' : 'Her'} favourite</h3>
      <p class="prof-fav">${drink ? `${drink.icon} <b>${drink.name}</b>` : `<span class="muted">??? Serve ${p.her} something and find out.</span>`}</p>
      ${facts.length || rules.length ? `<h3>What ${p.she} ${p.has === 'have' ? 'have' : 'has'} told you</h3>
      <ul class="learned">${rules.map(id => `<li class="${S.rules[id].proven ? 'stamped ' + L.RULES[id].truth : ''}">📜 ${L.RULES[id].text}${S.rules[id].proven ? ` <b>${stampWord(id)}</b>` : ''}</li>`).join('')}${facts.map(f => `<li>🧠 ${L.FACTS[f]}</li>`).join('')}</ul>` : ''}
      ${moments.length || talks.length || ended || presents ? `<h3>Your time together</h3>
      <ul class="prof-time">${ended ? `<li class="sun">🌅 In another month, you watched the sunrise together: <em>${v.ending.title}</em></li>` : ''}${moments.map(t => `<li>✦ Your break together: <b>${t}</b></li>`).join('')}${presents}${talks.map(t => `<li>💬 ${t}</li>`).join('')}</ul>` : ''}
      <button class="btn primary" data-act="profileBack">← Back</button>
    </section>`;
  }

  /* ---------- menus ---------- */
  function renderMenu() {
    let h = '';
    if (menuScreen === 'title') {
      const saved = loadSave(), live = saved && saved.screen !== 'ending', found = endingsFound();
      bookFrom(saved);
      h = `<section class="title-screen">
        <div class="title-art" aria-hidden="true"><div class="moon"></div><div class="tower"><i></i></div><div class="fog"></div></div>
        <div class="title-inner">
          <p class="kicker">✦ Reader beware ✦</p>
          <h1>Cursed &amp;<br><span>Caffeinated</span></h1>
          <p class="sub">A Sapphic Monster Dating Sim</p>
          <p class="tag">A café full of monsters.<br>Two weeks to break a curse.</p>
          <div class="stack">
            ${live ? `<button class="btn primary" data-act="continue">Continue · ${dayOf(saved.loop).name}</button>` : ''}
            <button class="btn ${live ? '' : 'primary'}" data-act="newRun">${live ? 'Start over' : 'Open the café'}</button>
            <button class="btn ghost" data-act="howto">How to play</button>
          </div>
          ${(t => `<button class="book-btn" data-act="book"><span class="bk-icon" aria-hidden="true">📖</span><span><b>The Scrapbook</b><small>${t.got} of ${t.all} found · ${found} of ${endingTotal()} endings</small></span><span class="bk-bar" aria-hidden="true"><i style="width:${Math.round(100 * t.got / t.all)}%"></i></span></button>`)(bookTally())}
        </div>
      </section>`;
    } else if (menuScreen === 'book') {
      h = bookPage();
    } else if (menuScreen === 'you') {
      h = `<section class="page you">
        <p class="kicker">Before your first shift</p>
        <h2>Who are you?</h2>
        <p class="muted">Everyone in Fogbottom is about to have opinions about you. Help them get it right.</p>
        <div class="name-tag">
          <div class="tag-band"><small>The Last Drop · Night Staff</small><b>Hello</b><span>my name is</span></div>
          <input id="my-name" class="tag-name" type="text" maxlength="${NAME_MAX}" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Your name" placeholder="your name" value="${esc(player.name)}">
          <div class="tag-pr" role="group" aria-label="Pronouns"><small>Pronouns</small>
            <div class="tag-choices">${L.PRONOUNS.map(p => `<button class="choice ${player.pr === p.id ? 'on' : ''}" data-act="myPr" data-g="${p.id}">${p.label}</button>`).join('')}</div>
            ${player.pr === 'own' ? `<input id="my-pr" class="tag-own" type="text" maxlength="${OWN_MAX}" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Your pronouns" placeholder="e.g. she/they, xe/xem" value="${esc(player.own)}">` : ''}
          </div>
        </div>
        <p class="muted small tag-note">The regulars will read it.</p>
        <h3 class="you-h">Your look</h3>
        <div class="look-grid">${L.LOOKS.map(k => `<button class="look ${player.look === k.id ? 'on' : ''}" data-act="myLook" data-id="${k.id}" aria-label="Look ${k.id.slice(1)}">${me(k)}</button>`).join('')}</div>
        <div class="warning-label"><b>⚠ Warning · 18+</b>For grown-ups only. May cause monster crushes. Contains steamy scenes between consenting adults.</div>
        <div class="spice-pick" role="group" aria-label="Love scenes"><small>Love scenes</small>
          <div class="tag-choices">${[['steamy', 'Steamy', 'In full'], ['tasteful', 'Tasteful', 'Skip to afterwards']].map(([g, n, sub]) => `<button class="choice ${(tasteful() ? 'tasteful' : 'steamy') === g ? 'on' : ''}" data-act="spice" data-g="${g}" aria-pressed="${(tasteful() ? 'tasteful' : 'steamy') === g}"><b>${n}</b><small>${sub}</small></button>`).join('')}</div>
          <p class="muted small">You can change this any time in Settings.</p>
        </div>
        <button class="btn primary" data-act="begin" id="clock-in" ${canClockIn() ? '' : 'disabled'}>Clock in</button>
      </section>`;
    } else if (menuScreen === 'howto') {
      h = `<section class="page">
        <h2>How to play</h2>
        ${(n => `<div class="swipe how-deck"${howAt > 0 ? ` data-prev="howTurn|d=-1"` : ''}${howAt < n - 1 ? ` data-next="howTurn|d=1"` : ''}>
          ${howAt < L.HOWTO.length ? `<div class="how-card"><small>${howAt + 1} of ${L.HOWTO.length}</small><p>${L.HOWTO[howAt]}</p></div>` : settings()}
        </div>
        ${pageDots(n, howAt)}
        <div class="pg-turn">
          <button class="btn ghost" data-act="howTurn" data-d="-1" ${howAt ? '' : 'disabled'} aria-label="Previous">‹</button>
          ${howAt < n - 1 ? `<button class="btn primary" data-act="howTurn" data-d="1">Next ›</button>` : `<button class="btn primary" data-act="title">Got it</button>`}
        </div>`)(L.HOWTO.length + 1)}
      </section>`;
    }
    const back = { you: 'title', howto: 'title', book: 'title' }[menuScreen];
    if (back) h = h.replace(/^\s*<section class="page[^"]*"[^>]*>/, m => m + `<div class="menu-bar"><button class="back-arrow" data-act="${back}" aria-label="Back"><span aria-hidden="true">‹</span> Back</button></div>`);
    paint(h, 'menu:' + menuScreen);
  }

  /* ---------- the game ---------- */
  function render() {
    document.body.classList.toggle('storm', stormNight() && S.screen !== 'midnight');
    if (!S) return renderMenu();
    const scr = S.screen;
    let h = '';

    if (scr === 'prologue') {
      const n = L.PROLOGUE.length, last = S.page === n - 1;
      h = `<section class="prologue swipe" data-prev="prevPage" data-next="nextPage">
        <div class="title-art dim" aria-hidden="true"><div class="moon"></div><div class="tower"><i></i></div><div class="fog"></div></div>
        <p class="kicker">${S.page === 0 ? '✦ Chapter One ✦' : '&nbsp;'}</p>
        <p class="pro-text">${fill(L.PROLOGUE[S.page])}</p>
        <div class="pro-nav">
          <button class="btn primary back" data-act="prevPage" ${S.page ? '' : 'disabled'}>← Back</button>
          <span class="dots" role="img" aria-label="Page ${S.page + 1} of ${n}">${'•'.repeat(S.page + 1)}${'◦'.repeat(n - S.page - 1)}</span>
          <button class="btn primary" data-act="nextPage">${last ? 'Open up →' : 'Next →'}</button>
        </div>
      </section>`;
    }

    else if (scr === 'choose') {
      const list = visitorsAt(S.idx);
      h = hud(L.HOURS[S.idx]) + `<section class="page counter choose">
        <p class="kicker">${L.HOURS[S.idx]}</p>
        <h2>Who do you sit with?</h2>
        ${L.MEETING && S.loop === L.MEETING.night ? `<p class="fest-banner">${L.MEETING.icon} ${L.MEETING.banner}</p>` : ''}
        ${stormNight() ? `<p class="fest-banner storm-banner">${L.STORM.icon} ${L.STORM.banner}</p>` : ''}
        ${marketNight() ? `<p class="fest-banner">${L.MARKET.icon} ${marketOpening() ? L.MARKET.banner : L.MARKET.bannerAgain}</p>` : ''}
        ${S.loop === L.FESTIVAL_NIGHT ? `<p class="fest-banner">${festival().icon} Tonight is ${festival().name}. Ask someone on your break.</p>` : ''}
        <p class="muted">${['', 'One', 'Two', 'Three', 'Four', 'Five'][inCount(list)]} ${inCount(list) === 1 ? 'regular' : 'regulars'} just came in. You've got time for one.</p>
        <div class="who-list">${list.map(v => `<button class="pick-who" data-act="sit" data-id="${v.id}" style="--c:${v.color}">
          ${portrait(v, 'xs')}
          <span class="w-text"><b>${shownName(v)}</b><small>${shownWhat(v)}</small><em>${isUpset(v) && S.met[v.id] ? festFill(L.UPSET_LINES[v.id].peek || L.UPSET.peek, v) : v.peek}</em>${v.love && S.met[v.id] ? bond(v) : ''}</span>
        </button>`).join('')}</div>
      </section>`;
    }

    else if (scr === 'shift') {
      const v = here(), served = S.night.served[v.id], asked = S.night.asked[v.id], asks = asksFor(v);
      const nextHour = L.HOURS[S.idx + 1];
      h = hud(v.hour) + `<section class="page counter" style="--c:${v.color}">
        <div class="visitor-head${arriving ? ' arrive' : ''}">
          <button class="portrait-btn" data-act="profile" data-id="${v.id}" aria-label="${v.name}'s profile">${portrait(v, 'sm', faceAt(v))}<span class="p-badge" aria-hidden="true">📖</span></button>
          <div class="who"><small>${v.what}</small><b>${v.full}</b>${bond(v)}</div>
        </div>
        ${cardStack(v.id)}
        <div class="actions">
          ${served ? '' : `<button class="btn act" data-act="openSheet" data-kind="drink">${icon('serve', '☕')} Serve a drink<small>${P(v).She === 'They' ? 'Their' : 'Her'} favourite gets you more</small></button>`}
          ${(g => g ? `<button class="btn act gift-give" data-act="give" data-id="${g.id}">🎁 Give ${P(v).her} the ${bare(g)}<small>${L.MARKET.giveSub}</small></button>` : '')(giftFor(v))}
          ${isUpset(v) && !S.night.listened ? `<button class="btn act upset-ask" data-act="listen">💜 ${L.UPSET.ask}<small>${L.UPSET.sub}</small></button>` : ''}
          ${S.night.offer && S.night.offer.who === v.id && !has('fact:blessing') ? (k => `<div class="key-offer"><button class="btn primary" data-act="takeKey">🗝️ ${k.take}<small>The big night can come on any break after this</small></button><button class="btn act" data-act="leaveKey">${k.leave}<small>Leave it with her and keep asking around</small></button></div>`)(byId(v.asks, S.night.offer.ask).now) : ''}
          ${asked || !asks.length ? '' : `<button class="btn act" data-act="openSheet" data-kind="ask">💬 Ask ${P(v).her} something<small>One question per visit${asks.some(a => !S.asked[v.id + ':' + a.id]) ? ' · <b class="new">new</b>' : ''}</small></button>`}
          <button class="btn primary" data-act="next">${nextHour ? `Next hour · ${nextHour} →` : 'Take your break · 11 PM →'}</button>
        </div>
      </section>`;
      if (sheet === 'drink') {
        h += `<div class="sheet-back" data-act="closeSheet" aria-hidden="true"></div>
          <div class="sheet" role="dialog" aria-modal="true" aria-label="Serve ${v.name} a drink">
            <div class="sheet-head"><h3>What'll it be?</h3><button class="sheet-x" data-act="closeSheet" aria-label="Close">✕</button></div>
            ${menuFor(v).map(d => `<button class="pick drink" data-act="serve" data-id="${d.id}"><span class="d-icon">${d.icon}</span><span><b>${d.name}</b><small>${d.desc}</small>${S.known[v.id] && v.fav === d.id ? `<em class="fav">♥ ${v.name}'s favourite</em>` : ''}</span></button>`).join('')}
          </div>`;
      } else if (sheet === 'ask') {
        h += `<div class="sheet-back" data-act="closeSheet" aria-hidden="true"></div>
          <div class="sheet" role="dialog" aria-modal="true" aria-label="Ask ${v.name} something">
            <div class="sheet-head"><h3>Ask ${v.name}…</h3><button class="sheet-x" data-act="closeSheet" aria-label="Close">✕</button></div>
            <p class="muted small">You only have time for one.</p>
            ${asks.map(a => `<button class="pick ask" data-act="ask" data-id="${a.id}"><span>${a.label}${S.asked[v.id + ':' + a.id] ? '' : ' <b class="new">new</b>'}</span></button>`).join('')}
          </div>`;
      }
    }

    else if (scr === 'break') {
      h = hud('11 PM') + `<section class="page break">
        <p class="kicker">Your break</p>
        <h2>${stormNight() ? 'Nobody\'s going anywhere' : 'Where do you go?'}</h2>
        <p class="muted">${stormNight() ? 'One hour until midnight, and the storm is at its worst.' : 'One hour until midnight. You can only be in one place. The people you\'ve sat with might let you in.'}</p>
        ${festTonight() ? (f => `<div class="fest-card">
          <p class="kicker">${f.icon} Tonight only</p>
          <h3>${f.name}</h3>
          <p>${f.desc} Who do you take? <small>A festival is worth an extra ♥.</small></p>
          <div class="fest-pick">${loves().filter(v => S.met[v.id]).map(v => `<button data-act="fest" data-id="${v.id}" style="--c:${v.color}" aria-label="Take ${v.name}">
            ${portrait(v, 'xs')}<b>${v.name}</b><span class="mini-hearts" aria-hidden="true">${'♥'.repeat(heartsOf(v))}${'♡'.repeat(maxOf(v) - heartsOf(v))}</span></button>`).join('')}</div>
        </div>
        <h3 class="or-go">Or go somewhere</h3>`)(festival()) : ''}
        ${stormTonight() ? `<div class="fest-card storm-card">
          <p class="kicker">${L.STORM.icon} The storm</p>
          <h3>${L.STORM.title}</h3>
          <p>${L.STORM.pick}</p>
          ${stormWith().length ? `<div class="fest-pick">${stormWith().map(v => `<button data-act="storm" data-id="${v.id}" style="--c:${v.color}" aria-label="Ride it out with ${v.name}">
            ${portrait(v, 'xs')}<b>${v.name}</b><span class="mini-hearts" aria-hidden="true">${'♥'.repeat(heartsOf(v))}${'♡'.repeat(maxOf(v) - heartsOf(v))}</span></button>`).join('')}</div>` : ''}
          <button class="btn ghost" data-act="storm">Ride it out on your own</button>
        </div>` : ''}
        ${meetingTonight() ? `<div class="fest-card meeting-card">
          <p class="kicker">${L.MEETING.icon} Tonight only</p>
          <h3>${L.MEETING.title}</h3>
          <p>${L.MEETING.pick}</p>
          ${stormWith().length ? `<div class="fest-pick">${stormWith().map(v => `<button data-act="meeting" data-id="${v.id}" style="--c:${v.color}" aria-label="Go with ${v.name}">
            ${portrait(v, 'xs')}<b>${v.name}</b><span class="mini-hearts" aria-hidden="true">${'♥'.repeat(heartsOf(v))}${'♡'.repeat(maxOf(v) - heartsOf(v))}</span></button>`).join('')}</div>` : ''}
          <button class="btn ghost" data-act="meeting">Go on your own</button>
        </div>
        <h3 class="or-go">Or go somewhere</h3>` : ''}
        ${marketTonight() ? (open => `<div class="fest-card market-card">
          <p class="kicker">${L.MARKET.icon} ${open ? 'Opening night' : 'Sunday night'}</p>
          <h3>${L.MARKET.title}</h3>
          <p>${open ? L.MARKET.pick : L.MARKET.pickAgain}</p>
          <p class="jar-line">${icon('jar', '🪙')} You have <b>${sugar()} sugar</b> in the tip jar.</p>
          ${open && stormWith().length ? `<div class="fest-pick">${stormWith().map(v => `<button data-act="market" data-id="${v.id}" style="--c:${v.color}" aria-label="Go with ${v.name}">
            ${portrait(v, 'xs')}<b>${v.name}</b><span class="mini-hearts" aria-hidden="true">${'♥'.repeat(heartsOf(v))}${'♡'.repeat(maxOf(v) - heartsOf(v))}</span></button>`).join('')}</div>` : ''}
          <button class="btn ${open ? 'ghost' : 'act'}" data-act="market">${open ? 'Go on your own' : `${L.MARKET.icon} Go to the market`}</button>
        </div>
        <h3 class="or-go">Or go somewhere</h3>`)(marketOpening()) : ''}
        ${stormNight() ? '' : `<p class="swipe-hint">Swipe for more places ›</p>`}
        <div class="places carousel no-swipe">${(stormNight() ? [] : breakPlaces().slice().sort((a, b) => placeOpen(b) - placeOpen(a))).map(p => {
          const open = placeOpen(p), v = byPlace(p.id);
          return `<button class="place${open ? '' : ' locked'}" data-act="go" data-id="${p.id}" ${open ? '' : 'disabled'} style="background-image:linear-gradient(180deg,#2c194222 15%,#2c1942f2 70%),url(art/places/${p.id}.jpg)">
            <span class="p-icon">${open ? p.icon : '🔒'}</span>
            <span><b>${p.name}</b><small>${open ? p.desc : placeWhy(p)}</small>${v ? bond(v) : ''}</span>
          </button>`;
        }).join('')}</div>
      </section>`;
    }

    else if (scr === 'finale' && !(S.night.fin || {}).ok) {
      /* first: who is it on, and how do you break it. One try. */
      const F = L.FINALE, fin = S.night.fin || {}, who = fin.who && vis(fin.who);
      const people = L.VISITORS.filter(v => S.met[v.id]);
      h = hud('11 PM') + `<section class="page scene finale">
        <p class="kicker">✦ ${dayOf(S.loop).name} ✦</p>
        <h2>${F.choose}</h2>
        <div class="story">${paras(F.intro)}</div>
        ${!who ? `<h3>${F.who}</h3>
          <div class="places">${people.sort(byMark('who')).map(v => `<button class="place sunrise" data-act="finWho" data-id="${v.id}" style="--c:${v.color}">
            ${portrait(v, 'xs')}<span><b>${v.name}</b><small>${v.what}</small>${markChip('who', v.id)}</span></button>`).join('')}</div>`
        : `<div class="fin-picked">${portrait(who, 'xs')}<span>${F.picked} <b>${who.name}</b>.</span> <button class="btn ghost small" data-act="finBack">Change</button></div>
          <h3>${F.how}</h3>
          <div class="places">${curesKnown().sort(byMark('how')).map(c => `<button class="place sunrise" data-act="finHow" data-id="${c.id}">
            <span class="p-icon">${c.icon}</span><span><b>${c.label}</b><small>${c.desc}</small>${markChip('how', c.id)}</span></button>`).join('')}</div>
          <p class="fin-once">${F.once}</p>`}
        ${isLastNight() ? `<p class="last-chance">${F.lastNight}</p>` : `<button class="btn ghost" data-act="notYet">${F.notYet}</button>`}
      </section>`;
    }

    else if (scr === 'finale') {
      const F = L.FINALE, pieces = F.pieces.filter(([f]) => has('fact:' + f));
      h = hud('11 PM') + `<section class="page scene finale">
        <p class="kicker">✦ ${dayOf(S.loop).name} ✦</p>
        <h2>${F.title}</h2>
        <div class="story">${paras(F.text)}${pieces.length ? `<ul class="pieces">${pieces.map(([, t]) => `<li>${fill(t)}</li>`).join('')}</ul>` : ''}</div>
        <h3>${F.ask}</h3>
        <div class="places">${loves().filter(v => S.met[v.id] && v.ending).sort((a, b) => (notReady(a) ? 1 : 0) - (notReady(b) ? 1 : 0)).map(v => {
          const why = notReady(v);
          return `<button class="place sunrise${why ? ' locked' : ''}" data-act="sunrise" data-id="${v.id}" ${why ? 'disabled' : ''} style="--c:${v.color}">
            ${portrait(v, 'xs', why ? '' : 'smile')}
            <span><b>${v.name}</b><small>${why || v.place.name}</small>${bond(v)}</span>
          </button>`;
        }).join('')}
          <button class="place sunrise" data-act="sunrise" data-id="${L.TOWN_ENDING.id}">
            <span class="p-icon">🌅</span>
            <span><b>The whole town</b><small>Everybody, on the clock tower, together.</small></span>
          </button>
        </div>
      </section>`;
    }

    else if (scr === 'scene') {
      h = hud('11 PM') + `<section class="page scene">
        <img class="place-hero" src="art/places/${S.scene.place}.jpg" alt="" onerror="this.remove()">
        <p class="kicker">✦ ${placeOf(S.scene.place).name} ✦</p>
        <h2>${S.scene.title}</h2>
        <div class="story">${S.scene.html}</div>
        ${(v => !v || S.scene.festDone || !festOptions(v).length ? '' : `<div class="fest-more">${festOptions(v).map(k => `<button class="btn act" data-act="festMore" data-kind="${k}" style="--c:${v.color}">${k === 'kiss'
          ? `💋 Kiss ${v.name}<small>Right here, in front of everyone.</small>`
          : `🌙 Sneak off with ${v.name}<small>Nobody will notice. Everybody will notice.</small>`}</button>`).join('')}</div>`)(S.scene.fest && vis(S.scene.fest))}
        ${(v => !v || S.scene.stormDone || heartsOf(v) < 4 ? '' : `<div class="fest-more"><button class="btn act" data-act="stormKiss" style="--c:${v.color}">💋 Kiss ${v.name}<small>Before the next flash.</small></button></div>`)(S.scene.storm && vis(S.scene.storm))}
        ${S.scene.market ? stallsPanel() + `<div class="story">${paras(L.MARKET.close)}</div>` : ''}
        <button class="btn primary" data-act="toMidnight">${isLastNight() ? 'Midnight. Friday the 13th…' : 'The clock begins to strike…'}</button>
      </section>`;
    }

    else if (scr === 'midnight') {
      const m = L.MIDNIGHT, left = LAST - S.loop, next = dayOf(S.loop + 1), shut = gated();
      h = hud('Midnight') + `<section class="page midnight">
        <p class="kicker">✦ Midnight ✦</p>
        <h2 class="thirteen${striking ? ' strike' : ''}">XIII</h2>
        <div class="story">${paras(m[S.loop] || m['*'])}${S.loop > 1 && has('fact:novaBea') ? `<p><em>${m.knows}</em></p>` : ''}</div>
        <div class="remember">
          <h3>What you learned tonight</h3>
          ${learnedList(S.night.learned)}
          <p class="resets">${left === 1 ? 'Tomorrow is Friday the 13th. Last chance.' : `${left} nights until Friday the 13th.`}</p>
        </div>
        ${L.MEETING && S.loop === L.MEETING.night - 1 ? `<div class="fest-poster"><small>${L.MEETING.icon} Taped to the café door</small>${L.MEETING.warn}</div>` : ''}
        ${L.MARKET && S.loop === L.MARKET.nights[0] - 1 ? `<div class="fest-poster"><small>${L.MARKET.icon} Pinned up on the square</small>${L.MARKET.warn}</div>` : ''}
        ${L.STORM && S.loop === L.STORM.night - 1 ? `<div class="fest-poster"><small>${L.STORM.icon} On the radio</small>${L.STORM.warn}</div>` : ''}
        ${S.loop === L.FESTIVAL_NIGHT - 1 ? `<div class="fest-poster"><small>${festival().icon} Posted on every lamppost</small>${festival().announce} Take someone on your break.</div>` : ''}
        ${casePanel(false)}
        ${shut ? `<div class="gate"><b>☕ The café's closed till tomorrow</b>
          <p>Fogbottom keeps café hours: two nights a day, until you've broken the curse once. ${next.name} opens in <span class="gate-time">${untilTomorrow()}</span>.</p>
          <p class="gate-also">In the meantime, your Rules journal and the Scrapbook are open.</p></div>`
          : `<button class="btn primary" data-act="nextNight">6 PM · ${next.name} →</button>`}
      </section>`;
      watchGate(shut);
    }

    else if (scr === 'rules') {
      const tab = jtab();
      const ids = Object.keys(S.rules).sort((a, b) => S.rules[a].n - S.rules[b].n), left = Object.keys(L.RULES).length - ids.length;
      const facts = Object.keys(L.FACTS).filter(f => S.facts[f]);
      const n = unseenRules();
      const body = tab === 'steps' ? casePanel(true)
        : tab === 'casebook' ? casebook()
        : tab === 'clues' ? `${(own => own.length ? `<h3>What you know</h3><ul class="learned">${own.map(f => `<li>🧠 ${L.FACTS[f]}</li>`).join('')}</ul>` : '')(facts.filter(f => !L.FINALE.pieces.some(([p]) => p === f)))}
        ${cluesPanel()}`
        : tab === 'people' ? `
        <p class="muted small">Tap anyone to see everything you know about them.</p>
        <div class="people">
          <div class="person you-card" style="--c:${(byId(L.LOOKS, S.player.look) || L.LOOKS[0]).color}">${me()}<div><b>${esc(S.player.name || 'You')}</b><small class="muted">${esc(myPronouns(S.player))} · night barista at The Last Drop</small></div></div>
          ${L.VISITORS.filter(v => S.met[v.id]).sort((a, b) => (b.love ? 1 : 0) - (a.love ? 1 : 0)).map(v => `<button class="person" data-act="profile" data-id="${v.id}" style="--c:${v.color}">${portrait(v, 'xs')}<div><b>${v.name}${S.seen[v.id] ? ' <small class="moment">✦ your moment</small>' : ''}</b>${v.love ? bond(v) : `<small class="muted">${v.what}</small>`}</div><span class="chev" aria-hidden="true">›</span></button>`).join('')}
        </div>`
        : `<p class="muted small">Fogbottom runs on rules about monsters. Some are true, and some are rumors. Each one gets stamped once you've seen for yourself.</p>
        <div class="rule-list">${ids.map(id => {
          const r = S.rules[id], R = L.RULES[id], by = r.by && vis(r.by);
          return `<div class="rule-card${r.proven ? ' proven ' + R.truth : ''}">
            <small>Rule #${r.n}${by ? ` · heard from ${by.name}` : ''}</small>
            <p>${R.text}</p>
            ${r.proven ? `<span class="stamp">${icon('stamp-' + R.truth, '')}${stampWord(id)}</span><p class="proof">${R.proof}</p>` : '<span class="unproven">Unproven</span>'}
          </div>`;
        }).join('')}
        ${left ? `<div class="rule-card ghost"><small>${left} more ${left === 1 ? 'rule' : 'rules'} to find</small><p>???</p></div>` : ''}</div>`;
      h = hud(timeOf(S.back)) + `<section class="page rules">
        <p class="kicker">Kept behind the register</p>
        <h2>Your Journal</h2>
        ${tabBar(JPANES, tab, 'rules', id => id === 'rules' && n)}
        <div class="swipe"${turnAttrs(JPANES, tab, 'rules', 'tab')}>${body}</div>
        <button class="btn primary" data-act="back">← Back to work</button>
      </section>`;
    }

    else if (scr === 'me') {
      h = hud(timeOf('me')) + mePage();
    }

    else if (scr === 'profile') {
      h = hud(timeOf(S.pback === 'rules' ? S.back : S.pback)) + profilePage(vis(S.profile));
    }

    else if (scr === 'ending') {
      const e = endingOf(S.ending.id), found = endingsFound(), stone = lostEnding(S.ending.id), borrowed = S.ending.id === L.BORROWED_ENDING.id;
      const her = S.ending.id === L.TOWN_ENDING.id || stone ? null : vis(S.ending.id);
      const lostWhy = borrowed ? `You found who the curse was on, but not how to break it. Agatha bought them one more year.`
        : S.ending.wrong === 'who' ? `You named the wrong person, and the curse came due anyway. Watch who's getting worse.`
        : stepsDone() >= curseSteps().length - 1 ? `You had Agatha's key, but nobody set the clock in time. Next time, use it on your break before the 13th.`
        : `You got ${stepsDone()} of ${curseSteps().length - 1} steps of the way before midnight on the 13th. Your Rules journal shows the next one.`;
      h = `<section class="page ending ${S.ending.id}">
        ${stone ? `<h2 class="thirteen${striking ? ' strike' : ''}">XIII</h2>` : `<div class="pair">${me(null, 'sm')}<span class="pair-h">♥</span>${her ? portrait(her, 'sm', 'blush') : '<div class="portrait sm" style="--c:#ffd23a"><span class="sigil">🌅</span></div>'}</div>`}
        ${stone ? `<div class="verdict lost"><b>${borrowed ? 'Not quite' : 'The curse wasn\'t broken'}</b><span>${lostWhy}</span></div>`
          : `<div class="verdict won"><b>✦ You broke the curse ✦</b><span>${L.FINALE.won} It took you ${S.loop} ${S.loop === 1 ? 'night' : 'nights'}, and you found ${townClues().filter(c => c.got).length} of ${townClues().length} clues around town.</span></div>`}
        <p class="kicker">✦ ${e.kicker} ✦</p>
        <h2>${e.title}</h2>
        <div class="story">${S.ending.wrong === 'who' ? paras(L.STONE_ENDING.wrong) : ''}${paras(e.text)}</div>
        <div class="afterglow"><small>Afterwards</small>${fill(e.after)}</div>
        <p class="endings-found">${stone || !S.ending.fresh ? '' : 'New ending! '}Endings found: <b>${found} / ${endingTotal()}</b></p>
        <button class="btn primary" data-act="again">${stone ? 'Start the month again' : 'Live the month again'}</button>
        <button class="btn ghost" data-act="title">Title screen</button>
        ${shelf('Loved the monsters? Read the books')}
      </section>`;
    }

    paint(h, scr + ':' + S.idx + ':' + S.loop + ':' + (S.night.with || ''));
  }

  function paint(h, key) {
    const y = key === lastView ? $screen.scrollTop : 0;
    lastView = key;
    // the score follows the story: the clock gets its own music, and so do the romantic scenes and endings
    const mood = !S ? 'main' : S.screen === 'midnight' || (S.screen === 'ending' && lostEnding(S.ending.id)) ? 'midnight'
      : S.screen === 'ending' ? (S.ending.id === 'friends' ? 'main' : 'love')
      : S.screen === 'scene' && S.scene.place !== 'shop' ? 'love' : 'main';
    Music.mood(mood);
    $screen.innerHTML = iconize(h); $screen.scrollTop = y; drawMute();
    if (slide) { const sw = $screen.querySelector('.swipe'); if (sw) sw.classList.add('slide-' + slide); slide = null; }
    if (striking) { document.querySelector('.phone').classList.remove('quake'); void document.body.offsetWidth; document.querySelector('.phone').classList.add('quake'); }
    arriving = false; popHeart = null; popJar = false; striking = false;
    if (revealCard) {
      revealCard = false;
      const c = $screen.querySelector('.card-stack'), hd = $screen.querySelector('.hud');
      if (c) { const top = c.getBoundingClientRect().top - $screen.getBoundingClientRect().top - (hd ? hd.offsetHeight : 0) - 8; if (top < 0) $screen.scrollTop += top; }
    }
    $screen.querySelectorAll('[data-act=myPr]').forEach(b => b.setAttribute('aria-pressed', b.classList.contains('on')));
  }

  /* a speaker, with sound waves when the music is on and a cross when it's muted */
  const musicIcon = () => '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/>'
    + (window.Music && Music.muted() ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13"/>') + '</svg>';

  /* ---------- wiring ---------- */
  $screen.addEventListener('click', ev => {
    const el = ev.target.closest('[data-act]');
    if (jmenu && (!el || el.dataset.act !== 'journal')) { jmenu = false; if (!el || el.disabled) return render(); }
    if (!el || el.disabled) return;
    const fn = A[el.dataset.act];
    if (fn) fn(el);
  });

  /* a sideways swipe on a .swipe area: left for the next page or a later card, right for the one before (see turnAttrs) */
  let swipeAt = null;
  $screen.addEventListener('touchstart', e => {
    const t = e.touches[0], el = e.touches.length === 1 && !e.target.closest('input, textarea, select, .no-swipe') && e.target.closest('.swipe');
    swipeAt = el ? { x: t.clientX, y: t.clientY, el } : null;
  }, { passive: true });
  $screen.addEventListener('touchend', e => {
    if (!swipeAt) return;
    const t = e.changedTouches[0], dx = t.clientX - swipeAt.x, dy = t.clientY - swipeAt.y, el = swipeAt.el; swipeAt = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const spec = el.dataset[dx < 0 ? 'next' : 'prev']; if (!spec) return;
    const [act, ...kv] = spec.split('|'), b = document.createElement('button');
    kv.forEach(p => { const [k, v] = p.split('='); b.dataset[k] = v; });
    if (!kv.length) { const own = el.querySelector(`[data-act="${act}"]`); if (own && own.disabled) return; } // the card stack and the prologue have their own buttons
    if (A[act]) { N.haptic('light'); A[act](b); }
  }, { passive: true });

  $screen.addEventListener('input', ev => {
    if (ev.target.id === 'my-name') player.name = ev.target.value.slice(0, NAME_MAX);
    else if (ev.target.id === 'my-pr') player.own = ev.target.value.slice(0, OWN_MAX);
    else return;
    savePlayer();
    const b = document.getElementById('clock-in'); if (b) b.disabled = !canClockIn();
  });
  $screen.addEventListener('keydown', ev => { if ((ev.target.id === 'my-name' || ev.target.id === 'my-pr') && ev.key === 'Enter') { ev.target.blur(); A.begin(); } });

  /* the music toggle: in the top bar during play, in the corner everywhere else */
  const $mute = document.getElementById('mute');
  function drawMute() {
    document.querySelectorAll('#mute, .music-btn').forEach(b => { b.innerHTML = musicIcon() + (b.id === 'mute' && Music.muted() ? '<span>Play music</span>' : ''); b.setAttribute('aria-label', Music.muted() ? 'Music is off. Play music.' : 'Music is on. Mute it.'); b.setAttribute('aria-pressed', String(!Music.muted())); });
    document.body.classList.toggle('hud-on', !!$screen.querySelector('.hud'));
  }
  A.music = () => { Music.toggle(); drawMute(); N.haptic('light'); };
  $mute.addEventListener('click', A.music);
  // sound may only start from a completed tap on iOS, so try on every tap and touch end
  ['click', 'touchend'].forEach(ev => document.addEventListener(ev, () => Music.start(), { capture: true, passive: true }));

  window.LCDebug = { state: () => S, render, case: id => { if (S) { S.case = id; caseNow = null; useCase(id); save(); render(); } }, gate: n => { localStorage.setItem(GATE, JSON.stringify({ day: today(), n })); render(); } }; // handy while testing in a browser
  renderMenu();
})();
