"""Her idle. A video painter gave us motion; the painting itself gives us every line.
For each frame: where did each spot of the painting go? The painting is carried there at full sharpness; only what truly changes shape (hair, gauze, sky, flame, orb) is taken from the video.
python3 paint/film.py <id> <video> [the picture the video was made from, in raw/combo]   -> raw/film/<id>/%04d.jpg, raw/film/<id>.npz (the drift, for the page)"""
import cv2,numpy as np,sys,os,glob
R='/home/claude/booty/'; i,v=sys.argv[1:3]; W,H=1152,1536; w,h=576,768
out=R+f'raw/film/{i}/'; os.makedirs(out,exist_ok=True); [os.remove(f) for f in glob.glob(out+'*')]
S=cv2.imread(R+f'raw/combo/{i}.png'); still=cv2.resize(S,(W,H),interpolation=cv2.INTER_AREA); BASE=cv2.imread(R+'raw/combo/'+sys.argv[3]+'.png') if len(sys.argv)>3 else S; s=cv2.resize(BASE,(w,h),interpolation=cv2.INTER_AREA); g0=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY)
cap=cv2.VideoCapture(v); F=[]
while True:
    ok,f=cap.read()
    if not ok: break
    F.append(f)
n=len(F); print(i,n,'frames',F[0].shape)
# the video's own colours, brought back to the painting's: one gentle curve per channel from the first and last frames
a=np.concatenate([cv2.resize(F[k],(w,h),interpolation=cv2.INTER_AREA).reshape(-1,3) for k in (0,n-1)]).astype(np.float32); b=np.concatenate([s.reshape(-1,3)]*2).astype(np.float32); L=[]
for c in range(3):
    q=np.linspace(0,100,33); x=np.percentile(a[:,c],q); y=np.percentile(b[:,c],q); x=np.maximum.accumulate(x+np.arange(33)*1e-3); L.append(np.clip(np.interp(np.arange(256),x,y),0,255))
lut=np.dstack(L).astype(np.uint8); print('colour nudge up to',int(np.abs(lut[0].astype(int)-np.arange(256)[:,None]).max()))
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(1); fl=[]; last=None
for k,f in enumerate(F):
    F[k]=cv2.LUT(f,lut); g=cv2.cvtColor(cv2.resize(F[k],(w,h),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY); last=dis.calc(g,g0,last.copy() if last is not None else None); fl.append(last.copy()) # video(x) = painting(x + flow)
fl=np.stack(fl); ends=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/5.); fl*=ends[:,None,None,None]
# steady over time, smooth over the body
k5=np.array([1,4,6,4,1],np.float32)/16; pad=np.concatenate([fl[:1]*0,fl[:1]*0,fl,fl[:1]*0,fl[:1]*0]); fl=sum(k5[j]*pad[j:j+n] for j in range(5)); del pad
for k in range(n): fl[k]=cv2.GaussianBlur(cv2.medianBlur(fl[k].astype(np.float32),5),(0,0),4)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
# where the carried painting does not match the video, the thing itself has changed: use the video there
err=np.zeros((h,w),np.float32)
for k in range(0,n,3):
    c=cv2.remap(s,xx+fl[k][...,0],yy+fl[k][...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); f=cv2.resize(F[k],(w,h),interpolation=cv2.INTER_AREA); d=cv2.GaussianBlur(cv2.absdiff(c,f).max(2).astype(np.float32),(0,0),2.2); err=np.maximum(err*.985,d)
keepf=R+f'paint/film_{i}.png'; hand=cv2.imread(keepf,0) if os.path.exists(keepf) else None # white: always the painting, black: always the video, grey: decide
use=1-np.clip((err-15)/17,0,1)
if hand is not None: hd=cv2.resize(hand,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255; t=np.clip(np.abs(hd-.5)*2,0,1); use=use*(1-t)+(hd>.5)*t
use=cv2.morphologyEx((use*255).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))).astype(np.float32)/255; use=cv2.GaussianBlur(use,(0,0),3.5); print('painting kept over %.0f%% of the picture'%(use.mean()*100)); cv2.imwrite(f'/tmp/cmp/film_use_{i}.png',(use*255).astype(np.uint8))
U=cv2.resize(use,(W,H),interpolation=cv2.INTER_CUBIC)[...,None]; YY,XX=np.mgrid[0:H,0:W].astype(np.float32); q=W/w
for k in range(n):
    f=cv2.resize(fl[k],(W,H),interpolation=cv2.INTER_CUBIC)*q; c=cv2.remap(still,XX+f[...,0],YY+f[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE); z=cv2.resize(F[k],(W,H),interpolation=cv2.INTER_AREA if F[k].shape[1]>W else cv2.INTER_CUBIC)
    if F[k].shape[1]<W: z=cv2.addWeighted(z,1.35,cv2.GaussianBlur(z,(0,0),1.6),-.35,0)
    e=ends[k]; m=1-(1-U)*e; cv2.imwrite(out+f'{k:04d}.jpg',np.clip(c*m+z*(1-m)+.5,0,255).astype(np.uint8),[1,96])
# the drift, for the page: how far each spot of the painting has gone, on a small grid
gw,gh=24,32; D=np.zeros((n,gh,gw,2),np.float32)
for k in range(n):
    f=fl[k]; bx,by=xx,yy
    for _ in range(4): r=cv2.remap(f,bx,by,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); bx,by=xx-r[...,0],yy-r[...,1] # where is the spot that belongs at (xx,yy)?
    d=np.dstack([bx-xx,by-yy])/w; d=cv2.GaussianBlur(d,(0,0),9); gy=((np.arange(gh)+.5)/gh*h).astype(int); gx=((np.arange(gw)+.5)/gw*w).astype(int); D[k]=d[np.ix_(gy,gx)]
np.savez_compressed(R+f'raw/film/{i}.npz',d=D,use=use); print('drift up to',np.abs(D).max().round(4))
