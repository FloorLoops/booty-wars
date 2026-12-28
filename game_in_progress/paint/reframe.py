"""The cutter saw some pictures before they were re-framed. Bring its masks to the finished framing, once each. python3 paint/reframe.py"""
import cv2,json,glob,os,hashlib
R='/home/claude/booty/'; F=json.load(open(R+'paint/reframed.json')); P=R+'raw/jobs/_reframed.json'; D=json.load(open(P)) if os.path.exists(P) else {}
for i,(x,y,s) in F.items():
    for f in sorted(glob.glob(R+f'raw/jobs/cut-{i}-*masks*.png')+glob.glob(R+f'raw/jobs/front-{i}-*masks*.png')):
        n=os.path.basename(f)
        if n in D: continue
        m=cv2.imread(f,0); h,w=m.shape; c=m[round(h*y):round(h*y)+round(h*s),round(w*x):round(w*x)+round(w*s)]; cv2.imwrite(f,cv2.resize(c,(w,h),interpolation=cv2.INTER_LINEAR)); D[n]=1; print('re-framed',n)
json.dump(D,open(P,'w'))
