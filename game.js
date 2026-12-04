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
  const BEA_MAX = 3, NOVA_MAX = 5, BEA_NEEDS = 2, NOVA_NEEDS = 4;

  let S = null;            // the run: everything you keep across loops, plus tonight
  let sheet = null;        // an open bottom sheet: 'drink' | 'ask'
  let cardAt = null;       // which conversation card is showing (null = the newest)
  let revealCard = false, lastView = '';
  let menuScreen = 'title';
  let player = loadPlayer();

  function loadPlayer() {
    try { const p = JSON.parse(localStorage.getItem(PLAYER)); if (p && p.pr) return p; } catch (e) {}
    return { pr: 'f' };
  }
  const savePlayer = () => localStorage.setItem(PLAYER, JSON.stringify(player));
  function save() { if (S) localStorage.setItem(SAVE, JSON.stringify(S)); }
  function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
  function loadEndings() { try { return JSON.parse(localStorage.getItem(ENDINGS)) || {}; } catch (e) { return {}; } }
  function foundEnding(id) { const e = loadEndings(), fresh = !e[id]; e[id] = e[id] || Date.now(); localStorage.setItem(ENDINGS, JSON.stringify(e)); return fresh; }

  /* {newbie}, {loop}; a blank line starts a new paragraph */
  function fill(text) {
    const pr = (S && S.player ? S.player : player).pr;
    const map = { newbie: pr === 'nb' ? 'new kid' : 'new girl', loop: S ? S.loop : 1 };
    return String(text || '').replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  }
  const paras = text => fill(text).split(/\n\n+/).map(p => `<p>${p}</p>`).join('');

  /* ---------- custom emoji: an emoji in any text becomes art/emoji/<name>.png once that file exists ----------
     Same idea as Kiss Me, Killer's UI icons, but each one is optional: at startup we check which files are
     there, and anything missing stays a normal emoji. Add new pairs here when you add new emoji to data.js. */
  const EMOJI = {
    '☕': 'coffee', '🍫': 'cocoa', '🪦': 'chai', '🧊': 'hibiscus', '🍵': 'matcha',
    '📜': 'rules', '♥': 'heart', '♡': 'heart-empty', '🔒': 'lock', '💬': 'ask', '🧠': 'memory',
    '🕰': 'tower', '📻': 'radio', '🪱': 'shop',
  };
  const haveEmoji = new Set();
  const EMOJI_RE = new RegExp('(' + Object.keys(EMOJI).join('|') + ')️?', 'gu');
  /* only text between tags, never inside an attribute */
  const iconize = html => !haveEmoji.size ? html : html.replace(/>([^<]+)(?=<)/g, (m, text) => '>' + text.replace(EMOJI_RE, (e, k) =>
    haveEmoji.has(EMOJI[k]) ? `<img class="emo" src="art/emoji/${EMOJI[k]}.png" alt="${k}">` : e));
  let redrawSoon = null;
  Object.values(EMOJI).forEach(name => {
    const img = new Image();
    img.onload = () => { haveEmoji.add(name); clearTimeout(redrawSoon); redrawSoon = setTimeout(() => (S ? render() : renderMenu()), 50); };
    img.src = `art/emoji/${name}.png`;
  });

  /* pop-ups queue, so two things learned from one line both get seen */
  const toasts = [];
  function toast(msg) {
    if (toasts.includes(msg) || toasts.length >= 3) return; // one burst of news shouldn't keep popping for a minute
    toasts.push(msg); if (toasts.length === 1) showToast();
  }
  function showToast() {
    if (!toasts.length) return;
    $toast.innerHTML = iconize('<span>' + toasts[0] + '</span>'); $toast.classList.add('show');
    setTimeout(() => { $toast.classList.remove('show'); setTimeout(() => { toasts.shift(); showToast(); }, 300); }, 2600);
  }

  /* ---------- a new run, and a new night ---------- */
  function freshNight() { return { served: {}, asked: {}, bea: 0, logs: {}, learned: [] }; }
  function newRun() {
    S = { v: 1, player: Object.assign({}, player), loop: 1, rules: {}, facts: {}, nova: 0, known: {}, asked: {},
      rulesSeen: 0, screen: 'prologue', page: 0, idx: 0, night: freshNight(), scene: null, ending: null, back: null };
    save();
  }
  function startNight() {
    S.idx = 0; S.screen = 'shift'; S.scene = null; cardAt = null;
    enterVisitor();
  }
  function nextNight() {
    S.loop++; S.night = freshNight();
    if (S.loop === 2) apply(['rule:remember', 'prove:remember']);
    startNight();
  }

  /* ---------- knowledge: what lines need, and what they give ---------- */
  function has(token) {
    const [k, x] = token.split(':');
    if (k === 'rule') return !!S.rules[x];
    if (k === 'proven') return !!(S.rules[x] && S.rules[x].proven);
    if (k === 'fact') return !!S.facts[x];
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
          S.rules[x].proven = true; S.night.learned.push(g);
          notes += `<div class="gain stamp ${L.RULES[x].truth}">Rule #${S.rules[x].n} stamped <b>${stampWord(x)}</b></div>`;
          toast(`Rule #${S.rules[x].n}: <b>${stampWord(x)}</b>`); N.haptic('heavy');
        }
      } else if (k === 'fact' && !S.facts[x]) {
        S.facts[x] = true; S.night.learned.push(g);
      } else if (g === 'bea+1') {
        if (S.night.bea < BEA_MAX) { S.night.bea++; notes += '<div class="gain heart">♥ Bea warms to you</div>'; }
      } else if (g === 'nova+1') {
        if (S.nova < NOVA_MAX) { S.nova++; notes += '<div class="gain heart nova">♥ Nova warms to you <small>(she\'ll remember)</small></div>'; }
      } else if (k === 'known') {
        S.known[x] = true;
      }
    });
    return notes;
  }

  /* what to try next: shown in the Rules journal and at midnight */
  function hunch() {
    if (!has('rule:clock13')) return 'Dot loves to talk. Serve her something and listen.';
    if (!has('proven:clock13')) return 'Dot swears the clock never strikes thirteen. Stay until midnight and count.';
    if (!has('fact:agathaClock')) return 'You heard the clock strike thirteen. Dot might know who looks after it.';
    if (!has('fact:agathaNervous')) return has('fact:agathaSand') ? 'Marigold says Agatha\'s been buying sand. Ask Agatha what it\'s for.' : 'Agatha winds that clock. Ask her why it struck thirteen.';
    if (!has('fact:agathaSpell')) return 'Agatha is hiding something. Spend your break at her shop.';
    if (!has('fact:blessing')) return 'You found the hourglass. Tell Agatha.';
    return `You know how to end this. Choose who you spend your break with, and make sure she\'s ready: Bea forgets you every night (she needs ${BEA_NEEDS}♥ tonight), Nova remembers (she needs ${NOVA_NEEDS}♥).`;
  }

  /* ---------- the counter ---------- */
  const here = () => L.VISITORS[S.idx];
  let dealCard = false; // only a brand-new card slides in; re-renders (opening a menu) leave it still
  function addCard(id, html) { (S.night.logs[id] = S.night.logs[id] || []).push(html); cardAt = null; revealCard = true; dealCard = true; }
  function pick(val) {
    if (val && typeof val === 'object') return val[S.loop] ?? val['*'] ?? '';
    return val;
  }
  function enterVisitor() {
    const v = here(); if (!v) return;
    if (!(S.night.logs[v.id] || []).length) {
      const notes = apply(v.give, v.id);
      addCard(v.id, paras(pick(v.greet)) + notes);
    }
  }
  const asksFor = v => v.asks.filter(a => (a.again || !S.asked[v.id + ':' + a.id]) && (a.need || []).every(has));

  /* ---------- the break ---------- */
  const finaleReady = () => has('fact:blessing') && has('rule:dawn');
  const placeOpen = p => !p.locked || has('fact:agathaNervous');
  function sceneThen(sc, extraHtml, place) {
    S.scene = { title: fill(sc.title), html: paras(sc.text) + (extraHtml || ''), place };
    S.screen = 'scene';
  }
  function ending(id) {
    const fresh = foundEnding(id);
    S.ending = { id, fresh }; apply(['prove:dawn']); S.screen = 'ending'; N.haptic('heavy');
  }

  /* ---------- actions ---------- */
  const A = {
    continue() { S = loadSave(); if (S) render(); },
    newRun() { S = null; menuScreen = 'you'; renderMenu(); },
    begin() { player.pr = player.pr || 'f'; savePlayer(); newRun(); render(); },
    nextPage() { S.page++; if (S.page >= L.PROLOGUE.length) startNight(); save(); render(); },
    prevPage() { if (S.page > 0) S.page--; save(); render(); },

    openSheet(el) { sheet = el.dataset.kind; render(); const b = document.querySelector('.sheet button.pick'); b && b.focus(); },
    closeSheet() { sheet = null; render(); },
    serve(el) {
      const v = here(); sheet = null;
      if (S.night.served[v.id]) return render();
      const d = byId(L.DRINKS, el.dataset.id), loved = d.id === v.fav, r = loved ? v.loved : v.other;
      const firstTime = loved && !S.known[v.id];
      S.night.served[v.id] = d.id;
      const notes = apply((r.give || []).concat(firstTime ? r.first || [] : []), v.id);
      addCard(v.id, `<div class="you-did">${d.icon} You serve ${v.name} a ${d.name}.</div>` + paras(r.text) + notes);
      N.haptic(loved ? 'medium' : 'light'); save(); render();
    },
    ask(el) {
      const v = here(); sheet = null;
      if (S.night.asked[v.id]) return render();
      const a = byId(v.asks, el.dataset.id);
      if (!a || !(a.need || []).every(has)) return render();
      S.night.asked[v.id] = a.id; S.asked[v.id + ':' + a.id] = true;
      const notes = apply(a.give, v.id);
      addCard(v.id, `<div class="you-said">${a.label}.</div>` + paras(a.text) + notes);
      N.haptic('light'); save(); render();
    },
    next() {
      S.idx++; cardAt = null;
      if (S.idx >= L.VISITORS.length) { S.screen = 'break'; }
      else enterVisitor();
      save(); render();
    },
    cardPrev() { const n = (S.night.logs[here().id] || []).length; cardAt = Math.max(0, (cardAt ?? n - 1) - 1); render(); },
    cardNext() { const n = (S.night.logs[here().id] || []).length; cardAt = Math.min(n - 1, (cardAt ?? n - 1) + 1); if (cardAt === n - 1) cardAt = null; render(); },

    go(el) {
      const p = byId(L.PLACES, el.dataset.id);
      if (!placeOpen(p)) return;
      const F = finaleReady(), SC = L.SCENES;
      if (p.id === 'tower') {
        if (F) { if (S.night.bea >= BEA_NEEDS) ending('bea'); else sceneThen(SC.towerFail, '', 'tower'); }
        else if (has('rule:watched') && !has('proven:watched')) sceneThen(SC.towerWatched, apply(['prove:watched', 'bea+1']), 'tower');
        else sceneThen(SC.towerFirst, apply(['fact:beaDawn', 'bea+1']), 'tower');
      } else if (p.id === 'radio') {
        if (F) { if (S.nova >= NOVA_NEEDS) ending('nova'); else sceneThen(SC.radioFail, '', 'radio'); }
        else { const lvl = S.nova >= 4 ? 2 : S.nova >= 2 ? 1 : 0; sceneThen(SC.radio[lvl], apply(['nova+1']), 'radio'); }
      } else if (p.id === 'shop') {
        if (!has('fact:agathaSpell')) sceneThen(SC.shopFind, apply(['fact:agathaSpell', 'prove:witch13']), 'shop');
        else if (F) ending('friends');
        else sceneThen(SC.shopAgain, '', 'shop');
      }
      N.haptic('medium'); save(); render();
    },
    toMidnight() {
      if (S.loop === 1) apply(['rule:clock13', 'prove:clock13']);
      S.screen = 'midnight'; N.haptic('heavy'); save(); render();
    },
    nextNight() { nextNight(); save(); render(); },

    rules() { if (S.screen !== 'rules') S.back = S.screen; S.screen = 'rules'; S.rulesSeen = ruleCount() + provenCount(); sheet = null; save(); render(); },
    back() { S.screen = S.back || 'shift'; S.back = null; save(); render(); },
    again() { newRun(); S.page = L.PROLOGUE.length; startNight(); save(); render(); },

    title() { S = null; menuScreen = 'title'; renderMenu(); },
    howto() { S = null; menuScreen = 'howto'; renderMenu(); },
    myPr(el) { player.pr = el.dataset.g; savePlayer(); N.haptic('light'); renderMenu(); },
  };

  /* ---------- pieces ---------- */
  function portrait(v, cls = '') {
    return `<div class="portrait ${cls}" style="--c:${v.color}"><span class="sigil">${v.sigil}</span><img src="art/regulars/${v.id}.jpg" alt="" onerror="this.remove()"></div>`;
  }
  const hearts = (n, max) => '♥'.repeat(n) + '♡'.repeat(Math.max(0, max - n));
  function bond(v) {
    if (v.bond === 'night') return `<div class="bond" aria-label="Bea tonight: ${S.night.bea} of ${BEA_MAX} hearts"><span class="h">${hearts(S.night.bea, BEA_MAX)}</span><small>Tonight only. She forgets you at midnight.</small></div>`;
    if (v.bond === 'keeps') return `<div class="bond nova" aria-label="Nova: ${S.nova} of ${NOVA_MAX} hearts"><span class="h">${hearts(S.nova, NOVA_MAX)}</span><small>She remembers you.</small></div>`;
    return '';
  }
  function hud(time) {
    const n = unseenRules();
    return `<header class="hud">
      <div class="when"><small>Night</small><b>${S.loop}</b></div>
      <div class="clock">${time}</div>
      <button class="music-btn" data-act="music">${musicIcon()}</button>
      <button class="rules-btn${S.screen === 'rules' ? ' on' : ''}" data-act="rules" ${n ? `aria-label="Rules, ${n} new"` : ''}>📜<span>Rules</span>${n && S.screen !== 'rules' ? `<em class="badge" aria-hidden="true">${n}</em>` : ''}</button>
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

  /* ---------- menus ---------- */
  function renderMenu() {
    let h = '';
    if (menuScreen === 'title') {
      const saved = loadSave(), live = saved && saved.screen !== 'ending', found = Object.keys(loadEndings()).length;
      h = `<section class="title-screen">
        <div class="title-art" aria-hidden="true"><div class="moon"></div><div class="tower"><i></i></div><div class="fog"></div></div>
        <div class="title-inner">
          <p class="kicker">✦ Reader beware ✦</p>
          <h1>Cursed &amp;<br><span>Caffeinated</span></h1>
          <p class="sub">A Sapphic Monster Dating Sim</p>
          <p class="tag">One night. Five monsters.<br>It keeps happening.</p>
          <div class="stack">
            ${live ? `<button class="btn primary" data-act="continue">Continue · Night ${saved.loop}</button>` : ''}
            <button class="btn ${live ? '' : 'primary'}" data-act="newRun">${live ? 'Start over' : 'Open the café'}</button>
            <button class="btn ghost" data-act="howto">How to play</button>
          </div>
          <p class="endings-found">Endings found: <b>${found} / 3</b></p>
        </div>
      </section>`;
    } else if (menuScreen === 'you') {
      const PR = { f: ['She / her', 'The regulars will call you "the new girl".'], nb: ['They / them', 'The regulars will call you "the new kid".'] };
      h = `<section class="page you">
        <p class="kicker">Before your first shift</p>
        <h2>Who are you?</h2>
        <p class="muted">Everyone in Fogbottom is about to have opinions about you. Help them get it right.</p>
        <div class="choice-row">${Object.entries(PR).map(([g, [l]]) => `<button class="choice ${player.pr === g ? 'on' : ''}" data-act="myPr" data-g="${g}">${l}</button>`).join('')}</div>
        <p class="muted small">${(PR[player.pr] || PR.f)[1]}</p>
        <div class="warning-label"><b>⚠ Warning</b>May cause monster crushes. Suggestive scenes fade to black.</div>
        <button class="btn primary" data-act="begin">Clock in</button>
      </section>`;
    } else if (menuScreen === 'howto') {
      h = `<section class="page">
        <h2>How to play</h2>
        <ol class="howto">${L.HOWTO.map(x => `<li>${x}</li>`).join('')}</ol>
        <button class="btn primary" data-act="title">Got it</button>
      </section>`;
    }
    const back = { you: 'title', howto: 'title' }[menuScreen];
    if (back) h = h.replace(/^\s*<section class="page[^"]*"[^>]*>/, m => m + `<div class="menu-bar"><button class="back-arrow" data-act="${back}" aria-label="Back"><span aria-hidden="true">‹</span> Back</button></div>`);
    paint(h, 'menu:' + menuScreen);
  }

  /* ---------- the game ---------- */
  function render() {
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
          <button class="btn ghost" data-act="prevPage" ${S.page ? '' : 'disabled'} aria-label="Previous page">←</button>
          <span class="dots" role="img" aria-label="Page ${S.page + 1} of ${n}">${'•'.repeat(S.page + 1)}${'◦'.repeat(n - S.page - 1)}</span>
          <button class="btn primary" data-act="nextPage">${last ? 'Open the café' : 'Next →'}</button>
        </div>
      </section>`;
    }

    else if (scr === 'shift') {
      const v = here(), served = S.night.served[v.id], asked = S.night.asked[v.id], asks = asksFor(v);
      const nextV = L.VISITORS[S.idx + 1];
      h = hud(v.hour) + `<section class="page counter" style="--c:${v.color}">
        <div class="visitor-head">
          ${portrait(v, 'sm')}
          <div class="who"><small>${v.what}</small><b>${v.full}</b>${bond(v)}</div>
        </div>
        ${cardStack(v.id)}
        <div class="actions">
          ${served ? '' : `<button class="btn act" data-act="openSheet" data-kind="drink">☕ Serve a drink<small>Her favourite gets you more</small></button>`}
          ${asked || !asks.length ? '' : `<button class="btn act" data-act="openSheet" data-kind="ask">💬 Ask her something<small>One question per visit${asks.some(a => !S.asked[v.id + ':' + a.id]) ? ' · <b class="new">new</b>' : ''}</small></button>`}
          <button class="btn ${served && (asked || !asks.length) ? 'primary' : 'ghost'}" data-act="next">${nextV ? `Next customer · ${nextV.hour} →` : 'Take your break · 11 PM →'}</button>
        </div>
      </section>`;
      if (sheet === 'drink') {
        h += `<div class="sheet-back" data-act="closeSheet"></div>
          <div class="sheet" role="dialog" aria-modal="true" aria-label="Serve ${v.name} a drink">
            <div class="sheet-head"><h3>What'll it be?</h3><button class="sheet-x" data-act="closeSheet" aria-label="Close">✕</button></div>
            ${L.DRINKS.map(d => `<button class="pick drink" data-act="serve" data-id="${d.id}"><span class="d-icon">${d.icon}</span><span><b>${d.name}</b><small>${d.desc}</small>${S.known[v.id] && v.fav === d.id ? `<em class="fav">♥ ${v.name}'s favourite</em>` : ''}</span></button>`).join('')}
          </div>`;
      } else if (sheet === 'ask') {
        h += `<div class="sheet-back" data-act="closeSheet"></div>
          <div class="sheet" role="dialog" aria-modal="true" aria-label="Ask ${v.name} something">
            <div class="sheet-head"><h3>Ask ${v.name}…</h3><button class="sheet-x" data-act="closeSheet" aria-label="Close">✕</button></div>
            <p class="muted small">You only have time for one.</p>
            ${asks.map(a => `<button class="pick ask" data-act="ask" data-id="${a.id}"><span>${a.label}${S.asked[v.id + ':' + a.id] ? '' : ' <b class="new">new</b>'}</span></button>`).join('')}
          </div>`;
      }
    }

    else if (scr === 'break') {
      const F = finaleReady();
      h = hud('11 PM') + `<section class="page break">
        <p class="kicker">Your break</p>
        <h2>Where do you go?</h2>
        <p class="muted">One hour until midnight. You can only be in one place.</p>
        ${F ? `<div class="hunch final"><small>You know how this ends</small>Bea needs ${BEA_NEEDS}♥ tonight (she has ${S.night.bea}). Nova needs ${NOVA_NEEDS}♥ (she has ${S.nova}). Or wake the whole town.</div>` : ''}
        <div class="places">${L.PLACES.map(p => {
          const open = placeOpen(p);
          return `<button class="place${open ? '' : ' locked'}${F && open ? ' finale' : ''}" data-act="go" data-id="${p.id}" ${open ? '' : 'disabled'} style="background-image:linear-gradient(90deg,#2c1942f2 45%,#2c194299),url(art/places/${p.id}.jpg)">
            <span class="p-icon">${open ? p.icon : '🔒'}</span>
            <span><b>${F && open ? p.finale : p.name}</b><small>${open ? (F ? p.name : p.desc) : p.locked}</small></span>
          </button>`;
        }).join('')}</div>
      </section>`;
    }

    else if (scr === 'scene') {
      h = hud('11 PM') + `<section class="page scene">
        <img class="place-hero" src="art/places/${S.scene.place}.jpg" alt="" onerror="this.remove()">
        <p class="kicker">✦ ${byId(L.PLACES, S.scene.place).name} ✦</p>
        <h2>${S.scene.title}</h2>
        <div class="story">${S.scene.html}</div>
        <button class="btn primary" data-act="toMidnight">The clock begins to strike…</button>
      </section>`;
    }

    else if (scr === 'midnight') {
      const m = L.MIDNIGHT;
      h = hud('Midnight') + `<section class="page midnight">
        <p class="kicker">✦ Midnight ✦</p>
        <h2 class="thirteen">XIII</h2>
        <div class="story">${paras(m[S.loop] || m['*'])}${S.loop > 1 && has('fact:novaBea') ? `<p><em>${m.knows}</em></p>` : ''}</div>
        <div class="remember">
          <h3>What you remember</h3>
          ${learnedList(S.night.learned)}
          <p class="resets">Bea forgets you. ${S.nova ? 'Nova doesn\'t.' : ''}</p>
        </div>
        <div class="hunch"><small>A hunch</small>${hunch()}</div>
        <button class="btn primary" data-act="nextNight">6 PM · Night ${S.loop + 1} →</button>
      </section>`;
    }

    else if (scr === 'rules') {
      const ids = Object.keys(S.rules).sort((a, b) => S.rules[a].n - S.rules[b].n), left = Object.keys(L.RULES).length - ids.length;
      const facts = Object.keys(L.FACTS).filter(f => S.facts[f]);
      h = hud(S.back === 'shift' ? here().hour : S.back === 'midnight' ? 'Midnight' : '11 PM') + `<section class="page rules">
        <p class="kicker">Kept behind the register</p>
        <h2>Rules for Fogbottom</h2>
        <div class="hunch"><small>A hunch</small>${hunch()}</div>
        <div class="rule-list">${ids.map(id => {
          const r = S.rules[id], R = L.RULES[id], by = r.by && vis(r.by);
          return `<div class="rule-card${r.proven ? ' proven ' + R.truth : ''}">
            <small>Rule #${r.n}${by ? ` · heard from ${by.name}` : ''}</small>
            <p>${R.text}</p>
            ${r.proven ? `<span class="stamp">${stampWord(id)}</span><p class="proof">${R.proof}</p>` : '<span class="unproven">Unproven</span>'}
          </div>`;
        }).join('')}
        ${left ? `<div class="rule-card ghost"><small>${left} more ${left === 1 ? 'rule' : 'rules'} to find</small><p>???</p></div>` : ''}</div>
        <h3>The people</h3>
        <div class="people">
          ${['bea', 'nova'].map(id => { const v = vis(id); return `<div class="person" style="--c:${v.color}">${portrait(v, 'xs')}<div><b>${v.name}</b>${bond(v)}</div></div>`; }).join('')}
        </div>
        ${facts.length ? `<h3>What you know</h3><ul class="learned">${facts.map(f => `<li>🧠 ${L.FACTS[f]}</li>`).join('')}</ul>` : ''}
        <button class="btn" data-act="back">← Back to work</button>
      </section>`;
    }

    else if (scr === 'ending') {
      const e = L.ENDINGS[S.ending.id], found = Object.keys(loadEndings()).length;
      h = `<section class="page ending ${S.ending.id}">
        <p class="kicker">✦ ${e.kicker} ✦</p>
        <h2>${e.title}</h2>
        <div class="story">${paras(e.text)}</div>
        <div class="fade-black" aria-hidden="true"><span>❦</span></div>
        <div class="afterglow"><small>Afterwards</small>${fill(e.after)}</div>
        <p class="endings-found">${S.ending.fresh ? 'New ending! ' : ''}Endings found: <b>${found} / 3</b> · It took you ${S.loop} ${S.loop === 1 ? 'night' : 'nights'}.</p>
        <button class="btn primary" data-act="again">Live the night again</button>
        <button class="btn ghost" data-act="title">Title screen</button>
        <a class="more-books" href="https://lesbeansbooks.com/" target="_blank" rel="noopener">✦ More sapphic monsters: the <em>Rules for Sapphic Monsters</em> books ✦</a>
      </section>`;
    }

    paint(h, scr + ':' + S.idx + ':' + S.loop);
  }

  function paint(h, key) {
    const y = key === lastView ? $screen.scrollTop : 0;
    lastView = key;
    // the score follows the story: the clock gets its own music, and so do the romantic scenes and endings
    const mood = !S ? 'main' : S.screen === 'midnight' ? 'midnight'
      : S.screen === 'ending' ? (S.ending.id === 'friends' ? 'main' : 'love')
      : S.screen === 'scene' && S.scene.place !== 'shop' ? 'love' : 'main';
    Music.mood(mood);
    $screen.innerHTML = iconize(h); $screen.scrollTop = y; drawMute();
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
    if (!el || el.disabled) return;
    const fn = A[el.dataset.act];
    if (fn) fn(el);
  });

  /* swipe left for the next page or a later card, right for the one before */
  let touch = null;
  $screen.addEventListener('touchstart', ev => { const t = ev.touches[0]; touch = { x: t.clientX, y: t.clientY, el: ev.target.closest('.swipe') }; }, { passive: true });
  $screen.addEventListener('touchend', ev => {
    if (!touch || !touch.el) return;
    const t = ev.changedTouches[0], dx = t.clientX - touch.x, dy = t.clientY - touch.y, el = touch.el; touch = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const act = dx < 0 ? el.dataset.next : el.dataset.prev, btn = el.querySelector(`[data-act=${act}]`);
    if (btn && btn.disabled) return;
    if (A[act]) { N.haptic('light'); A[act](); }
  }, { passive: true });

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

  window.LCDebug = { state: () => S, render }; // handy while testing in a browser
  renderMenu();
})();
