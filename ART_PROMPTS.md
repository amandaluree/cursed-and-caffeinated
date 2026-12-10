# Cursed & Caffeinated: art prompts for ChatGPT

Every prompt is complete on its own. Copy it, paste it into ChatGPT, and save the image with the filename shown.
Drop the finished files in the folder shown and the game uses them automatically. Until a file exists, the game shows its stand-in (an emoji or a plain color).

## Paste this first: the creative brief

Start each new ChatGPT chat by pasting all of **[CREATIVE_BRIEF.md](CREATIVE_BRIEF.md)**, then send the prompts below one at a time. If ChatGPT starts drifting, paste the "Short version" from the end of the brief.

## Styles, by what you're making

- **Portraits** (love interests, side characters, player looks): indie dating sim, with bold outlines and the palette.
- **Custom emoji and icons:** neon monster stickers.
- **Places:** retro pulp horror comic, kept to a few big shapes, no people, dark fog along the bottom for the game's text.
- **Title screen and app icon:** the most retro-pulp-horror pieces, like a 90s horror paperback cover.

## The look: keep it basic

ChatGPT is bad at small details, so everything here is **simple on purpose**:

- **Flat illustration, thick black outlines, simple shapes.** No painting, no texture, no shading beyond one flat shadow tone.
- **Three colors per image:** black, cream, and one signature color.
- **Plain solid background.** Nothing behind the character.
- **Head and shoulders only** for people. No hands, no full bodies.
- **One signature feature per character**, big and obvious. No jewelry, no patterns, no small props.
- **No text anywhere.** No signs, no logos, no labels.

## Tips

- **One chat per character.** Make the first portrait there, then ask for the smiling and blushing versions in the same chat so the face stays the same.
- **One chat for all the custom emoji**, so the set matches.
- If ChatGPT adds detail anyway, reply: **"Simpler. Fewer lines, flat colors, no texture."**
- If it adds text or a border, reply: **"Remove the text and the border."**
- If it gives you the wrong shape, reply: **"Make it square"** or **"Make it tall, 2:3."**
- The look is **flirty, never explicit**: confident, warm, fully clothed. If ChatGPT refuses a prompt, swap "flirty" for "friendly" and try again.

## Sizes and where files go

| What | Shape | Save as |
|---|---|---|
| App icon (1) | Square 1024 × 1024 | PNG at `resources/icon.png` |
| Title screen (1) | Tall 2:3 (1024 × 1536) | `art/title.jpg` |
| Portraits (14) | Square 1024 × 1024 | `art/regulars/<name>.jpg` |
| Your portraits (10) | Square 1024 × 1024 | `art/player/p1.jpg` … `p10.jpg` |
| Places (13) | Tall 2:3 (1024 × 1536) | `art/places/<name>.jpg` |
| Custom emoji (~30) | Square, **transparent background** | `art/emoji/<name>.png` |
| Brewing cups (4) | Square, **transparent background** | `art/cups/<name>.png` (768 × 768) |

ChatGPT's files are big. To shrink them for the app:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\compress-art.ps1 -From "C:\path\to\your\pngs" -To art\regulars
```

That turns every PNG in the folder into a small JPG (use it for portraits, places and the title). For the emoji, which must keep their transparent background:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\shrink-emoji.ps1 -From "C:\path\to\your\emoji" -To art\emoji
```

That keeps them as PNGs and shrinks them to 256 × 256.

## Start here: a good order

All eleven love interests are in the game now. Every image shows up the moment you drop it in, so a good order is:

1. **App icon** and **title screen** (sections 1 and 2).
2. **Portraits:** the love interests (bea, nova, pip, ruthie, tala, lolly, mabel, gia, hollis, amira, kay), then dot, agatha, marigold, then the ten player portraits (p1 to p10).
3. **Places:** cafe and shop, then each love interest's place.
4. **Emoji:** the drinks, the game icons, then the places.

---

## 1. App icon

**`resources/icon.png`**
> A simple flat app icon: one coffee mug in cream with a thick black outline, with a single curl of slime-green steam rising out of it in the shape of a heart. Solid Haunted purple background (#7136B5) filling the whole square, steam in Slime green (#B7F52B). A touch of retro pulp horror paperback: heavy black ink, punchy shapes. Flat colors, no texture, no text. Square image.

## 2. Title screen

**`art/title.jpg`**
> Simple flat illustration of a small-town night scene: a tall clock tower silhouette on the left, a huge pale-yellow full moon behind it, a little café on the right with one warm glowing window, and low fog across the bottom. In the style of a retro pulp horror paperback cover: heavy black ink, dramatic shapes, punchy neon accents. Only black, Midnight purple (#211332), Haunted purple (#7136B5), Slime green (#B7F52B), Pumpkin orange (#FF792B) and cream (#F3E6CF). No people, no text. Leave the bottom half mostly empty fog for the title. Tall vertical image, 2:3.

## 3. Portraits

Start every portrait chat with this **style line**, then add the character line after it:

> **Style:** Indie dating-sim portrait of an attractive adult, head and shoulders, facing the viewer, mature face, natural proportions, bold black outlines, flat colors with no texture, limited palette of black, cream (#F3E6CF) and [COLOR], solid Midnight purple background (#211332). No jewelry, no patterns, no text. Square image.

Then for the expressions, in the same chat (later):
- **`<name>-smile.jpg`**: "Same character, same style, a big warm smile."
- **`<name>-blush.jpg`**: "Same character, same style, blushing and looking away."

### The love interests

Every prompt names a **real skin tone**. If ChatGPT drifts lighter or changes it, reply: **"Keep her skin tone exactly as described."**

**`bea.jpg`** · stone blue
> A big butch Black gargoyle woman whose skin is smooth dark basalt stone, with a strong square jaw with one chip in it, a short fade haircut, two small stone horns, and folded stone wings behind her shoulders. She wears a plain work jacket. Steady, quiet expression.

**`nova.jpg`** · ice cyan
> A punk Irish banshee woman with pale freckled skin, very long straight silver hair, dark lipstick, and a black leather jacket. A faint cyan glow around her. Smirking, one eyebrow raised.

**`lolly.jpg`** · lake teal
> A fat, glamorous 56-year-old Mexican-American woman with warm brown skin, a long graceful neck like a lake monster, small teal fins behind her ears, a short silver-streaked black bob, and a big open laugh. She wears a plain teal wrap dress.

**`mabel.jpg`** · dusty lavender
> A shy Korean-American mothwoman with light warm skin, straight black hair in a low ponytail, two big fuzzy lavender antennae, and a fluffy collar of pale moth fur. She wears a plain cardigan. Shy little smile, looking slightly to the side.

**`gia.jpg`** · electric yellow
> A tired, handsome Italian-American woman doctor in her forties with olive skin, a few simple stitch lines on her face and neck, one brown eye and one green eye, and dark hair in a messy bun. She wears simple scrubs, and one shoulder shows a sleek metal prosthetic arm. Soft butch. Dry, unimpressed expression.

**`pip.jpg`** · hot pink
> A joyful young Puerto Rican harpy woman with brown skin, freckles, and bright pink feathers instead of hair, sticking up wildly. Big grin. She wears a bike courier's jacket with the collar popped. Full of energy.

**`hollis.jpg`** · midnight indigo
> A tall, soft, shadowy figure made of deep indigo darkness, with no visible features except two round glowing cream eyes and the outline of broad shoulders. Gentle and a little shy, not scary.

**`amira.jpg`** · gold
> An elegant Egyptian sphinx woman with deep brown skin, lion ears, a thick dark lion-like mane of hair, sharp gold eye makeup, and a high-collared black blouse. Cool, amused, in charge.

**`kay.jpg`** · engine red
> A big, fat, butch Indian-American woman mechanic with brown skin, short curly black hair, two small curved minotaur horns, and strong arms. She wears a plain red work shirt with the sleeves rolled up. Easy, friendly half-smile.

**`ruthie.jpg`** · clay terracotta
> A 67-year-old butch golem woman made of smooth warm brown clay, with close-cropped silver hair and one simple Hebrew letter pressed into her forehead. She wears a plain rust-red work shirt with the sleeves rolled up, and a carpenter's pencil behind her ear. Kind, crinkly-eyed smile.

**`tala.jpg`** · coral
> A tall, very muscular Filipina-American troll woman in her late thirties with warm brown skin, broad strong shoulders and arms, two small tusks, pointed ears, and black hair in a high ponytail. She wears a plain coral tank top. Warm, protective, confident smile.

If ChatGPT makes her less muscular, reply: **"Much more muscular: a bodybuilder's shoulders and arms."**

**`jo.jpg`** · rose
> A glamorous Black Creole vampire woman with deep brown skin, dark red lipstick, a sweep of black curls pinned up with a jeweled comb, and small fangs. She wears a long deep-red velvet coat. Delighted, theatrical smile.

**`tess.jpg`** · pine green
> A tall, broad Ojibwe werewolf woman in her early thirties with brown skin, a thick black mullet, small pointed wolf ears, and a faint scratch on her forearm. She wears a flannel shirt with the sleeves rolled over a scrub top, covered in dog hair. Soft butch. Big, warm grin.

**`isla.jpg`** · sea blue
> A freckled Scottish selkie woman in her forties with pale skin, grey eyes, and dark wet hair, sitting in a wheelchair. She wears a big chunky knitted jumper the color of a winter sea. A soft grey sealskin is folded over the back of her chair. Warm, lighthouse smile.

**`vivian.jpg`** · bone white
> A butch Vietnamese-American woman in her forties, a grim reaper, with light warm skin and black hair in a hard undercut, shaved close at the sides, with one silver streak swept back. Reading glasses on a chain. She wears a sharp black suit with the shirt buttoned to the top and no tie, and holds a clipboard. Dry, faintly amused expression.

### Side characters

**`dot.jpg`** · linen gold
> A friendly Egyptian mummy woman wrapped in cream linen bandages with two warm brown eyes peeking out, wearing a cozy knitted cardigan. Delighted, gossipy expression.

**`marigold.jpg`** · swamp green
> A cheerful green swamp-creature woman with a big toothy smile, a fern sprouting from the top of her head, and one small frog sitting in her hair.

**`agatha.jpg`** · violet
> A small, frazzled white witch in her seventies with wild grey hair under a pointed hat, round glasses, and a plain fishing vest. Worried smile.

### Your portraits (the player)

Players pick one of these on the "Who are you?" screen. They're the barista at The Last Drop, so everyone wears the same plain apron. Use the same portrait **style line** as above, with the color shown, and save them in `art/player/`.

**`p1.jpg`** · pumpkin orange
> A Black woman barista with dark brown skin and a short natural afro, wearing a plain black café apron over a cream shirt. Warm, sleepy-eyed smile.

**`p2.jpg`** · slime green
> An East Asian woman barista with light warm skin and a straight black bob with blunt bangs, wearing a plain black café apron. Curious, slightly nervous smile.

**`p3.jpg`** · violet
> A butch white woman barista with pale skin and a short dark undercut, wearing a plain black café apron over a rolled-up flannel shirt. Easy, confident half-smile.

**`p4.jpg`** · hot pink
> A femme South Asian woman barista with medium brown skin and one long thick black braid over her shoulder, wearing a plain black café apron. Bright, friendly smile.

**`p5.jpg`** · ice cyan
> An androgynous nonbinary barista with light olive skin and a bleached-blond buzz cut, wearing a plain black café apron over a black t-shirt. Calm, amused expression.

**`p6.jpg`** · linen gold
> A fat Latina woman barista with tan skin and big dark curly hair, wearing a plain black café apron. Big, open, cheerful smile.

**`p7.jpg`** · lake teal
> An Indigenous woman barista with warm brown skin and two long black braids, wearing a plain black café apron over a cream shirt. Steady, quiet smile.

**`p8.jpg`** · clay terracotta
> A woman barista in her fifties with deep brown skin and a short silver-grey natural haircut, wearing a plain black café apron. Wry, knowing smile.

**`p9.jpg`** · electric yellow
> A butch white woman barista in her thirties with lightly freckled skin and a proud dirty-blond mullet, short and spiky on top, long at the back, with a small silver hoop in one ear. She wears a plain black café apron over a white t-shirt with the sleeves rolled up, a pen tucked behind her ear. Cocky, friendly grin.

If ChatGPT makes the hair a shag or a bob, reply: **"A real mullet: short on the top and sides, long at the back."**

**`p10.jpg`** · engine red
> A Black stud woman barista in her late twenties with dark brown skin and a crisp low fade, short tight curls on top with a sharp line-up, and a small gold chain at her neck. She wears a plain black café apron over a crisp red button-up shirt with the collar open and the sleeves rolled to the elbow. Smooth, confident half-smile.

If ChatGPT softens her, reply: **"More masculine: a stud. Squarer jaw, sharper fade, button-up worn like a gentleman."**

---

## 4. Places

Start the places chat with this style line, then add each place:

> **Style:** Retro pulp horror comic illustration of a place at night: bold black ink shapes, high contrast, dramatic moonlight, fog, slightly crooked architecture, comic-book energy. Still simple: a few big shapes, no halftone or texture. Palette of black, Midnight purple (#211332), Haunted purple (#7136B5), cream (#F3E6CF) and one accent color. Main subject in the upper middle; the bottom third fades into dark fog. No people, no text, no signs. Tall vertical image, 2:3.

| File | Accent | Place |
|---|---|---|
| **`cafe.jpg`** | warm orange | A cozy little café counter at night: an espresso machine, a few mugs, a big window with fog outside. |
| **`tower.jpg`** | stone blue | The top ledge of a clock tower at night, a big round clock face, the town's lights far below. |
| **`radio.jpg`** | ice cyan | A tiny radio booth: a microphone, a stack of records, an "on air" light (just a glowing red lamp, no words). |
| **`shop.jpg`** | violet | The back room of a bait shop with a tall hourglass in the middle, its sand glowing. |
| **`dock.jpg`** | lake teal | A wooden dock on a misty lake under the moon, one rowboat tied up. |
| **`library.jpg`** | dusty lavender | Tall library shelves at night lit by one small lamp. |
| **`roof.jpg`** | electric yellow | A hospital rooftop at night with one bench and the town below. |
| **`alley.jpg`** | hot pink | A narrow brick alley with a bicycle leaning on the wall and fairy lights. |
| **`stairs.jpg`** | midnight indigo | The dark space under a wooden staircase, one mug on the bottom step. |
| **`penthouse.jpg`** | gold | A grand penthouse window looking over the town, one velvet armchair. |
| **`garage.jpg`** | engine red | A small auto garage at night, one old truck with its hood up, a toolbox, a radio on a shelf. |
| **`gym.jpg`** | coral | A gym tucked under an old stone bridge at night: a weight rack, a bench, one hanging lamp. |
| **`woodshop.jpg`** | clay terracotta | A warm woodshop with a workbench, hand tools on a pegboard, and two handmade wooden chairs. |
| **`theater.jpg`** | rose | An old movie palace at night: velvet seats, gold trim, a beam of projector light across the dark. |
| **`clinic.jpg`** | pine green | A dim overnight animal hospital ward: a row of kennels, a blanket, a small sleeping dog. |
| **`laundromat.jpg`** | sea blue | An all-night laundromat: a row of round-windowed machines, a folding table, warm light. |
| **`bus.jpg`** | bone white | The inside of an empty night bus, rows of seats, the town's lights through the windows. |

**Festivals** (optional; same style, one at a time, shown when you take someone):

| File | Accent | Festival |
|---|---|---|
| **`lights.jpg`** | warm gold | **New.** A small-town square at night in the snow: a huge decorated Christmas tree with a star on top, strings of colored lights along every roofline, the clock tower outlined in gold lights in the fog. |
| **`seance.jpg`** | hot pink | A huge spirit board on the floor of a candlelit hall, paper hearts hanging. |
| **`bloom.jpg`** | slime green | A glass greenhouse at night full of huge white moonflowers. |
| **`pool.jpg`** | pool turquoise | **New.** An outdoor public swimming pool at night, the water glowing turquoise from lights underneath, paper lanterns strung overhead, a high dive, inflatable bat-shaped floats on the water, a lifeguard chair. |
| **`fire.jpg`** | flame orange | **New.** A beach at night lined with tall roaring bonfires, sparks flying up into the fog, the dark lake beyond, a few sparklers glowing on the sand. |
| **`fright.jpg`** | violet | A small-town main street decorated for a costume parade, jack-o'-lanterns on the steps. |

**The storm night** (optional; same style; shown behind the café all night and on the storm break scene):

| File | Accent | Place |
|---|---|---|
| **`storm.jpg`** | candle orange | The same cozy little café at night with the power out: the counter and espresso machine lit only by a row of candles, rain streaming down the big window, a fork of lightning outside over a dark town. |

**The Fog Market** (new; same style; shown on the market break scene):

| File | Accent | Place |
|---|---|---|
| **`market.jpg`** | lantern amber | **New.** A small-town square at night turned into a craft market: rows of wooden stalls with striped awnings, strings of paper lanterns overhead, fog rolling in at the edges, the clock tower behind. |

**The town meeting** (optional; same style; shown on the meeting break scene):

| File | Accent | Place |
|---|---|---|
| **`meeting.jpg`** | brass yellow | A small-town hall at night, seen from the back of the room: rows of empty folding chairs, a podium with a gavel and an old radio microphone, and through the tall windows behind it, the lit clock tower in the fog. |

---

## 5. Custom emoji

Start one chat for all of them with this **style line**:

> **Style:** A single flat sticker-style icon, thick black outline, simple bold shapes, neon-monster-sticker look, flat colors from this palette only: Slime green #B7F52B, Haunted purple #7136B5, Pumpkin orange #FF792B, Cream #F3E6CF, black. Centered, transparent background, no shadow, no text. Square image.

Then ask for each one on its own line: **"Same style: [what]."** Save each as the filename shown, in `art/emoji/`.

### Drinks

| File | What | Replaces |
|---|---|---|
| `coffee.png` | a plain mug of black coffee with steam | ☕ |
| `cocoa.png` | a mug of hot cocoa with three marshmallows | 🍫 |
| `chai.png` | a mug of chai with a tiny tombstone-shaped cookie on the rim | 🪦 |
| `hibiscus.png` | a tall glass of bright red iced tea with ice cubes | 🧊 |
| `matcha.png` | a green mug of matcha with a tiny frog peeking over the rim | 🍵 |
| `latte.png` | a latte with fog curling off the top | (Lolly's drink) |
| `lavender.png` | a glass of milk with a sprig of lavender | (Mabel's drink) |
| `espresso.png` | a tiny espresso cup with a lightning bolt of steam | (Gia's drink) |
| `whipped.png` | a ridiculous drink piled with whipped cream and a cherry | (Pip's drink) |
| `pourover.png` | a glass pour-over coffee maker | (Amira's drink) |
| `coldbrew.png` | a big glass jug of cold brew coffee | (Kay's drink) |
| `shake.png` | a giant mocha protein shake in a shaker bottle | (Tala's drink) |
| `eggcream.png` | a tall soda-fountain glass of chocolate egg cream with a straw | (Ruthie's drink) |
| `caramel.png` | a latte with caramel drizzle and a pinch of sea salt | 🍮 (Isla's drink) |
| `cider.png` | a mug of hot cider with a cinnamon stick | 🍎 (Tess's drink) |
| `bloodorange.png` | a fizzy deep-red drink with an orange twist | 🍊 (Jo's drink) |
| `tea.png` | a teapot and a cup of tea | 🫖 (Vivian's drink) |

### Game icons

| File | What | Replaces |
|---|---|---|
| `rules.png` | a rolled paper scroll tied with a green ribbon | 📜 |
| `heart.png` | a chunky pink heart | ♥ |
| `heart-empty.png` | the same heart, outline only, empty inside | ♡ |
| `lock.png` | a small padlock | 🔒 |
| `ask.png` | a speech bubble | 💬 |
| `memory.png` | a little brain with a sparkle | 🧠 |
| `sunrise.png` | a sun rising over a flat horizon | 🌅 (the whole-town ending) |
| `serve.png` | a coffee cup on a saucer, seen from the side | (the Serve button) |
| `stamp-true.png` | a round rubber-stamp mark that is just a big green check mark | (later) |
| `stamp-rumor.png` | a round rubber-stamp mark that is just a big purple question mark | (later) |
| `coin.png` | **New.** a single chunky gold coin with a sugar cube stamped on its face | 🪙 (tips: sugar) |
| `jar.png` | **New.** a glass tip jar with a few gold coins inside | (the tip jar at the top of the screen) |
| `gift.png` | **New.** a small wrapped present with a big bow | 🎁 |
| `market.png` | **New.** a wicker market basket with a little striped awning behind it | 🧺 (the Fog Market) |

### Places

| File | What | Replaces |
|---|---|---|
| `tower.png` | a clock tower | 🕰️ |
| `radio.png` | an old-fashioned radio | 📻 |
| `shop.png` | a little worm in a bucket | 🪱 |
| `dock.png` | a rowboat | (Lolly's place) |
| `library.png` | a stack of three books | (Mabel's place) |
| `roof.png` | a medical cross | (Gia's place) |
| `alley.png` | a bicycle | (Pip's place) |
| `stairs.png` | two glowing eyes in the dark | (Hollis's place) |
| `penthouse.png` | a tall building with one lit window at the top | (Amira's place) |
| `theater.png` | a movie clapperboard | 🎬 (Jo's place) |
| `clinic.png` | a paw print | 🐾 (Tess's place) |
| `laundromat.png` | a washing machine with bubbles | 🫧 (Isla's place) |
| `bus.png` | a bus | 🚌 (Vivian's place) |
| `garage.png` | a wrench | (Kay's place) |
| `gym.png` | a dumbbell | (Tala's place) |
| `woodshop.png` | a carpenter's hammer | (Ruthie's place) |

---

## 6. Brewing cups (the drink mini-game)

When you serve a drink you make it yourself: you pour, steam, stir and draw latte art on the foam. The cup is seen from **directly above**, and the game draws the coffee, milk and your latte art inside it, so each cup needs an **empty, plain inside**.

Start one chat for all four with this **style line**:

> **Style:** A single flat sticker-style illustration of a drinking vessel seen from directly above (a perfect top-down view, looking straight down into it), thick black outline, simple bold shapes, flat colors from this palette only: Haunted purple #7136B5, Cream #F3E6CF, Pumpkin orange #FF792B, Slime green #B7F52B, black. The opening is a perfect circle in the exact center of the image, about half the image wide, and the inside is completely empty and filled with one flat dark brown (#3A2418), with nothing in it: no drink, no foam, no reflections. Transparent background, no shadow, no text. Square image.

Then ask for each one: **"Same style: [what]."** Save each in `art/cups/`.

| File | What |
|---|---|
| `mug.png` | a chunky cream diner mug with a thick handle sticking out to the right, and a purple stripe around the rim |
| `glass.png` | a tall clear drinking glass: just a thick round rim with a pale cream glass edge, no handle |
| `teacup.png` | a dainty cream teacup with a small handle on the right, sitting on a round purple saucer with a pumpkin-orange edge |
| `shake.png` | a wide soda-fountain milkshake glass with a fluted rim and a slime-green bendy straw leaning on the right edge (the straw must not cover the inside) |

**If ChatGPT puts a drink in the cup**, reply: **"Empty the cup. The inside is one flat dark brown color, nothing else."**
**If it tilts the view**, reply: **"Straight down from above, so the rim is a perfect circle."**

Shrink them to 768 × 768 (bigger than the emoji, because the cup fills the screen), keeping the transparent background:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\shrink-emoji.ps1 -From "C:\path\to\your\cups" -To art\cups -Size 768
```

Until these exist, the game draws plain cups in code, so it's fine to add them later. If the drink doesn't sit neatly inside the rim once they're in, tell Claude: the size of the inside circle is one number per cup.
