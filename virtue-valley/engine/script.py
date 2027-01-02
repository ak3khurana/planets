"""Parser for Virtue Valley .vvs scripts (see docs/SCRIPT_FORMAT.md)."""
import re
from dataclasses import dataclass, field

SPEAKERS = ["NARRATOR", "BO", "CLOVER", "GIGI", "SHELLY", "RUBY", "BENNY", "CODY",
            "BRIJ", "APPLEWOOD", "ALL", "HOST"]
CHAR_IDS = ["bo", "clover", "gigi", "shelly", "ruby", "benny", "cody", "brij", "applewood"]
KIDS = ["gigi", "shelly", "ruby", "benny", "cody", "brij"]
# The five-season cast (SEASON: header). Scripts use the new names; they map onto the engine's
# existing character ids, so every drawing, voice and older script keeps working.
ALIAS = {"barnaby": "bo", "maple": "clover", "gracie": "gigi", "lily": "shelly", "sunny": "benny",
         "dash": "cody", "ezra": "brij"}
CHAR_IDS += ["pip", "olive"]          # Pip the chick (the littlest), Miss Olive the owl (teacher)
KIDS_S = KIDS + ["pip"]               # the five-season kids (older episodes keep their chorus exactly)
SPEAKERS += [n.upper() for n in ALIAS] + ["PIP", "OLIVE"]


def cid(name):
    """A character name as written in a script -> the engine's character id."""
    n = name.lower()
    return ALIAS.get(n, n)
EMOTIONS = ("neutral happy joyful excited sad hurt worried scared angry surprised guilty proud "
            "thinking sleepy determined embarrassed loving shy sneaky tired").split()
ACTIONS = "jump hop bounce shake tremble nod headshake shrink spin wiggle lean wave cheer point sigh bow hug".split()
# v2 acting poses (elbows): reach up/forward, hands to cheeks, crouch + cover eyes, lean + peek,
# hand on chin, hands on hips, hands over mouth, shoulders up
ACTIONS += "reach gasp hide peek think hips cover shrug breathe".split()
ACTIONS += ["tap"]                        # v3: knock twice on the chest ("I feel hollow")
ACTIONS += "laugh giggle tumble doubletake flail".split()     # comedy: belly laugh, giggle, pratfall, double take, windmill
VOICE_TAGS = ("[laugh]", "[chuckle]", "[gasp]", "[sigh]")     # inline, voiced by the actor (not shown in subtitles)
POSTURES = "stand sit lie sleep nap doze".split()   # @pose NAME <posture>: held until the next @pose / walk
EMOTES = "exclaim question heart sparkle sweat zzz music idea storm tear anger dots star".split()
SETTINGS = "meadow virtue_tree bakery garden river fair forest orchard cottage pond hilltop vine_arbor".split()
TIMES = "dawn day sunset night".split()
WEATHERS = "clear cloudy rain storm".split()
BRIDGES = "whole broken wobbly new none".split()
PROPS = ("honeypot honeypot_cracked honeypot_golden honey_cakes basket lantern scroll map trophy "
         "notebook story_stone wax_apple sweet_apple wax_apple_split sweet_apple_split wagon wagon_broken watering_can seed_bag "
         "sunflowers flower sack plank hammer rope spectacles scarf cake pebble chart invitation "
         "paintbrush paint_pot bell wool_thread sign balloon mud checklist book water_jug banana_peel "
         # added for Series 2
         "kite kite_broken nest seedling painting painting_ruined toy_lamb bread_loaf flowerpot umbrella "
         "picnic_blanket sandcastle sandcastle_broken medal bible "
         # v2
         "stool").split()
MUSIC = "theme pastoral playful tension sad wonder triumph night think storm warm mystery reverent parable none".split()
SFX = ("crash crack pop whoosh ding sparkle chime tick bell thunder splash boing knock magic "
       "drumroll applause birds wind heartbeat snore slide page gulp tada rustle clap").split()
FX = ("flash lightning screen_shake sparkles hearts confetti ripple seed_glow rain_on rain_off "
      "fireflies_on fireflies_off stone stone_grow stone_crumble glow unglow spots bloom "
      "golden_blossom lanterns leaves_fall timelapse splash dim undim vine_glory specs_up specs_down").split()
SEG_TYPES = "COLD_OPEN TITLE STORY QUESTION MANTRA SEED QUIZ MISSION GROWNUPS TEASER OUTRO VERSE PARABLE DIAGRAM PRAYER".split()

# ---- Series 2+: shadow-puppet Bible stories (PARABLE), diagrams, memory verses, prayer
PUPPET_PEOPLE = "man woman boy girl elder king soldier shepherd priest jesus lame".split()
PUPPET_ANIMALS = "sheep lamb donkey lion dove camel elephant giraffe".split()
PUPPET_OBJECTS = "boat ark house palace throne table palm olive bush rock well wheat vine campfire tent".split()
PUPPETS = PUPPET_PEOPLE + PUPPET_ANIMALS + PUPPET_OBJECTS
BACKDROPS = "road pasture sea city field palace_hall cave garden mountain desert village".split()
MOODS = "dawn day sunset night storm".split()
PACTS = "stand kneel pray lie sleep sit raise point bow wave carry hug fall jump cower give help lookup shake".split()
PFX = "rain_on rain_off storm_on storm_off lightning rainbow glow unglow shake dove hearts".split()
ICONS = ("exclaim question heart sparkle sweat zzz music idea storm tear anger dots star "
         "smile frown hands gift clock sun cloud book pray seed").split()
DIAGRAM_SLOTS = {"path": "left l1 l2 l3 right r1 r2 r3".split(),
                 "seeds": "s1 s2 s3".split(),
                 "chart": "is1 is2 is3 not1 not2 not3".split()}
DELIVERY = "whisper shout slow fast".split()
SHOTS = "close medium wide".split()
HEADER_KEYS = ["EPISODE", "VIRTUE", "TITLE", "MANTRA", "LOGLINE", "THUMB_TEXT", "THUMB_CHAR",
               "THUMB_EMOTION", "THUMB_PROP", "THUMB_SETTING"]
# Words that keep Bible and faith material out of the five-season Virtue Valley episodes (validator)
FAITH_WORDS = re.compile(r"\b(God|God's|Jesus|Christ|Lord|Bible|Bibles|scripture|scriptures|pray|prays|prayed|praying|"
                         r"prayer|prayers|Amen|heaven|church|Holy|Spirit|psalm|psalms|verse|Good Book|Zacchaeus|"
                         r"Samaritan|David|Goliath|Ruth|Naomi|Moses|Noah|Samuel|Jonah|Daniel|Joseph|Abraham|Esther|"
                         r"angel|angels|blessed|bless|blesses|blessing)\b", re.I)
OPTIONAL_HEADER = ["SERIES", "ENGINE", "SEASON"]   # ENGINE: 3 = expressive voices, silent like/subscribe;
# SEASON: n = the five-season plan (20 virtues a season, ~20-minute episodes); it sets SERIES to 10 + n

SPEAKER_TO_ID = {s: cid(s) for s in SPEAKERS}


class ScriptError(Exception):
    pass


@dataclass
class Line:
    speaker: str            # NARRATOR / bo / ... / ALL / HOST
    text: str
    emotion: str = None
    action: str = None
    emote: str = None
    look: str = None
    shot: str = None
    delivery: str = None
    lineno: int = 0
    kind: str = "line"


@dataclass
class Directive:
    name: str
    args: list
    kw: dict
    lineno: int = 0
    kind: str = "dir"


@dataclass
class Segment:
    type: str
    params: dict
    items: list = field(default_factory=list)
    fields: dict = field(default_factory=dict)   # Q/A/B/C/TEXT etc
    quiz: list = field(default_factory=list)
    points: list = field(default_factory=list)
    steps: dict = field(default_factory=dict)    # DIAGRAM slot -> (text, icon)
    talk: list = field(default_factory=list)     # GROWNUPS family-talk questions
    lineno: int = 0


@dataclass
class Episode:
    header: dict
    segments: list
    path: str = ""


def _split_params(s):
    params = {}
    for part in s.split("|"):
        part = part.strip()
        if not part:
            continue
        if "=" not in part:
            raise ScriptError(f"bad segment param '{part}'")
        k, v = part.split("=", 1)
        params[k.strip()] = v.strip().strip('"')
    return params


LINE_RE = re.compile(r'^([A-Z]+)\s*(\(([^)]*)\))?\s*:\s*(.+)$')


def parse_line(raw, lineno, errors):
    m = LINE_RE.match(raw)
    if not m:
        errors.append(f"{lineno}: cannot parse line: {raw[:60]}")
        return None
    spk, _, mods, text = m.groups()
    if spk not in SPEAKERS:
        errors.append(f"{lineno}: unknown speaker {spk}")
        return None
    ln = Line(speaker=spk if spk in ("NARRATOR", "ALL", "HOST") else cid(spk), text=text.strip(), lineno=lineno)
    if mods:
        for tok in [t.strip() for t in mods.split(",") if t.strip()]:
            if tok in EMOTIONS:
                ln.emotion = tok
            elif tok in ACTIONS:
                ln.action = tok
            elif tok in EMOTES:
                ln.emote = tok
            elif tok in ("!",):
                ln.emote = "exclaim"
            elif tok in ("?",):
                ln.emote = "question"
            elif tok.startswith("look="):
                ln.look = cid(tok[5:])
                if ln.look not in CHAR_IDS and ln.look not in ("camera",):
                    errors.append(f"{lineno}: look= unknown character {ln.look}")
            elif tok.startswith("shot="):
                ln.shot = tok[5:]
                if ln.shot not in SHOTS:
                    errors.append(f"{lineno}: unknown shot {ln.shot}")
            elif tok in DELIVERY:
                ln.delivery = tok
            else:
                errors.append(f"{lineno}: unknown mod '{tok}'")
    for tg in re.findall(r"\[[^\]]*\]", ln.text):
        if tg not in VOICE_TAGS:
            errors.append(f"{lineno}: unknown voice tag {tg} (use {' '.join(VOICE_TAGS)})")
    if len(re.findall(r"\[[^\]]*\]", ln.text)) > 2:
        errors.append(f"{lineno}: at most two voice tags per line")
    if len(ln.text.split()) > 45:
        errors.append(f"{lineno}: line has {len(ln.text.split())} words (max 45)")
    return ln


def parse_directive(raw, lineno, errors):
    toks = raw[1:].split()
    name = toks[0]
    rest = raw[1 + len(name):].strip()
    args, kw = [], {}
    if name in ("caption",):
        return Directive(name, [rest], {}, lineno)
    if name not in ("puppet", "pmove", "pact", "pface", "pexit", "pfx", "scene"):   # stage: names -> ids
        toks = [toks[0]] + [ALIAS.get(t.lower(), t) if "=" not in t else t for t in toks[1:]]
    for t in toks[1:]:
        if "=" in t:
            k, v = t.split("=", 1)
            kw[k] = v
        else:
            args.append(t)

    def need(n):
        if len(args) < n:
            errors.append(f"{lineno}: @{name} needs {n} args")
            return False
        return True

    def chk_char(c):
        if c not in CHAR_IDS:
            errors.append(f"{lineno}: unknown character '{c}'")

    def chk_x(v):
        try:
            x = float(v)
            if not (0.0 <= x <= 1.0):
                errors.append(f"{lineno}: x out of range {v}")
        except ValueError:
            errors.append(f"{lineno}: bad x '{v}'")

    if name == "cast" or name == "enter":
        if need(2):
            chk_char(args[0]); chk_x(args[1])
            for a in args[2:]:
                if a not in EMOTIONS:
                    errors.append(f"{lineno}: unknown emotion '{a}'")
        if kw.get("facing", "left") not in ("left", "right"):
            errors.append(f"{lineno}: facing must be left/right")
        if kw.get("from", "left") not in ("left", "right"):
            errors.append(f"{lineno}: from must be left/right")
        if kw.get("y", "ground") not in ("ground", "mid", "high"):
            errors.append(f"{lineno}: y must be ground/mid/high")
    elif name == "exit":
        if need(1):
            chk_char(args[0])
    elif name in ("move", "run"):
        if need(2):
            chk_char(args[0]); chk_x(args[1])
    elif name == "face":
        if need(2):
            chk_char(args[0])
            if args[1] not in ("left", "right"):
                errors.append(f"{lineno}: face left/right")
    elif name == "emotion":
        if need(2):
            chk_char(args[0])
            if args[1] not in EMOTIONS:
                errors.append(f"{lineno}: unknown emotion '{args[1]}'")
    elif name == "action":
        if need(2):
            chk_char(args[0])
            if args[1] not in ACTIONS:
                errors.append(f"{lineno}: unknown action '{args[1]}'")
    elif name == "emote":
        if need(2):
            chk_char(args[0])
            if args[1] not in EMOTES:
                errors.append(f"{lineno}: unknown emote '{args[1]}'")
    elif name == "prop":
        if need(2):
            if args[0] not in PROPS:
                errors.append(f"{lineno}: unknown prop '{args[0]}'")
            chk_x(args[1])
        if kw.get("y", "ground") not in ("ground", "table", "shelf", "high"):
            errors.append(f"{lineno}: prop y must be ground/table/shelf/high")
    elif name == "roll":                       # v3: a prop tumbles off its table and rolls to x
        if need(2):
            if args[0] not in PROPS:
                errors.append(f"{lineno}: unknown prop '{args[0]}'")
            chk_x(args[1])
    elif name in ("unprop", "drop"):
        if need(1) and args[0] not in PROPS:
            errors.append(f"{lineno}: unknown prop '{args[0]}'")
        if name == "drop" and "x" in kw:
            chk_x(kw["x"])
    elif name == "swap":
        if need(2):
            for a in args[:2]:
                if a not in PROPS:
                    errors.append(f"{lineno}: unknown prop '{a}'")
    elif name == "give":
        if need(2):
            if args[0] not in PROPS:
                errors.append(f"{lineno}: unknown prop '{args[0]}'")
            chk_char(args[1])
    elif name == "sfx":
        if need(1) and args[0] not in SFX:
            errors.append(f"{lineno}: unknown sfx '{args[0]}'")
    elif name == "fx":
        if need(1):
            if args[0] not in FX:
                errors.append(f"{lineno}: unknown fx '{args[0]}'")
            if len(args) > 1:
                chk_char(args[1])
    elif name in ("pause", "wait"):
        name = "pause"
        if need(1):
            try:
                v = float(args[0])
                if not 0.1 <= v <= 6:
                    errors.append(f"{lineno}: pause out of range")
            except ValueError:
                errors.append(f"{lineno}: bad pause")
    elif name == "music":
        if need(1) and args[0] not in MUSIC:
            errors.append(f"{lineno}: unknown music '{args[0]}'")
    elif name == "memory":
        if need(1) and args[0] not in ("on", "off"):
            errors.append(f"{lineno}: memory on/off")
    elif name == "countdown":
        pass
    elif name == "scene":
        if need(1) and args[0] not in BACKDROPS:
            errors.append(f"{lineno}: unknown backdrop '{args[0]}'")
        if kw.get("mood", "day") not in MOODS:
            errors.append(f"{lineno}: unknown mood '{kw.get('mood')}'")
    elif name == "puppet":
        if need(3):
            if args[1] not in PUPPETS:
                errors.append(f"{lineno}: unknown puppet kind '{args[1]}'")
            chk_x(args[2])
        if kw.get("facing", "right") not in ("left", "right"):
            errors.append(f"{lineno}: facing must be left/right")
        if kw.get("y", "ground") not in ("ground", "high", "water", "back"):
            errors.append(f"{lineno}: puppet y must be ground/high/water/back")
    elif name == "pmove":
        if need(2):
            chk_x(args[1])
        if kw.get("speed", "walk") not in ("walk", "run", "slow"):
            errors.append(f"{lineno}: speed must be walk/run/slow")
    elif name == "pact":
        if need(2) and args[1] not in PACTS:
            errors.append(f"{lineno}: unknown puppet action '{args[1]}'")
    elif name == "pface":
        if need(2) and args[1] not in ("left", "right"):
            errors.append(f"{lineno}: pface left/right")
    elif name == "pexit":
        if need(1) and len(args) > 1 and args[1] not in ("left", "right"):
            errors.append(f"{lineno}: pexit left/right")
    elif name == "pfx":
        if need(1) and args[0] not in PFX:
            errors.append(f"{lineno}: unknown pfx '{args[0]}'")
    elif name == "mood":
        if need(1) and args[0] not in MOODS:
            errors.append(f"{lineno}: unknown mood '{args[0]}'")
    elif name == "reveal":
        need(1)
    elif name == "pose":
        if need(2):
            chk_char(args[0])
            if args[1] not in POSTURES:
                errors.append(f"{lineno}: unknown posture '{args[1]}' ({' '.join(POSTURES)})")
    else:
        errors.append(f"{lineno}: unknown directive @{name}")
    return Directive(name, args, kw, lineno)


def parse(path):
    errors = []
    header = {}
    segments = []
    cur = None
    with open(path, encoding="utf-8") as f:
        lines = f.read().splitlines()
    for i, raw in enumerate(lines, 1):
        s = raw.strip()
        if not s or s.startswith("#"):
            continue
        if s.startswith("==="):
            body = s[3:].strip()
            typ, _, rest = body.partition("|")
            typ = typ.strip()
            if typ not in SEG_TYPES:
                errors.append(f"{i}: unknown segment type {typ}")
                continue
            try:
                params = _split_params(rest)
            except ScriptError as e:
                errors.append(f"{i}: {e}")
                params = {}
            cur = Segment(typ, params, lineno=i)
            segments.append(cur)
            continue
        if cur is None:
            m = re.match(r'^([A-Z_]+):\s*(.*)$', s)
            if not m or m.group(1) not in HEADER_KEYS + OPTIONAL_HEADER:
                errors.append(f"{i}: bad header line: {s[:60]}")
                continue
            header[m.group(1)] = m.group(2).strip()
            if m.group(1) == "SEASON" and header["SEASON"].isdigit():
                header.setdefault("SERIES", str(10 + int(header["SEASON"])))
            elif m.group(1) == "THUMB_CHAR":
                header["THUMB_CHAR"] = cid(header["THUMB_CHAR"])
            continue
        if s.startswith("@"):
            d = parse_directive(s, i, errors)
            cur.items.append(d)
            continue
        m = re.match(r'^(Q|A|B|C|ANSWER|WHY|TEXT|POINT|STEP|TALK):\s*(.+)$', s)
        if m:
            k, v = m.groups()
            if k == "STEP":
                parts = [x.strip() for x in v.split("|")]
                if len(parts) < 2:
                    errors.append(f"{i}: STEP needs 'slot | text [| icon]'")
                else:
                    cur.steps[parts[0]] = (parts[1], parts[2] if len(parts) > 2 else None)
                continue
            if k == "TALK":
                cur.talk.append(v)
                continue
            if cur.type == "QUIZ":
                if k == "Q":
                    cur.quiz.append({"Q": v})
                elif cur.quiz:
                    cur.quiz[-1][k] = v
                else:
                    errors.append(f"{i}: QUIZ field before Q")
            elif k == "POINT":
                cur.points.append(v)
            else:
                cur.fields[k] = v
            continue
        ln = parse_line(s, i, errors)
        if ln:
            cur.items.append(ln)
    ep = Episode(header, segments, path)
    errors += check(ep)
    return ep, errors


def check(ep):
    errors = []
    for k in HEADER_KEYS:
        if k not in ep.header:
            errors.append(f"header: missing {k}")
    h = ep.header
    if h.get("THUMB_CHAR", "gigi") not in CHAR_IDS:
        errors.append("header: THUMB_CHAR unknown")
    if h.get("THUMB_EMOTION", "happy") not in EMOTIONS:
        errors.append("header: THUMB_EMOTION unknown")
    if h.get("THUMB_PROP", "none") not in PROPS + ["none"]:
        errors.append("header: THUMB_PROP unknown")
    if h.get("THUMB_SETTING", "meadow") not in SETTINGS:
        errors.append("header: THUMB_SETTING unknown")
    types = [s.type for s in ep.segments]
    series = int(h.get("SERIES", "1") or 1)
    if series == 1:
        required = ["COLD_OPEN", "TITLE", "MANTRA", "SEED", "QUIZ", "MISSION", "GROWNUPS", "TEASER", "OUTRO"]
        for nt in ("VERSE", "PARABLE", "DIAGRAM", "PRAYER"):
            if nt in types:
                errors.append(f"structure: {nt} is only for Series 2 and later (add SERIES: 2 to the header)")
    elif series >= 11:
        # The five-season Virtue Valley: a virtue and character cartoon with the animal and fruit friends only,
        # like the first ten episodes. No Bible characters, Bible stories, scripture or prayer segments (those
        # belong to separate videos). Miss Olive's chalkboard (DIAGRAM) is allowed.
        required = ["COLD_OPEN", "TITLE", "MANTRA", "SEED", "QUIZ", "MISSION", "GROWNUPS", "TEASER", "OUTRO"]
        for nt in ("VERSE", "PARABLE", "PRAYER"):
            if nt in types:
                errors.append(f"structure: {nt} is not used in Virtue Valley seasons (no Bible segments)")
        if types.count("DIAGRAM") > 2:
            errors.append(f"structure: at most two DIAGRAM segments (found {types.count('DIAGRAM')})")
        for seg in ep.segments:
            for it in seg.items:
                txt = getattr(it, "text", None) or ""
                m = FAITH_WORDS.search(txt)
                if m:
                    errors.append(f"{it.lineno}: '{m.group(0)}' — Virtue Valley seasons keep to virtues and "
                                  "character, with no Bible or faith references")
            extra = [str(v) for v in seg.fields.values()] + [str(p) for p in seg.points] + [str(t) for t in seg.talk]
            extra += [str(v) for q in seg.quiz for v in (q.values() if isinstance(q, dict) else [q])]
            extra += [str(v) for v in seg.steps.values()] + [str(v) for v in seg.params.values()]
            for v in extra:
                m = FAITH_WORDS.search(v)
                if m:
                    errors.append(f"{seg.type} (line {seg.lineno}): '{m.group(0)}' — no Bible or faith references")
    else:
        required = ["COLD_OPEN", "TITLE", "VERSE", "PARABLE", "PRAYER", "SEED", "QUIZ", "MISSION", "GROWNUPS",
                    "TEASER", "OUTRO"]
        if types.count("MANTRA") > 1:
            errors.append("structure: at most one MANTRA")
        if not 1 <= types.count("DIAGRAM") <= 2:
            errors.append(f"structure: need one or two DIAGRAM segments (found {types.count('DIAGRAM')})")
    for req in required:
        if types.count(req) != 1:
            errors.append(f"structure: need exactly one {req} (found {types.count(req)})")
    if types.count("QUESTION") != 2:
        errors.append(f"structure: need exactly two QUESTION segments (found {types.count('QUESTION')})")
    if types and types[0] != "COLD_OPEN":
        errors.append("structure: first segment must be COLD_OPEN")
    if types and types[-1] != "OUTRO":
        errors.append("structure: last segment must be OUTRO")
    for seg in ep.segments:
        p = seg.params
        tag = f"segment {seg.type}@{seg.lineno}"
        if seg.type in ("COLD_OPEN", "STORY", "TEASER"):
            if p.get("setting") not in SETTINGS:
                errors.append(f"{tag}: setting missing/unknown ({p.get('setting')})")
        if "time" in p and p["time"] not in TIMES:
            errors.append(f"{tag}: bad time {p['time']}")
        if "weather" in p and p["weather"] not in WEATHERS:
            errors.append(f"{tag}: bad weather {p['weather']}")
        if "music" in p and p["music"] not in MUSIC:
            errors.append(f"{tag}: bad music {p['music']}")
        if "bridge" in p and p["bridge"] not in BRIDGES:
            errors.append(f"{tag}: bad bridge {p['bridge']}")
        if seg.type in ("TITLE", "OUTRO") and seg.items:
            errors.append(f"{tag}: must be empty")
        if seg.type == "QUESTION":
            for k in ("Q", "A", "B"):
                if k not in seg.fields:
                    errors.append(f"{tag}: missing {k}:")
            if sum(1 for it in seg.items if it.kind == "dir" and it.name == "countdown") != 1:
                errors.append(f"{tag}: needs exactly one @countdown")
            if p.get("kind", "choice") not in ("choice", "predict", "think", "spot"):
                errors.append(f"{tag}: bad kind")
        if seg.type == "QUIZ":
            if len(seg.quiz) != 3:
                errors.append(f"{tag}: needs 3 questions (found {len(seg.quiz)})")
            for q in seg.quiz:
                for k in ("Q", "A", "B", "C", "ANSWER", "WHY"):
                    if k not in q:
                        errors.append(f"{tag}: quiz question missing {k}")
                if q.get("ANSWER") not in ("A", "B", "C"):
                    errors.append(f"{tag}: ANSWER must be A/B/C")
        if seg.type == "MISSION" and "TEXT" not in seg.fields:
            errors.append(f"{tag}: missing TEXT:")
        if seg.type == "GROWNUPS":
            if not seg.points:
                errors.append(f"{tag}: needs POINT: lines")
        if seg.type == "VERSE":
            ref = p.get("ref")
            txt = seg.fields.get("TEXT")
            if not ref or not txt:
                errors.append(f"{tag}: needs ref= and TEXT:")
            else:
                import bible
                err = bible.check_excerpt(ref, txt)
                if err:
                    errors.append(f"{tag}: {err}")
                if len(txt.split()) > 30:
                    errors.append(f"{tag}: memory verse too long ({len(txt.split())} words, max 30)")
            for it in seg.items:
                if it.kind == "line" and it.speaker not in ("NARRATOR", "bo", "clover", "applewood", "olive"):
                    errors.append(f"{it.lineno}: VERSE intro lines are spoken by BO, CLOVER, APPLEWOOD or NARRATOR")
        if seg.type == "PARABLE":
            if not p.get("title") or not p.get("ref"):
                errors.append(f"{tag}: needs title= and ref=")
            if p.get("mood", "day") not in MOODS:
                errors.append(f"{tag}: bad mood")
            ids = set()
            if not any(it.kind == "dir" and it.name == "scene" for it in seg.items[:3]):
                errors.append(f"{tag}: start with @scene <backdrop>")
            for it in seg.items:
                if it.kind == "dir":
                    if it.name == "puppet" and len(it.args) >= 2:
                        ids.add(it.args[0])
                    elif it.name in ("pmove", "pact", "pface", "pexit") and it.args and it.args[0] not in ids:
                        errors.append(f"{it.lineno}: puppet '{it.args[0]}' not placed with @puppet")
                    elif it.name in ("cast", "enter", "exit", "move", "run", "prop"):
                        errors.append(f"{it.lineno}: @{it.name} is not used in PARABLE (use @puppet / @pmove)")
                    elif it.name == "pfx" and it.args and it.args[0] in ("glow", "unglow"):
                        if len(it.args) < 2 or it.args[1] not in ids:
                            errors.append(f"{it.lineno}: @pfx {it.args[0]} needs a placed puppet id")
                elif it.speaker in ("HOST",):
                    errors.append(f"{it.lineno}: HOST not allowed in PARABLE")
        if seg.type == "DIAGRAM":
            kind = p.get("kind")
            if kind not in DIAGRAM_SLOTS:
                errors.append(f"{tag}: kind must be one of {', '.join(DIAGRAM_SLOTS)}")
            else:
                slots = DIAGRAM_SLOTS[kind]
                for k, (txt, icon) in seg.steps.items():
                    if k not in slots:
                        errors.append(f"{tag}: slot '{k}' not valid for kind={kind} ({' '.join(slots)})")
                    if icon and icon not in ICONS:
                        errors.append(f"{tag}: unknown icon '{icon}'")
                    if len(txt) > 34:
                        errors.append(f"{tag}: STEP text too long ({len(txt)} chars, max 34): {txt}")
                if kind == "path" and not {"left", "right"} <= set(seg.steps):
                    errors.append(f"{tag}: path needs STEP left and STEP right")
                if kind == "seeds" and set(seg.steps) != set(slots):
                    errors.append(f"{tag}: seeds needs s1, s2 and s3")
                if kind == "chart" and not ({"is1", "not1"} <= set(seg.steps)):
                    errors.append(f"{tag}: chart needs at least is1 and not1")
                for it in seg.items:
                    if it.kind == "dir" and it.name == "reveal" and it.args and it.args[0] not in seg.steps:
                        errors.append(f"{it.lineno}: @reveal {it.args[0]}: no such STEP")
            if not p.get("title"):
                errors.append(f"{tag}: needs title=")
        if seg.type == "PRAYER":
            if not any(it.kind == "line" for it in seg.items):
                errors.append(f"{tag}: needs prayer lines")
        if seg.type == "SEED" and 1 < series < 11 and seg.params.get("setting", "vine_arbor") != "vine_arbor":
            errors.append(f"{tag}: Series 2 reward scene is at the vine_arbor")
        if seg.type == "SEED" and series >= 11 and seg.params.get("setting", "virtue_tree") != "virtue_tree":
            errors.append(f"{tag}: the Season reward scene is at the virtue_tree")
        # on-stage check
        if seg.type in ("COLD_OPEN", "STORY", "TEASER", "SEED"):
            onstage = set()
            for it in seg.items:
                if it.kind == "dir":
                    if it.name in ("cast", "enter") and it.args:
                        onstage.add(it.args[0])
                    elif it.name == "exit" and it.args:
                        onstage.discard(it.args[0])
                else:
                    if it.speaker == "HOST":
                        errors.append(f"{it.lineno}: HOST only allowed in GROWNUPS")
                    if it.speaker not in ("NARRATOR", "ALL", "HOST") and it.speaker not in onstage:
                        errors.append(f"{it.lineno}: {it.speaker} speaks but is not on stage")
                    if it.speaker == "ALL" and not (onstage & set(KIDS_S)):
                        errors.append(f"{it.lineno}: ALL speaks but no young friends on stage")
    return errors


def spoken_lines(seg):
    return [it for it in seg.items if it.kind == "line"]


def estimate(ep, wps=2.45):  # calibrated against real TTS output
    """Rough duration estimate per segment (seconds) for validation."""
    out = []
    for seg in ep.segments:
        words = sum(len(l.text.split()) for l in spoken_lines(seg))
        nlines = len(spoken_lines(seg))
        pauses = sum(float(d.args[0]) for d in seg.items if d.kind == "dir" and d.name == "pause" and d.args)
        t = words / wps + nlines * 0.3 + pauses
        if seg.type == "TITLE":
            t = 14
        elif seg.type == "OUTRO":
            t = 18
        elif seg.type == "MANTRA":
            mw = len(ep.header.get("MANTRA", "").split())
            t += 3 * (mw / wps) + 14
        elif seg.type == "QUESTION":
            qw = sum(len(seg.fields.get(k, "").split()) for k in "QABC")
            t += int(seg.params.get("seconds", 5)) + 3
        elif seg.type == "QUIZ":
            for q in seg.quiz:
                qw = sum(len(q.get(k, "").split()) for k in ("Q", "A", "B", "C", "WHY")) + 10
                t += qw / wps + 5 + 3
        elif seg.type == "MISSION":
            t += 3
        elif seg.type == "GROWNUPS":
            t += 3
        elif seg.type == "SEED":
            t += 5
        elif seg.type == "VERSE":
            vw = len(seg.fields.get("TEXT", "").split())
            t += 4 * vw / (wps * 0.9) + 24
        elif seg.type == "PARABLE":
            t += 5
        elif seg.type == "DIAGRAM":
            t += 3 + 0.6 * len(seg.steps)
        elif seg.type == "PRAYER":
            t += 5
        if seg.params.get("chapter"):
            t += 3
        out.append((seg, words, t))
    return out
