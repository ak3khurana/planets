# Original score for "The Moon That Never Changed" — written note-by-note, rendered with FluidSynth (GM soundfont)
import mido
TPB=960; BPM=120  # fixed clock: 1 beat = 0.5 s; we place notes in absolute seconds
def tk(sec): return int(round(sec*2*TPB))
PROG={0:8,1:46,2:48,3:45,4:73,5:60,6:52,7:47,8:9,10:43,11:0,12:71,13:49,14:89}
notes=[]  # (t, dur, ch, pitch, vel)
cc=[]     # (t, ch, ctl, val)
def N(t,d,ch,p,v): notes.append((t,d,ch,p,v))
PC={'D':[2,6,9],'Bm':[11,2,6],'G':[7,11,2],'A':[9,1,4],'Em':[4,7,11],'A7':[9,1,4,7],'DF':[2,6,9],'Gadd9':[7,11,2,9],'Dadd9':[2,6,9,4],'Asus':[9,2,4]}
ROOT={'D':2,'Bm':11,'G':7,'A':9,'Em':4,'A7':9,'DF':6,'Gadd9':7,'Dadd9':2,'Asus':9}
def tones(ch,lo,hi): return [p for p in range(lo,hi+1) if p%12 in PC[ch]]
def bass(ch,lo=31,hi=45): return [p for p in range(lo,hi+1) if p%12==ROOT[ch]][0]
def pad(ch,t0,t1,c=2,v=52,lo=55,hi=74):
    for p in tones(ch,lo,hi): N(t0,t1-t0+0.05,c,p,v)
def arp(ch,t0,t1,step,c=1,v=58,lo=50,hi=86,pat='updown'):
    ts=tones(ch,lo,hi); seq=ts+ts[-2:0:-1] if pat=='updown' else ts
    t=t0;i=0
    while t<t1-0.01:
        N(t,step*2.2,c,seq[i%len(seq)],v-6+ (8 if i%4==0 else 0)); t+=step; i+=1
def expr(ch,t0,t1,v0,v1,n=24):
    for i in range(n+1): cc.append((t0+(t1-t0)*i/n,ch,11,int(v0+(v1-v0)*i/n)))
# ---------------- S1 Wonder 0-9.0  (beat .625)
b=.625
prog1=[('Dadd9',0,2.5),('Bm',2.5,5.0),('Gadd9',5.0,7.5),('Asus',7.5,8.2),('A',8.2,9.0)]
expr(2,0,2.5,40,100)
for ch,a,z in prog1:
    pad(ch,a,z,v=48); arp(ch,a,z,b/2,v=50,lo=62,hi=88)
    N(a,z-a,10,bass(ch),60)
mel1=[(0,1,78),(1,1,81),(2,1.5,86),(3.5,.5,85),(4,1,83),(5,1,81),(6,2,78),(8,1,79),(9,1,83),(10,1,86),(11,1,83),(12,.6,85),(12.6,.6,88),(13.2,1.2,85)]
for bt,d,p in mel1: N(bt*b+0.0,d*b,0,p,70)
N(0.0,0.9,8,93,40); N(0.32,0.9,8,90,34)
# comic stops on "Wait... what?!"
N(9.0,0.25,3,76,92); N(9.62,0.25,3,71,92); N(9.64,0.25,3,59,80)
# ---------------- S2 Title 9.95-12.0
for i,p in enumerate(tones('D',50,93)): N(9.93+i*0.022,1.6,1,p,62+i)
for p in [74,78,81,86]: N(10.36,1.9,8,p,72)
for p in tones('D',62,81): N(10.36,1.8,0,p,60)
pad('D',10.36,12.0,v=58,lo=50,hi=74); N(10.36,1.6,10,38,70)
N(10.36,2.0,9,57,58)
# ---------------- S3 Discovery 12.0-25.2 (112bpm, beat .5357)
b3=60/112; bar=4*b3
prog3=['D','G','Em','A','D','G','A']
t=12.0
expr(2,12.0,13.0,60,90)
for i,ch in enumerate(prog3):
    a=t; z=min(t+bar,25.2)
    r=bass(ch,38,52); fifth=r+7
    for k,(bb,p) in enumerate([(0,r),(1,fifth),(2,r+12),(3,fifth)]):
        if a+bb*b3<z-0.05: N(a+bb*b3,b3*0.6,3,p,70)
    pad(ch,a,z,v=40,lo=60,hi=76)
    for k in range(8):
        tt=a+k*b3/2
        if tt<z-0.05 and k%2==1: N(tt,0.2,0,tones(ch,74,88)[k%3],38)
    t+=bar
# clarinet playful motif in gaps
for bt,d,p in [(0,.5,66),(.5,.5,69),(1,1,74),(2.2,.4,73),(2.6,.4,71),(3,1,69)]: N(15.85+bt*b3,d*b3,12,p,52)
# mickey-mouse the phases: Crescent / half / full
for tt,ps in [(16.46,[86,90]),(17.40,[90,93]),(18.10,[93,98,102])]:
    for p in ps: N(tt,1.2,8,p,78)
# "never changed" wonder sparkle
for i,p in enumerate([81,85,88,93]): N(20.2+i*0.08,1.0,0,p,55)
# ---------------- S4 Galileo 25.2-32.8  (majestic)
prog4=[('Bm',25.2,26.7),('G',26.7,28.2),('DF',28.2,29.7),('A',29.7,31.2),('G',31.2,32.0),('A',32.0,32.8)]
expr(2,25.2,26.0,70,110)
for ch,a,z in prog4:
    pad(ch,a,z,v=62,lo=50,hi=74)
    N(a,z-a,10,bass(ch,28,43) if ch!='DF' else 42,76)
    arp(ch,a,z,0.375,c=1,v=52,lo=55,hi=84,pat='up')
horn=[(25.2,1.5,66),(26.7,.75,67),(27.45,.75,71),(28.2,1.5,69),(29.7,.75,64),(30.45,.75,69),(31.2,.8,71),(32.0,.8,73)]
for tt,d,p in horn: N(tt,d,5,p,74); N(tt,d,5,p-12,60)
for tt in [25.2,26.41,28.66]: N(tt,0.6,7,38 if tt!=26.41 else 45,88)
for p in [62,66,69]: N(31.5,1.3,6,p,52)
# ---------------- S5 Heart 32.8-45.4 (72 bpm)
prog5=[('D',32.8),('G',34.47),('Bm',36.13),('A',37.8),('G',39.47),('DF',41.13),('Em',42.8),('A7',44.47)]
expr(2,32.8,34.0,80,100)
for i,(ch,a) in enumerate(prog5):
    z=prog5[i+1][1] if i+1<len(prog5) else 45.4
    pad(ch,a,z,v=50,lo=55,hi=76)
    N(a,z-a,10,bass(ch,28,43) if ch!='DF' else 42,62)
    arp(ch,a,z,0.4167,c=1,v=50,lo=57,hi=86)
pian=[(32.8,81),(34.47,83),(36.13,78),(37.8,76),(39.47,74),(41.13,74),(42.8,79),(44.47,76)]
for tt,p in pian: N(tt,1.6,11,p,46); N(tt+0.83,0.8,11,p-3 if p%12 not in (2,9) else p-5,36)
# ---------------- S6 Shine swell 45.4-49.6
expr(2,45.4,47.4,70,127); expr(6,45.4,47.4,60,127)
pad('G',45.4,46.4,v=70,lo=50,hi=79); pad('A',46.4,47.4,v=78,lo=52,hi=81)
for p in [62,67,71]: N(45.4,1.0,6,p,60)
for p in [64,69,73]: N(46.4,1.0,6,p,72)
for k in range(20): N(46.4+k*0.05,0.06,7,38,40+k*3)
pad('D',47.4,49.6,v=82,lo=50,hi=86)
for p in [62,66,69,74,78]: N(47.4,2.2,6,p,80)
N(47.4,2.2,10,38,80); N(47.4,2.2,9,49,70)
for p in [86,90,93,98]: N(47.4,2.0,8,p,70)
for i,p in enumerate(tones('D',62,98)): N(47.4+i*0.03,2.0,1,p,60)
# ---------------- S7 Outro 49.6-60
prog7=[('D',49.6,52.1),('Bm',52.1,54.6),('G',54.6,56.1),('A',56.1,57.6),('D',57.6,60.0)]
expr(2,49.6,50.5,85,100)
for ch,a,z in prog7:
    pad(ch,a,z,v=50,lo=55,hi=76); N(a,z-a,10,bass(ch),60)
    if ch!='D' or a<57: arp(ch,a,z,b/2,v=52,lo=62,hi=88)
mel7=[(0,1,78),(1,1,81),(2,1.5,86),(3.5,.5,85),(4,1,83),(5,1,81),(6,2,78),(8,1,79),(9,1,83),(10,.6,86),(10.6,.6,88),(11.2,1.2,85)]
for bt,d,p in mel7: N(49.6+bt*b,d*b,0,p,68)
for p in [74,78,81,86,90]: N(57.6,2.4,8,p,62)
for i,p in enumerate(tones('D',50,93)): N(57.55+i*0.03,2.4,1,p,55)
expr(2,57.6,60.0,100,20); expr(0,58.5,60.0,110,40); expr(1,58.5,60.0,110,40)
N(59.0,1.0,0,98,40)
# ---------------- write
mid=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); mid.tracks.append(tr)
ev=[]
ev.append((0,mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(BPM))))
for ch,pg in PROG.items():
    if ch==9: continue
    ev.append((0,mido.Message('program_change',channel=ch,program=pg)))
    ev.append((0,mido.Message('control_change',channel=ch,control=91,value=70)))  # reverb send
    ev.append((0,mido.Message('control_change',channel=ch,control=7,value=100)))
vol={0:96,1:90,2:82,3:92,4:80,5:84,6:80,7:100,8:82,10:92,11:86,12:76,13:70,14:70}
for ch,v in vol.items(): ev.append((0,mido.Message('control_change',channel=ch,control=7,value=v)))
for t,ch,c,v in cc: ev.append((tk(t),mido.Message('control_change',channel=ch,control=c,value=max(0,min(127,v)))))
for t,d,ch,p,v in notes:
    v=max(1,min(127,int(v)))
    ev.append((tk(t),mido.Message('note_on',channel=ch,note=p,velocity=v)))
    ev.append((tk(t+d)-1,mido.Message('note_off',channel=ch,note=p,velocity=0)))
ev.sort(key=lambda e:(e[0],0 if e[1].type in('set_tempo','program_change','control_change') else (1 if e[1].type=='note_off' else 2)))
last=0
for t,m in ev: tr.append(m.copy(time=t-last)); last=t
tr.append(mido.MetaMessage('end_of_track',time=tk(1.0)))
mid.save('audio/music/score.mid'); print(len(notes),"notes")
