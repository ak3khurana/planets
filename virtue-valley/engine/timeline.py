"""Compile a parsed episode + TTS into a frame-accurate production timeline."""
import math
import os
import re
from dataclasses import dataclass, field

import numpy as np

import series
import tts
import script as _script
from script import KIDS, spoken_lines

FPS = 24
GAP_SAME = 0.27
GAP_CHANGE = 0.39
LEAD = 0.55
TAIL = 0.5
CHAPTER_LEAD = 2.0
NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
       "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"]

VIRTUE_COLORS = ["#ffc83d", "#3d8bff", "#ff6fa8", "#4cd07d", "#ff8a2b", "#3ed6e0", "#9b6bff", "#ff4d4d", "#9be04a", "#dde8ff"]

DIR_COST = {"enter": 0.7, "exit": 0.35, "move": 0.3, "run": 0.2, "sfx": 0.08, "caption": 0.1,
            "give": 0.4, "drop": 0.5, "roll": 1.3, "pose": 0.5}       # v2: pick-up reach and a visible fall
FX_COST = {"seed_glow": 3.4, "stone": 0.6, "stone_grow": 0.8, "stone_crumble": 1.8, "golden_blossom": 6.5,
           "timelapse": 3.0, "lightning": 0.45, "splash": 0.8, "sparkles": 0.6, "hearts": 0.6, "confetti": 0.9,
           "bloom": 1.3, "lanterns": 1.6, "ripple": 1.3, "leaves_fall": 0.9, "flash": 0.3, "screen_shake": 0.4,
           "spots": 0.5, "glow": 0.3}


def snap(t):
    return round(t * FPS) / FPS


@dataclass
class LineEv:
    start: float
    end: float
    speaker: str                 # NARRATOR / HOST / char id / ALL
    text: str
    clip: object                 # tts.Clip (mixed for ALL)
    env: np.ndarray
    mods: object = None          # script.Line
    actors: list = field(default_factory=list)   # characters whose mouths move
    silent: bool = False         # e.g. "your turn" mantra sweep
    rnd: object = None           # per-frame mouth roundness (viseme proxy)


@dataclass
class SegPlan:
    type: str
    start: float
    end: float
    params: dict
    seg: object = None
    lines: list = field(default_factory=list)
    events: list = field(default_factory=list)     # (t, Directive or tuple)
    sfx: list = field(default_factory=list)        # (t, name)
    ono_quiet: list = field(default_factory=list)  # times of sfx marked 'quiet' (no comic word)
    music: list = field(default_factory=list)      # (t, cue)
    chapter: tuple = None
    card: dict = field(default_factory=dict)
    index: int = 0
    reminders: list = field(default_factory=list)  # v2: small Like/Subscribe/Share pops (times)


@dataclass
class Plan:
    ep: object
    number: int
    segments: list
    duration: float
    chapters: list
    subtitles: list
    virtue_color: str


def _req_line(l):
    spk = l.speaker
    if spk == "ALL":
        return None
    return (l.text, spk if spk in ("NARRATOR", "HOST") else spk, l.emotion, l.delivery)


class Synth:
    """Collects TTS requests, synthesizes them in one batch, hands back clips."""

    def __init__(self):
        self.reqs = []
        self.index = {}
        self.clips = None

    def add(self, text, speaker, emotion=None, delivery=None):
        k = (text, speaker, emotion, delivery)
        if k not in self.index:
            self.index[k] = len(self.reqs)
            self.reqs.append(k)
        return k

    def run(self):
        self.clips = tts.synth_many(self.reqs)

    def get(self, k):
        return self.clips[self.index[k]]


def chorus_speakers(onstage):
    kids = [k for k in KIDS if k in onstage] or KIDS
    if tts.CBX:      # ENGINE 4: natural voices pace freely, so a smaller chorus (lead + 3) stays crisp
        lead = [CHORUS_LEAD] if CHORUS_LEAD in kids else []
        kids = (lead + [k for k in kids if k not in lead])[:4]
    return kids


SLEEPY = ("sleep", "nap", "doze")


def chorus_map(seg):
    """For every ALL line in a segment: the young friends on stage *and awake* when it is said.
    A friend asleep (or dozing) under the blanket keeps quiet; a tumble or any waking pose rejoins.
    Both passes use this, so the voices registered are exactly the voices laid out."""
    onstage, asleep, out = set(), set(), {}
    for it in seg.items:
        if it.kind == "dir" and it.args:
            n, who = it.name, it.args[0]
            if n in ("cast", "enter"):
                onstage.add(who)
                asleep.discard(who)
            elif n == "exit":
                onstage.discard(who)
                asleep.discard(who)
            elif n == "pose" and len(it.args) > 1:
                (asleep.add if it.args[1] in SLEEPY else asleep.discard)(who)
            elif n == "action" and len(it.args) > 1 and it.args[1] == "tumble":
                asleep.discard(who)          # a tumble lands them sitting up, awake
        elif it.kind == "line" and it.speaker == "ALL":
            awake = onstage - asleep
            out[id(it)] = awake if awake & set(KIDS) else onstage
    return out


CHORUS_LEAD = None     # v3: the episode's focus character leads the chorus, a little louder
CHOIR = list(KIDS)     # who voices the automatic chorus lines (mantra, verse, bye-bye)


def mix_chorus(clips, lead=None):
    n = max(len(c.audio) for c in clips) + int(0.08 * tts.SR)
    out = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(1)
    if tts.CBX and lead is not None and len(clips) > 1:
        # ENGINE 4: fit every voice to the lead's length so the chorus lands together
        import pedalboard as pb
        L = len(clips[lead].audio)
        fitted = []
        for i, c in enumerate(clips):
            r = len(c.audio) / L
            if i != lead and 0.7 < r < 1.4 and abs(r - 1) > 0.02:
                a = pb.time_stretch(c.audio[None, :], tts.SR, stretch_factor=r, high_quality=True)[0]
                c = tts.Clip(a.astype(np.float32), c.words)
            fitted.append(c)
        clips = fitted
        n = max(len(c.audio) for c in clips) + int(0.08 * tts.SR)
        out = np.zeros(n, dtype=np.float32)
    for i, c in enumerate(clips):
        if lead is None:
            off = int(rng.uniform(0, 0.06) * tts.SR)
            out[off:off + len(c.audio)] += c.audio * (0.9 / math.sqrt(len(clips)) * 1.4)
            continue
        # v3: a tight chorus (0-25 ms apart) around one clear lead voice, so the words stay crisp
        off = 0 if i == lead else int(rng.uniform(0.008, 0.025) * tts.SR)
        rms = np.sqrt(np.mean(c.audio ** 2)) + 1e-9
        g = (1.0 if i == lead else 0.5) * 0.1 / rms
        out[off:off + len(c.audio)] += c.audio * g
    words = clips[lead].words if (tts.CBX and lead is not None) else clips[0].words
    peak = np.abs(out).max() or 1
    out = out / peak * 0.9
    return tts.Clip(out, words)


# ------------------------------------------------ Series 2+: memory verse helpers
_ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
_ORD = {"1": "First", "2": "Second", "3": "Third"}


def num_words(n):
    n = int(n)
    if n < 20:
        return _ONES[n]
    if n < 100:
        return _TENS[n // 10] + ("" if n % 10 == 0 else "-" + _ONES[n % 10])
    return _ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + num_words(n % 100))


def speak_ref(ref):
    """'1 Corinthians 13:4-5' -> 'First Corinthians, thirteen, four to five.'"""
    m = re.match(r"^\s*([123])?\s*([A-Za-z ]+?)\s+(\d+):(\d+)(?:\s*[-–]\s*(\d+))?\s*$", ref)
    if not m:
        return ref
    pre, book, ch, v0, v1 = m.groups()
    book = (_ORD[pre] + " " if pre else "") + book.strip()
    out = f"{book}, {num_words(ch)}, {num_words(v0)}"
    if v1:
        out += f" to {num_words(v1)}"
    return out + "."


STOP = set("a an the and or but of to in is are be for with as at by on it its he she his her him i me my we our you your "
           "that this so if not no do does".split())


def hide_sets(text):
    """Words to hide in the vanishing-word passes: (pass2 ~1/3 of the key words, pass3 most words)."""
    words = text.split()
    key = [i for i, w in enumerate(words) if re.sub(r"[^a-z]", "", w.lower()) not in STOP and len(re.sub(r"[^a-z]", "", w.lower())) > 2]
    p2 = set(key[1::3]) if len(key) > 2 else set(key[-1:])
    p3 = set(i for i in range(1, len(words)) if i % 4 != 0 or i in key) - {0}
    return sorted(p2), sorted(p3)


# ------------------------------------------------ like & subscribe (spoken by the cast, aimed at grown-ups)
CTA_CAST = {1: ("gigi", "benny"), 2: ("ruby", "shelly"), 3: ("benny", "shelly"), 4: ("cody", "gigi"),
            5: ("benny", "brij"), 6: ("cody", "benny"), 7: ("brij", "gigi"), 8: ("shelly", "ruby"),
            9: ("ruby", "cody"), 10: ("gigi", "benny")}
# v2: the first call to action comes after the first question, once viewers are into the story
CTA_START = "Are you enjoying the story? Ask a grown-up to tap LIKE... and SUBSCRIBE, so you never miss a Virtue Fruit!"
CTA_START_B = "Thank you, friends! Now, let's find out what happens!"
CTA_END = "Did you love today's story? Ask a grown-up to tap LIKE... and SUBSCRIBE, so we can grow together!"
CTA_END_10 = "Thank you for growing with us! Ask a grown-up to tap LIKE... and SUBSCRIBE, and share Virtue Valley with a friend!"
CTA_END_B = "See you soon, friends!"


class AutoSeg:
    """A segment the compiler adds on its own (no script items)."""

    def __init__(self, typ, params):
        self.type = typ
        self.params = params
        self.items = []
        self.fields = {}
        self.quiz = []


def _word_time(clip, word):
    for s, e, w in clip.words:
        if re.sub(r"[^A-Za-z]", "", w).upper().startswith(word):
            return s
    return None


def engine_v3(ep):
    """ENGINE: 3 in the script header (Episode 2 on): expressive voices, a speech-band duck in the
    music, and like/subscribe shown only as silent flashes (nobody says it)."""
    try:
        return int(str(ep.header.get("ENGINE", "0")).strip() or 0) >= 3
    except ValueError:
        return False


def engine_v4(ep):
    """ENGINE: 4 (the five-season plan): warm natural art grade, rolling hills, new voices."""
    try:
        return int(str(ep.header.get("ENGINE", "0")).strip() or 0) >= 4
    except ValueError:
        return False


def compile_episode(ep, onstage_lookup=None):
    series.set_active(ep.header.get("SERIES", 1))
    if series.ACTIVE >= 11:                       # five-season cast names in subtitles
        SPEAKER_LABEL.update(SPEAKER_LABEL_V4)
    V3 = engine_v3(ep)
    tts.EXPRESSIVE = V3
    # ENGINE 4: natural neural voices (Chatterbox). VV_CBX=0 falls back to the fast Kokoro voices
    # (tools/preview.py does so by default, for quick picture checks).
    tts.CBX = engine_v4(ep) and os.environ.get("VV_CBX", "1") != "0"
    global CHORUS_LEAD, KIDS, CHOIR
    CHORUS_LEAD = ep.header.get("THUMB_CHAR", "").strip() or None
    KIDS = list(_script.KIDS_S) if series.ACTIVE >= 11 else list(_script.KIDS)
    CHOIR = chorus_speakers(KIDS)
    SID = series.ACTIVE
    num = int(ep.header["EPISODE"])
    finale = series.finale(num)
    title_say = (f"Virtue Valley! Episode {NUM[num]}: {ep.header['TITLE']}." if SID == 1 else
                 f"Virtue Valley! {series.cfg()['title']}! Episode {NUM[num]}: {ep.header['TITLE']}.")
    synth = Synth()
    mantra = ep.header["MANTRA"]
    title = ep.header["TITLE"]

    # ------------------------------------------------ pass 1: register every utterance
    def reg_line(l, onstage=None):
        if l.speaker == "ALL":
            return [synth.add(l.text, k, l.emotion, l.delivery) for k in chorus_speakers(onstage or KIDS)]
        return synth.add(l.text, l.speaker, l.emotion, l.delivery)

    auto = {}
    auto["title"] = synth.add(title_say, "NARRATOR", "excited")
    auto["say_with_me"] = synth.add("Say it with me!", "NARRATOR", "excited")
    auto["mantra_n"] = synth.add(mantra, "NARRATOR", "happy")
    auto["your_turn"] = synth.add("Now YOU say it!", "NARRATOR", "excited")
    auto["all_together"] = synth.add("One more time, all together!", "NARRATOR", "excited")
    auto["mantra_all"] = [synth.add(mantra, k, "joyful") for k in CHOIR]
    auto["wonderful"] = synth.add("Wonderful!", "NARRATOR", "joyful")
    auto["quiz_intro"] = synth.add("Quiz time! Let's see what you remember!", "NARRATOR", "excited")
    auto["quiz_outro"] = synth.add("Amazing remembering! You're a Virtue Valley superstar!", "NARRATOR", "joyful")
    if not finale:
        auto["outro1"] = synth.add("That's all for today in Virtue Valley. Remember...", "NARRATOR", "happy")
        auto["outro2"] = synth.add("See you next time, little hearts!", "NARRATOR", "joyful")
    else:
        auto["outro1"] = synth.add("Thank you for growing with us in Virtue Valley. Remember...", "NARRATOR", "loving")
        auto["outro2"] = synth.add("The valley is always here for you. Goodbye, little hearts!", "NARRATOR", "loving")
    auto["bye"] = [synth.add("Bye-bye!", k, "joyful") for k in CHOIR]
    if 1 < SID < 11:      # memory-verse helper lines (Series 2 only; the seasons have no verses)
        auto["v_together"] = synth.add("Now let's say it together!", "NARRATOR", "excited")
        auto["v_hide1"] = synth.add("Uh-oh! Some words are hiding! Can you still say it?", "NARRATOR", "excited")
        auto["v_hide2"] = synth.add("Now most of the words are hiding! You can do it!", "NARRATOR", "excited")
        auto["v_where"] = synth.add("And where is it in the Bible?", "NARRATOR", "happy")
        auto["v_well"] = synth.add("Wonderful! Now God's Word is hiding in your heart!", "NARRATOR", "joyful")
        auto["p_title"] = synth.add("Story time! A story from the Bible.", "NARRATOR", "happy")
    cta_a, cta_b = CTA_CAST.get(num, ("gigi", "benny"))
    cta_start = series.cfg()["cta_start"]
    cta_end_text = CTA_END_10 if finale else CTA_END
    if not V3:
        auto["cta1"] = synth.add(cta_start, cta_a, "excited")
        auto["cta1b"] = synth.add(CTA_START_B, cta_b, "joyful")
        auto["cta2"] = synth.add(cta_end_text, cta_b, "joyful")
        auto["cta2b"] = synth.add(CTA_END_B, cta_a, "joyful")

    onstage_by_seg = []
    for seg in ep.segments:
        onstage = set()
        for it in seg.items:
            if it.kind == "dir" and it.name in ("cast", "enter") and it.args:
                onstage.add(it.args[0])
        onstage_by_seg.append(onstage)
        cmap = chorus_map(seg)
        for l in spoken_lines(seg):
            reg_line(l, cmap.get(id(l), onstage))
        if seg.type == "QUESTION":
            f = seg.fields
            opts = f"A: {f['A']}. B: {f['B']}." + (f" Or C: {f['C']}." if "C" in f else "")
            if "C" not in f:
                opts = f"A: {f['A']}. Or B: {f['B']}."
            seg.fields["_opts"] = synth.add(opts, "NARRATOR", "happy")
        if seg.type == "VERSE":
            vt = seg.fields["TEXT"]
            seg.fields["_read"] = synth.add(vt, "bo", "loving", "slow")
            seg.fields["_kids"] = [synth.add(vt, k, "happy") for k in CHOIR]
            seg.fields["_ref"] = synth.add(speak_ref(seg.params["ref"]), "NARRATOR", "happy")
            seg.fields["_refkid"] = [synth.add(speak_ref(seg.params["ref"]), k, "joyful") for k in CHOIR]
        if seg.type == "QUIZ":
            for i, q in enumerate(seg.quiz):
                q["_q"] = synth.add(f"Question {NUM[i + 1]}. {q['Q']}", "NARRATOR", "happy")
                q["_opts"] = synth.add(f"A: {q['A']}. B: {q['B']}. Or C: {q['C']}.", "NARRATOR", "happy")
                letter = q["ANSWER"]
                q["_ans"] = synth.add(f"It's {letter}! {q[letter]}.", "NARRATOR", "excited")
                q["_why"] = synth.add(q["WHY"], "NARRATOR", "happy")
    synth.run()

    def clip_of(key):
        if isinstance(key, list):
            lead = None
            if V3:
                spk = [k[1] for k in key]
                lead = spk.index(CHORUS_LEAD) if CHORUS_LEAD in spk else 0
            return mix_chorus([synth.get(k) for k in key], lead)
        return synth.get(key)

    # ------------------------------------------------ pass 2: lay out time
    T = 0.0
    plans = []
    chapters = []
    chapter_no = 0
    prev_scene = None

    def add_line(plan, t, speaker, text, clip, mods=None, actors=None, silent=False):
        env = tts.envelope(clip.audio, FPS)
        le = LineEv(start=t, end=t + clip.duration, speaker=speaker, text=text, clip=clip, env=env,
                    mods=mods, actors=actors or [], silent=silent, rnd=tts.mouth_round(clip.audio, FPS))
        plan.lines.append(le)
        return le.end

    segs = []
    cta_done = False
    for i, seg in enumerate(ep.segments):
        if seg.type == "OUTRO":
            segs.append(AutoSeg("CTA", {"pos": "end"}))
        segs.append(seg)
        if not V3 and not cta_done and (seg.type == "QUESTION" or (i >= 4 and seg.type == "STORY"
                                                         and not any(s2.type == "QUESTION" for s2 in ep.segments))):
            segs.append(AutoSeg("CTA", {"pos": "start"}))
            cta_done = True
    seen_title = False
    recap_done = False
    for si, seg in enumerate(segs):
        p = dict(seg.params)
        plan = SegPlan(type=seg.type, start=snap(T), end=0, params=p, seg=seg, index=si)
        t = plan.start
        if seg.type in ("COLD_OPEN", "STORY", "SEED", "TEASER"):
            if seg.type == "SEED":
                p["setting"] = series.cfg()["hub"]
                p.setdefault("time", "sunset")
            p.setdefault("time", "day")
            p.setdefault("weather", "clear")
            plan.music.append((t, p.get("music", "pastoral")))
            if p.get("chapter"):
                chapter_no += 1
                plan.chapter = (chapter_no, p["chapter"])
                chapters.append((plan.start, f"Chapter {chapter_no}: {p['chapter']}"))
                t += CHAPTER_LEAD
            elif seg.type == "STORY" and seen_title and not recap_done:
                chapters.append((plan.start, "The Virtue Tree"))
                p["recap"] = True
            elif seg.type == "SEED":
                chapters.append((plan.start, "The Virtue Fruit" if SID == 1 or SID >= 11 else "The Spirit Fruit"))
            elif seg.type == "TEASER":
                chapters.append((plan.start, "Next Time"))
            if seg.type == "STORY" and seen_title:
                recap_done = True
            t += LEAD
            last_spk = None
            onstage = set()
            spoke = False
            cmap = chorus_map(seg)
            for it in seg.items:
                if it.kind == "dir":
                    if not spoke and it.name in ("prop", "give", "pose") or (not spoke and it.name == "fx" and it.args[0] == "spots"):
                        it.kw["quiet"] = "1"       # set-dressing before the first line: no puff / pop / sit-down
                    if it.name in ("cast", "enter"):
                        onstage.add(it.args[0])
                    if it.name == "exit":
                        onstage.discard(it.args[0])
                    if it.name == "cast":
                        plan.events.append((plan.start, it))
                        continue
                    plan.events.append((t, it))
                    if it.name == "pause":
                        t += float(it.args[0])
                    elif it.name == "sfx":
                        plan.sfx.append((t, it.args[0]))
                        if "quiet" in it.args[1:]:
                            plan.ono_quiet.append(t)
                        t += DIR_COST["sfx"]
                    elif it.name == "music":
                        plan.music.append((t, it.args[0]))
                    elif it.name == "fx":
                        t += 0.0 if it.kw.get("quiet") else FX_COST.get(it.args[0], 0.2)
                        if it.args[0] == "seed_glow":
                            plan.sfx.append((t - FX_COST["seed_glow"] + 0.4, "magic"))
                        if it.args[0] == "golden_blossom":
                            plan.sfx.append((t - FX_COST["golden_blossom"] + 0.2, "tada"))
                    elif it.name == "pose" and it.kw.get("quiet"):
                        pass                       # already in that posture when the scene opens
                    elif it.name == "pose":
                        # a group sits / stands together: a small stagger, then one beat for the move
                        nxt = seg.items[seg.items.index(it) + 1] if it is not seg.items[-1] else None
                        more = nxt is not None and nxt.kind == "dir" and nxt.name == "pose"
                        t += 0.1 if more else DIR_COST["pose"]
                    else:
                        t += DIR_COST.get(it.name, 0.0)
                else:
                    spoke = True
                    gap = GAP_SAME if it.speaker == last_spk else GAP_CHANGE
                    if last_spk is not None:
                        t += gap
                    if it.speaker == "ALL":
                        awake = cmap.get(id(it), onstage)
                        keys = [synth.add(it.text, k, it.emotion, it.delivery) for k in chorus_speakers(awake)]
                        clip = clip_of(keys)
                        actors = [k for k in KIDS if k in awake]
                    else:
                        clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                        actors = [] if it.speaker in ("NARRATOR", "HOST") else [it.speaker]
                    t = add_line(plan, t, it.speaker, it.text, clip, it, actors)
                    last_spk = it.speaker
            t += TAIL
            prev_scene = plan
        elif seg.type == "CTA" and V3:
            # silent like & subscribe near the end: the friends wave, the hand taps LIKE then
            # SUBSCRIBE (pop, ding, sparkle), nobody speaks
            plan.music.append((t, "playful"))
            plan.sfx.append((t + 0.05, "whoosh"))
            plan.card["speaker"], plan.card["buddy"] = cta_b, cta_a
            plan.card["silent"] = True
            tl, ts = t + 1.5, t + 2.6
            plan.card["taps"] = {"like": tl, "sub": ts}
            plan.sfx += [(tl, "pop"), (ts, "ding"), (ts + 0.25, "sparkle")]
            t += 5.0
        elif seg.type == "CTA":
            end = p.get("pos") == "end"
            plan.music.append((t, "playful"))
            plan.sfx.append((t + 0.05, "whoosh"))
            plan.sfx.append((t + 0.4, "pop"))
            plan.sfx.append((t + 0.65, "pop"))
            plan.card["speaker"], plan.card["buddy"] = (cta_b, cta_a) if end else (cta_a, cta_b)
            t += 0.9
            main = clip_of(auto["cta2" if end else "cta1"])
            ls = t
            spk = cta_b if end else cta_a
            t = add_line(plan, t, spk, cta_end_text if end else cta_start, main, actors=[spk]) + 0.35
            tl = _word_time(main, "LIKE")
            ts = _word_time(main, "SUBSCRIBE")
            tl = ls + (tl if tl is not None else 1.5)
            ts = ls + (ts if ts is not None else 2.6)
            ts = max(ts, tl + 0.7)
            plan.card["taps"] = {"like": tl, "sub": ts}
            plan.sfx += [(tl, "pop"), (ts, "ding"), (ts + 0.25, "sparkle")]
            other = cta_a if end else cta_b
            t = add_line(plan, t, other, CTA_END_B if end else CTA_START_B,
                         clip_of(auto["cta2b" if end else "cta1b"]), actors=[other]) + 0.9
        elif seg.type == "TITLE":
            seen_title = True
            plan.music.append((t, "intro"))
            c = clip_of(auto["title"])
            add_line(plan, t + 6.2, "NARRATOR", title_say.replace(f"Episode {NUM[num]}", f"Episode {NUM[num].title()}"), c)
            t = max(t + 13.5, t + 6.2 + c.duration + 2.0)
            plan.sfx.append((plan.start + 0.2, "chime"))
            plan.sfx.append((plan.start + 5.8, "sparkle"))
        elif seg.type == "QUESTION":
            plan.music.append((t, "think"))
            plan.sfx.append((t, "pop"))
            t += 1.0
            plan.card["options_at"] = None
            last = None
            for it in seg.items:
                if it.kind == "dir" and it.name == "countdown":
                    t += 0.3
                    oc = synth.get(seg.fields["_opts"])
                    plan.card["options_at"] = t
                    t = add_line(plan, t, "NARRATOR", "", oc) + 0.4
                    secs = int(p.get("seconds", 5))
                    plan.card["countdown"] = (t, secs)
                    for k in range(secs):
                        plan.sfx.append((t + k, f"count{k}"))
                    plan.sfx.append((t + secs, "ding"))
                    t += secs + 0.6
                    last = None
                elif it.kind == "line":
                    if last:
                        t += GAP_CHANGE
                    clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                    t = add_line(plan, t, it.speaker, it.text, clip, it)
                    last = it.speaker
            t += 0.6
            chapters.append((plan.start, {"choice": "What Would You Do?", "predict": "What Will Happen Next?",
                                          "spot": "Can You Spot It?"}.get(p.get("kind", "choice"), "Think About It!")))
        elif seg.type == "VERSE":
            plan.music.append((t, p.get("music", "reverent")))
            chapters.append((plan.start, "Memory Verse"))
            vt = seg.fields["TEXT"]
            plan.card["verse"] = vt
            plan.card["ref"] = p["ref"]
            plan.sfx.append((t + 0.3, "page"))
            t += 1.6
            for it in seg.items:
                if it.kind == "line":
                    clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                    t = add_line(plan, t, it.speaker, it.text, clip, it, [it.speaker] if it.speaker != "NARRATOR" else []) + 0.35
            h2, h3 = hide_sets(vt)
            rc = synth.get(seg.fields["_read"])
            plan.card["read"] = (t, rc)
            t = add_line(plan, t, "bo", vt, rc, actors=["bo"], silent=True) + 0.7
            t = add_line(plan, t, "NARRATOR", "Now let's say it together!", clip_of(auto["v_together"])) + 0.3
            kc = clip_of(seg.fields["_kids"])
            plan.card["passes"] = []
            plan.card["passes"].append((t, kc, []))
            t = add_line(plan, t, "ALL", vt, kc, actors=list(KIDS), silent=True) + 0.6
            plan.sfx.append((t, "pop"))
            t = add_line(plan, t, "NARRATOR", "Uh-oh! Some words are hiding! Can you still say it?", clip_of(auto["v_hide1"])) + 0.5
            plan.card["passes"].append((t, kc, h2))
            t = add_line(plan, t, "ALL", vt, kc, actors=list(KIDS), silent=True) + 0.6
            plan.sfx.append((t, "pop"))
            t = add_line(plan, t, "NARRATOR", "Now most of the words are hiding! You can do it!", clip_of(auto["v_hide2"])) + 0.5
            plan.card["passes"].append((t, kc, h3))
            t = add_line(plan, t, "ALL", vt, kc, actors=list(KIDS), silent=True) + 0.6
            t = add_line(plan, t, "NARRATOR", "And where is it in the Bible?", clip_of(auto["v_where"])) + 0.3
            plan.card["ref_at"] = t
            plan.sfx.append((t, "chime"))
            t = add_line(plan, t, "ALL", speak_ref(p["ref"]), clip_of(seg.fields["_refkid"]), actors=list(KIDS)) + 0.5
            plan.card["done_at"] = t
            plan.sfx.append((t, "sparkle"))
            t = add_line(plan, t, "NARRATOR", "Wonderful! Now God's Word is hiding in your heart!", clip_of(auto["v_well"])) + 1.0
        elif seg.type == "PARABLE":
            plan.music.append((t, p.get("music", "parable")))
            chapters.append((plan.start, f"Bible Story: {p.get('title', '')}"))
            plan.card["title"] = p.get("title", "")
            plan.card["ref"] = p.get("ref", "")
            plan.card["mood"] = p.get("mood", "day")
            plan.sfx.append((t + 0.2, "whoosh"))
            plan.sfx.append((t + 0.9, "chime"))
            t += 3.4                                   # curtain rises on the title
            last_spk = None
            for it in seg.items:
                if it.kind == "dir":
                    plan.events.append((t, it))
                    nm = it.name
                    if nm == "pause":
                        t += float(it.args[0])
                    elif nm == "sfx":
                        plan.sfx.append((t, it.args[0]))
                        if "quiet" in it.args[1:]:
                            plan.ono_quiet.append(t)
                        t += 0.08
                    elif nm == "music":
                        plan.music.append((t, it.args[0]))
                    elif nm == "scene":
                        if any(e[1].name == "scene" for e in plan.events[:-1]):
                            plan.sfx.append((t, "whoosh"))
                            t += 1.1                   # curtain swish to the next scene
                    elif nm == "pfx":
                        fx = it.args[0]
                        if fx == "lightning":
                            plan.sfx.append((t, "thunder"))
                            t += 0.4
                        elif fx in ("rainbow", "dove"):
                            plan.sfx.append((t, "magic" if fx == "rainbow" else "whoosh"))
                            t += 1.2
                        elif fx == "storm_on":
                            plan.sfx.append((t, "wind"))
                            t += 0.4
                        elif fx == "glow":
                            plan.sfx.append((t, "sparkle"))
                            t += 0.5
                        elif fx == "hearts":
                            plan.sfx.append((t, "chime"))
                            t += 0.5
                        elif fx == "rain_on":
                            t += 0.3
                    elif nm == "pmove":
                        t += 0.25
                    elif nm in ("puppet", "pexit", "pact"):
                        t += 0.12
                else:
                    if last_spk is not None:
                        t += GAP_SAME if it.speaker == last_spk else GAP_CHANGE
                    if it.speaker == "ALL":
                        clip = clip_of([synth.add(it.text, k, it.emotion, it.delivery) for k in CHOIR])
                        actors = list(KIDS)
                    else:
                        clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                        actors = [] if it.speaker in ("NARRATOR", "HOST") else [it.speaker]
                    t = add_line(plan, t, it.speaker, it.text, clip, it, actors)
                    last_spk = it.speaker
            t += 1.4
        elif seg.type == "DIAGRAM":
            plan.music.append((t, p.get("music", "think")))
            chapters.append((plan.start, f"Picture It: {p.get('title', '')}"))
            plan.card["reveal"] = {}
            plan.sfx.append((t + 0.2, "whoosh"))
            t += 1.8
            last_spk = None
            for it in seg.items:
                if it.kind == "dir":
                    if it.name == "reveal" and it.args:
                        plan.card["reveal"][it.args[0]] = t
                        plan.sfx.append((t, "pop"))
                        t += 0.45
                    elif it.name == "pause":
                        t += float(it.args[0])
                    elif it.name == "sfx":
                        plan.sfx.append((t, it.args[0]))
                        if "quiet" in it.args[1:]:
                            plan.ono_quiet.append(t)
                else:
                    if last_spk is not None:
                        t += GAP_CHANGE
                    if it.speaker == "ALL":
                        clip = clip_of([synth.add(it.text, k, it.emotion, it.delivery) for k in CHOIR])
                        actors = list(KIDS)
                    else:
                        clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                        actors = [] if it.speaker in ("NARRATOR", "HOST") else [it.speaker]
                    t = add_line(plan, t, it.speaker, it.text, clip, it, actors)
                    last_spk = it.speaker
            missing = [k for k in seg.steps if k not in plan.card["reveal"]]
            for i, k in enumerate(missing):
                plan.card["reveal"][k] = t + 0.3 + 0.5 * i
                plan.sfx.append((t + 0.3 + 0.5 * i, "pop"))
            t += 0.5 * len(missing) + 1.6
        elif seg.type == "PRAYER":
            plan.music.append((t, p.get("music", "reverent")))
            chapters.append((plan.start, "Let's Pray"))
            plan.sfx.append((t + 0.4, "chime"))
            t += 2.2
            last_spk = None
            for it in seg.items:
                if it.kind == "dir":
                    if it.name == "pause":
                        t += float(it.args[0])
                    elif it.name == "sfx":
                        plan.sfx.append((t, it.args[0]))
                        if "quiet" in it.args[1:]:
                            plan.ono_quiet.append(t)
                    continue
                if last_spk is not None:
                    t += 0.5
                if it.speaker == "ALL":
                    clip = clip_of([synth.add(it.text, k, it.emotion, it.delivery) for k in CHOIR])
                    actors = list(KIDS)
                    plan.card["amen"] = t
                else:
                    clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                    actors = [] if it.speaker in ("NARRATOR", "HOST") else [it.speaker]
                t = add_line(plan, t, it.speaker, it.text, clip, it, actors)
                last_spk = it.speaker
            plan.sfx.append((t + 0.1, "sparkle"))
            t += 1.8
        elif seg.type == "MANTRA":
            plan.music.append((t, "warm"))
            chapters.append((plan.start, "Say It Together"))
            t += 0.8
            for it in seg.items:
                if it.kind == "line":
                    clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                    t = add_line(plan, t, it.speaker, it.text, clip, it) + 0.4
            t = add_line(plan, t, "NARRATOR", "Say it with me!", clip_of(auto["say_with_me"])) + 0.3
            mc = clip_of(auto["mantra_n"])
            plan.card["m1"] = (t, mc)
            t = add_line(plan, t, "NARRATOR", mantra, mc) + 0.4
            t = add_line(plan, t, "NARRATOR", "Now YOU say it!", clip_of(auto["your_turn"])) + 0.3
            plan.card["m2"] = (t, mc)
            plan.sfx += [(t + k * mc.duration / 4, "clap") for k in range(4)]
            t += mc.duration * 1.15 + 0.6
            t = add_line(plan, t, "NARRATOR", "One more time, all together!", clip_of(auto["all_together"])) + 0.3
            ac = clip_of(auto["mantra_all"])
            plan.card["m3"] = (t, ac)
            t = add_line(plan, t, "ALL", mantra, ac) + 0.3
            plan.sfx.append((t, "sparkle"))
            t = add_line(plan, t, "NARRATOR", "Wonderful!", clip_of(auto["wonderful"])) + 0.8
        elif seg.type == "QUIZ":
            plan.music.append((t, "think"))
            chapters.append((plan.start, "Quiz Time!"))
            plan.sfx.append((t, "drumroll"))
            t += 0.6
            t = add_line(plan, t, "NARRATOR", "Quiz time! Let's see what you remember!", clip_of(auto["quiz_intro"])) + 0.6
            plan.card["q"] = []
            for i, q in enumerate(seg.quiz):
                qd = {"start": t}
                plan.sfx.append((t, "whoosh"))
                t += 0.5
                t = add_line(plan, t, "NARRATOR", "", synth.get(q["_q"])) + 0.3
                qd["opts_at"] = t
                t = add_line(plan, t, "NARRATOR", "", synth.get(q["_opts"])) + 0.3
                qd["countdown"] = (t, 4)
                for k in range(4):
                    plan.sfx.append((t + k, f"count{k}"))
                t += 4.0
                qd["reveal"] = t
                plan.sfx.append((t, "ding"))
                t = add_line(plan, t + 0.2, "NARRATOR", "", synth.get(q["_ans"])) + 0.25
                t = add_line(plan, t, "NARRATOR", q["WHY"], synth.get(q["_why"])) + 0.6
                qd["end"] = t
                plan.card["q"].append(qd)
            t = add_line(plan, t, "NARRATOR", "Amazing remembering! You're a Virtue Valley superstar!", clip_of(auto["quiz_outro"])) + 0.8
            plan.sfx.append((t - 0.9, "tada"))
        elif seg.type in ("MISSION", "GROWNUPS"):
            plan.music.append((t, "playful" if seg.type == "MISSION" else "night"))
            chapters.append((plan.start, "Your Mission" if seg.type == "MISSION" else "Grown-Ups' Corner"))
            plan.sfx.append((t, "chime"))
            t += 1.4
            last = None
            for it in seg.items:
                if it.kind == "line":
                    if last:
                        t += 0.5
                    clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                    t = add_line(plan, t, it.speaker, it.text, clip, it)
                    last = it.speaker
            t += 1.2
        elif seg.type == "OUTRO":
            chapters.append((plan.start, "Goodbye!"))
            t += 1.2
            o1 = clip_of(auto["outro1"])
            t = add_line(plan, t, "NARRATOR", o1 and ("That's all for today in Virtue Valley. Remember..." if not finale else "Thank you for growing with us in Virtue Valley. Remember..."), o1) + 0.3
            mc = clip_of(auto["mantra_n"])
            plan.card["mantra_at"] = t
            t = add_line(plan, t, "NARRATOR", mantra, mc) + 0.4
            o2 = clip_of(auto["outro2"])
            t = add_line(plan, t, "NARRATOR", "See you next time, little hearts!" if not finale else "The valley is always here for you. Goodbye, little hearts!", o2) + 0.3
            bc = clip_of(auto["bye"])
            t = add_line(plan, t, "ALL", "Bye-bye!", bc, actors=list(KIDS)) + 3.5
        plan.end = snap(t + 0.4)
        if seg.type == "OUTRO":
            plan.music.append((plan.start, f"outro@{plan.end - plan.start:.3f}"))
        T = plan.end
        plans.append(plan)

    place_reminders(plans, V3)
    subs = build_subtitles(plans)
    return Plan(ep=ep, number=num, segments=plans, duration=T, chapters=chapters, subtitles=subs,
                virtue_color=series.color(num))


REMIND_FIRST, REMIND_EVERY = 200.0, 200.0


REMIND_FIRST_V3, REMIND_EVERY_V3 = 165.0, 180.0     # v3: about every three minutes, from ~2:45


def place_reminders(plans, v3=False):
    """Small Like/Subscribe/Share pops roughly every 3.5 minutes after the first full call to action,
    on a calm line inside a story scene: never in the climax scene, never on a tense or whispered line,
    never during the Virtue Fruit glow, clear of chapter cards and the closing call to action."""
    ctas = [p for p in plans if p.type == "CTA"]
    if not ctas:
        return
    t_from = ctas[0].end + REMIND_FIRST
    t_until = ctas[-1].start - 75.0
    every, win, gap = REMIND_EVERY, 80.0, 120.0
    if v3:                                     # no opening call to action: count from the start
        t_from, every, win, gap = REMIND_FIRST_V3, REMIND_EVERY_V3, 55.0, 140.0
        t_until = ctas[-1].start - 60.0
    tense_emo = {"scared", "guilty", "sad", "worried", "hurt", "angry", "embarrassed", "tired"}
    end_i = next((k for k, p in enumerate(plans) if p.type in ("MANTRA", "SEED")), len(plans))
    climax = next((p for p in reversed(plans[:end_i]) if p.type == "STORY"), None)
    cands = []
    for p in plans:
        if p.type == "QUIZ":                       # the bright quiz intro is a calm spot too
            cands.append((p.start + 3.0, p, False))
            continue
        if p.type not in ("STORY", "SEED") or p is climax:
            continue
        glow = min([te for te, it in p.events if getattr(it, "name", "") == "fx" and it.args and it.args[0] == "seed_glow"],
                   default=p.end)
        for le in p.lines:
            if p.start + 6.0 < le.start < min(p.end - 8.0, glow - 6.0):
                m = le.mods
                tense = m is not None and (m.emotion in tense_emo or m.delivery == "whisper")
                cands.append((le.start, p, tense))
    cands.sort(key=lambda x: x[0])
    target, last = t_from, -1e9
    for _ in range(40):
        opts = [(abs(tc - target) + (45.0 if tense else 0.0), tc, p) for tc, p, tense in cands
                if target - win <= tc <= target + win and tc <= t_until and tc - last >= gap]
        if not opts:
            later = [tc for tc, _, _ in cands if tc > target + win and tc <= t_until]
            if not later:
                break
            target = later[0]
            continue
        _, tc, p = min(opts, key=lambda o: o[0])
        p.reminders.append(tc)
        p.sfx.append((tc + 0.05, "sparkle"))
        last, target = tc, tc + every


SPEAKER_LABEL = {"NARRATOR": None, "HOST": None, "ALL": "Everyone", "bo": "Grandpa Bo", "clover": "Mama Clover",
                 "gigi": "Gigi", "shelly": "Shelly", "ruby": "Ruby", "benny": "Benny", "cody": "Cody", "brij": "Brij",
                 "applewood": "Mother Applewood"}
# the five-season cast names (SEASON: header)
SPEAKER_LABEL_V4 = dict(SPEAKER_LABEL, pip="Pip", olive="Miss Olive")   # the first-round names, plus the two new friends


def _sub_chunks(words, max_chars):
    """Split a line into the fewest subtitle chunks that fit, with balanced
    lengths, preferring breaks after punctuation and never stranding one word."""
    text = " ".join(words)
    if len(text) <= max_chars:
        return [words]
    n = math.ceil(len(text) / max_chars)
    m = len(words)
    best = None

    def cost(chunks):
        lens = [len(" ".join(c)) for c in chunks]
        if max(lens) > max_chars + 6:
            return 1e9
        c = (max(lens) - min(lens)) * 1.0
        for ch in chunks[:-1]:
            last = ch[-1]
            if last.endswith((".", "!", "?")):
                c -= 14
            elif last.endswith((",", ";", ":", "...", "…", "—")):
                c -= 7
        c += sum(40 for ch in chunks if len(ch) < 2)
        return c
    for nn in (n, n + 1):
        if nn > m:
            break
        if nn == 2:
            cands = [[words[:j], words[j:]] for j in range(1, m)]
        elif nn == 3:
            cands = [[words[:i], words[i:j], words[j:]] for i in range(1, m - 1) for j in range(i + 1, m)]
        else:
            per = math.ceil(m / nn)
            cands = [[words[k:k + per] for k in range(0, m, per)]]
        for cd in cands:
            cc = cost(cd)
            if best is None or cc < best[0]:
                best = (cc, cd)
        if best and best[0] < 1e8:
            break
    return best[1]


def build_subtitles(plans, max_chars=58):
    subs = []
    for plan in plans:
        for le in plan.lines:
            if not tts.strip_tags(le.text) or le.silent:
                continue
            words = tts.strip_tags(le.text).split()
            chunks = _sub_chunks(words, max_chars)
            total = sum(len(" ".join(c)) for c in chunks) or 1
            wt = le.clip.words if le.clip is not None else []
            t0 = le.start
            dur = le.end - le.start
            consumed = 0
            widx = 0
            for ci, ch in enumerate(chunks):
                n = len(ch)
                if wt and len(wt) >= widx + n and abs(len(wt) - len(words)) <= 2:
                    s = le.start + (wt[widx][0] if ci > 0 else 0)
                    e = le.start + (wt[widx + n][0] if ci < len(chunks) - 1 and widx + n < len(wt) else dur)
                else:
                    s = t0 + dur * consumed / total
                    e = t0 + dur * (consumed + len(" ".join(ch))) / total
                consumed += len(" ".join(ch))
                widx += n
                subs.append([s, max(e, s + 1.0), le.speaker, " ".join(ch), plan.type, id(le)])
    subs.sort(key=lambda x: x[0])
    # a line split in two: if the second half would flash by, show it a little earlier (taking time from the
    # first half where it has room), as broadcast captioners do
    for i in range(1, len(subs)):
        a, b = subs[i - 1], subs[i]
        if a[5] != b[5]:
            continue
        end_b = b[1]
        nxt = subs[i + 1][0] if i + 1 < len(subs) else end_b + 5
        room_b = max(end_b, min(nxt - 0.04, b[0] + 8)) - b[0]
        need_a, need_b = max(1.0, len(a[3]) / 21.0), max(1.0, len(b[3]) / 21.0)
        if room_b < need_b and b[0] - a[0] > need_a:
            nb = max(a[0] + need_a, b[0] - (need_b - room_b), b[0] - 0.8)
            a[1] = nb
            b[0] = nb
    # readability: at least ~1 s and <= ~21 chars/s where the gap allows; never overlap the next cue
    for i, sb in enumerate(subs):
        need = max(1.0, len(sb[3]) / 21.0)
        nxt = subs[i + 1][0] if i + 1 < len(subs) else sb[1] + 5
        sb[1] = max(sb[1], min(sb[0] + need, nxt - 0.04))
        sb[1] = min(sb[1], nxt - 0.04) if nxt > sb[0] + 0.3 else sb[1]
    return [tuple(x[:5]) for x in subs]
