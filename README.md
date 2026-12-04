# Cursed & Caffeinated

*One night. Five monsters. It keeps happening.*

A sapphic monster time-loop mystery for iPhone (and Android), in the spirit of the *Rules for Sapphic Monsters* books: book-fair horror for grown-ups. Built the same way as Kiss Me, Killer and Swoonfolk: a plain web game wrapped with Capacitor 9 and built in the cloud by Codemagic, so no Mac is needed.

## The game

- You work the night shift at **The Last Drop**, the only café in Fogbottom open after dark. It's Friday the 13th, and at midnight the clock strikes **thirteen** and the night starts over. You remember. Almost nobody else does.
- **Five regulars**, one an hour (6 to 10 PM): Dot (mummy), Bea (gargoyle), Agatha (witch), Nova (banshee), Marigold (swamp creature). Serve each a drink (their favourite gets you better gossip) and ask one question.
- **Rules.** Monster rules go in your Rules journal, then get stamped **TRUE** or **RUMOR** as you prove them. A "hunch" always says what to try next.
- **Your break, at 11 PM:** the clock tower (Bea), the radio booth (Nova), or, once you have a reason, Agatha's bait shop.
- **Hearts.** Bea forgets you every midnight, so she has to be won over every night. Nova remembers every loop.
- **Three endings:** Bea, Nova, or the whole town. The quickest finish takes 3 nights.

## Files

| File | What's in it |
|---|---|
| `data.js` | All the writing: regulars, drinks, rules, scenes, endings. Edit text here. The comment at the top explains `need` / `give`. |
| `game.js` | Game engine and screens (reuses the Kiss Me, Killer card stack, sheets, toasts and paint() router). |
| `style.css` | The look: slime green, bruise purple, pumpkin orange, paperback cream. |
| `music.js` | Live Web Audio score: café, midnight, love. Same synth as Kiss Me, Killer, new songs. |
| `native.js` | Phone bridge (haptics, status bar). |
| `CAST.md` | The cast bible: all eleven love interests, the side characters, the schedule and the midnight mystery. |
| `ART_PROMPTS.md` | Copy-paste ChatGPT prompts for every image: app icon, title, portraits, places and custom emoji. |
| `art/` | Drop art in here and it appears: `art/title.jpg`, `art/regulars/<name>.jpg`, `art/places/<name>.jpg`, `art/emoji/<name>.png`. Until a file exists the game shows an emoji or a plain color. |
| `scripts/compress-art.ps1`, `scripts/shrink-emoji.ps1` | Shrink ChatGPT images for the app (JPG for pictures, transparent PNG for emoji). |

To test in a browser: `node scripts/serve.mjs`, then open http://localhost:5174 at phone size. `LCDebug.state()` in the console shows the save.

## Getting it onto TestFlight

1. `npm install`, then `npx cap add ios` (and `npx cap add android`) to create the native projects.
2. Put a 1024×1024 icon at `resources/icon.png`, then run `npm run icons`.
3. In App Store Connect, create the app named **Cursed & Caffeinated** (subtitle: *Sapphic Monster Dating Sim*) with bundle id `com.cursedandcaffeinated.app`, and paste its Apple ID into `codemagic.yaml`. (Under the icon on the home screen it says just "Cursed", from `appName` in `capacitor.config.json`, because iOS cuts long names off.)
4. Push to a private GitHub repo, connect it in Codemagic (same account and App Store Connect key as Kiss Me, Killer), and run **iOS → TestFlight**.

Age rating: likely **12+**. Romance is suggestive and fades to black; nothing explicit.
