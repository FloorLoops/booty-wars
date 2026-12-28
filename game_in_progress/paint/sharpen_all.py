# every painting except Strixa's: twice the pixels each way, lossless master in raw/hi, WebP for the game in /tmp/hi/art
import sys,os,time; sys.path.insert(0,'/home/claude/booty/paint')
import sharpen as S, cv2
from multiprocessing import Process
R='/home/claude/booty/'; ALL=[f'{t}{n:02d}' for n in range(1,31) for t in ['pe','bu','pi','st','ma','gr']]
def run(k):
    cv2.setNumThreads(1); net=S.load('realesr-animevideov3-x2',1)
    for i in ALL[k::2]:
        if os.path.exists(R+f'raw/hi/{i}.png'): continue
        t=time.time(); im=cv2.imread(R+f'raw/{i}.png'); o=S.up(net,im,2)
        cv2.imwrite(R+f'raw/hi/.{i}.png',o,[cv2.IMWRITE_PNG_COMPRESSION,1]); os.rename(R+f'raw/hi/.{i}.png',R+f'raw/hi/{i}.png')
        cv2.imwrite(f'/tmp/hi/art/{i}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,86]); print(i,o.shape[1],o.shape[0],round(time.time()-t,1),flush=True)
if __name__=='__main__':
    p=[Process(target=run,args=(k,)) for k in (0,1)]; [x.start() for x in p]; [x.join() for x in p]; print('done',flush=True)
