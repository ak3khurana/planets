"""Sung parts of an episode: for EP001 the title chant, the memory-verse song and Sammy's few notes;
an episode with its own <ep>/songdefs.py (EP002 on) lists its pieces there (PIECES, plus SYL_CONT/SYLS/SAY).

A small speech-to-singing synthesizer. Each sung line is spoken in one go by the character's own neural
TTS voice (edge-tts, with word timings); the syllables of longer words are given to it as words of their
own ("full ness there of"), so every syllable is articulated in full and its timing comes back exactly.
The phrase is analysed with the WORLD vocoder (pyworld) and re-performed on the melody. The controls are
the ones that make a speaking voice sound sung
(Saitou, Goto, Unoki & Akagi, "Speech-to-singing synthesis", IEEE WASPAA 2007):
  - timing: each vowel starts on its beat, the consonants just before it (silences trimmed); vowels are held
    for the whole note, stretching only their steadiest part while the glides into and out of the vowel
    keep their natural speed; word endings keep their natural speed, and a line's last word ends clearly;
    notes are joined legato inside a phrase;
  - pitch: a melody line that moves just before each vowel, with natural overshoot (a second-order glide), a small scoop after
    unvoiced consonants, vibrato that blooms on long notes, and a little fine drift so nothing is static;
  - tone: sustained vowels are made cleaner (less breath noise), a gentle swell and vibrato-linked loudness
    on long notes, and a "singer's formant" lift near 3 kHz;
  - ensemble: every voice is sung twice (two slightly different performances, double-tracked), each voice in
    its own comfortable octave, with an alto harmony on the second half of the memory-verse song.

  python3 lib/songs.py ep001  ->  build/ep001/songs/{title,song,pipsong}.wav (stereo),
                                  build/ep001/lyrics.json (captions), build/ep001/sung.json (mouth envelopes),
                                  build/ep001/sungwords.json (when each sung word starts, for the karaoke line)
"""
import asyncio, hashlib, importlib.util, io, json, os, re, sys
import numpy as np
import pyworld as pw
import soundfile as sf
from scipy import signal
import edge_tts

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tts
from songdefs import TITLE, SONG, PIPSONG, TITLE_BPM, SONG_BPM, PIP_BPM, midi

SR = tts.SR
FP = 5.0                      # WORLD frame period (ms)
FR = 1000.0 / FP              # frames per second
PRE = .30                     # pre-roll before a line's first beat (room for its first consonant)
# each voice sings in its own comfortable octave (semitones from the written melody)
PARTS = {'title': {'SAMMY': 0, 'HAZEL': -12, 'BENNY': -12, 'GRANDPA': -24},
         'song': {'SAMMY': 0, 'HAZEL': 0, 'BENNY': -12, 'GRANDPA': -12},
         'pipsong': {'SAMMY': 0}}
GAIN = {'SAMMY': 1.0, 'HAZEL': .64, 'BENNY': .52, 'GRANDPA': .5}
PAN = {'SAMMY': 0.0, 'HAZEL': -.35, 'BENNY': .35, 'GRANDPA': -.12}
LAG = {'SAMMY': 0.0, 'HAZEL': .006, 'BENNY': -.004, 'GRANDPA': .008}   # a tight ensemble keeps the words crisp
GROUPS = {'ALL': ['SAMMY', 'HAZEL', 'BENNY', 'GRANDPA'], 'KIDS': ['SAMMY', 'HAZEL', 'BENNY'], 'SAMMY': ['SAMMY']}
MALE = {'BENNY', 'GRANDPA'}
DOUBLE = {}   # piece -> double-track every line (episodes with their own songdefs.py say so per piece)


# ───────── words and syllables ─────────
SYL_CONT = {('Faith', 'ful'), ('faith', 'ful'), ('ful', 'ness'), ('there', 'of!'), ('there', 'in,'), ('ev', 'ery'),
            ('twen', 'ty'), ('ty', 'four,'), ('Lit', 'tle'), ('lit', 'tle,')}


def words_of(notes):
    """Group syllables into words: ('Faith','ful') -> 'Faithful'. Returns [(word, [note idx...])]."""
    out, cur, idx = [], '', []
    for i, n in enumerate(notes):
        syl = n[2]
        cur += syl; idx.append(i)
        last = i == len(notes) - 1
        if last or re.search(r"[!?,.…]$", syl) or (syl, notes[i + 1][2]) not in SYL_CONT:
            out.append((cur, idx)); cur, idx = '', []
    return out


# how a word is spelled for the TTS so that it is pronounced clearly (checked by speech recognition)
SAY = {'twentyfour': 'twenty-four', 'fulness': 'fullness', 'thereof': 'there-of'}


def spoken(word, keep_punct=False):
    p = re.search(r"[!?,.]+$", word)
    w = re.sub(r"[^A-Za-z' ]", '', word).strip()
    w = SAY.get(w.lower(), w)
    w = w.lower().capitalize() if w.isupper() and len(w) > 1 else w
    return w + (p.group(0) if keep_punct and p else '')


def norm(s): return re.sub(r'[^a-z]', '', s.lower())


# Each syllable of a longer word is given to the TTS as a word of its own, so it is articulated in full
# (the voice slurs "fulness thereof" when it says it at speaking speed) and its timing comes back exactly.
SYLS = {'fulness': ['full', 'ness'], 'thereof': ['there', 'of'], 'therein': ['there', 'in'], 'every': ['Ev', 'ree'],
        'twentyfour': ['twen', 'tee', 'four'], 'faithful': ['Faith', 'full']}     # ("Little" is clearest said whole)


def units_of(notes):
    """The TTS words for a line: one per syllable for the words in SYLS, else one per word -> [(text, [note idx...])]."""
    out = []
    for w, idx in words_of(notes):
        p = re.search(r"[!?,.…]+$", w); p = p.group(0) if p else ''
        sy = SYLS.get(norm(w))
        if len(idx) > 1 and sy and len(sy) == len(idx):
            out += [(s + (p if k == len(sy) - 1 else ''), [i]) for k, (s, i) in enumerate(zip(sy, idx))]
        else:
            out.append((spoken(w, True), idx))
    return out


# ───────── TTS: one phrase, with word timings ─────────
async def phrase_tts(who, text, sem):
    voice, br, bp = tts.CAST_ROWS[who]
    rate, pitch = br - 22, bp                      # slower = more carefully pronounced syllables
    key = hashlib.sha1(f"wb|{voice}|{rate}|{pitch}|{text}".encode()).hexdigest()[:16]
    mp3, js = (os.path.join(tts.CACHE, key + ext) for ext in ('.mp3', '.words.json'))
    if not (os.path.exists(mp3) and os.path.exists(js)):
        async with sem:
            for attempt in range(9):
                try:
                    c = edge_tts.Communicate(text, voice, rate=tts.fmt_rate(rate), pitch=tts.fmt_pitch(pitch), boundary='WordBoundary')
                    buf, words = io.BytesIO(), []
                    async for ch in c.stream():
                        if ch['type'] == 'audio': buf.write(ch['data'])
                        elif ch['type'] == 'WordBoundary': words.append([ch['text'], ch['offset'] / 1e7, ch['duration'] / 1e7])
                    if buf.tell() == 0 or not words: raise RuntimeError('empty')
                    open(mp3, 'wb').write(buf.getvalue()); json.dump(words, open(js, 'w'))
                    break
                except Exception:
                    if attempt == 8: raise
                    await asyncio.sleep(min(30, 2 ** attempt))
    return tts.decode_mp3(open(mp3, 'rb').read()), json.load(open(js))


def qwen_phrases(keys):
    """The sung phrases in the characters' own series voices: each phrase spoken by the voice engine from the
    character's reference take, then force-aligned word by word (wav2vec2), in the (audio, [[word, start, dur]]) form
    the edge voices give. Characters without a designed voice are left out (they keep their edge voice)."""
    import subprocess
    cast = tts.voice_cast()
    cache = os.path.join(tts.ROOT, 'build', 'qtts_cache'); os.makedirs(cache, exist_ok=True)
    todo, al_items, out = [], [], {}
    for who, text in keys:
        v = tts.voice_of(who, cast)
        if v is None: continue
        k = 'song_' + tts.qkey(v, text)
        wav, js = os.path.join(cache, k + '.wav'), os.path.join(cache, k + '.words.json')
        if not os.path.exists(wav):
            todo.append(dict(text=text, ref_wav=os.path.join(tts.VOICE_DIR, v['ref']), ref_text=v['text'], seed=1, out=wav))
        if not os.path.exists(js):
            al_items.append(dict(wav=wav, words=text.split(), out=js))
        out[(who, text)] = (wav, js)
    if todo:
        tts.run_worker(todo, cache)
    if al_items:
        job = os.path.join(cache, f'align_{os.getpid()}.json')
        json.dump(dict(model=os.environ.get('LO_ALIGN_MODEL', '/home/user/tts-models/wav2vec2-base-960h'), items=al_items), open(job, 'w'))
        subprocess.run([tts.QWEN_PY, os.path.join(tts.HERE, 'align_worker.py'), job], check=True); os.remove(job)
    res = {}
    for k, (wav, js) in out.items():
        x, sr = sf.read(wav, dtype='float32')
        res[k] = (signal.resample_poly(x, SR // 1000, sr // 1000).astype(np.float32), json.load(open(js)))
    return res


def tts_text(notes):
    return ' '.join(u for u, _ in units_of(notes))


def align_words(notes, bounds):
    """Match the sung words to the TTS word boundaries -> [(start_s, end_s)] per sung word, or None."""
    sung = [norm(u) for u, _ in units_of(notes)]
    out, j = [], 0
    for w in sung:
        acc, a = '', None
        while j < len(bounds) and len(acc) < len(w):
            t, off, dur = bounds[j]
            if not norm(t): j += 1; continue
            a = off if a is None else a
            acc += norm(t); end = off + dur; j += 1
        if acc != w: return None
        out.append((a, end))
    return out


# ───────── WORLD helpers ─────────
def world(x):
    x = x.astype(np.float64)
    f0, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=700, frame_period=FP)
    sp = pw.cheaptrick(x, f0, t, SR)
    ap = pw.d4c(x, f0, t, SR)
    return f0, sp, ap


def split_syllables(f0, sp, n):
    """Split a word's frames into n syllables. First choice: find the n vowel peaks (loudest voiced
    bumps of the speech band) and cut at the quietest point between neighbours, giving a consonant
    cluster to the following syllable (ful|ness, faith|ful). Fallback: unvoiced gaps / energy valleys."""
    L = len(f0)
    if n == 1: return [(0, L)]
    v = f0 > 0; e = np.log(sp.sum(axis=1) + 1e-12)
    band = slice(int(100 / (SR / 2) * (sp.shape[1] - 1)), int(3500 / (SR / 2) * (sp.shape[1] - 1)))
    eb = np.convolve(10 * np.log10(sp[:, band].sum(axis=1) + 1e-20), np.ones(5) / 5, 'same')
    pk, pr = signal.find_peaks(np.where(v, eb, eb.min() - 10), prominence=2.5, distance=8)
    if len(pk) >= n:
        pk = np.sort(pk[np.argsort(pr['prominences'])[-n:]])
        cuts = [0]
        for k in range(n - 1):
            lo, hi = pk[k] + 2, pk[k + 1] - 1
            seg = ~v[lo:hi]
            if seg.any():                                      # an unvoiced consonant between: it starts the next syllable
                u = np.where(seg)[0]; c = lo + u[0] + (u[-1] - u[0]) // 3
            else:
                c = lo + int(np.argmin(eb[lo:hi])) if hi > lo else (pk[k] + pk[k + 1]) // 2
            cuts.append(max(cuts[-1] + 3, min(L - 3, c)))
        cuts.append(L)
        return [(cuts[i], cuts[i + 1]) for i in range(n)]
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
    for i, (a, b) in enumerate(out):
        if not v[a:b].any():
            if i > 0 and v[out[i - 1][0]:out[i - 1][1]].any():
                pa, pb = out[i - 1]; vv = np.where(v[pa:pb])[0] + pa; m = vv[int(len(vv) * .6)]
                out[i - 1] = (pa, m); out[i] = (m, b)
            elif i + 1 < len(out):
                na, nb = out[i + 1]; vv = np.where(v[na:nb])[0] + na
                if len(vv): m = vv[int(len(vv) * .4)]; out[i] = (a, m); out[i + 1] = (m, nb)
    return out


# Syllables whose vowel runs into a liquid ("sil-", "-tle"): the l is as steady as a vowel, so the hold is looked
# for in the front part only (else "silver" is held on its l and turns into "so-far"). Episodes opt in via songdefs.
FRONT = set()


def steady(cep, front=1.0):
    """The steadiest stretch of a vowel (least spectral change): (start, end) frames within it.
    front < 1 looks for it only in that leading fraction of the vowel."""
    L = len(cep)
    if L < 8: return 0, L
    flux = np.r_[0, np.linalg.norm(np.diff(cep, axis=0), axis=1)]
    W = max(4, int(L * .35 * front)); c = np.convolve(flux, np.ones(W), 'valid')
    lo = int(L * .15); hi = max(lo + 1, min(len(c), L - W - int(L * .1) + 1, int(L * front) - W + 1))
    s0 = lo + int(np.argmin(c[lo:hi])) if hi > lo else int(np.argmin(c))
    return s0, s0 + W


def glide(target, fn=9.0, zeta=.55):
    """Second-order response of the pitch to the note steps (cents): smooth glide with a little overshoot."""
    w = 2 * np.pi * fn; dt = 1.0 / FR
    x = np.empty_like(target); x[0] = target[0]; v = 0.0
    for i in range(1, len(target)):
        a = w * w * (target[i] - x[i - 1]) - 2 * zeta * w * v
        v += a * dt; x[i] = x[i - 1] + v * dt
    return x


def peq(y, f, gain_db, q):
    """RBJ peaking EQ."""
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], y)


def voice_eq(y, who):
    y = signal.sosfilt(signal.butter(2, 85 if who in MALE else 140, 'high', fs=SR, output='sos'), y)
    y = peq(y, 300 if who in MALE else 420, -2.0, 1.0)      # less boxy
    y = peq(y, 3000, 3.0, 1.1)                               # singer's formant: brighter, carries over the band
    y = signal.sosfilt(signal.butter(2, 12000, 'low', fs=SR, output='sos'), y)
    return y


# ───────── the performance ─────────
_WORLD = {}


def perform(src, bounds, notes, bpm, shift, take):
    """One sung performance of a phrase. src: phrase audio; bounds: per-word (start, end) seconds;
    notes: [(note, beats, syl)]; returns (audio float32, voiced envelope at FR)."""
    rng = np.random.default_rng(1000 * take + len(notes))
    spb = 60.0 / bpm
    key = (id(src), len(src))
    if key not in _WORLD: _WORLD[key] = world(src)
    f0, sp, ap = _WORLD[key]
    nF = len(f0)
    # syllables in source frames
    syl = []
    for (w, idxs), (a_s, b_s) in zip(units_of(notes), bounds):
        a, b = int(a_s * FR), min(nF, max(int(a_s * FR) + 4, int(round(b_s * FR))))
        for (sa, sb) in split_syllables(f0[a:b], sp[a:b], len(idxs)):
            syl.append((a + sa, a + sb))
    n = len(notes)
    beat0 = np.cumsum([0] + [d for _, d, _ in notes])[:-1]
    t_on = PRE + beat0 * spb                                   # vowel onsets (seconds, phrase clock)
    # each syllable = onset (consonants and glides before the vowel) + nucleus (the vowel itself) + coda
    lowband = ap[:, :max(2, int(1000 / (SR / 2) * (ap.shape[1] - 1)))].mean(axis=1)
    band = slice(int(100 / (SR / 2) * (sp.shape[1] - 1)), int(3500 / (SR / 2) * (sp.shape[1] - 1)))
    edb = 10 * np.log10(sp[:, band].sum(axis=1) + 1e-20)
    efull = 10 * np.log10(sp.sum(axis=1) + 1e-20)
    periodic = (f0 > 0) & (lowband < .5)
    vprof = np.median(ap[periodic], axis=0) if periodic.sum() > 10 else np.full(ap.shape[1], .05)
    lsp_c = np.fft.irfft(np.log(sp + 1e-16), axis=1)[:, 1:24]     # cepstrum: the vowel's shape, without the pitch
    parts = []
    for i, (a, b) in enumerate(syl):
        e = edb[a:b]; ok = periodic[a:b] & (e > e.max() - 14)
        runs, j = [], 0
        while j < len(ok):
            if ok[j]:
                k = j
                while k < len(ok) and ok[k]: k += 1
                runs.append((j, k)); j = k
            else: j += 1
        if runs and max(r[1] - r[0] for r in runs) >= 6:
            r = max(runs, key=lambda r: e[r[0]:r[1]].sum()); n0, n1 = a + r[0], a + r[1]; forced = False
        else:                                                  # no clear vowel (a whispered "to"): use the loudest stretch
            c = a + int(np.argmax(e)); half = max(4, min(10, (b - a) // 4))
            n0, n1 = max(a, c - half), min(b, c + half); forced = True
        # trim the silence around the consonants (the TTS leaves small gaps between the syllables it was given)
        ef = efull[a:b]; quiet = ef < ef.max() - 32
        a2 = a
        while a2 < n0 and quiet[a2 - a]: a2 += 1
        b2 = b
        while b2 > n1 and quiet[b2 - 1 - a]: b2 -= 1
        parts.append(dict(on=(a2, n0), core=(n0, n1), coda=(n1, b2), forced=forced))
    # schedule each syllable on the output clock
    sched = []
    for i, p in enumerate(parts):
        on_len = min(p['on'][1] - p['on'][0], int(.16 * FR), int(.4 * notes[i - 1][1] * spb * FR) if i else 10 ** 6)
        start = t_on[i] * FR - on_len
        sched.append([start, on_len])
    total = t_on[-1] + notes[-1][1] * spb * .97 + .40
    F = int(total * FR) + 2
    src_idx = np.full(F, -1.0); kind = np.zeros(F, dtype=int)    # 0 silence, 1 onset, 2 core, 3 coda
    tgt = np.zeros(F); note_of = np.full(F, -1)
    for i, p in enumerate(parts):
        s0 = int(round(sched[i][0])); on_len = sched[i][1]
        vow = int(round(t_on[i] * FR))
        end = int(round(sched[i + 1][0])) if i + 1 < n else int(round((t_on[i] + notes[i][1] * spb * .97) * FR))
        end = max(end, vow + 6)
        coda_src = p['coda'][1] - p['coda'][0]
        if i == n - 1:                                         # the line's last word: its ending is spoken in full
            coda_len = min(coda_src, int(.30 * FR))
            end = int(round((t_on[i] + notes[i][1] * spb * .9) * FR)); end = max(end, vow + 6) + coda_len
        else:                                                  # word endings at natural speed, squeezed only if very long
            coda_len = min(coda_src, int(.16 * FR), int(.4 * (end - vow)))
        core_len = max(4, end - vow - coda_len)
        # onset consonant: natural speed (compressed if it was long)
        a, b = p['on']
        if on_len > 0:
            src_idx[s0:s0 + on_len] = np.linspace(a, b - 1, on_len); kind[s0:s0 + on_len] = 1
        # vowel core: attack and release at natural speed, steady middle stretched
        a, b = p['core']; Ls = max(1, b - a); Lo = core_len
        if Lo <= Ls:
            m = np.linspace(a, b - 1, Lo)
        else:                                                  # hold the steadiest part of the vowel, the glides into
            w0, w1 = steady(lsp_c[a:b], .55 if norm(notes[i][2]) in FRONT else 1.0)   # and out of it (l-, -r, -y) keep their natural speed
            hold = Lo - (Ls - (w1 - w0))
            m = np.concatenate([a + np.arange(w0), np.linspace(a + w0, a + w1 - 1, hold), a + np.arange(w1, Ls)])
        src_idx[vow:vow + Lo] = m[:max(0, min(Lo, F - vow))]; kind[vow:vow + Lo] = 2
        # coda consonant
        if coda_len > 0:
            a, b = p['coda']; c0 = vow + Lo
            src_idx[c0:c0 + coda_len] = np.linspace(a, a + coda_src - 1, coda_len)[:max(0, F - c0)]; kind[c0:c0 + coda_len] = 3
        # melody target from this vowel to the next one
        nxt = int(round(t_on[i + 1] * FR)) if i + 1 < n else F
        hz_c = 100 * (midi(notes[i][0]) + shift - 69)
        tgt[max(0, vow - 8 if i else s0 - 2):nxt] = hz_c; note_of[vow:nxt] = i   # the pitch moves just before the vowel
    tgt[:int(round(sched[0][0]))] = 100 * (midi(notes[0][0]) + shift - 69)
    cents = glide(tgt)
    tt = np.arange(F) / FR
    # vibrato: blooms after ~0.22 s on notes longer than ~0.45 s
    vib = np.zeros(F); am = np.zeros(F)
    rate = 5.5 + rng.uniform(-.25, .25)
    for i in range(n):
        dur = notes[i][1] * spb
        if dur < .44: continue
        rel = tt - t_on[i]; on = (note_of == i)
        depth = np.clip((rel - .22) / .28, 0, 1) * (38 + 8 * min(1, (dur - .44) / .8))
        ph = rng.uniform(0, 2 * np.pi)
        s = np.sin(2 * np.pi * rate * rel + ph)
        vib[on] = (depth * s)[on]; am[on] = (np.clip((rel - .22) / .28, 0, 1) * s)[on]
    # fine drift + a small scoop after unvoiced onsets
    drift = signal.sosfiltfilt(signal.butter(2, 5.0, fs=FR, output='sos'), rng.standard_normal(F)) * 18
    scoop = np.zeros(F)
    for i, p in enumerate(parts):
        if p['on'][1] - p['on'][0] > 3 or i == 0:
            vow = int(round(t_on[i] * FR)); k = np.arange(F) - vow
            scoop += np.where((k >= -3) & (k < 14), -45 * (1 - np.clip(k / 14, 0, 1)), 0)
    hz = 440 * 2 ** ((cents + vib + drift + scoop) / 1200)
    # build WORLD parameters on the output clock
    K = sp.shape[1]
    spo = np.full((F, K), 1e-16); apo = np.ones((F, ap.shape[1])); f0o = np.zeros(F)
    lsp = np.log(sp + 1e-16)
    have = src_idx >= 0
    ii = np.where(have)[0]; si = np.clip(src_idx[ii], 0, nF - 1)
    lo = np.floor(si).astype(int); hi = np.minimum(lo + 1, nF - 1); w = (si - lo)[:, None]
    spo[ii] = np.exp(lsp[lo] * (1 - w) + lsp[hi] * w)
    apo[ii] = ap[lo] * (1 - w) + ap[hi] * w
    near = np.round(si).astype(int)
    voiced = np.zeros(F, dtype=bool); voiced[ii] = periodic[near]   # consonants keep their own voicing
    core = kind == 2
    voiced[core] = True                                        # the held vowel never drops out
    f0o[voiced] = hz[voiced]
    weak = np.zeros(F, dtype=bool); weak[ii] = ~periodic[near]
    apo[core & weak] = vprof                                   # a breathy frame inside a vowel: give it a clean voice
    apo[core] = apo[core] ** 1.6                               # cleaner, more singing-like vowels
    # loudness shape: crisp consonants, a gentle swell on long notes, loudness moving with the vibrato
    g = np.ones(F)
    g[kind == 1] = 1.5 if take == 0 else .35; g[kind == 3] = 1.4 if take == 0 else .35   # the double carries vowels only
    last = np.where(note_of == n - 1)[0]
    if take == 0 and len(last): g[last[0]:][kind[last[0]:] == 3] = 2.0      # the line's last word ends clearly ("seeds", "Lord's")
    for i in range(n):
        dur = notes[i][1] * spb; on = note_of == i
        if dur >= .6:
            rel = np.clip((tt - t_on[i]) / dur, 0, 1)
            g[on & core] *= (10 ** ((1.2 * np.sin(np.pi * rel)) / 20))[on & core]
    g *= 10 ** ((.7 * am) / 20)
    vc = np.where(core)[0]                                     # soften only the end of the last vowel, never a final consonant
    if len(vc) and not (kind[vc[-1] + 1:] == 3).any():
        e = vc[-1]; r = min(8, e); g[e - r:e + 1] *= np.linspace(1, .3, r + 1)
    spo *= (g ** 2)[:, None]
    y = pw.synthesize(f0o, np.ascontiguousarray(spo), np.ascontiguousarray(apo), SR, FP).astype(np.float32)
    env = (kind > 0).astype(float)
    return y, env


def render_voice(who, notes, bpm, shift, src, take=0):
    x, bounds = src
    y, env = perform(x, bounds, notes, bpm, shift, take)
    y = voice_eq(y.astype(np.float64), who)
    return y.astype(np.float32), env


def build_piece(name, lines, bpm, sources, length):
    out = np.zeros((int(length * SR), 2), dtype=np.float32)
    mouths = []
    spb = 60.0 / bpm
    shift = PARTS[name]
    for line in lines:
        role, at, notes, text = line[:4]
        harm = line[4] if len(line) > 4 else None
        for who in GROUPS[role]:
            if who not in shift: continue
            mel = notes if not (harm and who == 'HAZEL') else [(h, d, s) for h, (_, d, s) in zip(harm, notes)]
            src = sources[(who, tts_text(notes))]
            y, env = render_voice(who, mel, bpm, shift[who], src, 0)
            dbl = DOUBLE.get(name, role != 'SAMMY' or name != 'pipsong')
            if dbl == 'group': dbl = role != 'SAMMY'                   # a solo line stays a single voice
            if dbl:                                                    # double-track: a second, slightly different take
                y2, _ = render_voice(who, mel, bpm, shift[who] + .06, src, 1)
                d = int(.014 * SR); y2 = np.pad(y2, (d, 0))[:len(y)]; y2 = np.pad(y2, (0, len(y) - len(y2)))
            else:
                y2 = np.zeros_like(y)
            v = y[np.abs(y) > 1e-4]
            rms = np.sqrt(np.mean(v ** 2)) if len(v) else 1.0
            k = .11 * GAIN[who] / (rms + 1e-9)
            s = int((at * spb - PRE + LAG[who]) * SR); s0 = max(0, s)
            yy = y[s0 - s:]; yy2 = y2[s0 - s:]
            n = min(len(yy), len(out) - s0)
            if n <= 0: continue
            p = PAN[who]; p2 = p + .22 if p <= 0 else p - .22          # the double sits a little apart
            for ch, sgn in ((0, -1), (1, 1)):
                g1 = np.sqrt((1 + sgn * p) / 2); g2 = np.sqrt((1 + sgn * p2) / 2)
                out[s0:s0 + n, ch] += (yy[:n] * g1 + .42 * yy2[:n] * g2) * k
            # per-video-frame mouth envelope (24 fps) from the sung voice
            fr = int(SR / 24); e = []
            for q in range(0, n, fr):
                r = np.sqrt(np.mean(yy[q:q + fr] ** 2) + 1e-12) * k
                e.append(round(float(np.clip((20 * np.log10(r) + 42) / 26, 0, 1)), 3))
            mouths.append(dict(who=who, offset=round(s0 / SR, 3), dur=round(n / SR, 3), env=e))
    return out, mouths


def episode_songdefs(ep):
    p = os.path.join(tts.ROOT, ep, 'songdefs.py')
    if not os.path.exists(p): return None
    spec = importlib.util.spec_from_file_location(f'{ep}_songdefs', p)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


async def main(ep):
    m = tts.load_beats(ep)
    tts.CAST_ROWS = {**m.CAST, **{k: v for k, v in tts.SERIES_CAST.items() if k in m.CAST}}   # the series voices sing too
    tts.CACHE = os.path.join(tts.ROOT, 'build', 'tts_cache'); os.makedirs(tts.CACHE, exist_ok=True)
    sem = asyncio.Semaphore(int(os.environ.get('TTS_CONC', '2')))
    pieces = [('title', 't00', TITLE, TITLE_BPM, 11.0), ('song', 'm00', SONG, SONG_BPM, 27.0), ('pipsong', 'b29', PIPSONG, PIP_BPM, 6.4)]
    sd = episode_songdefs(ep)          # an episode with its own <ep>/songdefs.py lists its pieces there
    if sd:
        SYL_CONT.update(getattr(sd, 'SYL_CONT', set())); SYLS.update(getattr(sd, 'SYLS', {})); SAY.update(getattr(sd, 'SAY', {}))
        FRONT.update(getattr(sd, 'FRONT', set()))
        pieces = []
        for name, beat, lines, bpm, length, parts, dbl in sd.PIECES:
            pieces.append((name, beat, lines, bpm, length)); PARTS[name] = parts; DOUBLE[name] = dbl
    only = set(a for a in sys.argv[2:] if not a.startswith('--'))
    jobs = {}
    for name, _, lines, _, _ in pieces:
        for line in lines:
            for who in GROUPS[line[0]]:
                if who in PARTS[name]: jobs[(who, tts_text(line[2]))] = None
    keys = list(jobs)
    qres = qwen_phrases(keys) if tts.ENGINE == 'qwen' else {}
    rest = [k for k in keys if k not in qres]
    eres = dict(zip(rest, await asyncio.gather(*(phrase_tts(w, txt, sem) for w, txt in rest))))
    res = [qres.get(k) or eres[k] for k in keys]
    sources = {}
    for k, (x, b) in zip(keys, res):
        notes = next(l[2] for _, _, ls, _, _ in pieces for l in ls if tts_text(l[2]) == k[1])
        al = align_words(notes, b)
        if al is None: raise SystemExit(f'word timings did not match for {k}: {b}')
        sources[k] = (x, al)
    out = os.path.join(tts.ROOT, 'build', ep, 'songs'); os.makedirs(out, exist_ok=True)
    lyrics, sung, sungwords = [], [], []
    for name, beat, lines, bpm, length in pieces:
        y, mouths = build_piece(name, lines, bpm, sources, length)
        peak = np.max(np.abs(y)) or 1
        if not only or name in only:
            sf.write(os.path.join(out, name + '.wav'), y / peak * .8, SR)
        spb = 60.0 / bpm
        for line in lines:
            role, at, notes, text = line[:4]
            dur = sum(d for _, d, _ in notes) * spb + .35
            lyrics.append([beat, round(at * spb, 3), round(dur, 3), '♪ ' + text.strip('♪ ') + ' ♪'])
            beat0 = np.cumsum([0] + [d for _, d, _ in notes])
            sungwords.append(dict(beat=beat, start=round(at * spb, 3), end=round((at + beat0[-1]) * spb, 3),
                                  words=[round((at + beat0[ix[0]]) * spb, 3) for _, ix in words_of(notes)]))
        for mo in mouths: sung.append(dict(beat=beat, **mo))
        print(name, f'{len(y) / SR:.1f}s', len(mouths), 'voice passes')
    json.dump(lyrics, open(os.path.join(tts.ROOT, 'build', ep, 'lyrics.json'), 'w'), indent=1)
    json.dump(sung, open(os.path.join(tts.ROOT, 'build', ep, 'sung.json'), 'w'))
    json.dump(sungwords, open(os.path.join(tts.ROOT, 'build', ep, 'sungwords.json'), 'w'))   # karaoke: when each word is sung


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'ep001'))
