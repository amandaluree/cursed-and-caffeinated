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
    { id: 'p9', color: '#f2e33b', sigil: '🎸' },
    { id: 'p10', color: '#e0453a', sigil: '🎩' },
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
    { id: 'caramel', name: 'Sea-Salt Caramel Latte', icon: '🍮', desc: `Espresso, caramel, steamed milk, and a pinch of sea salt on top.` },
    { id: 'cider', name: 'Hot Spiced Cider', icon: '🍎', desc: `Apples, cinnamon stick, a drizzle of caramel. Tastes like October.` },
    { id: 'bloodorange', name: 'Blood Orange Fizz', icon: '🍊', desc: `Deep red, very fizzy, faintly scandalous. No blood. Probably.` },
    { id: 'tea', name: 'Earl Grey, Four Minutes', icon: '🫖', desc: `Loose leaf, steeped exactly four minutes by the clock. Milk on the side.` },
    { id: 'coldbrew', name: 'Cold Brew by the Jug', icon: '🫙', desc: `Steeped overnight. Served by the jug, not the glass.` },
  ];

  /* ---------- making the drink (brew.js) ----------
     kind: which steps it takes (art: steam + latte art, shot: pull, circles: pour in circles, steep: tea timer,
     topping: pour + toppings, tower: pour + whipped cream spiral, shake: pour + shake)
     cup: mug, glass, teacup or shake (art/cups/<cup>.png once it exists); color: the drink; foam: the top, if it has one */
  LC.BREW = {
    coffee: { kind: 'shot', cup: 'mug', color: '#2a170c' },
    cocoa: { kind: 'topping', cup: 'mug', color: '#5a3420' },
    chai: { kind: 'art', cup: 'mug', color: '#b8743d', foam: '#f1dcc0' },
    hibiscus: { kind: 'shake', cup: 'glass', color: '#c2183b', foam: '#e8506a' },
    matcha: { kind: 'art', cup: 'mug', color: '#7fae3c', foam: '#dcefb4' },
    latte: { kind: 'art', cup: 'mug', color: '#b98a5c', foam: '#efe0c8' },
    whipped: { kind: 'tower', cup: 'shake', color: '#c99a6a' },
    eggcream: { kind: 'shake', cup: 'glass', color: '#5e3c28', foam: '#efe4d6' },
    shake: { kind: 'shake', cup: 'shake', color: '#7a5038', foam: '#b0876a' },
    lavender: { kind: 'art', cup: 'mug', color: '#cdb8e8', foam: '#f4eefb' },
    espresso: { kind: 'shot', cup: 'teacup', color: '#3b2314', foam: '#b8783c' },
    pourover: { kind: 'circles', cup: 'glass', color: '#3a1f0e' },
    caramel: { kind: 'art', cup: 'mug', color: '#c08048', foam: '#f2dcbc' },
    cider: { kind: 'topping', cup: 'mug', color: '#c77d2a' },
    bloodorange: { kind: 'shake', cup: 'glass', color: '#d9401f', foam: '#f07a52' },
    tea: { kind: 'steep', cup: 'teacup', color: '#c58a3e' },
    coldbrew: { kind: 'circles', cup: 'glass', color: '#24130a' },
  };
  /* latte art you can pour: the first two from the start, the rest earned with Perfect pours (count = Perfect pours needed) */
  LC.ART_UNLOCKS = [['heart', 0], ['leaf', 0], ['moon', 2], ['bat', 4], ['tentacle', 7], ['skull', 10]];

  /* how each regular reacts to how well you made it, whatever the drink: perfect, good, messy,
     and heart (when you pour them a heart in latte art and it isn't messy). Shown above their usual drink line. */
  LC.BREW_LINES = {
    dot: {
      perfect: `Dot holds the cup up to the light like a jeweller. "Hon, I've had drinks poured for pharaohs that looked worse than this. Much worse. One of them had a beetle in it."`,
      good: `"Lovely, hon," Dot says, already halfway into a story about a priest she used to know, and drinks without looking.`,
      messy: `Dot peers into the cup. "Well. It's very modern." She drinks it anyway. She's been buried with worse.`,
      heart: `Dot sees the heart and pats your hand. "Oh, you're sweet. Marigold's going to hear about this, and she's going to be <em>thrilled</em> for me."`,
    },
    marigold: {
      perfect: `Marigold beams, all leaves and mud. "Oh, that's lovely. Like a fern unrolling."`,
      good: `"Thank you, petal," Marigold says, and drips a little pond water on the counter, which she apologizes for every time.`,
      messy: `Marigold peers at it fondly. "Looks like my compost," she says. "That's a compliment. My compost is gorgeous."`,
      heart: `Marigold sees the heart and giggles. "Don't let Dot see," she whispers. "She'll be jealous. Actually, do let her see. It'll do her good."`,
    },
    agatha: {
      perfect: `Agatha squints at the cup. "Hm. Good hands, dear," she says. "You'd make a decent witch. Don't."`,
      good: `Agatha grunts her approval and stirs it three times counterclockwise, for luck.`,
      messy: `"That," Agatha says, "looks like a hex I botched in 1964." She drinks it anyway.`,
      heart: `Agatha looks at the heart, then up at you, sharp as a tack. "Flirting with a woman my age, dear," she says. "Bold. Foolish. Keep it up."`,
    },
    pip: {
      perfect: `Pip gasps like you've handed her a diamond. "Okay, that's GORGEOUS. That's going in my stash. Not the cup. The memory. Also maybe the cup."`,
      good: `"Ayy, look at you!" Pip takes it in both gloves and gulps a third of it before you've even let go.`,
      messy: `Pip tilts her head at the cup, then at you. "It's giving crime scene. I love it. Never change."`,
      heart: `Pip sees the heart, goes as pink as her feathers, and very carefully takes a photo of it before she drinks. "No reason," she says. "Archival purposes."`,
    },
    ruthie: {
      perfect: `Ruthie looks it over the way she'd check a joint. "Square, plumb and level," she says. "That's good work, doll. Somebody taught you right."`,
      good: `Ruthie nods once. "Honest work," she says, which from her is a medal.`,
      messy: `Ruthie peers over her reading glasses. "Measure twice, pour once, doll." She drinks every drop anyway.`,
      heart: `Ruthie sees the heart and takes her glasses off, slowly, like she wants to see it properly. "Well," she says. "Nobody's poured me one of those since 1979." She doesn't stop smiling for a while.`,
    },
    bea: {
      perfect: `Bea studies the cup for a long moment, stone still. "That's craftsmanship," she says at last. "I know craftsmanship. I live on a building."`,
      good: `Bea nods once, which for Bea is a standing ovation.`,
      messy: `Bea looks at the cup. Then at you. "It's fine," she says, in the voice she uses for pigeons.`,
      heart: `Bea sees the heart and doesn't move at all, which is a gargoyle thing, except that the tips of her ears have gone warm. "Don't watch me drink this," she says. You look away. When you look back, the cup is empty and she's smiling.`,
    },
    mabel: {
      perfect: `Mabel's antennae lift. "The proportions are perfect," she says, completely sincere. "I'd catalogue this. 641.877, coffee. With a gold star."`,
      good: `"Thank you," Mabel says, and turns the cup exactly a quarter turn before she drinks, like always.`,
      messy: `Mabel studies the cup carefully. "It's different from usual," she says. Then, quickly: "Different is okay. I'm practicing different."`,
      heart: `Mabel stares at the heart. Her antennae go straight up. "Is that on purpose?" she asks. "You can tell me. I'm bad at knowing." You tell her it's on purpose. Her wings rustle under her cardigan for a full minute.`,
    },
    tala: {
      perfect: `Tala whistles. "Look at that form, sweetheart. Textbook. I'd put you on the team."`,
      good: `"Good stuff," Tala says, and checks you've eaten something today before she'll drink it.`,
      messy: `Tala laughs, big and warm. "Hey, everybody fumbles a rep. You're still keeping me hydrated. That counts."`,
      heart: `Tala sees the heart and goes very quiet for someone six foot four. "Nobody does stuff like this for me," she says. She holds the cup in both hands like it might get away.`,
    },
    gia: {
      perfect: `Gia inspects it with surgeon's eyes. "Clean margins. Steady hands," she says. "I'd let you close."`,
      good: `Gia drinks half of it standing up. "Adequate," she says, and from her that's a compliment.`,
      messy: `Gia looks at the cup the way she looks at a bad X-ray. "I've seen worse," she says. "Usually on a gurney."`,
      heart: `Gia looks at the heart for a long second. "Anatomically, that's wrong," she says. Then, quieter: "I like it better than the real thing." She doesn't drink it right away. She lets it sit there a while.`,
    },
    kay: {
      perfect: `Kay holds it up and whistles. "That's a clean job. Like a fresh tune-up." She grins. "You do good work, pal."`,
      good: `"Hits the spot," Kay says, and knocks her knuckles twice on the counter, which is how she says thank you.`,
      messy: `Kay snorts. "Looks like my shop floor," she says. "Runs fine, though. That's what matters."`,
      heart: `Kay sees the heart and goes red to the tips of her horns. "Ha," she says. "Ha. That's. Huh." She drinks it very fast and doesn't make eye contact for a while.`,
    },
    nova: {
      perfect: `Nova raises an eyebrow. "Annoyingly good," she says. "Now I have to say so on air, and I hate it."`,
      good: `Nova takes it without looking up from her setlist. "Fine," she says. "Better than fine. Don't tell anyone."`,
      messy: `Nova looks at the cup. "Is this a cry for help? Because I can play you something sad."`,
      heart: `Nova looks at the heart. Then at you. "Bold move, dedicating a drink to me without asking," she says. But she drinks it slowly, and she doesn't hide the smile fast enough.`,
    },
    lolly: {
      perfect: `Lolly laughs, low and delighted. "Ay, look at you. Pretty <em>and</em> talented? Somebody should keep an eye on you."`,
      good: `"Mm. That's nice," Lolly says, and winks at you over the rim.`,
      messy: `Lolly looks at the cup and laughs so hard the windows rattle. "Oh, honey. It's ugly. I love it."`,
      heart: `Lolly sees the heart and puts a hand over her own. "Careful," she says softly. "An old woman could take that seriously." For once, she isn't laughing.`,
    },
    amira: {
      perfect: `Amira inspects the cup, unhurried. "Precise," she says. "I've had worse from people I paid a great deal more."`,
      good: `"Acceptable," Amira says. Coming from her, it's practically a contract.`,
      messy: `Amira regards the cup. "A riddle," she says. "What is brown, and should not be?" She drinks it anyway. She isn't wasteful.`,
      heart: `Amira sees the heart and is silent long enough that you start to worry. "A declaration," she says at last, "in foam." She drinks it slowly. "Answered," she adds, and doesn't explain.`,
    },
    hollis: {
      perfect: `From the dark under the stairs comes a soft, impressed hum. "It's beautiful," Hollis says. "I can see it from here. I see better in the dark."`,
      good: `"Thank you," Hollis says, very politely, and a long shadowy hand takes the cup like it's something precious.`,
      messy: `Hollis is quiet for a moment. "It's warm," they say kindly. "That's the important part."`,
      heart: `The two soft lights under the stairs blink, slowly. "That's for me?" Hollis asks. "Nobody's ever… That's for me." The cup goes back into the dark very carefully, like it might break.`,
    },
    isla: {
      perfect: `Isla whistles through her teeth. "Look at that. Steady as a flat sea," she says. "You've good hands, you."`,
      good: `"Lovely," Isla says, and wheels a little closer to the counter to drink it.`,
      messy: `Isla looks at it and grins. "Looks like the North Sea in a gale," she says. "I'm from there. I like it."`,
      heart: `Isla sees the heart and laughs, surprised, a bit pink under the freckles. "Oh, you're trouble," she says. "Good trouble. The kind I'd swim out for."`,
    },
    tess: {
      perfect: `Tess grins and signs something quick and emphatic, then writes it on a napkin for you: PERFECT. 10/10. GOOD DOG. She crosses out DOG and writes HUMAN.`,
      good: `Tess gives you a thumbs up and a crooked grin, and wraps both hands around the cup.`,
      messy: `Tess looks at the cup and tilts her head exactly like a puppy. Then she laughs, silently, and drinks it anyway.`,
      heart: `Tess sees the heart and goes still. She points at it, then at herself, eyebrows up: <em>for me?</em> You nod. She presses her hand flat to her chest and keeps it there.`,
    },
    jo: {
      perfect: `Jo holds the cup up like an Oscar. "Darling, that's a <em>close-up</em>," she says. "Somebody fix the lighting. We have a star."`,
      good: `"Lovely, darling," Jo says, and drinks with her little finger out, the way they did in 1931.`,
      messy: `Jo looks at it and sighs theatrically. "Every picture has a blooper reel, darling. This one's ours."`,
      heart: `Jo sees the heart, and her fangs show, just a little, in a smile she can't help. "Oh, darling," she says. "In my day, that's how you told a girl. Then you waited ninety years for her to notice."`,
    },
    vivian: {
      perfect: `Vivian makes a small note on her clipboard. "Exceeds expectations," she says. "I don't write that often. Ask anyone. Actually, don't."`,
      good: `"Satisfactory," Vivian says, and ticks a box.`,
      messy: `Vivian regards the cup. "I've filed paperwork on smaller disasters," she says, and drinks it anyway.`,
      heart: `Vivian looks at the heart, then very deliberately caps her pen. "That's not on my list," she says. A pause. "I'm adding it to my list."`,
    },
  };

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
    sealskin: { text: `Steal a selkie's skin and she has to stay.`, truth: 'rumor', proof: `Nobody stole Isla's skin. She gave it away herself, for love.` },
    howl: { text: `A werewolf can hear your heartbeat a mile off.`, truth: 'rumor', proof: `Tess was born Deaf. She felt yours through the counter instead.` },
    invite: { text: `A vampire can't come in unless you invite her.`, truth: 'true', proof: `Jo stood outside the café for three years until you asked her in.` },
    reaper: { text: `Death never takes a night off.`, truth: 'rumor', proof: `Vivian put in for Friday night off. First time in six hundred years.` },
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
    islaVest: `Every night at three, Agatha empties fine white sand from her vest pockets at The Suds.`,
    tessMoon: `Full moon on Wednesday. Tess will be a wolf all night, and wolves don't sleep.`,
    joMovies: `Jo has run a midnight show every night since 1926, and never once let an audience fall asleep.`,
    vivianList: `Bea is on Vivian's list for midnight, Friday the 13th. If the curse breaks first, the paperwork's void.`,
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
        together: `The door bangs open at 6:00 exactly. Pip rides past the counter, around the counter, and kisses you over the espresso machine without getting off the bike.\n\n"Hi. Hi. Okay. Hi." She reverses out. "Whipped cream tower, and then you, on your break. In that order. Or the other order. I'm flexible."\n\nDot lowers her newspaper an inch, then raises it again.`,
        first: `The door bangs open at 6:00 exactly and a woman rides a bicycle straight up to the counter. Brown skin, freckles, bright pink feathers instead of hair. Bike shorts. Talons clipped into the pedals.\n\n"Pip Quick! Anywhere in Fogbottom in nine minutes or it's free!" She looks you up and down. "Ooh. You're new. And <em>shiny</em>. I like shiny."\n\nShe props the bike against the pastry case. "Everybody says never let a harpy near your valuables. That's slander. Mostly."`,
        again: `The door bangs open at 6:00 exactly and Pip rides her bike up to the counter. "My favorite barista! Don't tell the other baristas."

There are no other baristas.`,
      },
      give: ['rule:harpy'],
      loved: { together: { text: `Whipped cream, more whipped cream, sprinkles, two cherries. Pip eats the first cherry. She feeds you the second one, slowly, looking right at you the whole time.\n\nThe spoon disappears. "I'm keeping that one," she says. "Come get it back on your break."`, give: ['love+1'] }, text: `You build it the way it deserves: whipped cream, more whipped cream, sprinkles, a cherry, a second cherry for structural reasons. Pip makes a noise only dogs should hear.\n\nShe eats it with the long spoon. Then the long spoon is gone. You didn't see it go.\n\nA second later she slides it back across the counter, sheepish. "Habit. Sorry. It was really shiny."`, give: ['love+1', 'prove:harpy', 'known:pip'], again: { text: `Whipped cream, more whipped cream, sprinkles, two cherries. Pip makes the noise again. The spoon disappears, then comes back.\n\n"Habit," she says. "Love you. Kidding. Mostly."`, give: ['love+1'] } },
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
          text: `This time Pip pulls the tarp off herself.\n\nUnderneath: shiny things. Bottle caps. Spoons. A doorknob. A bowling trophy from a league that broke up in 1971. "One from every place I was happy," she says. "Eleven towns. It's not much."\n\nShe digs through the pile and holds out a bottle cap, bent into a ring. "This one's from tonight. From the café. Is that weird? That's weird."\n\nIt's not weird. You put it on. She kisses you like she's in a hurry, and then again like she isn't, and then she backs you into the fire escape and her wings come up around you both like a curtain, pink and warm and blocking out the whole alley.\n\nHer talons hook in your belt loops and tug you flush against her. "I live up there," she breathes, tipping her head at the window two flights up. "It's a mess. Do you care?"\n\nYou don't care. She takes the stairs three at a time. Her jacket's gone before she gets the window open. Her bike shorts are gone before you get to the bed, and she's tugging your shirt over your head, laughing, freckles everywhere, feathers everywhere, pulling you down on top of her.\n\n"Shiny," Pip whispers, running her hands down your bare back. "So shiny."\n\n{fade}` },
        { at: 5, after: true, title: `Signature Required`,
          text: `Pip is waiting at the bottom of the fire escape with her delivery bag and a very serious face. "Package for {name}," she says. "Signature required."\n\nThe package is a churro and a note that says <em>UPSTAIRS</em>, underlined three times.\n\n"Gotta sign for it," she says, and taps her own lips. You sign. She makes you sign again, "for the carbon copy," and somewhere in the second signature her back hits the brick and the bag hits the ground and nobody picks it up.\n\nUpstairs, she doesn't bother with the lights. She shoves you down onto the bed, straddles your hips, and pulls her shirt off in one move, wings flaring wide in the streetlight from the window.\n\n"Nine minutes, anywhere in Fogbottom," she says, breathless, already working at your buttons. "Not tonight. Tonight I'm taking the whole hour, and I'm starting at the top and working my way <em>down</em>."\n\nShe means it. She kisses her way down your chest, unhurried for the first time in her life.\n\n{fade}` },
      ],
      ending: { title: `Nine Minutes or It's Free`, kicker: `The Harpy Ending`,
        text: `At 12:01 Pip skids up to the café door. "Sunrise is at 6:52. Best view in the county is the ridge. I can do it in nine minutes, but I figured we'd take the long way."\n\nYou ride her handlebars through Fogbottom with her wings spread out behind you like a sail. Past the dock, past the gym, past the clock tower where half the town is sitting up with Bea. Everybody waves. Pip waves back with both hands, which is not safe. You scream. She laughs so hard she nearly crashes into a hedge.\n\nOn the ridge, the sky goes pink. Pip wraps one wing around you and checks her watch.\n\n"Six fifty-two," she says. "Right on time."`,
        after: `Pip moves into the apartment above the café. The bottle-cap ring is framed behind the register. She still steals your spoons. She always gives them back.` },
    },
    {
      id: 'ruthie', hour: '6 PM', name: 'Ruthie', full: `Ruth "Ruthie" Adler`, what: `Golem · retired union carpenter · 67`, color: '#c87a4a', sigil: '🧱', fav: 'eggcream', love: true,
      peek: `Ruthie is eyeing the wobbly third stool with her toolbox open.`,
      greet: {
        together: `Ruthie holds the door open for nobody, out of habit, then lets it swing shut and leans her elbows on the counter instead.\n\n"Evening, gorgeous." The third stool still wobbles. She's stopped fixing it. It gives her an excuse to lean. "Saved you a seat on my porch tonight. Both chairs. Or my lap, if you'd rather. I'm told it's comfortable."`,
        first: `A broad woman made of warm brown river clay, silver hair cropped close, holds the door open for nobody, out of habit. Flannel shirt, rolled sleeves, a carpenter's pencil behind one ear. A word is written across her brow in a language you can't read.\n\nShe crouches by the third stool. "This one's wobbled since 1994," she says. "Evening, doll."\n\nShe tightens a bolt. "Folks'll tell you a golem obeys whoever wrote the word on her brow. Folks say a lot of things."`,
        again: `Ruthie holds the door open for nobody, out of habit, and gives the third stool a look. "Still wobbles. Evening, doll."`,
      },
      give: ['rule:golem'],
      loved: { together: { text: `An egg cream, the old way. Ruthie drinks half without stopping. Then she reaches over and wipes a bit of foam off your lip with her thumb, and takes her time about it.\n\n"Proper," she says, and she isn't talking about the egg cream.`, give: ['love+1'] }, text: `You make it the old way: syrup on the bottom, cold milk, a hard spray of seltzer, stir it fast so the foam stands up. Ruthie watches every step.\n\nShe drinks half of it without stopping. Then she sets it down very carefully.\n\n"My father made these on Sundays. Brooklyn, 1964. A real fountain, chrome and everything." She clears her throat. "Nobody's made me one in thirty years. Thank you, doll."`, give: ['love+1', 'known:ruthie'], again: { text: `An egg cream, made the old way. Ruthie drinks half without stopping and nods at you like a foreman.\n\n"Proper," she says. From Ruthie, that's a sonnet.`, give: ['love+1'] } },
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
          text: `The chairs are finished. Ruthie pulls one out for you. You sit, and it fits you exactly, like it was measured.\n\n"It was," Ruthie says. "Eyeballed you at the counter."\n\nOn the wall above the bench: photographs. The march in '79, a young Ruthie in flannel holding one end of a banner. A woman with a big laugh in the next one. "Frances," Ruthie says. "Twenty-two years. Gone nine."\n\nShe sits down in the other chair. "I'm old-fashioned, so I'll say it plain. I'd like to court you. Properly."\n\nYou say yes. She kisses your knuckles like it's a promise. Then you lean over and kiss her mouth, and Ruthie makes a low sound you feel in your teeth.\n\n"Courting, I said." Her big clay hands settle on your hips and lift you, easy as a sheet of plywood, into her lap. "Didn't say I was dead."\n\nShe unbuttons your shirt like she's taking apart something she means to put back together better: one button, then a kiss, then the next. Her warm palms slide over your bare skin, slow, rough with sixty years of sawdust. Her flannel hits the floor. Yours follows.\n\n"Tell me what you like, doll," she murmurs against your throat. "I'm a professional. I take instruction."\n\nYou tell her. She takes instruction very well. She reaches back without looking, turns the radio up, and pulls the chain on the shop light.\n\n{fade}` },
        { at: 5, after: true, title: `Overtime`,
          text: `There's something new in the woodshop, under a drop cloth. Ruthie pulls it off.\n\nIt's a bed. Oak, hand-pegged, built wide enough for a golem and somebody else. "Took me three nights," she says. "Mortise and tenon. No nails." She sits on the edge of it and pats the quilt beside her. "Won't squeak. I made sure."\n\nYou sit. She takes your face in her warm hands like it's something she built, and kisses you slow and thorough, a union carpenter who does every job right.\n\n"Union rules, doll," she murmurs, unbuttoning her flannel one button at a time while you watch. There's nothing under it but warm river clay. "An hour's break is an hour. And I intend to use every minute of it."\n\nShe lays you back on the quilt and undresses you like it's a job worth doing well: no hurry, every inch accounted for. Then she follows her hands down with her mouth.\n\nThe bed doesn't squeak. You do.\n\n{fade}` },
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
        together: `Bea ducks under the door frame and comes straight to the counter, all seven feet of her, and leans down.\n\n"Close your eyes," she says, very low.\n\nYou do. When you open them there's a kiss on your cheek, the marshmallow kind, and she hasn't moved an inch, and she's very nearly smiling. At the end of the counter, somebody drops a fork.`,
        first: 'The bell over the door clanks. In walks seven feet of dark basalt in a work jacket, wings folded tight, a ring of keys on her belt. Broad shoulders. A chipped jaw. She has to duck under the door frame.\n\n"Evening." Her voice is gravel in a slow river. She doesn\'t sit. She looms, politely.',
        again: `Bea ducks under the door frame, brushes fog off her wings, and gives you a short nod. "Evening." A pause, while she reads your name tag again, like she's checking. "{name}."

From Bea, that's practically a hug.`,
      },
      loved: { together: { text: `You slide the cocoa across before she asks. Bea drinks it in one go and leaves a marshmallow mustache on solid basalt.\n\nThis time you lean over the counter and kiss it off. Bea makes a sound like a small avalanche, and has to go stand outside in the fog for a minute.`, give: ['love+1'] }, text: 'You slide the steaming mug across. Bea stares at it like it might bite.\n\n"Everyone in this town thinks I\'ll crack." She wraps both stone hands around it and closes her eyes, and something in her face goes soft and very old. "Haven\'t had cocoa since 1925."\n\nShe drinks it in one go and leaves a marshmallow mustache on solid basalt. You don\'t mention it. You\'re a professional.', give: ['prove:hot', 'love+1', 'known:bea'], again: { text: `You slide the cocoa across before she asks. Bea wraps both stone hands around it.\n\n"You remembered," she says, and something in her face goes soft.`, give: ['love+1'] } },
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
          text: `Bea is waiting on the ledge, very still. A statue. A dare.\n\nYou watch her. She doesn't move. You watch her harder. Nothing. You remember what Marigold said, and you turn away to look at the town.\n\nOne second.\n\nWhen you turn back she's right beside you, close enough that you can feel the cold coming off her stone and the warmth underneath it. "Told you," she says, very low.\n\n"Close your eyes," Bea says.\n\nYou close them. A stone thumb tips your chin up. Her mouth is cool, then not, and every time you open your eyes to look at her she freezes mid-kiss, one hand at your collar, and you have to shut them again to let her finish what she started.\n\n"Keep them shut," she rumbles against your throat.\n\nYou keep them shut. You feel your coat come off, then your shirt, the night air on your bare skin and then her hands, enormous and careful, mapping you like a town she's guarded for a hundred years. Her wings close around you both until there's no wind at all. She lays you down on her work jacket, and the slow, heavy weight of her settles over you, and her mouth starts working its way down.\n\n{fade}` },
        { at: 5, after: true, title: `Eyes Shut`,
          text: `Bea has brought a scarf up the tower. Dark wool, very soft. She turns it over in her big hands.\n\n"So I can move," she says. "Practical. That's all." Her jaw works. "You can say no."\n\nYou don't say no. She ties it over your eyes with stone fingers more careful than any you've ever felt, and checks it twice, and asks if it's too tight. It isn't.\n\nThen you can't see anything, and Bea can move as much as she likes.\n\nShe takes her time. A hundred years of standing still, and every bit of it was practice for being patient. She undresses you by feel, piece by piece, and kisses every inch she uncovers. Her coat hits the floor. Her stone is warm now, everywhere it's pressed against you, and there's a lot of her.\n\n"Still with me?" she rumbles, right against your ear, one big hand sliding down your stomach, and you have to remember how to answer.\n\n{fade}` },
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
        together: `Mabel comes in and doesn't hover. She walks straight past the stool by the lamp and sits down right in front of you.\n\n"I'm not here for the pastries," she says. "I've stopped pretending. I'm here for you." A pause. "Also one pastry. The one with the cherry. But mostly you."\n\nHer antennae are pointing directly at your mouth. She knows. She's decided not to be sorry about it.`,
        first: `A young woman in a cardigan hovers in the doorway, comes in, goes back out, and comes in again. Two big fuzzy antennae, a soft collar of moth fur, a library lanyard. She takes the stool closest to the lamp.\n\n"Hello. Sorry. I'm Mabel. I'm here for the pastries." She is looking directly at the lamp.\n\n"People say moths can't resist a light," she adds, to nobody. "I don't know who says that."`,
        again: `Mabel hovers in the doorway, comes in, and takes the stool closest to the lamp. "Hello. Sorry. I'm here for the pastries."

She is looking directly at you.`,
      },
      give: ['rule:moth'],
      loved: { together: { text: `Eight stirs. Mabel counts them under her breath. "…seven, eight." Then she reaches over and takes the spoon out of your hand, and holds your hand instead.\n\n"You're very precise with your hands," she says seriously. "I'm making a note. For later."`, give: ['love+1'] }, text: `Warm milk, one spoon of honey, a pinch of lavender, stirred exactly eight times. Mabel watches every stir, and her antennae go straight up.\n\n"That's exactly it. That's exactly how I make it. Nobody makes it <em>exactly</em>." She holds the mug in both hands and doesn't drink it yet.\n\n"Thank you. I'm going to remember this."`, give: ['love+1', 'known:mabel'], again: { text: `Eight stirs. Mabel counts them under her breath, and her antennae go straight up again.\n\n"Exactly," she says. "Every time. Do you know how rare that is?"`, give: ['love+1'] } },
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
          text: `Mabel walks through the library turning off the lamps, one by one, until only the one over your table is on.\n\n"So I can find you," she says. Then she hears it and goes pink to the tips of her antennae. "That's not a metaphor. Well. It is now."\n\nShe sits down across from you, then gets up and sits next to you instead. When she kisses you, her antennae brush your forehead, soft as dust. "Sorry," she whispers. "I'm not sorry. I'm practicing not saying sorry."\n\nShe practices. She's a quick study. By the third kiss she's in your lap. By the fourth her cardigan is on the floor, and then her blouse, and her wings come unfolded behind her, wide and dusty-soft, trembling.\n\n"There's a Dewey number for this," she breathes against your neck, unbuttoning your shirt with careful librarian fingers. "I looked it up. I've been looking it up for weeks. I've read <em>everything</em>."\n\nShe pushes you back onto the reading table and climbs on after you, and it turns out she has, in fact, read everything.\n\nThen she reaches past you and turns off the last lamp. "I can find you anyway," says Mabel, in the dark.\n\n{fade}` },
        { at: 5, after: true, title: `Overdue`,
          text: `Mabel meets you at the library door with an index card, and won't look at you while you read it.\n\nIt's a list. Neatly numbered, in Dewey order. You get to item three and feel your whole face go hot. Item seven makes you put a hand on the door frame.\n\n"I made a list," she says. "Is that weird? I made a list. I like to know where everything is." Her antennae are trembling. "We can do it in order. Or not in order. I'm working on not in order."\n\nShe leads you down the stacks, all the way to the back, where the reading room has a door that locks. She turns the key. Then she turns around, unbuttons her cardigan, and lets it fall, and her wings spread wide behind her.\n\n"Item one," says Mabel, and pushes you down into the big leather armchair, and kneels.\n\n{fade}` },
      ],
      ending: { title: `Overdue`, kicker: `The Mothwoman Ending`,
        text: `Mabel unlocks the reading room at the top of the library, the one with the big stained-glass window. "It faces east," she says. "I checked. Four times."\n\nYou sit on the floor under it with a blanket and a thermos of honey lavender milk, stirred eight times. The sky goes grey, then pink, and then the sun comes through the glass, and for the first time since you met her, Mabel's wings open all the way. They're huge and dusty lavender, and the colors from the window land on them like paint.\n\nShe says it first, plain as a fact: "I love you. That's not a lot. That's just true."`,
        after: `<em>The Held Night</em> is finally returned, forty-one notices late. Mabel waives the fine, and saves you the seat by the lamp, every night.` },
    },
    {
      id: 'tala', hour: '7 PM', name: 'Tala', full: `Tala Reyes`, what: `Troll · owns the gym Under the Bridge · 38`, color: '#ff7f5c', sigil: '💪', fav: 'shake', love: true,
      peek: `Tala comes in with a gym bag over one shoulder and a box of donuts under the other arm.`,
      greet: {
        together: `Tala turns sideways through the door with the team's donuts and looks you up and down, very slowly, like a coach. Then not like a coach.\n\n"Did you eat today, sweetheart?" You nod. "Good," says Tala. "You're going to need it."\n\nShe winks. A troll winking is a lot. Somebody at the end of the counter has to fan themselves with a menu.`,
        first: `A woman fills the whole door frame, then turns sideways to fit through it. Warm brown skin, two small tusks, pointed ears, a coral tank top, arms like bridge cables, a little gold cross on a chain. She sets down a box of two dozen donuts.\n\n"For the wrestling team," she says. "They're twelve. They're always hungry." She squints at you. "Have <em>you</em> eaten today?"\n\nYou open your mouth. "That's a no," she says. "Trolls charge a toll, sweetheart. Mine's that you eat a donut."`,
        again: `Tala turns sideways through the door with two dozen donuts for the wrestling team. "There you are, sweetheart. Did you eat today? Don't lie to me."`,
      },
      give: ['rule:toll'],
      loved: { together: { text: `Tala drinks the whole shake in one go, sets the glass down, and stretches, arms over her head, slow. She catches you looking.\n\n"Eyes up, barista," she says. She very clearly doesn't want your eyes up.`, give: ['love+1'] }, text: `You make it the way gym people make it: triple shot, mocha, two scoops, shaken until your arm hurts. Tala watches you shake it with real professional respect.\n\n"Okay, who told you?" She drinks half. "Nobody makes this for me. I make it for <em>them</em>."\n\nThen she slides a donut across the counter and waits, arms folded, until you eat the whole thing.`, give: ['love+1', 'known:tala'], again: { text: `"Okay, you're a pro now." Tala drinks half her shake and slides a donut across the counter. She waits, arms folded, until you eat it.`, give: ['love+1'] } },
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
          text: `She closed early. The lights are low and Nova's show is on the radio.\n\nTala lies down on the mat and puts her head in your lap like she's been waiting all week to do it. "Five minutes," she says.\n\nShe's asleep in four.\n\nYou sit very still and play with her hair. When she wakes up she looks up at you, mortified, already apologizing, and you kiss her before she can finish.\n\nIt's like being held by a mountain that's decided to be gentle. Then it decides not to be quite so gentle.\n\n"You asked who takes care of me," she says, low, and she's up, and you're up, lifted onto the edge of the weight bench like you're nothing. She peels your shirt off over your head and drops it. Then she pulls her own tank top off, and you forget what you were going to say.\n\nShe kneels so you're eye to eye, her big hands spread on your thighs. "Let me take care of you," Tala says. "Tell me if it's too much."\n\nIt isn't too much. It's not nearly enough. She lays you back on the bench and kisses her way down your stomach, and hits the lights with the back of her hand.\n\n{fade}` },
        { at: 5, after: true, title: `Heavy Lifting`,
          text: `Tala doesn't say hello. She picks you up.\n\nJust scoops you off your feet and carries you through the gym, past the racks and the mural, up the stairs to the loft, like it's the most natural thing in the world. "Heaviest thing I ever carried was a bridge pier," she says. "You're not the heaviest. You're the best."\n\nThe loft has a skylight and one enormous bed. She sets you down on it like something precious, and stands over you, and pulls her tank top off over her head. Then the rest. All six foot four of her, in the moonlight.\n\n"I've got rules about rest days," says Tala, climbing onto the bed, pinning your wrists over your head with one hand. The other one is already sliding down. "Tonight isn't one. Tonight we're doing reps."\n\n{fade}` },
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
        together: `Gia comes in wearing scrubs, leans all the way over the counter, and kisses you, quick and thorough, like she's checking your pulse with her mouth.\n\n"I have eleven minutes," she says, sitting back down. "Ten now. Quad, please. And save me your break. All of it."`,
        first: `A woman in scrubs comes in like she's been awake since the Truman administration, which she may have been. Olive skin crossed with neat stitch lines, one brown eye and one green, dark hair in a bun held up with a pen. Her left forearm is sleek matte metal.\n\n"Quad," she says. "Please. Before my shift. I'm Gia. I'm a doctor. I'm going to sit down for four minutes."\n\nShe sits. "People say you can't make a monster love you. People are right. Somebody tried."`,
        again: `Gia comes in wearing scrubs and sits down like it's a surgical procedure. "Quad. Please. Four minutes. You know the drill."`,
      },
      give: ['rule:stitched'],
      loved: { together: { text: `Four shots, smallest cup. Gia knocks it back like medicine. Then she catches you by your apron strings and pulls you down over the counter.\n\n"Bedside manner," she says, and kisses you, and is out the door before you've finished blushing.`, give: ['love+1'] }, text: `Four shots, no sugar, in the smallest cup you own. Gia drinks it in one go and opens both eyes, the brown one and the green one.\n\n"Oh, that's correct," she says. "That's medically correct."\n\nThen she falls asleep on the counter. You let her. At 8:04 exactly she wakes up, says "thank you" like she means it, and isn't embarrassed at all.`, give: ['love+1', 'known:gia'], again: { text: `Four shots, smallest cup. Gia drinks it and falls asleep on the counter for exactly four minutes, like last time.\n\nWhen she wakes up, her hand is on yours. She doesn't move it.`, give: ['love+1'] } },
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
          text: `Gia's arm is acting up: a stuck joint, a finger that won't close. She's trying to fix it one-handed on the bench, swearing quietly in Italian.\n\nThen she stops, and holds the tiny screwdriver out to you.\n\n"Quarter turn. Clockwise. Gently." You do it. The finger closes. She looks at her hand, then at you, for a long time.\n\n"I've never let anyone hold the screwdriver," she says, and kisses you like it's the first thing all night she hasn't had to think about.\n\nThen she starts thinking about it, and it gets much better. Her pager goes off. Gia looks at it. Then, for the first time in thirty years, she switches it off.\n\nThe on-call room is one floor down, and it has a lock, and a narrow bed, and she has your shirt off before the door's even shut. She pushes you down onto the sheets and strips out of her scrubs in two efficient moves, stitches silver across her skin in the dark.\n\n"Test it," she murmurs, flexing her new hand, and slides it down your body, precise, unhurried, completely certain where everything goes. "For range of motion."\n\n{fade}` },
        { at: 5, after: true, title: `Off Call`,
          text: `Gia isn't on the roof. There's a note on the bench in her terrible doctor's handwriting: <em>Took the night off. First time since 1994. Fourth floor, room 413.</em>\n\nRoom 413 is a doctor's lounge with the blinds down and one lamp on. Gia's in a T-shirt and nothing else, which you have never seen, and her hair is down, which you have never seen either.\n\n"I've spent thirty years taking care of everybody else," she says, and locks the door behind you. "Tonight I'm being selfish." She backs you up against it, slow, one hand flat beside your head, and the other already working your buttons open. "Hold still. Doctor's orders."\n\nYou don't hold still. She pulls her T-shirt off over her head and presses every stitched inch of herself against you, and walks you backwards to the couch, and examines you, very thoroughly, with her mouth.\n\n{fade}` },
      ],
      ending: { title: `Off Shift`, kicker: `The Stitched Woman Ending`,
        text: `"Agatha's fine, by the way," Gia says, when you find her on the hospital roof. "Her heart stopped hurting at 12:01. Like she put something down."\n\nAt six her pager goes off for shift change. Gia looks at it. Then she turns it off.\n\n"First time in twenty years," she says, "I'm not going back in."\n\nYou watch the sun come up over the valley from her bench. She makes it eleven minutes before she falls asleep on your shoulder. "Wake me if anyone's dying," she mumbles. "Otherwise, don't."`,
        after: `Gia takes her first vacation since 1958. She spends it in the café's corner booth, asleep, holding your hand.` },
    },
    {
      id: 'kay', hour: '8 PM', name: 'Kay', full: `Kavya "Kay" Rao`, what: `Minotaur · Rao & Daughter Auto · 34`, color: '#d64545', sigil: '🐂', fav: 'coldbrew', love: true,
      peek: `Kay comes in wiping grease off her hands, ducking so her horns clear the door.`,
      greet: {
        together: `Kay ducks in so her horns clear the door. "Hey, bud—" She stops. Starts over.\n\n"Hey, sweetheart."\n\nShe says it like she's been practicing in the truck mirror. She has been. You can tell, because she goes red all the way up to the horns and has to look at the pastry case for a full minute.`,
        first: `A big woman ducks in so her horns clear the door frame. Brown skin, short curly hair, two small curved horns, a septum ring, forearms like bridge cables, a red work shirt.\n\n"Hey. Kay. Rao & Daughter Auto, across the square." She sits. The stool creaks and decides to live. "Your back tire's low, by the way. The bike out back. I'll fix it."\n\nShe will not be thanked for this. "Minotaurs can't resist a maze. That's the one true thing about me. Everything else is just cars."`,
        again: `Kay ducks in so her horns clear the door. "Hey, buddy. Bike running okay? Course it is. I fixed it."`,
      },
      give: ['rule:maze'],
      loved: { together: { text: `A whole jug, no glass. Kay drinks from it, wipes her mouth with the back of her wrist, and looks at you over the top.\n\n"You know what you're doing to me, right?" she says. She means the coffee. She doesn't mean the coffee.`, give: ['love+1'] }, text: `You don't bother with a glass. You fill a whole jug with cold brew and slide it across.\n\nMo looks at the jug. She looks at you. "Oh, you <em>get</em> it," she says, and laughs, big and surprised. She drinks it like water after a long shift.\n\n"Okay. You're my buddy now. That's just what's happening."`, give: ['love+1', 'known:kay'], again: { text: `A whole jug, no glass. Kay grins and clinks it against your coffee cup. "Buddy," she says. Then, after a second: "Best buddy."`, give: ['love+1'] } },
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
          text: `Kay takes you to the hedge maze behind the library. It's dark, and she doesn't need a flashlight. She doesn't even slow down at the turns. "Minotaur," she says, when you ask. "It's the one thing."\n\nAt the center there's a bench. Just big enough for two.\n\nYou sit. She sits. You kiss her, because somebody has to. Kay goes very still.\n\n"Oh," she says. "<em>Oh.</em> Was that a date? Have we been dating?" She thinks about it. "We've been dating for like a week, haven't we."\n\nThen: "Okay. I can't say feelings out loud. You know that. So."\n\nSo she shows you. She pulls you into her lap, careful of her horns, and kisses you like she's been rebuilding an engine in her head all week and finally gets to turn the key. You grab her by the collar of her coveralls and pull, and the zipper goes all the way down, and there's nothing under them but Kay.\n\nHer huge hands slide up under your shirt and take it off you. She lays you down on the soft grass in front of the bench and looks at you like she's never seen anything she wanted to work on more.\n\nThe hedges are eight feet high. Nobody's finding you in here. She built it that way.\n\n{fade}` },
        { at: 5, after: true, title: `Under the Hood`,
          text: `Kay's under a truck when you get there. You can see her boots, and that's all. "That you?" she calls.\n\n"It's me."\n\nShe rolls out on the creeper, grease on her collarbones, coveralls tied around her waist and a tank top that's seen better days, and grins up at you. "Hey, sweetheart. I've been practicing that."\n\nYou straddle the creeper and kiss her, and she laughs into it, and then she isn't laughing. She hits the button on the wall without looking. Behind you, the garage door rattles all the way down.\n\nShe stands up with you still wrapped around her and sets you on the workbench, sweeping a whole tray of sockets onto the floor. The tank top goes. Your shirt goes. The coveralls go.\n\n"Got a whole hour," Kay says, her hands sliding up the insides of your thighs. "And I'm very good with my hands. Ask anybody." She kneels on the concrete. "Actually, don't ask anybody."\n\n{fade}` },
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
        together: `Nova doesn't say hello. She drifts in, leans across the counter, and says, "I dedicated three songs to you last night. On air. And you didn't call in once."\n\nHer mouth twitches. "Rude. Come up to the booth on your break and apologize properly."\n\nShe makes <em>properly</em> sound like a threat. A good one.`,
        first: 'The temperature drops three degrees. A woman with silver hair to her waist and a leather jacket held together by safety pins drifts in. Her boots don\'t quite touch the floor.\n\nShe looks at you for too long. "Huh. New." Black nails drum the counter. "Bad week to be new."',
        again: `Nova drifts in and props her elbows on the counter. "{day}, {name}. You look tired. Join the club. We have jackets."`,
      },
      loved: { together: { text: `Iced hibiscus, before she orders. The ice frosts over. Nova crunches it, watching you over the rim.\n\n"Cold," she says. "Like my heart." Then she reaches over the counter and pulls you in by your collar. "Warm, though. You. I don't hate it."`, give: ['love+1'] }, text: 'You slide over an iced hibiscus before she orders. Her eyebrows go up.\n\n"Okay. Okay, that\'s… annoyingly correct." She sips. The ice in her glass frosts over. "Don\'t get cocky, barista."', give: ['love+1', 'known:nova'], again: { text: `Iced hibiscus, before she orders. The ice frosts over. "Correct again," Nova says. "Stop being good at this. It's unsettling."`, give: ['love+1'] } },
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
          text: `Nova puts on a long record and turns off the ON AIR light.\n\n"Every night this week I've dreaded midnight," she says. "This is the first one I didn't want to end." She tucks a strand of hair behind your ear like she's been thinking about it for a while.\n\nShe kisses you, quick and cold and a little desperate, like she's been thinking about it all week. Then not quick at all. Her headphones get knocked off. Your chair rolls back into the record shelves and a whole crate of sad songs slides onto the floor, and neither of you stops to pick them up.\n\nShe climbs into your lap. Her leather jacket drops. Her cold hands are under your shirt, and then your shirt's gone too, and she's kissing her way down your neck, biting, not gently.\n\n"Side B's twenty-two minutes," she says against your skin, and slides off your lap onto her knees on the booth floor, and starts on your belt. "Make them count."\n\nShe reaches back without looking and drops the needle.\n\n{fade}` },
        { at: 5, after: true, title: `Late Request`,
          text: `Halfway across the square, you hear yourself on the radio.\n\n"This next one goes out to the barista at The Last Drop," Nova purrs, on air, to the entire town, "who should get up to the KWAIL booth right now. You know who you are. And you know what's good for you."\n\nWhen you get there, she's put on the longest song in the station's whole collection. "Nineteen minutes," she says, locking the door. "I timed it."\n\nShe shoves you down into the producer's chair and climbs on top of you. Her shirt comes off. Yours does. Her silver hair falls all around your face and she rolls her hips against yours, slow, in time with the bass, and laughs at the sound you make.\n\nShe does remember to switch off the mic first. Mostly.\n\n{fade}` },
      ],
      ending: { title: 'Dedicated to You', kicker: 'The Banshee Ending',
        text: `The clock strikes twelve. Only twelve. In the KWAIL booth, Nova opens her mouth out of a month of habit, and nothing comes out.\n\nNo scream. Nothing ending. She sits down hard on the record crate.\n\n"Oh," she says, very small. Then she grabs the mic. "Fogbottom, this is KWAIL, and for the first time in a long time, I've got no idea what song comes next."\n\nShe plays everything. Every request from every caller she's hung up on all month. You dance in the booth, badly, in the cord of her headphones. At dawn she plays the last song of the night, and then the first song of a morning she isn't dreading.\n\n"Worth it, {name}," she says. She kisses you properly this time, warm and unhurried, like there's finally a tomorrow to get to.`,
        after: 'KWAIL\'s new late-night co-host takes requests from the dead every Friday. The station manager pretends not to notice the two of you kissing during the long songs.' },
    },
    {
      id: 'lolly', hour: '9 PM', name: 'Lolly', full: `Dolores "Lolly" Morales`, what: `Lake monster · Morales Boat Rental · 56`, color: '#3fb6a8', sigil: '🦕', fav: 'latte', love: true,
      peek: `Lolly arrives on a curl of lake fog and very good perfume.`,
      greet: {
        together: `Lolly arrives on a curl of lake fog and perfume, gold hoops swinging, and leans her chin on her hand right in front of you.\n\n"There's my favorite," she says. "Don't tell the boats."\n\nShe looks at your mouth. She does not pretend she isn't. Lolly has never been subtle a day in her life and she isn't starting now.`,
        first: `The door opens on a curl of lake fog, and then on a woman: tall, soft, warm brown skin, a long graceful neck, in a teal wrap dress with a pattern of tiny boats. Gold hoops. Little frilled fins behind her ears. She leaves damp footprints all the way to her stool.\n\n"Ay, a new face! Come here, let me look at you." She looks. She takes her time. "I flirt with everyone, cariño. Don't let it go to your head." A wink. "Let it go a <em>little</em> to your head."\n\nShe tucks her feet up. "And don't ask me to dance. Lake monsters never come all the way out of the water. Everybody knows that."`,
        again: `Lolly arrives on a curl of lake fog and perfume. "Ay, my favorite troublemaker." She leaves damp footprints all the way to her stool.`,
      },
      give: ['rule:lake'],
      loved: { together: { text: `Café de olla, and a splash. Lolly tastes it. Then she leans across the counter and tastes you.\n\n"Needs more cinnamon," she decides, very seriously, and does it again to be sure.`, give: ['love+1'] }, text: `You make it the old way: cinnamon stick, piloncillo, a clay mug, and then (you check her face) a splash.\n\nLolly takes a sip and laughs, low and delighted. "Oh, you <em>troublemaker</em>."\n\nThen she holds the mug in both hands and goes quiet. "My Marisol used to make it exactly like this. Every Sunday, forty years." She smiles at you, a little wet around the eyes. "Gracias, mi vida."`, give: ['love+1', 'known:lolly'], again: { text: `Café de olla, and a splash. Lolly laughs low. "You keep this up, cariño, and people will talk." She looks very pleased about it.`, give: ['love+1'] } },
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
          text: `Tonight Lolly rows you back to the dock, and then, slowly, she stands up.\n\nWater runs off her. She climbs the ladder. She walks up the pier on bare feet, past the shack, past the last post, all the way out of the lake. She has to hold your arm to do it. She's shaking a little.\n\n"Twelve years I haven't come out for anybody," she says. "Don't make a thing of it."\n\nYou make a thing of it. She kisses you at the end of the pier while a bolero plays from the radio in the shack, and her long neck bends down around you, and she's soaking wet and doesn't care, and soon neither do you.\n\n"Twelve years," she murmurs. "I'm out of practice, cariño."\n\nShe is not out of practice. She walks you backwards into the boat shack, dripping, and kicks the door shut behind her with one bare heel. Her wet dress hits the floor with a slap. She peels your shirt off over your head and pushes you down onto a pile of life jackets and old sails, and follows you down, long and cool and slick from the lake.\n\n"Lock it," Lolly says, against your mouth. "Not that the fish would tell." Then her mouth starts moving lower.\n\n{fade}` },
        { at: 5, after: true, title: `Night Swim`,
          text: `Lolly is waiting on the end of the dock in a towel and her gold hoops and, as far as you can tell, absolutely nothing else.\n\n"Swim with me," she says.\n\n"It's freezing."\n\n"Ay, I'll keep you warm, cariño." She lets the towel drop. "I have a lot of neck."\n\nYou strip on the dock while she watches from the water, and does not pretend she isn't watching. The lake is black and cold and then it isn't, because she's wrapped around you, long and strong and bare, the dock lights wobbling gold on the water. She swims you out past the last rowboat, where nobody on the shore can see, and holds you up in the deep water with one arm.\n\n"Twelve years I didn't come out of the water," she murmurs, and her free hand slides down under the surface. "Now look at me. Can't keep my hands to myself."\n\n{fade}` },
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
        together: `Amira doesn't survey the walls tonight. She surveys you.\n\n"Pour-over. Ninety-six degrees." She slides a card across the counter, in perfect handwriting: <em>And you. At eleven. My door will be open.</em>\n\n"That," she says, "is not a riddle."`,
        first: `The door opens and the whole room straightens its back. A woman in a black high-collared coat: deep brown skin, gold-lined eyes, a thick dark mane, two tawny lion ears.\n\nShe doesn't sit. She surveys. "Amira Sterling. I own the building." A glance at you. "And the clock tower. And the bank. You'll want to be nice to me."\n\nA smile like a closing argument. "They say never answer a sphinx's riddle wrong. They're right."`,
        again: `Amira Sterling stands in the middle of the café, surveying the walls. "Still mine," she says. "Pour-over. Ninety-six degrees."`,
      },
      give: ['rule:riddle'],
      loved: { together: { text: `Ninety-six degrees. Amira doesn't check. "You'd never get it wrong," she says. "You'd never dare."\n\nHer ears tip forward. Something low and warm rumbles in her chest, and she lets you hear it. "I like that you'd never dare."`, give: ['love+1'] }, text: `You heat the water and watch the thermometer like it owes you money. Ninety-six. Not ninety-five. You pour slowly.\n\nAmira takes one sip, and closes her eyes. Something happens at the corner of her mouth that is almost, but not quite, a smile.\n\n"Ninety-six," she says. "Hm."\n\nFrom Amira, that's a standing ovation.`, give: ['love+1', 'known:amira'], again: { text: `Ninety-six degrees. Amira sips, and says nothing at all, which you're beginning to understand is the highest compliment she has.`, give: ['love+1'] } },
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
          text: `Riddles again. This time you win. Then you win again. Then a third time.\n\nAmira sets down her glass. "I let you win," she says. "All three. I've never done that." Her ears are flat with embarrassment. "I wanted to see your face when you won."\n\nYou ask if she liked it. She kisses you instead of answering, slow and certain, like a woman who has had a very long time to decide what she wants.\n\nThen she tells you what she wants, in perfect, unhurried sentences, her mouth at your ear. She's very specific. You don't make it to the end of the first sentence. She doesn't mind. She purrs. You didn't know sphinxes purred. You feel it all the way down.\n\nShe leads you into the bedroom, draws the curtains on the whole of Fogbottom, and undresses you herself, garment by garment, the way she'd unwrap something very old and very expensive. Then she lets her own gown slide to the floor, gold skin and gold eyeliner and nothing else, and lays you back on silk sheets.\n\n"No more riddles tonight," says Amira, and lowers her mouth to your stomach.\n\n{fade}` },
        { at: 5, after: true, title: `Plainly`,
          text: `The penthouse is dark except for the city through the windows. Amira is on the chaise in a silk robe, and there's no riddle book on the table tonight.\n\n"Ask me anything," she says. "I'll answer plainly. I'm practicing."\n\nYou ask her what she wants.\n\nShe tells you. Plainly. In detail. In that voice like a closing argument, every word perfectly placed, every word filthy. She doesn't hurry, and she doesn't look away from you once, and somewhere in the middle of it you stop being able to stand up straight.\n\n"I'm not finished," Amira says, rising, the robe sliding off one gold shoulder and then the other, and then all the way to the floor. She pushes you back onto the chaise and kneels over you, purring. "But I'd rather show you the rest. Point by point."\n\n{fade}` },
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
        together: `You take a mug down to the back stairs, and the two soft lights are already open and waiting, and crinkle the second they see you.\n\n"Hello, you," Hollis says, low. A dark hand slides around your waist from the shadows and tugs you down onto the step beside them. "I heard you humming upstairs. All shift. I've been listening to nothing else."`,
        first: `You take a mug and go down to the back stairs. It's dark under there. Darker than dark should be.\n\nTwo soft lights blink open. Eyes.\n\n"Oh," says a voice, low and careful. "You're looking. Nobody looks." A long shape folds itself smaller. "Please don't scream. Everyone screams."\n\nYou don't scream.\n\n"Oh," the shadow says again, softer. "I'm Hollis."`,
        again: `You take a mug down to the back stairs. Two soft lights blink open, then crinkle at the corners.\n\n"You came back," Hollis says. "Nobody comes back."`,
      },
      give: ['prove:stairs'],
      loved: { together: { text: `The end of the pot, on the bottom step. A dark hand takes the mug, and then takes your hand too, and pulls it gently into the shadows, where it's cool and velvet and very much a someone.\n\n"Stay a minute," Hollis murmurs. "I'll make it worth your while." You've never heard them sound smug before. It's a good look.`, give: ['love+1'] }, text: `You pour the last of the pot, the bitter bit at the bottom that everyone else leaves, and set it on the bottom step.\n\nA long dark hand takes it. "The end of the pot," Hollis says. "That's mine. Nobody knows that's mine."\n\nTheir eyes go soft and crescent-shaped. "Thank you."`, give: ['love+1', 'known:hollis'], again: { text: `The end of the pot, on the bottom step. A dark hand takes it, and lingers on yours for a second.\n\n"You remembered," Hollis says. "You keep remembering."`, give: ['love+1'] } },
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
          text: `You find the light switch at the bottom of the stairs. "Can I?" you ask.\n\nA long silence. "Okay," Hollis says. "Okay. Yes."\n\nThe bulb comes on. They're tall, and soft at the edges, broad in the shoulders, made of deep indigo dark, with those two gentle eyes. Their hands are pressed over where their mouth would be. They're waiting for you to scream.\n\n"Hi," you say.\n\nHollis laughs, a sound like a cello, and kisses you. It's like being kissed by the night itself, if the night were very shy.\n\nThen less shy. "Can I…?" they ask, and you say yes before they've finished. Their dark slips under your shirt, cool and velvet-soft, and then your shirt's on the stairs and there's nothing between you and them at all. They're everywhere at once: your back, your hips, your mouth, holding every edge of you, as if you're something they've heard about through the floorboards for a hundred years and finally get to touch.\n\nYou reach back and switch the light off. They don't need to be seen tonight. And in the dark, Hollis stops being shy entirely.\n\n{fade}` },
        { at: 5, after: true, title: `Lights Off`,
          text: `This time Hollis turns the light off themself.\n\n"I don't need you to see me anymore," they say, in the dark, close. "I know what you'd see. I know you wouldn't scream."\n\nThe stairwell fills with them, slow, like dusk coming in. They undress you without hands, or with a lot of hands, it's hard to tell, cool velvet sliding every piece of clothing away until you're bare in the dark and wrapped in them. They've learned your shape by now. Where you like to be held. Where you're ticklish. Where you're not ticklish at all, and make a different sound.\n\nThey find that place again, and stay there.\n\n"A hundred years of listening," Hollis whispers against your ear. "And this is my favorite sound in the whole house."\n\n{fade}` },
      ],
      ending: { title: `Lights On`, kicker: `The Shadow Ending`,
        text: `Hollis has never seen a sunrise. Shadows don't, usually.\n\nThey come up out of the stairs for the first time in a hundred years and stand with you at the café's big front window, half behind you, holding your hand very tight.\n\nThe sky goes grey. Hollis gets a little thinner at the edges, and you hold on, and they don't fade. They just go softer, like the light is being kind about it.\n\n"Oh," Hollis says, as the gold comes across the square and through the glass and onto both of you. "Oh. It's <em>warm</em>."`,
        after: `Hollis moves out from under the stairs, mostly. They work the café's late shift now. Customers who come in after midnight say the coffee is excellent and the barista's eyes are very beautiful.` },
    },

    /* ===================== batch 3: the vampire, the werewolf, the selkie, the reaper ===================== */
    {
      id: 'isla', hour: '6 PM', name: 'Isla', full: `Isla Flett`, what: `Selkie · runs The Suds, the all-night laundromat`, color: '#7f8ce0', sigil: '🦭', fav: 'caramel', love: true,
      peek: `Isla rolls in out of the fog, her dark hair wet like she's just come out of the sea. She always looks like she's just come out of the sea.`,
      greet: {
        together: `Isla rolls in out of the fog, hair dripping, and parks right in front of you instead of at the low end of the counter.\n\n"Evening, love." She looks you over, slow and approving. "I've got a dryer warming at The Suds. Don't ask what for. Just come on your break."`,
        first: `The door swings open and a woman rolls in backwards, pulling her wheelchair over the lip of the doorstep with the ease of long practice. Freckles, grey eyes, dark hair that's wet for no reason, a big knitted jumper the color of the sea in winter.\n\n"Evening. Isla. I run The Suds, two doors down. If your apron ever needs washing at three in the morning, I'm your woman." Her accent is soft and from very far north. "Orkney," she says, before you can ask. "Everybody asks."\n\nShe parks at the low end of the counter and smiles at you like a lighthouse.`,
        again: `Isla rolls in out of the fog, hair dripping, and parks at the low end of the counter. "Evening, {name}. The fog's in a mood tonight. So am I. A good one."`,
      },
      give: ['rule:sealskin'],
      loved: { together: { text: `Sea-salt caramel, salt on top. Isla licks the salt off the rim, slowly, and doesn't take her eyes off you the whole time.\n\n"Tastes like home," she says. "Both of you do."`, give: ['love+1'] }, text: `Espresso, steamed milk, caramel, and a pinch of sea salt on top, like you'd sprinkle on something you love.\n\nIsla tastes it and closes her eyes. "Oh, that's the sea," she says. "That's the sea, but warm. How did you know?"\n\nYou didn't. You just guessed she'd want something that tasted like home.`, give: ['love+1', 'known:isla'], again: { text: `Sea-salt caramel, salt on top. Isla laughs before she even tastes it. "You keep making me homesick," she says, "and then you make me not."`, give: ['love+1'] } },
      other: { text: `"Lovely, thank you." She drinks it politely. "Missing something, mind. Salt, I think. Everything's better with a bit of the sea in it."` },
      asks: [
        { id: 'vest', label: `Ask who comes into the laundromat at night`, give: ['fact:islaVest'],
          text: `"Oh, everyone, eventually. Pip washes her stash. Don't ask." Isla grins. Then it fades a little.\n\n"Agatha Pell comes in every night at three. Same fishing vest, every night. And every night, the pockets are full of white sand. Fine white sand, the kind from the beach by the old willow." She shakes her head. "I hand it back to her in a little bag. She always looks like she's about to cry."` },
        { id: 'skin', label: `Ask if the rumor about selkies is true`, need: ['known:isla'], give: ['love+1', 'prove:sealskin'],
          text: `Isla goes quiet for a moment.\n\n"Steal a selkie's skin and she's yours forever," she says. "That's the story, isn't it? Nobody stole mine." She turns her mug around. "I gave it to a woman I loved, thirty years ago, so she'd know I meant to stay. She left anyway. Kept the skin."\n\nShe looks up at you. "So I'm not stuck here, {name}. I'm just still deciding where home is. Took me a long time to know the difference."` },
        { id: 'water', label: `Ask what she misses about the sea`, need: ['known:isla'], give: ['love+1'],
          text: `"Being fast." She says it without any sadness at all. "On land I've got this." She pats the wheel of her chair. "My land legs never took. In the water, I'm the fastest thing in the North Sea. Seals used to race me and lose."\n\nShe leans in. "I still swim at the quarry, nights. You should come. I'll go easy on you. I won't, actually."` },
        { id: 'chat', again: true, label: `Ask about The Suds`,
          text: `"Twenty-four machines, open all night, warmest room in Fogbottom." She glows a little. "People fall asleep in the chairs. I let them. Somebody should be warm."` },
      ],
      place: { id: 'laundromat', name: `The Suds`, icon: '🫧', desc: `The all-night laundromat. Warm, humming, smells like clean.` },
      break: [
        { at: 0, title: `Spin Cycle`, give: ['love+1'],
          text: `The Suds is the warmest room in Fogbottom. Twenty-four machines hum in a row, and two of them are going, and somebody's left a sock on the folding table like a little lost animal.\n\nIsla teaches you how to fold a fitted sheet, which turns out to be impossible, and then a kind of wrestling, and then you're both laughing too hard to stand. Well. You're laughing too hard to stand. Isla is laughing too hard to steer.\n\nThe dryer buzzes. She pulls out a blanket, still hot, and wraps it around your shoulders. "There," she says. "Now you're done."` },
        { at: 4, beat: true, title: `The Quarry`, give: ['love+1'],
          text: `Isla takes you to the old quarry, where the water is deep and black and very still. She slides out of her chair onto the rocks and into the water in one move, and she's gone.\n\nThen she's back, ten feet out, sleek and laughing. "Told you," she says. "Fastest thing in the North Sea."\n\nYou sit on the edge with your feet in. She swims over and folds her arms on the rock beside you, the moon on her wet hair.\n\n"I've been deciding where home is for thirty years," she says. "I think I've decided." And she pulls you down and kisses you, and pulls you all the way in, clothes and all.\n\nYou come up gasping and she's laughing and then she isn't. She's warm. Selkies run warm. She holds you against her in the black water with no effort at all, and her mouth finds your neck, and her hands find the hem of your shirt and pull it off over your head and let it sink.\n\nShe hauls you up onto the flat warm rock where her sealskin is spread out, and climbs up after you, bare and shining and gorgeous, and starts on the rest of your wet clothes with very practiced fingers. "You'll catch your death in these," Isla says, very seriously, not serious at all.\n\nThen she pushes you flat on the sealskin and kisses her way down, slow. "Fastest thing in the North Sea," she murmurs against your hip. "Slowest, when I want to be."\n\n{fade}` },
        { at: 5, after: true, title: `Forty Minutes`,
          text: `The Suds is empty. Isla flips the sign on the door to CLOSED, and turns the lock, and turns down the lights, and every one of the twenty-four machines is humming.\n\nShe pats the top of a dryer. It's warm. "Up," she says.\n\nYou sit. She rolls her chair right up between your knees and looks up at you, wicked and delighted, both hands sliding up your thighs to your belt. "Spin cycle's forty minutes," Isla says, unbuckling it. "Don't you dare move."\n\nThe dryer rumbles under you. She pulls your shirt down off your shoulders and kisses your stomach, and then lower, and you grip the edge of the machine with both hands.\n\nYou move. She laughs against your skin, and doesn't stop.\n\n{fade}` },
      ],
      ending: { title: `Home Is a Choice`, kicker: `The Selkie Ending`,
        text: `At dawn Isla takes you down to where the river meets the sea, an hour out of town, in Kay's truck.\n\nShe has something folded on her lap. Grey, soft, shining a little. Her sealskin. "She mailed it back," Isla says. "Last week. No note. Thirty years, and no note."\n\nShe could go. You both know she could go.\n\nThe sun comes up over the water. Isla slips into the sea in the skin, and she's a seal, sleek and grey and fast, and she swims one huge joyful circle in the gold light.\n\nThen she comes back to the shore. To you. She takes off the skin, and puts it in your hands, and says, "Keep it for me, would you? I'm staying."`,
        after: `Isla keeps The Suds open all night, and the warm blanket is always yours. Once a month, at dawn, you drive her to the sea, and she races the seals. She always wins. She always comes back.` },
    },
    {
      id: 'tess', hour: '9 PM', name: 'Tess', full: `Tess Fairbanks`, what: `Werewolf · night vet at Fogbottom Animal Hospital · 31`, color: '#4f9a6e', sigil: '🐺', fav: 'cider', love: true,
      peek: `Tess shoulders in, mullet first, scrub top under a flannel, with dog hair on literally everything.`,
      greet: {
        together: `Tess shoulders in, shakes off the fog, catches your eye across the café, and signs <em>stay</em>.\n\nThen she signs another one. You don't know that one yet. She grins at your blank face and writes it on a napkin for you, and slides it across.\n\nYou read it. You go extremely red. Tess looks very pleased with herself all evening.`,
        first: `A woman shoulders in through the door: tall, broad, brown skin, a thick black mullet (business at the front, full moon at the back), scrub top under a flannel shirt with the sleeves rolled, and dog hair on literally everything. There's a dog-shaped scratch on her forearm and a dog-shaped grin on her face.\n\nShe points at herself, then fingerspells: T-E-S-S. Then she pulls a little notepad from her pocket and writes: <em>Night vet. Animal hospital. I'm Deaf. I read lips some. Face me and talk normal.</em>\n\nYou face her and say hi. She grins wider and signs something quick and bright. You don't know what it means. It feels like it means "good."`,
        again: `Tess shoulders in, shakes the fog off like a dog, and signs <em>hi</em> at you. You've learned that one. You sign it back, and she looks so pleased you could cry.`,
        night5: `Tonight the door doesn't open. Something noses it.\n\nA wolf comes in. A big one, grey and brown and black, with a thick black mullet that a wolf absolutely should not have, and a flannel shirt tied around its neck like a cape.\n\nIt's Tess. Full moon. She sits on her haunches at the counter, which puts her eyes level with yours, and her tail goes thump, thump, thump against the floor.\n\nSomeone has tied a notepad to the flannel. It says, in her handwriting: <em>Full moon. Still me. Still want cider. Please use a bowl.</em>`,
      },
      give: ['rule:howl'],
      loved: { together: { text: `Hot cider, cinnamon stick. Tess writes on a napkin and slides it over: <em>Tastes like October.</em>\n\nThen, underneath: <em>You taste better.</em>\n\nShe watches you read it, and grins with far too many teeth.`, give: ['love+1'] }, text: `Hot apple cider, a cinnamon stick, and a little caramel drizzled on top because it's cold out.\n\nTess wraps both hands around the mug and breathes it in, and her whole face goes soft. She signs something, slow, so you can follow: a hand on her chest, then pointing at you.\n\nThen she writes it down for you: <em>Tastes like fall at my grandma's. Up at Leech Lake. How'd you know?</em>`, give: ['love+1', 'known:tess'], again: { text: `Hot cider, cinnamon stick. Tess signs <em>thank you</em>, fingers from her chin toward you, and you sign it back to her, badly. She fixes your hand gently and doesn't let go of it right away.`, give: ['love+1'] } },
      other: { text: `She drinks it and gives you a big thumbs up. Then, on the notepad: <em>Good. Not cider though. I'm a cider girl.</em>` },
      asks: [
        { id: 'moon', label: `Ask about the full moon`, give: ['fact:tessMoon'],
          text: `Tess writes for a long time, then turns the notepad around.\n\n<em>Full moon's Wednesday. I'll be a wolf all night. Don't freak out. I'm a good wolf. I come in anyway.</em>\n\nShe adds, underneath: <em>Wolves don't sleep on a full moon. I could stay up all night with anybody who needed company.</em>` },
        { id: 'sign', label: `Ask her to teach you a sign`, need: ['known:tess'], give: ['love+1'],
          text: `Her face lights up. She takes your hands, very carefully, the way she'd hold a puppy's paw, and shapes them. Thumb, first finger and pinky up. Then she points at you.\n\nYou know that one. Everybody knows that one. Your face goes hot.\n\nTess laughs, a big honking laugh she can't hear and doesn't care about, and writes: <em>That one's just "I love you." I'm a vet, not a saint. Here's a real one.</em> And she teaches you "coffee," and "good night," and "stay."` },
        { id: 'heard', label: `Ask about the rumor that werewolves can hear a heartbeat a mile off`, need: ['known:tess'], give: ['love+1', 'prove:howl'],
          text: `Tess snorts. She writes: <em>Born Deaf. Wolf ears didn't fix that. Didn't need fixing.</em>\n\nThen she reaches over and lays her hand flat on the counter, right next to yours. She holds still. You hold still.\n\nShe writes, without looking away from you: <em>I can feel yours, though. Through the wood. It's going really fast.</em>` },
        { id: 'chat', again: true, label: `Ask how the patients are tonight`,
          text: `She lights up and shows you her phone: a puppy with a cone on its head, a cat glaring from a blanket, a very old dog asleep with its tongue out. <em>That one's Biscuit,</em> she writes. <em>He's 16. He's my favorite. Don't tell the others.</em>` },
      ],
      place: { id: 'clinic', name: `Fogbottom Animal Hospital`, icon: '🐾', desc: `The overnight ward. Something small is snoring.` },
      break: [
        { at: 0, title: `The Night Ward`, give: ['love+1'],
          text: `The overnight ward at the animal hospital is dim and warm and full of small sleepy sounds. Tess walks you down the row of kennels and introduces everyone by signing their names at them, and every single animal wakes up and wags or purrs or thumps.\n\nShe gives you a bottle and a kitten the size of a mug. You feed it. It falls asleep on your chest, and you're not allowed to move now, apparently. Those are the rules.\n\nTess sits on the floor next to you with Biscuit's grey head in her lap and writes: <em>Best part of the job. Night shift. Just me and them.</em> A pause. <em>And you, tonight.</em>` },
        { at: 4, beat: true, title: `Stay`, give: ['love+1'],
          text: `Tess takes you up onto the hill behind the animal hospital, where the pines start. The moon's big and white above the trees.\n\nShe doesn't use the notepad tonight. She signs slowly, and you understand more than you used to: <em>you</em>, and <em>here</em>, and <em>every night</em>, and <em>me</em>.\n\nThen she signs one you know, because she taught it to you. A flat hand, pressed down gently. <em>Stay.</em>\n\nYou sign it back. She kisses you like a wolf would if a wolf were very, very careful, and somewhere down the hill every dog in the hospital starts howling at once, and she can't hear a thing, and she's laughing against your mouth anyway.\n\nThen she stops being careful. Her cabin's at the top of the hill. She gets you through the door and out of your coat and your shirt, and pulls her flannel off over her head, and watches your face the whole time, because that's how she listens. She reads all of it. You don't have to say a word.\n\nShe lays you down on the rug in front of the stove. Her fingers spell something slowly down your bare stomach, letter by letter, and you work out the word halfway through and go hot all over. Then she does exactly what it says.\n\n{fade}` },
        { at: 5, after: true, title: `Moonrise`,
          text: `Tess is waiting at the top of the hill, at her cabin door, and tonight she's more wolf than usual. Amber eyes. A little more teeth. A little more of everything.\n\nShe signs, slow, checking: <em>Careful?</em>\n\nYou've learned enough sign by now. You sign back: <em>No.</em>\n\nTess throws her head back and laughs, silent and delighted, and then she lifts you right off your feet and carries you over the threshold, kicking the door shut behind her. Your clothes don't survive the trip to the bed. Neither do hers.\n\nShe pins you to the quilt and watches your face, every inch of it, the way she always does, while her mouth and her hands go everywhere. She doesn't miss a thing. When you shiver, she grins. When you arch, she growls, and she can't hear it, but she can feel what it does to you.\n\n{fade}` },
      ],
      ending: { title: `First Light`, kicker: `The Werewolf Ending`,
        text: `You watch the sunrise from the hill behind the animal hospital, wrapped in a blanket that smells like dog and pine.\n\nTess teaches you the sign for "sunrise": one hand flat like the horizon, the other curved like the sun, rising up past it. You do it wrong. She does it with you, her hands around yours, until you get it right.\n\nThe real sun comes up over the trees, gold and pink and enormous. Tess watches it, then watches you watching it. She signs something you don't know yet.\n\nShe writes it down: <em>I'll teach you that one later. It's a long one. It takes years.</em>`,
        after: `You learn to sign, a little more every night. Tess keeps a second mug of cider at the hospital for you, and on full moons a very large wolf sleeps across your feet in the café.` },
    },
    {
      id: 'jo', hour: '10 PM', name: 'Jo', full: `Josephine "Jo" Delacroix`, what: `Vampire · owns The Rialto, the midnight movie house`, color: '#c2457a', sigil: '🦇', fav: 'bloodorange', love: true,
      peek: `A woman in a long velvet coat is standing just outside the café door, looking in. She doesn't come in.`,
      greet: {
        together: `Jo sweeps in, velvet coat and all, and pauses on the threshold.\n\n"May I come in?"\n\n"You're always invited, Jo."\n\n"I know, darling." She sweeps over and kisses your knuckles, then your wrist, then the inside of your wrist, lingering right where the pulse is. "I just love to hear you say it."`,
        first: `A woman is standing just outside the door, in the fog, looking in through the glass. Long velvet coat, the deep red of good wine. Brown skin, dark red lipstick, a sweep of black curls pinned up with something that's either a jeweled comb or a weapon. She's been there a while. She doesn't come in.\n\nYou open the door. "Are you coming in?"\n\nShe smiles, slow and delighted, and there are her fangs. "Darling," she says, in a voice like warm molasses with a New Orleans lilt, "I thought you'd never ask."\n\nAnd she steps over the threshold like it's a stage. "Josephine Delacroix. Jo. I own The Rialto, the picture house across the square. I've been standing outside this café for three years waiting for somebody to invite me in. The last barista never once looked up."`,
        again: `Jo sweeps in, velvet coat and all, and pauses on the threshold just to hear you say "Come in, Jo." "Every time," she sighs, delighted. "Every time, like a gentleman."`,
      },
      give: ['rule:invite', 'prove:invite'],
      loved: { together: { text: `Blood orange fizz, red as a velvet curtain. Jo drinks, and licks a drop off her lip, and looks at your throat. Then she looks you in the eye, very deliberately.\n\n"Don't worry, darling," she says. "I'm saving my appetite."`, give: ['love+1'] }, text: `Blood orange juice, a splash of soda, crushed ice, a twist of peel. Deep red, very fizzy, faintly scandalous.\n\nJo holds it up to the light and laughs, rich and low. "Oh, you're <em>wicked</em>," she says. "It's the right color and none of the paperwork." She sips. "Darling, this is the best thing I've tasted since the Coolidge administration."`, give: ['love+1', 'known:jo'], again: { text: `Blood orange fizz, red as a velvet curtain. Jo raises it to you like a toast at a premiere. "To my favorite barista," she says, "and to the dreadful state of my heart."`, give: ['love+1'] } },
      other: { text: `She tries it, and makes the face of a woman who has been polite since 1891. "Lovely, darling. But I'm afraid I'm very particular about anything red."\n\nShe pauses. "And anything that isn't red."` },
      asks: [
        { id: 'movies', label: `Ask about The Rialto`, give: ['fact:joMovies'],
          text: `"Midnight movies, darling. Every night, since 1926. I bought the theater the year it opened." She sighs happily. "Creature features. Old romances. Whatever my audience needs."\n\nShe taps the counter with one long red nail. "And in ninety-eight years of midnight shows, I have never once let an audience fall asleep. I know exactly what keeps people awake until morning. It's a gift."` },
        { id: 'phone', label: `Ask why she's glaring at her phone`, need: ['known:jo'], give: ['love+1'],
          text: `Jo holds up her phone like it's a dead mouse. "My nephew gave me this. Great-great-great-great nephew. He says I'm to 'text.'"\n\nYou show her how. She sends her nephew a message. It says <em>DEAREST ARMAND, I HOPE THIS FINDS YOU WELL. YOURS, AUNT JOSEPHINE</em>, and it takes her four minutes.\n\nShe watches the little dots of his reply appear and gasps like it's a magic trick. "Oh," she says softly, "I <em>like</em> it." Then she looks at you. "Don't tell anyone I needed help. I have a reputation for being terrifying."` },
        { id: 'mirror', label: `Ask if it's true vampires don't have reflections`, need: ['known:jo'], give: ['love+1'],
          text: `"Of course I have a reflection," Jo says. "I simply refuse to look at it under fluorescent lighting."\n\nThen, quieter, turning her glass: "Everyone I knew in 1891 is gone. Every star in every picture I showed, gone. I stopped making friends in about 1965. It hurt too much, losing them." She looks up. "And then the new barista looked up from the register and said, 'Are you coming in?'"\n\nShe smiles, small, without the fangs. "Terribly inconvenient of you."` },
        { id: 'chat', again: true, label: `Ask what's playing tonight`,
          text: `"Tonight? <em>The Bride of Frankenstein</em>. Gia's coming. She heckles." Jo looks delighted. "She shouts medical corrections at the screen. It's my favorite thing in the world."` },
      ],
      place: { id: 'theater', name: `The Rialto`, icon: '🎬', desc: `The midnight movie house. The marquee is lit.` },
      break: [
        { at: 0, title: `Double Feature`, give: ['love+1'],
          text: `The Rialto is velvet seats and gold paint and a huge red curtain, and it's completely empty except for the two of you and, in the back row, Gia, heckling.\n\nJo puts on <em>Nosferatu</em>, and then she narrates the whole thing: who in the cast was a terrible gossip, who was secretly in love with whom, which scenes are historically inaccurate about vampires. "We do not," she says, scandalized, "<em>skulk</em>."\n\nAt some point her hand ends up on the armrest next to yours. At some point after that it isn't next to yours anymore. It's in it. Her hand is cold. You don't mind at all.` },
        { at: 4, beat: true, title: `The Projection Booth`, give: ['love+1'],
          text: `Jo takes you up the narrow stairs to the projection booth, where the old projector clicks and whirs and throws a long beam of light out over the empty seats.\n\n"Nobody's been up here but me in ninety-eight years," she says. "I don't invite people places, darling. I'm the one who waits to be invited."\n\nShe stops at the doorway of the booth. She's inside, and you're outside, and she smiles with her fangs.\n\n"Come in?" she says.\n\nYou come in. She kisses you in the flicker of the projector light, slow and old-fashioned and devastating, the way they did in the pictures. Then she kisses your jaw. Then your throat, where your pulse is going like a drum, and you feel her fangs, just barely, and her breath catches.\n\n"No," she murmurs, against your skin. "Not that. I'm a lady." Her cold fingers find the top button of your shirt. "May I?"\n\nYou say yes. She asks for every single button after that, darling, very old-fashioned, and kisses each inch of skin as it's uncovered, lower and lower. You say yes to every single one. Her velvet coat goes over the projector. Her dress goes after it. She sinks to her knees on the booth floor, cold hands on your hips, and looks up at you.\n\n"May I?" she asks again. It's not about a button.\n\n{fade}` },
        { at: 5, after: true, title: `Standing Invitation`,
          text: `Jo isn't at the Rialto. There's a card on the box office window: <em>Upstairs. The door is open. You won't need to knock.</em>\n\nUpstairs, above the theater, is her apartment: velvet, candlelight, and a very large, very old bed with a canopy. No coffin. "A slander," she says, from the doorway behind you. "Vampires do not sleep in boxes. We sleep in <em>style</em>."\n\nShe comes up behind you and slides her arms around your waist, and her cold mouth finds the back of your neck, and her hands start on your clothes. "Nobody has been in that bed since 1926," Jo murmurs. "I've been waiting for the right invitation."\n\n"Come in?" you say.\n\n"Darling," says Jo, "I thought you'd never ask." She lets her robe fall, and pulls you down into the velvet, and this time she doesn't ask permission for a single button. She's already got it.\n\n{fade}` },
      ],
      ending: { title: `Matinee`, kicker: `The Vampire Ending`,
        text: `Vampires don't watch sunrises. Everybody knows that.\n\nSo you climb onto the roof of The Rialto with her nephew's camera, the one he set up "for the internet," and point it east. And down in the dark of the theater, in the best seat in the house, Jo watches the screen.\n\nThe sky goes grey. Then pink. Then the sun comes up over Fogbottom, forty feet wide, live, in color, on the screen of The Rialto.\n\nYou run back down and slide into the seat beside her. Jo is crying, which you didn't know vampires could do. "My first sunrise since 1891," she says. "And in Technicolor." She takes your hand. "Darling, it's the best picture I've ever seen."`,
        after: `The Rialto starts showing a sunrise every morning at six, live from the roof, admission free. It's always sold out. Jo sits in the same seat every morning, next to you.` },
    },
    {
      id: 'vivian', hour: 'any', from: 2, give: ['rule:reaper'], name: 'Vivian', full: `Vivian Tran`, what: `Reaper · here on business, through Friday`, color: '#d9d4c7', sigil: '💀', fav: 'tea', love: true,
      unmet: { name: `The woman in the corner booth`, what: `Black suit. Clipboard. Hasn't ordered.` },
      peek: `A woman in a sharp black suit, hair in an undercut, has been in the corner booth since you opened. She hasn't ordered. She's reading a clipboard.`,
      greet: {
        together: `Vivian has her clipboard out on the counter when you come over. She turns it around so you can read it.\n\n<em>1. Earl Grey. 2. {name}. 3. See item two.</em>\n\n"I've been very efficient tonight," she says, perfectly straight-faced. "I'd like to get to item two as soon as possible."`,
        first: `You bring a menu to the corner booth. The woman there looks up from her clipboard. Sharp black suit, no tie, shirt buttoned to the top. Black hair in a hard undercut, shaved close at the sides, with one silver streak swept back. Reading glasses on a chain. Vietnamese-American, somewhere around forty-five, and you have the strong impression she's been somewhere around forty-five for a very long time.\n\nShe takes the menu and doesn't open it. "Vivian Tran," she says, and offers a business card. It's black. It says <em>V. TRAN · COLLECTIONS</em>.\n\n"I'm a reaper," she says, matter-of-fact, the way someone else would say "I'm an accountant." "Don't worry. You're not on my list. I'm in Fogbottom on business, through Friday." She folds her hands. "Is the tea any good?"`,
        again: `Vivian looks up from her clipboard when you come over. "{name}," she says. Then, with the faint air of someone doing something new: "Good evening. It's nice to see you."`,
      },
      loved: { together: { text: `Earl Grey, four minutes exactly. Vivian puts down the clipboard to drink it. Then she doesn't pick it back up. She holds your hand across the counter instead, and draws slow circles on your wrist with her thumb.\n\n"I've stopped checking my watch around you," she says. "I don't know what time it is at all. It's wonderful."`, give: ['love+1'] }, text: `Earl Grey, loose leaf, steeped for exactly four minutes by the clock, milk on the side, no sugar.\n\nVivian watches you time it. She watches you pour. She takes a sip and goes very still.\n\n"Four minutes," she says. "Nobody ever waits the whole four minutes." She sets the cup down like it's precious. "Thank you. I've had six hundred years of bad hotel tea."`, give: ['love+1', 'known:vivian'], again: { text: `Earl Grey, four minutes exactly. Vivian puts down her clipboard to drink it. She has never once put down the clipboard for anything else.`, give: ['love+1'] } },
      other: { text: `She drinks it out of professional courtesy. "Thank you. It's fine." She makes a small note on her clipboard. You have a horrible feeling it says <em>tea: no</em>.` },
      asks: [
        { id: 'list', label: `Ask who's on her list`, give: ['fact:vivianList'],
          text: `Vivian hesitates. Reapers are not supposed to share the list. Then she turns the clipboard around anyway.\n\nThere's one name on Friday's page. <em>THORNBURY, BEATRIX. Friday the 13th, 12:00 AM. Cause: curse, completion of.</em>\n\n"I'm sorry," Vivian says, and she sounds like she means it. "I don't make the list. I just collect." She taps the line. "But if the curse were to break before midnight, there'd be nothing to collect. The paperwork would be void." She looks at you over her glasses. "I'd be very happy to have void paperwork."` },
        { id: 'night', label: `Ask about the rumor that Death never takes a night off`, need: ['known:vivian'], give: ['love+1'],
          text: `"It's true," Vivian says. "Six hundred years. Not one night off." She straightens a page that doesn't need straightening.\n\n"I've collected kings. Poets. A great many very surprised men." A pause. "I've never once had a cup of tea someone made just for me. I've never sat anywhere long enough to be a regular."\n\nShe looks around the café like she's seeing it. "Is that what this is? Being a regular?" She seems, very slightly, alarmed. "I think I like it."` },
        { id: 'scythe', label: `Ask where she keeps the scythe`, need: ['known:vivian'], give: ['love+1', 'prove:reaper'],
          text: `Vivian reaches under the booth and produces a perfectly ordinary black umbrella. She clicks a button. It is, briefly and alarmingly, a scythe. She clicks it again. Umbrella.\n\n"Travel size," she says.\n\nThen she takes out her clipboard and, very deliberately, writes something on Friday's page. She turns it so you can see. Under Bea's name, in neat handwriting: <em>Requested: Friday night off.</em>\n\n"First request in six hundred years," Vivian says. "I'd like to see how this ends. From the café. With you." She clears her throat. "If that's all right."` },
        { id: 'chat', again: true, label: `Ask how business is`,
          text: `"Slow," Vivian says, with satisfaction. "Fogbottom is a very healthy town. Mostly. It's the monsters. They're terribly hard to kill." She sips her tea. "I like it here."` },
      ],
      place: { id: 'bus', name: `The Night Bus`, icon: '🚌', desc: `Route 13. Vivian rides it all night. It's always empty.` },
      break: [
        { at: 0, title: `Route 13`, give: ['love+1'],
          text: `The night bus is completely empty except for Vivian, who sits in the back row with her clipboard, and the driver, who doesn't seem to notice either of you.\n\nYou sit beside her. Route 13 goes everywhere in Fogbottom: past the dark library, the animal hospital, the lake, Amira's bank, the cemetery, and back around to the square. Vivian names every stop before it comes. "I like buses," she says. "Nobody looks at you. You can go everywhere and arrive nowhere."\n\nShe looks at you. "Usually nobody sits next to me." She doesn't say anything else, but she doesn't look at her clipboard again for the whole loop.` },
        { at: 4, beat: true, title: `Last Stop`, give: ['love+1'],
          text: `Route 13's last stop is the top of the hill, above town, where you can see all of Fogbottom glowing in the fog.\n\nVivian gets off. She never gets off. She stands at the edge with you, and takes off her reading glasses, and then, after a long moment, her wristwatch, and puts them both in her pocket.\n\n"I've been on the clock for six hundred years," she says. "Every minute of it accounted for." She looks at you. "I'd like one minute that isn't."\n\nShe kisses you like she's been thinking about it for six hundred years and planning it for four days, which is close to the truth. It takes a lot more than one minute.\n\nThen she undoes the top button of her long black coat. Then the next. There's not much under it. "The bus comes back around in fifty-one minutes," she says, perfectly calm, pressing you back against the bus shelter, sliding her cool hands under your shirt. "I'm not going to be on it."\n\nShe spreads the coat on the bench, lays you down on it, and climbs on top of you, very precise and very unhurried. For once in six hundred years, Vivian isn't counting anything but the sounds you make.\n\n{fade}` },
        { at: 5, after: true, title: `Off the Clock`,
          text: `Vivian has left her clipboard at home. Her watch is still in her pocket from the hilltop. She hasn't put it back on since.\n\nRoute 13 has one stop you've never seen: a narrow black house at the end of the line, with a porch light on. "I live here," she says. "Nobody has ever been inside."\n\nThe hall is very tidy. The bedroom is very tidy. Vivian is not. She shrugs out of her coat and lets it drop on the floor, which is, you understand, an enormous gesture. Then her blouse. Then everything else.\n\n"I've scheduled nothing," she says, pulling you in by your collar, undressing you with cool, sure hands, walking you backward onto her very tidy bed. "For the first time in six hundred years, I have scheduled absolutely nothing. So we're going to take as long as I like."\n\nShe takes a very long time.\n\n{fade}` },
      ],
      ending: { title: `Off the Clock`, kicker: `The Reaper Ending`,
        text: `At 12:01, Vivian checks her watch. Then she very slowly tears Friday's page off her clipboard, folds it into a paper boat, and sets it on a puddle on the tower stairs.\n\n"Clerical error," she says.\n\nYou ride Route 13 to the last stop to watch the sun come up. Vivian has never watched a sunrise; she's always been somewhere else, collecting someone. This time she just sits on the bench at the top of the hill with her shoulder against yours and her clipboard face down on the seat.\n\nThe sun comes up over Fogbottom, and nobody needs collecting.\n\n"Six hundred years," Vivian says, "and this is the first morning I haven't had anywhere to be." She laces her fingers through yours. "I think I'll stay here."`,
        after: `Vivian requests a transfer to Fogbottom. Business is slow. She's a regular now, corner booth, four-minute Earl Grey. Some nights she lets you hold the clipboard.` },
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
      ['islaVest', `Isla rolls up the new ramp Ruthie built on the tower steps in an afternoon, a stack of blankets on her lap still warm from the dryers at The Suds. "Nobody's cold tonight," she says.`],
      ['tessMoon', `Tess sits on the tower steps with a thermos of cider, teaching anyone who'll watch how to sign "stay awake." Wolves don't sleep on a full moon, and she's decided tonight counts.`],
      ['joMovies', `Jo projects a creature double feature onto the side of the clock tower. "Nobody falls asleep at my shows, darling," she says. "Not tonight of all nights."`],
      ['vivianList', `Vivian Tran sits on the bottom step at 11:59 with her clipboard on her knee and her pen uncapped. At 12:01 she caps the pen.`],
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

  /* ---------- the books: if you loved the monsters, read these. Covers are art/books/book<n>.jpg.
     Every cover links to the author's own website (not a store), so the app never sells anything itself. ---------- */
  LC.BOOKS_URL = 'https://lesbeansbooks.com/';
  LC.BOOKS = [
    { n: 1, title: `Werewolves Don't Wear Flannel` },
    { n: 2, title: `Witches Don't Drive Subarus` },
    { n: 3, title: `Gorgons Don't Play Softball` },
    { n: 4, title: `Mermaids Don't Need Coveralls` },
    { n: 5, title: `Ghosts Don't Drink IPAs` },
    { n: 6, title: `Vampires Don't Have Houseplants` },
  ];

  LC.HOWTO = [
    `<b>Profiles.</b> Tap anyone's portrait (📖) to see everything you know about them. It fills in as you get to know them.`,
    '<b>You have seven nights.</b> Saturday the 7th to Friday the 13th, 6 PM to midnight. At midnight on Friday, the curse comes due.',
    '<b>Two or three regulars come in every hour.</b> You sit with one. Some people only turn up once you know where to look.',
    '<b>Serve a drink.</b> Her favourite gets you more. Then make it yourself: steam, pour, shake, and trace latte art on the foam with your finger. A Perfect drink makes an impression, and a heart in the foam says something. (Rather skip it? Turn on <b>Quick serve</b> below.) <b>Ask one question</b> per visit. New questions open up as you learn more.',
    '<b>Rules.</b> Fogbottom runs on rules about monsters. Some are true, some are rumors. Your Rules journal stamps each one when you prove it.',
    '<b>Your break, at 11 PM.</b> Spend it with someone you\'ve met, or go somewhere you shouldn\'t.',
    '<b>Hearts.</b> Everyone remembers you, and every ♥ lasts all week. Each person can only warm to you by one ♥ a night, so take your time. At 4♥ a break at her place becomes your moment; win her to 5♥ after that, and she might watch the sunrise with you.',
    'Find out what\'s happening to the gargoyle on the clock tower, and break the curse before Friday\'s midnight.',
  ];

  /* ---------- town festivals: one a season, picked by the real month when you start a week ----------
     On FESTIVAL_NIGHT your break can be the festival, with anyone you've met. It's worth an extra ♥ (past the one-a-night limit).
     {who} is whoever you bring. The night before, the midnight screen puts up the poster.
     A festival's picture, if you make one, is art/places/<id>.jpg.
     If she's warm enough afterwards: kiss (at 4♥) and sneak (at 5♥, slipping away together; keep it fade-to-black). */
  LC.FESTIVAL_NIGHT = 6;
  LC.FESTIVALS = [
    { id: 'lantern', months: [11, 0], name: `The Long Night Lantern Walk`, icon: '🏮', desc: `The longest nights of the year. Fogbottom walks them together.`,
      announce: `Tomorrow is the Long Night Lantern Walk: the whole town carries paper lanterns around the lake on the longest nights of the year.`,
      text: `Every winter, on the longest nights of the year, Fogbottom walks them together.\n\nThe square is full of paper lanterns, orange and gold and violet, and everybody takes one: Dot and Marigold, arm in arm; Agatha, looking tired; half of Tala's kids' wrestling team. The line of lights winds down to the lake and all the way around it, and the fog lights up like a jar of fireflies.\n\nYou walk it with {who}.`,
      close: `At the old willow you each write a wish on your lantern and set it on the water. You don't look at {who}'s. {who} definitely looks at yours.\n\nThe two lanterns drift out together, and bump, and stay bumped.`,
      kiss: `On the way back around the lake, {who} stops you under the last lantern on the path, where the light is gold and the fog is thick, and kisses you, slow, like there's all the time in the world.\n\nThere's a cheer from somewhere in the fog. Dot. Of course it's Dot.`,
      sneak: `Halfway round the lake, {who} catches your hand and pulls you off the path into the trees, where the lanterns are just a gold blur through the fog.\n\nHer back hits a birch. Your lantern swings and goes out. Her hands are inside your coat before your eyes have adjusted, then under your shirt, cold fingers on hot skin, and you gasp into her mouth. The whole procession goes singing past twenty feet away.\n\nShe presses a finger to your lips, grinning. Then she sinks slowly to her knees in the moss, eyes on yours the whole way down, and starts on your belt.\n\nStaying quiet becomes very, very difficult.\n\n{fade}\n\nYou don't make it back for the end of the walk. You don't make it back for a while.\n\nWhen you finally rejoin the line, your coat is on inside out, and Marigold looks at the two of you and says, very kindly, "You've got a leaf in your hair, sweetheart. Both of you."` },
    { id: 'seance', months: [1, 2], name: `The Sweetheart Séance`, icon: '💌', desc: `Once a year, the dead of Fogbottom send valentines.`,
      announce: `Tomorrow is the Sweetheart Séance at the Grange hall, the one night a year the dead get to send valentines.`,
      text: `Once a year, at the tail end of winter, the dead of Fogbottom get to send valentines.\n\nThe Grange hall is all candles and paper hearts, and in the middle of the floor is a spirit board the size of a dance floor. Dot runs it. "Hands on the planchette, hon. No pushing. I'll know." The planchette slides all by itself, spelling out love notes: to widows, to old friends, to a dog called Pickles.\n\nYou go with {who}.`,
      close: `Near the end, the planchette swings around and stops right in front of the two of you. The whole hall goes quiet. It spells, slowly: F-I-N-A-L-L-Y.\n\nEverybody cheers. {who} goes bright red and doesn't let go of your hand.`,
      kiss: `Then, with the whole Grange hall watching and the candles flickering, {who} leans in and kisses you.\n\nOn the spirit board, the planchette spells F-I-N-A-L-L-Y again, faster, and underlines it.`,
      sneak: `Before the last valentine, {who} tugs you out the side door and into the coat room, which is dark and warm and full of everybody's scarves.\n\nShe pins you against the coats and kisses you like the ghosts are timing her. Your shirt comes untucked. Then unbuttoned. Then it's on the floor with somebody's good wool scarf, and her mouth is moving down your neck, your collarbone, lower, and your hands are fisted in the coats to keep you standing.\n\nOut in the hall, the planchette is scraping very fast across the board.\n\n"Let them spell whatever they like," {who} breathes against your stomach, and pulls you down onto the pile of coats with her.\n\n{fade}\n\nYou're gone for a long time.\n\nWhen you come back, the planchette is sitting very pointedly on NO PEEKING, and Dot refuses to make eye contact with either of you.` },
    { id: 'bloom', months: [3, 4], name: `The Bloom & Gloom Flower Show`, icon: '🌷', desc: `Night-blooming flowers, judged by moonlight. Marigold is the judge.`,
      announce: `Tomorrow is the Bloom & Gloom Flower Show in the old greenhouse: night-blooming flowers, judged by moonlight.`,
      text: `Spring in Fogbottom doesn't bloom in the daytime. It waits.\n\nThe old glass greenhouse behind the library is full to the roof with night flowers: moonflowers, evening primrose, and a corpse lily the size of a bathtub that has won Best in Show nine years running. Marigold is judging, with a frog on her head and a borrowed clipboard.\n\nYou go with {who}.`,
      close: `At 11:30 the moonflowers open, all at once, white and huge and smelling like sugar. The whole greenhouse gasps.\n\n{who} tucks one behind your ear. Marigold sees, and pins a blue ribbon on each of you, for no category at all.`,
      kiss: `{who} kisses you right there among the moonflowers, and the smell of them is so sweet it makes your head spin. Or maybe that's the kiss.`,
      sneak: `There's a potting shed at the back of the greenhouse. {who} finds it. Then you both find it.\n\nIt's warm and close and it smells like soil and moonflowers. She jams a trowel through the latch without looking, lifts you up onto the potting bench, scattering seed packets everywhere, and pushes your knees apart to stand between them.\n\nHer shirt goes first. Yours goes second. She kisses you like she's been waiting all spring for something to bloom, her hands sliding up your thighs, unhurried and absolutely certain where they're going.\n\n"Somebody might come in," you manage.\n\n{who} laughs low against your throat. "Then they'd better knock."\n\n{fade}\n\nThe judging finishes without you.\n\nWhen you come back out, there's soil on your knees and your ribbon is pinned on upside down, and Marigold pins a second one on each of you: Best Use of the Facilities.` },
    { id: 'regatta', months: [5, 6], name: `The Midsummer Midnight Regatta`, icon: '⛵', desc: `Every boat on Lake Fogbottom, lit up, racing badly.`,
      announce: `Tomorrow is the Midsummer Midnight Regatta: every boat on Lake Fogbottom, strung with lights, racing badly.`,
      text: `The shortest nights of the year, and Fogbottom spends one of them on the water.\n\nLolly has rented out every boat she owns, and a few she doesn't. The lake is crowded with rowboats strung with lights, a canoe full of wrestling kids, and Dot and Marigold in a pedal boat shaped like a swan.\n\nYou row out with {who}.`,
      close: `You come dead last. You don't care. Somewhere in the middle of the lake you both stop rowing and just drift, the boat turning slowly in the warm dark, the lights of the whole town on the water around you.\n\n{who} says it's the best race of all time. You agree.`,
      kiss: `Out there in the dark, {who} leans across the boat and kisses you, and the boat tips, and you both grab the sides and laugh, and do it again, more carefully.`,
      sneak: `{who} rows you, very slowly and very deliberately, around the point to the little cove nobody can see from the shore.\n\nShe ships the oars. The boat rocks. She climbs over the bench toward you, pulling her shirt off over her head as she comes, and it rocks a lot more, and you both grab the sides, laughing. Then she's straddling your lap in the bottom of the boat, and her hands are at your waistband, and nobody's laughing anymore.\n\nAcross the water the first fireworks go up, red and gold, lighting up her bare shoulders. You don't see a single one.\n\n{fade}\n\nYou don't come back for the medals. You come back after the fireworks, drifting in on your own, both of you very quiet and very pleased with yourselves.\n\nLolly, on the dock, just says, "I'm charging you for the extra hour."` },
    { id: 'harvest', months: [7, 8], name: `The Harvest Moon Fair`, icon: '🎡', desc: `A Ferris wheel, a pie contest, and the biggest moon of the year.`,
      announce: `Tomorrow is the Harvest Moon Fair out at the fairgrounds: a Ferris wheel, a pie contest, and the biggest moon of the year.`,
      text: `End of summer, start of fall, and the biggest moon of the year comes up orange over the fairgrounds.\n\nThere's a pie contest (Dot has beaten Ruthie nineteen years running), a hay maze (Kay built it), a strongwoman tent (Tala, obviously), and a creaky old Ferris wheel lit up like a birthday cake.\n\nYou go with {who}.`,
      close: `At the very top, the Ferris wheel stops. The operator swears he didn't do it. Nobody believes him.\n\nYou and {who} are up there for a long time, the whole of Fogbottom underneath you, the harvest moon so close you could touch it.`,
      kiss: `At the top of the Ferris wheel, with the whole town underneath you, {who} kisses you. The wheel jolts back into motion halfway through. Neither of you stops.`,
      sneak: `When the Ferris wheel finally lets you off, {who} takes your hand and walks you, without a word, straight into the hay maze. It's meant to take twenty minutes.\n\nThree turns in, she pulls you into a dead end and pushes you down into the bales. Hay everywhere. Her knee between yours. Her mouth at your ear, telling you, in detail, exactly what she's been thinking about doing to you since the top of the wheel, while her hands get to work on your buttons.\n\nThen she stops talking and starts doing it.\n\n{fade}\n\nYou're in there well over an hour.\n\nYou come out with hay in places hay should not be, and the pie lady at the exit hands you each a slice and says nothing at all.` },
    { id: 'fright', months: [9, 10], name: `Fright Night`, icon: '🎃', desc: `The one night humans dress as monsters, and monsters dress as humans.`,
      announce: `Tomorrow is Fright Night: the costume parade down Main Street, where the humans dress as monsters and the monsters dress as humans.`,
      text: `It's the one night of the year in Fogbottom when the humans dress up as monsters, and the monsters dress up as humans.\n\nMain Street is a parade. Dot has come as a dental hygienist. Marigold is wearing a lanyard and calling herself "Karen from HR." Agatha has come as a tax attorney and is, alarmingly, very convincing.\n\nYou go with {who}, who came as "a normal person, I guess," in khakis and a fake moustache.`,
      close: `You win Best Couple. You didn't enter. Dot entered you.\n\nAt the end of the parade {who} peels off the fake moustache, very solemnly, and kisses you on the cheek where the whole street can see.`,
      kiss: `Then {who} kisses you properly, right on the lips, in the middle of Main Street, and the whole parade honks and whistles and somebody throws candy.`,
      sneak: `You slip away from the parade together, down the alley behind the hardware store, both still in costume.\n\n{who} backs you into the brick wall and kisses you hard, all teeth and laughing, while the marching band goes by at the end of the alley. Your costume has a lot of buttons. She is very patient with the first three. Then she gives up, hauls the whole thing up and off over your head, and presses her body against yours, and her hand slides down the front of you, slow, until your head falls back against the bricks.\n\nThe fake moustache does not survive.\n\n{fade}\n\nNeither does your dignity. When you come back for the prizes, Dot takes one look at you and gives you a second one: Best Disappearing Act.` },
  ];
  /* how each person is at a festival, any festival */
  LC.FEST_LINES = {
    bea: `Bea stays at the back of the crowd, where nobody's looking at her. Every time you look away, she's a little closer. By the end of the night she's right beside you, and she doesn't pretend she isn't.`,
    nova: `Nova pretends to hate every second of it, then knows the words to every song the band plays, and sings them into your ear, badly, on purpose.`,
    pip: `Pip wins every game, steals every prize, and gives them all to you. "They were shiny," she says. "You're shinier. Shut up."`,
    ruthie: `Ruthie knows everyone, and stops to introduce you to all of them. "This is {name}," she says, every time, like she's showing off something she built.`,
    mabel: `Mabel has read about this festival. She tells you its whole history, then stops, mortified. You ask her to keep going. She glows, a little, like a porch light.`,
    tala: `Tala carries you on her shoulders so you can see over the crowd, refuses to put you down, and buys you fried dough "for energy."`,
    gia: `Gia sits down for the first time all week. She falls asleep on your shoulder for eleven minutes, wakes up furious, and then laughs for the rest of the night.`,
    kay: `Kay fixes three broken stalls before you've gone fifty feet and waves off every thank-you. Then, very quietly, she holds your hand the rest of the way.`,
    lolly: `Lolly flirts with every single vendor, and every single time she turns back to you and says, "But I came with her."`,
    amira: `Amira pretends to be above all of it, then wins the trivia tent single-handed and spends the prize money on you. "Don't read into it," she says. You read into it.`,
    hollis: `Hollis comes, which nobody expected. They stay in the shadows at the edge of things, and every time you look over, two soft eyes are looking back at you, crescent-shaped.`,
    isla: `Isla knows a shortcut through everything and takes it at speed, you holding onto the back of her chair, both of you shrieking with laughter.`,
    tess: `Tess teaches you to sign everything you see as you go: light, music, friend, beautiful. She signs the last one looking right at you.`,
    jo: `Jo dresses for it like it's a premiere, velvet and all, and tells you what this festival was like in 1926. "Worse," she says. "You weren't here."`,
    vivian: `Vivian has never been to a festival. She leaves her clipboard at home. Twice she reaches for it, and twice she takes your hand instead.`,
  };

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
    isla: [
      [0, `Runs The Suds, the all-night laundromat two doors down. Freckles, grey eyes, a sea-colored jumper, and hair that's always wet for no reason.`],
      [1, `From Orkney, about as far north as Scotland goes. Gets around Fogbottom in her wheelchair faster than most people walk.`],
      [3, `She swims at the old quarry at night. In the water she's the fastest thing in the North Sea, and she'll tell you so.`],
      [4, `She gave her sealskin to a woman she loved, thirty years ago, so she'd know she meant to stay. The woman left anyway. Isla is still deciding where home is.`],
    ],
    tess: [
      [0, `Night vet at Fogbottom Animal Hospital. Tall, broad, a black mullet, and dog hair on literally everything.`],
      [1, `Ojibwe, 31, grew up near Leech Lake at her grandma's. Deaf, and signs. Face her and talk normal.`],
      [3, `On the full moon she's a very large wolf with the same mullet. She still comes in for cider. Use a bowl.`],
      [4, `Her favourite patient is Biscuit, who's sixteen. She'd stay up all night with anybody who needed company. She'd rather it was you.`],
    ],
    jo: [
      [0, `Owns The Rialto, the midnight movie house across the square. Velvet coat, red lipstick, fangs.`],
      [1, `From New Orleans. Turned in 1891. Bought The Rialto the year it opened, and has run a midnight show every night since.`],
      [3, `Cannot work her phone. Texts her great-great-great-great nephew in capital letters. Don't tell anyone; she has a reputation.`],
      [4, `She stopped making friends in about 1965, because losing them hurt too much. Then you looked up and asked her in.`],
    ],
    vivian: [
      [0, `A reaper, in Fogbottom on business through Friday. Sharp black suit, hard undercut with a silver streak, clipboard.`],
      [1, `Earl Grey, steeped exactly four minutes. Her scythe folds into an umbrella. "Travel size."`],
      [3, `Six hundred years on the job, and not one night off. She's never been anywhere long enough to be a regular.`],
      [4, `Bea's name is on her list for Friday at midnight. She'd very much like her paperwork to be void.`],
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
