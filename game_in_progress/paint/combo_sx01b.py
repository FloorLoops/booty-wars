"""Strixa's back, joined: GPT's scene, Nano Banana's face and armour (D), a small high-cut piece of liquid gold (from E) over the shimmer tights she wears on the front. -> raw/combo/sx01b.png"""
import cv2,numpy as np
W,H=2448,3264; R='/home/claude/booty/raw/'; rd=lambda n:cv2.resize(cv2.imread(R+'fal/'+n+'.png'),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32); G,D,E=rd('sx01c-b-gpt26'),rd('sx01d-2f-nb3'),rd('sx01e-2-nb3'); k=4.
def fill(polys): m=np.zeros((H,W),np.uint8); [cv2.fillPoly(m,[np.int32(np.array(p)*k)],255) for p in polys]; return m
def curve(p,n=60): # a smooth line through a few points
    p=np.array(p,np.float32); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=q[i-1:i+3]; o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o+[p[-1]])
PL=[(302,290),(268,290),(250,300),(235,316),(224,338),(214,362),(222,378),(246,388),(272,396),(296,406),(306,405),(312,380),(316,350),(319,320),(320,300)]; PR=[(330,296),(362,300),(383,310),(397,330),(406,356),(406,382),(396,402),(376,412),(352,417),(326,414),(306,405),(312,380),(316,350),(320,320)]
soft=lambda m,g,b:cv2.GaussianBlur((cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(g*2+1,)*2)) if g else m).astype(np.float32)/255,(0,0),b)[...,None]
dif=cv2.GaussianBlur(np.abs(G-D).max(2),(0,0),5); ch=(dif>16).astype(np.uint8); z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.int32(np.array([(360,50),(440,50),(446,130),(400,132),(350,130)])*k)],1); cv2.fillPoly(z,[np.int32(np.array([(150,262),(440,262),(446,430),(350,500),(290,500),(196,410),(140,420)])*k)],1); ch=cv2.dilate(ch&z,np.ones((25,25),np.uint8)); ch=cv2.GaussianBlur(ch.astype(np.float32),(0,0),7)[...,None]
o=G*(1-ch)+D*ch
# the tights: her own legs say what colour the shimmer has at every brightness, and lend their sparkle
lab=lambda a:cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32); th=cv2.erode(fill([[(214,425),(286,425),(282,470),(208,482)]]),np.ones((9,9),np.uint8))>0; LD,LE=lab(cv2.GaussianBlur(D,(0,0),2)),lab(cv2.GaussianBlur(E,(0,0),2.5)); t=LD[th]; bins=np.linspace(20,250,24); A=[];B=[];X=[]
for a,b in zip(bins[:-1],bins[1:]):
    s=(t[:,0]>=a)&(t[:,0]<b)
    if s.sum()>120: X.append((a+b)/2); A.append(np.median(t[s,1])); B.append(np.median(t[s,2]))
gold=(fill([PL,PR])>0); l0,l1=np.percentile(LE[gold][:,0],[8,95]),np.percentile(t[:,0],[8,95]); L=np.interp(LE[...,0],[0,l0[0],l0[1],255],[0,l0[0]*.55+l1[0]*.45,l0[1]*.55+l1[1]*.45,255]); T=np.dstack([L,np.interp(L,X,A),np.interp(L,X,B)]); T=cv2.cvtColor(np.clip(T,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR).astype(np.float32)
hi=D-cv2.GaussianBlur(D,(0,0),2.2); src=np.clip(hi[1700:1880,862:942],-14,22); tile=np.tile(np.vstack([np.hstack([src,src[:,::-1]]),np.hstack([src[::-1],src[::-1,::-1]])]),(1+H//360,1+W//160,1))[:H,:W]; T=T+tile*.8
m=soft(fill([PL,PR]),34,26); o=o*(1-m)+T*m
# the gold: small, high on the hip, the lower curve left to the tights
HL=curve([(262,289),(246,304),(240,322),(247,345),(265,364),(286,377),(306,386)]); HR=curve([(372,302),(384,316),(388,334),(381,355),(364,373),(341,385),(308,391)])
gl=np.vstack([HL,[(312,370),(318,330),(322,292)]]); gr=np.vstack([HR,[(312,370),(318,330),(326,292)]]); g8=fill([gl,gr]); sh=soft(g8,5,9)*(1-soft(g8,0,1.2)); o=o*(1-sh*.42*np.array([[[1.05,1.0,.9]]]).clip(0,1)); g=soft(g8,0,1.5); o=o*(1-g)+E*g
for c in (HL,HR): # a fine rolled edge: ink, gold, light
    p=np.int32(c*k*8); lay=np.zeros((H,W),np.uint8); cv2.polylines(lay,[p],False,255,9,cv2.LINE_AA,3); a=cv2.GaussianBlur(lay.astype(np.float32)/255,(0,0),.9)[...,None]; o=o*(1-a*.8)+np.array([20,34,66],np.float32)*a*.8
    lay=np.zeros((H,W),np.uint8); cv2.polylines(lay,[p],False,255,5,cv2.LINE_AA,3); a=cv2.GaussianBlur(lay.astype(np.float32)/255,(0,0),.7)[...,None]; lum=np.clip(cv2.GaussianBlur(cv2.cvtColor(E.astype(np.uint8),6),(0,0),14).astype(np.float32)/190,.45,1.25)[...,None]; o=o*(1-a*.95)+np.array([92,176,240],np.float32)*lum*a*.95
# the armour, its gems and chains stay on top, exactly as painted
hp=np.abs(D-cv2.GaussianBlur(D,(0,0),9)).max(2); d2=cv2.GaussianBlur(np.abs(D-G).max(2),(0,0),1.2); top=((d2>38)&(cv2.GaussianBlur(hp,(0,0),3)>13)).astype(np.uint8); zz=fill([[(225,270),(420,270),(430,420),(345,420),(325,490),(290,490),(285,400),(200,400)]])>0; top=cv2.morphologyEx((top&zz).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(top); top=np.isin(l,[i for i in range(1,n) if s[i,4]>700]).astype(np.uint8)
pan=cv2.GaussianBlur(np.abs(D-G).max(2),(0,0),3)>30; pan=(pan&(fill([[(290,286),(326,276),(362,292),(354,330),(345,376),(334,426),(312,480),(296,440),(284,392),(282,350),(284,312)]])>0)).astype(np.uint8); pan=cv2.morphologyEx(pan,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31))); top|=pan; top=cv2.GaussianBlur(cv2.dilate(top,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.2)[...,None]; o=o*(1-top)+D*top
cv2.imwrite(R+'combo/sx01b.png',np.clip(o+.5,0,255).astype(np.uint8)); cv2.imwrite('/tmp/cmp/back_new.jpg',cv2.resize(np.clip(o,0,255).astype(np.uint8),(750,1000),interpolation=cv2.INTER_AREA),[1,90])
