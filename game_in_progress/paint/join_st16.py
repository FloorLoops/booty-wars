# Chalybeth: GPT Image 2.6 from the waist up and all round her, Nano Banana 3 from the belt down. Same frame, colours matched, join sent along the quietest pixels.
import sys; sys.path.insert(0,'/home/claude/booty/paint')
import cv2, numpy as np, sharpen as S
G=cv2.imread('raw/try/st16_gpt26.png'); N0=cv2.imread('raw/try/st16_nb3.png'); H,W=G.shape[:2]; NW,NH=N0.shape[1],N0.shape[0]
A=np.float64([[.9993,0,.7518],[-.0001,1.0001,-.017]])                                   # measured earlier: Nano Banana, shrunk to this frame, onto GPT
k=NW/W; up=S.up(S.load('realesr-animevideov3-x2'),N0,2)                                  # crisper lines first, then down to this frame
M=A@np.vstack([np.diag([1/(2*k),1/(2*k)]) @ np.eye(2,3),[0,0,1]]); M[:,2]+=0
pre=cv2.resize(up,(W,H),interpolation=cv2.INTER_AREA); N=cv2.warpAffine(pre,A,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
L=[(692,622),(664,640),(640,655),(600,690),(585,720),(555,750),(512,800),(511,830),(503,855),(490,900),(486,950),(487,1000),(494,1050),(508,1100),(528,1150),(531,1200),(552,1250),(566,1300),(570,1330),(572,1350),(577,1400),(567,1450),(558,1500),(556,1550),(561,1600),(568,1650),(580,1700),(594,1750),(606,1800),(620,1850),(625,1900),(620,1950),(619,2000),(625,2060)]
Rr=[(940,612),(960,650),(985,690),(1013,740),(1040,785),(1051,830),(1060,856),(1053,900),(1052,950),(1051,1000),(1045,1050),(1036,1100),(1034,1125),(1028,1150),(1012,1200),(998,1250),(984,1300),(985,1350),(990,1400),(1000,1450),(1010,1500),(1017,1550),(1017,1600),(1015,1650),(1008,1700),(1000,1750),(995,1800),(1008,1850),(1006,1900),(1013,1950),(1024,2000),(1036,2060)]
T=[(720,619),(750,622),(785,628),(820,612),(850,601),(880,598),(910,601)]
P=np.float32(L[::-1]+T+Rr)                                                               # from the left foot up, over the waist, down to the right foot
# colour: learn Nano Banana -> GPT from everything outside the body, on blurred copies
out=np.ones((H,W),np.uint8); cv2.fillPoly(out,[P.astype(np.int32)],0); out=cv2.erode(out,np.ones((61,61),np.uint8)); s=8
g=cv2.resize(cv2.GaussianBlur(G,(0,0),5),(W//s,H//s),interpolation=cv2.INTER_AREA).reshape(-1,3)/255.; n=cv2.resize(cv2.GaussianBlur(N,(0,0),5),(W//s,H//s),interpolation=cv2.INTER_AREA).reshape(-1,3)/255.; o=cv2.resize(out,(W//s,H//s),interpolation=cv2.INTER_NEAREST).ravel()>0
f=lambda x: np.stack([np.ones(len(x)),*x.T,*(x.T**2),x[:,0]*x[:,1],x[:,0]*x[:,2],x[:,1]*x[:,2]],1)
X,Y=f(n[o]),g[o]; C=np.linalg.solve(X.T@X+1e-2*len(X)/100*np.eye(10),X.T@Y+1e-2*len(X)/100*np.eye(10)[:,1:4])
print('colour gap before/after',np.abs(n[o]-g[o]).mean().round(4),np.abs(X@C-g[o]).mean().round(4))
Nc=np.clip(f(N.reshape(-1,3)/255.)@C*255,0,255).reshape(H,W,3).astype(np.float32); Gf=G.astype(np.float32)
# the join: shortest path round the body, 3 to 21 px outside its outline
d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; t=np.arange(0,d[-1],1.); pts=np.stack([np.interp(t,d,P[:,i]) for i in (0,1)],1).astype(np.float32); pts=np.stack([cv2.GaussianBlur(pts[:,i:i+1],(1,31),0).ravel() for i in (0,1)],1)
tg=np.gradient(pts,axis=0); nm=np.stack([tg[:,1],-tg[:,0]],1); nm/=np.linalg.norm(nm,axis=1,keepdims=True)+1e-9
c=np.array([780,1300]); 
if ((pts-c)*nm).sum(1).mean()<0: nm=-nm
off=np.arange(3,22,1.); mp=(pts[:,None]+nm[:,None]*off[None,:,None]).astype(np.float32)
D=cv2.GaussianBlur(np.abs(Nc-Gf).sum(2),(0,0),1.2); gr=lambda I: cv2.magnitude(cv2.Sobel(I,cv2.CV_32F,1,0),cv2.Sobel(I,cv2.CV_32F,0,1)); e=cv2.GaussianBlur(gr(cv2.cvtColor(Gf/255,cv2.COLOR_BGR2GRAY))+gr(cv2.cvtColor(Nc/255,cv2.COLOR_BGR2GRAY)),(0,0),1)
cost=cv2.remap(D+60*e,mp[...,0],mp[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); acc=cost.copy(); bk=np.zeros(cost.shape,int)
for i in range(1,len(acc)):
    p=acc[i-1]; c3=np.stack([np.r_[1e9,p[:-1]]+4,p,np.r_[p[1:],1e9]+4]); b=c3.argmin(0); bk[i]=b-1; acc[i]+=c3.min(0)
j=[int(acc[-1].argmin())]
for i in range(len(acc)-1,0,-1): j.append(j[-1]+bk[i][j[-1]])
j=np.array(j[::-1]); seam=mp[np.arange(len(j)),j]; seam=np.vstack([seam,[seam[-1][0],H+40],[seam[0][0],H+40]])
m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(seam*16).astype(np.int32)],255,cv2.LINE_AA,4)
# blend: fine detail switches within a few pixels, broad tone over a wider strip
def pyr(I,n): 
    g=[I]; [g.append(cv2.pyrDown(g[-1])) for _ in range(n)]; return [g[i]-cv2.pyrUp(g[i+1],dstsize=(g[i].shape[1],g[i].shape[0])) for i in range(n)]+[g[-1]]
lv=4; gm=[m.astype(np.float32)/255]; [gm.append(cv2.pyrDown(gm[-1])) for _ in range(lv)]
o=[a*(1-x[...,None])+b*x[...,None] for a,b,x in zip(pyr(Gf,lv),pyr(Nc,lv),gm)]; r=o[-1]
for i in range(lv-1,-1,-1): r=cv2.pyrUp(r,dstsize=(o[i].shape[1],o[i].shape[0]))+o[i]
r=np.clip(r,0,255).astype(np.uint8); cv2.imwrite('raw/try/st16_join.png',r); cv2.imwrite('/tmp/st16_mask.png',m); cv2.imwrite('/tmp/st16_nc.png',Nc.astype(np.uint8))
v=r.copy(); cv2.polylines(v,[np.round(seam).astype(np.int32)],True,(0,255,0),2); q=[cv2.resize(x,(W//2,H//2),interpolation=cv2.INTER_AREA) for x in (G,r,v)]; cv2.imwrite('/tmp/join.jpg',cv2.hconcat(q),[1,90])
