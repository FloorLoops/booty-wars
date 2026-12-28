"""second batch: the scene from one painter, the body from the other, joined where they differ.  python3 paint/combo_b2.py ids..."""
import sys,os; sys.path.insert(0,'/home/claude/booty/paint'); import splice as P, cv2, numpy as np
R='/home/claude/booty/raw/'
# id: (scene, body or None, box the body lies in: x0 y0 x1 y1 as fractions)
JOB={ 'pe17':('deck-pe17-gpt26','deck-pe17-sd55',(.28,.36,.98,.82)),'pi17':('deck-pi17-gpt26','deck-pi17-sd55',(.24,.28,.72,.56)),'pe12':('deck-pe12-gpt26','deck-pe12-sd55',(.28,.26,.66,.80)),'pe14':('deck-pe14-gpt26','deck-pe14-sd55',(.20,.27,.80,.62)),
 'pi12':('crop-pi12','deck-pi12-sd55',(.10,.06,.72,.42)),'st30':('crop-st30','deck-st30-sd55',(.22,.44,.80,.66)),'pe03':('deck-pe03-gpt26','deck-pe03-sd55',(.20,.24,.62,.66)),'gr13':('deck-gr13-gpt26','deck-gr13-sd55',(.24,.46,.80,.84)),
 **{k:(f'deck-{k}-gpt26',None,None) for k in 'bu17 st17 ma17 bu12 bu14 pi14 pi28 st12 st14 ma12 ma30 gr12 gr14 gr30 pe13 bu03 bu13 pi03 ma03'.split()},
 'pe29':('deck-pe29-shorts-gpt26',None,None),'bu30':('crop-bu30',None,None),'ma14':('deck-ma14-b-gpt26',None,None),'pi13':('crop-pi13',None,None),'st03':('crop-st03',None,None),'st13':('crop-st13',None,None),'gr17':('deck-gr17-shorts-gpt26',None,None),'gr03':('deck-gr03-shorts-gpt26',None,None),'gr29':('deck-gr29-kilt-gpt26',None,None),'ma13':('deck-ma13-dry-joined',None,None)}
CROP={'gr29':(.17,.0,.70),'ma13':(.08,.06,.80)}
def differ(g,s,box):
    H,W=g.shape[:2]; k=W/600; f=lambda im: cv2.GaussianBlur(cv2.resize(im,(600,round(H/k)),interpolation=cv2.INTER_AREA),(0,0),1.5).astype(np.float32); d=np.abs(f(g)-f(s)).max(2); d=cv2.GaussianBlur(d,(0,0),2.5); m=(d>11).astype(np.uint8)
    x0,y0,x1,y1=box; b=np.zeros_like(m); b[int(y0*m.shape[0]):int(y1*m.shape[0]),int(x0*600):int(x1*600)]=1; m&=b; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25))); n,l,st,_=cv2.connectedComponentsWithStats(m)
    if n<2: return None
    keep=[i for i in range(1,n) if st[i,4]>.06*st[1:,4].max()]; m=np.isin(l,keep).astype(np.uint8); c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); o=np.zeros_like(m); cv2.drawContours(o,c,-1,1,-1); o=cv2.dilate(o,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); o&=cv2.dilate(b,np.ones((5,5),np.uint8)); return cv2.GaussianBlur(cv2.resize(o*255,(W,H),interpolation=cv2.INTER_LINEAR),(0,0),k*1.6)
if __name__=='__main__':
    os.makedirs(R+'combo',exist_ok=True)
    for i in sys.argv[1:]:
        a,b,box=JOB[i]
        if not os.path.exists(R+f'fal/{a}.png'): print('waiting for',a); continue
        g=cv2.imread(R+f'fal/{a}.png'); wide=g.shape[1]>g.shape[0]; P.W=3200 if wide else 2448; H=2560 if wide else 3264
        if i in CROP: x,y,s=CROP[i]; h,w=g.shape[:2]; g=g[round(h*y):round(h*y)+round(h*s),round(w*x):round(w*x)+round(w*s)]
        g=cv2.resize(g,(P.W,H),interpolation=cv2.INTER_LANCZOS4 if g.shape[1]<P.W else cv2.INTER_AREA) if g.shape[:2]!=(H,P.W) else g; share=0
        if b:
            s=P.load(b,H); m=differ(g,s,box)
            if m is None: print(i,'no difference found')
            else: share=float((m>127).mean()); g=P.splice(g,[(s,m,{'move':14})])
        cv2.imwrite(R+f'combo/{i}.png',g,[cv2.IMWRITE_PNG_COMPRESSION,2]); print(i,g.shape[1],g.shape[0],f'body {share*100:.0f}%' if b else 'scene',flush=True)
