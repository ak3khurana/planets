"""Series configuration. Each series is ten episodes; the active series is chosen by the
script header `SERIES:` (default 1) and set once per process by timeline.compile_episode
(and by the thumbnail / metadata tools)."""

SERIES = {
    1: dict(
        title="Little Hearts, Big Values",
        short="Virtue Valley",
        names=["Honesty", "Integrity", "Compassion", "Kindness", "Hard Work", "Punctuality", "Meticulousness",
               "Courage", "Honoring Parents", "Respecting Elders"],
        colors=["#ffc83d", "#3d8bff", "#ff6fa8", "#4cd07d", "#ff8a2b", "#3ed6e0", "#9b6bff", "#ff4d4d",
                "#9be04a", "#dde8ff"],
        counter="VIRTUE FRUITS", counter_n=10, hub="virtue_tree",
        cta_start="Hi friends! If you love Virtue Valley, ask a grown-up to tap LIKE... and SUBSCRIBE! Then you'll never miss a Virtue Fruit!",
    ),
    2: dict(
        title="The Fruit of the Spirit",
        short="The Fruit of the Spirit",
        names=["Love", "Joy", "Peace", "Patience", "Kindness", "Goodness", "Faithfulness", "Gentleness",
               "Self-Control", "Abide in the Vine"],
        # nine Spirit Fruits + the finale (the whole vine glows gold)
        colors=["#ff4d6d", "#ffc83d", "#5cc8ff", "#9b6bff", "#4cd07d", "#ff8a2b", "#3d6bff", "#ff8fc8",
                "#2fc4a8", "#ffd86b"],
        counter="SPIRIT FRUITS", counter_n=9, hub="vine_arbor",
        cta_start="Hi friends! If you love Virtue Valley, ask a grown-up to tap LIKE... and SUBSCRIBE! Then you'll never miss a Spirit Fruit!",
    ),
}

ACTIVE = 1


def set_active(n):
    global ACTIVE
    ACTIVE = int(n) if int(n) in SERIES else 1


def cfg(n=None):
    return SERIES[n or ACTIVE]


def color(ep, n=None):
    c = cfg(n)["colors"]
    return c[(ep - 1) % len(c)]


def name(ep, n=None):
    return cfg(n)["names"][(ep - 1) % 10]


def accent(ep, n=None):
    """A colour that reads well on white (the pale finale colours are swapped)."""
    col = color(ep, n)
    return {"#dde8ff": "#8aa6e8", "#ffd86b": "#e0a21a"}.get(col, col)


def finale(ep):
    return ep == 10


def lit_count(ep, n=None):
    """How many fruits glow after episode `ep`'s reward scene."""
    return min(ep, cfg(n)["counter_n"])


def code(ep, n=None):
    """Episode code used for files: Ep01 (series 1) / S02E01 (later series)."""
    n = n or ACTIVE
    return f"Ep{ep:02d}" if n == 1 else f"S{n:02d}E{ep:02d}"
