"""Builds the narration (scratch voice), the captions and the shot timeline for an episode.

    python3 narrate.py 001-script.json build/001

Writes build/001/{timeline.json, narration.wav, captions.srt}.
The voice here is a synthetic *scratch track* for timing the animatic;
the release version replaces narration.wav with a human recording and
re-times with the same script (durations come from the audio).
"""
import asyncio, json, os, subprocess, sys
import certifi
if os.path.exists("/root/.ccr/ca-bundle.crt"):  # sandboxed build machines re-terminate TLS
    certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts

SR = 48000


def dur(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path])
    return float(out)


async def tts(text, voice, rate, pitch, mp3, tries=8):
    """The free voice endpoint drops connections now and then: retry with backoff."""
    for k in range(tries):
        words = []
        try:
            c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
            with open(mp3, "wb") as fh:
                async for chunk in c.stream():
                    if chunk["type"] == "audio":
                        fh.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        words.append((chunk["offset"] / 1e7, (chunk["offset"] + chunk["duration"]) / 1e7, chunk["text"]))
            return words
        except Exception as e:
            print(f"   retry {k + 1}: {type(e).__name__}")
            await asyncio.sleep(1.5 * (k + 1))
    raise RuntimeError("voice service unavailable")


def srt_time(t):
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f"{int(h):02}:{int(m):02}:{int(s):02},{int(round((s - int(s)) * 1000)):03}"


def captions(words, t0, text):
    """Group word timings into short caption lines, breaking at sentence ends."""
    out, cur = [], []
    ends = set(".!?")
    # map words back onto punctuation from the source text
    toks = text.replace("...", "…").split()
    ti = 0
    for (a, b, w) in words:
        disp = w
        while ti < len(toks):
            tok = toks[ti]
            ti += 1
            if w.strip("’'").lower() in tok.lower().replace("’", "'") or tok.strip(",.!?;:…").lower() == w.lower():
                disp = tok
                break
        cur.append((a, b, disp))
        if disp[-1:] in ends or disp.endswith("…") or len(cur) >= 8 or (disp.endswith(",") and len(cur) >= 5):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [(t0 + g[0][0], t0 + g[-1][1] + 0.15, " ".join(x[2] for x in g)) for g in out]


async def main(script_path, outdir):
    os.makedirs(outdir, exist_ok=True)
    S = json.load(open(script_path))
    t, shots, cues, parts = 0.0, [], [], []
    for i, seg in enumerate(S["timeline"]):
        shot = {k: v for k, v in seg.items() if k != "say"}
        pre = seg.get("pre", 0.3 if "say" in seg else 0)
        if "say" in seg:
            mp3 = os.path.join(outdir, f"seg{i:02}.mp3")
            words = await tts(seg["say"], S["voice"], S["rate"], S["pitch"], mp3)
            d = dur(mp3)
            shot.update(start=round(t, 3), voice=round(t + pre, 3), vdur=round(d, 3), text=seg["say"])
            cues += captions(words, t + pre, seg["say"])
            parts.append((t + pre, mp3))
            t += pre + d + seg.get("post", 0.6)
        else:
            shot.update(start=round(t, 3))
            t += seg["dur"]
        shot["end"] = round(t, 3)
        shots.append(shot)
        print(f"{i:02} {shot.get('card', shot['scene']):16} {shot['start']:7.2f} → {shot['end']:7.2f}")
    total = round(t + 0.5, 3)

    # one continuous narration track
    import numpy as np
    track = np.zeros(int(total * SR) + SR, dtype=np.float32)
    for (at, mp3) in parts:
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
        a = np.frombuffer(raw, dtype=np.float32)
        s = int(at * SR)
        track[s:s + len(a)] += a
    peak = np.abs(track).max() or 1
    track *= 0.89 / peak
    pcm = (np.clip(track[: int(total * SR)], -1, 1) * 32767).astype("<i2")
    import wave
    with wave.open(os.path.join(outdir, "narration.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

    with open(os.path.join(outdir, "captions.srt"), "w") as fh:
        for n, (a, b, line) in enumerate(cues, 1):
            fh.write(f"{n}\n{srt_time(a)} --> {srt_time(b)}\n{line}\n\n")
    json.dump({**{k: v for k, v in S.items() if k != "timeline"}, "duration": total, "shots": shots},
              open(os.path.join(outdir, "timeline.json"), "w"), indent=1, ensure_ascii=False)
    print(f"total {total:.1f}s, {len(cues)} captions")


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2]))
