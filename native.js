/* Cursed & Caffeinated native bridge (same pattern as Kiss Me, Killer and Swoonfolk).
   Inside the iOS / Android app (Capacitor) this talks to the phone; in a browser every call is a no-op.
   Purchases (RevenueCat) can be added here later, exactly as in Swoonfolk's native.js. */
(() => {
  'use strict';
  const Cap = window.Capacitor;
  const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const P = isNative ? Cap.Plugins : {};
  window.Native = {
    isNative,
    platform: isNative ? Cap.getPlatform() : 'web',
    haptic(style) {
      if (P.Haptics) P.Haptics.impact({ style: String(style || 'light').toUpperCase() }).catch(() => {});
    },
  };
  if (P.StatusBar) P.StatusBar.setStyle({ style: 'DARK' }).catch(() => {});

  /* Saves. The game reads and writes localStorage as before, but iOS may wipe a WebView's localStorage
     when the phone runs low on space, so every 'lc-' key is also kept in Capacitor Preferences
     (UserDefaults on iOS), which iOS leaves alone. On launch, anything missing from localStorage is
     copied back from Preferences and the page reloads once so the game starts from the restored save. */
  const Prefs = P.Preferences;
  if (!Prefs) return;
  const OURS = k => typeof k === 'string' && k.startsWith('lc-');
  const ls = window.localStorage, proto = Storage.prototype, set = proto.setItem, remove = proto.removeItem;
  // what localStorage held before the game started; the restore below must not trust anything written after
  const had = new Set();
  for (let i = 0; i < ls.length; i++) if (OURS(ls.key(i))) had.add(ls.key(i));
  let ready = false; // no mirroring until the restore has read Preferences, so a fresh default can't overwrite a kept save
  proto.setItem = function (k, v) {
    set.call(this, k, v);
    if (ready && this === ls && OURS(k)) Prefs.set({ key: k, value: String(v) }).catch(() => {});
  };
  proto.removeItem = function (k) {
    remove.call(this, k);
    if (ready && this === ls && OURS(k)) Prefs.remove({ key: k }).catch(() => {});
  };
  (async () => {
    let restored = 0;
    try {
      const { keys } = await Prefs.keys();
      for (const k of keys.filter(OURS)) {
        if (had.has(k)) continue;
        const { value } = await Prefs.get({ key: k });
        if (value !== null) { set.call(ls, k, value); restored++; }
      }
      // copy everything up, so saves made before this update (or while a write failed) are kept too
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (OURS(k)) await Prefs.set({ key: k, value: ls.getItem(k) });
      }
    } catch (e) { /* keep playing on localStorage alone */ }
    ready = true;
    try {
      if (restored && !sessionStorage.getItem('lc-restored')) {
        sessionStorage.setItem('lc-restored', '1');
        location.reload();
      }
    } catch (e) { /* keep playing on localStorage alone */ }
  })();
})();
