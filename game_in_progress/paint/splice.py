"""Join the best parts of several painters' versions of one card.
splice(base, [(other, mask, opts)...]) -> picture. All pictures 2448 wide, uint8 BGR. mask: 0..255, same size.
Each part is nudged to meet the base along its edge (optical flow, fading out inside), matched in colour along the edge, then blended in bands."""
import cv2, numpy as np
W=2448
def load(n, h=None):
    im=cv2.imread(f'/home/claude/booty/raw/fal/{n}.png'); H=h or round(W*im.shape[0]/im.shape[1]); return im if im.shape[1]==W and im.shape[0]==H else cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA if im.shape[1]>W else cv2.INTER_CUBIC)
def poly(shape, pts, feather=0, sub=None):
    H,Wd=shape[:2]; m=np.zeros((H,Wd),np.uint8); P=lambda q: np.int32([[x*Wd,y*H] for x,y in q])
    for q in (pts if isinstance(pts[0][0],(tuple,list)) else [pts]): cv2.fillPoly(m,[P(q)],255,cv2.LINE_AA)
    for q in (sub or []): cv2.fillPoly(m,[P(q)],0,cv2.LINE_AA)
    return cv2.GaussianBlur(m,(0,0),feather) if feather else m
def ell(shape, *es):
    H,Wd=shape[:2]; m=np.zeros((H,Wd),np.uint8)
    for x,y,rx,ry,*a in es: cv2.ellipse(m,(int(x*Wd),int(y*H)),(int(rx*Wd),int(ry*Wd)),a[0] if a else 0,0,360,255,-1,cv2.LINE_AA)
    return m
_dis=None
def flow(a,b,k=2):
    global _dis
    if _dis is None: _dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    g=lambda im: cv2.cvtColor(cv2.resize(im,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
    f=_dis.calc(g(a),g(b),None)*k; return cv2.resize(cv2.GaussianBlur(f,(0,0),6),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_LINEAR)
def bands(a,b,m,n=6):
    """a where m is 255, b where 0; low bands melt over a wide seam, fine ink over a narrow one"""
    a=a.astype(np.float32); b=b.astype(np.float32); m=(m.astype(np.float32)/255)[...,None]; ga,gb,gm=[a],[b],[m]
    for i in range(n): ga.append(cv2.pyrDown(ga[-1])); gb.append(cv2.pyrDown(gb[-1])); x=cv2.pyrDown(gm[-1]); gm.append(x[...,None] if x.ndim==2 else x)
    out=ga[n]*gm[n]+gb[n]*(1-gm[n])
    for i in range(n-1,-1,-1):
        s=(ga[i].shape[1],ga[i].shape[0]); up=lambda x: cv2.pyrUp(x,dstsize=s); la=ga[i]-up(ga[i+1]); lb=gb[i]-up(gb[i+1]); out=up(out)+la*gm[i]+lb*(1-gm[i])
    return np.clip(out,0,255).astype(np.uint8)
def splice(base, parts):
    out=base.copy()
    for other,mask,o in parts:
        o={'reach':90,'move':14,'tone':1.0,'n':5,**(o or {})}; hard=(mask>127).astype(np.uint8); ys,xs=np.where(cv2.dilate(hard,np.ones((3,3)))>0); p=260
        y0,y1,x0,x1=max(0,ys.min()-p),min(out.shape[0],ys.max()+p),max(0,xs.min()-p),min(out.shape[1],xs.max()+p); B=out[y0:y1,x0:x1]; A=other[y0:y1,x0:x1].copy(); M=mask[y0:y1,x0:x1]; Hd=hard[y0:y1,x0:x1]
        ins=cv2.distanceTransform(Hd,cv2.DIST_L2,5); near=np.clip(1-ins/o['reach'],0,1).astype(np.float32); near=near*near*(3-2*near)
        if o['move']:
            f=flow(B,A); l=np.hypot(f[...,0],f[...,1]); k=near*np.clip(1.6-l/o['move'],0,1); k=cv2.GaussianBlur(k,(0,0),9); yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]].astype(np.float32); A=cv2.remap(A,xx+f[...,0]*k,yy+f[...,1]*k,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        if o['tone']:
            La=cv2.cvtColor(A,cv2.COLOR_BGR2LAB).astype(np.float32); Lb=cv2.cvtColor(B,cv2.COLOR_BGR2LAB).astype(np.float32); out_d=cv2.distanceTransform(1-Hd,cv2.DIST_L2,5); ring=((ins<60)&(out_d<60)).astype(np.float32); d=np.clip(Lb-La,-26,26)
            w=cv2.GaussianBlur(ring,(0,0),70)+1e-4; D=np.dstack([cv2.GaussianBlur(d[...,i]*ring,(0,0),70)/w for i in range(3)]); fall=np.clip(1-ins/o.get('deep',500),o.get('floor',0),1).astype(np.float32)[...,None]; A=cv2.cvtColor(np.clip(La+D*o['tone']*fall,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
        out[y0:y1,x0:x1]=bands(A,B,M,o['n'])
    return out
def grid(im,box,out,h=1100,step=.02):
    H,Wd=im.shape[:2]; x0,y0,x1,y1=box; c=im[int(y0*H):int(y1*H),int(x0*Wd):int(x1*Wd)]; s=h/c.shape[0]; c=cv2.resize(c,(int(c.shape[1]*s),h),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    import math
    for ax in (0,1):
        a,b=(x0,x1) if ax==0 else (y0,y1); v=math.ceil(a/step)*step
        while v<b:
            q=int((v-a)/(b-a)*(c.shape[1] if ax==0 else c.shape[0])); col=(255,255,255); p1,p2=((q,0),(q,c.shape[0])) if ax==0 else ((0,q),(c.shape[1],q)); o=c.copy(); cv2.line(o,p1,p2,col,1); c=cv2.addWeighted(o,.35,c,.65,0); t=f'{v:.2f}'[1:]; at=(q+2,12) if ax==0 else (2,q-2); cv2.putText(c,t,at,0,.42,(0,0,0),3); cv2.putText(c,t,at,0,.42,(0,255,255),1); v+=step
    cv2.imwrite(out,c,[1,90])
