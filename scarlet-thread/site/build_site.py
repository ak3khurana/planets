"""Builds site/index.html from the project's sources (story markdown, sequence.json, the pilot timeline).
    python3 site/build_site.py
"""
import json, re, html, os
import markdown

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(f"{R}/series/sequence.json"))
TL = json.load(open(f"{R}/video/build/001/timeline.json"))
story_md = open(f"{R}/stories/001-in-the-beginning.md").read()

# ---- Story 1 as HTML, picture markers become figures
PICS = {"00": "s00-deep", "01": "s01-light", "02": "s02-sky", "03": "s03-land", "04": "s04-lights", "05": "s05-teem",
        "06": "s06-creatures", "07": "s07-image", "08": "s08-rest", "09": "s09-word"}
body = story_md.split("\n", 1)[1]  # drop the H1, the page sets its own
body = body.replace("Scripture quotations are from the Berean Standard Bible (BSB), public domain.", "")
sh = markdown.markdown(body, extensions=["tables"])
def fig(m):
    n, cap = m.group(1), m.group(2)
    return (f'</div><figure class="pic"><img src="img/{PICS[n]}.jpg" alt="{html.escape(cap)}" loading="lazy" width="1600" height="900">'
            f'<figcaption>Picture {n} · {html.escape(cap)}</figcaption></figure><div class="prose">')
sh = re.sub(r"<p><em>\[Picture (\d\d) — ([^\]]+)\]</em></p>", fig, sh)
sh = sh.replace("<hr />", "")
sh = re.sub(r"<h2>(.*?)</h2>", lambda m: f'<h3 class="sec" id="s1-{re.sub("[^a-z]+", "-", m.group(1).lower()).strip("-")}">{m.group(1)}</h3>', sh)

# ---- pilot episode format from the real timeline
def seg_bounds():
    sh_ = TL["shots"]
    t_title = next(s for s in sh_ if s.get("card") == "title")
    t_thread = next(s for s in sh_ if s.get("card") == "thread")
    t_treas = next(s for s in sh_ if s.get("card") == "treasure")
    t_pray = next(s for s in sh_ if s.get("label") == "Let's pray")
    t_end = next(s for s in sh_ if s.get("card") == "end")
    return [("Cold open", 0, t_title["start"], "#1F8A8A"), ("Title", t_title["start"], t_title["end"], "#F4C04A"),
            ("The Story", t_title["end"], t_thread["start"], "#E8479A"), ("Follow the Thread", t_thread["start"], t_treas["start"], "#C8102E"),
            ("Treasure Words", t_treas["start"], t_pray["start"], "#F29E38"), ("Pray", t_pray["start"], t_end["start"], "#57C4B8"),
            ("Next time", t_end["start"], TL["duration"], "#6B3FA0")]
D = TL["duration"]
mmss = lambda t: f"{int(t // 60)}:{int(t % 60):02}"
segs = "".join(f'<div class="seg" style="width:{(b - a) / D * 100:.2f}%;background:{c}" title="{n} {mmss(a)}–{mmss(b)}"></div>' for n, a, b, c in seg_bounds())
seg_rows = "".join(f'<li><span class="dot" style="background:{c}"></span><b>{n}</b><span>{mmss(a)} – {mmss(b)}</span></li>' for n, a, b, c in seg_bounds())

# ---- movements
def mv(m):
    sw = "".join(f'<i style="background:{c}"></i>' for c in m["inks"])
    rows = "".join(f'<li><b>{n}</b><span><strong>{html.escape(t)}</strong> <em>{html.escape(p)}</em><br>{html.escape(th)}</span></li>' for n, t, p, th in m["stories"])
    a, b = m["stories"][0][0], m["stories"][-1][0]
    return (f'<article class="mv"><div class="inks">{sw}</div><p class="mvn">{m["n"]} · stories {a}–{b}</p><h3>{html.escape(m["name"])}</h3>'
            f'<p class="meta">{html.escape(m["books"])}<br>Border: {html.escape(m["border"])} · Thread: {html.escape(m["thread"])}</p>'
            f'<details><summary>The 12 stories</summary><ol class="stories">{rows}</ol></details></article>')
movements = "".join(mv(m) for m in S["movements"])

PAGE = open(f"{R}/site/template.html").read()
out = (PAGE.replace("{{STORY}}", sh).replace("{{SEGS}}", segs).replace("{{SEGROWS}}", seg_rows)
       .replace("{{MOVEMENTS}}", movements).replace("{{DUR}}", mmss(D)))
open(f"{R}/site/index.html", "w").write(out)
print("site/index.html", len(out) // 1024, "KB")
