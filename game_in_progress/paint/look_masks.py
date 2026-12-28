import sys,numpy as np,cv2
from trace import Z,R
ids=sys.argv[2:]; H=360; o=[]
for i in ids:
    d=np.load(R+'paint/masks/%s.npz'%i); x0,y0,x1,y1=d['box']; im=cv2.imread(R+'site/art/%s.webp'%i)[y0:y1,x0:x1]; s=H/im.shape[0]; im=cv2.resize(im,None,fx=s,fy=s); zs=Z[i][2]; row=[]
    for col in range(4):
        v=im.copy()
        for q,(k,_,B) in enumerate(zs):
            m=d['zones'][q][col].astype(np.float32) if col<3 else d['body'][int(np.argmax([(b>0).sum() for b in d['body']]))].astype(np.float32)
            m=cv2.resize(m,(v.shape[1],v.shape[0]),interpolation=cv2.INTER_CUBIC)>0; c=[(255,255,0),(255,60,255),(0,255,255),(60,255,60),(255,160,60),(80,80,255),(200,200,200),(120,255,200)][q%8]
            v[m]=(v[m]*.62+np.array(c)*.38).astype(np.uint8); cs,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.drawContours(v,cs,-1,c,1)
            if col<3: cv2.putText(v,'%.2f'%d['score'][q][col],(4,16+16*q),0,.5,c,1)
            if col==3: break
        row.append(v)
    o.append(np.concatenate(row,1))
W=max(a.shape[1] for a in o); o=[np.pad(a,((0,4),(0,W-a.shape[1]),(0,0))) for a in o]; cv2.imwrite(sys.argv[1],np.concatenate(o,0),[1,86])
