"""The screenplay language (v2).

An episode script is a Python file that calls these functions in order. The
time cursor only moves forward on say() and wait(); everything else happens at
the current moment (use at= to offset). build.py compiles the event list.

    scene("living", cast={"grace": dict(x=300), "truth": dict(x=420)}, music="home", amb="rain")
    say("grace", "Truth! Come back!", mood="excited", act="reach")
    do("truth", "run", to=900)
    sfx("thunder_crack"); fx("lightning"); wait(0.8)
"""

EVENTS = []


def reset():
    EVENTS.clear()


def _e(**kw):
    EVENTS.append(kw)


def scene(set, cast=None, music=None, amb=None, light=None, trans="cut", cam=None, **state):  # noqa: A002
    """Start a scene on a set. cast: {who: x} or {who: dict(x=, z=0..1, face=+1/-1, mood=, hold=)}.
    trans: 'cut', 'whip', 'flash', 'iris', 'fade' (fade only for big chapter breaks)."""
    _e(type="scene", set=set, cast=cast or {}, music=music, amb=amb, light=light, trans=trans, cam=cam,
       state=state)


def say(who, text, mood=None, act=None, to=None, shot=None, gap=0.22, verse=None, lie=False, tts=None,
        react=None, card=None, cap=None, look=None):
    """A spoken line.
    act   gesture/action while speaking (e.g. 'point', 'cheer', 'think', 'jump').
    to    who the line is addressed to ('cam' = straight to the viewer).
    shot  camera for this line ('close', 'med', 'two:grace', 'wide', 'keep', ...).
    verse a Scripture reference: its KJV text is shown on screen while spoken.
    lie   this line is a lie: Truth the puppy growls and a LIE DETECTED stamp appears.
    react {who: mood} reactions of listeners. card: on-screen text card while speaking."""
    _e(type="say", who=who, text=text, mood=mood, act=act, to=to, shot=shot, gap=gap, verse=verse, lie=lie,
       tts=tts, react=react or {}, card=card, cap=cap, look=look)


def do(who, action, at=0.0, dur=None, **kw):
    """A body action that does not move the clock: jump, cheer, startle, laugh, nod, shake, wave, point,
    think, scared, hug_self, pray, gasp, bark, growl, sit, stand, spin, dance, roar, flee, glow, hold=..."""
    _e(type="do", who=who, action=action, at=at, dur=dur, kw=kw)


def walk(who, x, dur=None, z=None, at=0.0, run=False, face=None):
    _e(type="walk", who=who, x=x, z=z, dur=dur, at=at, run=run, face=face)


def enter(who, x, frm=None, dur=None, z=None, at=0.0, run=False, how="walk"):
    """Bring a character in. how='walk' (from frm or off-screen), 'pop' (sparkle), 'fly', 'fade'."""
    _e(type="enter", who=who, x=x, frm=frm, dur=dur, z=z, at=at, run=run, how=how)


def leave(who, to=None, dur=None, at=0.0, run=False, how="walk"):
    _e(type="leave", who=who, to=to, dur=dur, at=at, run=run, how=how)


def look(who, target, at=0.0):
    """Persistent look target for who: another character, 'cam', 'up', 'down', a number (x), or None."""
    _e(type="look", who=who, target=target, at=at)


def mood(at=0.0, **moods):
    _e(type="mood", moods=moods, at=at)


def shot(kind, at=0.0):
    """Camera override from now until the next shot() or line with shot=. kind e.g. 'wide', 'close:grace',
    'med:eternity', 'two:grace,eternity', 'group:a,b,c', 'set:x,y,zoom', 'push:who'. 'auto' resumes."""
    _e(type="shot", kind=kind, at=at)


def wait(sec):
    _e(type="wait", sec=sec)


def sfx(name, at=0.0, gain=1.0):
    _e(type="sfx", name=name, at=at, gain=gain)


def music(cue, at=0.0, gain=1.0):
    """Switch the music cue mid-scene (None = silence)."""
    _e(type="music", cue=cue, at=at, gain=gain)


def fx(name, at=0.0, **kw):
    """Timed visual effect: lightning, power_off, power_on, lamp_on, lamp_fail, sparks, burst, shake, flash,
    sparkle(x=), map_glow, portal, ..."""
    _e(type="fx", name=name, at=at, kw=kw)


def set(at=0.0, **state):  # noqa: A001
    _e(type="set", state=state, at=at)


def card(kind, at=0.0, **kw):
    """On-screen graphics: 'title', 'banner', 'tag', 'fact', 'quiz', 'stamp', 'chapter', 'none'..."""
    _e(type="card", kind=kind, at=at, kw=kw)


def quiz(number, question, choices, answer, explain, host="echo", think=5):
    """A Selah Stop question: read, countdown, reveal."""
    letters = "ABC"
    card("quiz", n=number, q=question, choices=choices, answer=answer, phase="ask")
    say(host, f"Question {number}! {question}", mood="excited", act="explain", gap=0.15)
    for i, ch in enumerate(choices):
        say(host, f"{letters[i]}. {ch}", gap=0.12, act="count")
    card("quiz", n=number, q=question, choices=choices, answer=answer, phase="think", think=think)
    sfx("clock_tick", gain=0.7)
    music("quiz_think")
    wait(think)
    card("quiz", n=number, q=question, choices=choices, answer=answer, phase="reveal")
    sfx("ding_correct")
    music("quiz")
    say(host, f"It's {letters[answer]}! {explain}", mood="excited", act="cheer")
    wait(0.4)
