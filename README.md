# Cursed & Caffeinated

*A café full of monsters. Two weeks to break a curse.*

A sapphic monster dating sim and small-town mystery for iPhone. Work the night shift at a café where every regular is a monster, fall for one of them, and work out why the town clock strikes thirteen before the curse comes due on Friday the 13th.

It's set in the world of the [*Rules for Sapphic Monsters*](https://lesbeansbooks.com) books by Les Beans: book-fair horror for grown-ups.

**Status:** version 1.0 was submitted to the App Store in December 2026 and is waiting for review. iPhone only. Rated 18+.

<p align="center">
  <img src="appstore/screenshots-6.3/01-title.png" width="200" alt="Title screen">
  <img src="appstore/screenshots-6.3/02-counter.png" width="200" alt="Serving Bea a hot cocoa at the counter">
  <img src="appstore/screenshots-6.3/03-drinks.png" width="200" alt="Choosing a drink">
  <img src="appstore/screenshots-6.3/04-break.png" width="200" alt="Choosing where to spend your break">
</p>
<p align="center">
  <img src="appstore/screenshots-6.3/05-scene.png" width="200" alt="A break scene">
  <img src="appstore/screenshots-6.3/06-midnight.png" width="200" alt="The clock strikes thirteen at midnight">
  <img src="appstore/screenshots-6.3/07-me.png" width="200" alt="Your week: calendar and diary">
  <img src="appstore/screenshots-6.3/08-scrapbook.png" width="200" alt="The Scrapbook">
</p>

## The game

You work the night shift at **The Last Drop**, the only café in Fogbottom that's open after dark. Every midnight the old clock strikes **thirteen**, counting down to a curse that comes due at midnight on **Friday the 13th**. You have fourteen nights to work out what's going on and stop it.

- **Fifteen love interests.** Bea (gargoyle), Nova (banshee), Pip (harpy), Ruthie (golem), Tala (troll), Lolly (lake monster), Mabel (mothwoman), Gia (stitched woman), Kay (minotaur), Amira (sphinx), Isla (selkie), Tess (werewolf) and Jo (vampire). Hollis (a shadow) only turns up once you find the owner's note about the stairs. Vivian (a reaper) is in the corner booth from night 2.
- **Side characters.** Dot (mummy), Marigold (swamp creature) and Agatha (witch), who keeps the curse.
- **Serve, brew and talk.** Two or three regulars come in each hour from 6 to 10 PM. Sit with one, make her a drink in a quick brewing mini-game (her favourite helps), and ask one question. Tips go in the tip jar.
- **Slow-burn hearts.** Each love interest goes up to 5♥, but only by one heart a night. At 4♥ a break at her place becomes "your moment". At 5♥ she'll watch the sunrise with you.
- **Your 11 PM break.** Spend it at the place of anyone you've sat with, or at Agatha's bait shop once you have a reason.
- **Monster rules.** Rules you hear go in your journal, then get stamped **TRUE** or **RUMOR** as you prove them. A hunch always tells you what to try next.
- **Festivals.** There are six town festivals, one for every two months of the real year. On Thursday your break can be the festival, with anyone you've met.
- **Sixteen endings.** There's one for each love interest, plus one for the whole town. If the curse isn't broken by Friday's midnight, you get the Stone Cold Morning and start the week again.
- **The Scrapbook.** It keeps everything you've found across every week you play: drinks, break scenes, sunrises, festivals and proven rules.
- **The books.** After every ending there's a shelf of the six *Rules for Sapphic Monsters* covers. Each one links to [lesbeansbooks.com](https://lesbeansbooks.com). The app sells nothing itself.

There's no account, no ads and no in-app purchases, and your save stays on your phone. Here are the [privacy policy](https://amandaluree.github.io/cursed-and-caffeinated-privacy/) and the [support page](https://amandaluree.github.io/cursed-and-caffeinated-privacy/support/).

## How it's built

It's a plain HTML, CSS and JavaScript web game, with no framework and no bundler. Capacitor 9 wraps it as an iPhone app, and Codemagic builds it in the cloud, so no Mac is needed. The music and sound effects are synthesized live with Web Audio, so the game has no audio files. [ARCHITECTURE.md](ARCHITECTURE.md) has the full blueprint.

| File | What's in it |
|---|---|
| `data.js` | All the writing: regulars, drinks, rules, scenes, festivals, profiles and endings. |
| `game.js` | The game engine and screens. |
| `brew.js` | The drink-making mini-game, drawn on a canvas. |
| `style.css` | The look: slime green, bruise purple, pumpkin orange and paperback cream. |
| `music.js`, `sfx.js` | The live Web Audio score (café, midnight, love) and the sound effects. |
| `native.js` | The phone bridge (haptics, status bar). |
| `art/` | Portraits (`art/regulars/`), places, cups, emoji, the player picks, the book covers and the title art. |
| `CAST.md` | The cast bible: everyone in town, the schedule and the midnight mystery. |
| `CREATIVE_BRIEF.md`, `ART_PROMPTS.md` | The art direction and the image prompts used for the art. |
| `appstore/` | App Store screenshots. `scripts/app-store-shots.mjs` retakes them. |
| `promo/` | The YouTube trailer, the Short and the pages they're rendered from. |
| `codemagic.yaml` | The cloud build: iOS to TestFlight and the App Store. |

### Run it locally

```
npm install
node scripts/serve.mjs
```

Then open http://localhost:5174 at phone size. Run `LCDebug.state()` in the console to see the save.

`npm run sync` copies the game into the iOS project. A push to `main` with a Codemagic build sends it to TestFlight.

## More

- *Kiss Me, Killer*, a dark romantasy murder mystery for iPhone.
- [*Rules for Sapphic Monsters*](https://lesbeansbooks.com), the book series this game is set in.

© 2026. All rights reserved. The code is public so you can read it. It isn't licensed for reuse, and the art and writing belong to the author.
