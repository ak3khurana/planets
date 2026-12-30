"""Transcribe every voice clip with Whisper and flag lines whose words drift from the script."""
import json, os, re, sys, difflib
from faster_whisper import WhisperModel
import soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts import load_beats, ROOT
ep = sys.argv[1] if len(sys.argv) > 1 else "ep001"
m = load_beats(ep)
idx = json.load(open(os.path.join(ROOT, "build", ep, "vo", "index.json")))
model = WhisperModel("base.en", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", re.sub(r"\{beat[^}]*\}", " ", s.lower()).replace("-", " ")).split()
rows = []
words = {}
for b in m.BEATS:
    if b["kind"] != "line": continue
    for v in idx[b["id"]]:
        x, sr = sf.read(os.path.join(ROOT, "build", ep, "vo", v["file"]), dtype="float32")
        x = resample_poly(x, 1, 3).astype("float32")
        segs, _ = model.transcribe(x, beam_size=3, language="en", word_timestamps=True)
        segs = list(segs)
        heard = " ".join(s.text for s in segs)
        words.setdefault(b["id"], {})[v["who"]] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in (s.words or [])]
        ref = norm(b.get("say", b["text"])); hyp = norm(heard)
        r = difflib.SequenceMatcher(None, ref, hyp).ratio()
        rows.append((r, b["id"], v["who"], " ".join(ref), heard.strip()))
rows.sort()
json.dump(words, open(os.path.join(ROOT, "build", ep, "words.json"), "w"))
out = os.path.join(ROOT, "build", ep, "asr_report.txt")
with open(out, "w") as f:
    for r, bid, who, ref, heard in rows:
        f.write(f"{r:.2f} {bid} {who}\n  REF: {ref}\n  ASR: {heard}\n")
print(f"{len(rows)} clips; mean similarity {sum(r[0] for r in rows)/len(rows):.3f}; below .85: {sum(1 for r in rows if r[0] < .85)}")
