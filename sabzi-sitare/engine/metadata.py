"""YouTube metadata for every episode: python3 metadata.py
Writes youtube/<id>.txt (paste-ready title, description with chapters, tags) and youtube/all.json.
Chapter times come from build/<id>/timeline.json, so run build.py first."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
BUILD = os.path.join(ROOT, "build")
OUT = os.path.join(ROOT, "youtube")

CHAPTER = {
    "riddle": "पहेली – बूझो तो जानें! (Riddle)",
    "title": None,  # merged into the intro chapter
    "intro": "नमस्ते, {hi}! (Meet {en})",
    "spell": "चलो पढ़ें – {word} (Hindi spelling)",
    "song": "{hi} का गाना 🎵 (Sing-along)",
    "pehchan": "रंग, आकार, स्वाद (Colour, shape, taste)",
    "grow": "{hi} कैसे {ugta}? (How it grows)",
    "power": "सुपर पावर 💪 (Nutrition)",
    "funfact": "क्या आप जानते हैं? (Fun fact)",
    "kitchen": "रसोई में 🍳 (In the kitchen)",
    "quiz": "क्विज़ टाइम! ❓ (Quiz)",
    "habit": "आज की अच्छी आदत (Good habit)",
    "outro": "सब्ज़ी खाओ, ताक़त पाओ! (Goodbye)",
    "endcard": None,
}


def ts(sec):
    sec = int(sec)
    return f"{sec // 60}:{sec % 60:02d}"


def chapters(ep, tl):
    fmt = dict(hi=ep["hi"], en=ep["en"], word=ep["spell"]["word"],
               ugta="उगता है" if ep["gender"] == "m" else "उगती है")
    out = []
    seen_quiz = False
    for sc in tl["scenes"]:
        kind = sc["type"]
        if kind == "quiz":
            if seen_quiz:
                continue
            seen_quiz = True
        label = CHAPTER.get(kind)
        if label is None:
            continue
        start = 0 if kind == "riddle" else sc["start"]
        if kind == "intro":  # the title card sits just before the intro
            start = next(s["start"] for s in tl["scenes"] if s["type"] == "title")
        out.append([start, label.format(**fmt)])
    # YouTube: first chapter at 0:00, each at least 10 s long
    merged = []
    for i, (s, lab) in enumerate(out):
        nxt = out[i + 1][0] if i + 1 < len(out) else tl["duration"]
        if merged and nxt - s < 10:
            continue  # fold a too-short chapter into the previous one
        merged.append((s, lab))
    return merged


def series_list(eps, cur):
    lines = []
    for e in eps:
        mark = "👉 " if e["num"] == cur else ""
        lines.append(f"{mark}{e['num']}. {e['hi']} ({e['en']})")
    return "\n".join(lines)


def make(ep, tl, eps):
    hi, en, n = ep["hi"], ep["en"], ep["num"]
    ugta = "उगता है" if ep["gender"] == "m" else "उगती है"
    title = f"{ep['title']} 🎵 {hi} का गाना | {en} in Hindi for Kids | सब्ज़ी सितारे {n}"
    if len(title) > 100:
        title = f"{hi} का गाना 🎵 | {en} in Hindi for Kids | सब्ज़ी सितारे {n}"
    title_en = f"{en} Song in Hindi 🎵 | Learn Vegetables for Kids | Sabzi Sitare Ep {n}"
    spell = " + ".join(ep["spell"]["parts"]) + " = " + ep["spell"]["word"]
    powers = ", ".join(f"{p['label']} ({p['nut']})" for p in ep["power"])
    dishes = ", ".join(d["name"] for d in ep["kitchen"]["dishes"])
    chap = "\n".join(f"{ts(s)} {lab}" for s, lab in chapters(ep, tl))
    song = "\n".join(ep["song"])
    p = ep["pehchan"]
    desc = f"""🌟 सब्ज़ी सितारे – एपिसोड {n}: {hi} ({en})

मिट्ठू तोते के साथ आज मिलिए {hi} से! पहले एक पहेली बूझिए, फिर {hi} की स्पेलिंग पढ़िए, मज़ेदार गाना साथ में गाइए, जानिए {hi} कैसे {ugta}, उसकी सुपर पावर क्या है — और आख़िर में खेलिए क्विज़! 🥳

Meet {en} with Mitthu the parrot! A Hindi learning video for kids aged 2–7: a riddle, Hindi letters, a sing-along song with on-screen lyrics, how {en.lower()} grows, its nutrition "super powers", a fun fact, yummy dishes and a 3-question quiz.

⏱️ अध्याय (Chapters)
{chap}

🎵 गाना – {hi} का गाना
{song}

👶 आज बच्चे क्या सीखेंगे
• नाम: {hi} = {en}
• अक्षर: {spell}
• रंग: {p['rang']['label']} • आकार: {p['aakar']['label']} • स्वाद: {p['swad']['label']}
• {hi} कैसे {ugta}: {' → '.join(ep['grow']['stages'])}
• सुपर पावर: {powers}
• रसोई में: {dishes}
• अच्छी आदत: {ep['habit']['t']}

👨‍👩‍👧 माता-पिता के लिए: वीडियो के बाद बच्चे से पूछिए — "{hi} का रंग क्या है?" और "आज की अच्छी आदत क्या थी?" खाने की मेज़ पर {hi} दिखाकर गाना दोहराइए! (Pause at each quiz question and let your child answer aloud.)

📺 पूरी सीरीज़ – सब्ज़ी सितारे
{series_list(eps, n)}

#सब्ज़ीसितारे #HindiRhymes #VegetablesForKids #{en.replace(' ', '')}InHindi #बच्चोंकेगाने #HindiKidsSongs #LearnHindi"""
    tags = [hi, f"{hi} का गाना", f"{en} in Hindi", f"{en} song", f"{en} song in Hindi",
            "सब्ज़ी सितारे", "Sabzi Sitare", "vegetables song in Hindi", "sabziyon ke naam",
            "vegetable names in Hindi", "Hindi rhymes for kids", "बच्चों के गाने", "हिंदी कविता",
            "Hindi nursery rhymes", "kids learning video Hindi", "preschool Hindi",
            "healthy eating for kids", "हिंदी पहेली", "quiz for kids Hindi", "Mitthu parrot"]
    return {"id": f"{n:02d}_{ep['key']}", "title": title, "title_en": title_en,
            "description": desc, "tags": tags, "made_for_kids": True,
            "category": "Education", "language": "hi", "duration": tl["duration"]}


def main():
    os.makedirs(OUT, exist_ok=True)
    files = sorted(f for f in os.listdir(CONTENT) if f[:2].isdigit() and f.endswith(".json"))
    eps = [json.load(open(os.path.join(CONTENT, f))) for f in files]
    allm = []
    for f, ep in zip(files, eps):
        bid = f[:-5]
        tl = json.load(open(os.path.join(BUILD, bid, "timeline.json")))
        m = make(ep, tl, eps)
        allm.append(m)
        with open(os.path.join(OUT, bid + ".txt"), "w") as fh:
            fh.write(f"TITLE (हिंदी):\n{m['title']}\n\nTITLE (English alt):\n{m['title_en']}\n\n")
            fh.write(f"DESCRIPTION:\n{m['description']}\n\nTAGS:\n{', '.join(m['tags'])}\n\n")
            fh.write("SETTINGS: Made for Kids = Yes • Category = Education • Language = Hindi\n")
            fh.write(f"THUMBNAIL: thumbnails/{bid}.png\nVIDEO: videos/{bid}.mp4\n")
        print(bid, len(m["title"]), "chars,", m["description"].count("\n"), "desc lines")
    with open(os.path.join(OUT, "all.json"), "w") as fh:
        json.dump(allm, fh, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
