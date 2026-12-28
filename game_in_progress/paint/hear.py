# What a speech recogniser makes of the lines: python3 hear.py file...
import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
def load(p,a=None,b=None):
    c=['ffmpeg','-v','error']+(['-ss',str(a),'-to',str(b)] if a is not None else [])+['-i',p,'-ac','1','-ar','16000','-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32)
M=WhisperModel(sys.argv[1],device='cpu',compute_type='int8')
def hear(x): s,_=M.transcribe(x,beam_size=5,language='en'); return ' '.join(t.text.strip() for t in s)
L=[('play1',.39,3.52),('play2',4.56,10.08),('play3',11.17,14.20),('hit1',14.96,18.61),('hit2',19.27,20.36),('hit3',21.64,24.05),('guard1',24.93,28.45),('guard2',29.10,31.13),('guard3',31.95,35.36)]
if sys.argv[2]=='dry':
    for n,a,b in L: print(n,'|',hear(load('raw/voice/lead1.mp3',max(0,a-.1),b+.2)))
else:
    for p in sys.argv[2:]: print(p.split('/')[-1],'|',hear(load(p)))
