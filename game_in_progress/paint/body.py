"""Every painting as a body: which part is flesh, plate or cloth, where it hangs from bone, what is open air, and what stands in front.
python3 paint/body.py ids...   (none: all)
-> site/art/m/<id>.webp   the cut-out. red: what can move. green: what stands in front and never moves. blue: what can move, with the part hidden behind the green
-> site/game/bodies.js    the same body as a net of points for the simulation: 0 open, 1 held by bone, 2.. the pieces of zones.js in their order"""
import sys,os,json,math,glob
import numpy as np, cv2
sys.path.insert(0,'/home/claude/booty/paint')
import fit as FT
from trace import Z,R as ROOT
os.makedirs(ROOT+'site/art/m',exist_ok=True); FL=json.load(open(ROOT+'paint/flesh.json')); B36='0123456789abcdefghijklmnopqrstuvwxyz'
def side(name):
    d={}
    if os.path.exists(ROOT+'paint/'+name):
        for l in open(ROOT+'paint/'+name):
            l=l.split('#')[0].strip()
            if '|' in l: a,b=l.split('|',1); d[a.strip()]=b.strip()
    return d
def guided(I,p,r,eps):
    b=lambda x: cv2.boxFilter(x,-1,(2*r+1,2*r+1)); I=I.astype(np.float32)/255; p=p.astype(np.float32); mI,mp=b(I),b(p); a=(b(I*p)-mI*mp)/(b(I*I)-mI*mI+eps); c=mp-a*mI; return b(a)*I+b(c)
def cut(i,w,h,kind):
    """masks from the cutter in raw/jobs: cut-<id>-<n>-masks*.png, front-<id>-..."""
    out=None
    for f in sorted(glob.glob(ROOT+f'raw/jobs/{kind}-{i}-*masks*.png')):
        m=cv2.imread(f,0)
        if m is None: continue
        m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255; out=m if out is None else np.maximum(out,m)
    return out
def build(i,TURN,look=None):
    mat,feel,zs,w,h,M,body,Es,boxes,cheeks,src,(x0,y0,x1,y1)=FT.pieces(i); full=lambda m:np.pad(m.astype(np.uint8),((y0,h-y1),(x0,w-x1))).astype(bool); P=[full(m) for m in M]; bod=full(body); n=len(zs); im=cv2.imread(ROOT+f'site/art/{i}.webp'); true=(im.shape[1],im.shape[0]); im=im if true==(w,h) else cv2.resize(im,(w,h),interpolation=cv2.INTER_CUBIC); g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
    allp=np.any(P,0); A=cut(i,w,h,'cut')
    if A is None:
        base=(bod|allp).astype(np.float32); base=cv2.GaussianBlur(base,(0,0),1.2); A=np.clip((guided(g,base,6,2e-4)-.42)*4.5+.5,0,1); far=cv2.distanceTransform((base<.5).astype(np.uint8),cv2.DIST_L2,5); A[far>5]=0; ins=cv2.distanceTransform((base>.5).astype(np.uint8),cv2.DIST_L2,5); A[ins>6]=1
    else: A=np.maximum(A,0); A=np.clip(cv2.GaussianBlur(cv2.dilate(A,np.ones((3,3),np.uint8)),(0,0),.8),0,1)
    G=cut(i,w,h,'front'); G=np.zeros((h,w),np.float32) if G is None else np.clip(cv2.GaussianBlur(G,(0,0),.8),0,1); A=A*(1-G); hid=np.maximum(A,G*cv2.GaussianBlur(allp.astype(np.float32),(0,0),1.5))
    big=np.dstack([hid,G,A]) # cv2 writes BGR: blue=hid, green=front, red=moving
    big=big if true==(w,h) else cv2.resize(big,true,interpolation=cv2.INTER_AREA); cv2.imwrite(ROOT+f'site/art/m/{i}.webp',(big*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,101])
    # the net
    z=FL[i]['z']; R=[a[4]*w for a in z]; soft=[q for q in range(n) if zs[q][0][0] in 'cb'] or list(range(n)); gap=min(R[q] for q in soft)/14; ys,xs=np.nonzero(allp); X0,X1,Y0,Y1=xs.min(),xs.max(),ys.min(),ys.max()
    while ((X1-X0)/gap+7)*((Y1-Y0)/gap+7)>9000: gap*=1.04
    nx=int((X1-X0)/gap)+7; ny=int((Y1-Y0)/gap)+7; ox=X0-3*gap; oy=Y0-3*gap
    C=np.array([[z[q][2]*w,z[q][3]*h] for q in range(n)]); ck=[q for q in range(n) if zs[q][0][0]=='c']; th=[q for q in range(n) if zs[q][0][0]=='t']
    if i in TURN: a=math.radians(float(TURN[i])); up=np.array([math.sin(a),-math.cos(a)])
    elif ck and th: v=C[ck].mean(0)-C[th].mean(0); up=v/max(1e-6,np.hypot(*v))
    else: up=np.array([0.,-1.])
    axis=[]
    for q in range(n):
        if q in th and ck: o=min(ck,key=lambda c:np.hypot(*(C[c]-C[q]))); v=C[o]-C[q]; axis.append(v/max(1e-6,np.hypot(*v)))
        elif zs[q][0][0]=='b': axis.append(np.array([0.,-1.]))
        else: axis.append(up)
    order=sorted(range(n),key=lambda q:0 if zs[q][0]=='p' else 1); code=np.zeros((ny,nx),np.uint8)
    for b in range(ny):
        for a in range(nx):
            x=ox+a*gap; y=oy+b*gap; X=int(round(x)); Y=int(round(y)); inn=0<=X<w and 0<=Y<h; q=next((q for q in order if inn and P[q][Y,X]),None)
            if q is not None: code[b,a]=2+q if hid[Y,X]>.35 or zs[q][0]=='p' else 0; 
            if code[b,a]==0:
                if not inn: code[b,a]=1; continue # beyond the picture: more of the same body
                d=[np.hypot(x-C[k][0],y-C[k][1])/R[k] for k in range(n)]; k=int(np.argmin(d)); v=np.array([x,y])-C[k]; v=v/max(1e-6,np.hypot(*v)); c=float(v@axis[k])
                held=c>.5 if zs[k][0][0] in 'cb' else abs(c)>.72 if zs[k][0][0]=='t' else c>.6
                code[b,a]=1 if (A[Y,X]>.5 and G[Y,X]<.5) or held else 0
    f=code.reshape(-1); s=''; a=0
    while a<len(f): # runs: letter for what, then how many in base 36 when more than one
        b=a
        while b<len(f) and f[b]==f[a] and b-a<1295: b+=1
        r=b-a; s+=chr(65+int(f[a]))+('' if r==1 else (B36[r//36]+B36[r%36] if r>=36 else B36[r])); a=b
    if look is not None:
        o=im.copy(); col=[(80,80,255),(80,255,80),(255,120,60),(60,220,255),(255,80,255),(255,255,80),(160,160,255),(120,255,200)]
        o[A<.5]=(o[A<.5]*.45).astype(np.uint8); o[G>.5]=(o[G>.5]*.5+np.array([0,0,130])).clip(0,255).astype(np.uint8)
        for b in range(ny):
            for a in range(nx):
                k=code[b,a]; x,y=int(ox+a*gap),int(oy+b*gap)
                if k and 0<=x<w and 0<=y<h: cv2.circle(o,(x,y),1 if k==1 else 2,(255,255,255) if k==1 else col[(k-2)%8],-1)
        cc=C[soft].mean(0); cv2.arrowedLine(o,tuple(int(v) for v in cc),tuple(int(v) for v in cc+axis[soft[0]]*R[soft[0]]),(0,0,0),7); cv2.arrowedLine(o,tuple(int(v) for v in cc),tuple(int(v) for v in cc+axis[soft[0]]*R[soft[0]]),(255,255,255),3); cv2.putText(o,i,(8,34),0,1.1,(0,0,0),6); cv2.putText(o,i,(8,34),0,1.1,(255,255,255),2); look.append(o)
    return [round(ox/w,5),round(oy/w,5),round(gap/w,6),nx,ny,round(float(axis[soft[0]][0]),3),round(float(axis[soft[0]][1]),3),s]
if __name__=='__main__':
    ids=[a for a in sys.argv[1:] if a in Z]; pick=bool(ids); ids=ids or [i for i in FL if i in Z]; TURN=side('turn.txt'); J=ROOT+'paint/bodies.json'; D=json.load(open(J)) if os.path.exists(J) else {}; look=[] if pick else None
    for i in ids:
        try: D[i]=build(i,TURN,look)
        except Exception as e: print('FAILED',i,repr(e)); 
    json.dump(D,open(J,'w'))
    head="/* Booty Wars: every painting as a body, for the simulation in ui/flesh.js. Made by paint/body.py from the paintings themselves.\n   [across, down, gap between points (all in painting widths), columns, rows, which way the waist is (x, y), the points row by row:\n    A open air, B held by bone, C.. the pieces of zones.js in their order; the number after a letter is how many in a row, in base 36] */\nwindow.BW.BODY = {\n"
    open(ROOT+'site/game/bodies.js','w').write(head+''.join(f"  {i}: {json.dumps(D[i],separators=(',',':'))},\n" for i in FL if i in D)+'};\n')
    print(len(ids),'done;',len(D),'bodies,',os.path.getsize(ROOT+'site/game/bodies.js')//1024,'KB; cut-outs',sum(os.path.getsize(f) for f in glob.glob(ROOT+'site/art/m/*.webp'))//1024,'KB')
    if look:
        H=760; r=[cv2.resize(o,(round(H*o.shape[1]/o.shape[0]),H),interpolation=cv2.INTER_AREA) for o in look]; rows=[]; 
        for a in range(0,len(r),4): rows.append(np.hstack(r[a:a+4]))
        W=max(x.shape[1] for x in rows); cv2.imwrite('/tmp/cmp/body.jpg',np.vstack([cv2.copyMakeBorder(x,0,0,0,W-x.shape[1],cv2.BORDER_CONSTANT) for x in rows]),[1,86])
