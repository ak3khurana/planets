# Render one sung line in several melodic variants (one voice, no double) and transcribe each, to find a melody
# and spellings that keep the words intelligible.
# usage: EP=ep003 python3 tools/linetest.py '[{"label":"A","who":"SAMMY","bpm":96,"shift":0,"notes":[["D4",1,"How"],...]}]'
#   env NOSYLS=1 ignores the episode's SYLS; XSYLS='{"word":["syl","la"]}', XSAY='{"laaa":"la"}', XFRONT='["word"]' try overrides.
#   wavs are written to build/<EP>/songtest/lt<k>.wav
import asyncio, os, sys, re, difflib, json
EP = os.environ.get('EP', 'ep002')   # episode id, e.g. EP=ep003 python3 tools/linetest.py '<json>'
import numpy as np, soundfile as sf
sys.path.insert(0, '/home/user/planets/little-oak/video/lib')
import songs, tts
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
sd = songs.episode_songdefs(EP)
songs.SYL_CONT.update(sd.SYL_CONT); songs.SAY.update(sd.SAY)
if not os.environ.get("NOSYLS"): songs.SYLS.update(sd.SYLS)
songs.FRONT.update(json.loads(os.environ.get("XFRONT", "[]"))); songs.SYLS.update(json.loads(os.environ.get("XSYLS", "{}"))); songs.SAY.update(json.loads(os.environ.get("XSAY", "{}")))
m = tts.load_beats(EP); tts.CAST_ROWS = m.CAST; tts.CACHE = '/home/user/planets/little-oak/video/build/tts_cache'
W = WhisperModel("small.en", device="cpu", compute_type="int8")
OUT = f'/home/user/planets/little-oak/video/build/{EP}/songtest'; os.makedirs(OUT, exist_ok=True)
V = json.loads(sys.argv[1])   # [{"who":..., "bpm":96, "shift":0, "notes":[[n,d,syl],...], "ref":"..."}]
for k, v in enumerate(V):
    notes = [tuple(n) for n in v['notes']]
    x, b = asyncio.run(songs.phrase_tts(v.get('who', 'SAMMY'), songs.tts_text(notes), asyncio.Semaphore(2)))
    al = songs.align_words(notes, b)
    if al is None: print(k, 'ALIGN FAIL', b); continue
    y, env = songs.render_voice(v.get('who', 'SAMMY'), notes, v.get('bpm', 96), v.get('shift', 0), (x, al), 0)
    sf.write(os.path.join(OUT, f'lt{k}.wav'), y, 48000)
    hyp = ' '.join(s.text for s in W.transcribe(resample_poly(y, 1, 3).astype(np.float32), beam_size=5, language='en', condition_on_previous_text=False)[0]).strip()
    print(k, v.get('label', ''), '->', repr(hyp))
