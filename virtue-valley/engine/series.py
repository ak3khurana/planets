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
        cta_start="Are you enjoying the story? Ask a grown-up to tap LIKE... and SUBSCRIBE, so you never miss a Virtue Fruit!",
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
        cta_start="Are you enjoying the story? Ask a grown-up to tap LIKE... and SUBSCRIBE, so you never miss a Spirit Fruit!",
    ),
    # ---- the five-season plan: 20 virtues a season, ~20-minute episodes (header SEASON: n -> 10 + n)
    11: dict(
        title="Good Roots",
        short="Virtue Valley",
        names=["Honesty", "Integrity", "Compassion", "Kindness", "Hard Work", "Punctuality", "Carefulness",
               "Courage", "Honoring Parents", "Respecting Elders", "Sharing", "Responsibility", "Listening",
               "Good Manners", "Teamwork", "Tidiness", "Fairness", "Perseverance", "Helpfulness", "Gratitude"],
        # warm, moderate fruit colours (no neon): honey, cornflower, rose, sage, apricot, teal, plum, brick,
        # olive, slate, peach, denim, sun, berry, moss, sky, gold, terracotta, lilac, harvest
        colors=["#e8b04a", "#6b8fd6", "#e48a9a", "#7fb685", "#ec9a5c", "#5fb3ad", "#9a7bc0", "#d0614f",
                "#a7b85a", "#8fa3b8", "#f0a98a", "#5f80a8", "#f2c75c", "#c0607a", "#6f9a63", "#7db6d9",
                "#d9a441", "#c97b54", "#b49ad0", "#e0a24f"],
        counter="VIRTUE FRUITS", counter_n=20, hub="virtue_tree",
        cta_start="",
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
    return cfg(n)["names"][(ep - 1) % len(cfg(n)["names"])]      # 10 virtues a series, 20 a five-season season


def accent(ep, n=None):
    """A colour that reads well on white (the pale finale colours are swapped)."""
    col = color(ep, n)
    return {"#dde8ff": "#8aa6e8", "#ffd86b": "#e0a21a"}.get(col, col)


def finale(ep):
    """The last episode of the active series: 10 in Series 1-2, 20 in a five-season season."""
    return ep == (20 if ACTIVE >= 11 else 10)


def lit_count(ep, n=None):
    """How many fruits glow after episode `ep`'s reward scene."""
    return min(ep, cfg(n)["counter_n"])


def code(ep, n=None):
    """Episode code used for files: Ep01 (series 1) / S02E01 (later series)."""
    n = n or ACTIVE
    return f"Ep{ep:02d}" if n == 1 else f"S{n:02d}E{ep:02d}"
