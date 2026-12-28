"""contact sheet: python3 paint/look.py out.jpg height per name name ...   (names in raw/fal or raw/combo)"""
import cv2,sys,os,numpy as np
R='/home/claude/booty/raw/'; out,h,per=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); rows=[]; N=sys.argv[4:]
for a in range(0,len(N),per):
    r=[]
    for n in N[a:a+per]:
        f=next((p for p in (f'{R}fal/{n}.png',f'{R}combo/{n}.png',f'{R}hi/{n}.png') if os.path.exists(p)),None)
        if not f: print('missing',n); continue
        im=cv2.imread(f); im=cv2.resize(im,(round(h*im.shape[1]/im.shape[0]),h),interpolation=cv2.INTER_AREA); t=n.replace('deck-','').replace('-gpt26','').replace('-sd55',' S').replace('-nb3',' N'); cv2.putText(im,t,(6,24),0,.7,(0,0,0),5); cv2.putText(im,t,(6,24),0,.7,(255,255,255),2); r.append(im)
    if r: rows.append(np.hstack(r))
w=max(r.shape[1] for r in rows); cv2.imwrite(out,np.vstack([cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],cv2.BORDER_CONSTANT) for r in rows]),[1,87])
