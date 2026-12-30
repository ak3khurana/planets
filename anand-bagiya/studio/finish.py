"""Final assembly: parallel frame render -> episode master; standalone song cuts; thumbnails.

python3 finish.py <build_dir> <song_dir> [--workers 4] [--only episode|songs|thumbs]
build_dir holds timeline.json + mix.wav from pilot/episode.py."""
import json
import os
import subprocess
import sys
import concurrent.futures as cf

HERE = os.path.dirname(os.path.abspath(__file__))
COMP = os.path.join(HERE, "comp")
FPS = 24


def sh(cmd, **kw):
    subprocess.run(cmd, shell=True, check=True, executable="/bin/bash", **kw)


def frames_in(path):
    r = subprocess.run(f"ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 {path}",
                       shell=True, capture_output=True, text=True)
    try:
        return int(r.stdout.strip())
    except ValueError:
        return -1


def render_chunk(tl, f0, f1, out):
    if os.path.exists(out) and frames_in(out) == f1 - f0:
        return out
    tmp = out + ".tmp.mp4"
    sh(f"set -o pipefail; node {COMP}/render.js {tl} {f0} {f1} | ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgba -s 1920x1080 -r {FPS} -i - "
       f"-c:v libx264 -preset fast -crf 17 -tune animation -pix_fmt yuv420p -g 48 {tmp}")
    n = frames_in(tmp)
    if n != f1 - f0:
        raise RuntimeError(f"chunk {out}: {n} frames, expected {f1 - f0}")
    os.replace(tmp, out)
    return out


def render_video(tl_path, out_mp4, workers=4, chunk_s=60):
    tl = json.load(open(tl_path))
    n = int(round(tl["duration"] * FPS))
    cdir = out_mp4 + ".chunks"
    os.makedirs(cdir, exist_ok=True)
    step = chunk_s * FPS
    jobs = [(i, min(n, i + step)) for i in range(0, n, step)]
    with cf.ThreadPoolExecutor(workers) as ex:
        outs = list(ex.map(lambda j: render_chunk(tl_path, j[0], j[1], os.path.join(cdir, f"c{j[0]:07d}.mp4")), jobs))
    lst = os.path.join(cdir, "list.txt")
    with open(lst, "w") as f:
        f.writelines(f"file '{os.path.abspath(o)}'\n" for o in outs)
    sh(f"ffmpeg -y -loglevel error -f concat -safe 0 -i {lst} -c copy {out_mp4}")
    return out_mp4


def mux(video, audio, out, ss=None, to=None):
    sh(f"ffmpeg -y -loglevel error -i {video} -i {audio} -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest "
       f"-movflags +faststart {out}")


def end_clip(build, secs=12.0):
    """A shared end screen for song cuts (logo, 'more songs', end-screen frames), with a soft bed."""
    out = os.path.join(build, "endcard.mp4")
    if os.path.exists(out):
        return out
    tl = dict(fps=FPS, duration=secs, noWatermark=True, perfs=[], emotions=[], looks=[], actions=[], captions=[], fx=[],
              shots=[dict(t0=0, t1=secs, set="garden_night", sky="night", preset="night", actors=[], cam=[dict(t=0, fit="wide", on=[])],
                          props=[], free=[], particles="fireflies", trans=None,
                          card=dict(type="end", plate="garden_night", sky="night", preset="night", title="और गाने सुनो!",
                                    next="आनंद बगिया", line3="गीतों में बाइबल की कहानियाँ", particles="fireflies"))])
    p = os.path.join(build, "endcard.json")
    json.dump(tl, open(p, "w"), ensure_ascii=False)
    v = render_video(p, os.path.join(build, "endcard_v.mp4"), workers=1, chunk_s=60)
    sys.path.insert(0, os.path.join(HERE, "audio"))
    import numpy as np
    import wave
    import cues
    y = cues.cue("night", secs)
    y = y * (0.08 / (np.sqrt((y ** 2).mean()) + 1e-9))
    fade = np.linspace(0, 1, int(1.0 * 44100))
    y[: len(fade)] *= fade[:, None]
    y[-len(fade) * 2:] *= np.linspace(1, 0, len(fade) * 2)[:, None]
    a = os.path.join(build, "endcard.wav")
    with wave.open(a, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
    mux(v, a, out)
    return out


def song_cuts(build, song_dir, episode_video):
    tl = json.load(open(os.path.join(build, "timeline.json")))
    end = end_clip(build)
    outs = []
    for i, s in enumerate(tl["songs"]):
        key = s["key"]
        if key == "theme":
            continue
        pre, post = 0.6, 0.4
        t0, t1 = max(0, s["t0"] - pre), s["t1"] + post
        d = t1 - t0
        ban = os.path.join(build, f"banner_{key}.png")
        title = s["title"].replace(" (रिप्राइज़)", "")
        sh(f'node {COMP}/banner.js "{title}" "आनंद बगिया · छोटा दाऊद, बड़ा परमेश्वर" {ban}')
        body = os.path.join(build, f"song_{key}_body.mp4")
        # picture from the episode, sound from the clean song master; banner fades in at 0.8 s and out at 6 s
        # the still banner must be looped into a stream, or it is a single frame at t=0 and never fades in;
        # the song is delayed with real silence (not a start offset) so the audio track starts at 0
        lead_ms = int(round((s["t0"] - t0) * 1000))
        sh(f"ffmpeg -y -loglevel error -ss {t0:.3f} -t {d:.3f} -i {episode_video} -loop 1 -framerate {FPS} -t 7 -i {ban} "
           f"-i {os.path.join(song_dir, key + '.wav')} "
           f"-filter_complex \"[1:v]format=rgba,fade=in:st=0.8:d=0.5:alpha=1,fade=out:st=6:d=0.6:alpha=1[b];"
           f"[0:v][b]overlay=0:0:eof_action=pass,fade=in:st=0:d=0.4[v];"
           f"[2:a]adelay={lead_ms}:all=1,apad,atrim=0:{d:.3f},afade=out:st={d - 0.5:.3f}:d=0.5,aresample=48000[a]\" "
           f"-map \"[v]\" -map \"[a]\" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 {body}")
        out = os.path.join(build, "songs", f"{i:02d}_{key}.mp4")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        lst = os.path.join(build, f"song_{key}.txt")
        with open(lst, "w") as f:
            f.write(f"file '{os.path.abspath(body)}'\nfile '{os.path.abspath(end)}'\n")
        sh(f"ffmpeg -y -loglevel error -f concat -safe 0 -i {lst} -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p "
           f"-c:a aac -b:a 192k -ar 48000 -movflags +faststart {out}")
        outs.append(out)
        print("song cut", out, flush=True)
    return outs


if __name__ == "__main__":
    build = sys.argv[1]
    song_dir = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else None   # only for films with songs
    workers = int(sys.argv[sys.argv.index("--workers") + 1]) if "--workers" in sys.argv else 4
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
    ep_v = os.path.join(build, "episode_video.mp4")
    ep = os.path.join(build, "chhota_daud_bada_parmeshwar.mp4")
    if only in (None, "episode"):
        render_video(os.path.join(build, "timeline.json"), ep_v, workers)
        mux(ep_v, os.path.join(build, "mix.wav"), ep)
        print("episode", ep, flush=True)
    if only in (None, "songs") and song_dir and json.load(open(os.path.join(build, "timeline.json"))).get("songs"):
        song_cuts(build, song_dir, ep_v)
    if only in (None, "thumbs"):
        sh(f"node {COMP}/thumb.js {os.path.join(HERE, '..', 'pilot', 'thumbs.json')} {os.path.join(build, 'thumbs')}")
