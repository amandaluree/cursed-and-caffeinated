# How Cursed & Caffeinated is built

A blueprint you can copy for the next game. It describes the real structure of this repo: what each piece does, why it's done that way, and what to change for a new game.

**The idea in one line:** a plain HTML/CSS/JavaScript web game, with no framework and no bundler, wrapped as an iPhone app by Capacitor and built in the cloud by Codemagic. You never need a Mac.

---

## 1. The layers

```
┌─────────────────────────────────────────────────────────────┐
│  The writing       data.js        every word, every number   │
├─────────────────────────────────────────────────────────────┤
│  The engine        game.js        state, rules, screens      │
│  Mini-game         brew.js        canvas drink-making        │
│  Sound             music.js       live Web Audio score       │
│                    sfx.js         live Web Audio effects     │
│  Look              style.css      one phone-shaped column    │
├─────────────────────────────────────────────────────────────┤
│  Phone bridge      native.js      haptics, status bar, saves │
├─────────────────────────────────────────────────────────────┤
│  Wrapper           Capacitor 9    web page → iOS app         │
│  Build             Codemagic      cloud Mac → TestFlight     │
└─────────────────────────────────────────────────────────────┘
```

The most important rule: **the writing and the engine are separate files.** data.js holds no logic beyond tiny helpers, and game.js holds no story text. That one choice is what made everything else possible: the editor round-trip through Google Docs, the replay "cases", the content checks, and swapping in a new story.

---

## 2. Files

| File | Lines | Job |
|---|---|---|
| `index.html` | 24 | One page: a `.phone` box holding `#toast`, `#screen` and a mute button. It loads the scripts in order: native, music, sfx, data, brew, game. |
| `data.js` | ~1900 | `window.LC = {...}`: the cast, drinks, rules, facts, scenes, endings, festivals, events and cases. Its top comment documents the `need`/`give` language. |
| `game.js` | ~1400 | The engine, in one IIFE. It holds the state `S`, the save/load code, the `need`/`give` logic, `render()`, `paint()` and the tap handlers. |
| `brew.js` | ~340 | `Brew.run({...}) → onDone({quality})`: a self-contained canvas mini-game. |
| `music.js` | ~220 | `Music.mood('main' \| 'midnight' \| 'love')`. The score is synthesized live, so there are no audio files or licences to worry about. |
| `sfx.js` | ~90 | `Sfx.play('bell')`, also synthesized. It is kept separate from the music so each has its own on/off switch. |
| `native.js` | ~60 | `window.Native`: haptics, the status bar, and the save mirror (section 6). In a browser every call does nothing. |
| `style.css` | ~690 | CSS variables for the palette and fonts, a max-480px phone column, and safe-area padding. |
| `scripts/` | | build, local server, art compression, App Store screenshots, and the script export to Google Docs. |
| `art/`, `fonts/` | | Art that is optional: the game falls back to an emoji or a colour until a file exists. |
| `CAST.md`, `CREATIVE_BRIEF.md`, `ART_PROMPTS.md` | | The story bible, the art direction, and copy-paste image prompts. |
| `codemagic.yaml`, `capacitor.config.json`, `ios/` | | The app wrapper and the cloud build. |

There is no `src/` folder, no npm packages in the game itself, and no build step during development: you edit a file and reload the page.

---

## 3. The writing: data.js

### One global object
```js
window.LC = (() => { const LC = {}; LC.TOWN = 'Fogbottom'; LC.VISITORS = [...]; ... return LC; })();
```
Each feature gets its own top-level key, such as `LC.VISITORS`, `LC.DRINKS`, `LC.RULES`, `LC.FACTS`, `LC.SCENES`, `LC.FINALE`, `LC.FESTIVALS`, `LC.STORM`, `LC.MEETING`, `LC.MARKET`, `LC.CASES` and `LC.PROFILES`. A new feature means a new key plus the engine code that reads it.

### The story language: `need` and `give`
Everything the player learns is a **token**. Lines *give* tokens, and choices *need* them:

| Token | Meaning |
|---|---|
| `rule:x` | You hear rule x. It goes in the journal, unproven. |
| `prove:x` | Rule x is stamped TRUE or RUMOR. |
| `fact:x` | You learn a fact; `FACTS[x]` is how the journal words it. |
| `love+1` | The person you're with gains a heart (capped at one a night). |
| `known:x` | You know x's favourite drink. |
| `night:n` (need only) | From night n onwards. |
| `asked:id.q` (need only) | You've asked that question. |
| `!token` (need only) | Not yet. |

```js
{ id: 'clock', label: 'Tell her you heard the clock strike thirteen',
  need: ['proven:clock13'], give: ['fact:agathaClock'], text: `…` }
```
The engine has exactly two functions for this: `has(token)` and `apply(gives)`. The whole mystery, every romance, and every unlock is data on top of them. **This is the part to reuse first.** It works for any game built from "talk to people, learn things, unlock things".

### Text conventions
- `{name}` and `{day}` are filled in by `fill()`. The festival text also uses `{who}`, `{She}`, `{s}` and `{hers}` for whoever you're with.
- A blank line starts a new paragraph, and `<em>` makes italics.
- New prose goes in backtick strings, so quotes and apostrophes need no escaping.
- Content-level markers such as `{cut}`/`{resume}` (the Steamy/Tasteful setting) are plain paragraphs, which the engine either drops or honours.

### Variants without copying text: patches
`LC.CASES` holds the replay months. Each case is a list of `[path, value]` patches applied over a deep copy of the original data:
```js
['FACTS.joDoor', 'Jo stopped dead in the café doorway…'],                       // set
['VISITORS.dot.asks.clock.text', { swap: ['old words', 'new words'] }],        // replace inside text
['VISITORS.agatha.asks.+', { id: 'then', … }],                                 // append
['PROFILES.agatha.3.#1', '…'],                                                 // array index
```
Before applying a case, `useCase()` in game.js restores every touched key from `BASE`, a snapshot taken at startup. A `swap` whose old text has disappeared fails loudly in the console, so a later rewrite can't silently break a case. `LC.SHARED_SWAPS` uses the same idea for per-character wording, such as Tess signing or Isla in her wheelchair.

---

## 4. The engine: game.js

### State
- **`S`** is the run: everything about the current month. It has `loop` (the night number), `rules`, `facts`, `keeps` (hearts), `known`, `met`, `diary`, `screen`, `night` (tonight's scratch state, reset by `freshNight()`), and more.
- **`player`** is the name, pronouns and look. It's kept apart from `S` so a new month keeps them.
- Every change mutates `S`, calls `save()`, then calls `render()`.

### Screens: one render function, one router
- `render()` reads `S.screen` and builds an HTML string for that screen.
- `paint(html, key)` puts the string into `#screen`. It keeps the scroll position if `key` is unchanged, picks the music mood, and plays one-shot animations from flags such as `striking` and `popHeart`.
- There's no virtual DOM or component library, and at this size you don't need one.

### Taps: one listener
```js
$screen.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (el && !el.disabled && A[el.dataset.act]) A[el.dataset.act](el);
});
```
Buttons say `data-act="serve" data-id="chai"`, and every action lives in one object, `A`. Swipes reuse the same actions: an element with `.swipe` and `data-prev`/`data-next` names the action to run.

### Reusable UI pieces (carried over from Kiss Me, Killer)
- **Toast queue:** `toast(msg)`.
- **Bottom sheets:** the drink menu and the questions.
- **Card stack:** a conversation you can swipe back through.
- **HUD:** the day, music and Rules buttons.
- **Portraits:** art or a coloured sigil.
- **`icon(name, fallback)`:** a custom emoji PNG if it exists, a system emoji if not.

### Saves (all in localStorage, each key versioned)
| Key | What |
|---|---|
| `lc-save-v1` | the current run `S` (with `S.v = 3` inside, for migrations) |
| `lc-player-v1` | name, pronouns, look |
| `lc-endings-v1` | endings found, ever |
| `lc-book-v1` | the scrapbook: everything found across all runs |
| `lc-cases-v1` | which cases are solved |
| `lc-gate-v1` | nights played today (the two-nights-a-day gate) |
| `lc-music-v1`, `lc-sfx-v1`, `lc-spice-v1`, `lc-quick-v1`, `lc-brew-v1` | settings and small counters |

Keep **one prefix for every key**: native.js mirrors exactly the keys that start with `lc-`. Keep **run state separate from forever state**, so starting a new month never erases the scrapbook or endings.

### Debugging
`window.LCDebug` in the browser console offers `state()`, `render()`, `case('jo')` and `gate(0)`. Use it to jump to any situation without replaying.

---

## 5. Sound with no files

`music.js` and `sfx.js` build every sound from Web Audio oscillators and noise. This means no licensing, no downloads, and a tiny app. Two iPhone rules:
- Audio can only start from a tap. Both modules create their `AudioContext` lazily, on the first tap.
- Music is **off** until the player turns it on. Effects are on; while the music is off they use the ambient audio session, so the silent switch mutes them.

`TRACKS` in music.js is ready for recorded MP3s if you ever want them.

---

## 6. The phone bridge: native.js

`window.Native` is the only place the game touches Capacitor. In a browser `isNative` is false and everything does nothing, so the same files run in both.

**The save mirror matters.** iOS can wipe a WebView's localStorage when the phone runs low on storage. native.js wraps `localStorage.setItem` and `removeItem` and mirrors every `lc-` key into Capacitor Preferences (UserDefaults, which iOS leaves alone). On launch it copies back anything missing and reloads once. The game itself still only uses localStorage. Copy this file as it is for any new game, and change only the prefix.

Purchases (RevenueCat) would go here too, the way Swoonfolk does it.

---

## 7. Build and ship

```
edit files ──► node scripts/serve.mjs  (browser at phone size, localhost:5174)
          └──► git push ──► Codemagic:
                 npm ci
                 npm run sync      = scripts/build.mjs copies the game into www/, then `npx cap sync` copies www/ into ios/
                 xcode-project use-profiles
                 build number = latest TestFlight build + 1
                 build the IPA ──► upload to App Store Connect / TestFlight
```

- `scripts/build.mjs` has two lists, `FILES` and `DIRS`. **A new top-level file must be added to `FILES`**, or the app won't have it.
- `www/` is generated and ignored by git, but `ios/` is committed.
- `capacitor.config.json` holds `appId` (the bundle id), `appName` (the short home-screen name, since iOS truncates long ones), `webDir: "www"`, and the splash colour.
- `codemagic.yaml` installs Node 24 itself, with retries, because Capacitor 9's CLI needs it. It reads the next build number from TestFlight, so you never bump it by hand. The App Store Connect API key is one shared Codemagic integration across your games.

### Icons and store assets
- `resources/icon.png` is 1024×1024 with **no transparency** (Apple rejects an alpha channel). Run `npm run icons` to generate every size.
- `scripts/app-store-shots.mjs` drives headless Chrome at exact App Store sizes (6.9" and 6.3") and sets up each screen by script.
- `scripts/compress-art.ps1` turns ChatGPT PNGs into app-sized JPGs, and `scripts/shrink-emoji.ps1` makes small transparent PNG emoji.

---

## 8. The writing pipeline (editor round-trip)

1. `scripts/export-scripts.js` builds one HTML file per character from data.js. Every line sits under a small grey **tag** (`greet.first`, `break.4.text`, `asks.chat.text`…).
2. The HTML is uploaded as Google Docs, one per character, plus Festivals and Events.
3. The editor changes the prose and leaves the tags alone.
4. Each tag maps straight back to a field in data.js, so edits merge mechanically.

Two rules made this safe:
- **Update docs by inserting, never by regenerating.** Once someone is editing, new content is appended, and an existing paragraph is only changed if it still matches the old game text word for word.
- **Tags are paths.** `case.asks.then.text` in Agatha's doc means the `then` ask that the case patches into Agatha's entry.

---

## 9. Design patterns worth keeping

- **Art is optional everywhere.** Every portrait, place and emoji has a coded fallback, so the game is playable from day one and art drops in later by filename.
- **Calendar-driven content.** The festival depends on the real month (`new Date().getMonth()`), while story days use the game's own calendar (`LC.DAYS`).
- **Pacing gates.** You get one heart a night, scenes unlock by heart level, and new players get two nights per real day (`lc-gate-v1`). Each is a one-line check on the data.
- **A hint system from state.** `hunch()` returns the furthest step you've reached, so the player always knows what to try next.
- **Accessibility built in.** It uses the Atkinson Hyperlegible body font, `aria-label`s on icon buttons, respects reduced motion, and avoids colour-only meaning. Players can type their own pronouns.
- **Content checks in node.** Because data.js is just `window.LC = …`, any script can do `global.window = {}; require('./data.js')` and check the story. Useful checks: every `need` has a matching `give`, every case's cure rule can be taught, every `swap` still finds its text.

---

## 10. Starting the next game from this

1. **Copy the repo**, then delete `art/`, `appstore/`, `www/` and `node_modules/`.
2. **Rename:**
   - `appId` and `appName` in `capacitor.config.json`, and the bundle id in `codemagic.yaml` and the Xcode project.
   - `package.json` `name`.
   - The `lc-` key prefix in game.js, music.js, sfx.js and native.js. A new prefix keeps saves from colliding with this game's.
   - `<title>`, `theme-color` and the colours in style.css's `:root`.
3. **Keep as is:** native.js, music.js and sfx.js (write new songs in their `C` tables), the toast, sheet, card-stack and paint code in game.js, the tap and swipe wiring, scripts/, and codemagic.yaml.
4. **Replace:** all of data.js. Start from the `need`/`give` language, decide your tokens, then write `VISITORS` (or whatever your people, places or cards are).
5. **Trim game.js** down to the screens you need. Most screens are one `if (scr === '…')` block in `render()` plus a few `A.*` actions.
6. **Write the bible first:** `CAST.md` (story) and `CREATIVE_BRIEF.md` plus `ART_PROMPTS.md` (art) before the code. They're what kept 18 characters consistent here.
7. **First build:**
   - Create the app in App Store Connect, paste its Apple ID into `codemagic.yaml`, and add `resources/icon.png` (no alpha).
   - Run `npm install`, then `npm run icons`, then push.
   - In Codemagic, connect the repo and run **iOS → TestFlight**.

### Gotchas this project already hit
- iOS can wipe localStorage, which is what the Preferences mirror in native.js is for.
- Web Audio needs a tap before it will play.
- Fonts: Luckiest Guy has no accented letters, so style.css fills them in from Lilita One with a `unicode-range` rule. Check any display font against your cast's names.
- A file missing from `FILES` in build.mjs works in the browser but is missing in the app.
- Capacitor 9 needs Node 24 or newer, both locally and in Codemagic.
- `appName` longer than about 12 characters gets cut off under the icon.
