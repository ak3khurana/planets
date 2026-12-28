"""Compile a parsed episode + TTS into a frame-accurate production timeline."""
import math
import re
from dataclasses import dataclass, field

import numpy as np

import tts
from script import KIDS, spoken_lines

FPS = 24
GAP_SAME = 0.22
GAP_CHANGE = 0.34
LEAD = 0.55
TAIL = 0.5
CHAPTER_LEAD = 2.0
NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"]

VIRTUE_COLORS = ["#ffc83d", "#3d8bff", "#ff6fa8", "#4cd07d", "#ff8a2b", "#3ed6e0", "#9b6bff", "#ff4d4d", "#9be04a", "#dde8ff"]

DIR_COST = {"enter": 0.7, "exit": 0.35, "move": 0.3, "run": 0.2, "sfx": 0.08, "caption": 0.1}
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
    music: list = field(default_factory=list)      # (t, cue)
    chapter: tuple = None
    card: dict = field(default_factory=dict)
    index: int = 0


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
    return kids


def mix_chorus(clips):
    n = max(len(c.audio) for c in clips) + int(0.08 * tts.SR)
    out = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(1)
    for i, c in enumerate(clips):
        off = int(rng.uniform(0, 0.06) * tts.SR)
        out[off:off + len(c.audio)] += c.audio * (0.9 / math.sqrt(len(clips)) * 1.4)
    words = clips[0].words
    peak = np.abs(out).max() or 1
    out = out / peak * 0.9
    return tts.Clip(out, words)


# ------------------------------------------------ like & subscribe (spoken by the cast, aimed at grown-ups)
CTA_CAST = {1: ("gigi", "benny"), 2: ("ruby", "shelly"), 3: ("benny", "shelly"), 4: ("cody", "gigi"),
            5: ("benny", "brij"), 6: ("cody", "benny"), 7: ("brij", "gigi"), 8: ("shelly", "ruby"),
            9: ("ruby", "cody"), 10: ("gigi", "benny")}
CTA_START = "Hi friends! If you love Virtue Valley, ask a grown-up to tap LIKE... and SUBSCRIBE! Then you'll never miss a Virtue Fruit!"
CTA_START_B = "Yay! Tap, tap, hooray!"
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


def compile_episode(ep, onstage_lookup=None):
    num = int(ep.header["EPISODE"])
    synth = Synth()
    mantra = ep.header["MANTRA"]
    title = ep.header["TITLE"]

    # ------------------------------------------------ pass 1: register every utterance
    def reg_line(l, onstage=None):
        if l.speaker == "ALL":
            return [synth.add(l.text, k, l.emotion, l.delivery) for k in chorus_speakers(onstage or KIDS)]
        return synth.add(l.text, l.speaker, l.emotion, l.delivery)

    auto = {}
    auto["title"] = synth.add(f"Virtue Valley! Episode {NUM[num]}: {title}.", "NARRATOR", "excited")
    auto["say_with_me"] = synth.add("Say it with me!", "NARRATOR", "excited")
    auto["mantra_n"] = synth.add(mantra, "NARRATOR", "happy")
    auto["your_turn"] = synth.add("Now YOU say it!", "NARRATOR", "excited")
    auto["all_together"] = synth.add("One more time, all together!", "NARRATOR", "excited")
    auto["mantra_all"] = [synth.add(mantra, k, "joyful") for k in KIDS]
    auto["wonderful"] = synth.add("Wonderful!", "NARRATOR", "joyful")
    auto["quiz_intro"] = synth.add("Quiz time! Let's see what you remember!", "NARRATOR", "excited")
    auto["quiz_outro"] = synth.add("Amazing remembering! You're a Virtue Valley superstar!", "NARRATOR", "joyful")
    if num < 10:
        auto["outro1"] = synth.add("That's all for today in Virtue Valley. Remember...", "NARRATOR", "happy")
        auto["outro2"] = synth.add("See you next time, little hearts!", "NARRATOR", "joyful")
    else:
        auto["outro1"] = synth.add("Thank you for growing with us in Virtue Valley. Remember...", "NARRATOR", "loving")
        auto["outro2"] = synth.add("The valley is always here for you. Goodbye, little hearts!", "NARRATOR", "loving")
    auto["bye"] = [synth.add("Bye-bye!", k, "joyful") for k in KIDS]
    cta_a, cta_b = CTA_CAST.get(num, ("gigi", "benny"))
    auto["cta1"] = synth.add(CTA_START, cta_a, "excited")
    auto["cta1b"] = synth.add(CTA_START_B, cta_b, "joyful")
    cta_end_text = CTA_END_10 if num == 10 else CTA_END
    auto["cta2"] = synth.add(cta_end_text, cta_b, "joyful")
    auto["cta2b"] = synth.add(CTA_END_B, cta_a, "joyful")

    onstage_by_seg = []
    for seg in ep.segments:
        onstage = set()
        for it in seg.items:
            if it.kind == "dir" and it.name in ("cast", "enter") and it.args:
                onstage.add(it.args[0])
        onstage_by_seg.append(onstage)
        for l in spoken_lines(seg):
            reg_line(l, onstage)
        if seg.type == "QUESTION":
            f = seg.fields
            opts = f"A: {f['A']}. B: {f['B']}." + (f" Or C: {f['C']}." if "C" in f else "")
            if "C" not in f:
                opts = f"A: {f['A']}. Or B: {f['B']}."
            seg.fields["_opts"] = synth.add(opts, "NARRATOR", "happy")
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
            return mix_chorus([synth.get(k) for k in key])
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
    for seg in ep.segments:
        if seg.type == "OUTRO":
            segs.append(AutoSeg("CTA", {"pos": "end"}))
        segs.append(seg)
        if seg.type == "COLD_OPEN":
            segs.append(AutoSeg("CTA", {"pos": "start"}))
    seen_title = False
    recap_done = False
    for si, seg in enumerate(segs):
        p = dict(seg.params)
        plan = SegPlan(type=seg.type, start=snap(T), end=0, params=p, seg=seg, index=si)
        t = plan.start
        if seg.type in ("COLD_OPEN", "STORY", "SEED", "TEASER"):
            if seg.type == "SEED":
                p["setting"] = "virtue_tree"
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
                chapters.append((plan.start, "The Virtue Fruit"))
            elif seg.type == "TEASER":
                chapters.append((plan.start, "Next Time"))
            if seg.type == "STORY" and seen_title:
                recap_done = True
            t += LEAD
            last_spk = None
            onstage = set()
            for it in seg.items:
                if it.kind == "dir":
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
                        t += DIR_COST["sfx"]
                    elif it.name == "music":
                        plan.music.append((t, it.args[0]))
                    elif it.name == "fx":
                        t += FX_COST.get(it.args[0], 0.2)
                        if it.args[0] == "seed_glow":
                            plan.sfx.append((t - FX_COST["seed_glow"] + 0.4, "magic"))
                        if it.args[0] == "golden_blossom":
                            plan.sfx.append((t - FX_COST["golden_blossom"] + 0.2, "tada"))
                    else:
                        t += DIR_COST.get(it.name, 0.0)
                else:
                    gap = GAP_SAME if it.speaker == last_spk else GAP_CHANGE
                    if last_spk is not None:
                        t += gap
                    if it.speaker == "ALL":
                        keys = [synth.add(it.text, k, it.emotion, it.delivery) for k in chorus_speakers(onstage)]
                        clip = clip_of(keys)
                        actors = [k for k in KIDS if k in onstage]
                    else:
                        clip = synth.get(synth.add(it.text, it.speaker, it.emotion, it.delivery))
                        actors = [] if it.speaker in ("NARRATOR", "HOST") else [it.speaker]
                    t = add_line(plan, t, it.speaker, it.text, clip, it, actors)
                    last_spk = it.speaker
            t += TAIL
            prev_scene = plan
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
            t = add_line(plan, t, spk, cta_end_text if end else CTA_START, main, actors=[spk]) + 0.35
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
            add_line(plan, t + 6.2, "NARRATOR", f"Virtue Valley! Episode {NUM[num].title()}: {title}.", c)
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
                        plan.sfx.append((t + k, "tick"))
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
            chapters.append((plan.start, "What Would You Do?" if p.get("kind", "choice") == "choice" else "Think About It!"))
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
            plan.sfx += [(t + k * mc.duration / 4, "tick") for k in range(4)]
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
                    plan.sfx.append((t + k, "tick"))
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
            t = add_line(plan, t, "NARRATOR", o1 and ("That's all for today in Virtue Valley. Remember..." if num < 10 else "Thank you for growing with us in Virtue Valley. Remember..."), o1) + 0.3
            mc = clip_of(auto["mantra_n"])
            plan.card["mantra_at"] = t
            t = add_line(plan, t, "NARRATOR", mantra, mc) + 0.4
            o2 = clip_of(auto["outro2"])
            t = add_line(plan, t, "NARRATOR", "See you next time, little hearts!" if num < 10 else "The valley is always here for you. Goodbye, little hearts!", o2) + 0.3
            bc = clip_of(auto["bye"])
            t = add_line(plan, t, "ALL", "Bye-bye!", bc, actors=list(KIDS)) + 3.5
        plan.end = snap(t + 0.4)
        if seg.type == "OUTRO":
            plan.music.append((plan.start, f"outro@{plan.end - plan.start:.3f}"))
        T = plan.end
        plans.append(plan)

    subs = build_subtitles(plans)
    return Plan(ep=ep, number=num, segments=plans, duration=T, chapters=chapters, subtitles=subs,
                virtue_color=VIRTUE_COLORS[num - 1])


SPEAKER_LABEL = {"NARRATOR": None, "HOST": None, "ALL": "Everyone", "bo": "Grandpa Bo", "clover": "Mama Clover",
                 "gigi": "Gigi", "shelly": "Shelly", "ruby": "Ruby", "benny": "Benny", "cody": "Cody", "brij": "Brij",
                 "applewood": "Mother Applewood"}


def build_subtitles(plans, max_chars=58):
    subs = []
    for plan in plans:
        for le in plan.lines:
            if not le.text or le.silent:
                continue
            words = le.text.split()
            chunks, cur = [], []
            for w in words:
                if cur and len(" ".join(cur + [w])) > max_chars:
                    chunks.append(cur)
                    cur = [w]
                else:
                    cur.append(w)
                    if w.endswith((".", "!", "?")) and len(" ".join(cur)) > max_chars * 0.55:
                        chunks.append(cur)
                        cur = []
            if cur:
                chunks.append(cur)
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
                subs.append((s, max(e, s + 0.6), le.speaker, " ".join(ch), plan.type))
    return subs
