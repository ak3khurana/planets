import json, soundfile as sf, numpy as np
from script_lines import LINES
FPS=30
# desired SPEECH onset times (seconds) in film
ONSET = {"L01":0.75,"L02":3.55,"L03a":9.05,"L03b":9.12,"L04":12.25,"L05":16.55,"L06":19.15,
         "L07":21.25,"L08":25.45,"L09":29.45,"L10":33.25,"L11":39.45,"L12":43.25,"L13":45.55,
         "L14":49.75,"L15":53.05}
out={"fps":FPS,"duration":60.0,"lines":[]}
for lid,spk,voice,rate,pitch,text in LINES:
    x,sr=sf.read(f"audio/lines/{lid}.wav")
    fr=int(sr*0.01); n=len(x)//fr
    e=np.array([np.sqrt(np.mean(x[i*fr:(i+1)*fr]**2)) for i in range(n)])
    db=20*np.log10(e+1e-9); on=np.where(db>db.max()-40)[0]
    s_on=on[0]*0.01; s_off=(on[-1]+1)*0.01
    fstart=ONSET[lid]-s_on
    words=json.load(open(f"audio/lines/{lid}.words.json"))
    cues=json.load(open(f"audio/cues/{lid}.json"))["mouthCues"]
    # envelope at fps, normalized
    hop=sr//FPS; m=len(x)//hop
    env=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)) for i in range(m)])
    env=env/ (env.max()+1e-9)
    out["lines"].append({"id":lid,"spk":spk,"text":text,"fileStart":round(fstart,3),
        "start":round(ONSET[lid],3),"end":round(fstart+s_off,3),
        "words":[{"t":round(fstart+w["t"],3),"d":round(w["d"],3),"w":w["w"]} for w in words],
        "cues":[{"t":round(fstart+c["start"],3),"v":c["value"]} for c in cues],
        "envStart":round(fstart,3),"env":[round(float(v),3) for v in env]})
    print(lid, spk, "%.2f-%.2f"%(ONSET[lid], fstart+s_off))
json.dump(out,open("timeline.json","w"))
open("web/timeline.js","w").write("window.TL="+json.dumps(out)+";") if __import__('os').path.isdir("web") else None
