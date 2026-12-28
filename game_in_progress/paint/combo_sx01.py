import sys; sys.path.insert(0,'/home/claude/booty/paint'); import splice as P, cv2, numpy as np
g=P.load('sx01_gpt26'); s=P.load('sx01_sd55'); n=P.load('sx01_nb3'); sh=s.shape; H,W=sh[:2]
# GPT's skin is pinker: bring its arms to Seedream's tone, skin only
def skin(im):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); L=cv2.cvtColor(im,cv2.COLOR_BGR2LAB); return ((h[...,0]>5)&(h[...,0]<19)&(h[...,1]>60)&(h[...,1]<165)&(h[...,2]>120)).astype(np.uint8)
def tone(a,b,box):
    x0,y0,x1,y1=[int(v) for v in (box[0]*W,box[1]*H,box[2]*W,box[3]*H)]; A=cv2.cvtColor(a[y0:y1,x0:x1],cv2.COLOR_BGR2LAB).astype(np.float32); B=cv2.cvtColor(b[y0:y1,x0:x1],cv2.COLOR_BGR2LAB).astype(np.float32); ma=skin(a[y0:y1,x0:x1])>0; mb=skin(b[y0:y1,x0:x1])>0
    return B[mb].mean(0)-A[ma].mean(0), B[mb].std(0)/A[ma].std(0)
d,k=tone(g,s,(.66,.33,.80,.41)); print('skin shift',d.round(1),k.round(2))
m=cv2.GaussianBlur(cv2.morphologyEx(skin(g)*255,cv2.MORPH_CLOSE,np.ones((9,9))),(0,0),5).astype(np.float32)[...,None]/255; L=cv2.cvtColor(g,cv2.COLOR_BGR2LAB).astype(np.float32); g2=cv2.cvtColor(np.clip(L+d*m,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
right=P.poly(sh,[(.614,.352),(.616,.292),(.645,.276),(.70,.287),(.80,.292),(.862,.272),(.95,.272),(1.01,.28),(1.01,.80),(.93,.772),(.87,.757),(.825,.735),(.79,.703),(.762,.682),(.745,.63),(.71,.59),(.682,.56),(.668,.50),(.652,.462),(.632,.432),(.611,.402)])
head=P.poly(sh,[(.345,.134),(.375,.128),(.40,.112),(.425,.092),(.465,.080),(.50,.080),(.54,.088),(.562,.10),(.588,.094),(.602,.115),(.598,.150),(.590,.186),(.566,.200),(.545,.196),(.532,.207),(.505,.219),(.478,.215),(.452,.203),(.436,.212),(.412,.214),(.388,.203),(.380,.178),(.360,.158)])
belt=P.ell(sh,(.4905,.4655,.028,.028))
out=P.splice(s,[(g2,right,{'move':18,'reach':110}),(n,head,{'move':14}),(n,belt,{'move':14})])
cv2.imwrite('/tmp/cmp/sx_a.png',out,[cv2.IMWRITE_PNG_COMPRESSION,1])
P.grid(out,(.0,.0,1.0,1.0),'/tmp/cmp/sx_a.jpg',1500,.05); P.grid(out,(.60,.26,1.0,.84),'/tmp/cmp/sx_a2.jpg',1300,.02); P.grid(out,(.30,.05,.68,.30),'/tmp/cmp/sx_a3.jpg',1000,.05); P.grid(s,(.86,.33,.96,.80),'/tmp/cmp/sx_shaft.jpg',1500,.01)
# ---- touch-ups ----
def cut(im,box,poly_in,grow=0):
    """lift one object out of a painting: a rough outline, tightened to the ink line"""
    x0,y0,x1,y1=[int(v) for v in (box[0]*W,box[1]*H,box[2]*W,box[3]*H)]; c=im[y0:y1,x0:x1]; m=np.full(c.shape[:2],cv2.GC_BGD,np.uint8); P2=np.int32([[x*W-x0,y*H-y0] for x,y in poly_in]); a=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(a,[P2],255); outer=cv2.dilate(a,np.ones((9,9))); inner=cv2.erode(a,np.ones((17,17)))
    m[outer>0]=cv2.GC_PR_BGD; m[a>0]=cv2.GC_PR_FGD; m[inner>0]=cv2.GC_FGD; cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); r=np.where((m==1)|(m==3),255,0).astype(np.uint8); r=cv2.morphologyEx(cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((5,5))),cv2.MORPH_CLOSE,np.ones((9,9))); return c.copy(), cv2.GaussianBlur(r,(0,0),1.1)
def paste(dst,c,m,x,y,hide=None,light=1.0):
    h,w=c.shape[:2]; r=dst[y:y+h,x:x+w]; c=c[:r.shape[0],:r.shape[1]]; a=m[:r.shape[0],:r.shape[1]].astype(np.float32)/255
    if hide is not None: a=a*(1-hide[y:y+h,x:x+w].astype(np.float32)/255)
    r[:]=np.clip(r*(1-a[...,None])+c.astype(np.float32)*light*a[...,None],0,255).astype(np.uint8)
if __name__=='__main__':
    # 1. the leftover tip of the old sceptre, on the moon
    tip=P.poly(sh,[(.885,.745),(.94,.745),(.94,.80),(.885,.785)]); out=P.splice(out,[(g2,tip,{'move':18,'reach':40})])
    # 2. the sceptre goes on down behind the skull and her palm
    A=[(.8965,.352),(.9255,.352),(.9255,.417),(.9305,.424),(.931,.438),(.927,.445),(.9275,.463),(.926,.4725),(.8965,.4725),(.894,.463),(.895,.445),(.8915,.438),(.8925,.424),(.8965,.417)]
    B=[(.8925,.7345),(.934,.7345),(.9345,.745),(.9285,.752),(.929,.757),(.9225,.761),(.9215,.768),(.917,.775),(.9145,.784),(.911,.784),(.9085,.775),(.9045,.768),(.9035,.761),(.899,.757),(.8995,.752),(.892,.745)]
    ca,ma=cut(s,(.875,.345,.95,.475),A); cb,mb=cut(s,(.875,.728,.95,.79),B)
    cv2.imwrite('/tmp/cmp/cutA.png',np.dstack([ca,ma])); cv2.imwrite('/tmp/cmp/cutB.png',np.dstack([cb,mb])); cv2.imwrite('/tmp/cmp/sx_b0.png',out,[cv2.IMWRITE_PNG_COMPRESSION,1])
    clean=out.copy()
    def trim(c,m,box,pts): x0,y0=int(box[0]*W),int(box[1]*H); a=np.zeros(m.shape,np.uint8); cv2.fillPoly(a,[np.int32([[x*W-x0,y*H-y0] for x,y in pts])],255,cv2.LINE_AA); return cv2.min(m,cv2.GaussianBlur(a,(0,0),1))
    ma=trim(ca,ma,(.875,.345),[(.8965,.340),(.9262,.340),(.9262,.417),(.9312,.424),(.9317,.438),(.9262,.4445),(.9262,.48),(.8955,.48),(.8955,.446),(.8915,.438),(.8925,.424),(.8965,.417)])
    y0=lambda v: int(v*H); x0=int(.875*W); top=y0(.345)
    hide=P.poly(sh,[[(.9085,.3845),(.918,.385),(.93,.39),(.945,.40),(.95,.43),(.80,.43),(.845,.405),(.852,.402),(.862,.398),(.868,.394),(.874,.398),(.882,.393),(.889,.398),(.893,.393),(.898,.399),(.902,.3935),(.905,.3985),(.910,.394),(.912,.401),(.918,.405),(.918,.399),(.914,.391)]],1.2)
    seg=slice(y0(.372)-top,y0(.417)-top); paste(out,ca[seg],ma[seg],x0+3,y0(.366),hide)                          # above the skull
    gap=P.poly(sh,[(.890,.512),(.897,.506),(.905,.5015),(.915,.497),(.930,.486),(.930,.5065),(.915,.512),(.905,.517),(.890,.526)],1.5); one=out.copy(); paste(one,ca[seg],ma[seg],x0+3,y0(.484)); glow=cv2.addWeighted(one,.72,clean,.45,0); k=gap.astype(np.float32)[...,None]/255; out=np.clip(out*(1-k)+glow*k,0,255).astype(np.uint8)   # between jaw and fingers
    hand=P.poly(sh,[(.80,.50),(.97,.50),(.968,.513),(.945,.5235),(.925,.5325),(.915,.537),(.905,.543),(.897,.5468),(.88,.551),(.80,.551)],1.0)
    low=slice(y0(.376)-top,y0(.4725)-top); at=y0(.531); sh1=ca[low].copy(); ramp=np.clip(np.linspace(.45,1.35,sh1.shape[0]),0,1)[:,None,None]; paste(out,np.clip(sh1*ramp,0,255).astype(np.uint8),ma[low],x0,at,hand)
    paste(out,cb,mb,x0,at+sh1.shape[0]-(y0(.7345)-y0(.728))-4)
    # 3. purple and gold flecks at the corners of her eyes
    r=np.random.default_rng(7); K=8
    def flecks(path,n,wide,size):
        global out
        pts=np.array(path,np.float32)
        for j in range(n):
            t=r.random()**1.1*(len(pts)-1); a=int(t); q=pts[a]+(pts[min(a+1,len(pts)-1)]-pts[a])*(t-a); q=q*[W,H]+np.array([r.normal(0,wide*.7),abs(r.normal(0,wide))]); z=r.uniform(*size)*(1.0 if r.random()<.75 else 1.5); col=[(176,58,112),(214,96,150),(240,176,205),(96,190,250),(150,226,255)][r.choice(5,p=[.26,.26,.12,.24,.12])]
            ang=r.uniform(0,6.28); c=r.integers(3,6); poly=np.array([[q[0]+z*r.uniform(.6,1.1)*np.cos(ang+6.283*i/c),q[1]+z*r.uniform(.6,1.1)*np.sin(ang+6.283*i/c)] for i in range(c)]); lay=out.copy(); cv2.fillPoly(lay,[np.int32(poly*K)],col,cv2.LINE_AA,3); al=r.uniform(.62,.95); xa,ya,xb,yb=int(q[0]-14),int(q[1]-14),int(q[0]+14),int(q[1]+14); out[ya:yb,xa:xb]=cv2.addWeighted(lay[ya:yb,xa:xb],al,out[ya:yb,xa:xb],1-al,0)
            if z>3.4 and r.random()<.6: cv2.circle(out,(int((q[0]-z*.25)*K),int((q[1]-z*.3)*K)),int(1.1*K),(250,240,255),-1,cv2.LINE_AA,3)
    # a breath of plum shadow first, so the flecks sit on something
    shade=np.zeros(sh[:2],np.uint8)
    for q in ([(.4125,.1535),(.4205,.1600),(.4320,.1640)],[(.5445,.1330),(.5425,.1400),(.5350,.1465)]): cv2.polylines(shade,[np.int32([[x*W,y*H] for x,y in q])],False,255,30,cv2.LINE_AA)
    k=cv2.GaussianBlur(shade,(0,0),16).astype(np.float32)[...,None]/255*.20; out=np.clip(out*(1-k)+np.array([150,70,120],np.float32)*k,0,255).astype(np.uint8)
    flecks([(.4150,.1560),(.4215,.1615),(.4300,.1648),(.4390,.1655)],70,9,(.7,1.9)); flecks([(.5435,.1345),(.5428,.1400),(.5390,.1450),(.5320,.1485)],70,9,(.7,1.9))
    flecks([(.4170,.1590),(.4230,.1625),(.4300,.1650)],9,7,(2.0,2.9)); flecks([(.5432,.1365),(.5415,.1415),(.5375,.1455)],9,7,(2.0,2.9))
    cv2.imwrite('/home/claude/booty/raw/combo/sx01.png',out,[cv2.IMWRITE_PNG_COMPRESSION,3])
    c=lambda b: out[int(b[1]*H):int(b[3]*H),int(b[0]*W):int(b[2]*W)]; a=c((.78,.26,1.0,.72)); b=c((.34,.08,.62,.24)); a=cv2.resize(a,(int(a.shape[1]*1200/a.shape[0]),1200),interpolation=cv2.INTER_AREA); b=cv2.resize(b,(int(b.shape[1]*1200/b.shape[0]),1200),interpolation=cv2.INTER_CUBIC); cv2.imwrite('/tmp/cmp/sx_c.jpg',np.hstack([a,b]),[1,91]); cv2.imwrite('/tmp/cmp/sx_full2.jpg',cv2.resize(out,(1125,1500),interpolation=cv2.INTER_AREA),[1,90])
