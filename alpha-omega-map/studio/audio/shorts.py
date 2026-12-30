"""Vertical Shorts (1080x1920) cut from the episode scenes.

The picture is the scene rendered natively at 720x1280 (render.js ... 720 1280; main.js reframes each 16:9 shot for
9:16). Everything on top is drawn here for the tall frame: the hook (big for 2.4 s, then a header), word-by-word captions
with the speaker's name, the lie detector (LIE! stamps and a counter), verse cards that light up word by word as they
are said, fact cards, the quiz with a pause-and-guess countdown, sing-along lyrics with a bouncing ball, name tags,
confetti, call-outs, and the "full episode" tag at the end. The sound is the scene's own mix, cut to the window.

Shorts on a made-for-kids channel have no comments, so every call to action asks the child to do something out loud
(guess, say it, sing it, count) instead of commenting.

Reads out/<scene>_audio.json and out/<scene>_gfx.json (written by `node gfxdump.js <scene>` when missing; run it again
after changing a scene).

Usage (from the studio folder):
  python3 audio/shorts.py jobs <id|all> <jobs.txt>      append the vertical render jobs for the worker loops
  python3 audio/shorts.py still <id> <t,t,...>          preview: overlay on portrait stills (out/preview/sv_<id>_<t>.jpg)
  python3 audio/shorts.py make <id|all>                 concat the rendered chunks, draw, mix and finish
"""
import functools, json, math, os, random, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from captions import timed_tokens  # noqa: E402

W, H, FPS = 1080, 1920, 24
R = 'out/render'
SPEC = json.load(open('audio/shorts_spec.json'))
LUCK = 'web/assets/fonts/LuckiestGuy-Regular.ttf'
FRED = 'web/assets/fonts/Fredoka[wdth,wght].ttf'
LORA = 'web/assets/fonts/Lora-Italic[wght].ttf'
GOLD, PARCH, SCARLET, NIGHT = (232, 197, 106), (243, 227, 189), (192, 22, 29), (29, 27, 58)
LGOLD, RED, GREEN, SKY, INK, WHITE = (255, 207, 63), (232, 52, 59), (31, 157, 85), (126, 200, 242), (18, 15, 40), (255, 255, 255)
BROWN = (74, 46, 18)
WHO = {'GRACE': (95, 178, 240), 'BLESSING': (47, 95, 208), 'ETERNITY': (240, 112, 40), 'SELAH': (232, 197, 106),
       'DRAKON': (139, 30, 63), 'MOM': (214, 88, 154), 'DAD': (60, 141, 90), 'EB': (120, 132, 150), 'ECHO': (46, 170, 160),
       'KAMI': (98, 180, 70), 'PEMBA': (42, 127, 192), 'FEAR': (107, 91, 214), 'MS. OSEI': (190, 150, 40),
       'NARRATOR': (232, 197, 106), 'KIDS': (192, 22, 29), 'ALL': (192, 22, 29), 'TRUTH': (200, 135, 58)}
HOOK_END = 2.4          # the hook is big until here, then shrinks into the header
HEADER_Y = 272          # header centre (under the phone's status bar, clear of the Shorts buttons)
CAP_Y = 1300            # caption centre: below the faces, above the title and channel name
TAG_LEN = 2.8           # the "full episode" tag at the end


# ------------------------------------------------------------------------------------------------ drawing helpers
@functools.lru_cache(maxsize=None)
def font(path, size, wght=None):
    f = ImageFont.truetype(path, size)
    if wght:
        f.set_variation_by_axes([wght, 100] if 'Fredoka' in path else [wght])
    return f


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def sstep(a, b, x):
    u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u)


def out_back(u, s=1.7):
    u = clamp(u) - 1; return 1 + u * u * ((s + 1) * u + s)


def out_cubic(u):
    u = clamp(u); return 1 - (1 - u) ** 3


def env(u, dur, a=0.25, b=0.3):
    """0..1 envelope: in over a, out over b, for an item u seconds in that lasts dur."""
    if u < 0 or u > dur:
        return 0.0
    return clamp(u / a) * clamp((dur - u) / b)


@functools.lru_cache(maxsize=4096)
def text_sprite(text, path, size, fill, stroke=INK, sw=0, wght=None, shadow=True):
    """Text as a tight RGBA sprite, with an outline and a soft drop shadow."""
    f = font(path, size, wght)
    l, t, r, b = f.getbbox(text, stroke_width=sw)
    pad = 24 + sw
    im = Image.new('RGBA', (r - l + 2 * pad, b - t + 2 * pad), (0, 0, 0, 0))
    if shadow:
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((pad - l + 4, pad - t + 7), text, font=f, fill=(8, 6, 24, 150), stroke_width=sw, stroke_fill=(8, 6, 24, 150))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(5)))
    ImageDraw.Draw(im).text((pad - l, pad - t), text, font=f, fill=fill + (255,) if len(fill) == 3 else fill, stroke_width=sw,
                            stroke_fill=stroke + (255,) if stroke and len(stroke) == 3 else stroke)
    return im


def text_w(text, path, size, wght=None):
    return font(path, size, wght).getlength(text)


@functools.lru_cache(maxsize=1024)
def pill(w, h, fill, border=None, bw=5, radius=None, shadow=True):
    r = radius if radius is not None else h // 2
    pad = 30
    im = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    if shadow:
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 8, pad + w, pad + h + 8), r, fill=(6, 5, 20, 120))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((pad, pad, pad + w, pad + h), r, fill=fill if len(fill) == 4 else fill + (255,))
    if border:
        d.rounded_rectangle((pad + bw // 2 + 3, pad + bw // 2 + 3, pad + w - bw // 2 - 3, pad + h - bw // 2 - 3), max(1, r - 4),
                            outline=border + (255,), width=bw)
    return im


@functools.lru_cache(maxsize=64)
def alpha_lut(a):
    return [int(v * a) for v in range(256)]


def put(base, spr, cx, cy, alpha=1.0, scale=1.0, rot=0.0):
    """Composite a sprite centred at (cx, cy)."""
    if alpha <= 0.003 or scale <= 0.01:
        return
    if abs(scale - 1) > 0.004:
        spr = spr.resize((max(1, int(spr.width * scale)), max(1, int(spr.height * scale))), Image.BICUBIC)
    if abs(rot) > 0.05:
        spr = spr.rotate(rot, Image.BICUBIC, expand=True)
    if alpha < 0.997:
        spr = spr.copy(); spr.putalpha(spr.getchannel('A').point(alpha_lut(round(alpha, 2))))
    x, y = int(cx - spr.width / 2), int(cy - spr.height / 2)
    # clip to the frame (alpha_composite needs the source box inside the destination)
    sx0, sy0 = max(0, -x), max(0, -y)
    sx1, sy1 = min(spr.width, W - x), min(spr.height, H - y)
    if sx1 <= sx0 or sy1 <= sy0:
        return
    base.alpha_composite(spr, dest=(x + sx0, y + sy0), source=(sx0, sy0, sx1, sy1))


def wrap_words(words, path, size, maxw, wght=None):
    rows, cur = [], []
    for w in words:
        trial = ' '.join(cur + [w])
        if cur and text_w(trial, path, size, wght) > maxw:
            rows.append(cur); cur = [w]
        else:
            cur.append(w)
    if cur:
        rows.append(cur)
    return rows


def lum(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


@functools.lru_cache(maxsize=None)
def edge_glow(color):
    """A coloured glow around the frame's edges (the lie detector's pulse)."""
    im = Image.new('RGBA', (W // 4, H // 4), color + (0,))
    d = ImageDraw.Draw(im)
    for i in range(36):
        a = int(200 * (1 - i / 36) ** 2)
        d.rectangle((i, i, W // 4 - 1 - i, H // 4 - 1 - i), outline=color + (a,), width=1)
    return im.resize((W, H), Image.BILINEAR)


# ------------------------------------------------------------------------------------------------ the Short
class Short:
    def __init__(self, sid):
        self.s = next(x for x in SPEC['shorts'] if x['id'] == sid)
        self.ep = SPEC['episodes'][self.s['ep']]
        self.scene, self.t0, self.t1 = self.s['scene'], self.s['t0'], self.s['t1']
        self.dur = self.t1 - self.t0
        if not (os.path.exists(f'out/{self.scene}_gfx.json') and os.path.exists(f'out/{self.scene}_audio.json')):
            subprocess.run(['node', 'gfxdump.js', self.scene], check=True)
        # graphics in the window (one that began before the Short only if it is the kind that carries the scene)
        self.items = [i for i in json.load(open(f'out/{self.scene}_gfx.json'))
                      if i['t'] + i.get('dur', 3) > self.t0 and i['t'] < self.t1 - 0.6
                      and (i['t'] >= self.t0 - 0.3 or i['kind'] in ('lyrics', 'quiz', 'tryit'))]
        lines = {l['n']: l for l in json.load(open(f"web/assets/episode/{self.s['ep']}/lines.json"))}
        ev = json.load(open(f'out/{self.scene}_audio.json'))['events']
        self.voices = []
        for e in ev:
            if e['type'] != 'voice' or e.get('n') not in lines:
                continue
            L = lines[e['n']]; rate = (e.get('rate') or 1) * (e.get('pitch') or 1)
            a, b = e['t'], e['t'] + L['dur'] / rate
            if b < self.t0 + 0.15 or a > self.t1 - 0.15:
                continue
            toks = [[tk, e['t'] + x0, e['t'] + x1] for tk, x0, x1 in timed_tokens(L, rate)]
            who = re.sub(r'\s*\(.*?\)|\s+V\.O\.', '', L['who']).strip()
            self.voices.append({'t0': a, 't1': b, 'who': who, 'toks': toks, 'n': e['n']})
        self.sfx = [e for e in ev if e['type'] == 'sfx' and self.t0 <= e['t'] < self.t1]
        # no captions under cards that already show the words
        self.quiet = [(i['t'], i['t'] + i.get('dur', 3)) for i in self.items if i['kind'] in ('verse', 'memory', 'quiz', 'lyrics')]
        self.cues = self.build_cues()
        self.lies = sorted(i['t'] for i in self.items if i['kind'] == 'lie')
        self.prompts = self.s.get('prompts', [])
        rnd = random.Random(7)
        self.confetti = [(rnd.uniform(0, W), rnd.uniform(-600, -20), rnd.uniform(380, 620), rnd.uniform(-90, 90),
                          rnd.uniform(0, 6.28), rnd.uniform(3, 9), rnd.choice([LGOLD, RED, SKY, GREEN, PARCH, (214, 88, 154)]),
                          rnd.uniform(14, 26)) for _ in range(140)]

    # captions: whole sentences where they fit (28 characters, two rows); a longer sentence is split into
    # balanced pieces, preferably after a comma, and a short sentence joins the next one when both fit
    def build_cues(self):
        txt = lambda ch: ' '.join(t[0] for t in ch)
        cues = []
        for v in self.voices:
            sents, cur = [], []
            for tk in v['toks']:
                cur.append(tk)
                if re.search(r'[.?!]["\u201d]?$', tk[0]):
                    sents.append(cur); cur = []
            if cur:
                sents.append(cur)
            pieces, whole = [], []
            for sn in sents:
                n = 1 if len(txt(sn)) <= 28 else math.ceil(len(txt(sn)) / 22)
                if n <= 1:
                    pieces.append(sn); whole.append(True); continue
                rest = sn
                for k in range(n, 1, -1):   # cut off one piece at a time, near len/k, a comma counting as closer
                    target = len(txt(rest)) / k
                    best, bi = 1e9, 1
                    for i in range(1, len(rest)):
                        cost = abs(len(txt(rest[:i])) - target) - (6 if re.search(r'[,;:\u2014]$', rest[i - 1][0]) else 0)
                        if cost < best:
                            best, bi = cost, i
                    pieces.append(rest[:bi]); whole.append(False); rest = rest[bi:]
                pieces.append(rest); whole.append(False)
            merged, mw = [], []
            for pc, wh in zip(pieces, whole):   # two short whole sentences share a caption
                if merged and wh and mw[-1] and len(txt(merged[-1])) + len(txt(pc)) + 1 <= 22 and (len(merged[-1]) <= 2 or len(pc) <= 2):
                    merged[-1] = merged[-1] + pc
                else:
                    merged.append(pc); mw.append(wh)
            cues += [{'who': v['who'], 'toks': pc} for pc in merged]
        # a chunk said while a card shows the same words is left to the card
        mid = lambda c: (c['toks'][0][1] + c['toks'][-1][2]) / 2
        cues = [c for c in cues if not any(a - 0.1 <= mid(c) <= b + 0.1 for a, b in self.quiet)]
        cues.sort(key=lambda c: c['toks'][0][1])
        for i, c in enumerate(cues):
            c['a'] = c['toks'][0][1] - 0.06
            end = c['toks'][-1][2] + 0.35
            nxt = cues[i + 1]['toks'][0][1] - 0.06 if i + 1 < len(cues) else 1e9
            c['b'] = min(max(end, c['a'] + 0.6), nxt)
        return cues

    # ---------------------------------------------------------------------------- one frame
    def frame(self, s):
        t = self.t0 + s
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for it in self.items:
            u = t - it['t']
            fn = getattr(self, 'g_' + it['kind'], None)
            if fn and -0.05 <= u <= it.get('dur', 3) + 0.05:
                fn(im, u, it)
        for p in self.prompts:
            self.callout(im, t - p['t'], p['dur'], p['head'], p.get('sub'))
        if self.s.get('lieCounter') and self.lies and t >= self.lies[0] and s < self.dur - TAG_LEN:
            self.lie_counter(im, t)
        self.captions(im, t)
        self.header(im, s)
        self.watermark(im)
        return im

    def watermark(self, im):
        if not hasattr(self, '_wm'):
            wm = Image.open('web/assets/brand/watermark_1080.png').convert('RGBA')
            self._wm = wm.resize((int(wm.width * 0.82), int(wm.height * 0.82)), Image.LANCZOS)
        im.alpha_composite(self._wm, dest=(44, 96))

    # hook -> header -> full-episode tag
    def header(self, im, s):
        hook, head = self.s['hook'], self.s.get('header') or self.s['hook']
        tag_k = sstep(self.dur - TAG_LEN, self.dur - TAG_LEN + 0.35, s)
        k = sstep(HOOK_END - 0.3, HOOK_END + 0.15, s)
        if k < 1:   # the hook: pops in, then flies up into the header
            pop = out_back((s - 0.02) / 0.32)
            dark = (1 - k) * clamp(s / 0.15)
            if not hasattr(self, '_band'):
                self._band = pill(W + 200, 470, (10, 8, 26, 150), radius=0, shadow=False).filter(ImageFilter.GaussianBlur(30))
            put(im, self._band, W / 2, 640, alpha=dark * 0.9)
            y0 = 640 - (len(hook) - 1) * 70
            for i, line in enumerate(hook):
                size = 132 if text_w(line, LUCK, 132) < 980 else int(132 * 980 / text_w(line, LUCK, 132))
                spr = text_sprite(line, LUCK, size, LGOLD if i == len(hook) - 1 else WHITE, INK, 12)
                put(im, spr, W / 2, y0 + i * 140, alpha=1 - k, scale=pop * (1 - 0.5 * k), rot=-4 + 2 * k)
        t = self.t0 + s
        quiz = max([env(t - i['t'], i.get('dur', 20), 0.3, 0.4) for i in self.items if i['kind'] == 'quiz'] or [0])
        if k > 0 and tag_k < 1 and quiz < 1:
            self.header_pill(im, head, alpha=k * (1 - tag_k) * (1 - quiz), scale=0.85 + 0.15 * out_back((s - HOOK_END + 0.15) / 0.3))
        if tag_k > 0:
            self.end_tag(im, s, tag_k)

    def header_pill(self, im, rows, alpha=1.0, scale=1.0, color=SCARLET, border=GOLD):
        size = 64
        w = max(text_w(r, LUCK, size) for r in rows)
        if w > 880:
            size = int(size * 880 / w); w = 880
        h = 40 + len(rows) * (size + 10)
        put(im, pill(int(w + 90), int(h), color, border, 6, radius=38), W / 2, HEADER_Y, alpha, scale)
        for i, r in enumerate(rows):
            put(im, text_sprite(r, LUCK, size, WHITE, INK, 6), W / 2, HEADER_Y - (len(rows) - 1) * (size + 10) / 2 + i * (size + 10) + 4, alpha, scale)

    def end_tag(self, im, s, k):
        u = s - (self.dur - TAG_LEN)
        pop = out_back(u / 0.35)
        put(im, pill(860, 210, NIGHT, GOLD, 6, radius=44), W / 2, HEADER_Y + 30, k, pop)
        put(im, text_sprite('WATCH THE FULL EPISODE', FRED, 44, LGOLD, None, 0, wght=700), W / 2, HEADER_Y - 38, k, pop)
        title = self.ep['title']
        size = 74 if text_w(title, LUCK, 74) < 760 else int(74 * 760 / text_w(title, LUCK, 74))
        put(im, text_sprite(title, LUCK, size, WHITE, INK, 7), W / 2, HEADER_Y + 30, k, pop)
        put(im, text_sprite(f"The Alpha & Omega Map \u00b7 Episode {self.ep['num']}", FRED, 36, PARCH, None, 0, wght=600),
            W / 2, HEADER_Y + 96, k, pop)

    # captions with the speaker's name
    def captions(self, im, t):
        c = next((c for c in self.cues if c['a'] <= t < c['b']), None)
        if not c:
            return
        u, left = t - c['a'], c['b'] - t
        a = clamp(u / 0.08) * clamp(left / 0.1)
        pop = 0.86 + 0.14 * out_back(u / 0.16)
        size = 86
        CAP = CAP_Y + (110 if any(i['kind'] == 'fact' and 0 <= t - i['t'] <= i.get('dur', 4.6) for i in self.items) else 0)
        words = [tk[0].upper() for tk in c['toks']]
        rows = wrap_words(words, LUCK, size, 880)
        if len(rows) > 2:
            size = 70; rows = wrap_words(words, LUCK, size, 920)
        lh = size + 18
        y0 = CAP - (len(rows) - 1) * lh / 2
        k = 0
        for ri, row in enumerate(rows):
            space = text_w(' ', LUCK, size) * 1.6
            ws = [text_w(w, LUCK, size) for w in row]
            x = W / 2 - (sum(ws) + space * (len(row) - 1)) / 2
            for wi, w in enumerate(row):
                tk = c['toks'][k]; k += 1
                cur = tk[1] - 0.03 <= t < (c['toks'][k][1] if k < len(c['toks']) else tk[2] + 0.4)
                said = t >= tk[1] - 0.03
                col = LGOLD if cur else (WHITE if said else (236, 232, 245))
                spr = text_sprite(w, LUCK, size, col, INK, 10)
                cx = W / 2 + (x + ws[wi] / 2 - W / 2) * pop
                put(im, spr, cx, CAP + (y0 + ri * lh - CAP) * pop, a, pop * (1.08 if cur else 1.0))
                x += ws[wi] + space
        who = c['who']
        if who and who not in ('', 'SFX'):
            col = WHO.get(who, NIGHT)
            name = who.title() if who not in ('MS. OSEI',) else 'Ms. Osei'
            if who in ('KIDS', 'ALL'):
                name = 'Everyone!'
            nw = text_w(name, FRED, 40, 700)
            py = y0 - size / 2 - 52
            put(im, pill(int(nw + 56), 62, col, WHITE, 4), W / 2, py, a)
            put(im, text_sprite(name, FRED, 40, WHITE if lum(col) < 170 else INK, None, 0, wght=700, shadow=False), W / 2, py + 1, a)

    # call-outs (tryit and the spec's prompts): a gold head and a line under it
    def callout(self, im, u, dur, head, sub=None, y=1010):
        a = env(u, dur, 0.2, 0.3)
        if a <= 0:
            return
        pop = out_back(u / 0.3)
        wob = math.sin(u * 7) * 1.5
        hw = text_w(head, LUCK, 70)
        sw = text_w(sub, FRED, 42, 650) if sub else 0
        w = int(max(hw, sw) + 90)
        h = 120 + (64 if sub else 0)
        put(im, pill(w, h, NIGHT + (235,), LGOLD, 6, radius=40), W / 2, y + (32 if sub else 0), a, pop, wob)
        put(im, text_sprite(head, LUCK, 70, LGOLD, INK, 7), W / 2, y, a, pop, wob)
        if sub:
            put(im, text_sprite(sub, FRED, 42, WHITE, None, 0, wght=650), W / 2, y + 70, a, pop, wob)

    def g_tryit(self, im, u, it):
        o = self.s.get('tryit', {})
        self.callout(im, u, it.get('dur', 4.6), o.get('head', it.get('head', 'TRY IT!')), o.get('sub', it.get('sub')))

    def stamp(self, im, u, dur, word, color, sub=None, rot=-9):
        a = clamp(u / 0.04) * clamp((dur - u) / 0.25)
        if a <= 0:
            return
        sc = 1 + 1.3 * (1 - out_cubic(u / 0.18))
        shake = math.sin(u * 60) * 10 * clamp(1 - u / 0.35)
        glow = edge_glow(color)
        put(im, glow, W / 2, H / 2, a * (0.55 + 0.45 * abs(math.sin(u * 9))))
        spr = text_sprite(word, LUCK, 200, color, WHITE, 14)
        put(im, spr, W / 2 + shake, 820, a, sc, rot)
        if sub:
            ss = text_sprite(sub, FRED, 40, WHITE, None, 0, wght=700)
            if ss.width > 980:
                ss = ss.resize((980, int(ss.height * 980 / ss.width)), Image.LANCZOS)
            put(im, pill(ss.width + 10, 78, color, WHITE, 4), W / 2, 975, a * clamp((u - 0.15) / 0.15))
            put(im, ss, W / 2, 976, a * clamp((u - 0.15) / 0.15))

    def g_lie(self, im, u, it):
        self.stamp(im, u, it.get('dur', 1.7), 'LIE!', RED, it.get('sub'), -(it.get('rot') or 9))

    def g_busted(self, im, u, it):
        self.stamp(im, u, it.get('dur', 2), 'BUSTED!', GREEN, it.get('sub'), it.get('rot') or 7)

    def lie_counter(self, im, t):
        n = sum(1 for x in self.lies if x <= t)
        last = max(x for x in self.lies if x <= t)
        pop = 1 + 0.35 * (1 - out_cubic((t - last - 0.25) / 0.35)) if t - last > 0.25 else 1.0
        put(im, pill(300, 88, NIGHT, RED, 5), W - 200, 410)
        put(im, text_sprite('LIES:', LUCK, 50, PARCH, INK, 5), W - 255, 412)
        put(im, text_sprite(str(n), LUCK, 68, RED, WHITE, 6), W - 128, 410, 1, pop)

    # verse cards: the words light up as they are said; "SAY IT OUT LOUD!" over the card
    def card_text(self, im, u, it, cy, size, title=None, label='SAY IT OUT LOUD!'):
        dur = it.get('dur', 5)
        a = env(u, dur, 0.3, 0.35)
        if a <= 0:
            return
        rise = (1 - out_cubic(u / 0.4)) * 60
        words = it['text'].split()
        rows = wrap_words(words, LORA, size, 860, 600)
        lh = size * 1.28
        ref_h = 70
        h = int(len(rows) * lh + ref_h + 80 + (60 if title else 0))
        put(im, pill(980, h, PARCH, GOLD, 6, radius=34), W / 2, cy + rise, a)
        top = cy - h / 2 + 50 + (60 if title else 0) + rise
        if title:
            put(im, pill(int(text_w(title, LUCK, 50) + 70), 84, SCARLET, GOLD, 5), W / 2, cy - h / 2 + 8 + rise, a)
            put(im, text_sprite(title, LUCK, 50, WHITE, INK, 5), W / 2, cy - h / 2 + 10 + rise, a)
        elif label:
            lp = out_back((u - 0.25) / 0.3)
            put(im, text_sprite(label, LUCK, 56, LGOLD, INK, 7), W / 2, cy - h / 2 - 46 + rise, a, lp, -3)
        wt = it.get('words') or []
        k = 0
        for ri, row in enumerate(rows):
            space = text_w(' ', LORA, size, 600)
            ws = [text_w(w, LORA, size, 600) for w in row]
            x = W / 2 - (sum(ws) + space * (len(row) - 1)) / 2
            for wi, w in enumerate(row):
                lit = True
                if wt:
                    j = min(k, len(wt) - 1)
                    lit = u >= wt[j][1] - 0.05
                k += 1
                spr = text_sprite(w, LORA, size, BROWN if lit else (176, 150, 112), None, 0, wght=600, shadow=False)
                put(im, spr, x + ws[wi] / 2, top + ri * lh + size / 2, a)
                x += ws[wi] + space
        put(im, text_sprite(it.get('ref', ''), LUCK, 46, SCARLET, None, 0, shadow=False), W / 2, top + len(rows) * lh + 34, a)

    def g_verse(self, im, u, it):
        self.card_text(im, u, it, CAP_Y - 10, 54)

    def g_memory(self, im, u, it):
        self.card_text(im, u, it, 1180, 60, title=it.get('title', 'MEMORY VERSE'))

    def g_fact(self, im, u, it):
        dur = it.get('dur', 4.6); a = env(u, dur, 0.3, 0.35)
        if a <= 0:
            return
        x = -(1 - out_cubic(u / 0.4)) * 700
        cy = 1085
        put(im, pill(900, 260, NIGHT, SKY, 6, radius=34), W / 2 + x, cy, a)
        put(im, text_sprite(it.get('title', ''), FRED, 40, SKY, None, 0, wght=700, shadow=False), W / 2 + x, cy - 88, a)
        v = it.get('value', 0) * out_cubic((u - 0.3) / (it.get('count') or 1.6))
        txt = self.s.get('fact_fmt', '{v}').format(v=round(v))
        put(im, text_sprite(txt, LUCK, 100, LGOLD, INK, 9), W / 2 + x, cy - 12, a)
        if it.get('sub'):
            rows = wrap_words(it['sub'].split(), FRED, 38, 820, 600)
            for i, r in enumerate(rows):
                put(im, text_sprite(' '.join(r), FRED, 38, PARCH, None, 0, wght=600, shadow=False), W / 2 + x, cy + 66 + i * 44, a)

    def g_name(self, im, u, it):
        dur = it.get('dur', 2.6); a = env(u, dur, 0.25, 0.3)
        if a <= 0:
            return
        x = -(1 - out_back(u / 0.4)) * 600
        col = tuple(int(it.get('color', '#c0161d')[i:i + 2], 16) for i in (1, 3, 5))
        nw = text_w(it['text'], LUCK, 80)
        put(im, pill(int(nw + 80), 112, col, WHITE, 5), 70 + (nw + 80) / 2 + x, 930, a)
        put(im, text_sprite(it['text'], LUCK, 80, WHITE, INK, 6), 70 + (nw + 80) / 2 + x, 934, a)
        if it.get('place'):
            pw = text_w(it['place'], FRED, 40, 600)
            put(im, pill(int(pw + 60), 64, NIGHT, None), 70 + (pw + 60) / 2 + x * 1.2, 1020, a)
            put(im, text_sprite(it['place'], FRED, 40, PARCH, None, 0, wght=600, shadow=False), 70 + (pw + 60) / 2 + x * 1.2, 1021, a)

    def g_confetti(self, im, u, it):
        dur = it.get('dur', 3.2)
        if not 0 <= u <= dur:
            return
        d = ImageDraw.Draw(im)
        fade = clamp((dur - u) / 0.6)
        for (x, y, vy, vx, ph, spin, col, sz) in self.confetti:
            py = y + vy * u + 140 * u * u
            px = x + vx * u + math.sin(ph + u * 3) * 30
            if py > H + 40:
                continue
            ang = ph + spin * u
            w, h = sz * abs(math.cos(ang)) + 3, sz * 0.55
            d.polygon([(px - w, py - h), (px + w, py - h * 0.6), (px + w, py + h), (px - w, py + h * 0.6)], fill=col + (int(255 * fade),))

    # the quiz: question at the top, options in the caption zone, pause-and-guess countdown, reveal
    def g_quiz(self, im, u, it):
        dur = it.get('dur', 20); a = env(u, dur, 0.3, 0.4)
        if a <= 0:
            return
        q = it['q']
        rows = wrap_words(q.split(), LUCK, 58, 860)
        h = 130 + len(rows) * 70
        cy = 380 + (1 - out_cubic(u / 0.4)) * -300
        put(im, pill(960, h, NIGHT, GOLD, 6, radius=34), W / 2, cy, a)
        reveal = it.get('reveal', dur - 2)
        ring_at, ring = it.get('ringAt', dur - 9), it.get('ring', 7)
        counting = ring_at <= u < reveal
        if counting:   # the card's tab becomes the call to action, with the countdown on the card's corner
            uu = u - ring_at
            pp = out_back(uu / 0.3) * (1 + 0.04 * math.sin(uu * 9))
            put(im, pill(560, 86, SCARLET, GOLD, 5), W / 2, cy - h / 2 + 4, a, pp)
            put(im, text_sprite('PAUSE & GUESS!', LUCK, 58, WHITE, INK, 6), W / 2, cy - h / 2 + 7, a, pp)
        else:
            put(im, pill(330, 72, SCARLET, GOLD, 4), W / 2, cy - h / 2 + 4, a)
            put(im, text_sprite('QUESTION!', LUCK, 46, WHITE, INK, 4), W / 2, cy - h / 2 + 6, a)
        for i, r in enumerate(rows):
            put(im, text_sprite(' '.join(r), LUCK, 58, PARCH, INK, 5), W / 2, cy - (len(rows) - 1) * 35 + i * 70 + 22, a)
        # options appear as the host reads each letter
        letters = self.option_times(it)
        for i, opt in enumerate(it['options']):
            ta = letters[i] - it['t'] if i < len(letters) else 1.0 + i * 0.6
            ua = u - ta
            if ua < 0:
                continue
            pop = out_back(ua / 0.3)
            y = 1150 + i * 140
            right = i == it.get('answer')
            shown = u >= reveal
            col = GREEN if shown and right else NIGHT
            al = a * (0.4 if shown and not right else 1.0)
            sc = pop * (1.06 + 0.03 * math.sin((u - reveal) * 8) if shown and right else 1)
            put(im, pill(920, 126, col + (240,), LGOLD if not shown or right else PARCH, 5), W / 2, y, al, sc)
            letter = 'ABC'[i]
            put(im, pill(84, 84, LGOLD, None, shadow=False), W / 2 - 380 * sc, y, al, sc)
            put(im, text_sprite(letter, LUCK, 60, INK, None, 0, shadow=False), W / 2 - 380 * sc, y + 3, al, sc)
            put(im, text_sprite(opt, FRED, 58, WHITE, None, 0, wght=650), W / 2 + 30 * sc, y, al, sc)
            if shown and right:
                d = ImageDraw.Draw(im)
                ck = out_back((u - reveal) / 0.3)
                cx, cy2 = W / 2 + 370, y
                pts = [(cx - 30 * ck, cy2), (cx - 8 * ck, cy2 + 24 * ck), (cx + 34 * ck, cy2 - 26 * ck)]
                d.line(pts, fill=WHITE + (int(255 * al),), width=16, joint='curve')
        # the countdown on the question card's corner
        if counting and u - ring_at < ring:
            uu = u - ring_at
            n = max(1, math.ceil(ring - uu))
            frac = (ring - uu) - (n - 1)
            pa = a * clamp(uu / 0.2)
            d = ImageDraw.Draw(im)
            cx, cy3, r = W / 2 + 430, cy - h / 2 + 10, 70
            d.ellipse((cx - r, cy3 - r, cx + r, cy3 + r), fill=SCARLET + (int(250 * pa),), outline=GOLD + (int(255 * pa),), width=6)
            d.arc((cx - r + 11, cy3 - r + 11, cx + r - 11, cy3 + r - 11), -90, -90 + 360 * frac, fill=LGOLD + (int(255 * pa),), width=10)
            put(im, text_sprite(str(n), LUCK, 80, WHITE, INK, 5, shadow=False), cx, cy3 + 4, pa, 1 + 0.25 * (1 - out_cubic((1 - frac) / 0.25)))

    def option_times(self, it):
        v = next((v for v in self.voices if v['t0'] <= it['t'] + 1.0 and v['t1'] >= it['t']), None)
        if not v:
            return []
        return [tk[1] for tk in v['toks'] if re.sub(r'[^A-Za-z]', '', tk[0]) in ('A', 'B', 'C') and len(re.sub(r'[^A-Za-z]', '', tk[0])) == 1]

    # sing-along: the line being sung (and the next one, dim), a bouncing ball over the syllable
    def g_lyrics(self, im, u, it):
        dur = it.get('dur', 30); a = env(u, dur, 0.3, 0.6)
        if a <= 0:
            return
        lines = it['lines']
        start = [l[0][1] - 0.7 if i == 0 else max(lines[i - 1][-1][1] + 0.12, l[0][1] - 0.7) for i, l in enumerate(lines)]
        li = max((i for i in range(len(lines)) if u >= start[i]), default=-1)
        if li < 0:
            return
        tout = start[li + 1] if li + 1 < len(lines) else dur
        la = a * clamp((u - start[li]) / 0.25) * clamp((tout - u) / 0.2)
        size, y = 92, self.s.get('lyricsY', CAP_Y - 30)
        self.lyric_line(im, u, lines[li], y, size, la, live=True)
        if li + 1 < len(lines):
            self.lyric_line(im, u, lines[li + 1], y + 140, 60, la * 0.55, live=False)

    def lyric_line(self, im, u, line, cy, size, a, live):
        parts = [(s.rstrip('-'), s.endswith('-'), t0, t1) for s, t0, t1 in line]
        words, cur = [], []
        for p in parts:
            cur.append(p)
            if not p[1]:
                words.append(cur); cur = []
        if cur:
            words.append(cur)
        texts = [''.join(p[0] for p in w) for w in words]
        rows = wrap_words(texts, LUCK, size, 900)
        lh = size + 22
        wi = 0
        ball = None
        for ri, row in enumerate(rows):
            space = text_w(' ', LUCK, size)
            ws = [text_w(w, LUCK, size) for w in row]
            total = sum(ws) + space * (len(row) - 1)
            x = W / 2 - total / 2
            y = cy + (ri - (len(rows) - 1) / 2) * lh
            if live and ri == 0:
                put(im, pill(int(min(1040, max(total + 80, 600))), int(len(rows) * lh + 40), (29, 27, 58, 190), None, radius=50),
                    W / 2, cy, a)
            for w in row:
                sx = x
                for (syl, _, t0, t1) in words[wi]:
                    sung = live and u >= t0
                    col = LGOLD if sung else (PARCH if live else (220, 214, 230))
                    spr = text_sprite(syl, LUCK, size, col, INK, 9 if live else 6)
                    sw = text_w(syl, LUCK, size)
                    put(im, spr, sx + sw / 2, y, a)
                    if live and t0 - 0.05 <= u < t1 + 0.05:
                        k = clamp((u - t0) / max(0.1, t1 - t0))
                        ball = (sx + sw / 2, y - size * 0.95 - math.sin(math.pi * min(1, k * 1.6)) * 26)
                    sx += sw
                x += text_w(w, LUCK, size) + space
                wi += 1
        if ball:
            d = ImageDraw.Draw(im)
            bx, by = ball
            d.ellipse((bx - 16, by - 16, bx + 16, by + 16), fill=SCARLET + (int(255 * a),), outline=WHITE + (int(200 * a),), width=3)

    # ---------------------------------------------------------------------------- video, audio, finish
    def chunks(self):
        f0, f1 = round(self.t0 * FPS), round(self.t1 * FPS)
        return [(a, min(a + 240, f1)) for a in range(f0, f1, 240)]

    def tag(self):
        return 'sh_' + re.sub(r'[^a-z0-9]', '', self.s['id'].lower().split('_short')[0]) + 's' + self.s['id'].split('Short')[1][0]

    def jobs(self):
        return [f"{self.scene}:{a}:{b}:{self.tag()}_c{a:05d}:720:1280" for a, b in self.chunks()]

    def make(self):
        os.makedirs('out/shorts', exist_ok=True)
        tag = self.tag()
        names = [f'{R}/{tag}_c{a:05d}.mp4' for a, _ in self.chunks()]
        missing = [n for n in names if not os.path.exists(n.replace('.mp4', '.done'))]
        if missing:
            print(self.s['id'], 'waiting for', len(missing), 'chunks'); return False
        lst = f'out/shorts/{tag}_list.txt'
        open(lst, 'w').write(''.join(f"file '{os.path.abspath(n)}'\n" for n in names))
        vid = f'out/shorts/{tag}_v.mp4'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', vid], check=True)
        # the scene's mix, made from the same plan the picture was rendered from
        mix = f'out/shorts/{self.scene}_mix.wav'
        if not os.path.exists(mix) or os.path.getmtime(mix) < os.path.getmtime(f'out/{self.scene}_audio.json'):
            subprocess.run(['python3', 'audio/mix.py', f'out/{self.scene}_audio.json', mix + '.tmp.wav'], check=True)
            os.replace(mix + '.tmp.wav', mix)
        aud = f'out/shorts/{tag}_a.wav'
        fo = max(0.0, self.dur - 0.5)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{self.t0:.3f}', '-t', f'{self.dur:.3f}', '-i', mix,
                        '-i', 'audio/sfx/whoosh.wav', '-filter_complex',
                        f'[0:a]afade=t=in:d=0.08,afade=t=out:st={fo:.3f}:d=0.5[m];[1:a]volume=0.45[w];'
                        f'[m][w]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[o]',
                        '-map', '[o]', '-ar', '48000', aud], check=True)
        # the spec's folder is relative to the project root (alpha-omega-map), two levels above this file
        folder = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', self.ep['folder']))
        os.makedirs(folder, exist_ok=True)
        out = f"{folder}/{self.s['id']}.mp4"
        n = round(self.dur * FPS)
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-i', vid,
                               '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', aud,
                               '-filter_complex', f'[0:v]scale={W}:{H}:flags=lanczos,unsharp=5:5:0.3[v];[v][1:v]overlay=0:0:format=auto[o]',
                               '-map', '[o]', '-map', '2:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
                               '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out + '.tmp.mp4'],
                              stdin=subprocess.PIPE)
        for i in range(n):
            ff.stdin.write(self.frame(i / FPS).tobytes())
        ff.stdin.close(); ff.wait()
        os.replace(out + '.tmp.mp4', out)
        print('wrote', out, f'{self.dur:.1f} s')
        return True

    def stills(self, times):
        for t in times:
            base = Image.open(f'out/preview/sv_{self.scene}_{t:.2f}.jpg').convert('RGBA').resize((W, H), Image.LANCZOS)
            base.alpha_composite(self.frame(t - self.t0))
            base.convert('RGB').resize((540, 960), Image.LANCZOS).save(f'out/preview/svo_{self.tag()}_{t:.2f}.jpg', quality=88)


def ids(arg):
    return [s['id'] for s in SPEC['shorts']] if arg == 'all' else [arg]


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'jobs':
        with open(sys.argv[3], 'a') as fo:
            for sid in ids(sys.argv[2]):
                for j in Short(sid).jobs():
                    fo.write(j + '\n')
    elif cmd == 'still':
        sh = Short(sys.argv[2]); ts = [float(x) for x in sys.argv[3].split(',')]
        subprocess.run(['node', 'out/stills_hq.js', sh.scene, ','.join(f'{t:.2f}' for t in ts), f'sv_{sh.scene}'],
                       env={**os.environ, 'W': '720', 'H': '1280'}, check=True, stdout=subprocess.DEVNULL)
        sh.stills(ts)
    elif cmd == 'over':   # redraw the overlay on stills already rendered by 'still'
        Short(sys.argv[2]).stills([float(x) for x in sys.argv[3].split(',')])
    elif cmd == 'make':
        for sid in ids(sys.argv[2]):
            Short(sid).make()
    elif cmd == 'tag':
        print(Short(sys.argv[2]).tag())
