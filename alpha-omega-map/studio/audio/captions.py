"""Closed captions (SRT) for a joined episode, built from the same timelines the parts were rendered from.

Each spoken line is placed from its voice event and split into readable cues on its word timings (at most two rows
of 42 characters and 6 seconds a cue, breaking at the end of a sentence where possible). Speaker names are shown
when the speaker changes. Truth's growls (the lie detector) and barks, thunder, Eb's trumpet and a few more get
sound captions where no one is speaking, the sign
bumpers get their callouts, and the memory songs get their lyrics, line by line, from the scenes' lyric graphics.

Usage: python3 audio/captions.py <order file> <out.srt>     (run from the studio folder)
  e.g. python3 audio/captions.py out/render/order_r3_e2.txt ../production/S01E02/S01E02_The_Waters_Above.en.srt
The order file is the one final.py joins (fin_<tag> per line, "a+b" for a 0.8 s dissolve). A part's length is read
from its finished file when it exists, otherwise from the scene's timeline, so captions can be drafted before the
render is done; run it again on the finished parts for the upload.
"""
import glob, json, os, re, subprocess, sys

import ast

def _callout_texts():
    """the CALLOUTS table of callouts.py, read without importing it (it pulls in the voice engine)"""
    tree = ast.parse(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'callouts.py')).read())
    for node in tree.body:
        if isinstance(node, ast.Assign) and getattr(node.targets[0], 'id', '') == 'CALLOUTS':
            return ast.literal_eval(node.value)

_CALL = _callout_texts()

R = 'out/render'
LINES = {ep: {l['n']: l for l in json.load(open(f'web/assets/episode/{ep}/lines.json'))}
         for ep in ('s01e01', 's01e02')}
_IDS = json.load(open('web/assets/episode/s01e01/callouts.json'))
CALLOUTS = {v['voice']: _CALL[k][2] for k, v in _IDS.items() if k in _CALL}
SOUNDS = {'dog_growl': '[Truth growls]', 'thunder_crack': '[thunder crashes]', 'thunder_far': '[distant thunder]',
          'dog_bark': '[Truth barks]', 'dog_bark2': '[Truth barks]', 'ice_crack': '[ice cracks]',
          'screech': '[raptor screeches]', 'sheep_baa': '[Selah bleats]', 'lie_buzz': '[buzzer]'}
MUSIC = {'cue:trunk': '[Eb trumpets]'}
DISSOLVE = 0.8
MAXC, MAXD = 42, 6.0


def scene_of():
    """tag -> scene, from every parts list (later lists win), plus the teaser's clips."""
    m = {}
    for f in ('parts.txt', 'parts_new.txt', 'parts_e2.txt', 'parts_r3.txt'):
        p = f'{R}/{f}'
        if os.path.exists(p):
            for l in open(p):
                if l.strip():
                    m[l.split()[0]] = l.split()[1]
    m.update({'e2ti': 's01e02_sign_title', 'e2si': 's01e02_sign_ice', 'e2sl': 's01e02_sign_lab',
              'e2es': 's01e02_endslate', 'v2es': 's01e01_endslate'})
    return m


def teaser_clips():
    """[(tag, start, length)] cut into fin_v2tz by teaser.sh."""
    txt = open(f'{R}/teaser.sh').read()
    body = re.search(r'CLIPS=\((.*?)\)', txt).group(1)
    return [(a.replace('fin_', ''), float(b), float(c)) for a, b, c in re.findall(r'"(\S+) (\S+) (\S+)"', body)]


def dur(f, scene):
    p = f'{R}/{f}.mp4'
    if os.path.exists(p):
        return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of',
                                              'csv=p=0', p]).decode())
    return json.load(open(f'out/{scene}_audio.json'))['dur']


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def timed_tokens(line, rate):
    """[(token, start, end)] relative to the voice start, from the word timings where they line up."""
    toks, words = line['text'].split(), line.get('words') or []
    out, j = [], 0
    for tok in toks:
        n = norm(tok)
        if n and j < len(words) and (norm(words[j][0]) == n or n.startswith(norm(words[j][0])) and norm(words[j][0])):
            out.append([tok, words[j][1] / rate, words[j][2] / rate]); j += 1
        elif out and not n:
            out[-1][0] += ' ' + tok
        else:
            out = None; break
    if out is None or j < len(words) * 0.8:  # fall back to spreading the line evenly by characters
        total, pos, out = sum(len(t) + 1 for t in toks), 0, []
        for tok in toks:
            a = pos / total * line['dur'] / rate; pos += len(tok) + 1
            out.append([tok, a, pos / total * line['dur'] / rate])
    return out


def wrap(text):
    if len(text) <= MAXC:
        return text
    words, best = text.split(), None
    for i in range(1, len(words)):
        a, b = ' '.join(words[:i]), ' '.join(words[i:])
        if len(a) <= MAXC and len(b) <= MAXC and (best is None or abs(len(a) - len(b)) < best[0]):
            best = (abs(len(a) - len(b)), a + '\n' + b)
    return best[1] if best else text


def chunks(tokens, prefix):
    cues, cur = [], []
    for k, tk in enumerate(tokens):
        trial = ' '.join(t[0] for t in cur + [tk])
        if cur and (len(prefix if not cues else '') + len(trial) > 2 * MAXC - 4 or tk[2] - cur[0][1] > MAXD):
            cues.append(cur); cur = []
        cur.append(tk)
        if re.search(r'(?<!\.)[.?!]["\u201d]?$', tk[0]) and k < len(tokens) - 1 and cur[-1][2] - cur[0][1] > 1.6:
            cues.append(cur); cur = []
    if cur:
        cues.append(cur)
    return cues


def scene_cues(scene):
    """[start, end, text, kind, who] relative to the scene's start; kind 'd' is speech or song, 's' a sound."""
    lines = LINES.get(scene[:6], {})
    out = []
    for e in json.load(open(f'out/{scene}_audio.json'))['events']:
        if e['type'] == 'voice':
            rate = e.get('rate', 1) or 1
            if e.get('n') in lines:
                line = lines[e['n']]
                who = line['who'].replace(' (V.O.)', '').replace(' V.O.', '')
                toks = timed_tokens(line, rate)
            elif e['file'] in CALLOUTS:
                who, toks = e.get('who', ''), [[CALLOUTS[e['file']], 0, 1.0]]
            else:
                continue
            for c in chunks(toks, who):
                out.append([e['t'] + c[0][1], e['t'] + c[-1][2] + 0.3, ' '.join(t[0] for t in c), 'd', who,
                            [(t[0], e['t'] + t[1], e['t'] + t[2]) for t in c]])
        elif e['type'] == 'sfx' and (e.get('name') or e.get('file')) in SOUNDS:
            out.append([e['t'], e['t'] + 1.6, SOUNDS[e.get('name') or e.get('file')], 's', None])
        elif e['type'] == 'music' and e.get('file') in MUSIC:
            out.append([e['t'], e['t'] + 1.8, MUSIC[e['file']], 's', None])
        elif e['type'] == 'music' and e.get('file') == 'cue:theme' and 'titles' in scene:
            out.append([e['t'] + 0.3, e['t'] + 4.0, '\u266a [theme music] \u266a', 's', None])
    gp = f'out/{scene}_gfx.json'
    if os.path.exists(gp):
        for g in json.load(open(gp)):
            if isinstance(g, dict) and g.get('kind') == 'lyrics':
                for ln in g['lines']:
                    words = ''
                    for syl, a, b in ln:
                        words += syl[:-1] if syl.endswith('-') else syl + ' '
                    out.append([g['t'] + ln[0][1] - 0.1, g['t'] + ln[-1][2] + 0.4,
                                '\u266a ' + words.strip() + ' \u266a', 'd', 'SONG'])
    return out


def main(order_path, out_path):
    scenes, clips = scene_of(), None
    segs = [l.strip() for l in open(order_path) if l.strip()]
    cues, t0 = [], 0.0
    for seg in segs:
        files = seg.split('+')
        t = t0
        for i, f in enumerate(files):
            tag = f.replace('fin_', '')
            if tag == 'v2tz':                                   # the teaser: clips of other parts, back to back
                clips = clips or teaser_clips()
                acc = 0.0
                for ctag, s, ln in clips:
                    for c in scene_cues(scenes[ctag]):
                        if c[3] != 'd' or c[4] == 'SONG':
                            continue
                        heard = [w for w in c[5] if w[1] >= s - 0.05 and w[2] <= s + ln + 0.1]
                        if heard:                       # only the words the clip actually keeps
                            cues.append([t + acc + max(heard[0][1] - s, 0), t + acc + min(heard[-1][2] + 0.3 - s, ln),
                                         ' '.join(w[0] for w in heard) if heard[-1] == c[5][-1]
                                         else ' '.join(w[0] for w in heard).rstrip(':;,') + '...', 'd', c[4]])
                    acc += ln
                d = dur(f, None) if os.path.exists(f'{R}/{f}.mp4') else acc
            else:
                scene = scenes[tag]
                cues += [[t + c[0], t + c[1]] + c[2:] for c in scene_cues(scene)]
                d = dur(f, scene)
            t += d - (DISSOLVE if i < len(files) - 1 else 0)
        t0 = t
    cues.sort(key=lambda c: c[0])
    # speaker names where the speaker changes; sound captions only where no one is speaking; dialogue cues never
    # overlap and stay up at least a second
    last = None
    for c in cues:
        if c[3] == 'd' and c[4] != 'SONG':
            if c[4] != last and c[4]:
                c[2] = f'{c[4]}: {c[2]}'
            last = c[4]
    dlg = [c for c in cues if c[3] == 'd']
    keep = [c for c in cues if c[3] == 'd' or not any(d[0] < c[1] and c[0] < d[1] for d in dlg)]
    for i, c in enumerate(keep):
        nxt = keep[i + 1][0] if i + 1 < len(keep) else c[1] + 5
        c[1] = min(max(c[1], c[0] + 1.0), nxt - 0.04)
    def ts(x):
        ms = int(round(x * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
    with open(out_path, 'w') as fo:
        for i, c in enumerate(keep, 1):
            fo.write(f'{i}\n{ts(c[0])} --> {ts(c[1])}\n{wrap(c[2])}\n\n')
    print(f'wrote {out_path}: {len(keep)} cues, ends {ts(keep[-1][1])}, episode {t0:.1f} s')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
