"""Make the shareable copies of a finished build.

    python3 release.py <build> <release_dir> [--audio <song_dir>] [--only thumbs|film|songs|audio]

<build> is the folder finish.py wrote (the film master, songs/ and thumbs/).  The release holds:
  - thumbs/*.jpg   1280x720, under YouTube's 2 MB limit, ready to upload; *_phone.png are the size checks
  - <film>_720p.mp4  the whole film, two-pass to fit under GitHub's 100 MB file limit
  - captions_hi.srt, captions_en.srt  Hindi and English captions for YouTube, from the dialogue timeline
  - songs/*.mp4    song cuts at 720p, only for a film that has songs
The 1080p master stays in the build folder: that is the file to upload to YouTube.
"""
import glob
import os
import subprocess
import sys

from PIL import Image

FILM = "chhota_daud_bada_parmeshwar"
LIMIT_MB = 95          # GitHub refuses files over 100 MB


def sh(cmd):
    subprocess.run(cmd, shell=True, check=True, executable="/bin/bash")


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def thumbs(build, rel):
    os.makedirs(f"{rel}/thumbs", exist_ok=True)
    for p in sorted(glob.glob(f"{build}/thumbs/*.png")):
        name = os.path.basename(p)
        if not name[:2].isdigit():      # banner_bg.png and other working images are not thumbnails
            continue
        if name.endswith("_phone.png"):
            Image.open(p).save(f"{rel}/thumbs/{name}")
            continue
        out = f"{rel}/thumbs/{name[:-4]}.jpg"
        im = Image.open(p).convert("RGB").resize((1280, 720), Image.LANCZOS)
        for q in (93, 88, 82):
            im.save(out, quality=q, optimize=True, progressive=True)
            if os.path.getsize(out) < 1.9e6:
                break
        print("thumb", out, os.path.getsize(out) // 1024, "KB")


def film(build, rel):
    src = f"{build}/{FILM}.mp4"
    out = f"{rel}/{FILM}_720p.mp4"
    audio_k = 96
    video_k = int(LIMIT_MB * 8 * 1000 / duration(src) * 0.97) - audio_k
    log = f"{rel}/.x264pass"
    common = f"-vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -tune animation -b:v {video_k}k -pix_fmt yuv420p -g 48"
    sh(f"ffmpeg -y -loglevel error -i {src} {common} -pass 1 -passlogfile {log} -an -f mp4 /dev/null")
    sh(f"ffmpeg -y -loglevel error -i {src} {common} -pass 2 -passlogfile {log} -c:a aac -b:a {audio_k}k "
       f"-movflags +faststart {out}")
    for f in glob.glob(f"{log}*"):
        os.remove(f)
    print("film", out, round(os.path.getsize(out) / 1e6, 1), "MB at", video_k, "kbps")


def captions(build, rel):
    for lang in ("hi", "en"):
        src = f"{build}/captions_{lang}.srt"
        if os.path.exists(src):
            with open(src, encoding="utf-8") as f, open(f"{rel}/captions_{lang}.srt", "w", encoding="utf-8") as g:
                g.write(f.read())
            print("captions", f"{rel}/captions_{lang}.srt")


def songs(build, rel):
    os.makedirs(f"{rel}/songs", exist_ok=True)
    for p in sorted(glob.glob(f"{build}/songs/*.mp4")):
        out = f"{rel}/songs/{os.path.basename(p)}"
        sh(f"ffmpeg -y -loglevel error -i {p} -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow "
           f"-tune animation -crf 24 -maxrate 2500k -bufsize 5000k -pix_fmt yuv420p -c:a aac -b:a 160k "
           f"-movflags +faststart {out}")
        print("song", out, round(os.path.getsize(out) / 1e6, 1), "MB")


TITLES = {"theme": "00_aanand_bagiya", "charwaha": "01_mera_charwaha", "goliath": "02_main_hoon_goliath",
          "kankad": "03_paanch_kankad", "anthem": "04_mera_parmeshwar_bada_hai", "anthem_reprise": "05_main_chhota_vo_bada",
          "aashish": "06_aashish"}


def audio(song_dir, rel):
    os.makedirs(f"{rel}/audio", exist_ok=True)
    for key, name in TITLES.items():
        out = f"{rel}/audio/{name}.m4a"
        sh(f"ffmpeg -y -loglevel error -i {song_dir}/{key}.wav -c:a aac -b:a 192k -movflags +faststart {out}")
        print("audio", out, round(os.path.getsize(out) / 1e6, 1), "MB")


if __name__ == "__main__":
    build, rel = sys.argv[1], sys.argv[2]
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
    os.makedirs(rel, exist_ok=True)
    for name, fn in (("thumbs", thumbs), ("captions", captions), ("film", film), ("songs", songs)):
        if only in (None, name):
            fn(build, rel)
    if "--audio" in sys.argv and only in (None, "audio"):
        audio(sys.argv[sys.argv.index("--audio") + 1], rel)
