/* Cursed & Caffeinated: sound effects. Synthesized live with Web Audio, like the music, so there are no files.
   On by default, separate from the music. Uses the "ambient" audio session when the music is off, so the
   iPhone's silent switch silences them. Every sound starts from a tap, which iOS needs to allow audio. */
window.Sfx = (() => {
  'use strict';
  const KEY = 'lc-sfx-v1';
  let on = localStorage.getItem(KEY) !== 'off';
  let ctx = null, out = null, noiseBuf = null;
  const loops = {}; // sounds that run while you hold: steam, pour

  function wake() {
    if (!on) return false;
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        out = ctx.createGain(); out.gain.value = .55; out.connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== 'running') ctx.resume();
      return true;
    } catch (e) { return false; }
  }
  const now = () => ctx.currentTime;
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(type, f, t, a, peak, d, f2) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    env(g, t, a, peak, d); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + .05);
  }
  function noise(t, dur, filter, freq, q, peak, a = .01) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = filter; f.frequency.value = freq; f.Q.value = q;
    env(g, t, a, peak, dur); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + a + dur + .05);
  }

  const SOUNDS = {
    /* the bell over the café door: two little brass dings */
    bell() { const t = now(); [[1568, 0], [1976, .13]].forEach(([f, dt]) => { tone('sine', f, t + dt, .004, .22, 1.1); tone('sine', f * 2.76, t + dt, .004, .05, .5); }); },
    /* a cup set down on the counter */
    clink() { const t = now(); tone('sine', 2637, t, .002, .18, .25); tone('sine', 3951, t + .002, .002, .08, .18); noise(t, .05, 'highpass', 5000, .7, .08, .002); },
    /* sugar in the tip jar: two bright little coin pings */
    coin() { const t = now(); tone('square', 1976, t, .002, .05, .07); tone('square', 2637, t + .075, .002, .05, .28); },
    /* a heart pops in */
    pop() { const t = now(); tone('sine', 520, t, .005, .25, .16, 1100); tone('triangle', 1320, t + .06, .004, .08, .2); },
    /* a perfect drink: a little rising sparkle */
    sparkle() { const t = now(); [1319, 1568, 2093, 2637].forEach((f, i) => tone('sine', f, t + i * .07, .003, .09, .35)); },
    /* a messy one: a sad little slide down */
    oops() { const t = now(); tone('triangle', 420, t, .01, .12, .35, 200); },
    /* the rubber stamp on a rule */
    stamp() { const t = now(); tone('sine', 140, t, .003, .5, .18, 60); noise(t, .08, 'lowpass', 900, .8, .25, .002); },
    /* the clock strikes thirteen: a deep, rough gong */
    gong() { const t = now(); [[55, .5], [110, .28], [151.8, .2], [246.4, .1]].forEach(([f, a]) => tone('sine', f, t, .01, a, 4.5)); noise(t, .4, 'lowpass', 300, 1, .15, .005); },
    /* a page or a card */
    swish() { const t = now(); noise(t, .16, 'bandpass', 2400, 1.2, .08, .03); },
    /* tap to drop a marshmallow or a cinnamon stick */
    plop() { const t = now(); tone('sine', 300, t, .004, .25, .12, 140); },
    /* shaking a drink: ice rattling */
    /* the storm night: a crack, then a long low rumble */
    thunder() { const t = now(); noise(t, .12, 'highpass', 1800, .7, .18, .002); noise(t + .05, 2.6, 'lowpass', 160, .9, .55, .25); noise(t + .4, 1.8, 'lowpass', 90, 1, .4, .3); },
    rattle() { const t = now(); for (let i = 0; i < 5; i++) noise(t + i * .03, .03, 'bandpass', 3000 + Math.random() * 3000, 4, .1, .002); },
  };

  /* held sounds: steam is a hiss, a pour is a soft gurgle */
  function startLoop(name) {
    if (!wake() || loops[name]) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true;
    if (name === 'steam') { f.type = 'highpass'; f.frequency.value = 3200; f.Q.value = .5; }
    else { f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 1.4; const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 9; lg.gain.value = 300; l.connect(lg).connect(f.frequency); l.start(); s.onended = () => l.stop(); }
    g.gain.setValueAtTime(.0001, now()); g.gain.exponentialRampToValueAtTime(name === 'steam' ? .12 : .22, now() + .12);
    s.connect(f).connect(g).connect(out); s.start();
    loops[name] = { s, g };
  }
  function stopLoop(name) {
    const l = loops[name]; if (!l) return; delete loops[name];
    try { l.g.gain.cancelScheduledValues(now()); l.g.gain.setValueAtTime(l.g.gain.value, now()); l.g.gain.exponentialRampToValueAtTime(.0001, now() + .15); l.s.stop(now() + .2); } catch (e) {}
  }

  return {
    play(name) { if (SOUNDS[name] && wake()) try { SOUNDS[name](); } catch (e) {} },
    start: startLoop,
    stop: stopLoop,
    on: () => on,
    toggle() { on = !on; localStorage.setItem(KEY, on ? 'on' : 'off'); if (!on) Object.keys(loops).forEach(stopLoop); else SOUNDS.clink && this.play('clink'); return on; },
  };
})();
