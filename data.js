/* Cursed & Caffeinated: all the writing. Edit text here; the engine is game.js.

   Tokens: {name} = the player's name, {newbie} = "new girl" / "new face" (from the player's pronouns),
   {loop} = tonight's night number.
   A blank line in a text starts a new paragraph. <em>…</em> makes italic text.
   New prose uses `backtick strings`, so apostrophes and "quotes" need no escaping.

   How the story moves: lines "give" things, and choices "need" them.
     'rule:x'    you hear rule x (it goes in your Rules journal as unproven)
     'prove:x'   rule x is stamped TRUE or RUMOR (from RULES[x].truth)
     'proven:x'  (need only) rule x has been stamped
     'fact:x'    you learn something (FACTS[x] is how it's written in "What you remember")
     'love+1'    the person you're with warms to you (a ♥).
                 bond: 'night' = she forgets you at midnight (3♥ max, 2♥ for her ending).
                 bond: 'keeps' = she remembers every loop, like you (5♥ max, 4♥ for her ending).
     'known:x'   you remember x's favourite drink (shown with a ♥ on the menu after that)
   A loved drink can also have first: [...], given only the first time you get their favourite right.
   Rules, facts, who you've met, 'keeps' hearts and favourite drinks are kept across loops. Everything else resets at midnight.

   Each hour, two or three regulars come in. You sit with one of them.
   A love interest (love: true) has a place for your 11 PM break. Her break scenes go up with her hearts:
   the one used is the highest "at" you've reached (and whose need you meet). The one marked beat: true is
   "your moment". You need it (any night) before she'll watch the sunrise with you. */
window.LC = (() => {
  const LC = {};

  LC.TOWN = 'Fogbottom';
  LC.CAFE = 'The Last Drop';

  /* ---------- you: pronouns, and the portraits you can pick from ----------
     newbie is what the regulars call you. 'own' lets players type their own pronouns. A look's picture is art/player/<id>.jpg; until it exists, its sigil shows. */
  LC.PRONOUNS = [
    { id: 'f', label: 'She / her', newbie: 'new girl' },
    { id: 'nb', label: 'They / them', newbie: 'new face' },
    { id: 'own', label: 'Pick your own', newbie: 'new face' },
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
    'It\'s Friday the 13th. The fog is thick enough to lean on. Across the square, the old clock tower ticks toward evening, and a gargoyle on its ledge stretches her stone wings and yawns.<br><br>At 6 PM sharp, the bell over the door rings.',
    `A café full of regulars. One seat at the counter, one hour each. One break. One very long night.<br><br>Pay attention to the <em>rules</em>. Some of them are true.`,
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
  ];

  /* ---------- the rules: what your journal fills with. truth: 'true' or 'rumor' ---------- */
  LC.RULES = {
    gossip: { text: 'Mummies don\'t gossip.', truth: 'rumor', proof: 'Dot told you this, then gossiped for ten straight minutes.' },
    clock13: { text: 'The town clock never strikes thirteen.', truth: 'rumor', proof: 'You counted. It struck thirteen.' },
    remember: { text: 'What you remember at midnight, you keep.', truth: 'true', proof: 'The night started over. You didn\'t.' },
    hot: { text: 'Never serve a gargoyle anything hot.', truth: 'rumor', proof: 'Bea drank hot cocoa and did not crack. She did smile, a little.' },
    watched: { text: 'Gargoyles don\'t move while you\'re watching.', truth: 'true', proof: 'You looked away for one second. When you looked back, she was right beside you.' },
    scream: { text: 'A banshee only screams when something ends forever.', truth: 'true', proof: 'Nova told you who she screams for. It\'s Bea. Every midnight.' },
    witch13: { text: 'Witches don\'t cast spells on Friday the 13th.', truth: 'rumor', proof: 'You found Agatha\'s hourglass. It\'s running backwards.' },
    harpy: { text: `Never let a harpy near your valuables.`, truth: 'rumor', proof: `Pip took your spoon. Then she gave it back.` },
    golem: { text: `A golem obeys whoever wrote the word on her brow.`, truth: 'rumor', proof: `Ruthie wrote her own, in 1977.` },
    toll: { text: `Trolls always charge a toll.`, truth: 'true', proof: `Tala's toll is one true thing. She finally told you hers.` },
    lake: { text: `Lake monsters never come all the way out of the water.`, truth: 'rumor', proof: `Lolly walked all the way out. For you.` },
    dawn: { text: 'A curse breaks if someone stays with her until dawn.', truth: 'true', proof: 'The sun came up. She was still there.' },
  };

  /* ---------- facts: what "What you remember" says when you learn them ---------- */
  LC.FACTS = {
    beaCurse: 'Bea was cursed in 1926. She turns to stone every dawn.',
    beaDawn: 'Bea has never seen a sunrise awake.',
    towerInvite: 'Bea dared you to come up the clock tower on your break.',
    agathaClock: 'Agatha Pell winds the clock. She started the year Bea was cursed.',
    agathaSand: 'Agatha has been buying bags of fine white sand.',
    agathaNervous: 'Agatha is hiding something. Her shop might be worth a look on your break.',
    agathaSpell: 'In the back of Agatha\'s shop: a giant hourglass, running backwards.',
    blessing: 'Agatha gave you the brass key to the clock. She wants this over.',
    novaLoops: 'Nova has been stuck in this night for 412 loops.',
    novaBea: 'Nova screams for Bea. At midnight, the curse takes her forever.',
    pipKey: `Pip delivered a humming crate to Agatha's shop. A little brass key fell out, and Pip kept it.`,
    ruthieGears: `Ruthie rebuilt the clock tower's gears in 1979. She swears they can't strike thirteen on their own.`,
    talaLift: `Tala carried something huge and humming into Agatha's back room. Four hundred pounds.`,
    lollySand: `Agatha dug her white sand from the beach by the old willow, where Bea was cursed.`,
  };

  /* ---------- the regulars ----------
     hour (two or three share one), name, what (their tagline), color, sigil (until there's art), fav (their favourite drink),
     peek: what you see of them from behind the counter, when you're choosing who to sit with.
     greet: by night number ('1', '2'…) or '*' for any other night. give: what greeting them gives.
     loved / other: what happens when you serve their favourite / anything else.
     asks: one per visit. once-only unless again: true.
     love interests also have: bond, place (where you can spend your break with her), break (her break scenes), ending. */
  LC.VISITORS = [
    /* ===================== 6 PM ===================== */
    {
      id: 'dot', hour: '6 PM', name: 'Dot', full: 'Dorothea "Dot" Ankh', what: 'Mummy · retired · 3,000 years young', color: '#e3c77d', sigil: '🏺', fav: 'chai',
      peek: `Dot is reading the paper at the end of the counter, and very obviously listening to everyone.`,
      greet: {
        1: 'A woman wrapped head to toe in linen, and a very nice cardigan, slides onto a stool.\n\n"You\'re the {newbie}! Oh, Fogbottom\'s going to eat you alive. Figuratively. Mostly."\n\nShe leans in. "Now, mummies don\'t gossip, hon. But…"',
        '*': 'Dot settles onto her stool and tugs her cardigan straight. "You look like you\'ve seen a ghost, hon. Which one? Was it Harold? Harold\'s harmless."',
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
      id: 'pip', hour: '6 PM', name: 'Pip', full: `Pippa "Pip" Quiñones`, what: `Harpy · bike courier · Pip Quick Deliveries`, color: '#ff5fa2', sigil: '🪶', fav: 'whipped', love: true, bond: 'night',
      peek: `Pip skids in on her bike, which is not allowed inside. Nobody tells her.`,
      greet: {
        1: `The door bangs open at 6:00 exactly and a woman rides a bicycle straight up to the counter. Brown skin, freckles, bright pink feathers instead of hair. Bike shorts. Talons clipped into the pedals.\n\n"Pip Quick! Anywhere in Fogbottom in nine minutes or it's free!" She looks you up and down. "Ooh. You're new. And <em>shiny</em>. I like shiny."\n\nShe props the bike against the pastry case. "Everybody says never let a harpy near your valuables. That's slander. Mostly."`,
        '*': `The door bangs open at 6:00 exactly and Pip rides her bike up to the counter. "Pip Quick! Anywhere in Fogbottom in nine minutes or it's free!"\n\nShe says it every night. She means it every night.`,
      },
      give: ['rule:harpy'],
      loved: { text: `You build it the way it deserves: whipped cream, more whipped cream, sprinkles, a cherry, a second cherry for structural reasons. Pip makes a noise only dogs should hear.\n\nShe eats it with the long spoon. Then the long spoon is gone. You didn't see it go.\n\nA second later she slides it back across the counter, sheepish. "Habit. Sorry. It was really shiny."`, give: ['love+1', 'prove:harpy', 'known:pip'] },
      other: { text: `She drinks it in one go, like a shot. "Thanks! Gotta fly. Not literally. Okay, a little literally."\n\nAt the door she turns back. "Next time put whipped cream on it and I'll marry you. Kidding. Mostly."` },
      asks: [
        { id: 'crate', label: `Ask about the strangest thing she ever delivered`, give: ['fact:pipKey', 'fact:agathaSand'],
          text: `"Ooh. Easy. A crate for Agatha Pell. Four hundred pounds, sand leaking out the corners, and it <em>hummed</em>. Like a fridge. Like a fridge that was sad."\n\nShe digs in her bag and holds up a tiny brass key on a string. "This fell out when I dropped it off. I was gonna give it back. Then I forgot. Then it got shinier."` },
        { id: 'towns', again: true, label: `Ask where she lived before Fogbottom`, need: ['known:pip'], give: ['love+1'],
          text: `Pip goes quiet, which is new. She spins the cherry stem in her fingers.\n\n"Eleven towns. Every one, I had to prove something. That I was really a girl. That I wasn't gonna steal stuff. That harpies aren't bad luck." She shrugs. "Fogbottom's the first place nobody asked."\n\nShe looks up at you. "You didn't ask either. I noticed."` },
        { id: 'chat', again: true, label: `Ask how fast she can really get across town`,
          text: `"Nine minutes, any address. Four if somebody's crying and needs a sandwich." She flexes a wing. "Two if there's a tailwind and I don't care about the law."` },
      ],
      place: { id: 'alley', name: `The Back Alley`, icon: '🚲', desc: `Behind the post office. Pip's stash is under a tarp.` },
      break: [
        { at: 0, title: `The Stash`, give: ['love+1'],
          text: `Pip's alley is behind the post office: one dumpster, one fire escape, one bike named Gloria. An alley cat is asleep on the seat. "That's also Gloria," Pip says. "Gloria's a good name."\n\nA blue tarp covers something lumpy in the corner. When you look at it, she steps in front of it. "That's nothing. Don't worry about it. Want a churro? I have nine."\n\nYou eat churros on the fire escape while she tells you about her fastest delivery ever (four minutes, ice chips, a werewolf in labor). When the clock starts grinding toward midnight she's still talking, and you're still listening.` },
        { at: 2, beat: true, title: `Everything Shiny`, give: ['love+1'],
          text: `This time Pip pulls the tarp off herself.\n\nUnderneath: shiny things. Bottle caps. Spoons. A doorknob. A bowling trophy from a league that broke up in 1971. "One from every place I was happy," she says. "Eleven towns. It's not much."\n\nShe digs through the pile and holds out a bottle cap, bent into a ring. "This one's from tonight. From the café. Is that weird? That's weird."\n\nIt's not weird. You put it on. She kisses you like she's in a hurry, and then again like she isn't.` },
      ],
      ending: { title: `Nine Minutes or It's Free`, kicker: `The Harpy Ending`,
        text: `At 12:01 Pip skids up to the café door. "Sunrise is at 6:52. Best view in the county is the ridge. I can do it in nine minutes, but I figured we'd take the long way."\n\nYou ride her handlebars through Fogbottom with her wings spread out behind you like a sail. Past the dock, past the gym, past the clock tower where half the town is sitting up with Bea. Everybody waves. Pip waves back with both hands, which is not safe. You scream. She laughs so hard she nearly crashes into a hedge.\n\nOn the ridge, the sky goes pink. Pip wraps one wing around you and checks her watch.\n\n"Six fifty-two," she says. "Right on time."`,
        after: `Pip moves into the apartment above the café. The bottle-cap ring is framed behind the register. She still steals your spoons. She always gives them back.` },
    },
    {
      id: 'ruthie', hour: '6 PM', name: 'Ruthie', full: `Ruth "Ruthie" Adler`, what: `Golem · retired union carpenter · 67`, color: '#c87a4a', sigil: '🧱', fav: 'eggcream', love: true, bond: 'night',
      peek: `Ruthie is eyeing the wobbly third stool with her toolbox open.`,
      greet: {
        1: `A broad woman made of warm brown river clay, silver hair cropped close, holds the door open for nobody, out of habit. Flannel shirt, rolled sleeves, a carpenter's pencil behind one ear. A word is written across her brow in a language you can't read.\n\nShe crouches by the third stool. "This one's wobbled since 1994," she says. "Evening, doll."\n\nShe tightens a bolt. "Folks'll tell you a golem obeys whoever wrote the word on her brow. Folks say a lot of things."`,
        '*': `Ruthie holds the door open for nobody, out of habit, and crouches by the third stool with a wrench. "Wobbled since 1994. Evening, doll."`,
      },
      give: ['rule:golem'],
      loved: { text: `You make it the old way: syrup on the bottom, cold milk, a hard spray of seltzer, stir it fast so the foam stands up. Ruthie watches every step.\n\nShe drinks half of it without stopping. Then she sets it down very carefully.\n\n"My father made these on Sundays. Brooklyn, 1964. A real fountain, chrome and everything." She clears her throat. "Nobody's made me one in thirty years. Thank you, doll."`, give: ['love+1', 'known:ruthie'] },
      other: { text: `"Fine. It's fine." She drinks it like medicine.\n\n"Nobody makes a proper egg cream anymore," she says, to nobody in particular.` },
      asks: [
        { id: 'gears', label: `Ask her about the clock tower`, need: ['proven:clock13'], give: ['fact:ruthieGears', 'fact:agathaClock'],
          text: `"Rebuilt those gears myself, in 1979. Agatha Pell winds it. Has since the twenties." She taps the counter. "Twelve bells. That clock can't strike thirteen on its own. I made sure."\n\nYou tell her it does. Every night.\n\nRuthie goes still. "Then somebody's making it. Gears don't lie, doll."` },
        { id: 'brow', again: true, label: `Ask about the word on her brow`, need: ['known:ruthie'], give: ['love+1', 'prove:golem'],
          text: `She touches the word without looking, the way you'd touch a scar.\n\n"Rabbi who made me wrote the first one. 'Obey.' Did what I was told for a long time." She snorts. "Then in 1977 I scraped it off with a pocketknife, in a bathroom in Park Slope, and I wrote my own."\n\n"What does it say?"\n\n"Mine," says Ruthie. "It says <em>mine</em>."` },
        { id: 'chat', again: true, label: `Ask about the old days`,
          text: `"There was a bar behind a laundromat. The Tin Lizzie. You knocked twice and asked for Lizzie." She almost smiles. "No Lizzie. Never was. Best dance floor in Brooklyn."` },
      ],
      place: { id: 'woodshop', name: `Ruthie's Woodshop`, icon: '🔨', desc: `Cedar, machine oil, and a radio playing low.` },
      break: [
        { at: 0, title: `Honest Work`, give: ['love+1'],
          text: `Ruthie's woodshop smells like cedar and machine oil. The radio's on low: Nova's show, sad songs for monsters.\n\nShe hands you a sheet of sandpaper without asking if you want it. "With the grain, doll."\n\nThere are two chairs on the bench, half built. "Who are they for?" you ask.\n\n"Haven't decided." She doesn't look up. You sand until your arms ache and the clock across the square starts grinding toward midnight, and it's the most peaceful hour you've had in Fogbottom.` },
        { at: 2, beat: true, title: `Built to Measure`, give: ['love+1'],
          text: `The chairs are finished. Ruthie pulls one out for you. You sit, and it fits you exactly, like it was measured.\n\n"It was," Ruthie says. "Eyeballed you at the counter."\n\nOn the wall above the bench: photographs. The march in '79, a young Ruthie in flannel holding one end of a banner. A woman with a big laugh in the next one. "Frances," Ruthie says. "Twenty-two years. Gone nine."\n\nShe sits down in the other chair. "I'm old-fashioned, so I'll say it plain. I'd like to court you. Properly."\n\nYou say yes. She kisses your knuckles like it's a promise.` },
      ],
      ending: { title: `Built to Last`, kicker: `The Golem Ending`,
        text: `Ruthie comes down from the clock tower with grease up to her elbows. "Gears are right," she says. "They'll stay right."\n\nShe walks you to her porch. The two chairs are out there already, side by side, facing east, a thermos of coffee between them. She doesn't say much. She doesn't need to.\n\nAt first light she reaches over and takes your hand. Her clay is warm from the coffee.\n\n"Sixty-seven years old," says Ruthie, watching the sun come up, "and this is a first morning."`,
        after: `Ruthie teaches the whole café to make a proper egg cream. Every Sunday she kisses you over the counter like it's 1979.` },
    },

    /* ===================== 7 PM ===================== */
    {
      id: 'bea', hour: '7 PM', name: 'Bea', full: 'Beatrix "Bea" Thornbury', what: 'Gargoyle · clock tower night guard', color: '#9db1c6', sigil: '🗿', fav: 'cocoa', love: true, bond: 'night',
      peek: `Bea ducks under the door frame, all seven feet of her, and doesn't sit.`,
      greet: {
        1: 'The bell over the door clanks. In walks seven feet of dark basalt in a work jacket, wings folded tight, a ring of keys on her belt. Broad shoulders. A chipped jaw. She has to duck under the door frame.\n\n"Evening." Her voice is gravel in a slow river. She doesn\'t sit. She looms, politely.',
        '*': 'Bea ducks under the door frame, brushes fog off her wings, and gives you a short nod. "Evening."\n\nShe has no idea she\'s met you before. That stings more than it should.',
      },
      loved: { text: 'You slide the steaming mug across. Bea stares at it like it might bite.\n\n"Everyone in this town thinks I\'ll crack." She wraps both stone hands around it and closes her eyes, and something in her face goes soft and very old. "Haven\'t had cocoa since 1925."\n\nShe drinks it in one go and leaves a marshmallow mustache on solid basalt. You don\'t mention it. You\'re a professional.', give: ['prove:hot', 'love+1', 'known:bea'] },
      other: { text: '"…Thanks." She drinks it without a word. She\'s polite. She\'s also clearly somewhere else, glancing at the clock tower through the fogged-up window.' },
      asks: [
        { id: 'tower', again: true, label: 'Ask what she guards up there', give: ['fact:beaDawn'],
          text: '"The clock. The town. Mostly the pigeons, from each other."\n\nA pause. "You can see the whole valley from the top. Every light in every window. Everything except the sunrise." Her jaw works. "I\'m stone by then."' },
        { id: 'watched', again: true, label: 'Ask if gargoyles really freeze when watched', need: ['rule:watched'], give: ['love+1', 'fact:towerInvite'],
          text: 'Bea\'s mouth twitches. It might be the start of a grin. It\'s hard to tell, on basalt.\n\n"Come up the tower on your break," she says, "and find out."\n\nShe ducks out into the fog before you can decide whether that was a dare or a date.' },
        { id: 'curse', again: true, label: 'Ask about her curse', need: ['fact:beaCurse'], give: ['love+1'],
          text: 'She goes quiet for a long time.\n\n"Turned down the wrong man in 1926. He said if I loved stone so much, I could be it." She turns the mug in her big hands. "Agatha\'s tried every spell she has. Nothing sticks."\n\nA beat. "She tries too hard, Agatha. Always did."' },
      ],
      place: { id: 'tower', name: 'The Clock Tower', icon: '🕰️', desc: 'Two hundred stairs. One gargoyle.' },
      break: [
        { at: 0, title: 'Two Hundred Stairs', give: ['fact:beaDawn', 'love+1'],
          text: 'You climb the clock tower on your break. Bea is on the ledge, wings half-open against the wind, watching the town.\n\n"You\'re the {newbie} from the café." She doesn\'t look at you. "Nobody comes up here."\n\nYou sit with her anyway. Below, every window in Fogbottom glows. She points out who lives where, and who\'s feuding with whom, and which chimney has a family of bats she\'s named after presidents. It\'s nice. It\'s really nice.\n\nThen the gears above you start to grind toward midnight.' },
        { at: 2, need: ['rule:watched'], beat: true, title: 'Don\'t Blink', give: ['prove:watched', 'love+1'],
          text: 'Bea is waiting on the ledge, very still. A statue. A dare.\n\nYou watch her. She doesn\'t move. You watch her harder. Nothing. You remember what Marigold said, and you turn away to look at the town.\n\nOne second.\n\nWhen you turn back she\'s right beside you, close enough that you can feel the cold coming off her stone and the warmth underneath it. "Told you," she says, very low.\n\nYou don\'t look away again for a long time. She doesn\'t seem to mind.' },
      ],
      ending: { title: 'Sunrise, Finally', kicker: 'The Gargoyle Ending',
        text: `Half the town is on the tower stairs with thermoses and blankets. You're the one on the ledge beside her.\n\n"Twelve," Bea says, staring at the clock face like it might change its mind. "It struck twelve." She looks at you. "And you knew to look away, on the stairs. How'd you know that?"\n\n"Long story," you say. "I'm {name}, by the way."

"{name}," she repeats, like she's carving it somewhere.\n\nSo you tell it: the cocoa, the dare, all the nights she doesn't remember. She laughs for the first time in a hundred years, and it sounds like a rockslide. When she wants to kiss you she has to wait for you to close your eyes, so you close them, and you keep them closed for a long, long time.\n\nThe sky goes grey. Then pink. Then gold.\n\nBea doesn't turn to stone. She sits beside you, wings wrapped around you both, and watches her first sunrise in a hundred years with her hand in yours.`,
        after: 'Every evening at seven, the bell clanks and a gargoyle ducks under the door frame. You have the cocoa ready before she asks.' },
    },
    {
      id: 'tala', hour: '7 PM', name: 'Tala', full: `Tala Reyes`, what: `Troll · owns the gym Under the Bridge · 38`, color: '#ff7f5c', sigil: '💪', fav: 'shake', love: true, bond: 'night',
      peek: `Tala comes in with a gym bag over one shoulder and a box of donuts under the other arm.`,
      greet: {
        1: `A woman fills the whole door frame, then turns sideways to fit through it. Warm brown skin, two small tusks, pointed ears, a coral tank top, arms like bridge cables, a little gold cross on a chain. She sets down a box of two dozen donuts.\n\n"For the wrestling team," she says. "They're twelve. They're always hungry." She squints at you. "Have <em>you</em> eaten today?"\n\nYou open your mouth. "That's a no," she says. "Trolls charge a toll, sweetheart. Mine's that you eat a donut."`,
        '*': `Tala turns sideways to fit through the door, sets down two dozen donuts for the wrestling team, and squints at you. "Have you eaten today? That's a no. Take a donut."`,
      },
      give: ['rule:toll'],
      loved: { text: `You make it the way gym people make it: triple shot, mocha, two scoops, shaken until your arm hurts. Tala watches you shake it with real professional respect.\n\n"Okay, who told you?" She drinks half. "Nobody makes this for me. I make it for <em>them</em>."\n\nThen she slides a donut across the counter and waits, arms folded, until you eat the whole thing.`, give: ['love+1', 'known:tala'] },
      other: { text: `"Thank you, sweetheart." She drinks it to be polite.\n\n"Not enough protein in this to feed a sparrow, though. Next time, something with a scoop in it."` },
      asks: [
        { id: 'carry', label: `Ask what the heaviest thing she's ever carried was`, give: ['fact:talaLift', 'fact:agathaSand'],
          text: `"Ooh. Agatha Pell paid me in pie to carry stuff for her. Sandbags off the lake beach, the white sand by the willow. Fine. Easy."\n\nShe frowns. "Then this glass thing, taller than me, into her back room. Four hundred pounds, easy. And it <em>hummed</em>." She shivers. "Didn't like it. Liked the pie."` },
        { id: 'care', again: true, label: `Ask who takes care of her`, need: ['known:tala'], give: ['love+1', 'prove:toll'],
          text: `Tala laughs. Then she stops laughing, because you're still waiting for an answer.\n\n"Trolls charge a toll," she says slowly. "Everybody thinks it's money. It's not. It's one true thing. You can't cross till you tell me one." She looks at the donuts. "So here's mine. I'm tired. I take care of the whole town and I'm tired, and nobody ever asks."\n\nShe wipes her eyes with the heel of her hand. "Thank you for asking."` },
        { id: 'chat', again: true, label: `Ask about the wrestling team`,
          text: `"Undefeated in crying. Two and nine in wrestling." She beams. "I love them so much it's embarrassing."` },
      ],
      place: { id: 'gym', name: `Under the Bridge`, icon: '🏋️', desc: `A gym under the old stone bridge. The lights are on.` },
      break: [
        { at: 0, title: `Form Check`, give: ['love+1'],
          text: `Under the Bridge is a gym built, literally, under the old stone bridge: chalk dust, iron plates, a mural of a troll flexing that Tala swears isn't her.\n\nShe watches you deadlift exactly once, tuts, and fixes your back with two fingers. Then she sits you down on a bench and hands you a banana.\n\n"When did you last eat a real meal?" You honestly don't know. She does not like that.\n\n"Who takes care of you?" she asks, which is a strange question from someone who just made you deadlift. You're still thinking about it when the clock across town starts to grind.` },
        { at: 2, beat: true, title: `Spot Me`, give: ['love+1'],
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
        1: 'A small woman in a fishing vest covered in pins (I ♥ WORMS, HEXES BY APPOINTMENT) bustles in, checking a pocket watch. Then checking it again.\n\n"Black coffee, dear, quick as you like. Big night. Busy night. Nothing unusual about the night at all."',
        '*': 'Agatha bustles in, pocket watch already open. "Black coffee, dear, quick as you like. Nothing unusual about tonight."\n\nShe said the exact same thing last time. Word for word.',
      },
      loved: { text: '"Oh, bless you." She downs it scalding.\n\n"You know what they say: a banshee only screams when something ends forever. So if you hear one tonight…" She stops. She snaps the watch shut. "Well. You won\'t. Good night!"', give: ['rule:scream', 'known:agatha'] },
      other: { text: '"Mm. Interesting choice." She drinks it anyway, eyes on the watch. "Lovely. Must dash. Busy night."' },
      asks: [
        { id: 'clock', label: 'Ask why the clock struck thirteen', need: ['fact:agathaClock'], give: ['rule:witch13', 'fact:agathaNervous'],
          text: 'Agatha drops her spoon. Then her watch. Then very nearly the mug.\n\n"Thirteen? Don\'t be silly, dear. Witches don\'t cast spells on Friday the 13th. Terrible luck. Everyone knows that."\n\nNobody asked her about spells.' },
        { id: 'sand', label: 'Ask what all the sand is for', need: ['fact:agathaSand'], give: ['fact:agathaNervous'],
          text: '"Sand? Bait. For sand worms. Very popular." She is sweating. "In the… sand worm… community."' },
        { id: 'dawn', label: 'Tell her you found the hourglass', need: ['fact:agathaSpell'], give: ['rule:dawn', 'fact:blessing'],
          text: 'Agatha looks at you for a long moment, and all the bustle goes out of her. She sits down.\n\n"Every Friday the 13th, the curse tightens. At midnight tonight she\'d be stone for good. So I stopped midnight. Four hundred times, I\'ve stopped it."\n\nShe wipes her eyes. "The old books say a curse breaks if someone stays with her until dawn. But dawn never comes, does it? Not while I\'m holding the night." She presses a tiny brass key into your hand. "The clock\'s key. If you think you can get her there, dear… do it. I\'m so tired."' },
        { id: 'chat', again: true, label: 'Ask about the bait shop',
          text: '"Bait, tackle, minor hexes. Mostly worms. The hex side\'s a hobby." She pats the pin that says HEXES BY APPOINTMENT. "Retirement is very busy."' },
      ],
    },

    /* ===================== 9 PM ===================== */
    {
      id: 'nova', hour: '9 PM', name: 'Nova', full: 'Niamh "Nova" Quill', what: 'Banshee · night DJ on KWAIL, 13 on your dial', color: '#7fd8ea', sigil: '🎧', fav: 'hibiscus', love: true, bond: 'keeps',
      peek: `Nova drifts in, boots not quite touching the floor. The temperature drops three degrees.`,
      greet: {
        1: 'The temperature drops three degrees. A woman with silver hair to her waist and a leather jacket held together by safety pins drifts in. Her boots don\'t quite touch the floor.\n\nShe looks at you for too long. "Huh. New." Black nails drum the counter. "You\'ll be here a while."',
        2: 'Nova drifts in, takes one look at your face, and stops dead.\n\n"Oh, you\'re <em>kidding</em> me." She leans over the counter, eyes narrowed. "You remember. Don\'t you? Great. Fantastic. Four hundred nights alone, and now I\'ve got <em>competition</em>."',
        '*': 'Nova drifts in and props her elbows on the counter. "Night {loop}, {name}. You look tired. Join the club. We have jackets."',
      },
      loved: { text: 'You slide over an iced hibiscus before she orders. Her eyebrows go up.\n\n"Okay. Okay, that\'s… annoyingly correct." She sips. The ice in her glass frosts over. "Don\'t get cocky. You\'re still competition."', give: ['known:nova'], first: ['love+1'] },
      other: { text: '"Hot drinks make me sneeze, and banshee sneezes break windows." She slides it back. "Learn the menu, rookie."' },
      asks: [
        { id: 'loop', label: 'Ask how long she\'s been stuck in this night', need: ['proven:remember'], give: ['love+1', 'fact:novaLoops'],
          text: '"Four hundred and twelve nights." She doesn\'t even pause to count. "Same songs on my show. Same caller asking for the same song. Same everything. You\'re the first new thing I\'ve seen in a year."\n\nShe says it like an insult. She doesn\'t look like she means it.' },
        { id: 'scream', label: 'Ask who she screams for at midnight', need: ['rule:scream', 'fact:novaLoops'], give: ['love+1', 'prove:scream', 'fact:novaBea'],
          text: 'Nova goes quiet. The lights flicker.\n\n"Bea," she says at last. "Banshees scream when something ends forever. Every midnight, it\'s her. Something ends her, for good, and then the night starts over and I do it again."\n\nShe stares into her drink. "Four hundred and twelve times. You try that and stay charming."' },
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
          text: 'Nova puts on a long record and turns off the ON AIR light.\n\n"Four hundred nights," she says, "and this is the first one I didn\'t want to end." She tucks a strand of hair behind your ear like she\'s been thinking about it for a while.\n\nShe kisses you, quick and cold and a little desperate, like she\'s afraid you\'ll forget. You won\'t. That\'s the whole point.\n\nThe record skips. Midnight is coming.' },
      ],
      ending: { title: 'Dedicated to You', kicker: 'The Banshee Ending',
        text: `The clock strikes twelve. Only twelve. In the KWAIL booth, Nova opens her mouth out of four hundred nights of habit, and nothing comes out.\n\nNo scream. Nothing ending. She sits down hard on the record crate.\n\n"Oh," she says, very small. Then she grabs the mic. "Fogbottom, this is KWAIL, and for the first time in a long time, I've got no idea what song comes next."\n\nShe plays everything. Every request from every caller she's hung up on for four hundred nights. You dance in the booth, badly, in the cord of her headphones. At dawn she plays the last song of the night, and then, for the first time in four hundred and thirteen loops, the first song of the next day.\n\n"Worth it, {name}," she says. She kisses you properly this time, warm and unhurried, like there's finally a tomorrow to get to.`,
        after: 'KWAIL\'s new late-night co-host takes requests from the dead every Friday. The station manager pretends not to notice the two of you kissing during the long songs.' },
    },
    {
      id: 'lolly', hour: '9 PM', name: 'Lolly', full: `Dolores "Lolly" Morales`, what: `Lake monster · Morales Boat Rental · 56`, color: '#3fb6a8', sigil: '🦕', fav: 'latte', love: true, bond: 'night',
      peek: `Lolly arrives on a curl of lake fog and very good perfume.`,
      greet: {
        1: `The door opens on a curl of lake fog, and then on a woman: tall, soft, warm brown skin, a long graceful neck, in a teal wrap dress with a pattern of tiny boats. Gold hoops. Little frilled fins behind her ears. She leaves damp footprints all the way to her stool.\n\n"Ay, a new face! Come here, let me look at you." She looks. She takes her time. "I flirt with everyone, cariño. Don't let it go to your head." A wink. "Let it go a <em>little</em> to your head."\n\nShe tucks her feet up. "And don't ask me to dance. Lake monsters never come all the way out of the water. Everybody knows that."`,
        '*': `Lolly arrives on a curl of lake fog and perfume and gives you a long, slow look. "Ay, a new face. I flirt with everyone, cariño. Let it go a little to your head."`,
      },
      give: ['rule:lake'],
      loved: { text: `You make it the old way: cinnamon stick, piloncillo, a clay mug, and then (you check her face) a splash.\n\nLolly takes a sip and laughs, low and delighted. "Oh, you <em>troublemaker</em>."\n\nThen she holds the mug in both hands and goes quiet. "My Marisol used to make it exactly like this. Every Sunday, forty years." She smiles at you, a little wet around the eyes. "Gracias, mi vida."`, give: ['love+1', 'known:lolly'] },
      other: { text: `"Mm, thank you, cariño." She sips it and makes a polite face.\n\n"Next time put something in it. Something warm, with cinnamon. And a splash." She pats your hand. "I'm fifty-six, not dead."` },
      asks: [
        { id: 'sand', label: `Ask if anything strange has been happening at the lake`, give: ['fact:lollySand', 'fact:agathaSand'],
          text: `"Strange? Ay, it's Fogbottom." Then she thinks. "Agatha Pell, though. Three in the morning, out on the little beach by the old willow, filling sandbags. White sand. Pure white."\n\nShe lowers her voice. "That's where it happened. Where that man cursed Bea, in 1926. Nobody goes there. Except Agatha, I guess."` },
        { id: 'marisol', again: true, label: `Ask about Marisol`, need: ['known:lolly'], give: ['love+1'],
          text: `Lolly turns her ring around and around on her finger.\n\n"Twelve years gone. Married thirty-one. She could fix any engine and she couldn't swim at all, can you imagine? She married a lake monster." A soft laugh. "Everybody keeps asking if I'm fine, and I am. I'm fine."\n\nShe looks at you. "But I'm getting tired of fine, cariño."` },
        { id: 'chat', again: true, label: `Ask about the boats`,
          text: `"Eleven rowboats, all named after my exes. The swan boat is named after my accountant." She sips. "Long story. Very good story. Not tonight."` },
      ],
      place: { id: 'dock', name: `Morales Boat Rental`, icon: '🚣', desc: `A dock, a shack, eleven rowboats.` },
      break: [
        { at: 0, title: `Rowboats`, give: ['love+1'],
          text: `Morales Boat Rental is a dock, a shack, and eleven rowboats named after Lolly's exes. She rows you out in one named Gloria. "Not <em>that</em> Gloria. A different Gloria. Fogbottom has a lot of Glorias."\n\nThe lake is black glass and fog. She tells you filthy jokes about fish. She laughs at all of them herself, which makes them funnier.\n\nWhen it's time to go back she slips over the side and pushes the boat to the dock from the water, and helps you up onto the pier. She stays in the lake, arms folded on the boards, watching you go.` },
        { at: 2, beat: true, title: `All the Way Out`, give: ['love+1', 'prove:lake'],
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
        1: 'Something green and dripping squelches through the door, shakes a fern off her head, and beams at you with far too many teeth.\n\n"You must be the {newbie}! Has my wife been gossiping? She has. She always does. I\'m Marigold."',
        '*': 'Marigold squelches in, beaming. "Has my wife been gossiping? She has, hasn\'t she."',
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
  ];

  LC.HOURS = ['6 PM', '7 PM', '8 PM', '9 PM', '10 PM'];

  /* ---------- the one place that isn't a person's: the mystery ---------- */
  LC.SHOP = { id: 'shop', name: 'Pell\'s Bait & Hex', icon: '🪱', desc: 'Closed. Lights on in the back.', locked: 'You have no reason to snoop… yet.' };

  LC.SCENES = {
    shopFind: { title: 'Pell\'s Bait & Hex', text: 'The bait shop door is unlocked. Of course it is. It\'s Fogbottom.\n\nPast the worm fridge and a rack of rubber frogs, a curtain hides the back room. Behind it, taller than you, is an hourglass. Fine white sand. Brass fittings.\n\nIt\'s running <em>backwards</em>. The sand falls up.\n\nSo much for witches not casting spells on Friday the 13th.' },
    shopAgain: { title: 'The Hourglass', text: 'The hourglass is still there in the back of the bait shop, sand falling up, ticking softly, like it\'s holding its breath.\n\nAgatha would know what it\'s for. You should ask her.' },
    shopWait: { title: 'The Hourglass', text: `The hourglass is still there, sand falling up.\n\nYou have Agatha's key in your pocket and her blessing. All that's left is deciding how tonight ends. You could do it right now… or wait for another night.` },
  };

  /* ---------- the finale: once you have Agatha's key and know about dawn, your break becomes this ---------- */
  LC.FINALE = {
    title: 'Twelve. Only Twelve.',
    text: `At 11:30 you take Agatha's brass key, smash the hourglass with a rubber frog (very satisfying), and climb the clock tower to set it right.\n\nAt midnight the clock strikes twelve. Only twelve. Across town, nobody screams.\n\nWord spreads the way it always does in Fogbottom: instantly, and slightly wrong. By one in the morning half the town is on the tower stairs with thermoses and blankets, keeping Bea company until the sun comes up.`,
    /* one line for each thing you've found out, in this order */
    pieces: [
      ['pipKey', `Pip turns up with the little brass key she "borrowed" from Agatha's crate. A spare, for the clock. "Just in case," she says. "I wasn't gonna keep it. Probably."`],
      ['ruthieGears', `Ruthie climbs up with her toolbox and sets the gears back the way she built them in 1979. "Twelve bells," she says. "Like God and the union intended."`],
      ['talaLift', `Tala carries what's left of the hourglass out of the bait shop like a sack of flour. Four hundred pounds of glass and brass, and she doesn't even put down her donut.`],
      ['lollySand', `Lolly pours the white sand back onto the beach by the willow, where it came from, and says something to the lake in Spanish that sounds like a prayer.`],
      ['novaBea', `Nova gets on the air: "Fogbottom, this is KWAIL. Everybody to the clock tower. Bring a blanket. Nobody sleeps tonight."`],
    ],
    ask: 'Dawn is coming. Who do you watch it with?',
    notYet: 'Not tonight. Take a normal break.',
  };

  LC.MIDNIGHT = {
    1: 'At 11:59 the café goes quiet. Fog presses against the windows.\n\nThe clock tower begins to strike. You count without meaning to. Ten. Eleven. Twelve.\n\n<em>Thirteen.</em>\n\nSomewhere across town a woman screams, long and silver and heartbroken, and every light goes out.\n\nWhen they come back on, it\'s 6 PM. The coffee is fresh. The chairs are down. Friday the 13th has started over.',
    '*': 'The clock strikes thirteen. Somewhere across town, Nova screams. The fog rolls in, the lights go out, and the night folds itself up and starts again.',
    knows: 'This time, you know who she\'s screaming for.',
  };

  /* ---------- the ending that isn't a person's ---------- */
  LC.TOWN_ENDING = { id: 'friends', title: 'The Whole Town Stays Up', kicker: 'The Fogbottom Ending',
    text: `You don't pick one person. You pick all of them.\n\nYou run through Fogbottom banging on doors. Dot and Marigold, with a thermos. Agatha, crying and laughing. Nova, swearing, bringing a boombox. Everyone who ever got a coffee at The Last Drop, all of them climbing the tower to sit with Bea through the longest night of her life.\n\nThe clock strikes one. Then two. Somebody starts a sing-along.\n\nAt dawn, the gargoyle on the clock tower sees the sun, surrounded by every weirdo in town.`,
    after: `You didn't get the girl. You got a whole town. There are other ways this night can end, if you want to live it again…` };

  LC.HOWTO = [
    '<b>Every night is the same night.</b> Friday the 13th, 6 PM to midnight. At midnight, everything resets. Except you.',
    '<b>Two or three regulars come in every hour.</b> You sit with one. Serve her a drink: her favourite gets you more.',
    '<b>Ask one question</b> per visit. New questions open up as you learn more.',
    '<b>Rules.</b> Fogbottom runs on rules about monsters. Some are true, some are rumors. Your Rules journal stamps each one when you prove it.',
    '<b>Your break, at 11 PM.</b> Spend it with someone you\'ve met, or go somewhere you shouldn\'t.',
    '<b>Hearts.</b> Most of them forget you every midnight, so you have to win them over again each night. Nova remembers. Everything you learn, you keep.',
    'Find out why the night keeps repeating, and who you\'ll watch the sunrise with.',
  ];

  return LC;
})();
