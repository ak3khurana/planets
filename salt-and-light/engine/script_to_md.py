"""Turn an episode's render script + timeline into a readable, timestamped screenplay.

usage: python3 engine/script_to_md.py episodes/s01e01-the-whisper
writes episodes/<ep>/screenplay.md
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAMES = {"RUTH": "MS. RUTH", "RAJ": "UNCLE RAJ"}
SCENE_DESC = {
    "night_town": "EXT. HARBOR HILL — NIGHT. The sleeping river town; the lighthouse beam sweeps the water.",
    "phone_post": "INSERT — PHONE SCREEN. A post from an anonymous account.",
    "night_spread": "EXT. HARBOR HILL — NIGHT INTO DAWN. Glowing lines jump from house to house as the post spreads.",
    "arjun_window": "EXT. RAJ'S LAUNDROMAT — NIGHT. Upstairs, Arjun sleeps.",
    "title": "MAIN TITLE — SALT & LIGHT.",
    "card": "SEGMENT CARD",
    "chat": "INSERT — GROUP CHAT. Messages pop in.",
    "lab_title": "SPARK LAB — SPARK projects a hologram lab.",
    "lab_network": "SPARK LAB — An exponential sharing tree grows.",
    "lab_bartlett": "SPARK LAB — Bartlett's 1932 serial-reproduction chain.",
    "lab_lsa": "SPARK LAB — Leveling, Sharpening, Assimilation cards.",
    "lab_chain": "SPARK LAB — The Arjun rumor, tracked hour by hour.",
    "lab_mit": "SPARK LAB — The MIT study: false vs. true news.",
    "lab_brain": "SPARK LAB — Why gossip feels good; the Standing-Right-Here Test.",
    "lab_formula": "SPARK LAB — Rumor = Importance × Ambiguity.",
    "locker": "INT. HALLWAY — LOCKER 217. CLOSE.",
    "lighthouse_ext": "EXT. THE LIGHTHOUSE — DAY.",
    "hero_title": "HERO FILE — archive stamp.",
    "hero_radio": "HERO FILE — 1938: a cathedral radio glows.",
    "hero_newspaper": "HERO FILE — Newspapers spin in (headlines dramatized).",
    "hero_chart": "HERO FILE — The Hooper survey: 100 houses, 2 lit red.",
    "hero_feathers": "HERO FILE — A hilltop at dusk; a feather pillow.",
    "vault_title": "WORD VAULT — golden doors open.",
    "verse": "WORD VAULT — scripture writes itself in light.",
    "vault_peter": "WORD VAULT — Split screen: a night fire (John 18) and a dawn fire (John 21).",
    "street_dusk": "EXT. RAJ'S LAUNDROMAT — DUSK.",
    "mission": "MISSION CARD #1",
    "radar": "INSERT — SPARK'S RADAR. Tracing the signal.",
    "next_card": "NEXT TIME ON SALT & LIGHT",
    "credits": "END CREDITS",
}
BG = {"hallway": "INT. HARBOR HILL MIDDLE — HALLWAY", "cafeteria": "INT. CAFETERIA", "library": "INT. SCHOOL LIBRARY",
      "garden": "EXT. LIGHTHOUSE GARDEN", "laundromat": "INT. RAJ'S LAUNDROMAT", "eli_room": "INT. ELI'S ROOM — NIGHT"}


def ts(t):
    return f"{int(t // 60):02d}:{int(t % 60):02d}"


def main(epdir):
    name = os.path.basename(os.path.abspath(epdir))
    tl = json.load(open(os.path.join(ROOT, "build", name, "timeline.json")))
    m = tl["meta"]
    out = [f"# SALT & LIGHT — S{int(m['season']):02d}E{int(m['episode']):02d}: \"{m['title']}\"",
           f"*Season {m['season']}: {m['season_title']}* · Running time **{ts(tl['duration'])}**", "",
           "> Timestamps match the rendered episode. Scripture is quoted from the World English Bible (public domain).", ""]
    events = []
    for s in tl["segments"]:
        events.append((s["t"], 0, "seg", s))
    for sc in tl["scenes"]:
        events.append((sc["start"], 1, "scene", sc))
        for c in sc["chats"]:
            events.append((c["t"], 2, "chat", c))
    for ln in tl["lines"]:
        events.append((ln["start"], 3, "line", ln))
    events.sort(key=lambda e: (e[0], e[1]))
    for t, _, kind, e in events:
        if kind == "seg":
            out += ["", f"## {e['name'].title()}  ·  `{ts(t)}`", ""]
        elif kind == "scene":
            p = e["params"]
            if e["type"] == "story":
                mood = f" ({p['mood']})" if p.get("mood") else ""
                who = ", ".join(c.title() for c in p["chars"].split(","))
                out.append(f"**`{ts(t)}` {BG.get(p['bg'], p['bg'])}{mood}** — *{who}*")
            elif e["type"] == "card":
                out.append(f"**`{ts(t)}` {p.get('label', '')} — {p.get('sub', '')}**")
            elif e["type"] == "verse":
                out.append(f"**`{ts(t)}` WORD VAULT — {p.get('ref')}:** *\"{p.get('text')}\"*")
            else:
                out.append(f"**`{ts(t)}` {SCENE_DESC.get(e['type'], e['type'])}**")
            out.append("")
        elif kind == "chat":
            out.append(f"> 💬 **{e['from']}:** {e['text']}")
            out.append("")
        else:
            spk = NAMES.get(e["speaker"], e["speaker"])
            emo = "" if e["emotion"] in ("neutral", "radio", "whisper") else f" *({e['emotion']})*"
            out.append(f"**{spk}**{emo}: {e['text']}")
            out.append("")
    path = os.path.join(epdir, "screenplay.md")
    open(path, "w").write("\n".join(out) + "\n")
    print("wrote", path, sum(len(l["text"].split()) for l in tl["lines"]), "spoken words")


if __name__ == "__main__":
    main(sys.argv[1])
