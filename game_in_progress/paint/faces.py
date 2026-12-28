"""Her faces: python3 paint/faces.py <id>  -> site/art/f/<id>.webp (the faces, 4 across), <id>m.webp (how much of each is laid over the painting), raw/faces/<id>.json"""
import cv2,numpy as np,json,sys,os
R='/home/claude/booty/'; i=sys.argv[1]; C=448; N=['smug','sultry','giggle','gasp','angry','bored','blink','talk']; bx=json.load(open(R+'raw/faces/boxes.json'))[i]; os.makedirs(R+'site/art/f',exist_ok=True)
m=cv2.imread(R+f'raw/combo/{i}.png'); x,y,s=bx; b0=m[y:y+s,x:x+s]; P=1024; b=cv2.resize(b0,(P,P),interpolation=cv2.INTER_CUBIC).astype(np.float32); O=np.zeros((2*C,4*C,3),np.uint8); K=np.zeros((2*112,4*112),np.uint8); info={}
yy,xx=np.mgrid[0:P,0:P].astype(np.float32); g0=cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_BGR2GRAY)
F={n:cv2.resize(cv2.imread(R+f'raw/jobs/face-{i}-{n}-1-images0.png'),(P,P),interpolation=cv2.INTER_AREA).astype(np.float32) for n in N}
D={n:cv2.GaussianBlur(np.abs(F[n]-b).max(2),(0,0),5) for n in N}
hand=json.load(open(R+'raw/faces/areas.json')).get(i) if os.path.exists(R+'raw/faces/areas.json') else None # {'face':[cx,cy,rx,ry,turn],'eyes':[...],'mouth':[...]} in fractions of the box
def oval(q,grow=1.0,edge=.22): cx,cy,rx,ry,a=q; a=np.radians(a); u,v=(xx/P-cx),(yy/P-cy); p,r=u*np.cos(a)+v*np.sin(a),-u*np.sin(a)+v*np.cos(a); d=np.sqrt((p/(rx*grow))**2+(r/(ry*grow))**2); return np.clip((1-d)/edge+.0,0,1)
for k,n in enumerate(N):
    f=F[n]; w=D[n]; ring=(w<9)&(oval(hand['face'],1.25,.02)>0) # what was left alone: match its colours to the painting's
    for c in range(3): f[...,c]=np.clip((f[...,c]-f[...,c][ring].mean())*(b[...,c][ring].std()/max(1,f[...,c][ring].std()))+b[...,c][ring].mean(),0,255)
    a=np.clip((cv2.GaussianBlur(np.abs(f-b).max(2),(0,0),5)-7)/9,0,1).astype(np.float32); a=cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(35,35))); a=cv2.GaussianBlur(a,(0,0),11)*oval(hand['face'])
    if n=='blink': a=np.minimum(a*1.5,1)*np.maximum(oval(hand['eyes'][0],1,.3),oval(hand['eyes'][1],1,.3) if len(hand['eyes'])>1 else 0)
    if n=='talk': a=np.minimum(a*1.5,1)*oval(hand['mouth'],1,.35)
    r,c=divmod(k,4); O[r*C:(r+1)*C,c*C:(c+1)*C]=cv2.resize(f,(C,C),interpolation=cv2.INTER_AREA).astype(np.uint8); K[r*112:(r+1)*112,c*112:(c+1)*112]=cv2.resize((a*255).astype(np.uint8),(112,112),interpolation=cv2.INTER_AREA); info[n]=[k,round(float(a.mean()),3)]
cv2.imwrite(R+f'site/art/f/{i}.webp',O,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite(R+f'site/art/f/{i}m.webp',cv2.merge([K,K,K]),[cv2.IMWRITE_WEBP_QUALITY,92]); H,W=m.shape[:2]
json.dump({'box':[round(x/W,5),round(y/W,5),round(s/W,5)],'n':N},open(R+f'raw/faces/{i}.json','w')); print(i,{n:v[1] for n,v in info.items()},os.path.getsize(R+f'site/art/f/{i}.webp')//1024,'KB')
z=cv2.resize(b,(300,300)); T=[z]
for n in N: k=N.index(n); r,c=divmod(k,4); a=cv2.resize(K[r*112:(r+1)*112,c*112:(c+1)*112],(300,300)).astype(np.float32)[...,None]/255; T.append(z*(1-a)+cv2.resize(O[r*C:(r+1)*C,c*C:(c+1)*C],(300,300),interpolation=cv2.INTER_AREA)*a)
T.append(z*0); cv2.imwrite(f'/tmp/cmp/faces_{i}.jpg',np.vstack([np.hstack(T[:5]),np.hstack(T[5:])]),[1,90])
