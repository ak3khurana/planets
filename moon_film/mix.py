import numpy as np, soundfile as sf, json, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; DUR=60.0; N=int(SR*DUR)
rng=np.random.default_rng(7)
tl=json.load(open("timeline.json"))
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'lowpass',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'highpass',fs=SR,output='sos'),x)
def place(buf,x,t,gain=1.0,pan=0.0):
    i=int(t*SR); x=x[:max(0,min(len(x),N-i))]
    l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    buf[i:i+len(x),0]+=x*gain*l*1.414; buf[i:i+len(x),1]+=x*gain*r*1.414
# ---------- SFX synthesis
def env_ar(n,a,r):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR)
    e[:na]=np.linspace(0,1,na)**2; e[-nr:]*=np.linspace(1,0,nr)**2; return e
def owl(durs=((0,0.32),(0.42,0.22),(0.68,0.5)),f0=390):
    n=int(SR*1.3); out=np.zeros(n); t=np.arange(n)/SR
    for st,d in durs:
        i=int(st*SR); m=int(d*SR); tt=np.arange(m)/SR
        f=f0*(1+0.04*np.exp(-tt*8))*(1-0.05*tt/d)
        ph=2*np.pi*np.cumsum(f)/SR
        s=np.sin(ph)+0.12*np.sin(2*ph)+0.04*np.sin(3*ph)
        br=lp(rng.standard_normal(m),900)*0.15
        e=np.sin(np.pi*np.clip(tt/d,0,1))**1.5
        out[i:i+m]+=(s+br)*e
    return lp(out,1500)*0.5
def whoosh(d=0.7,f1=400,f2=3500):
    m=int(d*SR); x=rng.standard_normal(m); out=np.zeros(m); tt=np.linspace(0,1,m)
    blk=1024
    for k in range(0,m,blk):
        c=f1+(f2-f1)*np.sin(np.pi*tt[k])**1.2
        seg=x[max(0,k-2048):k+blk]; y=bp(seg,max(80,c*0.6),min(18000,c*1.6))
        out[k:k+blk]=y[-len(x[k:k+blk]):]
    return out*np.sin(np.pi*tt)**2*0.9
def click():
    m=int(0.06*SR); tt=np.arange(m)/SR
    s=rng.standard_normal(m)*np.exp(-tt*300); s=bp(s,1500,6000)
    s2=np.sin(2*np.pi*2900*tt)*np.exp(-tt*200)*0.4
    y=np.zeros(int(0.12*SR)); y[:m]+=s+s2; y[int(0.045*SR):int(0.045*SR)+m]+=0.6*(s+s2); return y*0.9
def bell(f=1318.5,d=2.2):
    m=int(d*SR); tt=np.arange(m)/SR; y=np.zeros(m)
    for r,a,dec in [(1,1,2.2),(2.76,.5,4),(5.40,.25,7),(8.93,.12,11),(0.5,.3,1.6)]:
        y+=a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt*dec)
    y*=np.minimum(1,tt/0.002); return y*0.35
def pop(f=900):
    m=int(0.12*SR); tt=np.arange(m)/SR
    fr=f*np.exp(-tt*18)+f*0.4; y=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-tt*35)
    return y*0.5
def shimmer(d=1.6,base=1760):
    m=int(d*SR); tt=np.arange(m)/SR; y=np.zeros(m)
    for k in range(14):
        st=k*d/18; i=int(st*SR); f=base*2**(rng.integers(0,12)/12)*(1+k*0.04)
        mm=m-i; t2=np.arange(mm)/SR
        y[i:]+=np.sin(2*np.pi*f*t2)*np.exp(-t2*5)*0.18*np.minimum(1,t2/0.003)
    return y
def crickets(d,rate=0.56,f=4700):
    m=int(d*SR); tt=np.arange(m)/SR; y=np.zeros(m)
    for voice,(ff,off,amp) in enumerate([(f,0,1),(f*1.07,0.21,0.6),(f*0.94,0.37,0.45)]):
        car=np.sin(2*np.pi*ff*tt)
        chirp_phase=((tt+off)%rate)/rate
        syl=(np.sin(2*np.pi*30*tt)>0.2)&(chirp_phase<0.12)
        g=lp(syl.astype(float),300)
        y+=car*g*amp
    return y*0.05
def bleat(f0=520,d=0.75):
    m=int(d*SR); tt=np.arange(m)/SR
    f=f0*(1+0.035*np.sin(2*np.pi*11*tt))*(1-0.08*tt/d)
    ph=np.cumsum(f)/SR; saw=2*(ph%1)-1
    src=saw+0.1*rng.standard_normal(m)
    y=bp(src,650,900)*1.0+bp(src,1300,1700)*0.7+bp(src,2500,3100)*0.25
    am=(1+0.5*np.sin(2*np.pi*11*tt))
    e=np.minimum(1,tt/0.04)*np.minimum(1,(d-tt)/0.2)
    return y*am*e*0.55
def munch():
    y=np.zeros(int(0.9*SR))
    for k in range(3):
        i=int(k*0.26*SR); m=int(0.08*SR); tt=np.arange(m)/SR
        s=bp(rng.standard_normal(m),1200,5000)*np.exp(-tt*45)
        y[i:i+m]+=s*0.5
    return y
# ---------- voices
V=np.zeros((N,2))
meter=pyln.Meter(SR)
for L in tl["lines"]:
    x,sr=sf.read(f"audio/lines/{L['id']}.wav"); assert sr==SR
    x=hp(x,80)
    lo=meter.integrated_loudness(x) if len(x)>SR*0.5 else -20
    target=-17.5 if L['spk'] in('papa','mama') else -18.5
    g=10**((target-lo)/20)
    pan={'papa':-0.08,'mama':0.08,'sister':0.12,'little':-0.12,'big':-0.2}[L['spk']]
    if L['id']=='L03b': g*=0.9
    place(V,x,L["fileStart"],g,pan)
# early-reflection room for voices
ir_n=int(0.35*SR); ir=rng.standard_normal(ir_n)*np.exp(-np.arange(ir_n)/SR*16); ir=lp(ir,5000); ir/=np.sqrt(np.sum(ir**2))
Vw=np.stack([fftconvolve(V[:,0],ir)[:N],fftconvolve(V[:,1],ir[::-1]*0+np.roll(ir,97))[:N]],1)
V=V+0.10*Vw
# ---------- music with ducking
M,sr=sf.read("audio/music/score_raw.wav"); M=M[:N]
if len(M)<N: M=np.pad(M,((0,N-len(M)),(0,0)))
fade=int(0.6*SR); M[-fade:]*=np.linspace(1,0,fade)[:,None]**1.5
act=np.zeros(N)
for L in tl["lines"]:
    a=int((L["start"]-0.08)*SR); b=int((L["end"]+0.12)*SR); act[a:b]=1
# smooth (attack 90ms release 350ms)
g=np.zeros(N); cur=0.0; aa=np.exp(-1/(0.09*SR)); rr=np.exp(-1/(0.35*SR))
for i in range(0,N,48):
    tgt=act[i]; c=aa if tgt>cur else rr
    cur=tgt+(cur-tgt)*c**48; g[i:i+48]=cur
duck=10**((-10.0*g)/20)
music_gain=10**(9.0/20)
M=M*music_gain*duck[:,None]
# ---------- SFX
S=np.zeros((N,2)); ev=[]
def sfx(name,x,t,gain,pan=0): place(S,x,t,gain,pan); ev.append((name,t))
sfx("owl",owl(),0.02,0.55,-0.5)
sfx("owl2",owl(((0,0.3),(0.4,0.45)),f0=380),56.9,0.45,-0.5)
for t,pn in [(9.88,-0.6),(11.72,0.6),(25.75,-0.4),(32.55,0.5)]: sfx("whoosh",whoosh(),t,0.45,pn)
sfx("click",click(),13.28,0.55,0.2)
sfx("shimmer",shimmer(1.8),44.55,0.55)
sfx("shimmer",shimmer(2.2,1318),47.35,0.45)
sfx("munch",munch(),34.75,0.35,0.35)
sfx("bleat",bleat(),50.75,0.40,0.35)
for k,t in enumerate([55.35,55.62,55.89]): sfx("pop",pop(700+k*180),t,0.6,-0.3+0.3*k)
sfx("bell",bell(),56.3,0.5,0.3)
cr=crickets(12.0); place(S,cr,0,0.55,0.6)
place(S,crickets(12.6,0.61,4500),32.8,0.5,-0.6); place(S,crickets(10.4,0.58,4800),49.6,0.5,0.6)
# ---------- sum + master
mix=V+M+S
mix=hp(mix.T,25).T
lufs=meter.integrated_loudness(mix); mix*=10**((-14.5-lufs)/20)
# soft limiter: lookahead peak gain
pk=np.abs(mix).max(1); lim=0.89
gr=np.minimum(1,lim/np.maximum(pk,1e-9))
w=int(0.005*SR); from scipy.ndimage import minimum_filter1d, uniform_filter1d
gr=minimum_filter1d(gr,w*2); gr=uniform_filter1d(gr,w)
mix*=gr[:,None]; mix=np.clip(mix,-0.98,0.98)
print("LUFS", meter.integrated_loudness(mix), "peak", np.abs(mix).max())
sf.write("audio/final_mix.wav",mix,SR,subtype="PCM_24")
json.dump({"sfx":ev},open("audio/sfx_events.json","w"))
