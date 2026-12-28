import sys; sys.path.insert(0,'/home/claude/booty/paint'); import splice as P, cv2, numpy as np
def skin(im):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); return ((h[...,0]>4)&(h[...,0]<17)&(h[...,1]>85)&(h[...,1]<185)&(h[...,2]>95)).astype(np.uint8)
def match_skin(a,b,box,where=None):
    """shift a's skin to b's, measured in a patch both have"""
    H,W=a.shape[:2]; x0,y0,x1,y1=int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H); f=lambda im: cv2.cvtColor(im[y0:y1,x0:x1],cv2.COLOR_BGR2LAB).astype(np.float32)[skin(im[y0:y1,x0:x1])>0].mean(0)
    d=f(b)-f(a); m=cv2.GaussianBlur(cv2.morphologyEx(skin(a)*255,cv2.MORPH_CLOSE,np.ones((9,9))),(0,0),5); m=cv2.min(m,where) if where is not None else m; L=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype(np.float32); print('skin shift',d.round(1)); return cv2.cvtColor(np.clip(L+d*(m.astype(np.float32)[...,None]/255),0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
def bu16():
    g,n,s=(P.load(f'bu16_{k}') for k in ('gpt26','nb3','sd55')); sh=s.shape
    top=P.poly(sh,[(.335,.03),(.40,-.01),(.56,-.01),(.605,.05),(.63,.12),(.638,.19),(.622,.235),(.650,.265),(.655,.30),(.654,.352),(.612,.352),(.590,.335),(.568,.352),(.535,.377),(.50,.391),(.462,.402),(.447,.406),(.425,.432),(.36,.452),(.30,.447),(.262,.41),(.25,.37),(.243,.30),(.238,.24),(.275,.19),(.305,.14),(.325,.09)])
    left=P.poly(sh,[(-.01,.235),(.20,.235),(.232,.30),(.245,.38),(.285,.44),(.295,.52),(.275,.59),(.255,.625),(.21,.66),(.11,.675),(-.01,.69)]); right=P.poly(sh,[(.705,.47),(.74,.41),(.80,.315),(.88,.30),(1.01,.30),(1.01,.71),(.93,.735),(.80,.737),(.745,.705),(.73,.63),(.718,.55)])
    g=match_skin(g,s,(.45,.20,.60,.36)); return P.splice(s,[(n,left,{}),(n,right,{}),(g,top,{'move':26,'reach':150})])
def pi16():
    g,n,s=(P.load(f'pi16_{k}') for k in ('gpt26','nb3','sd55')); sh=s.shape
    crowd=P.poly(sh,[(-.01,.47),(.12,.49),(.28,.505),(.325,.475),(.392,.472),(.402,.512),(.375,.545),(.37,.62),(.50,.662),(.635,.668),(.66,.70),(.695,.79),(.715,.89),(.722,.93),(.76,.94),(.783,.87),(.80,.79),(.85,.762),(.925,.775),(.955,.825),(1.01,.848),(1.01,1.01),(-.01,1.01)])
    return P.splice(s,[(g,crowd,{'move':24,'reach':120})])
if __name__=='__main__':
    for c in sys.argv[1:]:
        o=globals()[c](); cv2.imwrite(f'raw/combo/{c}.png',o,[cv2.IMWRITE_PNG_COMPRESSION,3]); P.grid(o,(0,0,1,1),f'/tmp/cmp/c_{c}.jpg',1500,.05)
