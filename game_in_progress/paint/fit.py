# From the outlines the finder saw to game/zones.js. Run after trace.py: python3 paint/fit.py [ids for a picture...]
import json,sys,os,math
import numpy as np, cv2
sys.path.insert(0,'/home/claude/booty/paint')
from trace import Z,R as ROOT
KIND={'c':0,'t':1,'d':2,'p':3,'b':4,'c!':0,'b!':4,'t!':1,'d!':2}; B36='0123456789abcdefghijklmnopqrstuvwxyz'; DIRS=24
def ell(shape,B,k=1.0):
    h,w=shape; Y,X=np.mgrid[0:h,0:w].astype(np.float32); cx,cy=(B[0]+B[2])/2,(B[1]+B[3])/2; rx,ry=(B[2]-B[0])/2*k,(B[3]-B[1])/2*k; return ((X-cx)/rx)**2+((Y-cy)/ry)**2
def clean(m,E):
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); n,l=cv2.connectedComponents(m)
    if n<2: return m>0
    best=max(range(1,n),key=lambda q:((l==q)&E).sum()); m=(l==best).astype(np.uint8); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); o=np.zeros_like(m); cv2.drawContours(o,cs,-1,1,-1); return o>0
def pieces(i):
    """the true outline of every piece, as masks inside the box [x0,y0,x1,y1] of the painting"""
    mat,feel,zs,w,h=Z[i]; d=np.load(ROOT+'paint/masks/%s.npz'%i); x0,y0,x1,y1=[int(v) for v in d['box']]; W,H=x1-x0,y1-y0
    up=lambda m:cv2.GaussianBlur(cv2.resize(m.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),1.6)>0
    boxes=[[B[0]-x0,B[1]-y0,B[2]-x0,B[3]-y0] for _,_,B in zs]; Es=[ell((H,W),B) for B in boxes]; ins=[e<1 for e in Es]
    bodies=[up(m) for m in d['body']]; cov=[np.mean([(b&e).sum()/max(1,e.sum()) for e in ins])-.25*max(0,b.mean()-.72)/.28 for b in bodies]; body=bodies[int(np.argmax(cov))]
    if max(cov)<.6: body=np.any(ins,0)
    M=[];src=[]
    for q,(k,_,_) in enumerate(zs):
        E=ins[q]; wide=Es[q]<(1.5 if k[0] in 'cb' else 1.42); best=(0,None)
        for c in range(3):
            m=up(d['zones'][q][c])&wide; iou=(m&E).sum()/max(1,(m|E).sum()); 
            if iou>best[0]: best=(iou,m)
        if k.endswith('!'): m=E.copy(); src.append(1)
        elif best[0]>.56: m=clean(best[1],E); src.append(round(float(best[0]),2))
        else: b=(E&body); m=clean(b,E) if b.sum()>.6*E.sum() else E; src.append(0)
        m=m|((Es[q]<.3)&(body|(k=='p')))
        if k!='p' and (body&E).sum()>.7*E.sum(): m=m&(cv2.dilate(body.astype(np.uint8),np.ones((5,5),np.uint8))>0)
        if k in 'cb' and m.any(): # cheeks are round: close a notch cut by a strap or a spark, unless something big stands in front
            cs,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); hl=np.zeros(m.shape,np.uint8); cv2.fillConvexPoly(hl,cv2.convexHull(np.concatenate(cs)),1)
            if hl.sum()<1.16*m.sum(): m=(hl>0)&(m|body)
        M.append(m)
    cheeks=[q for q,z in enumerate(zs) if z[0][0] in 'cb']
    for a in cheeks:
        for b in cheeks:
            if a<b: both=M[a]&M[b]; nearer=Es[a]<=Es[b]; M[b]&=~(both&nearer); M[a]&=~(both&~nearer)
    for q,z in enumerate(zs):
        if z[0] in 'td':
            for a in cheeks: M[q]&=~M[a]
        if z[0]=='p':
            for a in range(len(zs)):
                if a!=q and zs[a][0]!='p': M[a]&=~M[q]
    for q in range(len(zs)):
        if M[q].sum()<.3*ins[q].sum(): M[q]=ins[q]; src[q]=-1
        else: M[q]=clean(M[q],ins[q])
    return mat,feel,zs,w,h,M,body,Es,boxes,cheeks,src,(x0,y0,x1,y1)
def fit(i,note=None):
    mat,feel,zs,w,h,M,body,Es,boxes,cheeks,src,(x0,y0,x1,y1)=pieces(i); W,H=x1-x0,y1-y0
    names=[x.strip() for x in mat.split('/')]; out=[]
    for q,(k,mm,B0) in enumerate(zs):
        m=M[q]; ys,xs=np.nonzero(m); cx,cy=xs.mean(),ys.mean(); B=boxes[q]
        if not m[int(cy),int(cx)]: cx,cy=(B[0]+B[2])/2,(B[1]+B[3])/2
        R=math.sqrt(m.sum()/math.pi); rs=[]
        for a in range(DIRS):
            c,s=math.cos(a*math.tau/DIRS),math.sin(a*math.tau/DIRS); last=0;gap=0;r=0
            while r<R*1.95:
                X,Y=int(round(cx+c*r)),int(round(cy+s*r))
                if 0<=X<W and 0<=Y<H and m[Y,X]: last=r;gap=0
                else:
                    gap+=1
                    if gap>max(4,.05*R): break
                r+=1
            rs.append(max(last,.3*R))
        sm=[(rs[a-1]+2*rs[a]+rs[(a+1)%DIRS])/4 for a in range(DIRS)]; edges=''
        own=[]
        if k in 'tdp':
            tx,ty=cx,(ys.min() if k!='p' else ys.max()); cand=[]
            for a in cheeks:
                bx=boxes[a]; ax,ay=(bx[0]+bx[2])/2,(bx[1]+bx[3])/2; cand.append((math.hypot((ax-tx)*1.2,(ay-ty)*(1 if ay<ty+4 else 1.6)),a))
            cand.sort(); own=[cand[0][1]]
            if k=='d':
                own=[a for _,a in cand if min(B[2],boxes[a][2])-max(B[0],boxes[a][0])>.35*(boxes[a][2]-boxes[a][0]) and abs(B[1]-boxes[a][3])<.9*(boxes[a][3]-boxes[a][1])/2+20] or own
        for a in range(DIRS):
            c,s=math.cos(a*math.tau/DIRS),math.sin(a*math.tau/DIRS); v=[]
            for f in (.09,.17,.26):
                r=sm[a]+max(3,f*R); X,Y=int(round(cx+c*r)),int(round(cy+s*r)); t=1
                if not(0<=X<W and 0<=Y<H): t=2
                else:
                    hit=[j for j in range(len(zs)) if j!=q and M[j][Y,X]]
                    if hit:
                        j=hit[0]; kj=zs[j][0]
                        t=0 if (k[0] in 'cb')==(kj[0] in 'cb') else 2
                        if kj=='p' or k=='p': t=3
                    elif body[Y,X]: t=2 if s>.35 and k!='p' else 3
                v.append(t)
            edges+=str(max(set(v),key=lambda t:(v.count(t),t==v[0])))
        z=[KIND[k],mm or (names[-1] if k[0] in 'td' and len(names)>1 else names[0]),round((cx+x0)/w,4),round((cy+y0)/h,4),round(R/w,4),own,''.join(B36[min(35,max(4,round(r/R*18)))] for r in sm),edges]; out.append(z)
    t=feel.split(); o={'f':[float(t[0]),float(t[1]),float(t[2])]}
    for fl in t[3:]: o[fl]=1.2 if fl=='firm' else 1
    o['z']=out
    if note is not None: note[i]=src
    return o
def draw(ids,F,name,cols=6,cell=316):
    o=[]
    for i in ids:
        im=cv2.imread(ROOT+'site/art/%s.webp'%i); h,w=im.shape[:2]; f=F[i]; c=[(255,255,0),(255,64,255),(0,230,255),(80,255,80),(255,160,60),(90,90,255),(230,230,230),(120,255,200)]
        L=[];ov=im.copy()
        for q,z in enumerate(f['z']):
            P=[]; 
            for a in range(DIRS*3): 
                u=a/3; j=int(u)%DIRS; b=u-int(u); r=(int(z[6][j],36)*(1-b)+int(z[6][(j+1)%DIRS],36)*b)/18*z[4]*w; t=u*math.tau/DIRS; P.append([z[2]*w+math.cos(t)*r,z[3]*h+math.sin(t)*r])
            P=np.array(P); L.append(P); cv2.fillPoly(ov,[P.astype(np.int32)],c[q%8])
        im=cv2.addWeighted(im,.76,ov,.24,0); A=np.concatenate(L); a0,b0=A.min(0); a1,b1=A.max(0); s=max(a1-a0,b1-b0)*1.12; X=(a0+a1)/2-s/2; Y=(b0+b1)/2-s/2
        T=np.float32([[cell/s,0,-X*cell/s],[0,cell/s,-Y*cell/s]]); v=cv2.warpAffine(im,T,(cell-2,cell-2),flags=cv2.INTER_AREA)
        ec=[(0,0,255),(255,255,255),(0,255,0),(0,200,255)]
        for q,z in enumerate(f['z']):
            P=(L[q]-[X,Y])*cell/s
            for a in range(DIRS*3): cv2.line(v,tuple(P[a].astype(int)),tuple(P[(a+1)%len(P)].astype(int)),ec[int(z[7][round(a/3)%DIRS])],2,cv2.LINE_AA)
        cv2.putText(v,i,(5,18),0,.55,(0,0,0),4,cv2.LINE_AA); cv2.putText(v,i,(5,18),0,.55,(255,255,255),1,cv2.LINE_AA); cv2.putText(v,'/'.join(dict.fromkeys(z[1] for z in f['z'])),(5,cell-10),0,.45,(0,0,0),4,cv2.LINE_AA); cv2.putText(v,'/'.join(dict.fromkeys(z[1] for z in f['z'])),(5,cell-10),0,.45,(255,255,255),1,cv2.LINE_AA)
        o.append(np.pad(v,((0,2),(0,2),(0,0))))
    while len(o)%cols: o.append(np.zeros_like(o[0]))
    cv2.imwrite(name,np.concatenate([np.concatenate(o[q:q+cols],1) for q in range(0,len(o),cols)],0),[1,84])
if __name__=='__main__':
    have=[i for i in Z if os.path.exists(ROOT+'paint/masks/%s.npz'%i)]; ids=[a for a in sys.argv[1:] if a in Z] or have; note={}
    F={i:fit(i,note) for i in ids}
    json.dump(F,open('/tmp/flesh_part.json' if sys.argv[1:] else ROOT+'paint/flesh.json','w'))
    weak=[(i,note[i]) for i in ids if min(note[i])<=0]; print(len(F),'fitted; fell back somewhere:',len(weak)); print(' '.join('%s%s'%(i,n) for i,n in weak)[:3000])
    if sys.argv[1:]: draw(ids,F,ROOT+'sheets/fit.jpg')
    else:
        for q in range(0,len(ids),24): draw(ids[q:q+24],F,ROOT+'sheets/fit%d.jpg'%(q//24))
