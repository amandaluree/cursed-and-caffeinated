/* Cursed & Caffeinated: making the drink. A short mini-game between picking a drink and serving it.
   Each drink is one or two quick steps (see STEPS), every step scores 0 to 1, and the average becomes
   Perfect, Good or Messy. The cup is seen from above and drawn on a canvas: the cup art from art/cups/ when
   it exists, a plain cup drawn in code until then. The liquid, the milk and your latte art are always drawn in code.
   Brew.run({ drink, kind, cup, color, foam, shapes, onDone }) → onDone({ quality, score, shape }) */
window.Brew = (() => {
  'use strict';
  const N = window.Native || { haptic() {} };
  const fx = name => window.Sfx && Sfx.play(name);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  /* the steps for each kind of drink */
  const STEPS = {
    art: ['steam', 'trace'],     // lattes: steam the milk, then pour latte art
    shot: ['pull'],              // espresso, black coffee: pull the shot
    circles: ['circles'],        // pour-over, cold brew: pour in slow circles
    steep: ['steep'],            // tea: pull the bag at four minutes
    topping: ['pour', 'top'],    // cocoa, cider: pour to the line, then drop on the toppings
    tower: ['pour', 'spiral'],   // the whipped cream tower: pour, then pipe the cream in a spiral
    shake: ['pour', 'shake'],    // iced and fizzy drinks, shakes: pour, then shake it
  };
  /* hold-to-fill steps: the green zone, and what the button and gauge say */
  const HOLD = {
    steam: { zone: [62, 80], label: 'Hold to steam the milk', say: 'Steam the milk. Let go in the green: hot, not scalded.', loop: 'steam', speed: 50 },
    pull: { zone: [55, 74], label: 'Hold to pull the shot', say: 'Pull the shot. Let go in the green, before it turns bitter.', loop: 'pour', speed: 48 },
    pour: { zone: [70, 86], label: 'Hold to pour', say: 'Pour up to the line. Let go in the green.', loop: 'pour', speed: 52 },
  };
  /* latte art shapes, in the order you earn them */
  const SHAPES = {
    heart: { name: 'Heart', icon: '♥' }, leaf: { name: 'Leaf', icon: '🌿' }, moon: { name: 'Moon', icon: '🌙' },
    bat: { name: 'Bat', icon: '🦇' }, tentacle: { name: 'Tentacle', icon: '🐙' }, skull: { name: 'Skull', icon: '💀' },
  };

  /* ---------- the shapes, as paths in a -1..1 box, resampled to even points ---------- */
  function resample(pts, n = 120) {
    const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = d[d.length - 1], out = []; let j = 0;
    for (let k = 0; k < n; k++) {
      const at = total * k / (n - 1); while (j < d.length - 2 && d[j + 1] < at) j++;
      const t = (at - d[j]) / ((d[j + 1] - d[j]) || 1);
      out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t]);
    }
    return out;
  }
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  const PATHS = {
    heart: () => range(90, u => { const t = u * Math.PI * 2, s = Math.sin(t);
      return [16 * s * s * s / 18, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 18 + .05]; }),
    leaf: () => { const p = []; for (let i = 0; i <= 10; i++) { const u = i / 10, w = .62 * (1 - u * .72); p.push([i % 2 ? w : -w, .62 - u * 1.25]); } p.push([0, -.78], [0, .85]); return p; },
    moon: () => range(40, u => { const a = (.62 + u * 1.76) * Math.PI; return [.15 + .72 * Math.cos(a), .72 * Math.sin(a)]; })
      .concat(range(30, u => { const a = (1.32 - u * .64) * Math.PI; return [.52 + .55 * Math.cos(a), .62 * Math.sin(a)]; }).reverse().map(([x, y]) => [x, -y])),
    bat: () => { const L = [[0, -.12], [-.1, -.34], [-.14, -.12], [-.3, -.22], [-.62, -.36], [-.92, -.18], [-.72, -.06], [-.6, .1], [-.46, -.02], [-.32, .14], [-.16, .04], [0, .3]];
      return L.concat(L.slice(0, -1).reverse().map(([x, y]) => [-x, y])); },
    tentacle: () => range(80, u => { const t = u * 3.4 * Math.PI, r = .06 + u * .62; return [r * Math.cos(t) - .05, r * Math.sin(t) - .1]; }).concat([[.6, .55], [.35, .8]]),
    skull: () => range(50, u => { const a = (.85 + u * 1.3) * Math.PI; return [.62 * Math.cos(a), -.12 + .58 * Math.sin(a)]; })
      .concat([[.55, .18], [.38, .32], [.36, .62], [-.36, .62], [-.38, .32], [-.55, .18], [.62 * Math.cos(.85 * Math.PI), -.12 + .58 * Math.sin(.85 * Math.PI)]]),
    spiral: () => range(90, u => { const t = u * 4.2 * Math.PI, r = .8 * (1 - u * .9); return [r * Math.cos(t), r * Math.sin(t)]; }),
  };

  /* ---------- the cup art: optional files, checked once ---------- */
  const cupArt = {};
  ['mug', 'glass', 'teacup', 'shake'].forEach(k => { const im = new Image(); im.onload = () => { cupArt[k] = im; }; im.src = `art/cups/${k}.png`; });
  /* how big the inside of each cup is, as a share of the canvas (adjust once the art arrives) */
  const INNER = { mug: .3, glass: .33, teacup: .27, shake: .33 };

  let el = null, cv = null, g = null, raf = 0, opts = null, step = 0, scores = [], st = {}, W = 300;

  function run(o) {
    opts = o; step = 0; scores = []; st = {};
    el = document.createElement('div');
    el.className = 'brew';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Making a ' + o.drink.name);
    el.style.setProperty('--c', o.who.color || '#b7f52b');
    el.innerHTML = `<div class="brew-head"><div><small>For ${o.who.name}</small><h3>${o.drink.icon} ${o.drink.name}</h3></div>
        <button class="brew-skip" type="button" data-b="skip">Quick serve</button></div>
      <div class="brew-stage"><canvas width="300" height="300" aria-hidden="true"></canvas><div class="gauge" aria-hidden="true"><i class="zone"></i><i class="level"></i></div></div>
      <p class="brew-say" aria-live="polite"></p>
      <div class="brew-controls"></div>
      <ol class="brew-dots" aria-hidden="true">${STEPS[o.kind].map(() => '<li></li>').join('')}</ol>`;
    document.querySelector('.phone').appendChild(el);
    cv = el.querySelector('canvas'); g = cv.getContext('2d');
    const dpr = Math.min(3, window.devicePixelRatio || 1); W = 300; cv.width = W * dpr; cv.height = W * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    el.querySelector('[data-b=skip]').addEventListener('click', () => finish(true));
    fx('swish');
    begin();
    const loop = () => { draw(); raf = requestAnimationFrame(loop); }; loop();
  }
  function close() { cancelAnimationFrame(raf); Object.keys(HOLD).forEach(k => window.Sfx && Sfx.stop(HOLD[k].loop)); if (el) el.remove(); el = null; }

  const say = t => { el.querySelector('.brew-say').innerHTML = t; };
  const controls = h => { const c = el.querySelector('.brew-controls'); c.innerHTML = h; return c; };
  const stepName = () => STEPS[opts.kind][step];
  function dots() { el.querySelectorAll('.brew-dots li').forEach((d, i) => d.className = i < step ? 'done' : i === step ? 'on' : ''); }

  function begin() {
    dots(); el.classList.remove('gauge-on');
    const s = stepName();
    if (HOLD[s]) return holdStep(s);
    ({ trace: traceStep, spiral: traceStep, circles: circlesStep, steep: steepStep, top: topStep, shake: shakeStep })[s]();
  }
  function next(score) {
    scores.push(clamp(score, 0, 1));
    N.haptic(score > .75 ? 'medium' : 'light');
    step++;
    if (step >= STEPS[opts.kind].length) return finish(false);
    setTimeout(() => el && begin(), 450);
  }

  /* ---------- hold to fill: steam, pull, pour ---------- */
  function holdStep(s) {
    const H = HOLD[s]; st = { s, level: 0, holding: false, done: false };
    el.classList.add('gauge-on');
    const gz = el.querySelector('.gauge .zone'); gz.style.bottom = H.zone[0] + '%'; gz.style.height = (H.zone[1] - H.zone[0]) + '%';
    say(H.say);
    const c = controls(`<button class="btn primary hold" type="button">${H.label}</button>`), b = c.querySelector('button');
    /* the level comes from how long you've held, so a dropped frame never costs you */
    let t0 = 0, buzz = 0, over = 0;
    const levelNow = () => Math.min(100, (performance.now() - t0) / 1000 * H.speed);
    const tick = () => {
      if (!st.holding || st.done) return;
      st.level = levelNow();
      if (Math.floor(st.level / 10) > buzz) { buzz = Math.floor(st.level / 10); N.haptic('light'); }
      requestAnimationFrame(tick);
    };
    const press = e => { if (e) e.preventDefault(); if (st.done || st.holding) return; st.holding = true; t0 = performance.now(); buzz = 0; window.Sfx && Sfx.start(H.loop); over = setTimeout(release, 100 / H.speed * 1000); requestAnimationFrame(tick); };
    const release = () => {
      if (!st.holding || st.done) return; clearTimeout(over); st.level = levelNow(); st.holding = false; st.done = true; window.Sfx && Sfx.stop(H.loop);
      const [a, z] = H.zone, lv = st.level, off = lv < a ? a - lv : lv > z ? lv - z : 0;
      const score = st.level >= 100 ? 0 : 1 - off / 22;
      say(score >= .99 ? 'Just right.' : st.level >= 100 ? 'Whoops. Overflow.' : lv < a ? 'A little short.' : 'A little too far.');
      b.disabled = true; next(score);
    };
    b.addEventListener('pointerdown', press); ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, release));
    b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) press(e); });
    b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') release(); });
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.focus();
  }

  /* ---------- finger tracing: latte art, and the whipped cream spiral ---------- */
  function traceStep() {
    const spiral = stepName() === 'spiral';
    const shapes = spiral ? ['spiral'] : opts.shapes;
    st = { shape: shapes[0], pts: [], drawing: false, started: false, guide: null };
    const setGuide = () => { st.guide = resample(PATHS[st.shape]()); };
    setGuide();
    say(spiral ? 'Pipe the cream: trace the spiral, outside to the middle.' : 'Pour your latte art: trace the shape on the foam with your finger.');
    const c = controls(`${spiral ? '' : `<div class="shape-pick" role="group" aria-label="Latte art">${shapes.map(k => `<button type="button" class="chip${k === st.shape ? ' on' : ''}" data-s="${k}" aria-pressed="${k === st.shape}">${SHAPES[k].icon} ${SHAPES[k].name}</button>`).join('')}</div>`}
      <button class="btn primary" type="button" data-b="done" disabled>Done</button>`);
    c.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => {
      if (st.started) return; st.shape = b.dataset.s; setGuide(); N.haptic('light');
      c.querySelectorAll('[data-s]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    }));
    const done = c.querySelector('[data-b=done]');
    done.addEventListener('click', () => endTrace());
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
    st.down = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} st.drawing = true; if (!st.started) { st.started = true; c.querySelectorAll('[data-s]').forEach(x => x.disabled = x.dataset.s !== st.shape); } st.pts.push(null, pos(e)); window.Sfx && Sfx.start('pour'); done.disabled = false; };
    st.move = e => { if (!st.drawing) return; e.preventDefault(); const p = pos(e), q = st.pts[st.pts.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 2) st.pts.push(p); if (coverage() >= .93) endTrace(); };
    st.up = () => { if (!st.drawing) return; st.drawing = false; window.Sfx && Sfx.stop('pour'); };
    cv.addEventListener('pointerdown', st.down); cv.addEventListener('pointermove', st.move);
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, st.up));
  }
  const toCanvas = ([x, y]) => { const R = liquidR() * .78; return [W / 2 + x * R, W / 2 + y * R]; };
  const drawn = () => st.pts.filter(Boolean);
  function coverage() {
    const tol = liquidR() * .15, d = drawn(); if (!d.length) return 0;
    return st.guide.filter(gp => { const [gx, gy] = toCanvas(gp); return d.some(([x, y]) => (x - gx) ** 2 + (y - gy) ** 2 < tol * tol); }).length / st.guide.length;
  }
  function precision() {
    const tol = liquidR() * .17, d = drawn(); if (!d.length) return 0;
    const gs = st.guide.map(toCanvas);
    return d.filter(([x, y]) => gs.some(([gx, gy]) => (x - gx) ** 2 + (y - gy) ** 2 < tol * tol)).length / d.length;
  }
  function endTrace() {
    if (st.ended) return; st.ended = true; st.drawing = false; window.Sfx && Sfx.stop('pour');
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((ev, i) => cv.removeEventListener(ev, [st.down, st.move, st.up, st.up][i]));
    const score = clamp((coverage() * .65 + precision() * .35 - .2) / .68, 0, 1);
    opts.shapeUsed = st.shape === 'spiral' ? null : st.shape;
    el.querySelector('[data-b=done]').disabled = true;
    say(score > .8 ? 'Beautiful.' : score > .45 ? 'Not bad at all.' : 'Well. It\'s abstract.');
    next(score);
  }

  /* ---------- pour in circles: pour-over and cold brew ---------- */
  function circlesStep() {
    st = { pts: [], angle: 0, lastA: null, radii: [], t0: 0, ended: false };
    say('Pour in slow circles over the grounds. Three times round.');
    controls('<p class="brew-meter" aria-live="off"><b data-n>0</b> / 3</p>');
    const n = el.querySelector('[data-n]');
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; };
    st.down = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} st.drawing = true; st.lastA = null; if (!st.t0) st.t0 = performance.now(); window.Sfx && Sfx.start('pour'); };
    st.move = e => {
      if (!st.drawing || st.ended) return; e.preventDefault();
      const [x, y] = pos(e), dx = x - W / 2, dy = y - W / 2, a = Math.atan2(dy, dx);
      st.pts.push([x, y]); st.radii.push(Math.hypot(dx, dy));
      if (st.lastA != null) { let d = a - st.lastA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; st.angle += Math.abs(d); }
      st.lastA = a; const turns = Math.floor(st.angle / (2 * Math.PI)); n.textContent = Math.min(3, turns);
      if (st.angle >= 6 * Math.PI) end();
    };
    st.up = () => { st.drawing = false; window.Sfx && Sfx.stop('pour'); };
    const end = () => {
      st.ended = true; st.up();
      const r = st.radii, m = r.reduce((a, b) => a + b, 0) / r.length, sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / r.length);
      const R = liquidR(), even = 1 - clamp(sd / m - .08, 0, .5) * 2, inside = m > R * .25 && m < R * 1.05 ? 1 : .5;
      say(even * inside > .8 ? 'Smooth and even.' : 'A bit splashy.');
      next(even * inside);
    };
    cv.addEventListener('pointerdown', st.down); cv.addEventListener('pointermove', st.move);
    ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, st.up));
  }

  /* ---------- steep: pull the tea bag at four minutes ---------- */
  function steepStep() {
    st = { t: 0, ended: false, last: 0 };
    say('Four minutes. Exactly. Pull the bag when the timer says 4:00.');
    const c = controls('<p class="brew-meter steep-clock" aria-live="off" data-clock>0:00</p><button class="btn primary" type="button" data-b="pull">Pull the bag</button>');
    const clock = c.querySelector('[data-clock]'), b = c.querySelector('[data-b=pull]');
    const fmt = t => `${Math.floor(t)}:${String(Math.floor((t % 1) * 60)).padStart(2, '0')}`;
    const t0 = performance.now(), tNow = () => (performance.now() - t0) / 1000 * 1.25;
    const tick = () => { if (st.ended) return; st.t = tNow(); clock.textContent = fmt(st.t); if (st.t >= 6) return stop(); requestAnimationFrame(tick); };
    const stop = () => { if (st.ended) return; st.t = tNow(); st.ended = true; b.disabled = true; clock.textContent = fmt(Math.min(st.t, 6)); const off = Math.abs(st.t - 4);
      say(off < .12 ? 'Four minutes. Exactly.' : st.t < 4 ? 'A little weak.' : 'A little stewed.'); fx('plop'); next(1 - Math.max(0, off - .15) / 1.5); };
    b.addEventListener('click', stop); b.focus();
    requestAnimationFrame(tick);
  }

  /* ---------- toppings: tap to drop three ---------- */
  function topStep() {
    const what = opts.drink.id === 'cider' ? 'a cinnamon stick, then two cloves' : 'three marshmallows';
    st = { drops: [] };
    say(`Tap the cup to drop on ${what}.`);
    const c = controls('<button class="btn" type="button" data-b="drop">Drop one in</button>');
    const drop = (x, y) => { if (st.drops.length >= 3) return; const R = liquidR() * .6; st.drops.push([x ?? W / 2 + (Math.random() - .5) * R, y ?? W / 2 + (Math.random() - .5) * R]); fx('plop'); N.haptic('light'); if (st.drops.length === 3) { st.ended = true; cv.removeEventListener('pointerdown', st.down); setTimeout(() => next(1), 250); } };
    st.down = e => { const r = cv.getBoundingClientRect(); drop((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height); };
    cv.addEventListener('pointerdown', st.down);
    c.querySelector('[data-b=drop]').addEventListener('click', () => drop());
  }

  /* ---------- shake: swipe back and forth ---------- */
  function shakeStep() {
    st = { n: 0, dir: 0, lastX: null, anchor: null, t0: 0, ended: false, jolt: 0 };
    say('Shake it! Swipe back and forth across the cup, fast.');
    const c = controls('<p class="brew-meter" aria-live="off"><b data-n>0</b> / 8</p><button class="btn" type="button" data-b="shake">Shake</button>');
    const n = c.querySelector('[data-n]');
    const bump = () => { st.n++; st.jolt = st.n % 2 ? 1 : -1; n.textContent = Math.min(8, st.n); fx('rattle'); N.haptic('light'); if (!st.t0) st.t0 = performance.now(); if (st.n >= 8) end(); };
    const end = () => { if (st.ended) return; st.ended = true; const secs = (performance.now() - st.t0) / 1000; say(secs < 3 ? 'Ice cold.' : 'Shaken. Eventually.'); next(1 - clamp(secs - 3, 0, 4) / 5); };
    st.down = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} st.anchor = e.clientX; st.dir = 0; };
    st.move = e => { if (st.anchor == null || st.ended) return; const dx = e.clientX - st.anchor, d = Math.sign(dx); if (Math.abs(dx) > 18 && d !== st.dir) { st.dir = d; st.anchor = e.clientX; bump(); } };
    st.up = () => { st.anchor = null; };
    cv.addEventListener('pointerdown', st.down); cv.addEventListener('pointermove', st.move); ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, st.up));
    c.querySelector('[data-b=shake]').addEventListener('click', bump);
  }

  /* ---------- the finish ---------- */
  function finish(skipped) {
    const score = skipped ? .6 : scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length);
    const quality = skipped ? 'good' : score >= .78 ? 'perfect' : score >= .45 ? 'good' : 'messy';
    st = Object.assign(st, { result: quality, guide: null, holding: false }); step = STEPS[opts.kind].length; dots(); el.classList.remove('gauge-on');
    const shape = skipped ? null : opts.shapeUsed || null;
    if (skipped) { close(); return opts.onDone({ quality, score, shape, skipped: true }); }
    el.classList.add('brew-done', 'q-' + quality);
    fx(quality === 'perfect' ? 'sparkle' : quality === 'messy' ? 'oops' : 'clink');
    N.haptic(quality === 'perfect' ? 'heavy' : 'medium');
    say(`<b class="brew-q">${{ perfect: 'Perfect!', good: 'Good', messy: 'Messy' }[quality]}</b>${quality === 'perfect' ? ' <span aria-hidden="true">✦✦✦</span>' : quality === 'good' ? ' <span aria-hidden="true">✦✦</span>' : ''}`);
    const c = controls(`<button class="btn primary" type="button" data-b="serve">Serve it →</button>`), b = c.querySelector('button');
    el.querySelector('[data-b=skip]').hidden = true;
    b.addEventListener('click', () => { fx('clink'); close(); opts.onDone({ quality, score, shape }); });
    b.focus();
  }

  /* ---------- drawing ---------- */
  /* the cup art's inside circle is a quarter of the picture's width; the code-drawn cups are roomier */
  const ART_INNER = { mug: .25, glass: .25, teacup: .25, shake: .255 };
  /* each picture has empty space around the cup: zoom in as far as its widest part (the mug's handle, the straw) allows */
  const ART_ZOOM = { mug: 1.02, glass: 1.4, teacup: 1.16, shake: 1.13 };
  const liquidR = () => W * (cupArt[opts.cup] ? ART_INNER[opts.cup] * ART_ZOOM[opts.cup] : INNER[opts.cup] || .3);
  function drawCup() {
    const cx = W / 2, cy = W / 2, R = liquidR(), art = cupArt[opts.cup];
    g.clearRect(0, 0, W, W);
    if (art) { const s = W * ART_ZOOM[opts.cup]; g.drawImage(art, (W - s) / 2, (W - s) / 2, s, s); return; }
    g.lineWidth = 5; g.strokeStyle = '#000';
    if (opts.cup === 'teacup') { g.fillStyle = '#7136b5'; circle(cx, cy, R * 1.65); g.fill(); g.stroke(); g.fillStyle = '#ff792b'; circle(cx, cy, R * 1.65); g.lineWidth = 9; g.strokeStyle = '#ff792b'; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#000'; circle(cx, cy, R * 1.72); g.stroke(); }
    if (opts.cup === 'mug' || opts.cup === 'teacup') { g.fillStyle = '#f3e6cf'; g.beginPath(); g.ellipse(cx + R * 1.38, cy, R * .42, R * .3, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = opts.cup === 'teacup' ? '#7136b5' : '#35214f'; g.beginPath(); g.ellipse(cx + R * 1.4, cy, R * .2, R * .12, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
    const rim = opts.cup === 'glass' || opts.cup === 'shake' ? '#e9f6ff' : '#f3e6cf';
    g.fillStyle = rim; circle(cx, cy, R * 1.22); g.fill(); g.stroke();
    if (opts.cup === 'mug') { g.strokeStyle = '#7136b5'; g.lineWidth = 6; circle(cx, cy, R * 1.12); g.stroke(); g.strokeStyle = '#000'; g.lineWidth = 5; }
    if (opts.cup === 'shake') { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 1.05); g.lineTo(cx + Math.cos(a) * R * 1.22, cy + Math.sin(a) * R * 1.22); g.lineWidth = 2; g.stroke(); } g.lineWidth = 5; }
    g.fillStyle = '#3a2418'; circle(cx, cy, R); g.fill(); g.stroke();
  }
  function circle(x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
  function draw() {
    if (!el) return;
    const cx = W / 2, cy = W / 2, R = liquidR(), s = stepName(), H = HOLD[s];
    g.save();
    if (s === 'shake' && st.jolt) { g.translate(st.jolt * 6, 0); st.jolt *= .8; if (Math.abs(st.jolt) < .05) st.jolt = 0; }
    drawCup();
    g.save(); circle(cx, cy, R - 2.5); g.clip();
    /* the liquid: how full it is depends on the step */
    const level = H ? st.level / 100 : 1;
    const full = s === 'pour' ? clamp(level * 1.15, 0, 1) : (step > 0 || !['pour'].includes(STEPS[opts.kind][0])) ? 1 : 0;
    if (s === 'pour' || full) {
      g.fillStyle = opts.color; circle(cx, cy, R * (s === 'pour' ? .15 + .85 * full : 1)); g.fill();
    }
    /* foam on lattes and shakes */
    if (opts.foam && (s === 'trace' || s === 'shake' || st.result) && opts.kind !== 'tower') {
      const grd = g.createRadialGradient(cx, cy, R * .2, cx, cy, R); grd.addColorStop(0, opts.foam); grd.addColorStop(1, opts.color);
      g.fillStyle = grd; circle(cx, cy, R); g.fill();
    }
    if (s === 'steam' || s === 'pull') { /* the milk warming, or the shot darkening */
      g.fillStyle = s === 'steam' ? `rgba(255,248,236,${.15 + level * .55})` : `rgba(20,8,2,${level * .5})`; circle(cx, cy, R); g.fill();
      if (st.holding && s === 'steam') for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.18)'; circle(cx + (Math.random() - .5) * R, cy + (Math.random() - .5) * R, R * (.1 + Math.random() * .2)); g.fill(); }
    }
    if (s === 'steep') { const k = clamp(st.t / 6, 0, 1); g.fillStyle = `rgba(90,40,8,${.15 + k * .7})`; circle(cx, cy, R); g.fill();
      if (!st.ended) { g.fillStyle = '#f3e6cf'; g.strokeStyle = '#000'; g.lineWidth = 3; g.fillRect(cx - 18, cy - 22, 36, 40); g.strokeRect(cx - 18, cy - 22, 36, 40); } }
    /* tracing: the guide, then the milk you've poured */
    if ((s === 'trace' || s === 'spiral') && st.guide && !st.ended) {
      g.setLineDash([2, 9]); g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.55)';
      g.beginPath(); st.guide.forEach((p, i) => { const [x, y] = toCanvas(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
    }
    if ((s === 'trace' || s === 'spiral' || st.result) && st.pts) strokes(st.pts, s === 'spiral' || opts.kind === 'tower' ? '#fffaf0' : '#fbf1de', R * (opts.kind === 'tower' ? .2 : .11));
    if (s === 'circles' && st.pts) { g.strokeStyle = 'rgba(190,120,60,.55)'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); st.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    if (st.drops) st.drops.forEach(([x, y], i) => { g.fillStyle = opts.drink.id === 'cider' ? (i ? '#5a2c10' : '#8b4a1c') : '#fffaf2'; g.strokeStyle = '#000'; g.lineWidth = 2.5;
      if (opts.drink.id === 'cider' && !i) { g.save(); g.translate(x, y); g.rotate(-.6); g.fillRect(-R * .5, -7, R, 14); g.strokeRect(-R * .5, -7, R, 14); g.restore(); } else { g.beginPath(); g.roundRect ? g.roundRect(x - 13, y - 11, 26, 22, 7) : g.rect(x - 13, y - 11, 26, 22); g.fill(); g.stroke(); } });
    g.restore(); g.restore();
    /* the gauge beside the cup */
    if (H) el.querySelector('.gauge .level').style.height = st.level + '%';
  }
  function strokes(pts, color, w) {
    g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 4;
    g.beginPath(); let pen = false;
    pts.forEach(p => { if (!p) { pen = false; return; } pen ? g.lineTo(p[0], p[1]) : (g.moveTo(p[0], p[1]), pen = true); });
    g.stroke(); g.shadowBlur = 0;
    pts.forEach((p, i) => { if (p && !pts[i - 1] && !pts[i + 1]) { g.fillStyle = color; circle(p[0], p[1], w / 2); g.fill(); } });
  }

  return { run, SHAPES, STEPS, open: () => !!el, scores: () => scores.slice() }; // scores: for testing
})();
