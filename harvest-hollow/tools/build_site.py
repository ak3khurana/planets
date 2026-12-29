#!/usr/bin/env python3
"""
Build the browsable Harvest Hollow series site and the episode index.

Usage:
    python3 harvest-hollow/tools/build_site.py

Outputs:
    harvest-hollow/site/                 static site (index.html, style.css, ep/*.html, bible/*.html)
    harvest-hollow/EPISODE_INDEX.md      table of every episode with title, big idea, verse, word count
Requires: pip install markdown
"""
from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from validate import section_body, spoken_words  # noqa: E402

SITE = ROOT / "site"
EPISODES = ROOT / "episodes"
BIBLE = ROOT / "bible"

SEASONS = [
    ("s01-whose-money-is-it", "Whose Money Is It?", "Stewardship & money foundations"),
    ("s02-work-is-worship", "Work Is Worship", "Work, earning, talents, integrity"),
    ("s03-count-the-cost", "Count the Cost", "Budgeting & wise spending"),
    ("s04-store-up-for-winter", "Store Up for Winter", "Saving, banking, interest"),
    ("s05-the-foxs-trap", "The Fox's Trap", "Debt & credit"),
    ("s06-plant-a-forest", "Plant a Forest", "Investing"),
    ("s07-build-something-good", "Build Something Good", "Entrepreneurship & business"),
    ("s08-protect-the-harvest", "Protect the Harvest", "Risk, insurance, fraud, legacy"),
    ("s09-how-nations-flourish", "How Nations Flourish", "Economics & society"),
    ("s10-faithful-stewards", "Faithful Stewards", "Mastery, life planning, legacy"),
    ("s11-called-to-serve-1", "Called to Serve I", "Careers in finance"),
    ("s12-called-to-serve-2", "Called to Serve II", "Careers in finance"),
]

BIBLE_DOCS = [
    ("00_SERIES_BIBLE.md", "series-bible", "Series bible"),
    ("01_SCIENCE_AND_CRAFT_PLAYBOOK.md", "science-and-craft", "Science & craft playbook"),
    ("02_THEOLOGY_WORLDVIEW_AND_ACCURACY.md", "theology-and-accuracy", "Theology, worldview & accuracy"),
    ("03_EPISODE_FORMAT_AND_SCRIPT_SPEC.md", "episode-format", "Episode format & script spec"),
    ("04_CURRICULUM_MAP.md", "curriculum-map", "Curriculum map (all 120)"),
    ("05_THUMBNAILS_TITLES_GROWTH_AND_COMPLIANCE.md", "growth-and-compliance", "Thumbnails, growth & compliance"),
]

EXTRA_DOCS = [
    (ROOT / "PRODUCTION_ROADMAP.md", "production-roadmap", "Production roadmap"),
    (ROOT / "companion" / "STEWARDS_SEED_JOURNAL.md", "seed-journal", "Steward's Seed Journal"),
    (ROOT / "FACT_CHECK_QUEUE.md", "fact-check-queue", "Fact-check queue"),
]

FIELD = lambda label: re.compile(r"^- \*\*" + re.escape(label) + r"[^*]*:\*\*\s*(.+)$", re.M)  # noqa: E731
DIR_RE = re.compile(r"^\[(VISUAL|SFX|MUSIC|ON-SCREEN TEXT|SOURCE CARD|PAUSE)\s*:?\s*(.*)\]\s*$")
DLG_RE = re.compile(r"^\*\*([A-Z0-9][A-Z0-9 .,'&’\-()]*?):\*\*\s*(.*)$")


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def inline(s: str) -> str:
    """Escape, then apply minimal inline markdown: **bold**, *italic*, `code`."""
    s = esc(s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)
    s = re.sub(r"`(.+?)`", r"<code>\1</code>", s)
    return s


def plain(s: str) -> str:
    return re.sub(r"[*_`]", "", s).strip()


def script_to_html(md_text: str) -> str:
    """Turn script directions and dialogue lines into styled HTML blocks before markdown runs."""
    out = []
    for line in md_text.splitlines():
        st = line.strip()
        d = DIR_RE.match(st)
        m = DLG_RE.match(st)
        if d:
            kind = d.group(1).lower().replace(" ", "-").replace("on-screen-text", "ost")
            label = {"visual": "Visual", "sfx": "Sound", "music": "Music", "ost": "On screen",
                     "source-card": "Source", "pause": "Pause"}[kind]
            out.append(f'<div class="dir {kind}"><b>{label}</b> {inline(d.group(2))}</div>')
            out.append("")
        elif m:
            out.append(f'<div class="say"><b>{esc(m.group(1).title())}</b><span>{inline(m.group(2))}</span></div>')
            out.append("")
        else:
            out.append(line)
    return "\n".join(out)


def md_to_html(text: str) -> str:
    text = re.sub(r"^ {2}(?=[-*] |\d+\. )", "    ", text, flags=re.M)  # 2-space nested lists -> 4
    html = markdown.markdown(text, extensions=["tables", "fenced_code", "sane_lists"])
    return html.replace("<table>", '<div class="scroll"><table>').replace("</table>", "</table></div>")


def parse_episode(path: Path, season_idx: int) -> dict:
    text = path.read_text(encoding="utf-8")
    title_m = re.search(r"^# EP (\d{3}) — (.+)$", text, re.M)
    num = int(title_m.group(1)) if title_m else 0
    title = plain(title_m.group(2)) if title_m else path.stem
    get = lambda lab: (FIELD(lab).search(text).group(1).strip() if FIELD(lab).search(text) else "")  # noqa: E731
    verse = get("Memory Verse (KJV)")
    vref = verse.rsplit("—", 1)[-1].strip() if "—" in verse else ""
    return {
        "num": num,
        "title": title,
        "season": season_idx + 1,
        "big_idea": plain(get("Big Idea")),
        "verse": plain(verse),
        "vref": plain(vref),
        "yt": plain(get("Title A")),
        "spoken": spoken_words(section_body(text, "SCRIPT")),
        "text": text,
        "file": path,
    }


CSS = r"""
:root{color-scheme:light dark;
--bg:light-dark(#ffffff,#0f1913);--ink:light-dark(#1b2a20,#e8efe6);--soft:light-dark(#4d5e52,#a9b8ac);
--leaf:light-dark(#2f7d4f,#6cc08b);--leafbg:light-dark(#eaf5ee,#16261c);--scarf:light-dark(#c8371f,#ff7a5c);
--gold:light-dark(#f2b632,#f2c14e);--goldbg:light-dark(#fff4d6,#2a2412);--line:light-dark(#dfe7e1,#25362b);
--sky1:light-dark(#8fd0e8,#14203d);--sky2:light-dark(#ffe0a3,#3d3358);--hill1:light-dark(#b5d8a2,#2a4636);
--hill2:light-dark(#7cba73,#21402d);--hill3:light-dark(#4a9658,#1a3524);--hill4:light-dark(#2f6f3d,#12291a);
--sun:light-dark(#ffd36b,#f4f1dc);--stat:light-dark(#2f7d4f,#1d5434);--glow:light-dark(#ffcf5a,#ffd76a)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:72px}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Nunito,"Segoe UI",system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Fraunces,Georgia,serif;font-weight:600;line-height:1.1;margin:0 0 .5em}
h1{font-size:clamp(34px,5vw,52px)}h2{font-size:clamp(26px,3.4vw,38px)}h3{font-size:21px}
a{color:var(--leaf)}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
img,svg{max-width:100%}
.band{padding-block:clamp(28px,4vw,64px);padding-inline:max(5vw,16px)}
.wrap{max-width:1240px;margin-inline:auto}
.read{max-width:820px;margin-inline:auto}
nav.top{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);padding:10px max(5vw,16px)}
nav.top .wrap{display:flex;gap:18px;align-items:center;flex-wrap:wrap}
nav.top a{text-decoration:none;color:var(--ink);font-weight:700;font-size:15px;padding:8px 0}
nav.top a.home{font-family:Fraunces,Georgia,serif;font-size:19px;margin-right:auto}
.scroll{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:15px}td a,td code{overflow-wrap:anywhere}.scroll>table{min-width:640px}.fc td{overflow-wrap:anywhere}.fc :is(th,td):nth-child(-n+2){width:1%;white-space:nowrap;overflow-wrap:normal}th,td{border-bottom:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
th{font-weight:800}
pre{overflow-x:auto;background:var(--leafbg);padding:14px;border-radius:10px;font-size:14px}code{overflow-wrap:anywhere;font-size:.92em}
blockquote{margin:1em 0;padding:.4em 1em;border-left:4px solid var(--gold);background:var(--goldbg)}
/* hero */
.hero{position:relative;background:linear-gradient(var(--sky1),var(--sky2));overflow:hidden}
.hero svg{display:block;width:100%;height:clamp(280px,46vw,520px)}
.hero .copy{position:absolute;inset:0;display:flex;align-items:flex-start;padding:clamp(20px,5vw,64px) max(5vw,16px)}
.hero .copy div{max-width:560px}
@media(max-width:700px){.hero .copy{position:static;padding-bottom:0}.hero svg{height:230px}nav.top .wrap{gap:4px 14px}nav.top a{font-size:14px}}
.hero h1{color:light-dark(#173622,#f6f1df)}
.hero p{font-size:clamp(16px,2vw,20px);margin:.2em 0 0;color:light-dark(#22432c,#e8e3cf);font-weight:700}
.stats{display:flex;flex-wrap:wrap;gap:clamp(16px,4vw,56px);background:var(--stat);color:#fff}
.stats div{font-size:15px}.stats b{display:block;font-family:Fraunces,Georgia,serif;font-size:clamp(30px,4vw,44px);line-height:1.1}
/* principles */
.principles{counter-reset:p;list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:4px 32px}
.principles li{counter-increment:p;padding:10px 0;border-bottom:1px solid var(--line);font-weight:700;display:flex;gap:12px;align-items:baseline}
.principles li::before{content:counter(p);font-family:Fraunces,Georgia,serif;color:var(--scarf);font-size:24px;width:1.4em;flex:none}
/* tiers */
.tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:28px}
.tiers h3{color:var(--leaf)}.tiers p{margin:.2em 0}
/* timeline */
.spine{display:flex;flex-direction:column;gap:6px}
.spine div{display:grid;grid-template-columns:4.2em minmax(0,1fr);gap:12px;align-items:center;font-size:15px}
.spine span.bar{display:block;background:var(--leafbg);border-radius:6px;overflow:hidden}
.spine span.bar i{display:block;background:var(--leaf);color:#fff;font-style:normal;padding:6px 10px;white-space:nowrap;font-weight:700}
.spine span.bar i.ring{background:var(--gold);color:#2a2000}.spine span.bar i.owl{background:var(--scarf)}
/* cast */
.cast{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:6px 32px}
.cast div{padding:12px 0;border-bottom:1px solid var(--line)}.cast b{font-size:18px}.cast small{display:block;color:var(--soft);font-size:14px}
/* seasons */
.season{border-top:1px solid var(--line)}
.season header{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:baseline;margin-bottom:10px}
.season header span{color:var(--soft);font-weight:700}
.eps{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:2px 28px}
.eps li a{display:grid;grid-template-columns:3.2em minmax(0,1fr);gap:10px;padding:10px 0;border-bottom:1px solid var(--line);text-decoration:none;color:var(--ink)}
.eps li a:hover strong{color:var(--leaf)}
.eps .n{font-family:Fraunces,Georgia,serif;font-size:22px;color:var(--scarf)}
.eps small{display:block;color:var(--soft);font-size:14px;line-height:1.4}
.eps li.missing a{opacity:.5;pointer-events:none}
#q{font:16px Nunito,sans-serif;padding:12px 14px;width:min(100%,460px);border:2px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
.docs{display:flex;flex-wrap:wrap;gap:10px}
.docs a{display:inline-block;padding:12px 16px;border-radius:10px;background:var(--leafbg);text-decoration:none;font-weight:800;color:var(--ink)}
footer{background:var(--hill4);color:#eef5ec;font-size:15px}footer a{color:#fff}
/* episode page */
.ephead{background:var(--leafbg)}
.ephead .meta{display:flex;flex-wrap:wrap;gap:6px 20px;color:var(--soft);font-weight:700;font-size:15px}
.ephead .verse{font-family:Fraunces,Georgia,serif;font-size:clamp(19px,2.4vw,24px);margin:.8em 0 0;color:var(--ink)}
.pager{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-block:24px}
.pager a{font-weight:800;text-decoration:none;padding:10px 0}
.doc h2{margin-top:1.6em;padding-top:.6em;border-top:2px solid var(--line)}
.doc h3{margin-top:1.4em;color:var(--leaf)}.pager+h2{margin-top:.4em}
.say{display:grid;grid-template-columns:9.5em minmax(0,1fr);gap:12px;padding:5px 0}
.say b{font-weight:800;color:var(--scarf);font-size:14px;letter-spacing:.02em;padding-top:2px}
.dir{margin:8px 0;padding:8px 12px;border-radius:8px;background:var(--leafbg);font-size:15px;color:var(--soft)}
.dir b{color:var(--ink);font-size:13px;margin-right:6px}
.dir.music{background:var(--goldbg)}.dir.ost{background:var(--goldbg);color:var(--ink);font-weight:700}
.dir.source-card{background:transparent;border:2px dashed var(--gold);color:var(--ink)}
.dir.pause{background:transparent;border:2px solid var(--leaf);color:var(--leaf);font-weight:800}
@media(max-width:600px){.say{grid-template-columns:1fr;gap:0}.say b{padding:0}table{font-size:13px}}
@media(prefers-reduced-motion:no-preference){.glowpulse{animation:pulse 4s ease-in-out infinite}@keyframes pulse{50%{opacity:.55}}}
"""

HERO_SVG = """
<svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" role="img" aria-label="The Old Oak on a hill at golden hour, its knothole window glowing, with Grandpa Moss the tortoise at its roots and Pip the sparrow flying by">
<defs><radialGradient id="kg"><stop offset="0" stop-color="#fff6cf"/><stop offset=".55" stop-color="var(--glow)"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient>
<radialGradient id="sg"><stop offset="0" stop-color="var(--sun)"/><stop offset="1" stop-color="var(--sun)" stop-opacity="0"/></radialGradient></defs>
<circle cx="250" cy="330" r="150" fill="url(#sg)" opacity=".6"/><circle cx="250" cy="330" r="62" fill="var(--sun)"/>
<path d="M0 360 Q200 300 420 350 T820 330 T1200 340 V520 H0Z" fill="var(--hill1)"/>
<path d="M0 410 Q260 350 520 400 T1000 380 T1200 390 V520 H0Z" fill="var(--hill2)"/>
<path d="M380 520 Q600 360 900 340 Q1080 330 1200 360 V520Z" fill="var(--hill3)"/>
<path d="M0 470 Q300 430 640 470 T1200 460 V520 H0Z" fill="var(--hill4)"/>
<g transform="translate(900 140) scale(.88)">
 <path d="M-34 250 C-30 180 -24 120 -40 60 L40 60 C26 120 30 180 38 250 Z" fill="#6b4a2f"/>
 <path d="M8 250 C10 180 14 120 6 60 L40 60 C26 120 30 180 38 250 Z" fill="#553a24"/>
 <path d="M-40 70 C-90 40 -120 20 -150 30 M40 70 C90 40 130 30 160 40" stroke="#6b4a2f" stroke-width="16" fill="none" stroke-linecap="round"/>
 <g fill="var(--hill3)"><circle cx="-120" cy="10" r="80"/><circle cx="120" cy="16" r="84"/><circle cx="0" cy="-30" r="104"/><circle cx="-50" cy="-80" r="70"/><circle cx="60" cy="-80" r="74"/></g>
 <g fill="var(--leaf)" opacity=".75"><circle cx="-130" cy="-6" r="46"/><circle cx="-30" cy="-110" r="44"/><circle cx="30" cy="-50" r="56"/></g>
 <circle cx="2" cy="150" r="46" fill="url(#kg)" class="glowpulse"/>
 <ellipse cx="2" cy="150" rx="13" ry="18" fill="#3a2716"/><ellipse cx="2" cy="150" rx="9" ry="13" fill="var(--glow)"/>
 <circle cx="96" cy="-6" r="9" fill="#d9772b"/><path d="M104 -10 q16 -18 8 -34 q-14 6 -10 26z" fill="#d9772b"/>
</g>
<g transform="translate(820 352)">
 <ellipse cx="0" cy="28" rx="66" ry="8" fill="#000" opacity=".18"/>
 <path d="M-58 24 Q-56 -30 0 -36 Q56 -30 58 24Z" fill="#7f6b3c"/><path d="M0 -36 Q56 -30 58 24 L10 24Z" fill="#665529"/>
 <path d="M-46 -6 q46 -40 92 0" stroke="#5c8f3c" stroke-width="9" fill="none" stroke-linecap="round"/>
 <path d="M4 -36 v-26" stroke="#4f8a33" stroke-width="3"/><g fill="#ffd23f"><circle cx="4" cy="-64" r="4"/><circle cx="-4" cy="-56" r="3"/><circle cx="11" cy="-55" r="3"/></g>
 <circle cx="-72" cy="6" r="15" fill="#a3925f"/><circle cx="-77" cy="3" r="5.5" fill="none" stroke="#2b2b2b" stroke-width="2"/><circle cx="-66" cy="3" r="5.5" fill="none" stroke="#2b2b2b" stroke-width="2"/>
</g>
<g transform="translate(625 100) rotate(-8)">
 <path d="M-26 6 q-30 6 -46 26 q22 -4 40 -14z" fill="var(--scarf)"/>
 <ellipse cx="0" cy="0" rx="26" ry="18" fill="#8a5a3a"/><ellipse cx="4" cy="6" rx="16" ry="10" fill="#ead7b6"/>
 <path d="M-8 -6 q-6 -40 30 -46 q-4 30 -14 46z" fill="#6e4429"/><circle cx="22" cy="-8" r="12" fill="#8a5a3a"/>
 <circle cx="26" cy="-10" r="2.6" fill="#1b1b1b"/><path d="M33 -7 l9 2 -9 3z" fill="#e3a13a"/>
 <path d="M10 2 q12 4 22 -2" stroke="var(--scarf)" stroke-width="6" fill="none" stroke-linecap="round"/>
</g>
</svg>"""

CAST = [
    ("Pip Sparrow", "House sparrow, 7", "Curious, impulsive, a gifted singer. Grows from 'Ooh, shiny!' into a faithful steward."),
    ("Hazel Nutley", "Red squirrel, 10", "Planner and saver who buries her coins out of fear, then learns faith."),
    ("Benny Bean", "Runner bean, 12", "Inventor and entrepreneur who learns that business is service."),
    ("Grandpa Moss", "Tortoise, 112", "Retired founder of Old Oak Savings & Trust; keeper of the Ring Window."),
    ("Prof. Sophia Hootsworth", "Great horned owl", "Hosts the Owl's Deep Dive: economics, history, research."),
    ("Fenton Foxglove", "Red fox", "Fast-deal salesman whose Zacchaeus moment comes in Ep 70."),
    ("Bea Honeycutt", "Honeybee", "Head teller at the Honeycomb Bank."),
    ("Ada Antwell", "Ant", "Forewoman of the Ant Hill Works."),
    ("Barnaby Beaver", "Beaver", "Builder who falls into debt and climbs out."),
    ("Mrs. Tilly Turnip", "Turnip", "Shopkeeper with the famous Honest Scale."),
    ("Mayor Rutabaga", "Rutabaga", "Mayor who learns to budget honestly."),
    ("Glitz & Glam", "Magpie twins", "Influencers who find contentment."),
]

SPINE = [
    ("0:00", "Cold open", 7, ""), ("0:45", "Title sting", 2, ""), ("0:55", "Act one: the problem", 22, ""),
    ("3:15", "The Seed Lab", 14, ""), ("4:45", "The Ring Window", 14, "ring"), ("6:15", "Act two: the choice", 17, ""),
    ("8:00", "The Owl's Deep Dive", 10, "owl"), ("9:00", "Steward Challenge", 5, ""), ("9:30", "Seed Recap", 5, ""),
    ("10:00", "Memory Verse Song", 3, "ring"), ("10:20", "Open loop & grown-ups", 4, ""),
]

PRINCIPLES = [
    "God owns it; I manage it.", "Money is a tool, not my master.", "I work as unto the Lord.",
    "Give first, save next, spend wisely.", "Count the cost before I build.", "Little by little, faithful and true.",
    "The borrower is servant; I'll stay free.", "I plant and water; God gives the growth.",
    "I'll never win by making my neighbor lose.", "All for the glory of God.",
]

HOT = """<script type="module">const h=self.claude?.hot,$=i=>document.getElementById(i),v=e=>/checkbox|radio/.test(e.type)?e.checked:e.value,was={},t={},L=new Promise(r=>addEventListener('DOMContentLoaded',r)).then(()=>document.querySelectorAll('input,textarea,select').forEach(e=>{if(/^[cr]|-o/.test(e.type)||!/[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\\W_]*n(um(ber)?|o)|one-time)[^a-z]/i.test(['',e.type,e.id,e.name,e.autocomplete,e.ariaLabel,e.placeholder,e.labels?.[0]?.textContent,''].join().replace(/[A-Z]+/g,c=>' '+c)))was[e.id]=v(e)}));let n=0;for(const x of['keydown','pointerdown'])addEventListener(x,e=>e.isTrusted&&(n=0),true);addEventListener('input',e=>{t[e.target.id]=1;h?.snapshot(()=>({_:Object.keys(t).filter(i=>i in was&&$(i)).map(i=>[i,was[i],v($(i))]),n:n+1}))},true);h?.ready(async d=>{await L;if((n=d.n|0)<9)d._?.forEach(([i,a,b])=>{const e=$(i),c=e&&v(e);if(e&&was[i]===a&&c!==b)if(b===!!b)e.click();else if(e.value=b,e.value!==b)e.value=c;else for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))})})</script>"""


def page(title: str, search: str, body: str, depth: int = 0) -> str:
    up = "../" * depth
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="claude:search" content="{esc(search)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{up}style.css">
</head><body>
<nav class="top"><div class="wrap"><a class="home" href="{up}index.html">Harvest Hollow</a>
<a href="{up}index.html#seasons">Episodes</a><a href="{up}index.html#format">Format</a><a href="{up}index.html#docs">Production docs</a></div></nav>
{body}
<footer class="band"><div class="wrap">The Stewards of Harvest Hollow · Small seeds. Faithful hands. God gives the growth. ·
Scripture quotations from the King James Version. Educational content, not individual financial advice.</div></footer>
</body></html>"""


def build_episode_page(ep: dict, prev: dict | None, nxt: dict | None) -> str:
    text = ep["text"]
    body_md = re.sub(r"^# EP .*\n", "", text, count=1, flags=re.M)
    body_md = re.sub(r"^\*\*Season .*\n", "", body_md, count=1, flags=re.M)
    rendered = md_to_html(script_to_html(body_md))
    s = SEASONS[ep["season"] - 1]
    pager = '<div class="pager">' + (
        f'<a href="ep{prev["num"]:03d}.html">← Ep {prev["num"]}: {esc(prev["title"])}</a>' if prev else "<span></span>"
    ) + (f'<a href="ep{nxt["num"]:03d}.html">Ep {nxt["num"]}: {esc(nxt["title"])} →</a>' if nxt else "<span></span>") + "</div>"
    mins = ep["spoken"] / 155
    body = f"""
<header class="band ephead"><div class="read">
<div class="meta"><span>Season {ep['season']}: {esc(s[1])}</span><span>Episode {ep['num']} of 120</span><span>{ep['spoken']:,} spoken words · about {mins:.0f} min of dialogue</span></div>
<h1>{esc(ep['title'])}</h1>
<p><strong>Big idea:</strong> {esc(ep['big_idea'])}</p>
<p class="verse">{esc(ep['verse'])}</p>
</div></header>
<main class="band"><div class="read doc">{pager}{rendered}{pager}</div></main>"""
    search = (f"Full production script for episode {ep['num']} of The Stewards of Harvest Hollow, "
              f"\"{ep['title']}\". Includes the episode card, thumbnail ideas, timecoded animated script, "
              f"production notes and a family discussion guide for a Christian children's money series.")
    return page(f"Ep {ep['num']}: {ep['title']}", search[:590], body, depth=1)


def build_doc_page(md_path: Path, title: str) -> str:
    text = md_path.read_text(encoding="utf-8")
    body = f'<main class="band"><div class="read doc">{md_to_html(text)}</div></main>'
    search = (f"{title} for The Stewards of Harvest Hollow, a 120-episode Christian financial literacy "
              f"animated series for children. A long reference document with headings and tables.")
    return page(title, search, body, depth=1)


def build_factcheck_pages() -> None:
    """Render factcheck/R2_SNN.md reports and link them from the fact-check queue page."""
    reports = sorted((ROOT / "factcheck").glob("R2_S*.md"))
    links = []
    for rp in reports:
        num = int(rp.stem.split("_S")[1])
        slug = f"fact-check-s{num:02d}"
        (SITE / "bible" / f"{slug}.html").write_text(
            build_doc_page(rp, f"Round 2 fact-check: Season {num}").replace("<table>", '<table class="fc">'),
            encoding="utf-8")
        links.append(f'<li><a href="{slug}.html">Season {num}: {esc(SEASONS[num - 1][1])}</a></li>')
    queue = SITE / "bible" / "fact-check-queue.html"
    if reports and queue.exists():
        html = queue.read_text(encoding="utf-8").replace('href="factcheck/"', 'href="#season-reports"')
        section = ('<h2 id="season-reports">Round 2 reports by season</h2><ul>' + "".join(links) + "</ul>")
        html = html.replace("</div></main>", section + "</div></main>", 1)
        queue.write_text(html, encoding="utf-8")


def build_index(eps: list[dict]) -> str:
    by_num = {e["num"]: e for e in eps}
    total_spoken = sum(e["spoken"] for e in eps)
    seasons_html = []
    curriculum = (BIBLE / "04_CURRICULUM_MAP.md").read_text(encoding="utf-8")
    for i, (_slug, name, domain) in enumerate(SEASONS):
        start, end = i * 10 + 1, i * 10 + 10
        arc_m = re.search(r"# SEASON(?:S)? " + str(i + 1) + r"\b.*?\n\*\*(?:Season )?Arc:?\s*(.+?)\n", curriculum, re.S)
        if i >= 10:
            arc_m = re.search(r"\*\*Arc: (.+?)\n", curriculum[curriculum.find("# SEASONS 11"):], re.S)
        arc = plain(arc_m.group(1)) if arc_m else ""
        items = []
        for n in range(start, end + 1):
            e = by_num.get(n)
            if e:
                items.append(f'<li data-s="{esc((e["title"] + " " + e["big_idea"] + " " + e["vref"]).lower())}">'
                             f'<a href="ep/ep{n:03d}.html"><span class="n">{n}</span><span><strong>{esc(e["title"])}</strong>'
                             f'<small>{esc(e["big_idea"])}</small><small>{esc(e["vref"])}</small></span></a></li>')
            else:
                items.append(f'<li class="missing"><a><span class="n">{n}</span><span><strong>In writing</strong></span></a></li>')
        seasons_html.append(
            f'<section class="season band" id="season-{i + 1}"><div class="wrap"><header><h2>Season {i + 1}: {esc(name)}</h2>'
            f'<span>{esc(domain)}</span></header><p>{esc(arc)}</p><ul class="eps">{"".join(items)}</ul></div></section>')
    spine = "".join(
        f'<div><span>{t}</span><span class="bar"><i class="{c}" style="width:{max(w * 4, 30)}%">{esc(n)}</i></span></div>'
        for t, n, w, c in SPINE)
    cast = "".join(f"<div><b>{esc(a)}</b><small>{esc(b)}</small>{esc(c)}</div>" for a, b, c in CAST)
    principles = "".join(f"<li>{esc(p)}</li>" for p in PRINCIPLES)
    docs = "".join(f'<a href="bible/{slug}.html">{esc(t)}</a>' for _f, slug, t in BIBLE_DOCS)
    docs += "".join(f'<a href="bible/{slug}.html">{esc(t)}</a>' for p, slug, t in EXTRA_DOCS if p.exists())
    body = f"""
<header class="hero"><div class="copy"><div>
<h1>The Stewards of Harvest Hollow</h1>
<p>A 120-episode animated series teaching children, teens and families to see money as God's, and to work, give, save, invest and build for His glory.</p>
</div></div>{HERO_SVG}</header>
<section class="band stats"><div class="wrap" style="display:contents">
<div><b>120</b>episodes of 10+ minutes</div><div><b>12</b>seasons, 10 episodes each</div>
<div><b>{len(eps)}</b>scripts written</div><div><b>{total_spoken / 155 / 60:.0f} hrs</b>of spoken story</div>
<div><b>3</b>age layers in every episode</div></div></section>
<section class="band"><div class="wrap">
<h2>Ten things every child carries home</h2>
<p>The series' creed, built one season at a time and recited together in the finale.</p>
<ol class="principles">{principles}</ol></div></section>
<section class="band" style="background:var(--leafbg)"><div class="wrap">
<h2>One episode, three depths</h2>
<div class="tiers">
<div><h3>Sprouts, ages 4–7</h3><p>One big idea, one picture, one song, one virtue. The story and the Memory Verse Song are pitched here.</p></div>
<div><h3>Saplings, ages 8–12</h3><p>The why behind it, simple math, and a real choice to make. The Seed Lab moves from objects to pictures to numbers.</p></div>
<div><h3>Oaks, 13 to adult</h3><p>Economic reasoning, history and research. The Owl's Deep Dive cites Sowell, Smith, Hayek, Wesley, Kuyper and modern behavioral science.</p></div>
</div></div></section>
<section class="band" id="format"><div class="wrap">
<h2>The same eleven-part rhythm, every episode</h2>
<p>Predictable rituals help young viewers follow; variety inside each one keeps them watching. Bar length shows each segment's share of the episode.</p>
<div class="spine">{spine}</div></div></section>
<section class="band" style="background:var(--goldbg)"><div class="wrap">
<h2>The people of the Hollow</h2>
<div class="cast">{cast}</div>
<p>In the Ring Window, Bible figures always appear as real people in a reverent painted style, never as animals, so children can tell the Hollow's make-believe from Scripture's true history.</p>
</div></div></section>
<section class="band" id="seasons"><div class="wrap"><h2>All 120 episodes</h2>
<label for="q" style="display:block;font-weight:700;margin-bottom:6px">Find an episode by topic, title or verse</label>
<input id="q" type="search" placeholder="compound interest, Joseph, insurance…" autocomplete="off"></div></section>
{''.join(seasons_html)}
<section class="band" id="docs" style="background:var(--leafbg)"><div class="wrap">
<h2>Production documents</h2><p>Everything a writer, animator, theologian or translator needs to keep 120 episodes consistent.</p>
<div class="docs">{docs}</div></div></section>
<script>{{
const q=document.getElementById('q');
const run=()=>{{const v=q.value.trim().toLowerCase();
document.querySelectorAll('.eps li[data-s]').forEach(li=>{{li.style.display=!v||li.dataset.s.includes(v)?'':'none'}});
document.querySelectorAll('.season').forEach(s=>{{const any=[...s.querySelectorAll('.eps li[data-s]')].some(li=>li.style.display!=='none');s.style.display=any||!v?'':'none'}});}};
q.addEventListener('input',run);
}}</script>
{HOT}"""
    search = ("Home page of The Stewards of Harvest Hollow, a 120-episode Christian animated series on financial "
              "literacy for children, teens and families. Browse all episode scripts by season, search by topic or "
              "verse, meet the animal and vegetable characters, and open the series bible. Storybook look with an "
              "illustrated oak tree at golden hour.")
    return page("Harvest Hollow series", search, body, depth=0)


def write_episode_index(eps: list[dict]) -> None:
    lines = ["# Episode Index — The Stewards of Harvest Hollow", "",
             f"{len(eps)} of 120 scripts written · {sum(e['spoken'] for e in eps):,} spoken words", "",
             "| Ep | Season | Title | Big Idea | Memory Verse | Spoken words |", "|---|---|---|---|---|---|"]
    for e in eps:
        rel = e["file"].relative_to(ROOT).as_posix()
        lines.append(f"| {e['num']} | {e['season']} | [{e['title']}]({rel}) | {e['big_idea']} | {e['vref']} | {e['spoken']:,} |")
    (ROOT / "EPISODE_INDEX.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> int:
    eps: list[dict] = []
    for i, (slug, _name, _d) in enumerate(SEASONS):
        folder = EPISODES / slug
        if folder.is_dir():
            eps.extend(parse_episode(p, i) for p in sorted(folder.glob("ep*.md")))
    eps.sort(key=lambda e: e["num"])
    (SITE / "ep").mkdir(parents=True, exist_ok=True)
    (SITE / "bible").mkdir(parents=True, exist_ok=True)
    (SITE / "style.css").write_text(CSS.strip() + "\n", encoding="utf-8")
    for idx, ep in enumerate(eps):
        prev = eps[idx - 1] if idx > 0 else None
        nxt = eps[idx + 1] if idx + 1 < len(eps) else None
        (SITE / "ep" / f"ep{ep['num']:03d}.html").write_text(build_episode_page(ep, prev, nxt), encoding="utf-8")
    for fname, slug, title in BIBLE_DOCS:
        (SITE / "bible" / f"{slug}.html").write_text(build_doc_page(BIBLE / fname, title), encoding="utf-8")
    for path, slug, title in EXTRA_DOCS:
        if path.exists():
            (SITE / "bible" / f"{slug}.html").write_text(build_doc_page(path, title), encoding="utf-8")
    build_factcheck_pages()
    (SITE / "index.html").write_text(build_index(eps), encoding="utf-8")
    write_episode_index(eps)
    print(json.dumps({"episodes": len(eps), "spoken_words": sum(e["spoken"] for e in eps), "site": str(SITE)}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
