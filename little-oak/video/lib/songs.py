"""Sung parts for EP001: the title chant, the memory-verse song and Sammy's few notes.

A small singing synthesizer: each word is spoken by the character's own neural TTS voice,
analysed with the WORLD vocoder (pyworld), then retimed onto the note grid and given the
melody's pitch (with a little scoop, portamento and vibrato) before resynthesis.

  python3 lib/songs.py ep001  ->  build/ep001/songs/{title,song,pipsong}.wav (stereo),
                                  build/ep001/lyrics.json (captions), build/ep001/sung.json (mouth envelopes)
"""
import asyncio, json, os, re, sys
import numpy as np
import pyworld as pw
import soundfile as sf
from scipy import signal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts
from songdefs import TITLE, SONG, PIPSONG, TITLE_BPM, SONG_BPM, PIP_BPM, midi

SR = tts.SR
FP = 5.0  # WORLD frame period (ms)
SHIFT = {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24}
GAIN = {'SAMMY': 1.0, 'HAZEL': .62, 'BENNY': .58, 'GRANDPA': .5}
PAN = {'SAMMY': 0.0, 'HAZEL': -.35, 'BENNY': .35, 'GRANDPA': -.1}
LAG = {'SAMMY': 0.0, 'HAZEL': .012, 'BENNY': -.008, 'GRANDPA': .018}
GROUPS = {'ALL': ['SAMMY', 'HAZEL', 'BENNY', 'GRANDPA'], 'KIDS': ['SAMMY', 'HAZEL', 'BENNY'], 'SAMMY': ['SAMMY']}


def words_of(notes):
    """Group syllables into words: ('Faith','ful') -> 'Faithful'. Returns [(word, [note idx...])]."""
    out, cur, idx = [], '', []
    for i, (_, _, syl) in enumerate(notes):
        cur += syl; idx.append(i)
        if re.search(r"[!?,.…]$", syl) or i == len(notes) - 1 or _next_starts_word(notes, i):
            out.append((cur, idx)); cur, idx = '', []
    return out


SYL_CONT = {('Faith', 'ful'), ('faith', 'ful'), ('Har', 'vest'), ('Hol', 'low!'), ('ful', 'ness'), ('there', 'of!'), ('there', 'in,'), ('ev', 'ery'), ('twen', 'ty'), ('ty', 'four,'), ('Lit', 'tle'), ('lit', 'tle,'), ('faith', 'ful')}


def _next_starts_word(notes, i):
    if i + 1 >= len(notes): return True
    return (notes[i][2], notes[i + 1][2]) not in SYL_CONT


def spoken(word):
    w = re.sub(r"[^A-Za-z' ]", '', word).strip()
    w = {'twentyfour': 'twenty-four'}.get(w.lower(), w)
    return w.lower().capitalize() if w.isupper() and len(w) > 1 else w


def world(x):
    x = x.astype(np.float64)
    f0, t = pw.dio(x, SR, f0_floor=70, f0_ceil=900, frame_period=FP)
    f0 = pw.stonemask(x, f0, t, SR)
    sp = pw.cheaptrick(x, f0, t, SR)
    ap = pw.d4c(x, f0, t, SR)
    return f0, sp, ap


def split_syllables(f0, sp, n):
    """Split a word's frames into n syllables. Prefer cutting inside an unvoiced gap between two
    voiced stretches (faith|ful, Har|vest); else at an energy valley. Every syllable keeps a vowel."""
    L = len(f0)
    if n == 1: return [(0, L)]
    v = f0 > 0; e = np.log(sp.sum(axis=1) + 1e-12)
    # voiced runs
    runs, i = [], 0
    while i < L:
        if v[i]:
            j = i
            while j < L and v[j]: j += 1
            if j - i >= 3: runs.append((i, j))
            i = j
        else: i += 1
    cuts = [0]
    for k in range(1, n):
        target = L * k / n
        gaps = [(runs[r][1], runs[r + 1][0]) for r in range(len(runs) - 1) if runs[r][1] > cuts[-1] + 2]
        if len(runs) >= n and gaps:
            g = min(gaps, key=lambda g: abs((g[0] + g[1]) / 2 - target))
            c = (g[0] + g[1]) // 2 if g[1] - g[0] < 6 else g[0] + (g[1] - g[0]) // 3
        else:
            w = max(2, int(L * .2)); lo, hi = max(cuts[-1] + 3, int(target) - w), min(L - 3, int(target) + w)
            c = lo + int(np.argmin(e[lo:hi])) if hi > lo else int(target)
        cuts.append(max(cuts[-1] + 3, min(L - 3, c)))
    cuts.append(L)
    out = [(cuts[i], cuts[i + 1]) for i in range(n)]
    # guarantee each syllable has some voicing: borrow from the neighbour's voiced edge if needed
    for i, (a, b) in enumerate(out):
        if not v[a:b].any():
            if i > 0 and v[out[i - 1][0]:out[i - 1][1]].any():
                pa, pb = out[i - 1]; vv = np.where(v[pa:pb])[0] + pa; m = vv[int(len(vv) * .6)]
                out[i - 1] = (pa, m); out[i] = (m, b)
            elif i + 1 < len(out):
                na, nb = out[i + 1]; vv = np.where(v[na:nb])[0] + na
                if len(vv): m = vv[int(len(vv) * .4)]; out[i] = (a, m); out[i + 1] = (m, nb)
    return out


def sing_note(f0, sp, ap, a, b, hz, nframes, prev_hz=None):
    """Retime frames [a,b) of a syllable onto nframes and set its pitch to hz."""
    seg = np.arange(a, b); v = f0[a:b] > 0
    if v.any():
        i0 = int(np.argmax(v)); i1 = len(v) - int(np.argmax(v[::-1]))
    else:
        i0, i1 = 0, len(v)
    on, core, coda = seg[:i0], seg[i0:i1], seg[i1:]
    coda = coda[:int(.12 * 1000 / FP)]
    k = 1.0
    if len(on) + len(coda) > nframes * .55: k = nframes * .55 / max(1, len(on) + len(coda))
    on = on[np.linspace(0, len(on) - 1, max(0, int(len(on) * k))).astype(int)] if len(on) else on
    coda = coda[np.linspace(0, len(coda) - 1, max(0, int(len(coda) * k))).astype(int)] if len(coda) else coda
    nc = max(1, nframes - len(on) - len(coda))
    if len(core) == 0: core = seg
    # stretch the vowel: hold the middle of the voiced core, keep its attack and release shape
    src = np.interp(np.linspace(0, 1, nc), [0, .15, .85, 1], [0, .25, .75, 1])
    core_idx = core[np.clip((src * (len(core) - 1)).round().astype(int), 0, len(core) - 1)]
    idx = np.concatenate([on, core_idx, coda]).astype(int)
    boost = np.ones(len(idx)); boost[:len(on)] = 2.2; boost[len(on) + len(core_idx):] = 1.8   # crisper consonants
    nf0 = np.zeros(len(idx)); voiced = f0[idx] > 0
    tt = np.arange(len(idx)) * FP / 1000.0
    tcore0 = len(on) * FP / 1000.0
    cents = np.zeros(len(idx))
    rel = tt - tcore0
    cents += np.where(rel < .06, -70 * (1 - np.clip(rel / .06, 0, 1)), 0)               # scoop up into the note
    if prev_hz:
        glide = 1200 * np.log2(prev_hz / hz)
        cents += np.where(rel < .05, glide * (1 - np.clip(rel / .05, 0, 1)), 0)          # portamento
    vib = np.clip((rel - .18) / .15, 0, 1) * 28 * np.sin(2 * np.pi * 5.6 * rel)            # vibrato on long notes
    cents += vib
    nf0[voiced] = hz * 2 ** (cents[voiced] / 1200)
    return nf0, sp[idx] * boost[:, None], ap[idx]


async def word_audio(who, word, sem):
    voice, br, bp = tts.CAST_ROWS[who]
    return await tts.synth(spoken(word) + ('!' if word.endswith('!') else ''), voice, br - 8, bp, tts.CACHE, sem)


def render_phrase(who, notes, bpm, words_audio):
    spb = 60.0 / bpm
    total = sum(d for _, d, _ in notes) * spb + .6
    F = int(total * 1000 / FP) + 1
    f0o = np.zeros(F); spo = None; apo = None; env = np.zeros(F)
    t = 0.0; prev = None
    for word, idxs in words_of(notes):
        x = words_audio[(who, word)]
        f0, sp, ap = world(x)
        if spo is None:
            spo = np.full((F, sp.shape[1]), 1e-12); apo = np.ones((F, ap.shape[1]))
        sy = split_syllables(f0, sp, len(idxs))
        for (a, b), i in zip(sy, idxs):
            nm, d, _ = notes[i]
            t_note = sum(dd for _, dd, _ in notes[:i]) * spb
            hz = 440 * 2 ** ((midi(nm) + SHIFT[who] - 69) / 12)
            nframes = max(4, int(d * spb * (.92 if d <= .5 else .96) * 1000 / FP))
            nf0, nsp, nap = sing_note(f0, sp, ap, a, b, hz, nframes, prev)
            s0 = int(t_note * 1000 / FP); s1 = min(F, s0 + len(nf0))
            f0o[s0:s1] = nf0[:s1 - s0]; spo[s0:s1] = nsp[:s1 - s0]; apo[s0:s1] = nap[:s1 - s0]
            env[s0:s1] = 1.0
            prev = hz
    y = pw.synthesize(f0o, np.ascontiguousarray(spo), np.ascontiguousarray(apo), SR, FP)
    return y.astype(np.float32), env


def chorus_double(y, cents=7, delay=.012):
    """a gentle double-track: slightly detuned, slightly late copy"""
    r = 2 ** (cents / 1200)
    d = signal.resample(y, int(len(y) / r))
    d = np.pad(d, (int(delay * SR), 0))[:len(y)]
    d = np.pad(d, (0, max(0, len(y) - len(d))))
    return y + .28 * d


def build_piece(lines, bpm, words_audio, length):
    out = np.zeros((int(length * SR), 2), dtype=np.float32)
    mouths = []
    spb = 60.0 / bpm
    for role, at, notes, text in lines:
        for who in GROUPS[role]:
            y, env = render_phrase(who, notes, bpm, words_audio)
            y = chorus_double(y) if role != 'SAMMY' else y
            y = y / (np.max(np.abs(y)) + 1e-9) * .5 * GAIN[who]
            s = int((at * spb + LAG[who]) * SR); n = min(len(y), len(out) - s)
            if n <= 0: continue
            pl, pr = np.sqrt((1 - PAN[who]) / 2), np.sqrt((1 + PAN[who]) / 2)
            out[s:s + n, 0] += y[:n] * pl; out[s:s + n, 1] += y[:n] * pr
            # per-video-frame mouth envelope (24 fps) from the synthesized voice
            fr = int(SR / 24); e = []
            for k in range(0, n, fr):
                r = np.sqrt(np.mean(y[k:k + fr] ** 2) + 1e-12); e.append(round(float(np.clip((20 * np.log10(r) + 42) / 26, 0, 1)), 3))
            mouths.append(dict(who=who, offset=round(at * spb + LAG[who], 3), dur=round(n / SR, 3), env=e))
    return out, mouths


async def main(ep):
    m = tts.load_beats(ep)
    tts.CAST_ROWS = m.CAST
    tts.CACHE = os.path.join(tts.ROOT, 'build', 'tts_cache'); os.makedirs(tts.CACHE, exist_ok=True)
    sem = asyncio.Semaphore(int(os.environ.get('TTS_CONC', '2')))
    pieces = [('title', 't00', TITLE, TITLE_BPM, 11.0), ('song', 'm00', SONG, SONG_BPM, 27.0), ('pipsong', 'b29', PIPSONG, PIP_BPM, 6.4)]
    jobs = {}
    for _, _, lines, _, _ in pieces:
        for role, _, notes, _ in lines:
            for who in GROUPS[role]:
                for word, _ in words_of(notes): jobs[(who, word)] = None
    keys = list(jobs)
    res = await asyncio.gather(*(word_audio(w, wd, sem) for w, wd in keys))
    words_audio = dict(zip(keys, res))
    out = os.path.join(tts.ROOT, 'build', ep, 'songs'); os.makedirs(out, exist_ok=True)
    lyrics, sung = [], []
    for name, beat, lines, bpm, length in pieces:
        y, mouths = build_piece(lines, bpm, words_audio, length)
        peak = np.max(np.abs(y)) or 1
        sf.write(os.path.join(out, name + '.wav'), y / peak * .8, SR)
        spb = 60.0 / bpm
        for role, at, notes, text in lines:
            dur = sum(d for _, d, _ in notes) * spb + .35
            lyrics.append([beat, round(at * spb, 3), round(dur, 3), '♪ ' + text.strip('♪ ') + ' ♪'])
        for mo in mouths: sung.append(dict(beat=beat, **mo))
        print(name, f'{len(y) / SR:.1f}s', len(mouths), 'voice passes')
    json.dump(lyrics, open(os.path.join(tts.ROOT, 'build', ep, 'lyrics.json'), 'w'), indent=1)
    json.dump(sung, open(os.path.join(tts.ROOT, 'build', ep, 'sung.json'), 'w'))


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'ep001'))
