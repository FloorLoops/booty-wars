# Finds the true outline of every cheek and thigh. SAM 2 is given the boxes in zones.txt; what it finds is checked against them.
import json,sys,os,time,re
import numpy as np, cv2, onnxruntime as ort
R='/home/claude/booty/'; os.makedirs(R+'paint/masks',exist_ok=True)
so=ort.SessionOptions(); so.log_severity_level=4; so.intra_op_num_threads=2
cells=json.load(open(R+'paint/cells.json')); Z={}
for l in open(R+'paint/zones.txt'):
    if l.startswith('#') or not l.strip(): continue
    i,mat,feel,zs=[x.strip() for x in l.split('|')]; X0,Y0,S,w,h=cells[i]; k=S/322; out=[]
    for z in zs.split(';'):
        p=z.split(); kind,_,m=p[0].partition(':'); a=[float(x) for x in p[1:]]; out.append((kind,m,[X0+a[0]*k,Y0+a[2]*k,X0+a[1]*k,Y0+a[3]*k]))
    Z[i]=(mat,feel,out,w,h)
if __name__=='__main__':
    enc=ort.InferenceSession(R+'paint/sam/sam2_hiera_base_plus.encoder.onnx',so,providers=['CPUExecutionProvider']); dec=ort.InferenceSession(R+'paint/sam/sam2_hiera_base_plus.decoder.onnx',so,providers=['CPUExecutionProvider'])
    ids=[a for a in sys.argv[1:] if a in Z] or list(Z); t0=time.time()
    for n,i in enumerate(ids):
        f=R+'paint/masks/%s.npz'%i
        if os.path.exists(f) and not sys.argv[1:]: continue
        mat,feel,zs,w,h=Z[i]; im=cv2.imread(R+'site/art/%s.webp'%i)[:,:,::-1]
        b=np.array([z[2] for z in zs]); x0,y0,x1,y1=b[:,0].min(),b[:,1].min(),b[:,2].max(),b[:,3].max(); p=.2*max(x1-x0,y1-y0); x0=int(max(0,x0-p)); y0=int(max(0,y0-p)); x1=int(min(w,x1+p)); y1=int(min(h,y1+p))
        c=cv2.resize(im[y0:y1,x0:x1],(1024,1024),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255; c=((c-[.485,.456,.406])/[.229,.224,.225]).astype(np.float32).transpose(2,0,1)[None]
        hr0,hr1,emb=enc.run(None,{'image':c}); sx,sy=1024/(x1-x0),1024/(y1-y0); U=lambda x,y:[(x-x0)*sx,(y-y0)*sy]
        def ask(pts,lab):
            m,s=dec.run(None,{'image_embed':emb,'high_res_feats_0':hr0,'high_res_feats_1':hr1,'point_coords':np.array([pts],np.float32),'point_labels':np.array([lab],np.float32),'mask_input':np.zeros((1,1,256,256),np.float32),'has_mask_input':np.zeros(1,np.float32)}); return m[0],s[0]
        keep=[];score=[]
        for q,(k,_,B) in enumerate(zs):
            cx,cy=(B[0]+B[2])/2,(B[1]+B[3])/2; pts=[U(B[0],B[1]),U(B[2],B[3]),U(cx,cy)]; lab=[2,3,1]
            for r,(kk,_,C) in enumerate(zs):
                if r!=q and not (B[0]<(C[0]+C[2])/2<B[2] and B[1]<(C[1]+C[3])/2<B[3]): pts.append(U((C[0]+C[2])/2,(C[1]+C[3])/2)); lab.append(0)
            m,s=ask(pts,lab); keep.append(m.astype(np.float16)); score.append(s)
        pts=[U((B[0]+B[2])/2,(B[1]+B[3])/2) for k,_,B in zs if k!='p']; m,s=ask(pts,[1]*len(pts))
        np.savez_compressed(f,zones=np.array(keep),score=np.array(score),body=m.astype(np.float16),bs=s,box=[x0,y0,x1,y1])
        if n<3 or n%20==0: print(n,i,keep[0].shape,round(time.time()-t0,1),flush=True)
    print('done',len(ids),round(time.time()-t0,1))
