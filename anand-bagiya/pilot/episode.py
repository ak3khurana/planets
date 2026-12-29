"""छोटा दाऊद, बड़ा परमेश्वर — the pilot, staged shot by shot (see SCREENPLAY.md).

python3 episode.py <out_dir> [--prefetch]
World units: 1 = the pea's radius. Each set's camera sits at y = -12.5 looking towards +y; actors
stand on the ground (x across, d = depth). Story-world actors: david (छोटू), goliath (भोलू),
saul (बैंगन), aloo = यिशै, lahsun = शमूएल, tinku = एलीआब, pinku = अबीनादाब, chinku = शम्मा."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "studio"))
sys.path.insert(0, HERE)
from director import Film  # noqa: E402

SONGS = os.environ.get("SONG_DIR", os.path.join(HERE, "..", "studio", "build", "songs_final"))
OKRA = ["tinku", "pinku", "chinku"]
D = ("dissolve", 0.6)
G = ("glow", 1.0)


def build(prefetch=False):
    F = Film("pilot", prefetch=prefetch)

    # ================================================================ 0 · THEME
    F.mark("0 theme")
    F.ambience("birds", 0.12)
    pops = dict(tinku=0.6, pinku=0.95, chinku=1.3, aloo=2.1, baingan=2.9, bholu=3.8)
    cast0 = dict(tinku=(-3.4, 3.2, "f"), pinku=(-2.4, 3.6, "f"), chinku=(-1.4, 3.2, "f"), aloo=(1.4, 4.2, "f"),
                 baingan=(3.0, 3.8, "f"), bholu=(-0.3, 1.6, "f"), chhotu=(1.9, 0.4, "f"), nani=(-6.2, 2.2, "r"))

    def theme_intro(F):
        acts = {k: (v[0], v[1], v[2], {"t0": F.t + pops.get(k, 0)} if k in pops else {}) for k, v in cast0.items()}
        acts["chhotu"] = (1.9, 0.4, "f", {"t0": F.t + 8.5})
        F.shot("garden_dusk", sky="dusk", preset="dusk", actors=acts, cam=dict(fit="wide", vw=2600, cx=0.62, cy=0.62), particles="dust")
        F.push("wide", dur=7.5, vw=3000, cx=0.48, cy=0.55)
        for k, dt in pops.items():
            F.act(k, "pop", 0.9, dt=dt)
            F.sfx("pop" if k != "bholu" else "boom", dt=dt + 0.3, gain=0.5 if k != "bholu" else 0.8)
        F.act("bholu", "hops", 1.2, dt=pops["bholu"] + 0.9, amp=1.4)
        F.act("aloo", "puff", 1.2, dt=pops["aloo"] + 0.9)
        F.act("baingan", "puff", 1.4, dt=pops["baingan"] + 0.9, dir=-1)
        F.act("chhotu", "pop", 0.9, dt=8.5)
        F.sfx("boing", dt=8.8, gain=0.5)
        F.act("chhotu", "hops", 0.9, dt=9.4, n=2)
        F.emote(list(cast0), "happy")

    def theme_nani(F):
        F.shot(keep=True, cam=dict(fit="medium", on=["nani"]))
        F.prop("bell", "nani", off=(0.42, -0.62), scale=1.0)
        F.sfx("bell", dt=0.2, gain=0.5)
        F.sfx("bell", dt=1.0, gain=0.4)
        F.emote("nani", "joy")

    def theme_all(F):
        F.shot(keep=True, cam=dict(fit="full", on=["tinku", "baingan", "bholu", "chhotu"]))
        F.act(OKRA + ["aloo", "baingan", "bholu", "chhotu"], "hops", 3.6, amp=0.8)

    def theme_chorus(F):
        F.shot(keep=True, cam=dict(fit="full", on=["tinku", "baingan", "bholu", "chhotu", "nani"]))
        F.push("medium", on=["bholu", "chhotu"], dur=16)
        F.act(OKRA + ["aloo", "baingan", "bholu", "chhotu", "nani"], "bounce", 16, amp=0.7)
        F.emote(list(cast0), "joy")

    def theme_chorus2(F):
        F.shot(keep=True, cam=dict(fit="medium", on=["chhotu"]))
        F.act("chhotu", "bounce", 7.5, amp=1.0)

    def theme_title(F):
        F.card(dict(type="title", plate="garden_dusk", sky="dusk", title="छोटा दाऊद, बड़ा परमेश्वर",
                    subtitle="कहानी 1  ·  1 शमूएल 16–17"), trans=G)

    F.song("theme", who={"chhotu": ["chhotu"], "kids": OKRA, "all": ["*"]}, song_dir=SONGS, shots=[
        ("intro", None, theme_intro), ("verse", 2, theme_nani), ("verse", 4, theme_all),
        ("chorus", 0, theme_chorus), ("chorus", 2, theme_chorus2), ("outro", None, theme_title)])
    F.wait(1.2)

    # ================================================================ 1 · बगिया — शाम
    F.mark("1 garden")
    F.music("garden", gain=0.42)
    F.shot("garden_dusk", sky="dusk", preset="dusk", trans=G, particles="leaves",
           actors=dict(tinku=(-1.6, 1.0, "f", {"look": [0, -0.9]}), pinku=(-0.4, 1.3, "f", {"look": [0, -0.9]}),
                       chinku=(0.8, 1.0, "f", {"look": [0, -0.9]}), chhotu=(5.6, 2.6, "l", {"z": 0.7})),
           cam=dict(fit="full", on=OKRA))
    F.say("tinku", "थोड़ा ऊपर…", "neutral", listen=False)
    F.say("pinku", "थोड़ा नीचे…", "neutral", listen=False)
    F.say("chinku", "बस! एकदम परफ़ेक्ट!", "happy", act=("hop", 0.6), listen=False)
    F.sfx("tink3", gain=0.7)
    F.act(OKRA, "boing", 0.6, dt=0.0)
    F.act(OKRA, "boing", 0.6, dt=0.17)
    F.emote(OKRA, "dazed", dt=0.3)
    F.wait(0.9)
    F.say(OKRA, "…परफ़ेक्ट।", "dazed", voice="pinku", listen=False)
    F.act(OKRA, "wobble", 1.2, dt=-0.6)
    F.wait(0.4)
    # Chhotu practising on the crate stage, humming the anthem melody
    F.shot(keep=True, cam=dict(fit="medium", on=["chhotu"]))
    F.emote("chhotu", "sleepy")
    F.emote(OKRA, "neutral")
    F.music("wonder", gain=0.35)
    F.act("chhotu", "lean", 3.0, angle=0.06)
    F.wait(3.2)
    F.sfx("boom", gain=0.7)
    F.act("chhotu", "boing", 0.5, dt=0.05)
    F.emote("chhotu", "surprised", dt=0.1)
    F.wait(0.6)
    F.sfx("boom", gain=0.8)
    F.act("chhotu", "hop", 0.5, amp=0.6, dt=0.05)
    F.wait(0.7)
    # Bholu bounces in
    F.music("comic", gain=0.38)
    F.shot(keep=True, actors=dict(bholu=(-9.5, 1.6, "r")), cam=dict(fit="full", on=["bholu", "chhotu", "chinku"]))
    F.move("bholu", x=2.4, d=1.8, dur=2.2)
    for k in range(5):
        F.sfx("thud", dt=0.45 * k + 0.3, gain=0.5)
    F.wait(2.3)
    F.view("bholu", "f")
    F.say("bholu", "हटो, हटो, हटो! कल मेले में गाना तो मैं गाऊँगा — सबसे बड़ा, सबसे ज़ोरदार!", "loud", act=("puff", 3.0))
    F.view("bholu", "r")
    F.look("bholu", "chhotu")
    F.emote("bholu", "surprised")
    F.wait(0.4)
    F.say("bholu", "अरे! छोटू? तू? स्टेज पर?", "teasing", look="chhotu")
    F.shot(keep=True, cam=dict(fit="medium", on=["bholu"]))
    F.say("bholu", "हा हा हा! तू तो इतना छोटा है कि माइक भी तुझे ढूँढता रह जाएगा!", "mock", act=("hops", 1.4, {"amp": 0.6}))
    F.shot(keep=True, cam=dict(fit="full", on=OKRA))
    F.say(OKRA, "हि-हि-हि!", "giggle", voice="chinku", act=("bounce", 1.0, {"amp": 0.6}), listen=False)
    F.music("sad", gain=0.36)
    F.shot(keep=True, cam=dict(fit="close", on=["chhotu"]))
    F.emote("chhotu", "small")
    F.say("chhotu", "पर… मैंने बहुत अभ्यास किया है…", "small", act=("shrink", 2.4))
    F.shot(keep=True, cam=dict(fit="medium", on=["bholu"]))
    F.say("bholu", "छोटे लोग, छोटी आवाज़! जा, पत्तों में छुप जा!", "mock", act=("puff", 2.0))
    F.shot(keep=True, cam=dict(fit="medium", on=["chhotu"]))
    F.emote("chhotu", "sniff")
    F.act("chhotu", "tremble", 1.2)
    F.sfx("sting_sad", gain=0.5)
    F.wait(1.0)
    F.move("chhotu", x=8.5, d=1.2, dur=1.6)
    F.lift("chhotu", 0.0, dur=0.3, dt=0.3)
    F.wait(1.8)
    # Nani arrives
    F.music("tender", gain=0.4)
    F.shot("garden_dusk", sky="dusk", preset="dusk", actors=dict(nani=(-8.5, 0.6, "r"), chhotu=(5.7, 0.8, "l", {"emotion": "sniff", "scale": 0.95})),
           cam=dict(fit="full", on=["nani", "chhotu"]), particles="leaves")
    F.prop("cup", "nani", off=(0.38, -0.42))
    F.move("nani", x=2.7, d=0.8, dur=3.0, ease="inout")
    F.wait(3.1)
    F.act("chhotu", "tremble", 1.5)
    F.shot(keep=True, cam=dict(fit="medium", on=["nani", "chhotu"]))
    F.say("nani", "अरे! ये कौन छुपा बैठा है? हमारा छोटू?", "teasing", look="chhotu")
    F.view("chhotu", "l")
    F.say("chhotu", "नानी… मैं बहुत छोटा हूँ। मुझसे कुछ नहीं होगा।", "sniff", look="nani")
    F.shot(keep=True, cam=dict(fit="close", on=["nani"]))
    F.say("nani", "हम्म… छोटा?", "gentle")
    F.act("nani", "nod", 0.8)
    F.say("nani", "तुम्हें पता है? परमेश्वर को छोटों से बड़े-बड़े काम करवाना बहुत पसंद है।", "warm")
    F.shot(keep=True, cam=dict(fit="close", on=["chhotu"]))
    F.say("chhotu", "सच, नानी?", "excited", act=("boing", 0.5))
    F.shot(keep=True, cam=dict(fit="medium", on=["nani", "chhotu"]))
    F.say("nani", "बिल्कुल सच! चलो, सबको बुलाओ। आज मैं तुम्हें एक ऐसे लड़के की कहानी सुनाऊँगी, जिसे सब छोटा समझते थे।", "warm",
          act=("puff", 1.5))
    F.act("chhotu", "hops", 1.2)
    F.emote("chhotu", "joy")
    # under the neem tree
    F.music("night", gain=0.42)
    F.shot("garden_night", sky="night", preset="night", trans=D, particles="fireflies",
           actors=dict(nani=(-7.0, 2.8, "r", {"emotion": "warm"}), chhotu=(-4.4, 0.8, "l", {"emotion": "wonder"}),
                       tinku=(-2.5, 2.6, "l", {"emotion": "wonder"}), pinku=(-1.3, 1.8, "l", {"emotion": "wonder"}),
                       chinku=(-3.6, 1.4, "l", {"emotion": "wonder"}), bholu=(1.0, 2.8, "l", {"emotion": "proud"})),
           cam=dict(fit="full", on=["nani", "chhotu", "bholu"]))
    F.prop("book", "nani", off=(0.62, -0.38), scale=0.9, keys={"scale": [[F.t, 0.6], [F.t + 2.0, 0.9]]})
    F.look(["chhotu", "tinku", "pinku", "chinku"], "nani")
    F.look("bholu", [1, -0.2])
    F.sfx("page", dt=0.5, gain=0.4)
    F.wait(1.2)
    F.push("medium", on=["nani"], dur=8)
    F.say("nani", "तो सुनो बच्चों… बहुत, बहुत पुरानी बात है…", "gentle")
    F.sfx("harp", gain=0.5)
    # into the storybook
    F.card(dict(type="book", hold=1.4, inner=dict(set="hills", sky="day", preset="day", particles="dust",
                actors=[dict(id="david", sprite="david", x=-3.2, d=1.8, z=0.55, view="f", keys={}, look="cam", scale=1.0, emotion="happy", tweak={"browGap": 1.16}),
                        dict(id="lamb1", sprite="lamb", x=-1.6, d=1.2, view="l", keys={}, look="cam", scale=1.0, emotion="happy", tweak={"noBrows": True}),
                        dict(id="lamb2", sprite="lamb", x=-4.6, d=1.0, view="r", keys={}, look="cam", scale=1.0, emotion="happy", tweak={"noBrows": True})],
                cam=[dict(t=0, fit="wide", on=[], vw=3200)], props=[], free=[])), dur=4.0, trans=D)
    F.music_stop()

    # ================================================================ 2 · बेतलेहेम की पहाड़ियाँ
    F.mark("2 hills")
    F.ambience("wind", 0.1)
    F.music("pastoral", gain=0.42)
    lambs = dict(lamb1=(-1.3, 1.0, "l"), lamb2=(-5.2, 1.1, "r"), lamb3=(2.4, 2.6, "l"), lamb4=(4.6, 3.6, "l"))
    F.shot("hills", sky="day", preset="day", particles="dust", actors=dict(david=(-3.2, 1.8, "f", {"z": 0.55}), **lambs),
           cam=dict(fit="wide", vw=3200))
    F.prop("staff", "david", off=(0.48, -0.42), rot=0.08, bob=True)
    F.vo("बेतलेहेम नाम के गाँव के पास, हरी-भरी पहाड़ियों पर, एक छोटा-सा चरवाहा लड़का रहता था। उसका नाम था — दाऊद।", "warm")
    F.sfx("baa", gain=0.4)
    F.shot(keep=True, cam=dict(fit="wide", vw=2900, cx=0.56, cy=0.56))
    F.move("lamb3", x=5.6, d=1.6, dur=2.0)
    F.sfx("baa", dt=0.6, gain=0.35)
    F.wait(1.6)
    F.lift("david", 0.0, dur=0.4)
    F.move("david", x=4.6, d=1.4, dur=1.6)
    F.emote("david", "surprised")
    F.wait(1.7)
    F.emote("lamb3", "scared")
    F.say("david", "अरे-अरे, नन्हीं! इधर आओ। डरो मत — मैं हूँ ना।", "gentle", look="lamb3")
    F.move("lamb3", x=3.8, d=1.3, dur=0.8)
    F.emote("lamb3", "love", dt=0.4)
    F.wait(0.9)
    F.move("david", x=-3.2, d=1.8, dur=1.8)
    F.lift("david", 0.55, dur=0.4, dt=1.4)
    F.move("lamb3", x=-1.8, d=2.4, dur=1.8)
    F.wait(2.0)
    F.view("david", "f")

    def psalm_open(F):
        F.shot(keep=True, cam=dict(fit="full", on=["david", "lamb1", "lamb2"]))
        F.prop("harp", "david", off=(-0.5, -0.24), rot=-0.18, scale=0.62, layer="front")
        F.emote("david", "gentle")
        F.emote(list(lambs), "happy")

    def psalm_ch(F):
        F.shot(keep=True, cam=dict(fit="medium", on=["david"]))
        F.push("close", on=["david"], dur=14)

    def psalm_v1(F):
        F.shot(keep=True, cam=dict(fit="full", on=["david", "lamb1", "lamb2", "lamb3"]))
        F.act(list(lambs), "hops", 2.0, amp=0.5)

    def psalm_v2(F):
        F.shot(keep=True, cam=dict(fit="medium", on=["david", "lamb1", "lamb2"]))
        F.effect("black", 7.5, k=0.42, fade=1.2)
        F.emote(["lamb1", "lamb2", "lamb3"], "scared")
        F.move("lamb1", x=-2.4, d=1.5, dur=1.0)
        F.move("lamb2", x=-4.0, d=1.4, dur=1.0)
        F.act(["lamb1", "lamb2"], "tremble", 4.0, dt=1.0)

    def psalm_v2b(F):  # "ना डरूँ मैं — तू साथ है तब!"
        F.effect("glory", 6.0, k=0.8, fade=0.8)
        F.emote(["lamb1", "lamb2", "lamb3"], "joy")
        F.emote("david", "joy")
        F.sfx("sting_wonder", gain=0.4)

    def psalm_v3(F):
        F.shot(keep=True, cam=dict(fit="medium", on=["david", "lamb1"]))
        F.emote("lamb1", "sleepy")
        F.prop("zzz", "lamb1", off=(0.3, -1.0), scale=1.0)

    def psalm_final(F):
        F.shot(keep=True, cam=dict(fit="full", on=["david", "lamb1", "lamb2"]))
        F.push("wide", dur=18, vw=3200)

    F.song("charwaha", who={"chhotu": ["david"]}, song_dir=SONGS, shots=[
        ("intro", None, psalm_open), ("chorus", 0, psalm_ch), ("verse1", 0, psalm_v1), ("verse2", 0, psalm_v2),
        ("verse2", 1, psalm_v2b), ("verse3", 0, psalm_v3), ("chorus3", 0, psalm_final)])

    # ================================================================ 3 · यिशै का घर
    F.mark("3 jesse")
    F.ambience("birds", 0.1)
    F.music("garden", gain=0.36)
    F.shot("jesse", sky="day", preset="day", trans=D,
           actors=dict(aloo=(-1.4, 2.0, "r"), tinku=(1.6, 3.4, "f"), pinku=(2.7, 3.7, "f"), chinku=(3.8, 3.4, "f"),
                       lahsun=(-9.0, 1.2, "r")), cam=dict(fit="wide", vw=3000))
    F.vo("एक दिन परमेश्वर ने अपने नबी शमूएल को यिशै के घर भेजा। परमेश्वर ने कहा था — यिशै के बेटों में से एक को मैंने राजा होने के लिए चुना है।", "warm")
    F.prop("horn", "lahsun", off=(0.4, -0.36), rot=0.3, scale=0.55)
    F.move("lahsun", x=-4.4, d=1.4, dur=2.6, ease="out")
    F.wait(2.7)
    F.view("lahsun", "r")
    F.shot(keep=True, cam=dict(fit="full", on=["lahsun", "aloo"]))
    F.act("aloo", "nod", 0.9, n=1, amp=2.0)
    F.view("aloo", "l")
    F.say("aloo", "पधारिए, शमूएल बाबा! ये रहे मेरे बेटे!", "proud", look="lahsun")
    F.view("aloo", "r")
    F.look("aloo", "tinku")
    F.shot(keep=True, cam=dict(fit="full", on=OKRA))
    F.emote(OKRA, "proud")
    F.act(OKRA, "puff", 2.2)
    F.wait(0.8)
    F.move("tinku", x=0.8, d=2.4, dur=0.8)
    F.wait(0.9)
    F.view("tinku", "f")
    F.shot(keep=True, cam=dict(fit="medium", on=["tinku"]))
    F.say("tinku", "मैं हूँ एलीआब — सबसे लंबा, सबसे सुंदर!", "proud", act=("puff", 2.5))
    F.act("tinku", "spin", 0.6, n=1)
    F.wait(0.6)
    F.shot(keep=True, cam=dict(fit="medium", on=["lahsun"]))
    F.say("lahsun", "निश्चय यही है वह, जिसे परमेश्वर ने चुना है!", "awe", look="tinku")
    # the LORD speaks: light from above, music stops, a chime
    F.music_stop()
    F.shot(keep=True, cam=dict(fit="full", on=["lahsun", "tinku"]))
    F.sfx("chime", gain=0.5)
    F.effect("glory", 14, k=0.85, fade=1.0)
    F.emote(["lahsun", "tinku", "aloo"], "awe")
    F.look(["lahsun"], [0, -1])
    F.wait(1.0)
    F.music("sacred", gain=0.42)
    F.vo("पर यहोवा ने शमूएल से कहा — उसके रूप और उसकी लंबाई पर दृष्टि न कर… मनुष्य तो बाहर का रूप देखता है, परन्तु यहोवा की दृष्टि मन पर रहती है।",
         "solemn", caption=("मनुष्य तो बाहर का रूप देखता है,\nपरन्तु यहोवा की दृष्टि मन पर रहती है।", "1 शमूएल 16:7"))
    F.wait(1.0)
    F.music("comic", gain=0.36)
    F.shot(keep=True, cam=dict(fit="full", on=["lahsun"] + OKRA))
    F.emote("lahsun", "solemn")
    F.say("lahsun", "नहीं… यह नहीं।", "solemn", act=("shake", 0.8))
    F.emote("tinku", "sad")
    F.act("tinku", "slump", 2.0)
    F.move("pinku", x=0.4, d=2.0, dur=0.6)
    F.say("pinku", "तो फिर मैं!", "excited", act=("puff", 1.0))
    F.say("lahsun", "यह भी नहीं।", "solemn", act=("shake", 0.8))
    F.emote("pinku", "sad")
    F.act("chinku", "hops", 1.6, amp=1.2)
    F.say("chinku", "मैं? मैं? मैं?", "excited")
    F.say("lahsun", "नहीं।", "solemn", act=("shake", 0.6))
    F.emote("chinku", "sad")
    F.act(OKRA, "slump", 3.0)
    F.vo("ऐसे सात बेटे सामने आए — पर परमेश्वर ने किसी को नहीं चुना।", "warm")
    F.shot(keep=True, cam=dict(fit="medium", on=["lahsun", "aloo"]))
    F.say("lahsun", "यिशै, क्या तेरे सब लड़के यही हैं?", "neutral", look="aloo")
    F.say("aloo", "हाँ… वो… एक और है। सबसे छोटा। वो भेड़ें चरा रहा है।", "sorry", act=("wobble", 1.4))
    F.shot(keep=True, cam=dict(fit="full", on=OKRA))
    F.emote(OKRA, "mock")
    F.say(OKRA, "वो? वो तो बहुत छोटा है!", "mock", voice="tinku", act=("bounce", 1.4, {"amp": 0.5}), listen=False)
    F.shot(keep=True, cam=dict(fit="medium", on=["lahsun"]))
    F.say("lahsun", "उसे बुलवा भेज। जब तक वह न आए, हम नहीं बैठेंगे।", "brave", act=("puff", 2.0))
    F.music_stop()
    F.wait(0.5)
    # David runs in with a lamb on his head
    F.music("triumph", gain=0.34)
    F.shot(keep=True, actors=dict(david=(-10.0, 0.8, "r"), lamb1=(-10.0, 0.8, "r", {"z": 1.85, "scale": 0.7})),
           cam=dict(fit="full", on=["lahsun", "aloo"] + OKRA))
    F.move("david", x=-2.2, d=0.9, dur=2.0)
    F.move("lamb1", x=-2.2, d=0.9, dur=2.0)
    F.wait(2.1)
    F.emote("david", "surprised")
    F.act("david", "boing", 0.5)
    F.view("david", "f")
    F.emote(OKRA, "surprised")
    F.shot(keep=True, cam=dict(fit="medium", on=["david", "lahsun"]))
    F.effect("glory", 9, k=0.7, fade=1.0)
    F.vo("तब यहोवा ने कहा — उठ, इसी का अभिषेक कर; यही है वह।", "solemn")
    F.move("lahsun", x=-3.4, d=1.1, dur=0.8)
    F.wait(0.8)
    F.shot(keep=True, cam=dict(fit="close", on=["david"]))
    F.prop("oil", "david", off=(0.0, -1.35), scale=1.0)
    F.sfx("harp", gain=0.55)
    F.sfx("sparkle", dt=0.4, gain=0.5)
    F.emote("david", "awe")
    F.effect("glory", 5, k=1.0, fade=0.6)
    F.wait(2.8)
    F.shot(keep=True, cam=dict(fit="full", on=OKRA))
    F.emote(OKRA, "surprised")
    F.act(OKRA, "boing", 0.6)
    F.sfx("wow", gain=0.4)
    F.wait(1.3)
    F.shot(keep=True, cam=dict(fit="full", on=["david", "lahsun", "aloo"]))
    F.vo("उस दिन से परमेश्वर का आत्मा दाऊद पर बल से उतरा। पर अभी वह राजा नहीं बना था — वह फिर से अपनी भेड़ों के पास लौट गया।", "warm")
    F.emote("david", "happy")
    F.move("david", x=-10.5, d=0.9, dur=2.2)
    F.move("lamb1", x=-10.5, d=0.9, dur=2.2)
    F.wait(1.0)

    # ================================================================ 4 · एला की तराई
    F.mark("4 elah")
    F.music("tension", gain=0.5)
    F.ambience("wind", 0.14)
    soldiers = dict(carrot1=(-6.4, 1.2, "r"), radish1=(-5.2, 1.8, "r"), carrot2=(-4.2, 1.0, "r"), saul=(-7.6, 2.4, "r"))
    chilis = dict(chili1=(5.0, 2.6, "l"), chili2=(6.2, 3.0, "l"), chili3=(7.2, 2.4, "l"), chili4=(5.8, 1.6, "l"))
    F.shot("elah", sky="day", preset="day", trans=D, actors=dict(**soldiers, **chilis), cam=dict(fit="wide", vw=3200))
    F.push("wide", dur=12, vw=2500, cx=0.5, cy=0.55)
    F.vo("कुछ समय बाद, पलिश्ती लोग इस्राएल से युद्ध करने आए। एक पहाड़ पर पलिश्तियों की सेना, दूसरे पहाड़ पर इस्राएल की सेना — और बीच में एक तराई।", "warm")
    F.music_stop()
    F.shot(keep=True, actors=dict(goliath=(1.8, 6.5, "f", {"scale": 2.2, "t0": F.t + 3.6, "emotion": "booming"})),
           cam=dict(fit="wide", vw=3200))
    for k in range(3):
        F.sfx("boom", dt=k * 1.2, gain=0.95)
        F.effect("shake", 0.35, k=0.5, dt=k * 1.2, fade=0.1)
        F.act(list(soldiers) + list(chilis), "jitter", 0.3, dt=k * 1.2, amp=0.5)
    F.emote(list(soldiers), "scared", dt=1.2)
    F.act("goliath", "pop", 2.4, dt=3.6)
    F.sfx("brass_stab", dt=4.6, gain=0.8)
    F.effect("letterbox", 9, k=1.0, dt=3.6)
    F.wait(3.6)
    F.push("full", on=["goliath"], dur=2.6)
    F.wait(3.0)
    F.vo("पलिश्तियों में एक दानव था — गोलियत! वह छह हाथ से भी ज़्यादा लंबा था!", "awe")
    F.emote("goliath", "mock")

    def gol_intro(F):
        F.shot("elah", sky="day", preset="day", actors=dict(goliath=(0.6, 3.2, "f", {"scale": 1.55, "emotion": "proud"}),
               **{k: (v[0] + 1.0, v[1] + 3.2, v[2]) for k, v in chilis.items()}), cam=dict(fit="full", on=["goliath"]))
        F.prop("spear", "goliath", off=(0.46, -0.3), rot=0.06, scale=0.85, layer="back")
        F.emote(list(chilis), "angry")
        for k in range(3):
            F.sfx("boom", dt=k * 1.15, gain=0.6)
            F.act("goliath", "boing", 0.4, dt=k * 1.15, amp=0.6)

    def gol_verse(F):
        F.shot(keep=True, cam=dict(fit="medium", on=["goliath"]))
        F.move("goliath", x=-1.4, dur=4.6, hop=False, face=False)
        F.act("goliath", "wobble", 4.6, amp=0.6)
        for k in range(4):
            F.sfx("thud", dt=k * 1.15, gain=0.5)

    def gol_verse2(F):
        F.shot(keep=True, cam=dict(fit="close", on=["goliath"]))
        F.act("goliath", "puff", 4.0)

    def gol_chorus(F):
        F.shot(keep=True, cam=dict(fit="full", on=["goliath", "chili1", "chili3"]))
        F.act(list(chilis), "hops", 9.0, amp=0.8)
        F.act("goliath", "lean", 4.0, angle=-0.1)

    def gol_whisper(F):
        F.shot("elah", sky="day", preset="day", actors=dict(carrot1=(-1.6, 1.4, "r", {"emotion": "scared"}), radish1=(0.2, 1.8, "l", {"emotion": "scared"}),
               carrot2=(1.6, 1.2, "l", {"emotion": "scared"}), saul=(3.4, 2.6, "l", {"emotion": "scared"})),
               cam=dict(fit="full", on=["carrot1", "radish1", "carrot2", "saul"]))
        F.act(["carrot1", "radish1", "carrot2"], "tremble", 9.0)
        F.act("saul", "slump", 8.0, dt=1.0, amp=2.2)
        F.sfx("gulp", dt=3.0, gain=0.5)

    def gol_chorus2(F):
        F.shot("elah", sky="day", preset="day", actors=dict(goliath=(0.0, 3.2, "f", {"scale": 1.55, "emotion": "mock"}),
               **{k: (v[0] + 1.0, v[1] + 3.2, v[2]) for k, v in chilis.items()}), cam=dict(fit="full", on=["goliath"]))
        F.prop("spear", "goliath", off=(0.46, -0.3), rot=0.06, scale=0.85, layer="back")
        F.act(list(chilis), "hops", 9.0, amp=0.9)
        F.push("close", on=["goliath"], dur=9.0)

    def gol_outro(F):
        F.act("goliath", "boing", 0.5, amp=1.2)
        F.sfx("boom", gain=0.9)
        F.effect("shake", 0.6, k=0.7, fade=0.15)

    F.song("goliath", who={"goliath": ["goliath"], "army": ["goliath", "chili1", "chili2", "chili3", "chili4"], "soldiers": ["carrot1", "radish1", "carrot2"]},
           song_dir=SONGS, shots=[("intro", None, gol_intro), ("verse", 0, gol_verse), ("verse", 2, gol_verse2), ("chorus", 0, gol_chorus),
                                  ("whisper", 0, gol_whisper), ("chorus2", 0, gol_chorus2), ("outro", None, gol_outro)])
    F.shot(keep=True, cam=dict(fit="medium", on=["goliath"]))
    F.room = "valley"
    F.say("goliath", "चालीस दिन से मैं ललकार रहा हूँ — कोई है? कोई नहीं? हा! हा! हा!", "booming", act=("boing", 0.6))
    F.room = "outdoor"
    F.music("tension", gain=0.4)
    F.shot("elah", sky="day", preset="day", actors=dict(**soldiers), cam=dict(fit="full", on=list(soldiers)))
    F.emote(list(soldiers), "scared")
    F.act(list(soldiers), "tremble", 9)
    F.vo("हर सुबह, हर शाम, चालीस दिन तक गोलियत ऐसे ही चिल्लाता रहा — और इस्राएल के सारे सैनिक डर के मारे काँपते रहे।", "warm")

    # ================================================================ 5 · दाऊद छावनी में
    F.mark("5 camp")
    F.ambience("birds", 0.1)
    F.music("garden", gain=0.36)
    F.shot("jesse", sky="day", preset="day", trans=D, actors=dict(aloo=(-1.2, 1.6, "r"), david=(1.4, 1.4, "l")),
           cam=dict(fit="medium", on=["aloo", "david"]))
    F.prop("basket", "aloo", off=(0.5, -0.32), scale=0.8, t0=F.t, t1=F.t + 7.2)
    F.say("aloo", "बेटा दाऊद, ये भुना अनाज, ये दस रोटियाँ और ये पनीर अपने भाइयों को दे आ। और उनका हाल-चाल लेकर आना।", "warm", look="david")
    F.prop("basket", "david", off=(0.46, -0.3), scale=0.6, t0=F.t, t1=F.t + 30)
    F.say("david", "जी, पिताजी!", "happy", act=("hop", 0.6))
    # travel montage over the hills
    F.music("comic", gain=0.42)
    F.shot("hills", sky="day", preset="day", trans=("wipe", 0.6), actors=dict(david=(-9, 3.0, "r")), cam=dict(fit="wide", vw=2300, cy=0.6))
    F.prop("basket", "david", off=(0.46, -0.3), scale=0.6)
    F.emote("david", "happy")
    F.move("david", x=9.5, d=3.0, dur=4.5, ease="linear")
    for k in range(9):
        F.sfx("pop", dt=0.5 * k, gain=0.18)
    F.wait(4.6)
    # the camp
    F.music("camp", gain=0.4)
    F.ambience("fire", 0.1)
    F.shot("camp", sky="day", preset="day", trans=D, actors=dict(david=(-1.0, 0.8, "f"), carrot1=(-3.0, 2.2, "r"), radish1=(-2.0, 2.6, "r"),
           carrot2=(2.6, 2.0, "l"), radish2=(3.6, 2.6, "l")), cam=dict(fit="full", on=["david", "carrot1", "carrot2"]))
    F.prop("basket", "david", off=(0.46, -0.3), scale=0.6)
    F.emote("david", "happy")
    F.wait(1.0)
    F.music_stop()
    F.room = "valley"
    F.say("david", "कोई है?!", "booming", voice="goliath", listen=False)
    F.room = "outdoor"
    F.emote(["carrot1", "radish1", "carrot2", "radish2"], "scared")
    F.say(["carrot1", "radish1", "carrot2", "radish2"], "भागो!", "scared", voice="soldier", listen=False)
    for s, x in (("carrot1", 12), ("radish1", 12), ("carrot2", -12), ("radish2", -12)):
        F.move(s, x=x, d=1.6, dur=1.4)
    F.sfx("whoosh", gain=0.6)
    F.act("david", "spin", 0.8, n=2, dt=0.3)
    F.wait(1.6)
    F.emote("david", "surprised")
    F.shot(keep=True, cam=dict(fit="medium", on=["david"]))
    F.act("david", "boing", 0.4)
    F.wait(0.8)
    F.music("tension", gain=0.32)
    F.emote("david", "angry")
    F.say("david", "ये कौन है जो जीवते परमेश्वर की सेना को ललकारता है?", "brave", act=("puff", 2.0))
    F.shot(keep=True, actors=dict(tinku=(1.4, 1.2, "l", {"emotion": "angry", "scale": 1.15})), cam=dict(fit="full", on=["david", "tinku"]))
    F.act("tinku", "lean", 4.0, angle=-0.16)
    F.say("tinku", "दाऊद! तू यहाँ क्या कर रहा है? उन थोड़ी-सी भेड़ों को जंगल में किसके भरोसे छोड़ आया? तू तो बस लड़ाई देखने आया है!", "angry", look="david")
    F.shot(keep=True, cam=dict(fit="medium", on=["david"]))
    F.say("david", "मैंने अब क्या किया? मैं तो बस पूछ रहा था!", "sad", look="tinku")
    F.music("comic", gain=0.4)
    F.shot(keep=True, actors=dict(carrot3=(-9, 1.0, "r", {"sprite": "carrot", "emotion": "excited"})), cam=dict(fit="full", on=["david", "tinku"]))
    F.move("carrot3", x=10, d=1.0, dur=3.0, ease="linear")
    F.say("carrot3", "महाराज! महाराज! एक लड़का कह रहा है कि वो गोलियत से लड़ेगा!", "excited", voice="soldier")

    # ================================================================ 6 · शाऊल का तंबू
    F.mark("6 tent")
    F.ambience("interior", 0.12)
    F.room = "interior"
    F.music("march", gain=0.34)
    F.shot("tent", sky="day", preset="interior", trans=D, actors=dict(saul=(0.0, 6.2, "f", {"z": 1.15, "emotion": "proud"}),
           carrot1=(-3.2, 4.4, "r"), radish1=(3.2, 4.4, "l")), cam=dict(fit="full", on=["saul", "carrot1", "radish1"]))
    F.say("saul", "लाओ उसे!", "loud", act=("puff", 1.0))
    F.shot(keep=True, actors=dict(david=(-7.0, 2.0, "r")), cam=dict(fit="full", on=["saul", "carrot1", "radish1"]))
    F.move("david", x=-0.4, d=3.0, dur=1.8)
    F.wait(1.9)
    F.view("david", "f")
    F.music_stop()
    F.shot(keep=True, cam=dict(fit="close", on=["saul"]))
    for k, (lk, dt) in enumerate([([0, 0], 0.0), ([-1, 0], 0.9), ([1, 0], 1.8), ([0, 0.6], 2.7), ([0, 1], 3.4)]):
        F.look("saul", lk, dt=dt)
    F.sfx("tick", dt=0.9, gain=0.4)
    F.sfx("tick", dt=1.8, gain=0.4)
    F.sfx("sting_comic", dt=2.7, gain=0.5)
    F.wait(4.0)
    F.emote("saul", "surprised")
    F.shot(keep=True, cam=dict(fit="full", on=["saul", "david"]))
    F.say("saul", "तू? तू तो लड़का ही है! और वह लड़कपन से योद्धा है!", "surprised", look="david", act=("boing", 0.5))
    F.music("pastoral", gain=0.32)
    F.shot(keep=True, cam=dict(fit="medium", on=["david"]))
    F.say("david", "महाराज, मैं अपने पिता की भेड़ें चराता हूँ।", "brave", look="saul")
    F.say("david", "जब कोई शेर या भालू आकर झुंड में से मेमना उठा ले जाता, तो मैं उसके पीछे जाकर मेमने को छुड़ा लाता था।", "brave")
    F.music_stop()
    # shadow-puppet flashback
    F.card(dict(type="shadow", beast="lion", actors=[dict(id="lamb", sprite="lamb"), dict(id="david", sprite="david")]), trans=G)
    F.sfx("drumroll", dt=0.6, gain=0.4)
    F.sfx("roar", dt=1.2, gain=0.7)
    F.sfx("thud", dt=3.3, gain=0.6)
    F.sfx("baa", dt=4.9, gain=0.5)
    F.wait(6.4)
    F.card(dict(type="shadow", beast="bear", actors=[dict(id="lamb", sprite="lamb"), dict(id="david", sprite="david")]), trans=D)
    F.sfx("growl", dt=1.2, gain=0.7)
    F.sfx("thud", dt=3.3, gain=0.6)
    F.sfx("baa", dt=4.9, gain=0.5)
    F.wait(6.4)
    F.music("triumph", gain=0.3)
    F.shot("tent", sky="day", preset="interior", trans=G, actors=dict(saul=(0.0, 6.2, "f", {"z": 1.15, "emotion": "awe"}),
           david=(-0.4, 3.0, "f", {"emotion": "brave"}), carrot1=(-3.2, 4.4, "r"), radish1=(3.2, 4.4, "l")), cam=dict(fit="medium", on=["david"]))
    F.say("david", "जिस यहोवा ने मुझे शेर और भालू के पंजे से बचाया, वही मुझे इस पलिश्ती के हाथ से भी बचाएगा!", "brave", act=("puff", 3.0))
    F.music_stop()
    F.shot(keep=True, cam=dict(fit="close", on=["saul"]))
    F.wait(1.0)
    F.say("saul", "जा… यहोवा तेरे साथ रहे।", "solemn", look="david")
    F.emote("saul", "surprised")
    F.say("saul", "पर रुक! मेरा कवच पहन ले!", "excited", act=("boing", 0.5))
    # the armour gag
    F.music("comic", gain=0.42)
    F.shot(keep=True, cam=dict(fit="full", on=["david", "carrot1", "radish1"]))
    F.move("carrot1", x=-1.4, d=3.0, dur=0.7)
    F.move("radish1", x=0.6, d=3.0, dur=0.7)
    F.wait(0.8)
    F.prop("helmet_big", "david", off=(0.0, -1.0), scale=1.0, t0=F.t, t1=F.t + 6.0,
           keys={"off": [[F.t, [0.0, -2.2]], [F.t + 0.6, [0.0, -0.62], "out"]]})
    F.sfx("clank", dt=0.6, gain=0.6)
    F.wait(1.0)
    F.move("david", x=3.6, d=3.2, dur=2.0, hop=True)
    F.sfx("clank", dt=0.3, gain=0.4)
    F.sfx("clank", dt=0.9, gain=0.4)
    F.sfx("clank", dt=1.5, gain=0.4)
    F.wait(2.0)
    F.sfx("boink", gain=0.7)
    F.act("david", "wobble", 1.2)
    F.wait(1.2)
    F.act("david", "fall", 0.8, dir=1)
    F.sfx("crash", dt=0.5, gain=0.6)
    F.wait(1.6)
    F.sfx("pop", gain=0.8)
    F.prop("helmet_big", "david", off=(0.95, 0.02), rot=1.3, scale=0.7, t0=F.t, t1=F.t + 8.0)
    F.place("david", x=2.6, d=2.8)
    F.act("david", "flyin", 0.5)
    F.act("david", "boing", 0.6, dt=0.5)
    F.emote("david", "dazed", dt=0.5)
    F.wait(1.6)
    F.emote("david", "happy")
    F.view("david", "l")
    F.shot(keep=True, cam=dict(fit="medium", on=["david"]))
    F.say("david", "महाराज, मैं इन्हें पहनकर चल ही नहीं सकता। मुझे इनकी आदत नहीं है।", "happy", look="saul")
    F.prop("staff", "david", off=(0.48, -0.42), rot=0.08, bob=True)
    F.prop("sling", "david", off=(-0.42, -0.5), scale=0.6)
    F.sfx("sparkle", gain=0.4)
    F.act("david", "puff", 1.2)
    F.wait(1.4)
    F.room = "outdoor"

    # ================================================================ 7 · नाला
    F.mark("7 brook")
    F.ambience("brook", 0.2)
    F.music_stop()
    # one continuous shot: the stones David picks stay on screen, so children can count along with him
    F.shot("brook", sky="day", preset="day", trans=D, actors=dict(david=(-0.6, 3.4, "r", {"emotion": "happy"})),
           cam=dict(fit="wide", vw=2500, cx=0.5, cy=0.6), particles="dust")
    F.prop("staff", "david", off=(0.48, -0.42), rot=0.08, bob=True)
    F.prop("pouch", "david", off=(-0.38, -0.26), scale=0.9)

    spb = 60 / 112
    beats = [0, 2, 8, 10, 16]                    # where एक, दो, तीन, चार, पाँच fall in each verse (beats)
    a2_off, pouch_t = 17.143, 17.143 + 16 * spb + 1.2   # verse 2 starts 17.1 s after verse 1; then into the pouch
    nums = ["१", "२", "३", "४", "५"]
    row = [(0.9 + i * 0.62, 2.7) for i in range(5)]  # where the stones rest, in a row in front of David

    def kk_intro(F):
        F.push("full", on=["david"], dur=4.0, zoom=0.62, dy=0.06)
        F.act("david", "slump", 3.6, amp=1.6, dir=1)  # leans down to the water
        F.look("david", [0.6, 0.8])

    def kk_v1(F):
        F.view("david", "f")
        F.emote("david", "excited")
        for i, b in enumerate(beats):
            t = b * spb
            x, d = row[i]
            F.big(f"{nums[i]}  {i + 1}", dur=1.5, dt=t, pos=(0.74, 0.24))
            F.sfx("ding", dt=t, gain=0.3)
            F.sfx("pop", dt=t + 0.62, gain=0.35)
            F.act("david", "hop", 0.5, dt=t, amp=0.6)
            # out of the brook, an arc, onto the row …
            F.fly("stone", [(t, -0.2, 4.4, 0.1), (t + 0.32, (x - 0.2) / 2, (d + 4.4) / 2, 1.7), (t + 0.62, x, d, 0.07)], scale=3.2, spin=9)
            # … rests there; hops when counted again in verse 2; rests; then flies into the pouch
            tb = a2_off + t
            F.fly("stone", [(t + 0.62, x, d, 0.07), (tb, x, d, 0.07)], scale=3.2)
            F.fly("stone", [(tb, x, d, 0.07), (tb + 0.22, x, d, 0.8), (tb + 0.45, x, d, 0.07)], scale=3.2, ease="inout")
            tp = pouch_t + i * 0.12
            F.fly("stone", [(tb + 0.45, x, d, 0.07), (tp, x, d, 0.07)], scale=3.2)
            F.fly("stone", [(tp, x, d, 0.07), (tp + 0.25, (x - 1.3) / 2, (d + 3.3) / 2, 1.4), (tp + 0.5, -1.3, 3.3, 0.7)], scale=3.2, spin=7)
            F.sfx("tink", dt=tp + 0.5, gain=0.25)
        F.push("full", on=["david"], dur=8 * spb, zoom=0.75, dx=0.12)

    def kk_v2(F):
        for i, b in enumerate(beats):
            F.big(f"{nums[i]}  {i + 1}", dur=1.5, dt=b * spb, pos=(0.74, 0.24))
            F.sfx("ding", dt=b * spb, gain=0.3)
            F.act("david", "hop", 0.5, dt=b * spb, amp=0.6)
        F.push("full", on=["david"], dur=16 * spb, zoom=0.9, dx=0.08)

    F.song("kankad", who={"chhotu": ["david"], "kids": ["david"]}, song_dir=SONGS, shots=[
        ("intro", None, kk_intro), ("a1", 0, kk_v1), ("a2", 0, kk_v2)])
    F.emote("david", "brave")
    F.act("david", "puff", 1.2)
    F.sfx("sparkle", gain=0.35)
    F.wait(1.0)

    # ================================================================ 8 · आमने-सामने
    F.mark("8 battle")
    F.ambience("wind", 0.12)
    F.music("tension", gain=0.45)
    F.room = "valley"
    # extreme scale: Goliath's pot fills the frame, tiny David beside it
    F.shot("elah_close", sky="day", preset="day", trans=D, actors=dict(goliath=(3.2, 3.0, "l", {"scale": 2.4, "emotion": "booming"}),
           david=(-2.6, 0.9, "r", {"emotion": "brave"})), cam=dict(fit="full", on=["david"], zoom=0.9))
    F.prop("staff", "david", off=(0.48, -0.42), rot=0.08)
    F.prop("sling", "david", off=(-0.42, -0.5), scale=0.6)
    F.prop("spear", "goliath", off=(0.5, -0.3), rot=0.08, scale=0.85, layer="back")
    F.push("full", on=["goliath", "david"], dur=3.0)
    F.wait(3.2)
    F.say("goliath", "हा हा हा! ये क्या? एक मटर का दाना?", "booming", act=("boing", 0.6))
    F.shot(keep=True, cam=dict(fit="close", on=["goliath"]))
    F.act("goliath", "lean", 5.0, angle=-0.18)
    F.say("goliath", "क्या मैं कुत्ता हूँ जो तू लाठी लेकर आया है?", "mock")
    F.say("goliath", "आ इधर — मैं तुझे चटनी बना दूँगा!", "shout", act=("boing", 0.6))
    F.effect("shake", 0.6, k=0.5, dt=-1.0, fade=0.1)
    F.music_stop()
    F.shot(keep=True, cam=dict(fit="close", on=["david"]))
    F.wait(1.2)
    F.music("sacred", gain=0.36)
    F.say("david", "तू तलवार और भाला और बरछी लेकर मेरे पास आता है;", "brave", look="goliath", pause=0.2)
    F.shot(keep=True, cam=dict(fit="medium", on=["david"]))
    F.say("david", "परन्तु मैं सेनाओं के यहोवा के नाम से तेरे पास आता हूँ — जो इस्राएली सेना का परमेश्वर है, जिसको तूने ललकारा है!", "brave",
          act=("puff", 3.5), caption=("मैं सेनाओं के यहोवा के नाम से\nतेरे पास आता हूँ", "1 शमूएल 17:45"))
    F.effect("glory", 6, k=0.55, fade=1.0)
    F.shot(keep=True, cam=dict(fit="close", on=["david"]))
    F.say("david", "और सब जान लेंगे — कि युद्ध तो यहोवा का है!", "brave", act=("puff", 2.0), caption=("युद्ध तो यहोवा का है!", "1 शमूएल 17:47"))
    F.room = "outdoor"

    def an_intro(F):
        F.shot("elah_close", sky="day", preset="day", actors=dict(goliath=(3.4, 3.4, "l", {"scale": 2.2, "emotion": "mock"}),
               david=(-4.2, 1.0, "r", {"emotion": "brave"}), carrot1=(-7.4, 3.8, "r", {"emotion": "scared"}), radish1=(-6.4, 4.4, "r", {"emotion": "scared"})),
               cam=dict(fit="full", on=["goliath", "david"]))
        F.prop("staff", "david", off=(0.48, -0.42), rot=0.08)
        F.prop("sling", "david", off=(-0.42, -0.5), scale=0.6, t0=F.t, t1=F.t + 30)
        F.prop("spear", "goliath", off=(0.5, -0.3), rot=0.08, scale=0.85, layer="back")

    def an_v1(F):
        F.shot(keep=True, cam=dict(fit="full", on=["david", "goliath"]))
        for k in range(4):
            F.move("david", x=-4.2 + 0.7 * (k + 1), d=1.0, dur=0.5, dt=k * 3.9, face=False)

    def an_ch1(F):
        F.shot(keep=True, cam=dict(fit="full", on=["goliath", "david"]))
        F.move("david", x=-0.4, d=1.2, dur=3.0, face=False)
        F.emote(["carrot1", "radish1"], "wonder")
        F.act(["carrot1", "radish1"], "hop", 0.6, dt=1.0)

    def an_v2_whirl(F):  # "घूँ घूँ घूँ घुमा गोफन": framed with headroom so the whirling sling is seen
        F.shot(keep=True, cam=dict(fit="full", on=["david"], zoom=0.8, dy=-0.06))
        F.prop("sling", "david", off=(0.22, -1.0), scale=1.0, spinning=True, t0=F.t, t1=F.t + 4.2)
        F.emote("david", "brave")
        F.sfx("whirl", gain=0.55)
        F.sfx("whirl", dt=1.3, gain=0.5)
        F.sfx("whirl", dt=2.6, gain=0.5)

    def an_v2_fly(F):  # "सूँ सूँ सूँ उड़ा पत्थर": the stone arcs from the sling to Goliath's forehead (z≈4.4)
        F.shot(keep=True, cam=dict(fit="full", on=["goliath", "david"]))
        F.fly("stone", [(0.0, -0.1, 1.2, 2.6), (0.55, 1.5, 2.2, 4.9), (1.1, 3.0, 3.1, 4.4)], scale=4.6, spin=14, trail=True)
        F.sfx("zoom", gain=0.6)
        F.look("goliath", "david")
        F.emote("goliath", "surprised", dt=0.6)

    def an_v2_hit(F):  # "टन्न! लगा माथे पर उसके"
        F.shot(keep=True, cam=dict(fit="close", on=["goliath"], zoom=0.85))
        F.sfx("tann", gain=0.9)
        F.effect("flash", 0.15, k=0.9, fade=0.08)
        F.big("टन्न!", dur=1.1, pos=(0.7, 0.3), color="#FFD23F")
        F.emote("goliath", "dazed", dt=0.2)
        F.prop("stars", "goliath", off=(0.0, -0.6), scale=0.55, t0=F.t + 0.2, t1=F.t + 6.0)
        F.act("goliath", "wobble", 3.0, amp=1.4, dt=0.3)

    def an_v2_fall(F):  # "धड़ाम! गिरा वो धरती पर!"
        F.shot(keep=True, cam=dict(fit="full", on=["goliath", "david"], zoom=0.9))
        F.act("goliath", "fall", 1.4, dir=1)
        F.sfx("crash", dt=1.0, gain=1.0)
        F.effect("shake", 1.2, k=1.0, dt=1.0, fade=0.1)
        F.big("धड़ाम!", dur=1.2, dt=1.0, pos=(0.66, 0.3), color="#FF7043")
        F.sfx("whoosh", dt=1.2, gain=0.5)
        F.emote("david", "surprised", dt=1.1)
        F.emote(["carrot1", "radish1"], "surprised", dt=1.1)

    def an_ch2(F):
        F.shot("elah", sky="day", preset="day", actors=dict(carrot1=(-5.4, 1.2, "r"), radish1=(-4.2, 1.8, "r"), carrot2=(-3.0, 1.0, "r"),
               saul=(-6.8, 2.4, "r"), chili1=(4.4, 2.6, "l"), chili2=(5.6, 3.0, "l"), chili3=(6.6, 2.4, "l")), cam=dict(fit="wide", vw=3000))
        F.emote(["chili1", "chili2", "chili3"], "scared")
        for c in ("chili1", "chili2", "chili3"):
            F.move(c, x=13, dur=2.4, dt=0.4)
        F.sfx("whoosh", dt=0.5, gain=0.4)
        F.cam("wide", t=F.t + 2.6, vw=3000)
        F.cam("full", on=["saul", "carrot1", "radish1", "carrot2"], t=F.t + 4.2)
        F.emote(["carrot1", "radish1", "carrot2", "saul"], "joy", dt=1.0)
        F.act(["carrot1", "radish1", "carrot2", "saul"], "bounce", 12, dt=1.2)
        F.sfx("cheer", dt=1.4, gain=0.5)

    def an_bridge(F):
        F.shot("elah_close", sky="day", preset="day", actors=dict(david=(-0.4, 1.4, "f", {"emotion": "gentle"})), cam=dict(fit="close", on=["david"]))
        F.prop("staff", "david", off=(0.48, -0.42), rot=0.08)
        F.effect("glory", 14, k=0.5, fade=2.0)

    def an_final(F):
        F.shot("elah_close", sky="day", preset="day", actors=dict(david=(0.0, 1.4, "f", {"emotion": "joy", "z": 2.3}),
               tinku=(-0.9, 1.6, "f", {"emotion": "joy"}), pinku=(0.0, 1.9, "f", {"emotion": "joy"}), chinku=(0.9, 1.6, "f", {"emotion": "joy"}),
               saul=(-3.6, 2.2, "r", {"emotion": "joy"}), carrot1=(3.4, 2.0, "l", {"emotion": "joy"}), radish1=(4.6, 2.6, "l", {"emotion": "joy"}),
               carrot2=(-5.2, 2.8, "r", {"emotion": "joy"})), cam=dict(fit="full", on=["saul", "david", "radish1"]), particles="petals")
        F.act(["tinku", "pinku", "chinku", "carrot1", "radish1", "carrot2"], "bounce", 30, amp=0.6)
        F.act("saul", "wobble", 30, amp=0.8)
        F.act("david", "bounce", 30, amp=0.4)
        F.push("medium", on=["david", "pinku"], dur=14)

    def an_final2(F):
        F.shot(keep=True, cam=dict(fit="full", on=["saul", "david", "radish1"]))
        F.effect("glory", 16, k=0.45, fade=2.0)

    F.song("anthem", who={"chhotu": ["david"], "all": ["*"]}, song_dir=SONGS, shots=[
        ("intro", None, an_intro), ("verse1", 0, an_v1), ("chorus1", 0, an_ch1), ("verse2", 0, an_v2_whirl), ("verse2", 1, an_v2_fly),
        ("verse2", 2, an_v2_hit), ("verse2", 3, an_v2_fall), ("chorus2", 0, an_ch2), ("bridge", 0, an_bridge),
        ("chorus3", 0, an_final), ("chorus4", 0, an_final2)])
    F.music("triumph", gain=0.3)
    F.vo("उस दिन सबने जाना — युद्ध तलवार से नहीं, परमेश्वर से जीता जाता है।", "warm")
    F.wait(0.6)

    # ================================================================ 9 · वापस बगिया
    F.mark("9 garden night")
    F.music("night", gain=0.36)
    F.ambience("crickets", 0.12)
    F.shot("garden_night", sky="night", preset="night", trans=G, particles="fireflies",
           actors=dict(nani=(-7.0, 2.8, "r", {"emotion": "warm"}), chhotu=(-4.4, 0.8, "l", {"emotion": "wonder"}),
                       tinku=(-2.5, 2.6, "l", {"emotion": "wonder"}), pinku=(-1.3, 1.8, "l", {"emotion": "wonder"}),
                       chinku=(-3.6, 1.4, "l", {"emotion": "wonder"}), bholu=(1.0, 2.8, "l", {"emotion": "sorry"})),
           cam=dict(fit="full", on=["nani", "chhotu", "bholu"]))
    F.prop("book", "nani", off=(0.62, -0.38), scale=0.9, keys={"scale": [[F.t, 0.9], [F.t + 1.2, 0.55]]}, open=0.3)
    F.sfx("page", gain=0.4)
    F.wait(1.6)
    F.music("tender", gain=0.4)
    F.shot(keep=True, cam=dict(fit="medium", on=["bholu"]))
    F.say("bholu", "नानी… गोलियत भी तो… सबको छोटा समझता था। बिल्कुल मेरी तरह।", "sorry", act=("slump", 3.0), look="nani")
    F.move("bholu", x=-2.3, d=0.5, dur=1.4)
    F.wait(1.0)
    F.view("bholu", "l")
    F.shot(keep=True, cam=dict(fit="medium", on=["bholu", "chhotu"]))
    F.say("bholu", "सॉरी छोटू। माफ़ कर दे।", "sorry", look="chhotu")
    F.view("chhotu", "r")
    F.say("chhotu", "माफ़ किया, भोलू भैया!", "joy", act=("hop", 0.6), look="bholu")
    F.emote("bholu", "happy")
    F.wait(0.5)
    F.shot(keep=True, cam=dict(fit="close", on=["chhotu"]))
    F.act("chhotu", "puff", 3.5)
    F.view("chhotu", "f")
    F.say("chhotu", "मैं छोटा हूँ — पर मेरा परमेश्वर बड़ा है!", "brave")
    F.shot(keep=True, cam=dict(fit="medium", on=["nani"]))
    F.say("nani", "शाबाश! और याद रखना — परमेश्वर बाहर का रूप नहीं, दिल देखता है।", "proud", look="cam")
    # next night: the festival
    F.music("wonder", gain=0.34)
    F.ambience("crowd", 0.1)
    fest = dict(chhotu=(5.6, 2.6, "f", {"z": 0.7, "emotion": "scared"}), bholu=(3.0, 1.8, "r", {"emotion": "happy"}),
                tinku=(-0.4, 0.4, "r"), pinku=(0.8, -0.2, "r"), chinku=(1.8, 0.5, "r"), aloo=(-2.4, 1.0, "r"), baingan=(-4.0, 0.2, "r"),
                nani=(-5.8, 1.2, "r", {"emotion": "warm"}))
    F.shot("garden_night", sky="night", preset="night", trans=("fadeblack", 1.2), particles="fireflies", actors=fest,
           cam=dict(fit="wide", vw=3200))
    F.look([k for k in fest if k != "chhotu"], "chhotu")
    F.wait(2.0)
    F.shot(keep=True, cam=dict(fit="close", on=["chhotu"]))
    F.sfx("gulp", gain=0.5)
    F.act("chhotu", "tremble", 1.5)
    F.wait(1.6)
    F.emote("chhotu", "sleepy")
    F.music_stop()
    F.shot(keep=True, cam=dict(fit="xclose", on=["chhotu"]))
    F.say("chhotu", "जिस समय मुझे डर लगेगा, मैं तुझ पर भरोसा रखूँगा।", "whisper", pause=0.8)
    F.emote("chhotu", "brave")
    F.sfx("sting_wonder", gain=0.4)
    F.wait(0.8)

    def rep_intro(F):
        F.shot(keep=True, cam=dict(fit="medium", on=["chhotu"]))

    def rep_bridge(F):
        F.shot(keep=True, cam=dict(fit="full", on=["chhotu", "bholu"]))
        F.move("bholu", x=3.4, d=2.0, dur=1.0)
        F.emote("bholu", "joy", dt=1.0)

    def rep_final(F):
        F.shot(keep=True, cam=dict(fit="wide", vw=3200), particles="petals")
        F.act([k for k in fest], "bounce", 30, amp=0.6)
        F.emote(list(fest), "joy")

    F.song("anthem_reprise", who={"chhotu": ["chhotu"], "all": ["*"]}, song_dir=SONGS, shots=[
        ("intro", None, rep_intro), ("bridge", 0, rep_bridge), ("chorus2", 0, rep_final)])
    F.sfx("cheer", gain=0.5)
    F.wait(1.5)

    # ================================================================ 10 · याद-वचन
    F.mark("10 verse")
    F.music("wonder", gain=0.3)
    F.ambience("crickets", 0.1)
    F.shot("garden_night", sky="night", preset="night", trans=D, particles="fireflies",
           actors=dict(nani=(-5.8, 1.6, "r", {"emotion": "warm"})), cam=dict(fit="medium", on=["nani"]))
    F.view("nani", "f")
    F.say("nani", "बच्चों, आज का याद-वचन है — भजन संहिता छप्पन, तीन।", "warm", look="cam")
    verse = "जिस समय मुझे डर लगेगा, मैं तुझ पर भरोसा रखूँगा।"
    words = verse.replace(",", "").replace("।", "").split()
    lines_ix = [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]]

    def verse_card(who_voice, emotion):
        if F.prefetch:
            F.say("nani", verse, emotion, voice=who_voice)
            return
        from director import ACT, SR
        y = ACT.act(who_voice, verse, emotion)
        d = len(y) / SR
        # word timing by syllable weight across the spoken duration
        wts = [len(w) for w in words]
        acc, wt = 0.08 * d, []
        for w, n in zip(words, wts):
            wt.append([round(F.t + acc, 3), w])
            acc += 0.84 * d * n / sum(wts)
        F.card(dict(type="verse", plate="garden_night", sky="night", preset="night", heading="याद करने का वचन", ref="भजन संहिता 56:3",
                    words=wt, lines=lines_ix, particles="fireflies"), trans=D if who_voice == "nani" else None)
        F.audio.append(dict(kind="dialogue", t=F.t, data=y, gain=1.0, room="vo"))
        F.t += d + 0.9

    verse_card("nani", "warm")
    verse_card("chhotu", "happy")
    verse_card("chinku", "happy")
    F.shot("garden_night", sky="night", preset="night", trans=D, particles="fireflies",
           actors=dict(nani=(-5.8, 1.6, "f", {"emotion": "warm"})), cam=dict(fit="close", on=["nani"]))
    F.say("nani", "जब भी डर लगे, बस याद करना — तुम छोटे हो सकते हो, पर तुम्हारा परमेश्वर बहुत बड़ा है।", "warm", look="cam")

    # ================================================================ 11 · आशीष
    F.mark("11 blessing")
    sleepers = dict(nani=(-7.0, 2.8, "r", {"emotion": "warm"}), chhotu=(-5.0, 0.8, "l", {"emotion": "sleepy"}),
                    bholu=(-1.4, 1.4, "l", {"emotion": "sleepy"}), tinku=(-3.0, 3.4, "l", {"emotion": "sleepy"}),
                    pinku=(0.4, 3.2, "l", {"emotion": "sleepy"}), chinku=(-3.6, 1.8, "l", {"emotion": "sleepy"}))

    def bl_intro(F):
        F.shot("garden_night", sky="night", preset="night", particles="fireflies", pdensity=1.6, actors=sleepers,
               cam=dict(fit="full", on=["nani", "chhotu", "bholu"]))
        F.push("medium", on=["nani"], dur=12)

    def bl_b2(F):
        F.shot(keep=True, cam=dict(fit="full", on=["chhotu", "bholu", "chinku"]))
        F.prop("zzz", "chhotu", off=(0.3, -1.1))
        F.prop("zzz", "bholu", off=(0.3, -1.1))

    def bl_b3(F):
        F.shot(keep=True, cam=dict(fit="full", on=["nani", "chhotu", "bholu"]))
        F.push("wide", dur=22, vw=3200, cy=0.3)

    F.song("aashish", who={"nani": ["nani"], "all": ["nani"]}, song_dir=SONGS, sway=0.5, shots=[
        ("intro", None, bl_intro), ("b2", 0, bl_b2), ("b3", 0, bl_b3)])
    F.card(dict(type="end", plate="garden_night", sky="night", preset="night", title="फिर मिलेंगे!",
                next="अगली कहानी: नूह की बड़ी नाव", line3="आनंद बगिया — गीतों में बाइबल की कहानियाँ", particles="fireflies"), trans=G)
    F.music("night", gain=0.38)
    F.wait(2.0)
    F.vo("अगली बार — नूह की बड़ी नाव!", "excited")
    F.wait(20.0 - 2.0)
    F.music_stop()
    return F


if __name__ == "__main__":
    out = sys.argv[1]
    if "--prefetch" in sys.argv:
        F = build(prefetch=True)
        sys.path.insert(0, os.path.join(HERE, "..", "studio", "audio"))
        import act as ACTM
        uniq = list(dict.fromkeys(F.lines))
        print("lines", len(uniq))
        ACTM.prefetch(uniq)
        print("prefetched")
    else:
        F = build()
        dur = F.build(out, SONGS, mix="--nomix" not in sys.argv)
        print("duration", round(dur, 1))
        for t, m in F.markers:
            print(f"{int(t // 60)}:{t % 60:04.1f}  {m}")
