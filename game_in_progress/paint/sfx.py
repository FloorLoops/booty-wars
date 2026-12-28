"""raw/jobs/sfx-*-audio.mp3 -> site/sfx/<name>.mp3: silence cut off the front, a clean tail, mono, the right loudness for its job. python3 paint/sfx.py"""
import numpy as np,subprocess,os,json
R='/home/claude/booty/'; O=R+'site/sfx/'; os.makedirs(O,exist_ok=True); SR=44100
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
# name: (source, longest seconds, peak in dB, highpass)
L={'slapl1':('slapl-1',.8,-3,60),'slapm1':('slapm-1',.9,-2,55),'slapm2':('slapm-3',.9,-2,55),'slapm3':('slapm-4',.9,-2,55),'slaph1':('slaph-1',1.1,-1,45),'slaph2':('slaph-4',1.1,-1,45),'thud1':('slaph-2',.9,-3,30),'clap1':('clap-1',.7,-3,60),'clap2':('clap-2',.7,-3,60),
 'wob1':('wobble-1',1.2,-5,30),'wob2':('wobble-2',1.2,-5,30),'satin1':('satin-1',1.0,-7,150),'satin2':('satin-2',1.0,-7,150),'plume1':('plume-1',1.3,-6,120),'plume2':('plume-2',1.3,-6,120),'plume3':('plume-3',1.3,-6,120),'wing1':('wing-1',1.8,-3,40),'chain1':('chain-1',1.2,-6,200),'chain2':('chain-2',1.2,-6,200),
 'orb1':('orb-1',2.6,-6,80),'staff1':('staff-1',2.4,-5,50),'lamp1':('lamp-1',1.8,-5,60),'quill1':('quill-1',1.4,-6,120),'crown1':('crown-1',2.2,-6,120),'claw1':('claw-1',1.4,-4,60),'turn1':('turn-1',1.6,-4,40)}
rep={}
for n,(src,mx,pk,hp) in L.items():
    f=R+f'raw/jobs/sfx-{src}-audio.mp3'
    if not os.path.exists(f): print('missing',src); continue
    x=load(f); e=np.sqrt(np.convolve(x**2,np.ones(220)/220,'same')); on=np.where(e>e.max()*.06)[0]; a=max(0,on[0]-int(.004*SR)); y=x[a:a+int(mx*SR)].copy()
    from scipy.signal import butter,sosfilt
    y=sosfilt(butter(2,hp,'highpass',fs=SR,output='sos'),y); q=min(int(min(.35,mx*.4)*SR),len(y)//2); y[-q:]*=np.linspace(1,0,q)**1.6; k=int(.0015*SR); y[:k]*=np.linspace(0,1,k); y*=10**(pk/20)/np.abs(y).max()
    end=np.where(np.abs(y)>.004)[0][-1]; y=y[:end+400]; p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','112k',O+n+'.mp3'],input=y.astype(np.float32).tobytes()); rep[n]=(round(len(y)/SR,2),round(20*np.log10(np.sqrt((y**2).mean())+1e-9),1),round(float((np.abs(y).argmax())/SR*1000)))
x=R+'raw/jobs/sfx-hum-1-audio.mp3'
if os.path.exists(x): subprocess.run(['ffmpeg','-v','error','-y','-i',x,'-ac','2','-b:a','80k',O+'hum.mp3'])
print(rep); print(sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
