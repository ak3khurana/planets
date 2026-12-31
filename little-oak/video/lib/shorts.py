"""Frame the vertical Shorts: 1080×1920, 24 fps, about 40 s each.

Inputs (made by shorts.cjs):  build/<ep>/shorts/<id>.video.mp4   the 1080×1440 window rendered by the engine
                              build/<ep>/shorts/<id>.head.png    headline + badge overlay
                              build/<ep>/shorts/<id>.end.png     end card ("full episode")
This script adds:  word-by-word captions (script text, timed from the ASR word times, highlight in the
speaker's color), the audio (episode mix for the same segments, then the sung "...in LITTLE OAK!" tag
under the end card), loudness to -14 LUFS / -1.5 dBTP, and writes out/<ep>-shorts/<id>.mp4.

Layout (YouTube Shorts safe zones): headline 120–330 px from the top; picture 360–1800; captions centered
at y 1462, kept left of the right-hand button column (x < 950) and above the title/channel area; the
Virtue Valley watermark at the top-right of the picture, clear of the buttons and the title area.

usage: python3 lib/shorts.py ep001 [id ...]
"""
import json, os, re, subprocess, sys
from difflib import SequenceMatcher
import numpy as np, soundfile as sf, pyloudnorm as pyln

sys.path.insert(0, os.path.dirname(__file__))
from mix import true_peaks, limit_gain  # noqa: E402

TAG0, HL_EXTRA = 0.0, {}
ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))
SR, FPS = 48000, 24
VIDEO_Y, CAP_X, CAP_Y = 360, 505, 1462
WM = os.path.join(ROOT, 'build', 'brand', 'wm_short.png')   # Virtue Valley watermark (node watermark.cjs): top-right of the picture
END_DUR = 4.0
TAG_LEAD = 0.34          # the end-card tag starts this long before the sung "...in LITTLE OAK!" (title song)
LUFS, CEIL = -14.0, 10 ** (-1.5 / 20)
# caption highlight per speaker (ASS colors are &HBBGGRR)
HL = {'SAMMY': '4DD8FF', 'FELIX': '3C9AFF', 'GRANDPA': '7AE08E', 'HAZEL': '6B8BFF', 'BENNY': '6AF0B7',
      'GLITZ': 'C08AFF', 'GLAM': 'C08AFF', 'TURNIP': 'F0C8FF', 'OWL': 'FFE0A0', 'ALL': '4DE1FF',
      'BARNABY': '70B0FF', 'ADA': '7A8FFF', 'GOOSE': 'FFE0B8', 'BEA': '47B3FF'}
# warm, readable highlights for characters not listed above (stable per name); a shorts.json "hl" map overrides
HL_SPARE = ['8FD3FF', 'A0E6C8', 'B9A8FF', 'FFC8A0', '9AE0FF', 'C8F0A0']


def hl(who, extra):
    k = who.split('+')[0]
    if k in extra: return extra[k]
    if k in HL: return HL[k]
    return HL_SPARE[sum(map(ord, k)) % len(HL_SPARE)]


def tag_start(ep, spec):
    """episode time where the end-card tag starts: shorts.json "tag", else the last line of the title chant."""
    if 'tag' in spec: return float(spec['tag'])
    tl = json.load(open(os.path.join(ROOT, 'build', ep, 'timeline.json')))
    lyr = json.load(open(os.path.join(ROOT, 'build', ep, 'lyrics.json')))
    last = max(x[1] for x in lyr if x[0] == 't00')
    return tl['beats']['t00']['start'] + last - TAG_LEAD


def ensure_fonts():
    """static TTF instances of the show's variable fonts, for libass."""
    out = os.path.join(ROOT, 'build', 'fonts')
    need = [('Fraunces.woff2', 'LO Fraunces Black', {'opsz': 144, 'wght': 900}), ('Nunito.woff2', 'LO Nunito Black', {'wght': 1000})]
    os.makedirs(out, exist_ok=True)
    for src, fam, axes in need:
        dst = os.path.join(out, fam.replace(' ', '') + '.ttf')
        if os.path.exists(dst):
            continue
        from fontTools.ttLib import TTFont
        from fontTools.varLib import instancer
        g = instancer.instantiateVariableFont(TTFont(os.path.join(ROOT, 'engine', 'fonts', src)), axes)
        g.flavor = None
        for rec in g['name'].names:
            if rec.nameID in (1, 4, 16): rec.string = fam
            elif rec.nameID in (2, 17): rec.string = 'Regular'
            elif rec.nameID == 6: rec.string = fam.replace(' ', '')
        g.save(dst)
    return out


def norm(w):
    return re.sub(r"[^a-z0-9']", '', w.lower().replace('\u2019', "'"))


def timed_words(beat, asr):
    """script tokens (caps and punctuation kept) with times carried over from the ASR words."""
    toks = beat['text'].replace('\u2014', '\u2014 ').split()
    t0 = beat['start']
    out = [[t, None, None] for t in toks]
    sm = SequenceMatcher(None, [norm(t) for t in toks], [norm(a[0]) for a in asr], autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i2 - i1):
                out[i1 + k][1], out[i1 + k][2] = t0 + asr[j1 + k][1], t0 + asr[j1 + k][2]
        elif op == 'replace':
            a, b = t0 + asr[j1][1], t0 + asr[j2 - 1][2]
            n = i2 - i1
            for k in range(n):
                out[i1 + k][1], out[i1 + k][2] = a + (b - a) * k / n, a + (b - a) * (k + 1) / n
    # tokens the recognizer missed: share the gap between their neighbours
    known = [i for i, w in enumerate(out) if w[1] is not None]
    if not known:
        d = beat['end'] - t0
        return [[w[0], t0 + d * i / len(out), t0 + d * (i + 1) / len(out)] for i, w in enumerate(out)]
    for i, w in enumerate(out):
        if w[1] is None:
            prev = max([k for k in known if k < i], default=None)
            nxt = min([k for k in known if k > i], default=None)
            a = out[prev][2] if prev is not None else t0
            b = out[nxt][1] if nxt is not None else beat['end']
            lo = prev if prev is not None else -1
            hi = nxt if nxt is not None else len(out)
            span = hi - lo - 1
            k = i - lo - 1
            w[1], w[2] = a + (b - a) * k / span, a + (b - a) * (k + 1) / span
    return out


def chunks(words):
    """groups of up to 3 words / 14 characters (fits one line at 96 px), broken at punctuation and pauses."""
    res, cur = [], []
    for i, w in enumerate(words):
        if cur and (len(cur) >= 3 or len(' '.join(x[0] for x in cur + [w])) > 14 or w[1] - cur[-1][2] > .45):
            res.append(cur); cur = []
        cur.append(w)
        if re.search(r'[.!?,;:\u2014\u2026]["\u201d\u2019)]?$', w[0]):
            res.append(cur); cur = []
    if cur:
        res.append(cur)
    return res


def ass_time(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'


def esc(s):
    return s.replace('\\', '').replace('{', '(').replace('}', ')').replace('\u2019', "'")


def frame_segs(sh):
    """segment edges snapped to the frames shorts.cjs actually renders, so sound and picture line up exactly."""
    return [(round(a * FPS) / FPS, round(b * FPS) / FPS) for a, b in sh['segments']]


def build_ass(sh, tl, words, lyrics, path):
    segs = frame_segs(sh)
    offs, acc = [], 0.0
    for a, b in segs:
        offs.append(acc - a); acc += b - a
    dur = acc
    nocap = sh.get('nocap', [])

    def local(t):  # episode time -> Short time (or None if outside); a word just before a cut starts at the cut
        for (a, b), o in zip(segs, offs):
            if a - .3 <= t <= b + .01:
                return max(a, t) + o
        return None

    ev = []
    style_hdr = (
        '[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n'
        '[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, '
        'ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
        'Style: Cap,LO Nunito Black,96,&H00FFFFFF,&H00FFFFFF,&H00081C2A,&H96000000,0,0,0,0,100,100,1,0,1,9,5,5,70,140,0,1\n'
        'Style: Lyric,LO Nunito Black,80,&H00C8F4FF,&H00FFFFFF,&H00081C2A,&H96000000,0,0,0,0,100,100,1,0,1,8,5,5,70,140,0,1\n\n'
        '[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n')
    for bid, b in tl['beats'].items():
        if b.get('kind') != 'line':
            continue
        if not any(b['start'] < sb and b['end'] > sa for sa, sb in segs):
            continue
        who = b['who']
        asr = next(iter(words.get(bid, {}).values()), [])
        tw = timed_words(b, asr)
        col = hl(who, HL_EXTRA)
        cs = chunks(tw)
        for ci, c in enumerate(cs):
            nxt = cs[ci + 1][0][1] if ci + 1 < len(cs) else None
            cend = min(c[-1][2] + .35, nxt) if nxt else c[-1][2] + .35
            for wi, w in enumerate(c):
                ta = c[0][1] - .06 if wi == 0 else w[1]
                tb = c[wi + 1][1] if wi + 1 < len(c) else cend
                la, lb = local(ta), local(tb - .001)
                if la is None or lb is None or any(x <= ta + .05 <= y for x, y in nocap):
                    continue
                txt = ' '.join((f'{{\\c&H{col}&\\fscx112\\fscy112}}{esc(x[0])}{{\\r}}' if k == wi else esc(x[0])) for k, x in enumerate(c))
                pop = '\\fscx92\\fscy92\\t(0,90,\\fscx100\\fscy100)' if wi == 0 else ''
                ev.append([la, lb, 'Cap', f'{{\\an5\\pos({CAP_X},{CAP_Y}){pop}}}{txt}'])
    for beat, off, d, text in lyrics:
        t = tl['beats'][beat]['start'] + off
        la, lb = local(t), local(t + d - .02)
        if la is None or lb is None:
            continue
        ev.append([la, lb, 'Lyric', f'{{\\an5\\pos({CAP_X},{CAP_Y})\\fad(80,80)}}{esc(text)}'])
    # one caption on screen at a time: each event ends where the next begins (overlapping lines, chunk joins)
    ev.sort(key=lambda e: e[0])
    for i in range(len(ev) - 1):
        ev[i][1] = min(ev[i][1], ev[i + 1][0])
    ev = [e for e in ev if e[1] - e[0] > .02]
    with open(path, 'w') as f:
        f.write(style_hdr + '\n'.join(f'Dialogue: 1,{ass_time(a)},{ass_time(b)},{st},,0,0,0,,{tx}' for a, b, st, tx in ev) + '\n')
    return dur, len(ev)


def build_audio(sh, mix, path, dur):
    # equal-power crossfade between segments; each earlier segment runs on past its cut for the fade,
    # so the audio stays exactly as long as the picture (no drift after a join)
    xf = int(.25 * SR)
    segs = frame_segs(sh)
    out = None
    for k, (a, b) in enumerate(segs):
        p = mix[int(round(a * SR)):int(round(b * SR)) + (xf if k + 1 < len(segs) else 0)].copy()
        if out is None:
            out = p
        else:
            r = np.linspace(0, np.pi / 2, xf)[:, None]
            out = np.concatenate([out[:-xf], out[-xf:] * np.cos(r) + p[:xf] * np.sin(r), p[xf:]])
    fi = int(.04 * SR); out[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(.35 * SR); out[-fo:] *= np.linspace(1, .25, fo)[:, None]
    tag = mix[int(TAG0 * SR):int(TAG0 * SR) + int(END_DUR * SR)].copy()
    tf = int(.15 * SR); tag[:tf] *= np.linspace(0, 1, tf)[:, None]
    tf = int(.9 * SR); tag[-tf:] *= np.linspace(1, 0, tf)[:, None] ** 1.5
    out = np.concatenate([out, tag * .9])
    meter = pyln.Meter(SR)
    out = out * 10 ** ((LUFS - meter.integrated_loudness(out)) / 20)
    g, _ = limit_gain(out, CEIL * .98)
    out = out * g[:, None]
    sf.write(path, out.astype(np.float32), SR, subtype='FLOAT')
    tp = 20 * np.log10(true_peaks(out).max())
    return meter.integrated_loudness(out), tp, len(out) / SR


def compose(ep, sh, fonts):
    sd = os.path.join(ROOT, 'build', ep, 'shorts')
    od = os.path.join(ROOT, 'out', f'{ep}-shorts'); os.makedirs(od, exist_ok=True)
    vid, head, end = (os.path.join(sd, f"{sh['id']}.{k}") for k in ('video.mp4', 'head.png', 'end.png'))
    ass, wav, out = os.path.join(sd, f"{sh['id']}.ass"), os.path.join(sd, f"{sh['id']}.wav"), os.path.join(od, f"{sh['id']}.mp4")
    tl = json.load(open(os.path.join(ROOT, 'build', ep, 'timeline.json')))
    words = tl['words']
    lyrics = json.load(open(os.path.join(ROOT, 'build', ep, 'lyrics.json')))
    dur, nev = build_ass(sh, tl, words, lyrics, ass)
    mix, sr = sf.read(os.path.join(ROOT, 'build', ep, 'mix.wav'), always_2d=True)
    assert sr == SR
    lu, tp, adur = build_audio(sh, mix, wav, dur)
    total = dur + END_DUR
    fg = (f"[0:v]tpad=stop_mode=clone:stop_duration={END_DUR},split[a][b];"
          f"[a]scale=1440:1920,crop=1080:1920,gblur=sigma=30,eq=brightness=-0.16:saturation=1.15[bg];"
          f"[bg][b]overlay=0:{VIDEO_Y}[v0];[v0][4:v]overlay=W-w-28:{VIDEO_Y + 22}[v1];[v1][1:v]overlay=0:0[v2];"
          f"[v2]ass={ass}:fontsdir={fonts}[v3];"
          f"[2:v]format=rgba,fade=t=in:st={dur:.3f}:d=0.45:alpha=1[e];[v3][e]overlay=0:0:enable='gte(t,{dur:.3f})'[v4];"
          f"[v4]fade=t=out:st={total - .35:.3f}:d=0.35[v]")
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-i', vid, '-loop', '1', '-framerate', str(FPS), '-t', f'{total:.3f}', '-i', head,
           '-loop', '1', '-framerate', str(FPS), '-t', f'{total:.3f}', '-i', end, '-i', wav,
           '-loop', '1', '-framerate', str(FPS), '-t', f'{total:.3f}', '-i', WM,
           '-filter_complex', fg, '-map', '[v]', '-map', '3:a', '-t', f'{total:.3f}',
           '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-profile:v', 'high',
           '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
           '-metadata', f"title={sh['title']}", '-metadata', 'artist=Little Oak', out]
    subprocess.run(cmd, check=True)
    print(f"{sh['id']}: {total:.1f} s, {nev} caption events, audio {lu:.1f} LUFS / {tp:.2f} dBTP -> {out}")
    return {'id': sh['id'], 'seconds': round(float(total), 2), 'lufs': round(float(lu), 2), 'dbtp': round(float(tp), 2), 'captions': nev, 'file': os.path.relpath(out, ROOT)}


def main(ep, ids):
    global TAG0, HL_EXTRA
    spec = json.load(open(os.path.join(ROOT, ep, 'shorts.json')))
    TAG0, HL_EXTRA = tag_start(ep, spec), spec.get('hl', {})
    print(f'{ep}: end-card tag from {TAG0:.2f} s')
    fonts = ensure_fonts()
    rep = [compose(ep, sh, fonts) for sh in spec['shorts'] if not ids or sh['id'] in ids]
    with open(os.path.join(ROOT, 'out', f'{ep}-shorts', 'shorts_report.json'), 'w') as f:
        json.dump(rep, f, indent=1)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'ep001', sys.argv[2:])
