"""YouTube chapter timestamps for a joined episode, from the same order file final.py joins.

A chapter starts where its part starts in the finished cut (dissolves counted). A part without a label belongs to the
chapter before it. The sign bumpers carry the labels of the acts they introduce, so a chapter opens on its sign.
YouTube's rules are checked: the first chapter at 0:00, at least three chapters, each at least 10 seconds.

Usage: python3 audio/chapters.py <order file> [s01e01|s01e02]     (run from the studio folder; prints the list)
"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import captions as C  # noqa: E402  (part lengths and the tag -> scene table)

LABELS = {
    's01e01': {
        'v2tz': 'Cold open: a dragon in the window?!', 'v2ts': 'Main titles', 'sgt': 'Act One: lights out',
        'pa': 'Into the Map: before the first day', 'sgm': 'The Margins: meet the Ark Crew',
        'sgl': 'The Light Lab + Selah Stop quiz', 'v2a3': 'Act Three: the path home',
        'v2a4': 'Act Four: let there be light', 'v2th': 'The Scarlet Thread',
        'sgw': 'Memory Meadow: the Genesis 1:1 song', 'tg': 'The morning after', 'v2es': 'Memory verse + next time',
    },
    's01e02': {
        'e2co': 'Cold open: the ceiling is raining?!', 'v2ts': 'Main titles', 'e2ti': 'Act One: one pan, two leaks',
        'e2ps': 'Into the Map: Day Two, the waters above', 'e2si': "The Margins: Pemba's ice shelf",
        'e2sl': 'The Weather Lab + Selah Stop quiz', 'e2ip': 'Act Three: the ice path',
        'e2a3': 'Back in the gym: Grace stands up to Fear', 'e2a4': 'Act Four: judging time',
        'e2bx': 'A prayer for Mr. Baxter', 'e2th': 'The Scarlet Thread: on the gym roof',
        'sgw': 'Memory Meadow: the Psalm 19:1 song', 'e2tg': 'In the greenhouse: the peach of Gentleness', 'e2es': 'Memory verse + next time',
    },
}


def stamp(t):
    t = int(t)
    return f'{t // 3600}:{t // 60 % 60:02d}:{t % 60:02d}' if t >= 3600 else f'{t // 60}:{t % 60:02d}'


def chapters(order_path, ep):
    scenes, labels = C.scene_of(), LABELS[ep]
    out, t = [], 0.0
    for seg in [l.strip() for l in open(order_path) if l.strip()]:
        files = seg.split('+')
        for i, f in enumerate(files):
            tag = f.replace('fin_', '')
            if tag in labels:
                out.append([t, labels[tag]])
            d = C.dur(f, scenes.get(tag)) if os.path.exists(f'{C.R}/{f}.mp4') or tag != 'v2tz' else \
                sum(c[2] for c in C.teaser_clips())
            t += d - (C.DISSOLVE if i < len(files) - 1 else 0)
    out[0][0] = 0.0
    for (a, la), (b, lb) in zip(out, out[1:] + [[t, None]]):
        assert b - a >= 10, f'chapter "{la}" is only {b - a:.1f} s'
    assert len(out) >= 3
    # a chapter starts on the second its part starts, rounded up so it never shows the end of the part before
    return [(stamp(a + 0.999 if a else 0), la) for a, la in out], t


if __name__ == '__main__':
    order = sys.argv[1]
    ep = sys.argv[2] if len(sys.argv) > 2 else ('s01e02' if 'e2' in os.path.basename(order) else 's01e01')
    rows, total = chapters(order, ep)
    for s, label in rows:
        print(s, label)
    print(f'# runtime {stamp(total)} ({total:.1f} s)', file=sys.stderr)
