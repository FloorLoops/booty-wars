"""Strixa's voice. One woman in front, close and dry and a little deeper than she was recorded. Behind her the souls inside her repeat the words with her:
   quiet     another woman, far back on the left, almost a memory
   force     a huge low thing that leans on the words she leans on. It never shouts: it swells
   whisper   breath with no pitch in it, wide, just ahead of her and just behind her
   choir     no one person: a held chord that takes the shape of her vowels
python3 paint/voice/souls.py [names...]  -> site/voice/s/<name>.mp3, raw/voice/mix.json"""
import numpy as np, subprocess, json, sys, os
from scipy.signal import fftconvolve, butter, sosfilt, stft, istft
from script import G
SR=44100; R='/home/claude/booty/raw/'; OUT='/home/claude/booty/site/voice/s/'; os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(11); db=lambda d:10**(d/20)
def run(x,af,ch=1): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-af',af,'-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32).astype(np.float64)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
def filt(x,kind,f,o=2): return sosfilt(butter(o,f,kind,fs=SR,output='sos'),x,axis=0)
def shift(x,st,formant='preserved'): return run(x,f'rubberband=pitch={2**(st/12):.5f}:formant={formant}:pitchq=quality:transients=smooth')
def fit(x,n): return x[:n] if len(x)>=n else np.pad(x,(0,n-len(x)))
def smooth(x,s): k=max(1,int(s*SR)); return np.convolve(x,np.ones(k)/k,'same')
def loud(x): y=x[np.abs(x)>.012]; return np.sqrt((y**2).mean()) if len(y)>200 else 1e-3
def hall(sec,seed,dark=4200):
    r=np.random.default_rng(seed); n=int(sec*SR); t=np.arange(n)/SR; h=r.standard_normal(n)*np.exp(-6.9*t/sec); h=filt(filt(h,'lowpass',dark),'highpass',180); h[:int(.022*SR)]=0
    for d,g in ((.029,.5),(.043,.4),(.067,.33),(.097,.25)): h[int(d*SR)]+=g*8
    return h/np.sqrt((h**2).sum())
HALL=(hall(2.8,1),hall(2.8,2)); FAR=(hall(3.6,3,2600),hall(3.6,4,2600))
def env(x,a=.008,r=.09): # loudness follower
    e=smooth(np.abs(x),.012); o=np.empty_like(e); v=0; ka,kr=np.exp(-1/(a*SR/64)),np.exp(-1/(r*SR/64)); e=e[::64]; p=np.empty_like(e)
    for i,q in enumerate(e): k=ka if q>v else kr; v=k*v+(1-k)*q; p[i]=v
    return np.interp(np.arange(len(x)),np.arange(len(p))*64,p)
def press(x,th=-24,ratio=3.0): # a gentle squeeze, so quiet words stay close
    e=env(x,.004,.12); L=20*np.log10(e+1e-6); over=np.maximum(0,L-th); return x*db(-over*(1-1/ratio))
def warm(x,k=1.6): return np.tanh(x*k)/np.tanh(k)
def bands(x,n=28,lo=110,hi=9000):
    f,t,Z=stft(x,SR,nperseg=1024,noverlap=768); e=np.geomspace(lo,hi,n+1); W=np.zeros((n,len(f)))
    for i in range(n): c=np.sqrt(e[i]*e[i+1]); W[i]=np.exp(-.5*((np.log(f+1e-9)-np.log(c))/(.62*np.log(e[1]/e[0])))**2)
    return Z,W
def pitch(x):
    y=x[::4]; sr=SR/4; n=int(.045*sr); h=int(.012*sr); o=[]; top=np.sqrt(np.mean(y**2))+1e-9
    for a in range(0,len(y)-n*2,h):
        w=y[a:a+n*2]*np.hanning(n*2)
        if np.sqrt(np.mean(w**2))<top*.7: continue
        f=np.fft.rfft(w,4096); r=np.fft.irfft(np.abs(f)**2)[:n]; r/=r[0]+1e-12; a0,b0=int(sr/330),int(sr/80); k=a0+int(np.argmax(r[a0:b0]))
        if r[k]>.5: o.append(sr/k)
    return float(np.median(o)) if o else 170.
def choir(x,seed): # a chord that says her words: two low men, a fifth, an octave of women, all a little out of tune with each other
    n=len(x); t=np.arange(n)/SR; r=np.random.default_rng(seed); f0=pitch(x)/2; c=np.zeros(n)
    for ratio,g in ((1,1.),(1.5,.5),(2,.7),(2.378,.32),(3,.28)):
        for _ in range(3):
            wob=1+.004*np.sin(2*np.pi*(r.uniform(.15,.5)*t+r.random()))+r.uniform(-.006,.006); ph=np.cumsum(f0*ratio*wob)/SR+r.random(); c+=g*(2*(ph%1)-1)*(.75+.25*np.sin(2*np.pi*(r.uniform(.2,.7)*t+r.random())))
    c=filt(c,'lowpass',6500)+.06*r.standard_normal(n); Zx,W=bands(x); Zc,_=bands(c); Ex=np.sqrt(W@(np.abs(Zx)**2)); Ec=np.sqrt(W@(np.abs(Zc)**2))+1e-9; g=(W.T@(Ex/Ec))/(W.sum(0)[:,None]+1e-6); _,y=istft(Zc*g,SR,nperseg=1024,noverlap=768); return fit(y,n)
def breath(x,seed): # her words with the pitch taken out
    r=np.random.default_rng(seed); f,t,Z=stft(x,SR,nperseg=1024,noverlap=768); m=np.abs(Z); k=np.ones(9)/9; m=np.apply_along_axis(lambda c:np.convolve(c,k,'same'),0,m); _,y=istft(m*np.exp(2j*np.pi*r.random(m.shape)),SR,nperseg=1024,noverlap=768); return filt(filt(fit(y,len(x)),'highpass',850),'lowpass',9500)
lead=load(R+'voice/lead.wav'); brian=load(R+'jobs/soul-brian-1-audio.mp3'); char=load(R+'jobs/soul-charlotte-1-audio.mp3'); I=json.load(open(R+'voice/lines.json'))
def make(name,seed):
    v=I[name]; g=v['g']; a,b=v['at'],v['at']+v['n']; x=lead[a:b]; big=g=='main'; fed=g=='fed' and name!='back_to'; small=g=='sounds'
    own=v.get('own'); low=fit(shift(x,-9,'shifted'),len(x)) if own else brian[a:b]; other=fit(shift(shift(x,1.2,'shifted'),-1.2,'preserved'),len(x)) if own else char[a:b]; cut=lambda y:fit(y,b-a)
    L=shift(x,-1.4 if not fed else -.8); L=fit(L,len(x)); L=press(L*(.16/loud(L))); L=filt(L,'highpass',65); L=L+.38*filt(L,'lowpass',210)+.16*filt(L,'highpass',6500)-.18*filt(filt(L,'highpass',2300),'lowpass',4200); L=warm(L,1.5); l0=loud(L)
    lvl=lambda y,d:y*(l0/loud(y))*db(d)
    # force: the low voice, dropped again, thick, only where she presses
    F=shift(cut(low),-3.2 if not own else -.5,'shifted'); F=fit(F,len(x)); F2=fit(shift(x,-12,'shifted'),len(x)); F=warm(filt(F,'lowpass',2400)*(1/loud(F))*.22,3.2)+.75*warm(filt(F2,'lowpass',900)*(1/loud(F2))*.22,2.2); e=env(L); e=np.clip(e/(np.percentile(e[e>e.max()*.08],88)+1e-9),0,1.25)**1.7; F=F*(.25+.9*e)
    Q=filt(filt(cut(other),'highpass',320),'lowpass',5200)
    W1,W2=breath(x,seed),breath(x,seed+1); C1,C2=choir(x,seed+2),choir(x,seed+3)
    pre=int((.5 if big else .012)*SR); tail=int((1.9 if big else .9 if small else 1.25 if not fed else .35)*SR); T=pre+len(x)+tail; mix=np.zeros((T,2)); far=np.zeros((T,2))
    def put(y,d,pan,ms=0,to=mix,wide=0):
        y=lvl(y,d); k=pre+int(ms/1000*SR); s=max(0,-k); k=max(0,k); y=y[s:]; m=min(len(y),T-k); to[k:k+m,0]+=y[:m]*np.sqrt((1-pan)/2)*1.414; to[k:k+m,1]+=y[:m]*np.sqrt((1+pan)/2)*1.414
    q=-3 if small else 0
    put(L,0,0); put(F,-8.5+q,0,14); put(Q,-15.5+q,-.72,34); put(Q,-21+q,.8,120,far); put(W1,-17+q,-.95,-46); put(W2,-17+q,.95,62); put(C1,-14.5+q,-.7,10); put(C2,-14.5+q,.7,22); put(C1,-13+q,.2,40,far); put(F,-13+q,0,70,far)
    if not fed:
        duck=env(np.pad(L,(pre,tail)),.01,.3); duck=np.clip(duck/(duck.max()+1e-9),0,1)[:,None]; wet=np.stack([fftconvolve(mix.mean(1),HALL[i])[:T] for i in (0,1)],1)*db(-9.5 if big else -12.5)*(1-.55*duck); wf=np.stack([fftconvolve(far[:,i],FAR[i])[:T] for i in (0,1)],1)*db(-4 if big else -7); mix=mix+wet+wf
    if big: # the hall breathes in before she speaks
        n=int(.5*SR); f=(L[:n]+choir(x[:n],seed+5))[::-1]; bl=np.stack([fftconvolve(f,HALL[i]) for i in (0,1)],1)[::-1]; q0=bl[-(pre+n):-n] if len(bl)>=pre+n else np.zeros((pre,2)); mix[:pre]+=q0*(np.linspace(0,1,pre)**1.7*np.minimum(1,np.linspace(1,0,pre)*7))[:,None]*db(-9)
    k=int(.35*SR); mix[-k:]*=(np.linspace(1,0,k)**1.5)[:,None]; mix=np.tanh(mix/np.abs(mix).max()*1.3)/np.tanh(1.3)*.89
    raw=mix.astype(np.float32).tobytes(); p=OUT+name+'.mp3'; I_=-16 if not small else -18
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'loudnorm=I={I_}:TP=-1.5:LRA=9','-ar',str(SR),'-c:a','libmp3lame','-b:a','112k' if not small else '96k','-id3v2_version','0','-map_metadata','-1',p],input=raw)
    # how open her mouth is, 24 times a second, for the picture
    m=env(L,.004,.045); m=m[::SR//24]; m=np.clip(m/(np.percentile(m[m>m.max()*.1],85)+1e-9),0,1); return {'n':round(T/SR,2),'at':round(pre/SR,3),'m':''.join('0123456789'[int(round(q*9))] for q in m)}
if __name__=='__main__':
    P=R+'voice/mix.json'; D=json.load(open(P)) if os.path.exists(P) else {}; ids=sys.argv[1:] or list(I)
    for i,n in enumerate(ids): D[n]=make(n,100+7*list(I).index(n)); print(n,D[n]['n'],os.path.getsize(OUT+n+'.mp3')//1024,'KB',flush=True)
    json.dump(D,open(P,'w'))
