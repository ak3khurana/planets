"""Lay the screenplay out in time.

python3 timeline.py  ->  build/ep01/timeline.json

Every beat gets absolute t0/t1. Spoken lines take their real recorded length;
pauses follow film-dialogue habits (quick cue pickups, longer breaths after
emotional lines, a held beat before a punchline). Songs take their rendered
length. Mouth envelopes (lip-sync) are measured from each dialogue take.
"""
import os, sys, json
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from ep01 import SCENES, TITLE_HI, TITLE_EN

BUILD = os.path.join(ROOT, 'build')
EP = os.path.join(BUILD, 'ep01')
ENV_HZ = 30

SLOW = {'tender', 'sad', 'cry', 'hurt', 'weak', 'reverent', 'whisper', 'small', 'joy_tears',
        'touched', 'ashamed', 'gentle', 'sleepy', 'soft', 'wonder'}
QUICK = {'excited', 'alarmed', 'panic', 'shout', 'boast', 'scared', 'laugh', 'mocking', 'effort'}


def envelope(path):
    x, sr = sf.read(path, dtype='float32')
    if x.ndim > 1:
        x = x.mean(1)
    hop = sr // ENV_HZ
    n = len(x) // hop + 1
    x = np.pad(x, (0, n * hop - len(x)))
    rms = np.sqrt((x.reshape(n, hop) ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(rms + 1e-9)
    ref = np.percentile(db[db > -60], 90) if (db > -60).any() else -20
    v = np.clip((db - (ref - 28)) / 28, 0, 1)
    return [int(round(a * 99)) for a in v]


def gap_after(b, nxt):
    if nxt is None:
        return 0.9
    if b[0] == 'say':
        emo = b[4]
        g = 0.34
        if nxt[0] == 'say':
            g = 0.24 if nxt[2] == b[2] else 0.36
            if nxt[4] in QUICK or emo in QUICK:
                g -= 0.1
        if emo in SLOW:
            g += 0.45
        if nxt[0] == 'song':
            g = 0.25
        return max(0.12, g)
    if b[0] == 'song':
        return 0.6
    return 0.15


def main():
    dlg = json.load(open(os.path.join(EP, 'dialogue.json')))
    t = 0.0
    scenes, beats = [], []
    for si, sc in enumerate(SCENES):
        t0 = t
        t += 0.0 if sc['id'] == 'intro' else 0.9      # establishing breath
        bl = sc['beats']
        for i, b in enumerate(bl):
            nxt = bl[i + 1] if i + 1 < len(bl) else None
            kind, bid = b[0], b[1]
            e = dict(id=bid, scene=sc['id'], kind=kind, t0=round(t, 3))
            if kind == 'say':
                d = dlg[bid]
                e.update(char=b[2], text=b[3], emo=b[4], file='dialogue/' + d['file'], dur=d['dur'],
                         words=[dict(text=w['text'], t0=round(t + w['t0'], 3), t1=round(t + w['t1'], 3)) for w in d['words']],
                         env=envelope(os.path.join(EP, 'dialogue', d['file'])))
                t += d['dur']
            elif kind == 'song':
                sj = json.load(open(os.path.join(BUILD, 'music', b[2], 'song.json')))
                e.update(key=b[2], title=sj['title'], dur=sj['dur'], bar=sj['bar'], unit=sj['unit'], meter=sj['meter'],
                         style=sj['style'],
                         sections=[dict(s, t0=round(t + s['t0'], 3), t1=round(t + s['t1'], 3)) for s in sj['sections']],
                         beats=[round(t + x, 3) for x in sj['beats']],
                         lines=[dict(voice=l['voice'], hi=l['hi'], section=l['section'], t0=round(t + l['t0'], 3),
                                     t1=round(t + l['t1'], 3),
                                     notes=[[round(t + n['t'], 3), round(n['d'], 3), n['p']] for n in l['notes']])
                                for l in sj['lines']])
                t += sj['dur']
            elif kind == 'sfx':
                e.update(name=b[2], dur=b[3])
                t += b[3]
            elif kind == 'wait':
                e.update(dur=b[2])
                t += b[2]
            e['t1'] = round(t, 3)
            beats.append(e)
            t += gap_after(b, nxt)
        t += 0.6 if sc['id'] != 'intro' else 0.2
        scenes.append(dict(id=sc['id'], place=sc['place'], light=sc['light'], t0=round(t0, 3), t1=round(t, 3)))
    END = 14.0                                          # end card + subscribe
    tl = dict(title_hi=TITLE_HI, title_en=TITLE_EN, env_hz=ENV_HZ, scenes=scenes, beats=beats,
              end_card=dict(t0=round(t, 3), t1=round(t + END, 3)), dur=round(t + END, 3))
    json.dump(tl, open(os.path.join(EP, 'timeline.json'), 'w'), ensure_ascii=False)
    for s in scenes:
        print(f"{s['id']:6s} {s['place']:16s} {s['t0']:7.1f} - {s['t1']:7.1f}  ({s['t1'] - s['t0']:5.1f}s)")
    print('episode', round(tl['dur'], 1), 's =', round(tl['dur'] / 60, 2), 'min')


if __name__ == '__main__':
    main()
