"""Pick the takes, cut them into lines, put the dry lines in one file for the other voices to repeat. -> raw/voice/lead.wav, raw/voice/lines.json"""
import sys,json,numpy as np
sys.path.insert(0,'/tmp'); sys.path.insert(0,'/home/claude/booty/paint/voice'); import seg; from script import G
from scipy.io import wavfile
SR=44100; T=seg.T; R='/home/claude/booty/raw/voice/'
def f0(x): # median pitch of the voiced parts, by autocorrelation
    y=x[::4]; sr=SR/4; n=int(.045*sr); h=int(.01*sr); o=[]; top=np.sqrt(np.mean(y**2))
    for a in range(0,len(y)-n*2,h):
        w=y[a:a+n*2]*np.hanning(n*2); 
        if np.sqrt(np.mean(w**2))<top*.6: continue
        f=np.fft.rfft(w,4096); r=np.fft.irfft(np.abs(f)**2)[:n]; r/=r[0]+1e-12; lo,hi=int(sr/420),int(sr/75); k=lo+int(np.argmax(r[lo:hi]))
        if r[k]>.45: o.append((sr/k,r[k]))
    return (np.median([a for a,_ in o]),np.mean([b for _,b in o])) if o else (0,0)
TAKE={'main':None,'seat':1,'body':None,'things':None,'front':1,'fed':None,'sounds':None}
if __name__=='__main__':
    out=[]; idx={}; pos=0
    for g in G:
        best=None
        for t in ((TAKE[g],) if TAKE[g] else (1,2)):
            x=seg.load(T+f'{g}{t}.mp3'); c,gp,_=seg.cut(x,len(G[g])); p,v=f0(np.concatenate([x[int(a*SR):int(b*SR)] for a,b in c])); d=np.mean([b-a for a,b in c]); print(f'{g}{t}: pitch {p:.0f} Hz, smooth {v:.2f}, mean line {d:.1f}s, gap {min(gp):.2f}')
            s=p-60*v
            if best is None or s<best[0]: best=(s,t,x,c)
        _,t,x,c=best; print('   using',g,t)
        for (n,_,w),(a,b) in zip(G[g],c):
            s=max(0,int((a-.05)*SR)); e=min(len(x),int((b+.16)*SR)); y=x[s:e].copy(); k=int(.008*SR); y[:k]*=np.linspace(0,1,k); k=int(.05*SR); y[-k:]*=np.linspace(1,0,k); y*=10**(-22/20)/np.sqrt(np.mean(y[np.abs(y)>.01]**2)+1e-9); y=np.clip(y,-1,1)
            idx[n]={'g':g,'at':pos,'n':len(y),'say':w}; out+= [y,np.zeros(int(.55*SR))]; pos+=len(y)+int(.55*SR)
    a=np.concatenate(out); print('all',len(a)/SR,'s',len(idx),'lines'); wavfile.write(R+'lead.wav',SR,(a*32000).astype(np.int16)); json.dump(idx,open(R+'lines.json','w'))
