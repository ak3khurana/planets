"""Build the Episode 1 launch-kit page: Shorts, thumbnails, copy-ready upload fields, release week.

Reads ../launch/EP001_YOUTUBE_UPLOAD_KIT.md for the description and tags, so the page and the kit say the same thing.
Expects out/ep001-kit/t/1-5.jpg (thumbnails) and out/ep001-kit/s/1-5.mp4 + .jpg (Shorts and poster frames).

usage: python3 kitpage.py      -> out/ep001-kit/index.html
"""
import json, os, re

ROOT = os.path.dirname(os.path.abspath(__file__))
KIT = open(os.path.join(ROOT, '..', 'launch', 'EP001_YOUTUBE_UPLOAD_KIT.md')).read()


def block_after(heading):
    i = KIT.index(heading)
    a = KIT.index('```\n', i) + 4
    return KIT[a:KIT.index('```', a)].rstrip('\n')


DESC = block_after('### Description')
TAGS = block_after('### Tags')

SHORTS = [
    dict(n=1, day='Mon 4 Jan', time='3:30 pm ET', at='0:03–0:39', title="He Found ONE Coin... Would You Spend It? 🪙",
         hook='Would YOU spend your ONLY coin?', ends='Whose coin is it… REALLY?',
         desc='Sammy Sparrow has one shiny coin, and Felix Fox has a Sparkle Swing for sale... but whose coin is it, really? Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #MoneyForKids'),
    dict(n=2, day='Tue 5 Jan', time='3:30 pm ET', at='3:01–3:37', title="Grandpa's ONE Question Stumped Sammy 🐢",
         hook='Did Grandpa GIVE it… or LEND it?', ends='Is there a difference?',
         desc='Did Grandpa GIVE Sammy the coin... or give it to him to LOOK AFTER? (Plus Grandpa\'s 80-year comeback to Felix Fox.) Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #MoneyForKids'),
    dict(n=3, day='Wed 6 Jan', time='3:30 pm ET', at='3:51–4:26', title='Whistle in the Mud vs. a LIBRARY Book 📚',
         hook='Whistle in the mud vs. LIBRARY book', ends='Whose problem? Whose book?',
         desc='If Benny drops his own whistle in the mud, whose problem is that? What about a library book? Think about it! Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #KidsLearning'),
    dict(n=4, day='Fri 8 Jan', time='3:30 pm ET', at='7:40–8:19', title='Would YOU Say NO to Felix? 🦊',
         hook='Would YOU say NO to Felix?', ends='A faithful steward chooses well',
         desc='One coin. One big choice. And the Sparkle Swing has a secret... Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #MoneyForKids'),
    dict(n=5, day='Sun 10 Jan', time='8:30 am ET', at='11:54–12:06 + 12:32–12:57', title='Who Owns EVERYTHING? 🎵 Psalm 24:1 Sing-Along',
         hook='Who owns EVERYTHING?', ends='Sing it with your family!',
         desc='Learn Psalm 24:1 with Sammy, Hazel and Benny: "The earth is the LORD\'s, and the fulness thereof." Full episode: "Who Owns the Garden?" on Little Oak. #BibleForKids #MemoryVerse'),
]
THUMBS = [
    dict(n=1, text='MINE…?', kind='Mystery', use='Main thumbnail', moment="Sammy's \"It's MINE!\" (0:03) and Grandpa's question (3:14)"),
    dict(n=2, text='WAIT… WHAT?!', kind='Shock', use='Test & Compare', moment='The BELONGS TO GOD tag lands on the coin (≈5:09)'),
    dict(n=3, text='PAINTED STICKS?!', kind="Villain's trick", use='Test & Compare', moment='The Sparkle Swing snaps (≈8:08)'),
    dict(n=4, text='OWNER or STEWARD?', kind='Choice', use='Later refresh', moment='The Seed Lab chalkboard (≈4:40)'),
    dict(n=5, text='WHOSE WORLD?', kind='Ring Window', use='Later refresh', moment='The knothole opens on Eden (≈5:36)'),
]
TITLES = [('A · use first', 'Whose Money Is It REALLY? (Stewardship for Kids)'),
          ('B · test', 'Sammy Shouted "MINE!"... Then Grandpa Said THIS'),
          ('C · test', 'The One Question That Changes How Kids See Money')]
SETTINGS = [('Audience', 'Yes, it’s made for kids', 'Required by COPPA and YouTube policy'),
            ('Altered or synthetic content', 'No', 'Animation is exempt; the voices are disclosed in the description'),
            ('Category', 'Education', ''),
            ('Captions', 'Upload ep001.en.srt (English, with timing)', 'Better than auto-captions for the songs'),
            ('Paid promotion', 'No', 'No sponsors or products'),
            ('Allow embedding', 'On', 'Churches, schools and co-ops can embed it'),
            ('Playlists', 'Season 1 · Start Here · Memory Verse Songs', ''),
            ('Visibility', 'Schedule: Thu 7 Jan, 3:00 pm ET', 'Premieres add little: live chat is off for kids’ videos')]
WEEK = [('Mon', 'Short 1', 'hook'), ('Tue', 'Short 2', 'hook'), ('Wed', 'Short 3', 'hook'),
        ('Thu', 'Episode 1', '3:00 pm ET'), ('Fri', 'Short 4', 'payoff'), ('Sun', 'Short 5', 'verse song')]
KPIS = [('Average percentage viewed (episode)', 40, '35–45 %'), ('Still watching at 0:30', 70, '70 %+'),
        ('Shorts viewed vs. swiped away', 70, '70 %+'), ('Thumbnail click-through rate', 6, '4–8 %')]

data = dict(shorts=SHORTS, thumbs=THUMBS, titles=TITLES, settings=SETTINGS, week=WEEK, kpis=KPIS, desc=DESC, tags=TAGS)

HTML = r'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Little Oak Episode 1 launch kit</title>
<meta name="claude:search" content="A launch kit for Episode 1 of the Little Oak children's cartoon series on YouTube. Watch the five vertical teaser Shorts, compare the five thumbnails, and copy the titles, description, tags and settings for each upload. Deep green storybook styling with gold accents; a release-week plan and channel growth targets close the page.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700;9..144,900&family=Nunito:wght@500;700;800;900&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#0d1a13);--ink:light-dark(#13261b,#e9f1ea);--soft:light-dark(#4b5e52,#a9bcae);--band:light-dark(#eef5ec,#13261b);--line:light-dark(#d5e3d4,#284133);--green:#173226;--gold:#ffc93c;--card:light-dark(#ffffff,#172b20)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Nunito,system-ui,sans-serif;overflow-x:clip}
pre,.scroll{overflow-x:auto}code{overflow-wrap:anywhere}html{scroll-padding-top:72px;scroll-behavior:smooth}
h1,h2,h3{font-family:Fraunces,Georgia,serif;line-height:1.05;margin:0 0 .4em}
h1{font-size:clamp(34px,5.4vw,52px);font-weight:900}h2{font-size:clamp(28px,3.6vw,38px);font-weight:900}h3{font-size:20px;font-weight:700}
.wrap{max-width:1240px;margin:0 auto;padding:0 20px}
section{padding:56px 0}section.band{background:var(--band)}
.hero{background:var(--green);color:#f4f7ef;padding:40px 0 48px}
.hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:40px;align-items:center}
.hero p{color:#d9e6da;font-size:17px;max-width:34em}.hero .small{color:#ffc93c;font-weight:800;margin:0 0 10px}
.hero img{width:100%;border-radius:16px;box-shadow:0 18px 50px #0007;display:block}
.facts{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}.facts span{background:#ffffff14;border:1px solid #ffffff26;border-radius:999px;padding:6px 14px;font-weight:700;font-size:14px}
nav.scroll{position:static;background:var(--bg);border-bottom:1px solid var(--line);display:flex;gap:6px;padding:10px 20px;white-space:nowrap}
@media(min-width:900px){nav.scroll{position:sticky;top:0;z-index:5;justify-content:center}}
nav a{flex:none;color:var(--ink);text-decoration:none;font-weight:800;padding:10px 14px;border-radius:999px}nav a:hover,nav a:focus-visible{background:var(--band)}
.lead{color:var(--soft);max-width:46em;margin:0 0 26px}
.week{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
.day{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}
.day b{display:block;font-family:Fraunces,serif;font-size:22px}.day i{font-style:normal;color:var(--soft);font-size:14px}
.day.ep{background:var(--green);color:#fff;border:2px solid var(--gold)}.day.ep i{color:var(--gold)}
@media(max-width:700px){.week{grid-template-columns:repeat(3,minmax(0,1fr))}}
.row{display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap}
.arrows{display:flex;gap:8px}
button{font:inherit;font-weight:800;cursor:pointer;min-height:44px;border-radius:999px;border:2px solid var(--green);background:var(--card);color:var(--ink);padding:8px 16px}
:root[data-theme=dark] button{border-color:#3d6b52}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) button{border-color:#3d6b52}}
button.go{background:var(--gold);border-color:var(--gold);color:#1d1606}
button:focus-visible,a:focus-visible,video:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.reel{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 2px 18px}
.short{flex:0 0 min(300px,78vw);scroll-snap-align:start;background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.short video{width:100%;aspect-ratio:9/16;background:#000;display:block}
.short .in{padding:14px 16px 16px;display:flex;flex-direction:column;gap:8px;flex:1}
.when{font-weight:900;color:var(--soft);font-size:14px}.short h3{margin:0}
.short p{margin:0;font-size:14px;color:var(--soft)}.short .btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto}
.thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:18px}
.thumb{margin:0;background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.thumb img{width:100%;display:block;aspect-ratio:16/9}
.thumb figcaption{padding:12px 16px 16px}.thumb strong{font-family:Fraunces,serif;font-size:19px}
.tag{display:inline-block;font-size:13px;font-weight:900;padding:3px 10px;border-radius:999px;background:var(--band);margin-left:6px}
.tag.main{background:var(--gold);color:#1d1606}
.tiny{display:flex;gap:10px;align-items:end;margin-top:22px;flex-wrap:wrap}.tiny img{width:160px;border-radius:6px;display:block}
.tiny p{margin:0;color:var(--soft);font-size:14px;flex-basis:100%}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px}@media(max-width:860px){.two{grid-template-columns:minmax(0,1fr)}}
.ttl{display:flex;justify-content:space-between;gap:12px;align-items:center;border:1px solid var(--line);background:var(--card);border-radius:14px;padding:10px 10px 10px 16px;margin-bottom:10px}
.ttl small{display:block;color:var(--soft);font-weight:800}
pre{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;white-space:pre-wrap;font:14px/1.55 Nunito,system-ui,sans-serif;max-height:420px;overflow:auto;margin:10px 0 0}
table{width:100%;border-collapse:collapse;background:var(--card);border-radius:14px;overflow:hidden}
th,td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}th{font-size:14px;color:var(--soft)}
td:first-child{font-weight:800}
.kpi{display:grid;grid-template-columns:minmax(0,14em) minmax(0,1fr) 5.5em;gap:12px;align-items:center;margin:10px 0}
.bar{height:14px;background:var(--line);border-radius:99px;overflow:hidden}.bar i{display:block;height:100%;background:var(--green);border-radius:99px}
:root[data-theme=dark] .bar i{background:var(--gold)}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .bar i{background:var(--gold)}}
.kpi b{text-align:right}
ol.steps{padding-left:1.2em;margin:0}ol.steps li{margin:0 0 10px}
footer{padding:28px 0 40px;color:var(--soft);font-size:14px;border-top:1px solid var(--line)}
.toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:var(--green);color:#fff;padding:10px 18px;border-radius:999px;font-weight:800;opacity:0;transition:opacity .2s;pointer-events:none}
.toast.on{opacity:1}
@media(max-width:860px){.hero .wrap{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.toast{transition:none}}
@media(max-width:600px){table{font-size:13px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px}.stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em;text-align:start}.stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;white-space:normal;font-weight:700;color:var(--soft)}.stack td:empty{display:none}.kpi{grid-template-columns:minmax(0,1fr) 5em}.kpi .bar{grid-column:1/-1;grid-row:2}}
</style><script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script></head>
<body>
<header class="hero"><div class="wrap">
  <div>
    <p class="small">Little Oak · Episode 1</p>
    <h1>“Who Owns the Garden?” launch kit</h1>
    <p>Five teaser Shorts go out first. The full episode lands on Thursday at 3:00 pm Eastern, and two payoff Shorts follow. Everything to upload is on this page, ready to copy.</p>
    <div class="facts"><span>Episode 13:50 · 1080p</span><span>5 Shorts · 39–42 s</span><span>5 thumbnails</span><span>Made for kids</span></div>
  </div>
  <img src="t/1.jpg" alt="Thumbnail 1: Grandpa Moss looks on as Sammy Sparrow clutches a shiny gold coin under the words MINE…?">
</div></header>
<nav class="scroll" aria-label="Sections"><a href="#week">Release week</a><a href="#shorts">Shorts</a><a href="#thumbs">Thumbnails</a><a href="#upload">Upload form</a><a href="#strategy">Strategy</a></nav>

<section id="week"><div class="wrap">
  <h2>Shorts first, then the episode</h2>
  <p class="lead">Three hook Shorts build curiosity without spoiling the ending. The climax and the song wait until after the episode is out. Example week: 4–10 January 2027.</p>
  <div class="week" id="weekRow"></div>
</div></section>

<section id="shorts" class="band"><div class="wrap">
  <div class="row"><div><h2>The five Shorts</h2><p class="lead">Each opens on its hook within a second, follows whoever is speaking, lights up every word in the speaker’s colour, and ends on a FULL EPISODE card with the sung “…in LITTLE OAK!” tag.</p></div>
  <div class="arrows"><button id="prev" aria-label="Previous Short">←</button><button id="next" aria-label="Next Short">→</button></div></div>
  <div class="reel" id="reel" tabindex="0" aria-label="Shorts, scroll sideways"></div>
</div></section>

<section id="thumbs"><div class="wrap">
  <h2>Five thumbnails, one honest promise each</h2>
  <p class="lead">Upload thumbnail 1. In desktop YouTube Studio, add 2 and 3 to Test &amp; Compare; YouTube picks the winner by watch-time share. Keep 4 and 5 for a refresh in weeks 3–4.</p>
  <div class="thumbs" id="thumbGrid"></div>
  <div class="tiny" id="tiny"><p>At phone size (160 px wide), where most families see them:</p></div>
</div></section>

<section id="upload" class="band"><div class="wrap">
  <h2>Episode 1 upload form</h2>
  <p class="lead">Field by field, as the upload kit gives it. Replace [WEBSITE LINK] in the description with the Seed Journal page.</p>
  <div class="two">
    <div>
      <h3>Title (Test &amp; Compare tries all three)</h3><div id="titles"></div>
      <h3 style="margin-top:26px">Tags</h3>
      <div class="row"><span class="when">Paste as one line</span><button data-copy="tags">Copy tags</button></div>
      <pre id="tags"></pre>
    </div>
    <div>
      <div class="row"><h3>Description</h3><button class="go" data-copy="desc">Copy description</button></div>
      <pre id="desc"></pre>
    </div>
  </div>
  <h3 style="margin-top:30px">Settings</h3>
  <table class="stack"><thead><tr><th>Field</th><th>Value</th><th>Why</th></tr></thead><tbody id="settings"></tbody></table>
</div></section>

<section id="strategy"><div class="wrap">
  <h2>After launch: one episode and five Shorts a week</h2>
  <div class="two">
    <div>
      <h3>The weekly rhythm</h3>
      <ol class="steps">
        <li><b>Mon–Wed:</b> three teaser Shorts for this week’s episode, at 3:30 pm ET.</li>
        <li><b>Thursday, 3:00 pm ET:</b> the new episode. Same day, same time, every week.</li>
        <li><b>Friday:</b> one payoff Short (the episode’s best moment).</li>
        <li><b>Sunday, 8:30 am ET:</b> the memory-verse song Short.</li>
        <li><b>Last Saturday of the month:</b> a 30–60 minute compilation for TV viewing.</li>
        <li>Keep <b>four finished episodes in the bank</b>; 120 episodes is about 2 years and 4 months of Thursdays.</li>
      </ol>
      <h3 style="margin-top:22px">Watch the retention graph weekly</h3>
      <ol class="steps">
        <li>Many viewers gone before 0:30 means the thumbnail promised more than the opening delivered.</li>
        <li>A dip at the Owl’s Deep Dive (9:15) means young viewers want it shorter; move the long version to a channel for teens and parents.</li>
        <li>Bumps where people rewatch (songs, Felix) show what to do more of.</li>
      </ol>
    </div>
    <div>
      <h3>First targets (your own baseline, not YouTube rules)</h3>
      <div id="kpis"></div>
      <h3 style="margin-top:22px">Growth without comments or end screens</h3>
      <ol class="steps">
        <li><b>Search:</b> words parents type (money for kids, Bible lessons for kids, the verse) in titles and descriptions.</li>
        <li><b>Playlists</b> replace end screens: Start Here, seasons, Memory Verse Songs, topics.</li>
        <li><b>Churches, schools and co-ops:</b> a free journal page and a one-page teacher guide per episode.</li>
        <li><b>Human review:</b> name the theology and finance reviewers. Unique, reviewed episodes are the safe side of YouTube’s monetization rules.</li>
      </ol>
    </div>
  </div>
</div></section>
<footer><div class="wrap">Little Oak · Episode 1 launch kit. YouTube features were checked against YouTube Help in December 2026; re-check anything that matters on the day. The full kit and strategy are in the repository’s launch folder.</div></footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>
{
const EP = /*DATA*/;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const texts = {desc: EP.desc, tags: EP.tags};
$('desc').textContent = EP.desc; $('tags').textContent = EP.tags;
$('weekRow').innerHTML = EP.week.map(([d, w, n]) => `<div class="day${w.startsWith('Episode') ? ' ep' : ''}"><b>${esc(d)}</b>${esc(w)}<br><i>${esc(n)}</i></div>`).join('');
EP.shorts.forEach(s => { texts['st' + s.n] = s.title; texts['sd' + s.n] = s.desc; });
$('reel').innerHTML = EP.shorts.map(s => `<article class="short">
  <video controls playsinline preload="none" poster="s/${s.n}.jpg" src="s/${s.n}.mp4" aria-label="Short ${s.n}: ${esc(s.hook)}"></video>
  <div class="in"><span class="when">Short ${s.n} · ${esc(s.day)}, ${esc(s.time)}</span><h3>${esc(s.title)}</h3>
  <p>Hook: ${esc(s.hook)}<br>Ends on: ${esc(s.ends)}<br>From the episode: ${esc(s.at)}</p>
  <div class="btns"><button class="go" data-copy="st${s.n}">Copy title</button><button data-copy="sd${s.n}">Copy description</button></div></div></article>`).join('');
$('thumbGrid').innerHTML = EP.thumbs.map(t => `<figure class="thumb"><img src="t/${t.n}.jpg" alt="Thumbnail ${t.n}: ${esc(t.text)}" loading="lazy">
  <figcaption><strong>${t.n}. ${esc(t.text)}</strong><span class="tag${t.n === 1 ? ' main' : ''}">${esc(t.use)}</span><br><span class="when">${esc(t.kind)}</span> · ${esc(t.moment)}</figcaption></figure>`).join('');
$('tiny').insertAdjacentHTML('beforeend', EP.thumbs.map(t => `<img src="t/${t.n}.jpg" alt="Thumbnail ${t.n} at phone size" loading="lazy">`).join(''));
EP.titles.forEach(([k, t], i) => texts['t' + i] = t);
$('titles').innerHTML = EP.titles.map(([k, t], i) => `<div class="ttl"><div><small>${esc(k)} · ${t.length} characters</small>${esc(t)}</div><button data-copy="t${i}">Copy</button></div>`).join('');
$('settings').innerHTML = EP.settings.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
$('kpis').innerHTML = EP.kpis.map(([k, v, t]) => `<div class="kpi"><span>${esc(k)}</span><div class="bar"><i style="width:${Math.min(100, v)}%"></i></div><b>${esc(t)}</b></div>`).join('');
const toast = $('toast'); let tt;
const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1800); };
document.addEventListener('click', async e => {
  const b = e.target.closest('button[data-copy]'); if (!b) return;
  const text = texts[b.dataset.copy];
  try { await navigator.clipboard.writeText(text); say('Copied'); }
  catch (err) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
    ta.remove(); say(ok ? 'Copied' : 'Copy blocked here: select the text and copy it');
  }
});
const reel = $('reel');
const step = d => { const c = reel.querySelector('.short'); if (c) reel.scrollBy({left: d * (c.offsetWidth + 18), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); };
$('prev').addEventListener('click', () => step(-1)); $('next').addEventListener('click', () => step(1));
reel.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
reel.addEventListener('play', e => { reel.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); }); }, true);
}
</script>
</body></html>
'''

out = os.path.join(ROOT, 'out', 'ep001-kit', 'index.html')
open(out, 'w').write(HTML.replace('/*DATA*/', json.dumps(data, ensure_ascii=False).replace('</', '<\\/')))
print('wrote', out, os.path.getsize(out), 'bytes')
