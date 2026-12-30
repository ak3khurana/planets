"""Bonus compilation: every episode's song back to back -> videos/00_saare_gaane.mp4
Run after all episodes are rendered: python3 jukebox.py
Cuts each song scene out of videos/<id>.mp4 (with short fades), then joins them."""
import json
import os
import subprocess
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FADE = 0.35


def main():
    ids = sorted(d for d in os.listdir(os.path.join(ROOT, "build")) if d[:2].isdigit())
    tmp = tempfile.mkdtemp(prefix="jukebox_")
    parts, chapters, t = [], [], 0.0
    for bid in ids:
        tl = json.load(open(os.path.join(ROOT, "build", bid, "timeline.json")))
        sc = next(s for s in tl["scenes"] if s["type"] == "song")
        # start a beat before the song scene (end of the iris wipe), end after the last chant
        s, e = sc["start"] + 0.4, sc["end"] - 0.4
        d = e - s
        out = os.path.join(tmp, bid + ".mp4")
        vf = f"fade=t=in:st=0:d={FADE},fade=t=out:st={d - FADE:.3f}:d={FADE}"
        af = f"afade=t=in:st=0:d={FADE},afade=t=out:st={d - FADE:.3f}:d={FADE}"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s:.3f}", "-i",
                        os.path.join(ROOT, "videos", bid + ".mp4"), "-t", f"{d:.3f}",
                        "-vf", vf, "-af", af, "-c:v", "libx264", "-preset", "fast", "-crf", "20",
                        "-tune", "animation", "-pix_fmt", "yuv420p", "-r", "30",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "44100", out], check=True)
        parts.append(out)
        chapters.append((t, f"{tl['ep']['hi']} का गाना ({tl['ep']['en']})"))
        t += d
        print(bid, f"{d:.1f}s")
    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as f:
        f.writelines(f"file '{p}'\n" for p in parts)
    dst = os.path.join(ROOT, "videos", "00_saare_gaane.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                    "-c", "copy", "-movflags", "+faststart", dst], check=True)
    # upload text
    chap = "\n".join(f"{int(s) // 60}:{int(s) % 60:02d} {lab}" for s, lab in chapters)
    names = ", ".join(json.load(open(os.path.join(ROOT, "build", b, "timeline.json")))["ep"]["hi"] for b in ids)
    with open(os.path.join(ROOT, "youtube", "00_saare_gaane.txt"), "w") as f:
        f.write(f"""TITLE (हिंदी):
सब्ज़ियों के 20 गाने 🎵 सब्ज़ी सितारे – सारे गाने एक साथ | Vegetable Songs in Hindi for Kids

TITLE (English alt):
20 Vegetable Songs in Hindi 🎵 Sabzi Sitare Jukebox | Hindi Rhymes for Kids

DESCRIPTION:
🌟 सब्ज़ी सितारे के सारे 20 गाने — एक साथ! मिट्ठू तोते और सब्ज़ी दोस्तों के साथ गाइए, नाचिए और सीखिए: {names}।

All 20 sing-along songs from Sabzi Sitare in one non-stop video — with on-screen Hindi lyrics, so children can read along. Every song ends with our catchphrase: सब्ज़ी खाओ, ताक़त पाओ! 💪

⏱️ गाने (Songs)
{chap}

📺 पूरे एपिसोड में पहेली, स्पेलिंग, सुपर पावर और क्विज़ भी है — सब्ज़ी सितारे प्लेलिस्ट देखिए!

#सब्ज़ीसितारे #HindiRhymes #VegetableSongs #बच्चोंकेगाने #HindiKidsSongs #Jukebox

TAGS:
सब्ज़ियों के गाने, vegetable songs in Hindi, Hindi rhymes jukebox, सब्ज़ी सितारे, Sabzi Sitare, बच्चों के गाने, Hindi nursery rhymes, kids songs Hindi, sabzi song, vegetables for kids, हिंदी कविता, Mitthu parrot

SETTINGS: Made for Kids = Yes • Category = Education • Language = Hindi
THUMBNAIL: thumbnails/00_saare_gaane.png
VIDEO: videos/00_saare_gaane.mp4
""")
    print("done", dst, f"{t:.1f}s")


if __name__ == "__main__":
    main()
