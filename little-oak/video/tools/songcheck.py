# Pitch accuracy of each sung line (lead voices) and line-by-line ASR of the built piece.
# usage: EP=ep003 python3 tools/songcheck.py [pitch] [asr]   (run after python3 lib/songs.py ep003)
import asyncio, os, sys, re, difflib, json
import numpy as np, pyworld as pw, soundfile as sf
sys.path.insert(0, '/home/user/planets/little-oak/video/lib')
import songs, tts
from songdefs import midi
EP = os.environ.get('EP', 'ep002')   # episode id, e.g. EP=ep003 python3 tools/songcheck.py
sd = songs.episode_songdefs(EP)
songs.SYL_CONT.update(sd.SYL_CONT); songs.SYLS.update(sd.SYLS); songs.SAY.update(sd.SAY)
for name, beat, lines, bpm, length, parts, dbl in sd.PIECES: songs.PARTS[name] = parts
m = tts.load_beats(EP); tts.CAST_ROWS = m.CAST; tts.CACHE = '/home/user/planets/little-oak/video/build/tts_cache'
OUT = f'/home/user/planets/little-oak/video/build/{EP}/songtest'; os.makedirs(OUT, exist_ok=True)
mode = set(sys.argv[1:]) or {'pitch', 'asr'}
async def get(who, notes):
    x, b = await songs.phrase_tts(who, songs.tts_text(notes), asyncio.Semaphore(2))
    return x, songs.align_words(notes, b)
if 'pitch' in mode:
    allerr = []
    for pname, lines, bpm in [(p[0], p[2], p[3]) for p in sd.PIECES if p[0] != 'title']:   # every piece the episode builds, except the shared title chant
        spb = 60 / bpm
        for li, line in enumerate(lines):
            role, at, notes, text = line[:4]
            for who in (['SAMMY', 'GRANDPA'] if role == 'ALL' else ['SAMMY']):
                sh = songs.PARTS[pname][who]
                y, env = songs.render_voice(who, notes, bpm, sh, asyncio.run(get(who, notes)), 0)
                sf.write(f'{OUT}/{pname}{li}_{who}.wav', y, songs.SR)
                x = y.astype(np.float64)
                f0, t = pw.harvest(x, songs.SR, f0_floor=60, f0_ceil=1000, frame_period=5.0)
                fe = np.array([20*np.log10(np.sqrt(np.mean(x[int(q*songs.SR):int(q*songs.SR)+240]**2))+1e-9) for q in t])
                beat0 = np.cumsum([0] + [d for _, d, _ in notes])[:-1]
                errs = []
                for i, (nm, d, syl) in enumerate(notes):
                    a = songs.PRE + beat0[i] * spb; dur = d * spb
                    win = (t >= a + .25 * dur) & (t < a + .8 * dur)
                    seg = win & (f0 > 0) & (fe > (fe[win].max() if win.any() else 0) - 10)
                    if seg.sum() < 3: errs.append(f'{syl}:--'); continue
                    target = midi(nm) + sh
                    c = 100 * (12 * np.log2(np.median(f0[seg]) / 440) + 69 - target)
                    allerr.append(abs(c)); errs.append(f'{syl}:{c:+.0f}')
                print(f'{pname}{li} {who:7s}', ' '.join(errs))
    a = np.array(allerr); print(f'PITCH mean |err| {a.mean():.1f} c; within 25c {np.mean(a < 25) * 100:.1f}% of {len(a)} notes')
if 'asr' in mode:
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    W = WhisperModel("small.en", device="cpu", compute_type="int8")
    NUM = {'0': ' zero ', '1': ' one ', '2': ' two ', '3': ' three ', '4': ' four ', '5': ' five ', '6': ' six ', '7': ' seven ', '8': ' eight ', '9': ' nine ', '10': ' ten ', '16': ' sixteen ', '24': ' twenty four '}
    def norm(t):
        t = re.sub(r'\d+', lambda m: NUM.get(m.group(0), m.group(0)), t.lower()).replace('-', ' ')
        return re.sub(r"[^a-z ]", '', t).split()
    for pname, lines, bpm in [(p[0], p[2], p[3]) for p in sd.PIECES if p[0] != 'title']:
        y, sr = sf.read(f'/home/user/planets/little-oak/video/build/{EP}/songs/{pname}.wav'); y = y.mean(1)
        spb = 60 / bpm; tot = hit = 0
        for i, l in enumerate(lines):
            a = max(0, l[1] * spb - .35); b = (lines[i + 1][1] * spb - .1) if i + 1 < len(lines) else len(y) / sr
            seg = resample_poly(y[int(a * sr):int(b * sr)], 1, 3).astype(np.float32)
            hyp = ' '.join(s.text for s in W.transcribe(seg, beam_size=5, language='en', condition_on_previous_text=False)[0]).strip()
            r = norm(re.sub(r'\.\.\.', ' ', l[3])); h = norm(hyp)
            k = sum(bl.size for bl in difflib.SequenceMatcher(a=r, b=h).get_matching_blocks())
            tot += len(r); hit += k; print(f'  {k}/{len(r)} REF {" ".join(r)!r}  ASR {hyp!r}')
        print(f'ASR {pname}: {hit}/{tot} ({hit / tot:.0%})')
