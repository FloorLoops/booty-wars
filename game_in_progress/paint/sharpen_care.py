# second pass: where the fast network drifted from the painting (chainmail, wicker, scales, rock) use the careful one, and give every card back its exact colours
import sys,os,time; sys.path.insert(0,'/home/claude/booty/paint')
import sharpen as S, cv2, numpy as np
from multiprocessing import Process
R='/home/claude/booty/'; T=128; P=12; LO,HI=9.,15.
ALL=[f'{t}{n:02d}' for n in range(1,31) for t in ['pe','bu','pi','st','ma','gr'] if f'{t}{n:02d}'!='st16']
def drift(a,b): h,w=a.shape[:2]; return cv2.GaussianBlur(cv2.absdiff(a,cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA)).max(2).astype(np.float32),(0,0),4)
def patches(e):
    # wide areas of broken texture, and the neighbours that share it
    h,w=e.shape; f={(x,y):[float((e[y:y+T,x:x+T]>q).mean()) for q in (13,15,17)] for y in range(0,h,T) for x in range(0,w,T)}; L={k for k,v in f.items() if v[2]>.05 or v[1]>.10}
    for _ in range(2): L|={(x+dx,y+dy) for x,y in L for dx in (-T,0,T) for dy in (-T,0,T) if (x+dx,y+dy) in f and f[(x+dx,y+dy)][0]>.10}
    return sorted(L)
def colour(a,o):
    h,w=a.shape[:2]; d=a.astype(np.float32)-cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32); d=cv2.resize(cv2.GaussianBlur(d,(0,0),7),(2*w,2*h),interpolation=cv2.INTER_LINEAR); return np.clip(o.astype(np.float32)+d+.5,0,255).astype(np.uint8)
def run(k,ids):
    cv2.setNumThreads(1); net=S.load('realesrgan-x4plus',1)
    for i in ids:
        t=time.time(); a=cv2.imread(R+f'raw/{i}.png'); b=colour(a,cv2.imread(R+f'raw/hi_fast/{i}.png')); h,w=a.shape[:2]; e=drift(a,b); L=patches(e); o=b
        if L:
            c=cv2.resize(a,(2*w,2*h),interpolation=cv2.INTER_LANCZOS4); A=cv2.copyMakeBorder(a,P,P,P,P,cv2.BORDER_REFLECT_101)
            for x,y in L:
                ww,hh=min(T,w-x),min(T,h-y); s=S.up(net,A[y:y+hh+2*P,x:x+ww+2*P],4,tile=512,pad=0); s=cv2.resize(s,(2*(ww+2*P),2*(hh+2*P)),interpolation=cv2.INTER_AREA); c[2*y:2*(y+hh),2*x:2*(x+ww)]=s[2*P:2*(P+hh),2*P:2*(P+ww)]
            z=np.zeros((h,w),np.float32); [z.__setitem__((slice(y,y+T),slice(x,x+T)),1.) for x,y in L]; m=cv2.GaussianBlur(np.clip((e-LO)/(HI-LO),0,1),(0,0),3)*cv2.GaussianBlur(cv2.erode(z,np.ones((9,9),np.uint8)),(0,0),4); m=cv2.resize(m,(2*w,2*h),interpolation=cv2.INTER_LINEAR)[...,None]; o=(b*(1-m)+c*m+.5).clip(0,255).astype(np.uint8)
        o=colour(a,o); cv2.imwrite(R+f'raw/hi/.{i}.png',o,[cv2.IMWRITE_PNG_COMPRESSION,1]); os.replace(R+f'raw/hi/.{i}.png',R+f'raw/hi/{i}.png'); cv2.imwrite(f'/tmp/hi/art/{i}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,86]); print(i,len(L),round(time.time()-t,1),flush=True)
if __name__=='__main__':
    n={i:len(patches(drift(a,colour(a,cv2.imread(R+f'raw/hi_fast/{i}.png'))))) for i in ALL for a in [cv2.imread(R+f'raw/{i}.png')]}; print('patches',sum(n.values()),'on',sum(v>0 for v in n.values()),'cards',flush=True)
    A=[[],[]]; s=[0,0]
    for i in sorted(ALL,key=lambda i:-n[i]): k=s.index(min(s)); A[k].append(i); s[k]+=n[i]*4.5+1.6
    p=[Process(target=run,args=(k,A[k])) for k in (0,1)]; [x.start() for x in p]; [x.join() for x in p]; print('done',flush=True)
