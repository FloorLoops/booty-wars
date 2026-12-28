# Strixa's own border: the painted frame (raw/strixa/frame1.png) cut up and laid out again, slimmer, for a 5:7 card
from PIL import Image, ImageChops, ImageFilter
import numpy as np
R='/home/claude/booty/'; F=np.array(Image.open(R+'raw/strixa/frame1.png').convert('RGBA')).astype(np.float32)/255; F[...,:3]*=F[...,3:]   # premultiplied
S=0.56; W,H=1200,1680
def rs(a,w,h): return np.stack([np.array(Image.fromarray(a[...,c]).resize((w,h),Image.LANCZOS)) for c in range(4)],-1).clip(0,1)
O=np.zeros((H,W//2,4),np.float32)
def put(a,x,y): h,w=a.shape[:2]; O[y:y+h,x:x+w]=a
# left side: corner, three rounds of the moon, corner
y0,y1=410,1098; top=round(y0*S); bot=round((1400-y1)*S); mid=H-top-bot; n=3; ux=168
unit=F[y0:y1,:ux].copy(); k=16
nxt=F[y1:y1+k,:ux]; pre=F[y0:y0+k,:ux]; f=np.linspace(0,1,k)[:,None,None]
soft=unit.copy(); soft[:k]=F[y1:y1+k,:ux]*(1-f)+unit[:k]*f     # each round begins by melting out of the one before it
strip=np.concatenate([unit]+[soft]*(n-1),0); put(rs(strip,round(ux*S),mid),0,top)
# top bar: corner to x=283, then a straight run, then the crowned moon
cx=283; c=rs(F[0:y0,:cx],round(cx*S),top); 
def bar(col,x,y,w): O[y:y+col.shape[0],x:x+w]=col[:,None,:]
hb=150; colT=rs(F[0:hb,cx-1:cx+1],2,round(hb*S))[:,0]; m0=rs(F[0:hb,cx:500],round((500-cx)*S),round(hb*S)); bar(colT,round(cx*S),0,W//2-round(cx*S)); put(m0,W//2-m0.shape[1],0); put(c,0,0)
# bottom bar: talons to x=372, a straight run with its stars taken out, then the crescent
bx=372; yb=1250; col=F[yb:1400,bx-1:bx+1].mean(1).copy(); col[35:112]=[.028,.03,.052,1]; colB=rs(np.repeat(col[:,None],2,1),2,round(150*S))[:,0]; hB=colB.shape[0]; bar(colB,round(bx*S),H-hB,W//2-round(bx*S)); m1=rs(F[yb:1400,bx:500],round((500-bx)*S),hB); put(m1,W//2-m1.shape[1],H-hB); c2=rs(F[y1:1400,:bx],round(bx*S),bot); 
keep=O[H-bot:H,:round(ux*S)].copy(); put(c2,0,H-bot)
# jewels along the straight runs: patches of the painting on black, laid in by their brighter pixel
def jewel(x,y,w,h,px,py,s):
    a=rs(F[y:y+h,x:x+w],round(w*s),round(h*s)); a[...,3]=1; hh,ww=a.shape[:2]; e=np.minimum(np.minimum(np.arange(ww)[None,:],np.arange(ww)[::-1][None,:]),np.minimum(np.arange(hh)[:,None],np.arange(hh)[::-1][:,None]))/4; a[...,:3]*=np.clip(e,0,1)[...,None]
    X=round(px-ww/2); Y=round(py-hh/2); O[Y:Y+hh,X:X+ww,:3]=np.maximum(O[Y:Y+hh,X:X+ww,:3],a[...,:3])
t0,t1=round(cx*S),W//2-m0.shape[1]; b0,b1=round(bx*S),W//2-m1.shape[1]; ty=round(90*S); by=H-round((1400-1320)*S)
sap=(252,1286,56,56); cons=(306,1274,80,72); star=(370,1318,48,48); pearl=(386,1278,28,28); full=(42,712,104,104); half=(66,860,72,92); cres=(48,436,88,96)
run=t1-t0
for q,(j,s) in enumerate([(star,.62),(cres,.44),(pearl,.6),(half,.46),(star,.62),(full,.44),(star,.62),(sap,.62)]): jewel(*j,t0+run*(q+.5)/8,ty,s)
run=b1-b0
for q,(j,s) in enumerate([(star,.66),(sap,.66),(cons,.66),(full,.5),(pearl,.7),(cons,.66)]): jewel(*j,b0+run*(q+.5)/6,by,s)
A=np.concatenate([O,O[:,::-1]],1); a=A[...,3:]; rgb=np.where(a>1e-3,A[...,:3]/np.maximum(a,1e-3),0); im=Image.fromarray((np.concatenate([rgb,a],-1).clip(0,1)*255).astype(np.uint8),'RGBA')
im.save(R+'raw/frame_m.png'); im.resize((1000,1400),Image.LANCZOS).save(R+'site/art/frame-m.webp','WEBP',quality=86,method=5); im.resize((360,504),Image.LANCZOS).save(R+'site/art/s/frame-m.webp','WEBP',quality=80,method=5)
al=np.array(im)[:,:,3]; m=W//2; l=m
while al[H//2,l]<20: l-=1
t=H//2
while al[t,300]<20: t-=1
b=H//2
while al[b,300]<20: b+=1
print('window: left %.2f%% of width, top %.2f, bottom %.2f (same unit)'%(100*l/W,100*t/W,100*(H-b)/W))
