/* Cursed & Caffeinated: all the writing. Edit text here; the engine is game.js.

   Tokens: {name} = the player's name (the regulars read it off your name tag),
   {day} = tonight's day ("Tuesday").
   A blank line in a text starts a new paragraph. <em>…</em> makes italic text.
   New prose uses `backtick strings`, so apostrophes and "quotes" need no escaping.

   How the story moves: lines "give" things, and choices "need" them.
     'rule:x'    you hear rule x (it goes in your Rules journal as unproven)
     'prove:x'   rule x is stamped TRUE or RUMOR (from RULES[x].truth)
     'proven:x'  (need only) rule x has been stamped
     'fact:x'    you learn something (FACTS[x] is how it's written in "What you learned")
     'love+1'    the person you're with warms to you (a ♥). Hearts last all week: 5♥ max, 4♥ for her ending.
     'known:x'   you remember x's favourite drink (shown with a ♥ on the menu after that)
   loved.again is used instead of loved once you already know her favourite (a shorter "you remembered" moment).
   greet.first is the first time you ever sit with someone; greet.again is every time after that.
   Everything you learn, and every heart, lasts the whole week. Someone can only warm to you by one heart a night,
   however many nice things happen, so a romance takes most of the week.

   Each hour, two or three regulars come in. You sit with one of them.
   A love interest (love: true) has a place for your 11 PM break. Her break scenes go up with her hearts:
   the one used is the highest "at" you've reached (and whose need you meet). The one marked beat: true is
   "your moment" (at 4♥). You need it, and all 5♥, before she'll watch the sunrise with you. */
window.LC = (() => {
  const LC = {};

  LC.TOWN = 'Fogbottom';
  LC.CAFE = 'The Last Drop';

  /* ---------- you: pronouns, and the portraits you can pick from ----------
     'own' lets players type their own pronouns. A look's picture is art/player/<id>.jpg; until it exists, its sigil shows. */
  LC.PRONOUNS = [
    { id: 'f', label: 'She / her' },
    { id: 'nb', label: 'They / them' },
    { id: 'own', label: 'Pick your own' },
  ];
  LC.LOOKS = [
    { id: 'p1', color: '#ff8a2a', sigil: '☕' },
    { id: 'p2', color: '#9be34a', sigil: '🌙' },
    { id: 'p3', color: '#b98be0', sigil: '🦇' },
    { id: 'p4', color: '#ff5fa2', sigil: '🌹' },
    { id: 'p5', color: '#7fd8ea', sigil: '✨' },
    { id: 'p6', color: '#e3c77d', sigil: '🕯️' },
    { id: 'p7', color: '#3fb6a8', sigil: '🍂' },
    { id: 'p8', color: '#c87a4a', sigil: '🔮' },
  ];

  LC.PROLOGUE = [
    'Reader beware: this is a story about monsters.<br><br>Worse. It is a story about <em>small-town monsters</em>, who know everybody\'s business.',
    'You took the job sight unseen. Night shift at The Last Drop, the only café in Fogbottom that stays open past sundown.<br><br>"Easy work," said the owner, handing you the keys. "Regulars are sweet. Just don\'t stare."',
    'It\'s Saturday the 7th. The fog is thick enough to lean on. Across the square, the old clock tower ticks toward evening, and a gargoyle on its ledge stretches her stone wings and yawns.<br><br>At 6 PM sharp, the bell over the door rings.',
    `A café full of regulars. One seat at the counter, one hour each. Seven nights until Friday the 13th.<br><br>Pay attention to the <em>rules</em>. Some of them are true.`,
  ];

  LC.DRINKS = [
    { id: 'coffee', name: 'Black Coffee', icon: '☕', desc: 'Strong enough to wake the dead. Has, twice.' },
    { id: 'cocoa', name: 'Hot Cocoa', icon: '🍫', desc: 'Extra marshmallows. Steaming hot.' },
    { id: 'chai', name: 'Graveyard Chai', icon: '🪦', desc: 'Cinnamon, clove, and a whisper of fresh-turned earth.' },
    { id: 'hibiscus', name: 'Iced Hibiscus', icon: '🧊', desc: 'Blood-red, ice-cold, faintly smug.' },
    { id: 'matcha', name: 'Bog Matcha', icon: '🍵', desc: 'Green. Very green. Possibly alive.' },
    { id: 'latte', name: 'Lake-Fog Latte', icon: '🌫️', desc: `Café de olla: cinnamon, piloncillo, a fog you can stir. A splash of something, if you ask nicely.` },
    { id: 'whipped', name: 'Whipped Cream Tower', icon: '🍦', desc: `Technically a latte. Mostly whipped cream and sprinkles.` },
    { id: 'eggcream', name: 'Egg Cream', icon: '🥤', desc: `Milk, seltzer, chocolate syrup. No egg. No cream. Brooklyn.` },
    { id: 'shake', name: 'Mocha Protein Shake', icon: '💪', desc: `Triple shot, two scoops, shaken hard.` },
    { id: 'lavender', name: 'Honey Lavender Milk', icon: '🪻', desc: `Warm milk, honey, a pinch of lavender. Stirred exactly eight times.` },
    { id: 'espresso', name: 'Quad Espresso', icon: '⚡', desc: `Four shots in the smallest cup you own. Medically correct.` },
    { id: 'pourover', name: 'Pour-Over', icon: '⚗️', desc: `Single origin, water at exactly 96°C. Somebody will check.` },
    { id: 'coldbrew', name: 'Cold Brew by the Jug', icon: '🫙', desc: `Steeped overnight. Served by the jug, not the glass.` },
  ];

  /* ---------- the rules: what your journal fills with. truth: 'true' or 'rumor' ---------- */
  LC.RULES = {
    gossip: { text: 'Mummies don\'t gossip.', truth: 'rumor', proof: 'Dot told you this, then gossiped for ten straight minutes.' },
    clock13: { text: 'The town clock never strikes thirteen.', truth: 'rumor', proof: 'You counted. It struck thirteen.' },
    hot: { text: 'Never serve a gargoyle anything hot.', truth: 'rumor', proof: 'Bea drank hot cocoa and did not crack. She did smile, a little.' },
    watched: { text: 'Gargoyles don\'t move while you\'re watching.', truth: 'true', proof: 'You looked away for one second. When you looked back, she was right beside you.' },
    scream: { text: 'A banshee only screams when something ends forever.', truth: 'true', proof: `Nova told you who she screams for. It's Bea. Every midnight this week.` },
    witch13: { text: 'Witches don\'t cast spells on Friday the 13th.', truth: 'rumor', proof: `You found Agatha's hourglass. It's a spell, and it's timed for Friday the 13th.` },
    harpy: { text: `Never let a harpy near your valuables.`, truth: 'rumor', proof: `Pip took your spoon. Then she gave it back.` },
    golem: { text: `A golem obeys whoever wrote the word on her brow.`, truth: 'rumor', proof: `Ruthie wrote her own, in 1977.` },
    toll: { text: `Trolls always charge a toll.`, truth: 'true', proof: `Tala's toll is one true thing. She finally told you hers.` },
    lake: { text: `Lake monsters never come all the way out of the water.`, truth: 'rumor', proof: `Lolly walked all the way out. For you.` },
    moth: { text: `Moths can't resist a light.`, truth: 'true', proof: `Mabel's been circling the café's porch light for three weeks. It's not the pastries.` },
    stitched: { text: `You can't make a monster love you.`, truth: 'true', proof: `Gia's maker tried. She left, and built her own arm.` },
    maze: { text: `Minotaurs can't resist a maze.`, truth: 'true', proof: `Kay walked the hedge maze in the dark without slowing down once.` },
    riddle: { text: `Never answer a sphinx's riddle wrong.`, truth: 'true', proof: `The last man who did was in 1951. Amira hasn't spoken to him since.` },
    stairs: { text: `Don't look for the thing under the stairs.`, truth: 'rumor', proof: `You looked. It's lonely, not dangerous. Their name is Hollis.` },
    dawn: { text: 'A curse breaks if someone stays with her until dawn.', truth: 'true', proof: 'The sun came up. She was still there.' },
  };

  /* ---------- facts: what "What you learned" says when you learn them ---------- */
  LC.FACTS = {
    beaCurse: 'Bea was cursed in 1926. She turns to stone every dawn.',
    beaDawn: 'Bea has never seen a sunrise awake.',
    towerInvite: 'Bea dared you to come up the clock tower on your break.',
    agathaClock: 'Agatha Pell winds the clock. She started the year Bea was cursed.',
    agathaSand: 'Agatha has been buying bags of fine white sand.',
    agathaNervous: 'Agatha is hiding something. Her shop might be worth a look on your break.',
    agathaSpell: `In the back of Agatha's shop: a giant hourglass, almost out of sand.`,
    blessing: 'Agatha gave you the brass key to the clock. She wants this over.',
    novaWeek: `Nova has screamed at midnight every night for a month. Banshees hear an ending coming.`,
    novaBea: `Nova screams for Bea. At midnight on Friday the 13th, the curse takes her forever.`,
    pipKey: `Pip delivered a humming crate to Agatha's shop. A little brass key fell out, and Pip kept it.`,
    ruthieGears: `Ruthie rebuilt the clock tower's gears in 1979. She swears they can't strike thirteen on their own.`,
    talaLift: `Tala carried something huge and humming into Agatha's back room. Four hundred pounds.`,
    mabelBook: `The library's only book on time spells, The Held Night, is checked out to A. Pell. Since 1926.`,
    giaER: `Every night at 11:40, Agatha comes into the ER with chest pains. Holding the curse back is wearing her out.`,
    kayLock: `Kay built a vault lock on the bait shop's back room. She can open it.`,
    amiraTower: `Amira owns the clock tower. Nobody touches it without answering her riddle.`,
    hollisCurse: `Hollis heard the curse spoken in 1926: it breaks if someone stays with her until dawn.`,
    lollySand: `Agatha dug her white sand from the beach by the old willow, where Bea was cursed.`,
  };

  /* ---------- the regulars ----------
     hour (two or three share one), name, what (their tagline), color, sigil (until there's art), fav (their favourite drink),
     peek: what you see of them from behind the counter, when you're choosing who to sit with.
     greet: by night number ('1', '2'…) or '*' for any other night. give: what greeting them gives.
     loved / other: what happens when you serve their favourite / anything else.
     asks: one per visit. once-only unless again: true.
     love interests also have: place (where you can spend your break with her), break (her break scenes), ending. */
  LC.VISITORS = [
    /* ===================== 6 PM ===================== */
    {
      id: 'dot', hour: '6 PM', name: 'Dot', full: 'Dorothea "Dot" Ankh', what: 'Mummy · retired · 3,000 years young', color: '#e3c77d', sigil: '🏺', fav: 'chai',
      peek: `Dot is reading the paper at the end of the counter, and very obviously listening to everyone.`,
      greet: {
        first: 'A woman wrapped head to toe in linen, and a very nice cardigan, slides onto a stool and leans over to read your name tag.\n\n"{name}! Oh, Fogbottom\'s going to eat you alive. Figuratively. Mostly."\n\nShe leans in. "Now, mummies don\'t gossip, hon. But…"',
        again: `Dot settles onto her stool and tugs her cardigan straight. "Back again, hon! Good. You look like you've seen a ghost. Which one? Was it Harold? Harold's harmless."`,
      },
      give: ['rule:gossip'],
      loved: { text: '"Graveyard chai! Oh, you angel. You absolute crypt-keeper." She sips through a gap in her wrappings. You try very hard not to think about it.\n\n"Since you asked (you didn\'t, but since you asked), two things. One: the town clock never strikes thirteen. Agatha Pell winds it every week like her life depends on it. Two: never, <em>ever</em> serve Bea anything hot. Gargoyles crack. Everyone knows that."', give: ['prove:gossip', 'rule:clock13', 'rule:hot', 'known:dot'] },
      other: { text: '"Oh. This is… a drink." She sips politely.\n\n"Well. Mummies don\'t gossip, but the town clock never strikes thirteen, and Agatha Pell winds it like her life depends on it. You didn\'t hear that from me. Now, if you\'d made me a <em>chai</em>, I might have remembered something juicier."', give: ['prove:gossip', 'rule:clock13'] },
      asks: [
        { id: 'bea', label: 'Ask about the gargoyle on the clock tower', give: ['fact:beaCurse'],
          text: '"Bea? Sweetest grump in town. Cursed back in 1926 by some sorcerer she wouldn\'t let into her bell tower. She walks all night and turns back to stone at dawn. Every dawn."\n\nDot sighs. "A hundred years, and she\'s never once seen the sun come up. Imagine."' },
        { id: 'clock', label: 'Tell her you heard the clock strike thirteen', need: ['proven:clock13'], give: ['fact:agathaClock'],
          text: 'Dot goes very still, which for a mummy is saying something.\n\n"Thirteen? That clock hasn\'t missed a beat since Agatha took over winding it. Same year Bea was cursed, now that I think of it." She lowers her voice. "Those two used to be <em>close</em>, hon."' },
        { id: 'chat', again: true, label: 'Ask how long she\'s lived in Fogbottom',
          text: '"Since before it was Fogbottom. It was a swamp. Then it was a slightly drier swamp. Then Marigold crawled out of it and asked me to dance, and I never left."\n\nHer wrappings crinkle into what you\'re fairly sure is a smile.' },
      ],
    },
    {
      id: 'pip', hour: '6 PM', name: 'Pip', full: `Pippa "Pip" Quiñones`, what: `Harpy · bike courier · Pip Quick Deliveries`, color: '#ff5fa2', sigil: '🪶', fav: 'whipped', love: true,
      peek: `Pip skids in on her bike, which is not allowed inside. Nobody tells her.`,
      greet: {
        first: `The door bangs open at 6:00 exactly and a woman rides a bicycle straight up to the counter. Brown skin, freckles, bright pink feathers instead of hair. Bike shorts. Talons clipped into the pedals.\n\n"Pip Quick! Anywhere in Fogbottom in nine minutes or it's free!" She looks you up and down. "Ooh. You're new. And <em>shiny</em>. I like shiny."\n\nShe props the bike against the pastry case. "Everybody says never let a harpy near your valuables. That's slander. Mostly."`,
        again: `The door bangs open at 6:00 exactly and Pip rides her bike up to the counter. "My favorite barista! Don't tell the other baristas."

There are no other baristas.`,
      },
      give: ['rule:harpy'],
      loved: { text: `You build it the way it deserves: whipped cream, more whipped cream, sprinkles, a cherry, a second cherry for structural reasons. Pip makes a noise only dogs should hear.\n\nShe eats it with the long spoon. Then the long spoon is gone. You didn't see it go.\n\nA second later she slides it back across the counter, sheepish. "Habit. Sorry. It was really shiny."`, give: ['love+1', 'prove:harpy', 'known:pip'], again: { text: `Whipped cream, more whipped cream, sprinkles, two cherries. Pip makes the noise again. The spoon disappears, then comes back.\n\n"Habit," she says. "Love you. Kidding. Mostly."`, give: ['love+1'] } },
      other: { text: `She drinks it in one go, like a shot. "Thanks! Gotta fly. Not literally. Okay, a little literally."\n\nAt the door she turns back. "Next time put whipped cream on it and I'll marry you. Kidding. Mostly."` },
      asks: [
        { id: 'crate', label: `Ask about the strangest thing she ever delivered`, give: ['fact:pipKey', 'fact:agathaSand'],
          text: `"Ooh. Easy. A crate for Agatha Pell. Four hundred pounds, sand leaking out the corners, and it <em>hummed</em>. Like a fridge. Like a fridge that was sad."\n\nShe digs in her bag and holds up a tiny brass key on a string. "This fell out when I dropped it off. I was gonna give it back. Then I forgot. Then it got shinier."` },
        { id: 'towns', label: `Ask where she lived before Fogbottom`, need: ['known:pip'], give: ['love+1'],
          text: `Pip goes quiet, which is new. She spins the cherry stem in her fingers.\n\n"Eleven towns. Every one, I had to prove something. That I was really a girl. That I wasn't gonna steal stuff. That harpies aren't bad luck." She shrugs. "Fogbottom's the first place nobody asked."\n\nShe looks up at you. "You didn't ask either. I noticed."` },
        { id: 'chat', again: true, label: `Ask how fast she can really get across town`,
          text: `"Nine minutes, any address. Four if somebody's crying and needs a sandwich." She flexes a wing. "Two if there's a tailwind and I don't care about the law."` },
      ],
      place: { id: 'alley', name: `The Back Alley`, icon: '🚲', desc: `Behind the post office. Pip's stash is under a tarp.` },
      break: [
        { at: 0, title: `The Stash`, give: ['love+1'],
          text: `Pip's alley is behind the post office: one dumpster, one fire escape, one bike named Gloria. An alley cat is asleep on the seat. "That's also Gloria," Pip says. "Gloria's a good name."\n\nA blue tarp covers something lumpy in the corner. When you look at it, she steps in front of it. "That's nothing. Don't worry about it. Want a churro? I have nine."\n\nYou eat churros on the fire escape while she tells you about her fastest delivery ever (four minutes, ice chips, a werewolf in labor). When the clock starts grinding toward midnight she's still talking, and you're still listening.` },
        { at: 4, beat: true, title: `Everything Shiny`, give: ['love+1'],
          text: `This time Pip pulls the tarp off herself.\n\nUnderneath: shiny things. Bottle caps. Spoons. A doorknob. A bowling trophy from a league that broke up in 1971. "One from every place I was happy," she says. "Eleven towns. It's not much."\n\nShe digs through the pile and holds out a bottle cap, bent into a ring. "This one's from tonight. From the café. Is that weird? That's weird."\n\nIt's not weird. You put it on. She kisses you like she's in a hurry, and then again like she isn't.` },
      ],
      ending: { title: `Nine Minutes or It's Free`, kicker: `The Harpy Ending`,
        text: `At 12:01 Pip skids up to the café door. "Sunrise is at 6:52. Best view in the county is the ridge. I can do it in nine minutes, but I figured we'd take the long way."\n\nYou ride her handlebars through Fogbottom with her wings spread out behind you like a sail. Past the dock, past the gym, past the clock tower where half the town is sitting up with Bea. Everybody waves. Pip waves back with both hands, which is not safe. You scream. She laughs so hard she nearly crashes into a hedge.\n\nOn the ridge, the sky goes pink. Pip wraps one wing around you and checks her watch.\n\n"Six fifty-two," she says. "Right on time."`,
        after: `Pip moves into the apartment above the café. The bottle-cap ring is framed behind the register. She still steals your spoons. She always gives them back.` },
    },
    {
      id: 'ruthie', hour: '6 PM', name: 'Ruthie', full: `Ruth "Ruthie" Adler`, what: `Golem · retired union carpenter · 67`, color: '#c87a4a', sigil: '🧱', fav: 'eggcream', love: true,
      peek: `Ruthie is eyeing the wobbly third stool with her toolbox open.`,
      greet: {
        first: `A broad woman made of warm brown river clay, silver hair cropped close, holds the door open for nobody, out of habit. Flannel shirt, rolled sleeves, a carpenter's pencil behind one ear. A word is written across her brow in a language you can't read.\n\nShe crouches by the third stool. "This one's wobbled since 1994," she says. "Evening, doll."\n\nShe tightens a bolt. "Folks'll tell you a golem obeys whoever wrote the word on her brow. Folks say a lot of things."`,
        again: `Ruthie holds the door open for nobody, out of habit, and gives the third stool a look. "Still wobbles. Evening, doll."`,
      },
      give: ['rule:golem'],
      loved: { text: `You make it the old way: syrup on the bottom, cold milk, a hard spray of seltzer, stir it fast so the foam stands up. Ruthie watches every step.\n\nShe drinks half of it without stopping. Then she sets it down very carefully.\n\n"My father made these on Sundays. Brooklyn, 1964. A real fountain, chrome and everything." She clears her throat. "Nobody's made me one in thirty years. Thank you, doll."`, give: ['love+1', 'known:ruthie'], again: { text: `An egg cream, made the old way. Ruthie drinks half without stopping and nods at you like a foreman.\n\n"Proper," she says. From Ruthie, that's a sonnet.`, give: ['love+1'] } },
      other: { text: `"Fine. It's fine." She drinks it like medicine.\n\n"Nobody makes a proper egg cream anymore," she says, to nobody in particular.` },
      asks: [
        { id: 'gears', label: `Ask her about the clock tower`, need: ['proven:clock13'], give: ['fact:ruthieGears', 'fact:agathaClock'],
          text: `"Rebuilt those gears myself, in 1979. Agatha Pell winds it. Has since the twenties." She taps the counter. "Twelve bells. That clock can't strike thirteen on its own. I made sure."\n\nYou tell her it does. Every night.\n\nRuthie goes still. "Then somebody's making it. Gears don't lie, doll."` },
        { id: 'brow', label: `Ask about the word on her brow`, need: ['known:ruthie'], give: ['love+1', 'prove:golem'],
          text: `She touches the word without looking, the way you'd touch a scar.\n\n"Rabbi who made me wrote the first one. 'Obey.' Did what I was told for a long time." She snorts. "Then in 1977 I scraped it off with a pocketknife, in a bathroom in Park Slope, and I wrote my own."\n\n"What does it say?"\n\n"Mine," says Ruthie. "It says <em>mine</em>."` },
        { id: 'chat', again: true, label: `Ask about the old days`,
          text: `"There was a bar behind a laundromat. The Tin Lizzie. You knocked twice and asked for Lizzie." She almost smiles. "No Lizzie. Never was. Best dance floor in Brooklyn."` },
      ],
      place: { id: 'woodshop', name: `Ruthie's Woodshop`, icon: '🔨', desc: `Cedar, machine oil, and a radio playing low.` },
      break: [
        { at: 0, title: `Honest Work`, give: ['love+1'],
          text: `Ruthie's woodshop smells like cedar and machine oil. The radio's on low: Nova's show, sad songs for monsters.\n\nShe hands you a sheet of sandpaper without asking if you want it. "With the grain, doll."\n\nThere are two chairs on the bench, half built. "Who are they for?" you ask.\n\n"Haven't decided." She doesn't look up. You sand until your arms ache and the clock across the square starts grinding toward midnight, and it's the most peaceful hour you've had in Fogbottom.` },
        { at: 4, beat: true, title: `Built to Measure`, give: ['love+1'],
          text: `The chairs are finished. Ruthie pulls one out for you. You sit, and it fits you exactly, like it was measured.\n\n"It was," Ruthie says. "Eyeballed you at the counter."\n\nOn the wall above the bench: photographs. The march in '79, a young Ruthie in flannel holding one end of a banner. A woman with a big laugh in the next one. "Frances," Ruthie says. "Twenty-two years. Gone nine."\n\nShe sits down in the other chair. "I'm old-fashioned, so I'll say it plain. I'd like to court you. Properly."\n\nYou say yes. She kisses your knuckles like it's a promise.` },
      ],
      ending: { title: `Built to Last`, kicker: `The Golem Ending`,
        text: `Ruthie comes down from the clock tower with grease up to her elbows. "Gears are right," she says. "They'll stay right."\n\nShe walks you to her porch. The two chairs are out there already, side by side, facing east, a thermos of coffee between them. She doesn't say much. She doesn't need to.\n\nAt first light she reaches over and takes your hand. Her clay is warm from the coffee.\n\n"Sixty-seven years old," says Ruthie, watching the sun come up, "and this is a first morning."`,
        after: `Ruthie teaches the whole café to make a proper egg cream. Every Sunday she kisses you over the counter like it's 1979.` },
    },

    /* ===================== 7 PM ===================== */
    {
      id: 'bea', hour: '7 PM', name: 'Bea', full: 'Beatrix "Bea" Thornbury', what: 'Gargoyle · clock tower night guard', color: '#9db1c6', sigil: '🗿', fav: 'cocoa', love: true,
      peek: `Bea ducks under the door frame, all seven feet of her, and doesn't sit.`,
      greet: {
        first: 'The bell over the door clanks. In walks seven feet of dark basalt in a work jacket, wings folded tight, a ring of keys on her belt. Broad shoulders. A chipped jaw. She has to duck under the door frame.\n\n"Evening." Her voice is gravel in a slow river. She doesn\'t sit. She looms, politely.',
        again: `Bea ducks under the door frame, brushes fog off her wings, and gives you a short nod. "Evening." A pause, while she reads your name tag again, like she's checking. "{name}."

From Bea, that's practically a hug.`,
      },
      loved: { text: 'You slide the steaming mug across. Bea stares at it like it might bite.\n\n"Everyone in this town thinks I\'ll crack." She wraps both stone hands around it and closes her eyes, and something in her face goes soft and very old. "Haven\'t had cocoa since 1925."\n\nShe drinks it in one go and leaves a marshmallow mustache on solid basalt. You don\'t mention it. You\'re a professional.', give: ['prove:hot', 'love+1', 'known:bea'], again: { text: `You slide the cocoa across before she asks. Bea wraps both stone hands around it.\n\n"You remembered," she says, and something in her face goes soft.`, give: ['love+1'] } },
      other: { text: '"…Thanks." She drinks it without a word. She\'s polite. She\'s also clearly somewhere else, glancing at the clock tower through the fogged-up window.' },
      asks: [
        { id: 'tower', again: true, label: 'Ask what she guards up there', give: ['fact:beaDawn'],
          text: '"The clock. The town. Mostly the pigeons, from each other."\n\nA pause. "You can see the whole valley from the top. Every light in every window. Everything except the sunrise." Her jaw works. "I\'m stone by then."' },
        { id: 'watched', label: 'Ask if gargoyles really freeze when watched', need: ['rule:watched'], give: ['love+1', 'fact:towerInvite'],
          text: 'Bea\'s mouth twitches. It might be the start of a grin. It\'s hard to tell, on basalt.\n\n"Come up the tower on your break," she says, "and find out."\n\nShe ducks out into the fog before you can decide whether that was a dare or a date.' },
        { id: 'curse', label: 'Ask about her curse', need: ['fact:beaCurse'], give: ['love+1'],
          text: 'She goes quiet for a long time.\n\n"Turned down the wrong man in 1926. He said if I loved stone so much, I could be it." She turns the mug in her big hands. "Agatha\'s tried every spell she has. Nothing sticks."\n\nA beat. "She tries too hard, Agatha. Always did."' },
      ],
      place: { id: 'tower', name: 'The Clock Tower', icon: '🕰️', desc: 'Two hundred stairs. One gargoyle.' },
      break: [
        { at: 0, title: 'Two Hundred Stairs', give: ['fact:beaDawn', 'love+1'],
          text: 'You climb the clock tower on your break. Bea is on the ledge, wings half-open against the wind, watching the town.\n\n"{name}. From the café." She doesn\'t look at you. "Nobody comes up here."\n\nYou sit with her anyway. Below, every window in Fogbottom glows. She points out who lives where, and who\'s feuding with whom, and which chimney has a family of bats she\'s named after presidents. It\'s nice. It\'s really nice.\n\nThen the gears above you start to grind toward midnight.' },
        { at: 4, need: ['rule:watched'], beat: true, title: 'Don\'t Blink', give: ['prove:watched', 'love+1'],
          text: 'Bea is waiting on the ledge, very still. A statue. A dare.\n\nYou watch her. She doesn\'t move. You watch her harder. Nothing. You remember what Marigold said, and you turn away to look at the town.\n\nOne second.\n\nWhen you turn back she\'s right beside you, close enough that you can feel the cold coming off her stone and the warmth underneath it. "Told you," she says, very low.\n\nYou don\'t look away again for a long time. She doesn\'t seem to mind.' },
      ],
      ending: { title: 'Sunrise, Finally', kicker: 'The Gargoyle Ending',
        text: `Half the town is on the tower stairs with thermoses and blankets. You're the one on the ledge beside her.\n\n"Twelve," Bea says, staring at the clock face like it might change its mind. "It struck twelve." She looks at you. "And you knew to look away, on the stairs. How'd you know that?"\n\n"Long story," you say. "I'm {name}, by the way."

"{name}," she repeats, like she's carving it somewhere.\n\nSo you tell her: you've been planning this all week. The cocoa. The dare. Every night you climbed those stairs. She laughs for the first time in a hundred years, and it sounds like a rockslide. When she wants to kiss you she has to wait for you to close your eyes, so you close them, and you keep them closed for a long, long time.\n\nThe sky goes grey. Then pink. Then gold.\n\nBea doesn't turn to stone. She sits beside you, wings wrapped around you both, and watches her first sunrise in a hundred years with her hand in yours.`,
        after: 'Every evening at seven, the bell clanks and a gargoyle ducks under the door frame. You have the cocoa ready before she asks.' },
    },
    {
      id: 'mabel', hour: '7 PM', name: 'Mabel', full: `Mabel Cho`, what: `Mothwoman · night librarian · 29`, color: '#b7a3d9', sigil: '🦋', fav: 'lavender', love: true,
      peek: `Mabel is at the window again, pretending to look at the pastry case. She's been circling the porch light.`,
      greet: {
        first: `A young woman in a cardigan hovers in the doorway, comes in, goes back out, and comes in again. Two big fuzzy antennae, a soft collar of moth fur, a library lanyard. She takes the stool closest to the lamp.\n\n"Hello. Sorry. I'm Mabel. I'm here for the pastries." She is looking directly at the lamp.\n\n"People say moths can't resist a light," she adds, to nobody. "I don't know who says that."`,
        again: `Mabel hovers in the doorway, comes in, and takes the stool closest to the lamp. "Hello. Sorry. I'm here for the pastries."

She is looking directly at you.`,
      },
      give: ['rule:moth'],
      loved: { text: `Warm milk, one spoon of honey, a pinch of lavender, stirred exactly eight times. Mabel watches every stir, and her antennae go straight up.\n\n"That's exactly it. That's exactly how I make it. Nobody makes it <em>exactly</em>." She holds the mug in both hands and doesn't drink it yet.\n\n"Thank you. I'm going to remember this."`, give: ['love+1', 'known:mabel'], again: { text: `Eight stirs. Mabel counts them under her breath, and her antennae go straight up again.\n\n"Exactly," she says. "Every time. Do you know how rare that is?"`, give: ['love+1'] } },
      other: { text: `"Oh. Thank you." She drinks it carefully, the way you eat dinner at someone else's house.\n\n"I usually have honey lavender milk," she says after a while. "Exactly the same every time. Sorry. That's not a complaint. It's information."` },
      asks: [
        { id: 'book', label: `Ask what she's been reading`, give: ['fact:mabelBook'],
          text: `"Nothing, right now. I wanted <em>The Held Night</em>. It's the library's only book on time spells, and it's been checked out since 1926."\n\nHer antennae twitch. "To A. Pell. I've sent forty-one overdue notices." A pause. "That's a lot of notices. I know."` },
        { id: 'light', label: `Ask why she always sits by the lamp`, need: ['known:mabel'], give: ['love+1', 'prove:moth'],
          text: `Mabel goes very pink.\n\n"It's true. The rule. Moths can't resist a light." She looks at the lamp, then at you, then at her milk. "I've been circling the café's porch light for three weeks. I told myself it was the pastries. It's not the pastries."\n\nShe says it plainly, like a fact from a book. "Everyone I've ever liked called me sweet. Then they called me a lot. So now I just say it, and at least I know."` },
        { id: 'chat', again: true, label: `Ask about the library`,
          text: `"The Fogbottom Free Library. Open all night, because most of the patrons are nocturnal." She brightens. "Did you know there's a Dewey number for ghosts? 133.1. There's a number for everything."` },
      ],
      place: { id: 'library', name: `The Fogbottom Free Library`, icon: '📚', desc: `Open all night. One lamp is on.` },
      break: [
        { at: 0, title: `After Hours`, give: ['love+1'],
          text: `The library is all tall shelves and one green lamp. Mabel gives you the tour in a whisper, even though nobody else is there. She knows the number of every shelf. She apologizes to a door when she bumps it.\n\nIn the stacks she reads to you from a book about moths, very seriously, and stops every page to tell you a fact that isn't in it.\n\nWhen the clock across the square starts to grind, she looks surprised. "Oh. I talked the whole time. Sorry." She doesn't look sorry. She looks happy.` },
        { at: 4, beat: true, title: `One Light Left`, give: ['love+1'],
          text: `Mabel walks through the library turning off the lamps, one by one, until only the one over your table is on.\n\n"So I can find you," she says. Then she hears it and goes pink to the tips of her antennae. "That's not a metaphor. Well. It is now."\n\nShe sits down across from you, then gets up and sits next to you instead. When she kisses you, her antennae brush your forehead, soft as dust. "Sorry," she whispers. "I'm not sorry. I'm practicing not saying sorry."` },
      ],
      ending: { title: `Overdue`, kicker: `The Mothwoman Ending`,
        text: `Mabel unlocks the reading room at the top of the library, the one with the big stained-glass window. "It faces east," she says. "I checked. Four times."\n\nYou sit on the floor under it with a blanket and a thermos of honey lavender milk, stirred eight times. The sky goes grey, then pink, and then the sun comes through the glass, and for the first time since you met her, Mabel's wings open all the way. They're huge and dusty lavender, and the colors from the window land on them like paint.\n\nShe says it first, plain as a fact: "I love you. That's not a lot. That's just true."`,
        after: `<em>The Held Night</em> is finally returned, forty-one notices late. Mabel waives the fine, and saves you the seat by the lamp, every night.` },
    },
    {
      id: 'tala', hour: '7 PM', name: 'Tala', full: `Tala Reyes`, what: `Troll · owns the gym Under the Bridge · 38`, color: '#ff7f5c', sigil: '💪', fav: 'shake', love: true,
      peek: `Tala comes in with a gym bag over one shoulder and a box of donuts under the other arm.`,
      greet: {
        first: `A woman fills the whole door frame, then turns sideways to fit through it. Warm brown skin, two small tusks, pointed ears, a coral tank top, arms like bridge cables, a little gold cross on a chain. She sets down a box of two dozen donuts.\n\n"For the wrestling team," she says. "They're twelve. They're always hungry." She squints at you. "Have <em>you</em> eaten today?"\n\nYou open your mouth. "That's a no," she says. "Trolls charge a toll, sweetheart. Mine's that you eat a donut."`,
        again: `Tala turns sideways through the door with two dozen donuts for the wrestling team. "There you are, sweetheart. Did you eat today? Don't lie to me."`,
      },
      give: ['rule:toll'],
      loved: { text: `You make it the way gym people make it: triple shot, mocha, two scoops, shaken until your arm hurts. Tala watches you shake it with real professional respect.\n\n"Okay, who told you?" She drinks half. "Nobody makes this for me. I make it for <em>them</em>."\n\nThen she slides a donut across the counter and waits, arms folded, until you eat the whole thing.`, give: ['love+1', 'known:tala'], again: { text: `"Okay, you're a pro now." Tala drinks half her shake and slides a donut across the counter. She waits, arms folded, until you eat it.`, give: ['love+1'] } },
      other: { text: `"Thank you, sweetheart." She drinks it to be polite.\n\n"Not enough protein in this to feed a sparrow, though. Next time, something with a scoop in it."` },
      asks: [
        { id: 'carry', label: `Ask what the heaviest thing she's ever carried was`, give: ['fact:talaLift', 'fact:agathaSand'],
          text: `"Ooh. Agatha Pell paid me in pie to carry stuff for her. Sandbags off the lake beach, the white sand by the willow. Fine. Easy."\n\nShe frowns. "Then this glass thing, taller than me, into her back room. Four hundred pounds, easy. And it <em>hummed</em>." She shivers. "Didn't like it. Liked the pie."` },
        { id: 'care', label: `Ask who takes care of her`, need: ['known:tala'], give: ['love+1', 'prove:toll'],
          text: `Tala laughs. Then she stops laughing, because you're still waiting for an answer.\n\n"Trolls charge a toll," she says slowly. "Everybody thinks it's money. It's not. It's one true thing. You can't cross till you tell me one." She looks at the donuts. "So here's mine. I'm tired. I take care of the whole town and I'm tired, and nobody ever asks."\n\nShe wipes her eyes with the heel of her hand. "Thank you for asking."` },
        { id: 'chat', again: true, label: `Ask about the wrestling team`,
          text: `"Undefeated in crying. Two and nine in wrestling." She beams. "I love them so much it's embarrassing."` },
      ],
      place: { id: 'gym', name: `Under the Bridge`, icon: '🏋️', desc: `A gym under the old stone bridge. The lights are on.` },
      break: [
        { at: 0, title: `Form Check`, give: ['love+1'],
          text: `Under the Bridge is a gym built, literally, under the old stone bridge: chalk dust, iron plates, a mural of a troll flexing that Tala swears isn't her.\n\nShe watches you deadlift exactly once, tuts, and fixes your back with two fingers. Then she sits you down on a bench and hands you a banana.\n\n"When did you last eat a real meal?" You honestly don't know. She does not like that.\n\n"Who takes care of you?" she asks, which is a strange question from someone who just made you deadlift. You're still thinking about it when the clock across town starts to grind.` },
        { at: 4, beat: true, title: `Spot Me`, give: ['love+1'],
          text: `She closed early. The lights are low and Nova's show is on the radio.\n\nTala lies down on the mat and puts her head in your lap like she's been waiting all week to do it. "Five minutes," she says.\n\nShe's asleep in four.\n\nYou sit very still and play with her hair. When she wakes up she looks up at you, mortified, already apologizing, and you kiss her before she can finish.\n\nIt's like being held by a mountain that's decided to be gentle.` },
      ],
      ending: { title: `I've Got You`, kicker: `The Troll Ending`,
        text: `When the hourglass is gone and the clock has struck its twelve, Tala finds you in the square.\n\n"You've been on your feet since six," she says, and picks you up like it's nothing. It is nothing, for her. She carries you all the way to the top of the old stone bridge and sets you down on the parapet, and sits beside you, and finally, finally sits still.\n\nThe river goes silver, then pink. She leans her head on your shoulder.\n\n"I've got you," you tell her.\n\nShe's quiet for a long time. "I've got you too."`,
        after: `You make her breakfast after every shift. On Sundays she sleeps in, and you let her.` },
    },

    /* ===================== 8 PM ===================== */
    {
      id: 'agatha', hour: '8 PM', name: 'Agatha', full: 'Agatha Pell', what: 'Witch · Pell\'s Bait & Hex · seventy-something', color: '#b98be0', sigil: '🔮', fav: 'coffee',
      peek: `Agatha checks her pocket watch. Then checks it again.`,
      greet: {
        first: 'A small woman in a fishing vest covered in pins (I ♥ WORMS, HEXES BY APPOINTMENT) bustles in, checking a pocket watch. Then checking it again.\n\n"Black coffee, dear, quick as you like. Big night. Busy night. Nothing unusual about the night at all."',
        again: `Agatha bustles in, pocket watch already open. "Black coffee, dear, quick as you like. Busy week."

She looks more tired than yesterday.`,
      },
      loved: { text: '"Oh, bless you." She downs it scalding.\n\n"You know what they say: a banshee only screams when something ends forever. So if you hear one tonight…" She stops. She snaps the watch shut. "Well. You won\'t. Good night!"', give: ['rule:scream', 'known:agatha'] },
      other: { text: '"Mm. Interesting choice." She drinks it anyway, eyes on the watch. "Lovely. Must dash. Busy night."' },
      asks: [
        { id: 'clock', label: 'Ask why the clock struck thirteen', need: ['fact:agathaClock'], give: ['rule:witch13', 'fact:agathaNervous'],
          text: 'Agatha drops her spoon. Then her watch. Then very nearly the mug.\n\n"Thirteen? Don\'t be silly, dear. Witches don\'t cast spells on Friday the 13th. Terrible luck. Everyone knows that."\n\nNobody asked her about spells.' },
        { id: 'sand', label: 'Ask what all the sand is for', need: ['fact:agathaSand'], give: ['fact:agathaNervous'],
          text: '"Sand? Bait. For sand worms. Very popular." She is sweating. "In the… sand worm… community."' },
        { id: 'book', label: `Ask about her overdue library book`, need: ['fact:mabelBook'], give: ['rule:witch13', 'fact:agathaNervous'],
          text: `"<em>The Held Night?</em> Overdue? Me?" Agatha laughs, very high. "Must be another A. Pell. Common name."

It is not a common name. She checks her watch three times before she finishes her coffee.` },
        { id: 'dawn', label: 'Tell her you found the hourglass', need: ['fact:agathaSpell'], give: ['rule:dawn', 'fact:blessing'],
          text: `Agatha looks at you for a long moment, and all the bustle goes out of her. She sits down.\n\n"A hundred years ago this Friday, he cursed her. And on the hundredth Friday the 13th, it finishes. She'll be stone for good." She turns her cup. "That hourglass has been holding it back. I fill it with sand from the beach where it happened. It isn't taking anymore. Friday at midnight, the last grain falls."\n\nShe wipes her eyes. "That thirteenth bell is the curse counting down. The old books say it breaks if someone stays with her until dawn, but nobody can while that clock keeps striking thirteen." She presses a tiny brass key into your hand. "The clock's key. Set it to strike twelve, and stay with her till sunrise. Before Friday, dear. I'm so tired."` },
        { id: 'chat', again: true, label: 'Ask about the bait shop',
          text: '"Bait, tackle, minor hexes. Mostly worms. The hex side\'s a hobby." She pats the pin that says HEXES BY APPOINTMENT. "Retirement is very busy."' },
      ],
    },

    {
      id: 'gia', hour: '8 PM', name: 'Gia', full: `Dr. Gia Moretti`, what: `Stitched woman · ER surgeon at St. Agnes`, color: '#ffd23a', sigil: '🩺', fav: 'espresso', love: true,
      peek: `Gia is in scrubs, half asleep on her feet, already reaching over the counter for the espresso machine.`,
      greet: {
        first: `A woman in scrubs comes in like she's been awake since the Truman administration, which she may have been. Olive skin crossed with neat stitch lines, one brown eye and one green, dark hair in a bun held up with a pen. Her left forearm is sleek matte metal.\n\n"Quad," she says. "Please. Before my shift. I'm Gia. I'm a doctor. I'm going to sit down for four minutes."\n\nShe sits. "People say you can't make a monster love you. People are right. Somebody tried."`,
        again: `Gia comes in wearing scrubs and sits down like it's a surgical procedure. "Quad. Please. Four minutes. You know the drill."`,
      },
      give: ['rule:stitched'],
      loved: { text: `Four shots, no sugar, in the smallest cup you own. Gia drinks it in one go and opens both eyes, the brown one and the green one.\n\n"Oh, that's correct," she says. "That's medically correct."\n\nThen she falls asleep on the counter. You let her. At 8:04 exactly she wakes up, says "thank you" like she means it, and isn't embarrassed at all.`, give: ['love+1', 'known:gia'], again: { text: `Four shots, smallest cup. Gia drinks it and falls asleep on the counter for exactly four minutes, like last time.\n\nWhen she wakes up, her hand is on yours. She doesn't move it.`, give: ['love+1'] } },
      other: { text: `"Mm." She drinks it. "That's a beverage."\n\nShe looks at the espresso machine with deep longing. "Four shots," she says. "For future reference. In case there's a future."` },
      asks: [
        { id: 'er', label: `Ask about her shift`, give: ['fact:giaER'],
          text: `"Same as every night. Fender-bender at nine. Werewolf with a splinter at ten." She rubs her eyes. "And at 11:40, Agatha Pell. Chest pains. Every single night."\n\nShe frowns. "Her heart's fine on every test. It's just tired. Like she's been holding up something heavy for a very long time." A pause. "You can't hold a thing like that forever. Not at her age."` },
        { id: 'made', label: `Ask who made her`, need: ['known:gia'], give: ['love+1', 'prove:stitched'],
          text: `"A man named Albrecht, 1931. He wanted a wife, so he built one out of parts." She flexes her metal hand. "I wanted a medical degree. I got the degree."\n\n"He kept saying he'd made me, so I had to love him. That's the thing about anyone. You can't make them love you. You can only make them leave." She looks at you. "So I left. And I built this arm myself. Nobody's ever been allowed to hold the screwdriver."` },
        { id: 'chat', again: true, label: `Ask how long she's been a doctor`,
          text: `"Since 1958. I've set every bone in this town at least once." She considers. "I've set Pip's wing four times. She doesn't learn."` },
      ],
      place: { id: 'roof', name: `St. Agnes Roof`, icon: '🏥', desc: `The hospital roof. One bench. Her break's at eleven too.` },
      break: [
        { at: 0, title: `Fifteen Minutes`, give: ['love+1'],
          text: `The roof of St. Agnes is one bench, a lot of wind, and the whole valley below. Gia is on the bench with her eyes closed. "Fifteen minutes," she says, without opening them. "Then somebody's going to be on fire."\n\nShe notices the burn on your hand from the espresso machine before you do. She takes your wrist, turns it to the light, and wraps it in gauze from her pocket, quick and careful.\n\nWhen she's done, she doesn't let go right away. Neither of you mentions it.` },
        { at: 4, beat: true, title: `The Screwdriver`, give: ['love+1'],
          text: `Gia's arm is acting up: a stuck joint, a finger that won't close. She's trying to fix it one-handed on the bench, swearing quietly in Italian.\n\nThen she stops, and holds the tiny screwdriver out to you.\n\n"Quarter turn. Clockwise. Gently." You do it. The finger closes. She looks at her hand, then at you, for a long time.\n\n"I've never let anyone hold the screwdriver," she says, and kisses you like it's the first thing all night she hasn't had to think about.` },
      ],
      ending: { title: `Off Shift`, kicker: `The Stitched Woman Ending`,
        text: `"Agatha's fine, by the way," Gia says, when you find her on the hospital roof. "Her heart stopped hurting at 12:01. Like she put something down."\n\nAt six her pager goes off for shift change. Gia looks at it. Then she turns it off.\n\n"First time in twenty years," she says, "I'm not going back in."\n\nYou watch the sun come up over the valley from her bench. She makes it eleven minutes before she falls asleep on your shoulder. "Wake me if anyone's dying," she mumbles. "Otherwise, don't."`,
        after: `Gia takes her first vacation since 1958. She spends it in the café's corner booth, asleep, holding your hand.` },
    },
    {
      id: 'kay', hour: '8 PM', name: 'Kay', full: `Kavya "Kay" Rao`, what: `Minotaur · Rao & Daughter Auto · 34`, color: '#d64545', sigil: '🐂', fav: 'coldbrew', love: true,
      peek: `Kay comes in wiping grease off her hands, ducking so her horns clear the door.`,
      greet: {
        first: `A big woman ducks in so her horns clear the door frame. Brown skin, short curly hair, two small curved horns, a septum ring, forearms like bridge cables, a red work shirt.\n\n"Hey. Kay. Rao & Daughter Auto, across the square." She sits. The stool creaks and decides to live. "Your back tire's low, by the way. The bike out back. I'll fix it."\n\nShe will not be thanked for this. "Minotaurs can't resist a maze. That's the one true thing about me. Everything else is just cars."`,
        again: `Kay ducks in so her horns clear the door. "Hey, buddy. Bike running okay? Course it is. I fixed it."`,
      },
      give: ['rule:maze'],
      loved: { text: `You don't bother with a glass. You fill a whole jug with cold brew and slide it across.\n\nMo looks at the jug. She looks at you. "Oh, you <em>get</em> it," she says, and laughs, big and surprised. She drinks it like water after a long shift.\n\n"Okay. You're my buddy now. That's just what's happening."`, give: ['love+1', 'known:kay'], again: { text: `A whole jug, no glass. Kay grins and clinks it against your coffee cup. "Buddy," she says. Then, after a second: "Best buddy."`, give: ['love+1'] } },
      other: { text: `"Thanks, buddy." She drinks it in two swallows. "Little small, though. I'm more of a by-the-jug girl."` },
      asks: [
        { id: 'lock', label: `Ask about the strangest job she's ever done`, give: ['fact:kayLock'],
          text: `"Agatha Pell. Last fall. Or every fall? Feels like it's always fall." Kay frowns. "She wanted a vault lock on the back room of the bait shop. A <em>bait shop</em>. Six tumblers, steel door, the works."\n\nShe shrugs. "I built it. I can open it. Not that I would." A pause. "Unless somebody had a really good reason."` },
        { id: 'dream', label: `Ask what she wanted to be, before the garage`, need: ['known:kay'], give: ['love+1'],
          text: `Kay turns the jug around in her hands.\n\n"Architect," she says, like she's confessing to something. "Got into school and everything. Then Dad got sick, and somebody had to keep the garage open."\n\nShe shrugs one huge shoulder. "I build the hedge maze behind the library every spring. Redesign it from scratch. That's my building." A long pause. "Never told anybody that. Don't know why I told you."` },
        { id: 'chat', again: true, label: `Ask about the garage`,
          text: `"Rao & Daughter. Dad painted the '& Daughter' on the sign the day I was born." She smiles into her jug. "I kept it. Even though it's just Daughter now."` },
      ],
      place: { id: 'garage', name: `Rao & Daughter Auto`, icon: '🔧', desc: `The garage door is half up. The radio's on.` },
      break: [
        { at: 0, title: `Tune-Up`, give: ['love+1'],
          text: `The garage smells like motor oil and cold brew. Nova's show is on the radio. Kay has your bike up on the bench, and she's fixing the tire she told you about, and the brakes, and something called a derailleur you didn't know was broken.\n\nYou hand her wrenches. She tells you what each one is for. You'll forget. You don't care.\n\n"There," she says, spinning the wheel. "Good as new, buddy." She claps you on the shoulder. Her hand stays there a second longer than a buddy's would.` },
        { at: 4, beat: true, title: `The Center of the Maze`, give: ['love+1', 'prove:maze'],
          text: `Kay takes you to the hedge maze behind the library. It's dark, and she doesn't need a flashlight. She doesn't even slow down at the turns. "Minotaur," she says, when you ask. "It's the one thing."\n\nAt the center there's a bench. Just big enough for two.\n\nYou sit. She sits. You kiss her, because somebody has to. Kay goes very still.\n\n"Oh," she says. "<em>Oh.</em> Was that a date? Have we been dating?" She thinks about it. "We've been dating for like a week, haven't we."` },
      ],
      ending: { title: `The Center of the Maze`, kicker: `The Minotaur Ending`,
        text: `Kay walks you back through the maze in the last of the dark, one hand in yours and one trailing along the hedge.\n\nAt the center she sits you down on the bench for two. "Watch," she says.\n\nThe sun comes up, and it hits the bench first, before the hedges, before the library, before anything else in Fogbottom. A perfect gold square, just for the two of you.\n\n"I built it that way," Kay says, very quietly. "Every spring. I never told anybody that part."`,
        after: `Kay finally applies to architecture school, online, nights. Every spring she builds a new maze. The center always has the same bench for two.` },
    },

    /* ===================== 9 PM ===================== */
    {
      id: 'nova', hour: '9 PM', name: 'Nova', full: 'Niamh "Nova" Quill', what: 'Banshee · night DJ on KWAIL, 13 on your dial', color: '#7fd8ea', sigil: '🎧', fav: 'hibiscus', love: true,
      peek: `Nova drifts in, boots not quite touching the floor. The temperature drops three degrees.`,
      greet: {
        first: 'The temperature drops three degrees. A woman with silver hair to her waist and a leather jacket held together by safety pins drifts in. Her boots don\'t quite touch the floor.\n\nShe looks at you for too long. "Huh. New." Black nails drum the counter. "Bad week to be new."',
        again: `Nova drifts in and props her elbows on the counter. "{day}, {name}. You look tired. Join the club. We have jackets."`,
      },
      loved: { text: 'You slide over an iced hibiscus before she orders. Her eyebrows go up.\n\n"Okay. Okay, that\'s… annoyingly correct." She sips. The ice in her glass frosts over. "Don\'t get cocky, barista."', give: ['love+1', 'known:nova'], again: { text: `Iced hibiscus, before she orders. The ice frosts over. "Correct again," Nova says. "Stop being good at this. It's unsettling."`, give: ['love+1'] } },
      other: { text: '"Hot drinks make me sneeze, and banshee sneezes break windows." She slides it back. "Learn the menu, rookie."' },
      asks: [
        { id: 'week', label: `Ask about the screaming at midnight`, need: ['proven:clock13'], give: ['love+1', 'fact:novaWeek'],
          text: `"That was me. Every midnight for a month." She doesn't look up. "Banshees hear endings coming, like thunder before a storm. This one's close. Friday."\n\nShe stirs her ice. "And the whole town just tells me to keep it down."` },
        { id: 'scream', label: 'Ask who she screams for at midnight', need: ['rule:scream', 'fact:novaWeek'], give: ['love+1', 'prove:scream', 'fact:novaBea'],
          text: 'Nova goes quiet. The lights flicker.\n\n"Bea," she says at last. "Banshees scream when something ends forever. Every midnight this week, it\'s her. Friday at midnight, something ends her, for good."\n\nShe stares into her drink. "I\'ve been screaming it for a month. You try that and stay charming."' },
        { id: 'chat', again: true, label: 'Ask what she plays on her show',
          text: '"Sad girl music for monsters. Requests from the dead. A lot of Patsy Cline."\n\nShe points at you. "Call in at eleven and I\'ll dedicate one to you. Something about being annoying."' },
      ],
      place: { id: 'radio', name: 'The KWAIL Booth', icon: '📻', desc: 'Nova\'s show is on air. She might let you in.' },
      break: [
        { at: 0, title: 'Dead Air', give: ['love+1'],
          text: 'The KWAIL booth is a closet full of records and cobwebs at the top of the old hotel. Nova is mid-song, headphones on.\n\nShe sees you through the glass and kills the mic. "Out."\n\nYou don\'t leave. She plays a song called <em>Get Lost</em> and dedicates it to you on air. Then, when she thinks you aren\'t looking, she turns the space heater toward your chair.' },
        { at: 2, title: 'Requests', give: ['love+1'],
          text: 'This time Nova lets you in without a fight. She hands you the request line and a pair of headphones that are mostly tape.\n\nThe dead call in. A drowned sailor wants a sea shanty. A poltergeist wants something "with a beat." You take requests and she plays them, and twice your hands touch over the record crate and neither of you says anything.\n\n"You\'re okay at this," she mutters. From Nova, that\'s practically a sonnet.' },
        { at: 4, beat: true, title: 'Off the Air', give: ['love+1'],
          text: 'Nova puts on a long record and turns off the ON AIR light.\n\n"Every night this week I\'ve dreaded midnight," she says. "This is the first one I didn\'t want to end." She tucks a strand of hair behind your ear like she\'s been thinking about it for a while.\n\nShe kisses you, quick and cold and a little desperate, like she\'s been thinking about it all week.\n\nThe record skips. Midnight is coming.' },
      ],
      ending: { title: 'Dedicated to You', kicker: 'The Banshee Ending',
        text: `The clock strikes twelve. Only twelve. In the KWAIL booth, Nova opens her mouth out of a month of habit, and nothing comes out.\n\nNo scream. Nothing ending. She sits down hard on the record crate.\n\n"Oh," she says, very small. Then she grabs the mic. "Fogbottom, this is KWAIL, and for the first time in a long time, I've got no idea what song comes next."\n\nShe plays everything. Every request from every caller she's hung up on all month. You dance in the booth, badly, in the cord of her headphones. At dawn she plays the last song of the night, and then the first song of a morning she isn't dreading.\n\n"Worth it, {name}," she says. She kisses you properly this time, warm and unhurried, like there's finally a tomorrow to get to.`,
        after: 'KWAIL\'s new late-night co-host takes requests from the dead every Friday. The station manager pretends not to notice the two of you kissing during the long songs.' },
    },
    {
      id: 'lolly', hour: '9 PM', name: 'Lolly', full: `Dolores "Lolly" Morales`, what: `Lake monster · Morales Boat Rental · 56`, color: '#3fb6a8', sigil: '🦕', fav: 'latte', love: true,
      peek: `Lolly arrives on a curl of lake fog and very good perfume.`,
      greet: {
        first: `The door opens on a curl of lake fog, and then on a woman: tall, soft, warm brown skin, a long graceful neck, in a teal wrap dress with a pattern of tiny boats. Gold hoops. Little frilled fins behind her ears. She leaves damp footprints all the way to her stool.\n\n"Ay, a new face! Come here, let me look at you." She looks. She takes her time. "I flirt with everyone, cariño. Don't let it go to your head." A wink. "Let it go a <em>little</em> to your head."\n\nShe tucks her feet up. "And don't ask me to dance. Lake monsters never come all the way out of the water. Everybody knows that."`,
        again: `Lolly arrives on a curl of lake fog and perfume. "Ay, my favorite troublemaker." She leaves damp footprints all the way to her stool.`,
      },
      give: ['rule:lake'],
      loved: { text: `You make it the old way: cinnamon stick, piloncillo, a clay mug, and then (you check her face) a splash.\n\nLolly takes a sip and laughs, low and delighted. "Oh, you <em>troublemaker</em>."\n\nThen she holds the mug in both hands and goes quiet. "My Marisol used to make it exactly like this. Every Sunday, forty years." She smiles at you, a little wet around the eyes. "Gracias, mi vida."`, give: ['love+1', 'known:lolly'], again: { text: `Café de olla, and a splash. Lolly laughs low. "You keep this up, cariño, and people will talk." She looks very pleased about it.`, give: ['love+1'] } },
      other: { text: `"Mm, thank you, cariño." She sips it and makes a polite face.\n\n"Next time put something in it. Something warm, with cinnamon. And a splash." She pats your hand. "I'm fifty-six, not dead."` },
      asks: [
        { id: 'sand', label: `Ask if anything strange has been happening at the lake`, give: ['fact:lollySand', 'fact:agathaSand'],
          text: `"Strange? Ay, it's Fogbottom." Then she thinks. "Agatha Pell, though. Three in the morning, out on the little beach by the old willow, filling sandbags. White sand. Pure white."\n\nShe lowers her voice. "That's where it happened. Where that man cursed Bea, in 1926. Nobody goes there. Except Agatha, I guess."` },
        { id: 'marisol', label: `Ask about Marisol`, need: ['known:lolly'], give: ['love+1'],
          text: `Lolly turns her ring around and around on her finger.\n\n"Twelve years gone. Married thirty-one. She could fix any engine and she couldn't swim at all, can you imagine? She married a lake monster." A soft laugh. "Everybody keeps asking if I'm fine, and I am. I'm fine."\n\nShe looks at you. "But I'm getting tired of fine, cariño."` },
        { id: 'chat', again: true, label: `Ask about the boats`,
          text: `"Eleven rowboats, all named after my exes. The swan boat is named after my accountant." She sips. "Long story. Very good story. Not tonight."` },
      ],
      place: { id: 'dock', name: `Morales Boat Rental`, icon: '🚣', desc: `A dock, a shack, eleven rowboats.` },
      break: [
        { at: 0, title: `Rowboats`, give: ['love+1'],
          text: `Morales Boat Rental is a dock, a shack, and eleven rowboats named after Lolly's exes. She rows you out in one named Gloria. "Not <em>that</em> Gloria. A different Gloria. Fogbottom has a lot of Glorias."\n\nThe lake is black glass and fog. She tells you filthy jokes about fish. She laughs at all of them herself, which makes them funnier.\n\nWhen it's time to go back she slips over the side and pushes the boat to the dock from the water, and helps you up onto the pier. She stays in the lake, arms folded on the boards, watching you go.` },
        { at: 4, beat: true, title: `All the Way Out`, give: ['love+1', 'prove:lake'],
          text: `Tonight Lolly rows you back to the dock, and then, slowly, she stands up.\n\nWater runs off her. She climbs the ladder. She walks up the pier on bare feet, past the shack, past the last post, all the way out of the lake. She has to hold your arm to do it. She's shaking a little.\n\n"Twelve years I haven't come out for anybody," she says. "Don't make a thing of it."\n\nYou make a thing of it. She kisses you at the end of the pier while a bolero plays from the radio in the shack, and she doesn't go back in the water until the clock starts to grind.` },
      ],
      ending: { title: `All the Way Out`, kicker: `The Lake Monster Ending`,
        text: `Somebody brought a boombox to the square. Somebody else put on a bolero. Lolly walks right up out of the fog, dripping, and holds out her hand.\n\n"I told you not to ask me to dance," she says. "So I'm asking you."\n\nShe dips you in the middle of the square, and half of Fogbottom applauds.\n\nYou watch the sunrise from the end of her dock, her arm around you, her feet in the water. She sings along to the radio in Spanish, softly, like she forgot anyone could hear.\n\n"Marisol would have liked you," she says, when the sun is all the way up. She smiles. "Finally."`,
        after: `Lolly renames the swan boat after you. Her accountant is furious.` },
    },

    /* ===================== 10 PM ===================== */
    {
      id: 'marigold', hour: '10 PM', name: 'Marigold', full: 'Marigold Bogg', what: 'Swamp creature · gardener · Dot\'s wife', color: '#7cc865', sigil: '🌿', fav: 'matcha',
      peek: `Marigold squelches in with a frog in her hair.`,
      greet: {
        first: 'Something green and dripping squelches through the door, shakes a fern off her head, and beams at you with far too many teeth. Then at your name tag.\n\n"{name}! Welcome, welcome! Has my wife been gossiping? She has. She always does. I\'m Marigold."',
        again: `Marigold squelches in, beaming. "Has my wife been gossiping again? She has, hasn't she."`,
      },
      loved: { text: '"Bog matcha!" She hugs the mug. A little frog climbs out of her hair to look.\n\n"Okay, okay, a trade. Here\'s one even Dot doesn\'t know: gargoyles don\'t move while you\'re watching them. Never. So if Bea ever wants to get close to someone, she has to wait for them to look away." She sighs, delighted. "Isn\'t that the most romantic thing you\'ve ever heard?"', give: ['rule:watched', 'known:marigold'] },
      other: { text: '"Ooh, crunchy." She politely picks a leaf out of it that you definitely didn\'t put there. "Thank you, sweetheart."' },
      asks: [
        { id: 'agatha', label: 'Ask about Agatha Pell', give: ['fact:agathaSand'],
          text: '"Agatha? Sweet woman. Bit frazzled. She\'s been buying sand from my garden center. Bags and bags of it. Fine white sand, the kind you\'d put in an…" She frowns. "Well. I don\'t know what you\'d put it in. Not bait."' },
        { id: 'dot', again: true, label: 'Ask how she met Dot',
          text: '"Crawled out of the swamp in 1842 and saw a woman in linen sitting on a rock, reading. Asked her to dance."\n\nMarigold sighs happily. "She said no. Then she said yes. We got married the minute it was legal, and we were engaged a long, long time before that."' },
      ],
    },
    {
      id: 'amira', hour: '10 PM', name: 'Amira', full: `Amira Sterling`, what: `Sphinx · owns half of Fogbottom · ageless`, color: '#e0b040', sigil: '🦁', fav: 'pourover', love: true,
      peek: `Amira Sterling is standing in the middle of the café, looking at the walls like she's already bought them.`,
      greet: {
        first: `The door opens and the whole room straightens its back. A woman in a black high-collared coat: deep brown skin, gold-lined eyes, a thick dark mane, two tawny lion ears.\n\nShe doesn't sit. She surveys. "Amira Sterling. I own the building." A glance at you. "And the clock tower. And the bank. You'll want to be nice to me."\n\nA smile like a closing argument. "They say never answer a sphinx's riddle wrong. They're right."`,
        again: `Amira Sterling stands in the middle of the café, surveying the walls. "Still mine," she says. "Pour-over. Ninety-six degrees."`,
      },
      give: ['rule:riddle'],
      loved: { text: `You heat the water and watch the thermometer like it owes you money. Ninety-six. Not ninety-five. You pour slowly.\n\nAmira takes one sip, and closes her eyes. Something happens at the corner of her mouth that is almost, but not quite, a smile.\n\n"Ninety-six," she says. "Hm."\n\nFrom Amira, that's a standing ovation.`, give: ['love+1', 'known:amira'], again: { text: `Ninety-six degrees. Amira sips, and says nothing at all, which you're beginning to understand is the highest compliment she has.`, give: ['love+1'] } },
      other: { text: `She takes one sip and sets it down. "Ninety-one degrees. And the wrong drink."\n\n"Pour-over," she says. "Ninety-six. Write it down." She doesn't finish it.` },
      asks: [
        { id: 'tower', label: `Ask about the clock tower`, give: ['fact:amiraTower'],
          text: `"Mine since 1888. I bought it because it was the tallest thing in town, and I like to see."\n\nShe tilts her head. "Agatha Pell has had the winding key since 1926. Nobody touches my clock without answering my riddle. Agatha answered it right, once. She's been very sad ever since." Her ears flick. "If someone else wanted to touch my clock, they would have to answer it too."` },
        { id: 'riddle', label: `Ask her for a riddle`, need: ['known:amira'], give: ['love+1', 'prove:riddle'],
          text: `"What do you call a woman who has outlived everyone she ever loved?"\n\nYou think about it. You don't answer. You just look at her.\n\nAmira's ears go back. "That's the right answer," she says quietly. "Silence. Nobody gets it." She turns her cup. "The last man who answered wrong was in 1951. I haven't spoken to him since. He's still alive. He waves."\n\n"Everyone I love, I outlive," she says. "So I buy buildings. Buildings stay."` },
        { id: 'chat', again: true, label: `Ask why she wants the café`,
          text: `"I already own the building. I want the <em>café</em>." She looks around at the mismatched mugs and the wobbly third stool. "It's the only place in town that stays open all night. I like places that stay."` },
      ],
      place: { id: 'penthouse', name: `The Penthouse`, icon: '🏙️', desc: `Above the bank. She left the door unlocked. On purpose.` },
      break: [
        { at: 0, title: `Riddles`, give: ['love+1'],
          text: `Amira's penthouse is all velvet, gold and windows. She pours you a drink you can't pronounce and proposes a game: riddles. Loser answers a question, truthfully.\n\nShe wins. She wins again. She asks what you were doing before Fogbottom, and what you're afraid of, and whether you've ever been in love, and she listens to every answer like she's going to buy it.\n\nSomewhere around the fifth riddle, you realize the questions have stopped being about winning.` },
        { at: 4, beat: true, title: `The Answer`, give: ['love+1'],
          text: `Riddles again. This time you win. Then you win again. Then a third time.\n\nAmira sets down her glass. "I let you win," she says. "All three. I've never done that." Her ears are flat with embarrassment. "I wanted to see your face when you won."\n\nYou ask if she liked it. She kisses you instead of answering, slow and certain, like a woman who has had a very long time to decide what she wants.` },
      ],
      ending: { title: `The Answer`, kicker: `The Sphinx Ending`,
        text: `Amira takes you up to the penthouse while the town keeps watch on the tower. On the table by the window is a single folded paper. "The deed to the café," she says. "It's yours."\n\nYou start to say you can't. "It's not a gift," she says. "It's a riddle. What keeps a woman like me in one place?"\n\nThe sun comes up over Fogbottom, gold on her gold. You don't answer. You just stay.\n\n"Correct," says Amira Sterling, and takes your hand.`,
        after: `The Last Drop has a new owner, and she's the barista. Amira still comes in every night for a pour-over at ninety-six degrees, and leaves a tip that is frankly obscene.` },
    },
    {
      id: 'hollis', hour: 'any', appears: ['rule:stairs'], name: 'Hollis', full: `Hollis`, what: `Shadow · lives under the back stairs`, they: true,
      unmet: { name: `Under the stairs`, what: `Something is down there` },
      color: '#4b3fa8', sigil: '🌑', fav: 'coffee', love: true,
      peek: `The door to the back stairs is open a crack. It's very dark under there.`,
      greet: {
        first: `You take a mug and go down to the back stairs. It's dark under there. Darker than dark should be.\n\nTwo soft lights blink open. Eyes.\n\n"Oh," says a voice, low and careful. "You're looking. Nobody looks." A long shape folds itself smaller. "Please don't scream. Everyone screams."\n\nYou don't scream.\n\n"Oh," the shadow says again, softer. "I'm Hollis."`,
        again: `You take a mug down to the back stairs. Two soft lights blink open, then crinkle at the corners.\n\n"You came back," Hollis says. "Nobody comes back."`,
      },
      give: ['prove:stairs'],
      loved: { text: `You pour the last of the pot, the bitter bit at the bottom that everyone else leaves, and set it on the bottom step.\n\nA long dark hand takes it. "The end of the pot," Hollis says. "That's mine. Nobody knows that's mine."\n\nTheir eyes go soft and crescent-shaped. "Thank you."`, give: ['love+1', 'known:hollis'], again: { text: `The end of the pot, on the bottom step. A dark hand takes it, and lingers on yours for a second.\n\n"You remembered," Hollis says. "You keep remembering."`, give: ['love+1'] } },
      other: { text: `A dark hand takes the mug, very carefully. "Thank you."\n\nA sip. "I usually have what's left in the pot at closing," they say. "The bitter part. I like the bitter part."` },
      asks: [
        { id: 'curse', label: `Ask what they've heard down here`, give: ['fact:hollisCurse', 'rule:dawn'],
          text: `"Shadows hear everything. That's mostly what we do." Their eyes drift up, toward the square, toward the tower.\n\n"I heard it the night it happened. 1926. The man who cursed the gargoyle said all of it out loud, because men like that like the sound of themselves." Hollis says it word for word, in a voice that isn't theirs: "<em>Stone she'll be, and stone she'll stay, unless one stays with her till day.</em>"\n\n"It breaks," Hollis says, "if somebody stays with her until dawn. Nobody ever asked me."` },
        { id: 'scream', label: `Ask why everyone screams`, need: ['known:hollis'], give: ['love+1'],
          text: `"I don't know. The eyes, maybe. Or the dark. Or that I'm big." They fold smaller again. "I don't want to scare anybody. I just like it under here. It's quiet, and the coffee's close."\n\nA long pause. "You didn't scream. I keep thinking about it."` },
        { id: 'chat', again: true, label: `Ask how long they've lived here`,
          text: `"Longer than the café. There was an under-the-stairs here before there were stairs." They seem pleased about that. "I like the café better. It smells nice."` },
      ],
      place: { id: 'stairs', name: `Under the Stairs`, icon: '👀', desc: `The back stairs. Lights off.` },
      break: [
        { at: 0, title: `In the Dark`, give: ['love+1'],
          text: `You sit on the bottom step in the dark. Total dark. You can't see your own hand. You can see two soft lights, a little above you, a polite distance away.\n\nHollis talks. Slowly at first, then more. They tell you every song they've heard through the floorboards since 1890, and which ones the café's customers sing along to, and which ones they sing along to, quietly, when the café is closed.\n\nWhen the clock starts to grind, the lights blink. "You stayed the whole time," Hollis says, surprised.` },
        { at: 4, beat: true, title: `Lights On`, give: ['love+1'],
          text: `You find the light switch at the bottom of the stairs. "Can I?" you ask.\n\nA long silence. "Okay," Hollis says. "Okay. Yes."\n\nThe bulb comes on. They're tall, and soft at the edges, broad in the shoulders, made of deep indigo dark, with those two gentle eyes. Their hands are pressed over where their mouth would be. They're waiting for you to scream.\n\n"Hi," you say.\n\nHollis laughs, a sound like a cello, and kisses you. It's like being kissed by the night itself, if the night were very shy.` },
      ],
      ending: { title: `Lights On`, kicker: `The Shadow Ending`,
        text: `Hollis has never seen a sunrise. Shadows don't, usually.\n\nThey come up out of the stairs for the first time in a hundred years and stand with you at the café's big front window, half behind you, holding your hand very tight.\n\nThe sky goes grey. Hollis gets a little thinner at the edges, and you hold on, and they don't fade. They just go softer, like the light is being kind about it.\n\n"Oh," Hollis says, as the gold comes across the square and through the glass and onto both of you. "Oh. It's <em>warm</em>."`,
        after: `Hollis moves out from under the stairs, mostly. They work the café's late shift now. Customers who come in after midnight say the coffee is excellent and the barista's eyes are very beautiful.` },
    },
  ];

  /* night 2: you find the owner's note, and Hollis starts showing up in the "who do you sit with" list */
  LC.NOTE = { give: ['rule:stairs'], toast: `📜 A note taped inside the register: "Don't look for the thing under the stairs."` };

  LC.HOURS = ['6 PM', '7 PM', '8 PM', '9 PM', '10 PM'];

  /* ---------- the one place that isn't a person's: the mystery ---------- */
  LC.SHOP = { id: 'shop', name: 'Pell\'s Bait & Hex', icon: '🪱', desc: 'Closed. Lights on in the back.', locked: 'You have no reason to snoop… yet.' };

  LC.SCENES = {
    shopFind: { title: 'Pell\'s Bait & Hex', text: 'The bait shop door is unlocked. Of course it is. It\'s Fogbottom.\n\nPast the worm fridge and a rack of rubber frogs, a curtain hides the back room. Behind it, taller than you, is an hourglass. Fine white sand. Brass fittings. It hums.\n\nIt\'s almost empty. The last of the sand is trickling down, grain by grain, and a little brass plate on the base says, in Agatha\'s handwriting, <em>FRIDAY</em>.\n\nSo much for witches not casting spells on Friday the 13th.' },
    shopAgain: { title: 'The Hourglass', text: 'The hourglass is still there in the back of the bait shop, humming, a little emptier than yesterday.\n\nAgatha would know what it\'s for. You should ask her.' },
    shopWait: { title: 'The Hourglass', text: `The hourglass is still there, humming, a little emptier than yesterday.\n\nYou have Agatha's key in your pocket and her blessing. All that's left is choosing the night. Any night before Friday's midnight.` },
  };

  /* ---------- the finale: once you have Agatha's key and know about dawn, your break becomes this ---------- */
  LC.FINALE = {
    title: 'Twelve. Only Twelve.',
    text: `At 11:30 you take Agatha's brass key up the clock tower and set it right.\n\nAt midnight the clock strikes twelve. Only twelve. For the first time all week, across town, nobody screams.\n\nWord spreads the way it always does in Fogbottom: instantly, and slightly wrong. By one in the morning half the town is on the tower stairs with thermoses and blankets, keeping Bea company until the sun comes up.`,
    /* one line for each thing you've found out, in this order */
    pieces: [
      ['amiraTower', `Amira Sterling unlocks the clock tower herself. "No riddle tonight," she says. "I'm feeling generous. Don't get used to it."`],
      ['pipKey', `Pip turns up with the little brass key she "borrowed" from Agatha's crate. A spare, for the clock. "Just in case," she says. "I wasn't gonna keep it. Probably."`],
      ['ruthieGears', `Ruthie climbs up with her toolbox and sets the gears back the way she built them in 1979. "Twelve bells," she says. "Like God and the union intended."`],
      ['kayLock', `Kay opens the vault door on the bait shop's back room in eleven seconds flat. "I built it," she says. "Obviously I can open it."`],
      ['talaLift', `Tala carries the empty hourglass out of the bait shop like a sack of flour. Agatha won't be needing it. Four hundred pounds of glass and brass, and she doesn't put down her donut.`],
      ['lollySand', `Lolly pours the white sand back onto the beach by the willow, where it came from, and says something to the lake in Spanish that sounds like a prayer.`],
      ['mabelBook', `Mabel stamps <em>The Held Night</em> RETURNED, forty-one notices late, and Agatha bursts into tears and thanks her.`],
      ['giaER', `At 11:40, for the first time all week, Agatha doesn't come into the ER. Gia finds her on the tower stairs instead and checks her pulse. "Your heart's fine," Gia says. "It just needed to put something down."`],
      ['hollisCurse', `At the bottom of the tower stairs, where nobody looks, two soft lights blink. Hollis is keeping watch too, the only way they know how.`],
      ['novaBea', `Nova gets on the air: "Fogbottom, this is KWAIL. Everybody to the clock tower. Bring a blanket. Nobody sleeps tonight."`],
    ],
    ask: 'Dawn is coming. Who do you watch it with?',
    notYet: 'Not tonight. Take a normal break.',
    lastNight: 'It\'s Friday the 13th. This is your last chance.',
  };

  LC.MIDNIGHT = {
    1: `At 11:59 the café goes quiet. Fog presses against the windows.\n\nThe clock tower begins to strike. You count without meaning to. Ten. Eleven. Twelve.\n\n<em>Thirteen.</em>\n\nSomewhere across town a woman screams, long and silver and heartbroken. The lights flicker and come back.\n\nNobody else in the café even looks up.`,
    '*': `The clock strikes thirteen again, a little louder than last night. Somewhere across town, Nova screams.`,
    knows: `You know who she's screaming for now.`,
  };

  /* the seven nights. The curse comes due at midnight on the last one. */
  LC.DAYS = [
    { short: 'Sat', date: 7, name: 'Saturday' }, { short: 'Sun', date: 8, name: 'Sunday' }, { short: 'Mon', date: 9, name: 'Monday' },
    { short: 'Tue', date: 10, name: 'Tuesday' }, { short: 'Wed', date: 11, name: 'Wednesday' }, { short: 'Thu', date: 12, name: 'Thursday' },
    { short: 'Fri', date: 13, name: 'Friday the 13th' },
  ];

  /* if Friday's midnight comes and the curse isn't broken */
  LC.STONE_ENDING = { id: 'stone', title: 'Stone Cold Morning', kicker: 'Out of Time',
    text: `Friday the 13th. Midnight.\n\nThe clock strikes thirteen, the last time it ever will. Across town Nova screams, long and silver, and doesn't stop for a long time.\n\nIn the morning there's a new statue on the clock tower ledge: a gargoyle, wings half open, looking out over the town like she's waiting for someone.\n\nDot leaves a chai at the foot of the tower. Agatha doesn't open the shop. And every evening at seven, out of habit, you make a hot cocoa that nobody comes in for.`,
    after: `It doesn't have to end this way. You know a lot more than you did a week ago.` };

  /* ---------- the ending that isn't a person's ---------- */
  LC.TOWN_ENDING = { id: 'friends', title: 'The Whole Town Stays Up', kicker: 'The Fogbottom Ending',
    text: `You don't pick one person. You pick all of them.\n\nYou run through Fogbottom banging on doors. Dot and Marigold, with a thermos. Agatha, crying and laughing. Nova, swearing, bringing a boombox. Everyone who ever got a coffee at The Last Drop, all of them climbing the tower to sit with Bea through the longest night of her life.\n\nThe clock strikes one. Then two. Somebody starts a sing-along.\n\nAt dawn, the gargoyle on the clock tower sees the sun, surrounded by every weirdo in town.`,
    after: `You didn't get the girl. You got a whole town. There are other ways this week can end, if you want to live it again…` };

  LC.HOWTO = [
    `<b>Profiles.</b> Tap anyone's portrait (📖) to see everything you know about them. It fills in as you get to know them.`,
    '<b>You have seven nights.</b> Saturday the 7th to Friday the 13th, 6 PM to midnight. At midnight on Friday, the curse comes due.',
    '<b>Two or three regulars come in every hour.</b> You sit with one. Some people only turn up once you know where to look.',
    '<b>Serve a drink.</b> Her favourite gets you more. <b>Ask one question</b> per visit. New questions open up as you learn more.',
    '<b>Rules.</b> Fogbottom runs on rules about monsters. Some are true, some are rumors. Your Rules journal stamps each one when you prove it.',
    '<b>Your break, at 11 PM.</b> Spend it with someone you\'ve met, or go somewhere you shouldn\'t.',
    '<b>Hearts.</b> Everyone remembers you, and every ♥ lasts all week. Each person can only warm to you by one ♥ a night, so take your time. At 4♥ a break at her place becomes your moment; win her to 5♥ after that, and she might watch the sunrise with you.',
    'Find out what\'s happening to the gargoyle on the clock tower, and break the curse before Friday\'s midnight.',
  ];

  /* ---------- profiles: tap anyone's portrait to see everything you know about them ----------
     Each note unlocks at "at": hearts for a love interest, nights you've sat with her for everyone else.
     The rest of a profile (favourite drink, what she's told you, your moments) fills in from play. */
  LC.PROFILES = {
    bea: [
      [0, `Night guard at the clock tower. Seven feet of dark stone, a work jacket, and a nod instead of hello.`],
      [1, `Born in 1899. Looks forty. Names the bats in the tower after presidents, and has opinions about each of them.`],
      [3, `She can only move when nobody's watching her. So if she's going to get close to you, you'll have to close your eyes.`],
      [4, `She turned down the wrong man in 1926, and he cursed her for it. She hasn't seen a sunrise in a hundred years. She says she doesn't miss it. She's lying.`],
    ],
    nova: [
      [0, `Night DJ on KWAIL, 13 on your dial. Silver hair, a leather jacket held together with safety pins, and a very sharp tongue.`],
      [1, `From County Clare, by way of a lot of bad bars. Banshees are Irish, and she'll tell you so.`],
      [3, `She plays sad songs because somebody should. She takes requests from the dead, and some nights they call in.`],
      [4, `She hears every ending coming, and she screams for every one. She's never once been able to stop one. Until maybe this week.`],
    ],
    pip: [
      [0, `Bike courier. "Anywhere in Fogbottom in nine minutes or it's free." Bright pink feathers, loud laugh, your spoons in her pocket.`],
      [1, `From the Bronx. Talons in her bike gloves. She'll give back anything she takes. Eventually. Mostly.`],
      [3, `She keeps a stash behind the post office: every shiny thing she's ever loved.`],
      [4, `She's moved eleven times. Fogbottom is the first town that never made her prove who she is. She'd like to stay.`],
    ],
    ruthie: [
      [0, `Retired union carpenter, 67, made of warm river clay. Holds doors. Calls you "doll" and means it respectfully.`],
      [1, `From Brooklyn. Came out in 1977, and has marched in every Pride since.`],
      [3, `The word pressed into her brow is the one that makes a golem obey. She wrote it there herself, in 1977.`],
      [4, `She's outlived most of her friends from the old days. She's lonely, and she would rather fix every stool in town than say so.`],
    ],
    mabel: [
      [0, `Night librarian at the Fogbottom Free Library. Fuzzy antennae, a cardigan over folded wings, and an apology for the door she just bumped.`],
      [1, `Knows the Dewey number for everything. Says exactly what she means, and believes you mean what you say.`],
      [3, `She's been circling the café's porch light for weeks. She says she comes for the pastries.`],
      [4, `Everyone she's ever liked called her "sweet," then called her "a lot," then left. She's waiting for you to do the same.`],
    ],
    tala: [
      [0, `Owns Under the Bridge, the gym beneath the old stone bridge. Six foot four, small tusks, and very bossy about breakfast.`],
      [1, `Coaches the town's kids' wrestling team for free. Will pick you up to make a point.`],
      [3, `Her toll for crossing the bridge is one true thing about yourself. She remembers every one anybody's ever paid.`],
      [4, `She takes care of everyone in Fogbottom. Nobody has ever taken care of her, and she doesn't know how to let them.`],
    ],
    gia: [
      [0, `Night-shift ER surgeon at St. Agnes. Stitch lines, one brown eye and one green, and the look of someone who hasn't sat down since Tuesday.`],
      [1, `Designed and built her own prosthetic forearm. Won't let anyone else hold the screwdriver.`],
      [3, `"Assembled" in 1931 by a man who never asked her opinion. Nobody made her into who she is. She chose all of it.`],
      [4, `He wanted a wife. She wanted a medical degree. She got the degree. She hasn't let anyone take care of her since.`],
    ],
    kay: [
      [0, `Runs Rao & Daughter Auto. Small curved horns, forearms like bridge cables, grease on everything. Calls you "buddy."`],
      [1, `Took over the garage when her dad passed. Does every favour in town and refuses to be thanked for any of them.`],
      [3, `She built the hedge maze behind the library, and she redesigns it every spring. There's a bench for two at the center.`],
      [4, `She stayed to keep the garage open, and never let herself want anything bigger than Fogbottom. She can't say a feeling out loud to save her life.`],
    ],
    lolly: [
      [0, `Runs Morales Boat Rental on Lake Fogbottom. A long graceful neck, gold hoops, a laugh you can hear across the water.`],
      [1, `Flirts with everyone, means it with no one. She swims laps in the lake at midnight.`],
      [3, `They say lake monsters never come all the way out of the water. She can. She just hasn't wanted to in a long time.`],
      [4, `Her wife Marisol has been gone twelve years. She's been "fine." She's been fine for twelve years.`],
    ],
    amira: [
      [0, `Owns half of Fogbottom, including this café's building. Lion ears, gold eyeliner, and a voice like a closing argument.`],
      [1, `Took the name Sterling in 1888 because it sounded like money. Wants her pour-over at exactly 96 degrees. She'll know.`],
      [3, `She speaks in riddles when she's dodging something, and in perfect sentences when she's angry.`],
      [4, `She has outlived everyone she's ever loved. So she buys buildings instead. Buildings stay.`],
    ],
    hollis: [
      [0, `Lives under the café's back stairs, and has since before there was a café. Two soft glowing eyes in the dark.`],
      [1, `Polite. Quiet. Drinks whatever's left in the pot at closing, and always leaves the mug washed.`],
      [3, `They heard the curse on Bea spoken in 1926. Shadows hear everything. Nobody ever thinks to ask them.`],
      [4, `Every person who has ever found Hollis has screamed. You're the first who didn't.`],
    ],
    dot: [
      [1, `Three thousand years young, retired, very nice cardigans. The biggest gossip in Fogbottom. "Mummies don't gossip, hon."`],
      [2, `Married to Marigold, who crawled out of the swamp in 1842 and asked her to dance.`],
      [3, `Bickers with Amira about whose Egypt it was. Neither of them will ever win.`],
      [4, `She knows everything that happens in this town. If you want to know something, buy her a chai and wait.`],
    ],
    agatha: [
      [1, `Runs Pell's Bait & Hex. Seventy-something, pins all over her fishing vest. Always checking her pocket watch.`],
      [2, `Takes her coffee black and in a hurry. She looks more tired every night.`],
      [3, `She's known Bea since before the curse. Her oldest friend, she says.`],
      [4, `Maybe more than a friend, back in 1925. She doesn't talk about it. She doesn't have to.`],
    ],
    marigold: [
      [1, `Gardener. Frogs in her hair, far too many teeth, the biggest smile in Fogbottom. Dot's wife.`],
      [2, `Crawled out of the swamp in 1842 and asked Dot to dance. They've been dancing since.`],
      [3, `The town's resident romantic. She will absolutely try to set you up with somebody.`],
      [4, `Anything that grows in Fogbottom, Marigold planted it, or knows who did.`],
    ],
  };

  return LC;
})();
