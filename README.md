# Cursed & Caffeinated

*A café full of monsters. Two weeks to break a curse.*

A sapphic monster dating sim and small-town mystery for iPhone (and Android), in the spirit of the *Rules for Sapphic Monsters* books: book-fair horror for grown-ups. Built the same way as Kiss Me, Killer and Swoonfolk: a plain web game wrapped with Capacitor 9 and built in the cloud by Codemagic, so no Mac is needed.

## The game

- You work the night shift at **The Last Drop**, the only café in Fogbottom open after dark. You start on Saturday the 31st. Every midnight the old clock strikes **thirteen**, a countdown to a curse that comes due at midnight on **Friday the 13th**. You have fourteen nights to work out what's going on and stop it.
- **Two or three regulars an hour** (6 to 10 PM). You sit with one: serve her a drink (her favourite gets you more) and ask one question. Side characters: Dot (mummy), Agatha (witch), Marigold (swamp creature). Love interests: Bea (gargoyle), Nova (banshee), Pip (harpy), Ruthie (golem), Tala (troll), Lolly (lake monster), Mabel (mothwoman), Gia (stitched woman), Kay (minotaur), Amira (sphinx), Isla (selkie), Tess (werewolf), Jo (vampire), Hollis (a shadow), who only turns up once you find the owner's note about the stairs, and Vivian (a reaper), who's in the corner booth from night 2.
- **The books.** A shelf of the six *Rules for Sapphic Monsters* covers (art/books/book1-6.jpg, listed in LC.BOOKS) after every ending. Every cover links to lesbeansbooks.com (LC.BOOKS_URL), never to a store, so the app sells nothing itself.
- **The Scrapbook.** On the title screen: everything found across every week you play, kept in localStorage (lc-book-v1). For each love interest, her favourite drink, every break scene and her sunrise; the whole-town ending; the six festivals (who you took, and whether you kissed or snuck off); and every rule proven. Locked entries hint at how to find them.
- **Your week.** Tap the day in the top corner for your page: your name tag, a calendar of the week (nights crossed off, tonight circled, the full moon, the festival and Friday the 13th marked, and how many nights are left), a diary of who you sat with and where you spent each break, and your notes.
- **Profiles.** Tap anyone's portrait to see everything you know about them: notes that unlock with hearts (or, for the side characters, nights you sit with them), their favourite drink, what they've told you, and your time together. The notes are in `LC.PROFILES` in data.js.
- **Rules.** Monster rules go in your Rules journal, then get stamped **TRUE** or **RUMOR** as you prove them. A "hunch" always says what to try next.
- **Your break, at 11 PM:** the place of any love interest you've sat with (her scenes go up with her hearts; one of them is "your moment"), or, once you have a reason, Agatha's bait shop.
- **Hearts last all week, one a night.** Each love interest goes up to 5♥, but she can only warm to you by one ♥ a night, however many nice things happen. Her favourite drink, the right questions and breaks at her place all count. At 4♥ a break at her place becomes "your moment"; at 5♥ (after your moment) she'll watch the sunrise with you. The earliest a romance can finish is night 5.
- **Festivals.** Six town festivals, one per two months of the real year (`LC.FESTIVALS`): the Lantern Walk in Dec–Jan, the Sweetheart Séance, the Bloom & Gloom Flower Show, the Midsummer Regatta, the Harvest Moon Fair, and Fright Night. On Thursday your break can be the festival, with anyone you've met, for an extra ♥.
- **Friday the 13th.** If the curse isn't broken by midnight on Friday, you get the Stone Cold Morning ending (a game over, not counted as a found ending) and can start the week again.
- **The finale.** Once Agatha gives you the clock's key, your break becomes the finale (any night before Friday's midnight, and you can wait a night or two to finish a romance first): whatever you've learned helps fix the clock, then you choose who to watch the sunrise with (anyone you've had your moment with and won to 5♥) or the whole town. Sixteen endings: one for each love interest, plus the whole town.

## Files

| File | What's in it |
|---|---|
| `data.js` | All the writing: regulars, drinks, rules, scenes, endings. Edit text here. The comment at the top explains `need` / `give`. |
| `game.js` | Game engine and screens (reuses the Kiss Me, Killer card stack, sheets, toasts and paint() router). |
| `style.css` | The look: slime green, bruise purple, pumpkin orange, paperback cream. |
| `music.js` | Live Web Audio score: café, midnight, love. Same synth as Kiss Me, Killer, new songs. |
| `native.js` | Phone bridge (haptics, status bar). |
| `CAST.md` | The cast bible: all eleven love interests, the side characters, the schedule and the midnight mystery. |
| `CREATIVE_BRIEF.md` | The art direction to paste into ChatGPT before any image prompt: vibe, styles, palette, do / don't. |
| `ART_PROMPTS.md` | Copy-paste ChatGPT prompts for every image: app icon, title, portraits, places and custom emoji. |
| `ARCHITECTURE.md` | How the game is built, as a blueprint for the next one. |
| `art/` | Drop art in here and it appears: `art/title.jpg`, `art/regulars/<name>.jpg`, `art/player/p1.jpg`…`p8.jpg`, `art/places/<name>.jpg`, `art/emoji/<name>.png`. Until a file exists the game shows an emoji or a plain color. |
| `scripts/compress-art.ps1`, `scripts/shrink-emoji.ps1` | Shrink ChatGPT images for the app (JPG for pictures, transparent PNG for emoji). |

To test in a browser: `node scripts/serve.mjs`, then open http://localhost:5174 at phone size. `LCDebug.state()` in the console shows the save.

## Getting it onto TestFlight

1. `npm install`, then `npx cap add ios` (and `npx cap add android`) to create the native projects.
2. The icon is `resources/icon.png` (1024×1024, no transparency: Apple rejects icons with an alpha channel). It is already copied into the iOS project, along with a matching launch splash. If you change it, run `npm run icons`.
3. In App Store Connect, create the app named **Cursed & Caffeinated** (subtitle: *Sapphic Monster Dating Sim*) with bundle id `com.cursedandcaffeinated.app`, and paste its Apple ID into `codemagic.yaml`. (Under the icon on the home screen it says just "Cursed", from `appName` in `capacitor.config.json`, because iOS cuts long names off.)
4. Push to a private GitHub repo, connect it in Codemagic (same account and App Store Connect key as Kiss Me, Killer), and run **iOS → TestFlight**.

Age rating: likely **12+**. Romance is suggestive and fades to black; nothing explicit.
