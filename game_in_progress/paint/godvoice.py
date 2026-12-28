# Strixa's voice: one lead, two other speakers saying the same words in time with her, an octave below,
# a whisper on top, and a stone hall around all of it.
import numpy as np, subprocess, os, sys
from scipy.signal import fftconvolve, butter, sosfilt, stft, istft
SR=44100; R='/home/claude/booty/raw/voice/'; OUT='/home/claude/booty/site/voice/'; os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(7)
def load(p,af=None):
    c=['ffmpeg','-v','error','-i',p]+(['-af',af] if af else [])+['-ac','1','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).astype(np.float64)
def filt(x,kind,f): return sosfilt(butter(2,f,kind,fs=SR,output='sos'),x)
def whisper(x):
    f,t,Z=stft(x,SR,nperseg=1024,noverlap=768); m=np.abs(Z)
    k=np.ones(9)/9; m=np.apply_along_axis(lambda c:np.convolve(c,k,'same'),0,m) # smooth away the pitch, keep the vowels
    n=m*np.exp(2j*np.pi*rng.random(m.shape)); _,y=istft(n,SR,nperseg=1024,noverlap=768); y=y[:len(x)]
    y=np.pad(y,(0,max(0,len(x)-len(y)))); return filt(filt(y,'highpass',900),'lowpass',9000)
def hall(sec,seed):
    r=np.random.default_rng(seed); n=int(sec*SR); t=np.arange(n)/SR
    h=r.standard_normal(n)*np.exp(-6.9*t/sec); h=filt(filt(h,'lowpass',4800),'highpass',190)
    h[:int(.026*SR)]=0
    for d,g in ((.031,.5),(.047,.4),(.071,.33),(.103,.25)): h[int(d*SR)]+=g*8
    return h/np.sqrt((h**2).sum())
IRL,IRR=hall(3.1,1),hall(3.1,2)
lead=load(R+'lead1.mp3'); second=load(R+'second.mp3'); third=load(R+'third.mp3')
octave=load(R+'lead1.mp3','rubberband=pitch=0.5:pitchq=quality:transients=smooth'); fifth=load(R+'lead1.mp3','rubberband=pitch=0.6674:pitchq=quality')
def lag(a,b): # samples by which b is late against a, from the loudness curves
    h=441; e=lambda x:np.convolve(np.abs(x),np.ones(h)/h,'same')[::h]
    A,B=e(a),e(b); n=min(len(A),len(B)); A,B=A[:n]-A[:n].mean(),B[:n]-B[:n].mean(); c=np.correlate(B,A,'full'); return (np.argmax(c)-(n-1))*h
def fit(x,n): return x[:n] if len(x)>=n else np.pad(x,(0,n-len(x)))
N=len(lead)
def align(x,name):
    d=lag(lead,x); print(name,'late by %.0f ms'%(d/SR*1000)); x=x[d:] if d>0 else np.pad(x,(-d,0)); return fit(x,N)
second,third,octave,fifth=[align(x,n) for x,n in ((second,'second'),(third,'third'),(octave,'octave'),(fifth,'fifth'))]
rms=lambda x:np.sqrt((x[np.abs(x)>.01]**2).mean()); L0=rms(lead)
second,third,octave,fifth=[x*L0/rms(x) for x in (second,third,octave,fifth)]
wh=whisper(lead); wh*=L0/rms(wh)
db=lambda d:10**(d/20)
G=dict(two=-14,loud=-7.5,sultry=-7,oct=-8.5,fifth=-19,wh=-21,hall=-4.5,swell=-6)
def late(x,ms): k=int(ms/1000*SR); return np.concatenate([np.zeros(k),x])[:len(x)]

import json
WORDS=json.load(open('/home/claude/booty/paint/voice/words.json'))
def stretch(x,n):
    r=len(x)/max(1,n)
    if abs(r-1)<.03: return fit(x,n)
    q=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'rubberband=tempo={r:.5f}:transients=smooth:pitchq=quality','-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout
    return fit(np.frombuffer(q,np.float32).astype(np.float64),n)
def retime(x,name):
    A,B=WORDS['lead1'],WORDS[name]; out=np.zeros(N); i=0; k=int(.012*SR)
    while i<len(A):
        j=i # a run of words with no real pause in either performance
        while j+1<len(A) and A[j+1][1]-A[j][2]<.24 and B[j+1][1]-B[j][2]<.24: j+=1
        for w in range(i,j+1):
            s0,s1=B[w][1],(B[w+1][1] if w<j else B[w][2]+.16); t0,t1=A[w][1],(A[w+1][1] if w<j else A[w][2]+.16)
            if s1-s0<.03 or t1-t0<.03: continue
            r=(s1-s0)/(t1-t0); r=min(1.75,max(.58,r)); L=min(t1-t0,(s1-s0)/r) # never stretch past what still sounds human
            a=max(0,int(s0*SR)-k); seg=x[a:int(s1*SR)+k]; m=int(L*SR)+2*k; y=stretch(seg,m); f=np.ones(m); f[:k]=np.linspace(0,1,k); f[-k:]=np.linspace(1,0,k)
            b=max(0,int(t0*SR)-k); e=min(N,b+m); out[b:e]+=(y*f)[:e-b]
        i=j+1
    return out
loud,sultry=retime(load(R+'loud.mp3'),'loud'),retime(load(R+'sultry.mp3'),'sultry')
loud*=L0/rms(loud); sultry*=L0/rms(sultry)
def make(name,a,b,swell,drone,wet=-10.5):
    s,e=max(0,int((a-.03)*SR)),min(N,int((b+.12)*SR)); pre=int(swell*SR); tail=int(1.9*SR); n=e-s
    f=np.ones(n); k=int(.012*SR); f[:k]=np.linspace(0,1,k); f[-k:]=np.linspace(1,0,k)
    cut=lambda x:x[s:e]*f
    T=pre+n+tail; mix=np.zeros((T,2))
    def put(x,g,pan,ms=0): # pan -1 left .. 1 right
        x=late(np.pad(x,(0,T-pre-len(x))),ms)*db(g); mix[pre:,0]+=x*np.sqrt((1-pan)/2)*1.414; mix[pre:,1]+=x*np.sqrt((1+pan)/2)*1.414
    lift=np.ones(n); v=cut(lead); air=filt(v,'highpass',2400); put(filt(v,'highpass',75)+air*.35,0,0)
    soft=lambda x:x-.45*filt(filt(x,'highpass',1900),'lowpass',4200) # leave room for the lead's consonants
    put(soft(cut(second)),G['two'],-.6,17); put(soft(cut(third)),G['two'],.6,26)
    put(filt(cut(octave),'lowpass',1300),G['oct'],0,4); put(filt(cut(fifth),'lowpass',2600),G['fifth'],-.2,11)
    if name=='play1': # her very first word has to land
        k=int(.95*SR); lift=np.ones(n); lift[:k]=.45; second_,third_=cut(second)*lift,cut(third)*lift
        mix[:]=0; b=v.copy(); b[:k]*=1.35; put(filt(b,'highpass',75)+filt(b,'highpass',2400)*.35,0,0)
        put(soft(second_),G['two'],-.6,17); put(soft(third_),G['two'],.6,26); put(filt(cut(octave)*lift,'lowpass',1300),G['oct'],0,4); put(filt(cut(fifth)*lift,'lowpass',2600),G['fifth'],-.2,11)
    # the two that were asked for: one that barks from the back of the hall, one that purrs in both ears
    put(filt(soft(cut(loud)*lift),'highpass',160),G['loud'],-.12,9)
    pr=filt(soft(cut(sultry)*lift),'highpass',190); put(pr,G['sultry']-2,-.85,12); put(pr,G['sultry']-2,.85,24)
    w=cut(wh); put(w,G['wh'],-.9,31); put(w,G['wh'],.9,47)
    dry=mix.copy(); mono=dry.mean(1)
    h=int(.03*SR); env=np.convolve(np.abs(np.pad(v,(pre,T-pre-len(v)))),np.ones(h)/h,'same'); env=np.clip(env/(np.percentile(env[env>0],92)+1e-9),0,1)
    k=int(.12*SR); env=np.convolve(env,np.ones(k)/k,'same')
    rev=np.stack([fftconvolve(mono,IRL)[:T],fftconvolve(mono,IRR)[:T]],1)*(1-.72*env)[:,None] # the hall answers between the words, not over them
    m=int(.5*SR); first=(v[:m]+cut(third)[:m])[::-1]; bl=np.stack([fftconvolve(first,IRL),fftconvolve(first,IRR)],1)[::-1]
    sw=np.zeros((T,2)); q=bl[-(pre+m):][:pre] if len(bl)>=pre+m else np.pad(bl,((pre+m-len(bl),0),(0,0)))[:pre]
    sw[:pre]=q*(np.linspace(0,1,pre)**1.6*np.minimum(1,np.linspace(1,0,pre)*6))[:,None]
    out=dry+rev*db(G['hall'])+sw*db(G['swell']-(5 if name=='play1' else 0))
    if drone:
        t=np.arange(T)/SR; env=np.minimum(1,t/.8)*np.minimum(1,(T/SR-t)/1.4); d=(np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*82.4*t+.6*np.sin(2*np.pi*.7*t))+.25*np.sin(2*np.pi*110.3*t))*env
        out+=d[:,None]*db(drone)
    out*=np.minimum(1,(np.arange(T)[::-1]/SR)/.7)[:,None]
    out=np.tanh(out/np.abs(out).max()*1.35)/np.tanh(1.35)*.89
    raw='/tmp/v.f32'; out.astype(np.float32).tofile(raw); p=f'{OUT}{name}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',raw,'-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','44100','-c:a','libmp3lame','-b:a','112k','-id3v2_version','0','-map_metadata','-1',p])
    print(name,'%.2fs'%(T/SR),os.path.getsize(p)//1024,'KB'); return p
if __name__=='__main__':
    LINES=[('play1',.39,3.52,.55,-25),('play2',4.56,10.08,.55,-25),('play3',11.02,14.20,.55,-25),
           ('hit1',14.96,18.61,.22,0),('hit2',19.27,20.36,.22,0),('hit3',21.64,24.05,.22,0),
           ('guard1',24.93,28.45,.22,0),('guard2',29.10,31.13,.22,0),('guard3',31.95,35.36,.22,0)]
    for l in LINES: make(*l)
