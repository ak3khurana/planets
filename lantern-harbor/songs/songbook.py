"""The Lantern Harbor songbook: one source of truth for every song.

Each bar is a string of tokens  syllable:PITCH:BEATS  (BEATS in quarter notes).
A syllable ending in '-' joins the next one. '_' with pitch 'r' is a rest.
Chords are (lilypond-chord, beats) pairs per bar.
"""

THEME = {
    "id": "salt-and-light",
    "title": "Salt and Light",
    "subtitle": "Main title theme · a sea shanty for everyone",
    "credit": "Words and music: Lantern Harbor",
    "key": ("d", "major"), "time": (4, 4), "bpm": 116, "pickup": 1.0,
    "sections": [
        ("Verse · Captain Beacon", [
            "There's:A3:.5 a:A3:.5",
            "town:D4:1 on:E4:.5 a:F#4:.5 hill:A4:1 by:A4:.5 the:B4:.5",
            "deep:A4:1 blue:F#4:1 sea,:D4:1 where:A3:.5 the:A3:.5",
            "lamps:D4:1 shine:E4:1 out:F#4:1 for:G4:.5 the:F#4:.5",
            "ships:G4:1 to:F#4:1 see;:E4:1 when:A3:.5 the:A3:.5",
            "night:D4:1 comes:E4:1 down:F#4:1 and:A4:.5 the:A4:.5",
            "cold:B4:1 winds:A4:1 blow,:F#4:1 ev-:D4:.5 ery:E4:.5",
            "lit-:F#4:1 tle:F#4:1 light:A4:1 has:G4:.5 a:F#4:.5",
            "place:E4:1 to:E4:1 glow!:D4:1 You're:A4:.5 the:A4:.5",
        ]),
        ("Chorus · Beacon calls, everyone echoes", [
            "salt:D5:1 of:D5:.5 the:C#5:.5 earth!:B4:2",
            "(Salt:D5:1 of:D5:.5 the:C#5:.5 earth!):B4:1 You're:A4:.5 the:A4:.5",
            "light:C#5:1 of:C#5:.5 the:B4:.5 world!:A4:2",
            "(Light:C#5:1 of:C#5:.5 the:B4:.5 world!):A4:1 Don't:F#4:.5 you:G4:.5",
            "hide:A4:1 it:B4:.5 in:A4:.5 a:G4:.5 bas-:F#4:.5 ket,:E4:1",
            "no!:D4:3 Lift:A4:.5 it:A4:.5",
            "high:D5:1 and:C#5:.5 let:B4:.5 it:A4:1 glow,:F#4:1",
            "_:r:1 till:A4:.5 the:A4:.5 whole:B4:1 wide:C#5:1",
            "world:D5:1 will:C#5:1 know:B4:2",
            "our:A4:1 Fa-:D5:1 ther:C#5:1 in:B4:1",
            "hea-:A4:1 ven!:D5:2 _:r:1",
            "(Salt:F#4:1 and:A4:1 light!):D5:2 _:r:2",
        ]),
    ],
    "chords": [
        [("a", 1)],
        [("d", 4)], [("d", 4)], [("g", 4)], [("a", 4)], [("d", 4)], [("b:m", 4)], [("g", 4)], [("a", 2), ("d", 2)],
        [("d", 4)], [("d", 3), ("a", 1)], [("a", 4)], [("a", 4)], [("g", 4)], [("d", 4)], [("g", 2), ("a", 2)],
        [("a", 4)], [("b:m", 4)], [("g", 2), ("a", 2)], [("d", 4)], [("d", 4)],
    ],
}

GULLS = {
    "id": "did-you-hear",
    "title": "Did You Hear?",
    "subtitle": "The Gossip Gulls · doo-wop shuffle; each verse jumps up a key as the rumor grows",
    "credit": "Words and music: Lantern Harbor",
    "key": ("c", "major"), "time": (4, 4), "bpm": 138, "pickup": 0, "swing": True,
    "blocks": {
        "hook": ["Did:E4:.5 you:G4:.5 hear?:C5:1 Did:E4:.5 you:G4:.5 hear?:C5:1",
                 "Gath-:A4:.5 er:A4:.5 round:G4:.5 and:A4:.5 lend:C5:.5 an:A4:.5 ear!:G4:1",
                 "I:A4:.5 heard:A4:.5 it:A4:.5 from:A4:.5 a:A4:.5 crab:C5:1 who:A4:.5",
                 "heard:B4:.5 it:B4:.5 from:B4:.5 a:B4:.5 gull!:D5:2",
                 "Did:E4:.5 you:G4:.5 hear?!:C5:2 _:r:1"],
        "v1": ["Cap-:C5:.5 tain:C5:.5 Bea-:C5:.5 con:A4:.5 said:G4:.5 to-:G4:.5 night's:A4:.5 his:G4:.5",
               "fi-:A4:1 nal:B4:1 night!:C5:2"],
        "v2": ["Bea-:C5:.5 con's:C5:.5 go-:C5:.5 ing:A4:.5 out!:G4:.5 He's:G4:.5 gon-:A4:.5 na:G4:.5",
               "lose:A4:1 his:B4:1 light!:C5:2"],
        "v3": ["Bea-:C5:.5 con's:C5:.5 fall-:C5:.5 ing:A4:.5 down!:G4:.5 He's:G4:.5 sink-:A4:.5 ing:G4:.5",
               "in:A4:1 the:B4:1 sea!:C5:2"],
        "v4": ["A:C5:.5 mon-:C5:.5 ster:C5:.5 ate:A4:.5 the:G4:.5 light-:G4:.5 house:A4:.5 and:G4:.5",
               "it's:A4:.5 com-:A4:.5 ing:B4:.5 af-:B4:.5 ter:C5:1 ME!:E5:1"],
    },
    "block_chords": {
        "hook": [[("c", 4)], [("a:m", 4)], [("f", 4)], [("g:7", 4)], [("c", 4)]],
        "v": [[("c", 4)], [("g:7", 4)]],
    },
    "form": [("Hook · all three gulls", "hook", 0), ("Verse 1 · Gilly", "v1", 0), ("Hook", "hook", 0),
             ("Verse 2 · Gully (up a key)", "v2", 1), ("Hook", "hook", 1),
             ("Verse 3 · Gus (up a key)", "v3", 2), ("Hook", "hook", 2),
             ("Verse 4 · all, frantic (up a key)", "v4", 3), ("Hook · biggest", "hook", 3)],
}

SHORE = {
    "id": "breakfast-on-the-shore",
    "title": "Breakfast on the Shore",
    "subtitle": "Captain Beacon's Story Light · John 21 · a gentle sea ballad",
    "credit": "Words and music: Lantern Harbor · after John 21:1–23",
    "key": ("f", "major"), "time": (6, 8), "bpm": 56, "pickup": 0,
    "melody": [
        "Sev-:C4:1 en:D4:.5 tired:F4:1 fish-:F4:.5", "er-:G4:1 men,:A4:.5 out:A4:1 the:G4:.5",
        "whole:F4:1 night:G4:.5 through,:A4:1.5", "_:r:2.5 Not:C4:.5",
        "a:D4:1 fish:F4:.5 in:F4:1 all:G4:.5", "the:A4:1 nets,:C5:.5 noth-:A4:1 ing:G4:.5",
        "more:F4:1 to:G4:.5 do.:F4:1.5", "_:r:2.5 Then:C4:.5",
        "a:F4:1 Strang-:F4:.5 er:A4:1 on:A4:.5", "the:C5:1 shore:C5:.5 called:D5:1 a-:C5:.5",
        "cross:A4:1 the:G4:.5 sea::F4:1.5", "_:r:2.5 Cast:C5:.5",
        "your:C5:1 net:A4:.5 on:A4:1 the:G4:.5", "right:A4:1 side!:C5:.5 and:A4:.5 full:G4:.5 as:F4:.5",
        "full:G4:1 could:A4:.5 be!:F4:1.5", "_:r:3",
    ],
    "verses": [
        None,
        ["It's", "the", "Lord!", "cried", "John,", "and", "Pe-", "ter", "jumped", "right", "in!", "Swim-",
         "ming", "for", "the", "shore", "to", "the", "One", "who", "loves", "him", "so.", "There",
         "by", "a", "fire", "of", "coals,", "with", "fish", "and", "bread", "laid", "on.", "Je-",
         "sus", "said,", "Come", "and", "eat", "break-", "fast!", "At", "the", "break", "of", "dawn."],
        ["Then", "a", "say-", "ing", "spread", "a-", "mong", "the", "broth-", "ers", "wide:", "John",
         "will", "nev-", "er", "die!", "But", "that's", "not", "what", "Je-", "sus", "said.", "So",
         "John", "wrote", "it", "down", "so", "that", "we", "would", "al-", "ways", "know:", "Go",
         "back", "to", "what", "He", "real-", "ly", "said,", "and", "let", "ru-", "mors", "go."],
    ],
    "refrain": [
        "Si-:A4:1 mon,:G4:.5 do:F4:1 you:G4:.5", "love:A4:1.5 Me?:C5:1.5",
        "Lord,:D5:1 You:C5:.5 know:A4:1 I:G4:.5", "do.:F4:3",
        "Feed:A4:1 My:A4:.5 lambs,:Bb4:1 and:A4:.5", "fol-:G4:1 low:F4:.5 Me,:G4:1 I:A4:.5",
        "have:C5:1 work:A4:.5 for:G4:1.5", "you.:F4:3",
    ],
    "refrain_alt": [
        ["Si-", "mon,", "do", "you", "love", "Me?", "Lord,", "You", "know", "I", "do.",
         "Tend", "My", "sheep,", "and", "fol-", "low", "Me,", "I", "have", "work", "for", "you."],
        ["Si-", "mon,", "do", "you", "love", "Me?", "You", "know", "ev-", "'ry-", "thing!",
         "Feed", "My", "sheep,", "and", "fol-", "low", "Me,", "I", "have", "work", "for", "you."],
    ],
    "chords": [[("f", 3)], [("c", 3)], [("f", 3)], [("c", 3)], [("d:m", 3)], [("f", 3)], [("bf", 3)], [("c", 3)],
               [("f", 3)], [("f", 1.5), ("bf", 1.5)], [("f", 3)], [("c", 3)], [("f", 3)], [("f", 1.5), ("c", 1.5)],
               [("c", 1.5), ("f", 1.5)], [("f", 3)]],
    "refrain_chords": [[("f", 3)], [("d:m", 1.5), ("c", 1.5)], [("bf", 1.5), ("c", 1.5)], [("f", 3)],
                       [("f", 1.5), ("bf", 1.5)], [("c", 3)], [("f", 1.5), ("c", 1.5)], [("f", 3)]],
}

RULES = {
    "id": "ask-it-check-it",
    "title": "Ask It! Check It! Stop It! Own It!",
    "subtitle": "Finale · the Four Rules of Words · stomp, clap, shout the answers",
    "credit": "Words and music: Lantern Harbor",
    "key": ("d", "major"), "time": (4, 4), "bpm": 120, "pickup": 0,
    "sections": [
        ("Call and response · leader asks, everyone shouts", [
            "Be-:F#4:.5 fore:F#4:.5 you:F#4:.5 be-:G4:.5 lieve:A4:1 it?:F#4:1", "ASK:D5:1 IT!:A4:1 _:r:2",
            "Be-:G4:.5 fore:G4:.5 you:G4:.5 share:B4:1.5 it?:G4:1", "CHECK:D5:1 IT!:B4:1 _:r:2",
            "If:A4:.5 you:A4:.5 start-:C#5:1 ed:A4:.5 it?:A4:1.5", "STOP:E5:1 IT!:C#5:1 _:r:2",
            "If:B4:.5 you:B4:.5 hurt:D5:1 some-:B4:.5 one?:A4:1.5", "OWN:D5:1 IT!:D5:1 _:r:2",
        ]),
        ("Chorus · everyone", [
            "Words:D5:1 can:C#5:.5 sink:B4:.5 a:A4:.5 ship,:B4:1.5",
            "or:A4:.5 words:B4:.5 can:A4:.5 bring:F#4:.5 it:E4:.5 home!:D4:1.5",
            "Words:D5:1 can:C#5:.5 build:B4:.5 a:A4:.5 bridge,:B4:1.5",
            "or:A4:.5 leave:B4:.5 a:A4:.5 friend:C#5:.5 a-:B4:.5 lone!:A4:1.5",
            "Sea-:G4:.5 son:G4:.5 ev-:A4:.5 ery:B4:.5 word:D5:.5 with:B4:.5 grace,:A4:1",
            "a:F#4:.5 pinch:G4:.5 of:A4:.5 salt:B4:.5 will:A4:.5 do!:F#4:1.5",
            "Ask:A4:.5 it!:A4:.5 Check:B4:.5 it!:B4:.5 Stop:C#5:.5 it!:C#5:.5 Own:D5:.5 it!:D5:.5",
            "Let:A4:.5 your:B4:.5 words:A4:.5 be:F#4:.5 true!:D4:2",
        ]),
    ],
    "chords": [[("d", 4)], [("d", 4)], [("g", 4)], [("g", 4)], [("a", 4)], [("a", 4)], [("b:m", 4)], [("d", 4)],
               [("d", 4)], [("g", 1), ("a", 1), ("d", 2)], [("d", 4)], [("g", 1), ("a", 3)],
               [("g", 4)], [("e:m", 1), ("a", 1), ("d", 2)], [("d", 1), ("g", 1), ("a", 1), ("d", 1)],
               [("g", 1), ("a", 1), ("d", 2)]],
}

VERSE = {
    "id": "seasoned-with-salt",
    "title": "Seasoned with Salt",
    "subtitle": "Memory verse song · Colossians 4:6, word for word (World English Bible)",
    "credit": "Music: Lantern Harbor · Text: Colossians 4:6 WEB (public domain)",
    "key": ("d", "major"), "time": (4, 4), "bpm": 104, "pickup": 0,
    "sections": [
        ("Sing it twice: once with Pinch, once on your own", [
            "Let:A4:.5 your:A4:.5 speech:D5:1 al-:C#5:.5 ways:B4:.5 be:A4:.5 with:B4:.5",
            "grace,:A4:2 _:r:1 sea-:F#4:.5 soned:G4:.5",
            "with:A4:.5 salt,:D5:1.5 _:r:1 that:A4:.5 you:A4:.5",
            "may:B4:1 know:A4:1 how:F#4:.5 you:G4:.5 ought:A4:.5 to:B4:.5",
            "an-:A4:1 swer:G4:.5 each:F#4:.5 one.:E4:2",
            "Co-:D4:.5 los-:F#4:.5 sians:A4:1 four:B4:1 six!:D5:1",
        ]),
    ],
    "chords": [[("d", 2), ("a", 2)], [("d", 3), ("e:m", 1)], [("d", 2), ("a", 2)], [("g", 2), ("d", 1), ("a", 1)],
               [("e:m", 2), ("a", 2)], [("d", 2), ("g", 1), ("d", 1)]],
}

SONGS = [THEME, GULLS, SHORE, RULES, VERSE]
