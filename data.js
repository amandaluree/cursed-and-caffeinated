/* Cursed & Caffeinated: all the writing. Edit text here; the engine is game.js.

   Tokens: {newbie} = "new girl" / "new kid" (from the player's pronouns), {loop} = tonight's night number.
   A blank line in a text starts a new paragraph. <em>…</em> makes italic text.

   How the story moves: lines "give" things, and choices "need" them.
     'rule:x'    you hear rule x (it goes in your Rules journal as unproven)
     'prove:x'   rule x is stamped TRUE or RUMOR (from RULES[x].truth)
     'proven:x'  (need only) rule x has been stamped
     'fact:x'    you learn something (FACTS[x] is how it's written in "What you remember")
     'bea+1'     Bea warms to you. Resets every night: she forgets you at midnight.
     'nova+1'    Nova warms to you. Stays: she remembers every loop, like you.
     'known:x'   you remember x's favourite drink (shown with a ♥ on the menu after that)
   A loved drink can also have first: [...], given only the first time you get their favourite right.
   Rules, facts, Nova and favourite drinks are kept across loops. Everything else resets at midnight. */
window.LC = (() => {
  const LC = {};

  LC.TOWN = 'Fogbottom';
  LC.CAFE = 'The Last Drop';

  LC.PROLOGUE = [
    'Reader beware: this is a story about monsters.<br><br>Worse. It is a story about <em>small-town monsters</em>, who know everybody\'s business.',
    'You took the job sight unseen. Night shift at The Last Drop, the only café in Fogbottom that stays open past sundown.<br><br>"Easy work," said the owner, handing you the keys. "Regulars are sweet. Just don\'t stare."',
    'It\'s Friday the 13th. The fog is thick enough to lean on. Across the square, the old clock tower ticks toward evening, and a gargoyle on its ledge stretches her stone wings and yawns.<br><br>At 6 PM sharp, the bell over the door rings.',
    'Five regulars. One break. One very long night.<br><br>Pay attention to the <em>rules</em>. Some of them are true.',
  ];

  LC.DRINKS = [
    { id: 'coffee', name: 'Black Coffee', icon: '☕', desc: 'Strong enough to wake the dead. Has, twice.' },
    { id: 'cocoa', name: 'Hot Cocoa', icon: '🍫', desc: 'Extra marshmallows. Steaming hot.' },
    { id: 'chai', name: 'Graveyard Chai', icon: '🪦', desc: 'Cinnamon, clove, and a whisper of fresh-turned earth.' },
    { id: 'hibiscus', name: 'Iced Hibiscus', icon: '🧊', desc: 'Blood-red, ice-cold, faintly smug.' },
    { id: 'matcha', name: 'Bog Matcha', icon: '🍵', desc: 'Green. Very green. Possibly alive.' },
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
  };

  /* ---------- the regulars, in the order they come in ----------
     hour, name, what (their tagline), color, sigil (until there's art), fav (their favourite drink).
     greet: by night number ('1', '2'…) or '*' for any other night. give: what greeting them gives.
     loved / other: what happens when you serve their favourite / anything else.
     asks: one per visit. once-only unless again: true. */
  LC.VISITORS = [
    {
      id: 'dot', hour: '6 PM', name: 'Dot', full: 'Dorothea "Dot" Ankh', what: 'Mummy · retired · 3,000 years young', color: '#e3c77d', sigil: '🏺', fav: 'chai',
      greet: {
        1: 'A woman wrapped head to toe in linen, and a very nice cardigan, slides onto a stool.\n\n"You\'re the new {newbie}! Oh, Fogbottom\'s going to eat you alive. Figuratively. Mostly."\n\nShe leans in. "Now, mummies don\'t gossip, hon. But…"',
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
      id: 'bea', hour: '7 PM', name: 'Bea', full: 'Beatrix "Bea" Thornbury', what: 'Gargoyle · clock tower night guard', color: '#9db1c6', sigil: '🗿', fav: 'cocoa', bond: 'night',
      greet: {
        1: 'The bell over the door clanks. In walks seven feet of dark basalt in a work jacket, wings folded tight, a ring of keys on her belt. Broad shoulders. A chipped jaw. She has to duck under the door frame.\n\n"Evening." Her voice is gravel in a slow river. She doesn\'t sit. She looms, politely.',
        '*': 'Bea ducks under the door frame, brushes fog off her wings, and gives you a short nod. "Evening."\n\nShe has no idea she\'s met you before. That stings more than it should.',
      },
      loved: { text: 'You slide the steaming mug across. Bea stares at it like it might bite.\n\n"Everyone in this town thinks I\'ll crack." She wraps both stone hands around it and closes her eyes, and something in her face goes soft and very old. "Haven\'t had cocoa since 1925."\n\nShe drinks it in one go and leaves a marshmallow mustache on solid basalt. You don\'t mention it. You\'re a professional.', give: ['prove:hot', 'bea+1', 'known:bea'] },
      other: { text: '"…Thanks." She drinks it without a word. She\'s polite. She\'s also clearly somewhere else, glancing at the clock tower through the fogged-up window.' },
      asks: [
        { id: 'tower', again: true, label: 'Ask what she guards up there', give: ['fact:beaDawn'],
          text: '"The clock. The town. Mostly the pigeons, from each other."\n\nA pause. "You can see the whole valley from the top. Every light in every window. Everything except the sunrise." Her jaw works. "I\'m stone by then."' },
        { id: 'watched', again: true, label: 'Ask if gargoyles really freeze when watched', need: ['rule:watched'], give: ['bea+1', 'fact:towerInvite'],
          text: 'Bea\'s mouth twitches. It might be the start of a grin. It\'s hard to tell, on basalt.\n\n"Come up the tower on your break," she says, "and find out."\n\nShe ducks out into the fog before you can decide whether that was a dare or a date.' },
        { id: 'curse', again: true, label: 'Ask about her curse', need: ['fact:beaCurse'], give: ['bea+1'],
          text: 'She goes quiet for a long time.\n\n"Turned down the wrong man in 1926. He said if I loved stone so much, I could be it." She turns the mug in her big hands. "Agatha\'s tried every spell she has. Nothing sticks."\n\nA beat. "She tries too hard, Agatha. Always did."' },
      ],
    },
    {
      id: 'agatha', hour: '8 PM', name: 'Agatha', full: 'Agatha Pell', what: 'Witch · Pell\'s Bait & Hex · seventy-something', color: '#b98be0', sigil: '🔮', fav: 'coffee',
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
    {
      id: 'nova', hour: '9 PM', name: 'Nova', full: 'Nova Quill', what: 'Banshee · night DJ on KWAIL, 13 on your dial', color: '#7fd8ea', sigil: '🎧', fav: 'hibiscus', bond: 'keeps',
      greet: {
        1: 'The temperature drops three degrees. A woman with silver hair to her waist and a leather jacket held together by safety pins drifts in. Her boots don\'t quite touch the floor.\n\nShe looks at you for too long. "Huh. New." Black nails drum the counter. "You\'ll be here a while."',
        2: 'Nova drifts in, takes one look at your face, and stops dead.\n\n"Oh, you\'re <em>kidding</em> me." She leans over the counter, eyes narrowed. "You remember. Don\'t you? Great. Fantastic. Four hundred nights alone, and now I\'ve got <em>competition</em>."',
        '*': 'Nova drifts in and props her elbows on the counter. "Night {loop}, new {newbie}. You look tired. Join the club. We have jackets."',
      },
      loved: { text: 'You slide over an iced hibiscus before she orders. Her eyebrows go up.\n\n"Okay. Okay, that\'s… annoyingly correct." She sips. The ice in her glass frosts over. "Don\'t get cocky. You\'re still competition."', give: ['known:nova'], first: ['nova+1'] },
      other: { text: '"Hot drinks make me sneeze, and banshee sneezes break windows." She slides it back. "Learn the menu, rookie."' },
      asks: [
        { id: 'loop', label: 'Ask how long she\'s been stuck in this night', need: ['proven:remember'], give: ['nova+1', 'fact:novaLoops'],
          text: '"Four hundred and twelve nights." She doesn\'t even pause to count. "Same songs on my show. Same caller asking for the same song. Same everything. You\'re the first new thing I\'ve seen in a year."\n\nShe says it like an insult. She doesn\'t look like she means it.' },
        { id: 'scream', label: 'Ask who she screams for at midnight', need: ['rule:scream', 'fact:novaLoops'], give: ['nova+1', 'prove:scream', 'fact:novaBea'],
          text: 'Nova goes quiet. The lights flicker.\n\n"Bea," she says at last. "Banshees scream when something ends forever. Every midnight, it\'s her. Something ends her, for good, and then the night starts over and I do it again."\n\nShe stares into her drink. "Four hundred and twelve times. You try that and stay charming."' },
        { id: 'chat', again: true, label: 'Ask what she plays on her show',
          text: '"Sad girl music for monsters. Requests from the dead. A lot of Patsy Cline."\n\nShe points at you. "Call in at eleven and I\'ll dedicate one to you. Something about being annoying."' },
      ],
    },
    {
      id: 'marigold', hour: '10 PM', name: 'Marigold', full: 'Marigold Bogg', what: 'Swamp creature · gardener · Dot\'s wife', color: '#7cc865', sigil: '🌿', fav: 'matcha',
      greet: {
        1: 'Something green and dripping squelches through the door, shakes a fern off her head, and beams at you with far too many teeth.\n\n"You must be the new {newbie}! Has my wife been gossiping? She has. She always does. I\'m Marigold."',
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

  /* ---------- the break, at 11 PM: one place, one person ---------- */
  LC.PLACES = [
    { id: 'tower', name: 'The Clock Tower', who: 'bea', icon: '🕰️', desc: 'Two hundred stairs. One gargoyle.', finale: 'Stay with Bea until dawn' },
    { id: 'radio', name: 'The KWAIL Booth', who: 'nova', icon: '📻', desc: 'Nova\'s show is on air. She might let you in.', finale: 'Ask Nova to stop midnight with you' },
    { id: 'shop', name: 'Pell\'s Bait & Hex', who: 'agatha', icon: '🪱', desc: 'Closed. Lights on in the back.', locked: 'You have no reason to snoop… yet.', finale: 'Smash the hourglass and wake the town' },
  ];

  LC.SCENES = {
    towerFirst: { title: 'Two Hundred Stairs', text: 'You climb the clock tower on your break. Bea is on the ledge, wings half-open against the wind, watching the town.\n\n"You\'re the café girl." She doesn\'t look at you. "Nobody comes up here."\n\nYou sit with her anyway. Below, every window in Fogbottom glows. She points out who lives where, and who\'s feuding with whom, and which chimney has a family of bats she\'s named after presidents. It\'s nice. It\'s really nice.\n\nThen the gears above you start to grind toward midnight.' },
    towerWatched: { title: 'Don\'t Blink', text: 'Bea is waiting on the ledge, very still. A statue. A dare.\n\nYou watch her. She doesn\'t move. You watch her harder. Nothing. You remember what Marigold said, and you turn away to look at the town.\n\nOne second.\n\nWhen you turn back she\'s right beside you, close enough that you can feel the cold coming off her stone and the warmth underneath it. "Told you," she says, very low.\n\nYou don\'t look away again for a long time. She doesn\'t seem to mind.' },
    towerFail: { title: 'A Stranger, Tonight', text: 'You find Bea on the ledge and tell her everything: the loop, the hourglass, the dawn.\n\nShe listens. Then she shakes her head. "Kid, I don\'t know you. I met you three hours ago." Her voice isn\'t unkind. "I\'m not spending the last night I\'ve got with a stranger."\n\nShe\'s right. Tonight, you are one.\n\n<em>(She forgets you every midnight. Earn her trust earlier in the night, then ask again.)</em>' },
    radio: [
      { title: 'Dead Air', text: 'The KWAIL booth is a closet full of records and cobwebs at the top of the old hotel. Nova is mid-song, headphones on.\n\nShe sees you through the glass and kills the mic. "Out."\n\nYou don\'t leave. She plays a song called <em>Get Lost</em> and dedicates it to you on air. Then, when she thinks you aren\'t looking, she turns the space heater toward your chair.' },
      { title: 'Requests', text: 'This time Nova lets you in without a fight. She hands you the request line and a pair of headphones that are mostly tape.\n\nThe dead call in. A drowned sailor wants a sea shanty. A poltergeist wants something "with a beat." You take requests and she plays them, and twice your hands touch over the record crate and neither of you says anything.\n\n"You\'re okay at this," she mutters. From Nova, that\'s practically a sonnet.' },
      { title: 'Off the Air', text: 'Nova puts on a long record and turns off the ON AIR light.\n\n"Four hundred nights," she says, "and this is the first one I didn\'t want to end." She tucks a strand of silver hair behind your ear like she\'s been thinking about it for a while.\n\nShe kisses you, quick and cold and a little desperate, like she\'s afraid you\'ll forget. You won\'t. That\'s the whole point.\n\nThe record skips. Midnight is coming.' },
    ],
    radioFail: { title: 'Not Yet', text: 'You tell Nova the plan. She laughs, short and sharp.\n\n"Trust you? Rookie, I\'ve known you for {loop} nights. I\'ve known this loop for four hundred." She puts her headphones back on. "Come back when you\'re not just a theory."\n\n<em>(Nova remembers you. Keep winning her over, night after night.)</em>' },
    shopFind: { title: 'Pell\'s Bait & Hex', text: 'The bait shop door is unlocked. Of course it is. It\'s Fogbottom.\n\nPast the worm fridge and a rack of rubber frogs, a curtain hides the back room. Behind it, taller than you, is an hourglass. Fine white sand. Brass fittings.\n\nIt\'s running <em>backwards</em>. The sand falls up.\n\nSo much for witches not casting spells on Friday the 13th.' },
    shopAgain: { title: 'The Hourglass', text: 'The hourglass is still there in the back of the bait shop, sand falling up, ticking softly, like it\'s holding its breath.\n\nAgatha would know what it\'s for. You should ask her.' },
  };

  LC.MIDNIGHT = {
    1: 'At 11:59 the café goes quiet. Fog presses against the windows.\n\nThe clock tower begins to strike. You count without meaning to. Ten. Eleven. Twelve.\n\n<em>Thirteen.</em>\n\nSomewhere across town a woman screams, long and silver and heartbroken, and every light goes out.\n\nWhen they come back on, it\'s 6 PM. The coffee is fresh. The chairs are down. Friday the 13th has started over.',
    '*': 'The clock strikes thirteen. Somewhere across town, Nova screams. The fog rolls in, the lights go out, and the night folds itself up and starts again.',
    knows: 'This time, you know who she\'s screaming for.',
  };

  /* ---------- the three endings ---------- */
  LC.ENDINGS = {
    bea: { title: 'Sunrise, Finally', kicker: 'The Gargoyle Ending', text: 'You climb the tower with Agatha\'s brass key and wind the clock the way it\'s meant to go. At midnight it strikes twelve. Only twelve. Across town, nobody screams.\n\n"You did that," Bea says, staring at you. "For me. You don\'t even…" She stops. "You know me. Don\'t you. Somehow."\n\n"Somehow," you say.\n\nSo you stay. You tell her everything: the cocoa, the dare, all the nights she doesn\'t remember. She laughs for the first time in a hundred years, and it sounds like a rockslide. When she wants to kiss you she has to wait for you to close your eyes, so you close them, and you keep them closed for a long, long time.\n\nThe sky goes grey. Then pink. Then gold.\n\nBea doesn\'t turn to stone. She sits beside you, wings wrapped around you both, and watches her first sunrise in a hundred years with her hand in yours.', after: 'Every evening at seven, the bell clanks and a gargoyle ducks under the door frame. You have the cocoa ready before she asks.' },
    nova: { title: 'Dedicated to You', kicker: 'The Banshee Ending', text: 'At 11:55 Nova turns on every transmitter in the booth and leans into the mic.\n\n"Fogbottom, this is KWAIL. Everybody get to the square. Bring a blanket. Nobody sleeps tonight. We\'re keeping somebody company until the sun comes up."\n\nAnd they come: Dot and Marigold with a thermos, Agatha with the brass key, half the town in pajamas. At midnight the clock starts to strike thirteen, and Nova screams. This time she screams <em>at</em> it, every bit of four hundred nights in one silver note, and the hourglass in the bait shop shatters into sand.\n\nThe whole town stays up with Bea. The sun rises on a gargoyle who is still, unbelievably, awake.\n\nOn the roof of the old hotel, Nova\'s hand finds yours. "Four hundred and thirteen nights," she says. "Worth it." She kisses you properly this time, warm, unhurried, like there\'s finally a tomorrow to get to.', after: 'KWAIL\'s new late-night co-host takes requests from the dead every Friday. The station manager pretends not to notice the two of you kissing during the long songs.' },
    friends: { title: 'The Whole Town Stays Up', kicker: 'The Fogbottom Ending', text: 'You smash the hourglass with a rubber frog. It\'s very satisfying.\n\nThen you run through Fogbottom banging on doors. Dot and Marigold. Agatha, crying and laughing. Nova, swearing, bringing a boombox. Everyone who ever got a coffee at The Last Drop, all of them climbing the tower to sit with Bea through the longest night of her life.\n\nThe clock strikes twelve. Then one. Then two. Somebody starts a sing-along.\n\nAt dawn, the gargoyle on the clock tower sees the sun, surrounded by every weirdo in town.', after: 'You didn\'t get the girl. You got a whole town. There are two other ways this night can end, if you want to live it again…' },
  };

  LC.HOWTO = [
    '<b>Every night is the same night.</b> Friday the 13th, 6 PM to midnight. At midnight, everything resets. Except you.',
    '<b>Five regulars come in</b>, one an hour. Serve each a drink. Their favourite gets you better gossip.',
    '<b>Ask one question</b> per visit. New questions open up as you learn more.',
    '<b>Rules.</b> Fogbottom runs on rules about monsters. Some are true, some are rumors. Your Rules journal stamps each one when you prove it.',
    '<b>Your break, at 11 PM.</b> Spend it with one person, or go somewhere you shouldn\'t.',
    '<b>Hearts.</b> Bea forgets you every midnight, so you have to win her over every night. Nova remembers. Everything you learn, you keep.',
    'Find out why the night keeps repeating, and who you\'ll spend the dawn with. There are three endings.',
  ];

  return LC;
})();
