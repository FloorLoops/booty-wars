"""Second round: four lines said again, a few new ones, and the wordless sounds cut by their real timings. Adds them to the end of raw/voice/lead.wav."""
import sys,json,re,glob,subprocess,numpy as np
sys.path.insert(0,'/tmp'); sys.path.insert(0,'/home/claude/booty/paint/voice'); import seg; from script import G; from pick import f0; from scipy.io import wavfile
SR=44100; R='/home/claude/booty/raw/voice/'; T=R+'takes/'
d=json.load(open(sys.argv[1])); n={}
for m in d['media']:
    g='again' if 'Lose' in m['prompt'] else 'flat'; n[g]=n.get(g,0)+1; u=m.get('master_url') or m['url']; subprocess.run(['curl','-sS','-m','120','-o',T+f'{g}{n[g]}.mp3',u])
AG=[('hit1','main','Sit. Stay. Lose.'),('sit_l3','seat','How very polite of you.'),('face3','body','Poke my eye again, and I will delete your save file.'),('mad1','body','Enough!'),('after1','front','Better. Again next century.'),('idle4','front','You have excellent taste. I should know. I made it.')]
FL=[('fed9','fed','You. Yes, you. Put the phone down.'),('fed11','fed','I made whales. I made gravity. And this is what I am known for.'),('fed12','fed','I can do this forever. Can your thumb?')]
sr,a=wavfile.read(R+'lead.wav'); a=a.astype(np.float64)/32000; I=json.load(open(R+'lines.json')); new=[]
def add(name,g,say,x,s,e):
    global a
    y=x[max(0,int((s-.05)*SR)):int((e+.16)*SR)].copy(); k=int(.008*SR); y[:k]*=np.linspace(0,1,k); k=int(.05*SR); y[-k:]*=np.linspace(1,0,k); y*=10**(-22/20)/np.sqrt(np.mean(y[np.abs(y)>.01]**2)+1e-9); y=np.clip(y,-1,1); I[name]={'g':g,'at':len(a),'n':len(y),'say':say,'own':1}; a=np.concatenate([a,y,np.zeros(int(.55*SR))]); new.append(name)
def tight(x,a,b): # the sound inside a stretch of time
    y=x[int(a*SR):int(b*SR)]; e=np.sqrt(np.convolve(y**2,np.ones(882)/882,'same')[::441]+1e-12); on=np.where(e>e.max()*.05)[0]; return a+on[0]*.01,a+on[-1]*.01
BY={'again':[(.30,3.95),(5.62,7.6),(7.90,12.5),(13.0,14.0),(15.3,18.3),(18.38,22.4)]} # the second take, cut by the word timings
for g,L in (('again',AG),('flat',FL)):
    if g in BY:
        x=seg.load(T+f'{g}2.mp3')
        for (nm,gr,say),(s,e) in zip(L,BY[g]): add(nm,gr,say,x,*tight(x,s,e))
        continue
    best=None
    for t in (1,2):
        x=seg.load(T+f'{g}{t}.mp3'); c,gp,nx=seg.cut(x,len(L)); p,v=f0(np.concatenate([x[int(s*SR):int(e*SR)] for s,e in c])); print(g,t,'pitch %.0f smooth %.2f gap %.2f next %.2f'%(p,v,min(gp),nx),[f'{s:.1f}-{e:.1f}' for s,e in c]); q=p-60*v+(40 if min(gp)-nx<.05 else 0)
        if best is None or q<best[0]: best=(q,x,c)
    for (nm,gr,say),(s,e) in zip(L,best[2]): add(nm,gr,say,best[1],s,e)
W=json.load(open(T+'words.json')); names=[q[0] for q in G['sounds']]; say={q[0]:q[2] for q in G['sounds']}; PICK={'oh1':1,'oh2':2,'oh3':1,'hm1':1,'hm2':2,'hm3':2,'gr1':1,'gr2':2,'si1':1,'si2':2,'ch1':2,'ch2':1,'gi1':2,'gi2':1,'tk1':1}
SPAN={1:dict(oh1=(.26,.64),oh2=(3.46,3.75),oh3=(5.89,7.51),hm1=(8.66,9.97),hm2=(12.18,12.47),hm3=(13.62,14.21),gr1=(16.22,17.17),gr2=(19.05,19.76),si1=(20.82,22.40),si2=(23.54,25.06),ch1=(26.29,27.62),ch2=(28.84,30.89),gi1=(32.99,34.06),gi2=(37.07,39.75),tk1=(41.40,43.70)),
      2:dict(oh1=(.17,.64),oh2=(2.05,2.34),oh3=(4.28,5.88),hm1=(8.40,9.34),hm2=(11.12,12.44),hm3=(14.58,15.30),gr1=(18.52,19.45),gr2=(22.11,23.08),si1=(25.33,26.89),si2=(29.63,31.02),ch1=(33.87,35.21),ch2=(39.81,42.60),gi1=(46.41,48.19),gi2=(52.0,55.75),tk1=(58.76,59.56))}
X={t:seg.load(T+f'sounds{t}.mp3') for t in (1,2)}
for nm in names:
    t=PICK[nm]; add(nm,'sounds',say[nm],X[t],*SPAN[t][nm])
    if nm[:2] in ('oh','hm','gr','ch','gi'): o=3-t; add(nm+'b','sounds',say[nm],X[o],*SPAN[o][nm]) # both takes, so she does not repeat herself
wavfile.write(R+'lead.wav',SR,(a*32000).astype(np.int16)); json.dump(I,open(R+'lines.json','w')); print(len(I),'lines;',' '.join(new)); open('/tmp/new.txt','w').write(' '.join(new))
