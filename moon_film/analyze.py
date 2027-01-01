import soundfile as sf, numpy as np, json, glob, os
for f in sorted(glob.glob("audio/lines/*.wav")):
    x,sr=sf.read(f); 
    fr=int(sr*0.01); n=len(x)//fr
    e=np.array([np.sqrt(np.mean(x[i*fr:(i+1)*fr]**2)) for i in range(n)])
    db=20*np.log10(e+1e-9); pk=db.max()
    on=np.where(db>pk-40)[0]
    w=json.load(open(f.replace(".wav",".words.json")))
    print(os.path.basename(f), "dur %.2f speech %.2f-%.2f peak %.1f"%(len(x)/sr,on[0]*0.01,(on[-1]+1)*0.01,pk), "words0 %.2f last %.2f"%(w[0]["t"], w[-1]["t"]+w[-1]["d"]))
