"""Closed captions (SRT) for the joined episode, built from the same timelines the parts were rendered from.

Each spoken line is placed from its voice event and split into readable cues on its word timings (at most two rows
of 42 characters and 6 seconds a cue, breaking at the end of a sentence where possible). Speaker names are shown
when the speaker changes. Truth's growls (the lie detector) and thunder get sound captions, and the songs get lyrics.

Usage: python3 audio/captions.py <out.srt>   (run from the studio folder after the parts are finished)
"""
import json, re, subprocess, sys

R = 'out/render'
LINES = {l['n']: l for l in json.load(open('web/assets/episode/s01e01/lines.json'))}
CALLOUTS = {v['voice']: t for k, v in json.load(open('web/assets/episode/s01e01/callouts.json')).items()
            for kk, t in [(k, {'sign_title': 'Episode one... Let there be light!', 'sign_margins': 'The Margins!',
                               'sign_lab': 'The Light Lab!', 'sign_meadow': 'Memory Meadow!'}.get(k, ''))]}
SOUNDS = {'dog_growl': '[Truth growls]', 'thunder_crack': '[thunder crashes]'}
SONG = ['In the beginning God created', 'the heaven and the earth!', 'Genesis one, one!',
        'In the beginning God created', 'the heaven and the earth!']
SONG_GROUPS = [(0, 9), (9, 15), (15, 20), (20, 29), (29, 35)]  # syllable index ranges in the song's MEL
MEL = [0, 0.5, 1, 1.5, 2.5, 5.5, 6.5, 7, 7.5, 10, 10.5, 11.5, 13.5, 14, 14.5, 17.5, 18, 18.5, 19.5, 20.5,
       24, 24.5, 25, 25.5, 26.5, 27, 28, 28.5, 29, 29.5, 30, 31, 31.5, 32, 32.5]
BEAT, INTRO = 60 / 112, 4
MAXC, MAXD = 42, 6.0


def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                                          f'{R}/{f}.mp4']).decode())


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


def main(out_path):
    parts = {l.split()[0]: l.split()[1] for l in open(f'{R}/parts.txt') if l.strip()}
    parts['coldopen_preview'] = 's01e01_coldopen'
    segs = [l.strip() for l in open(f'{R}/order.txt') if l.strip()]
    cues, t0, last_who = [], 0.0, None
    for seg in segs:
        files = seg.split('+')
        starts, t = [], t0
        for i, f in enumerate(files):
            starts.append(t); t += dur(f) - (0.8 if i < len(files) - 1 else 0)
        for f, off in zip(files, starts):
            scene = parts[f.replace('fin_', '')] if f.startswith('fin_') else parts[f]
            ev = json.load(open(f'out/{scene}_audio.json'))['events']
            for e in ev:
                if e['type'] == 'voice':
                    rate = e.get('rate', 1) or 1
                    if e.get('n') in LINES:
                        line = LINES[e['n']]; who = line['who'].replace(' (V.O.)', '').replace(' V.O.', '')
                        toks = timed_tokens(line, rate)
                    elif e['file'] in CALLOUTS:
                        who, text = e.get('who', ''), CALLOUTS[e['file']]
                        toks = [[text, 0, 1.0]]
                    else:
                        continue
                    prefix = f'{who}: ' if who != last_who else ''
                    last_who = who
                    for ci, c in enumerate(chunks(toks, prefix)):
                        text = (prefix if ci == 0 else '') + ' '.join(t[0] for t in c)
                        cues.append([off + e['t'] + c[0][1], off + e['t'] + c[-1][2] + 0.3, text, 'd'])
                elif e['type'] == 'sfx' and e.get('file') in SOUNDS:
                    cues.append([off + e['t'], off + e['t'] + 1.6, SOUNDS[e['file']], 's'])
                elif e['type'] == 'music' and e.get('file') == 'cue:memory':
                    for (a, b), words in zip(SONG_GROUPS, SONG):
                        s = off + e['t'] + (MEL[a] + INTRO) * BEAT
                        cues.append([s - 0.1, off + e['t'] + (MEL[b - 1] + INTRO + 1.2) * BEAT, f'\u266a {words} \u266a', 'd'])
                elif e['type'] == 'music' and e.get('file') == 'cue:theme' and scene.endswith('titles'):
                    cues.append([off + e['t'] + 0.3, off + e['t'] + 4.0, '\u266a [theme music] \u266a', 's'])
        t0 = t
    cues.sort(key=lambda c: c[0])
    # sound captions only where no one is speaking; dialogue cues never overlap and stay up at least a second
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
    main(sys.argv[1])
