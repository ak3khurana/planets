"""A tiny screenplay language. An episode script is a Python file that calls
these functions in order; build.py turns the event list into a timed timeline.

    scene("living_room", cast={"dad": 0.2, "grace": 0.7}, music="home", amb="rain")
    say("grace", "Is anybody there?", mood="scared")
    sfx("thunder"); set(flash=True); wait(1.0)
"""

EVENTS = []


def reset():
    EVENTS.clear()


def scene(bg, cast=None, music=None, amb=None, fade=0.6, **state):
    """Start a new scene. cast maps character -> x (0..1) or dict(x=, face=, s=, y=)."""
    EVENTS.append(dict(type="scene", bg=bg, cast=cast or {}, music=music, amb=amb, fade=fade, state=state))


def say(who, text, mood=None, act=None, gap=0.32, verse=None, lie=False, look=None, tts=None, rate=None):
    """A spoken line. verse= shows that reference + text on screen while spoken.
    lie=True makes Truth the puppy growl afterwards. tts= overrides pronunciation."""
    EVENTS.append(dict(type="say", who=who, text=text, mood=mood, act=act, gap=gap, verse=verse,
                       lie=lie, look=look, tts=tts, rate=rate))


def sfx(name, at=0.0, gain=1.0):
    EVENTS.append(dict(type="sfx", name=name, at=at, gain=gain))


def wait(sec):
    EVENTS.append(dict(type="wait", sec=sec))


def set(**state):  # noqa: A001 - deliberate DSL name
    EVENTS.append(dict(type="set", state=state))


def move(who, x, dur=1.0):
    EVENTS.append(dict(type="move", who=who, x=x, dur=dur))


def enter(who, x, dur=1.0, frm=None):
    """Bring a character into the current scene (optionally sliding from x=frm)."""
    EVENTS.append(dict(type="enter", who=who, x=x, dur=dur, frm=frm))


def leave(who, dur=0.8, to=None):
    EVENTS.append(dict(type="leave", who=who, dur=dur, to=to))


def mood(**moods):
    EVENTS.append(dict(type="set", state={f"mood_{k}": v for k, v in moods.items()}))


def banner(text, sub=None, color="#ffd166"):
    """Animated segment banner, e.g. ETERNITY'S LAB."""
    EVENTS.append(dict(type="set", state={"banner": (text, sub, color)}))


def tag(who, label):
    """Lower-third name tag introducing a character."""
    EVENTS.append(dict(type="set", state={"tag": (who, label)}))


def quiz(number, question, choices, answer, explain, host="echo", think=8):
    """A Selah Stop question: read, countdown (pause the video!), reveal."""
    letters = "ABC"
    set(quiz=dict(n=number, q=question, choices=choices, answer=answer, phase="ask"))
    say(host, f"Question {number}! {question}", mood="happy", gap=0.2)
    for i, c in enumerate(choices):
        say(host, f"{letters[i]}: {c}", gap=0.15, act="talk")
    set(quiz=dict(n=number, q=question, choices=choices, answer=answer, phase="think", think=think))
    sfx("thinkloop", gain=0.8)
    wait(think)
    set(quiz=dict(n=number, q=question, choices=choices, answer=answer, phase="reveal"))
    sfx("correct")
    say(host, f"The answer is {letters[answer]}! {explain}", mood="happy", act="flap")
    wait(0.6)
