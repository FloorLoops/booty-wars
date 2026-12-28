"""Strixa's back, feathers laid in by hand: small soft feathers radiate from the belt gem over the cloth, tips outward, each one lit by the cloth it lies on. -> raw/work/F.png"""
import cv2,numpy as np,cairocffi as C,math
W,H=2448,3264; D=cv2.imread('/home/claude/booty/raw/work/D.png'); G=cv2.imread('/home/claude/booty/raw/work/G.png'); k=4.0; rng=np.random.default_rng(5)
PL=[(302,290),(268,290),(250,300),(235,316),(224,338),(217,362),(224,376),(246,384),(272,394),(296,404),(306,403),(312,380),(316,350),(319,320),(320,300)]
PR=[(330,296),(362,300),(383,310),(397,330),(404,356),(403,380),(394,398),(376,408),(352,413),(326,410),(306,403),(312,380),(316,350),(320,320)]
A=np.array([326,286])*k # everything grows from the gem
def poly(p,grow=0): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(np.array(p)*k)],255); m=cv2.GaussianBlur(m,(0,0),14); m=((m>127)*255).astype(np.uint8); return cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(grow*2+1,)*2)) if grow else m
mL,mR=poly(PL),poly(PR); lum=cv2.GaussianBlur(cv2.cvtColor(G,6),(0,0),7).astype(np.float32)/255; sat=(mL|mR)>0; mid=np.median(lum[sat]); 
surf=C.ImageSurface(C.FORMAT_ARGB32,W,H); c=C.Context(surf); c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_cap(C.LINE_CAP_ROUND); n=0
def plume(x,y,a,L,w,sh,hue):
    """one feather: root at x,y, pointing along a. sh is how lit the cloth is under its middle"""
    c.save(); c.translate(x,y); c.rotate(a); b=rng.uniform(-.10,.10)*L
    def path(g=0): c.new_path(); c.move_to(-g,0); c.curve_to(L*.18,-w*.62-g,L*.62,-w*.60+b*.5-g,L+g,b); c.curve_to(L*.66,w*.60+b*.5+g,L*.2,w*.60+g,-g,0); c.close_path()
    c.save(); c.translate(2.5*math.cos(-a+1.2),4*math.sin(-a+1.2)+2); path(1.5); c.set_source_rgba(.10,.03,.02,.38); c.fill(); c.restore()
    t=np.clip(.62+.62*(sh/mid-.62),.42,1.22); base=np.array([[.90,.62,.40],[.94,.69,.46],[.85,.55,.34]][hue]); tip=np.array([1.0,.91,.74]); dk=np.array([.62,.31,.19]); f=lambda v:tuple(np.clip(v*t+max(0,t-1)*.35,0,1))
    g=C.LinearGradient(0,0,L,b); g.add_color_stop_rgb(0,*f(dk)); g.add_color_stop_rgb(.38,*f(base)); g.add_color_stop_rgb(.8,*f(base*.45+tip*.55)); g.add_color_stop_rgb(1,*f(tip)); path(); c.set_source(g); c.fill_preserve(); c.set_source_rgba(.20,.08,.06,.88); c.set_line_width(1.9); c.stroke()
    path(-1); c.clip()
    for i in range(9): # barbs
        u=.12+i*.095; 
        for s in (-1,1): c.new_path(); c.move_to(L*u,b*u*u); c.curve_to(L*(u+.05),s*w*.2,L*(u+.10),s*w*.38,L*(u+.17),s*w*.62); q=dk*1.15*t; c.set_source_rgba(*np.clip(q,0,1),.34); c.set_line_width(1.2); c.stroke()
    c.new_path(); c.move_to(0,0); c.curve_to(L*.3,0,L*.6,b*.35,L*.93,b*.92); c.set_source_rgba(.36,.15,.09,.7); c.set_line_width(1.7); c.stroke()
    c.new_path(); c.move_to(L*.45,-w*.27+b*.2); c.curve_to(L*.6,-w*.30+b*.4,L*.75,-w*.24+b*.6,L*.88,-w*.10+b*.85); c.set_source_rgba(1,.95,.78,.55*min(1,t)); c.set_line_width(2.2); c.stroke(); c.restore()
rows=[]
for m,side in ((mL,-1),(mR,1)):
    ys,xs=np.where(m[::4,::4]>0); P=np.stack([xs*4.,ys*4.],1); r=np.hypot(*(P-A).T); R=r.max(); step=30; ring=0
    for q in np.arange(R+6,26,-step): # the outermost first, so every row lies over the one outside it
        ring+=1; th=np.arctan2(*(P-A).T[::-1]); near=np.abs(r-q)<step*.6
        if not near.any(): continue
        t0,t1=np.percentile(th[near],[0,100]) if side>0 else np.percentile(np.where(th[near]<0,th[near]+2*np.pi,th[near]),[0,100]); gap=27/q; off=(ring%2)*gap*.5
        for t in np.arange(t0+off,t1+gap*.3,gap):
            x,y=A+q*np.array([np.cos(t),np.sin(t)]); xi,yi=int(np.clip(x,0,W-1)),int(np.clip(y,0,H-1))
            if not m[yi,xi]: continue
            L=float(np.interp(q,[60,220,460],[46,66,78]))*rng.uniform(.9,1.12); w=L*rng.uniform(.46,.54); fall=.16*np.clip((q-120)/300,0,1); a=t+rng.uniform(-.09,.09)+(fall if np.cos(t)>0 else -fall)
            mx,my=int(np.clip(x+L*.5*np.cos(a),0,W-1)),int(np.clip(y+L*.5*np.sin(a),0,H-1)); rows.append((x,y,a,L,w,lum[my,mx],int(rng.integers(0,3))))
for z in rows: plume(*z); n+=1
b=np.frombuffer(surf.get_data(),np.uint8).reshape(H,W,4).astype(np.float32); al=b[...,3:]/255; F=b[...,:3]
# cloth that shows outside the feathers at the hips takes the shimmer her legs have
new=D.astype(np.float32)*(1-al)+F
# the armour, its gems and its chains stay on top, exactly as painted
dif=cv2.GaussianBlur(np.abs(D.astype(int)-G.astype(int)).max(2).astype(np.float32),(0,0),1.2); hp=np.abs(D.astype(np.float32)-cv2.GaussianBlur(D,(0,0),9)).max(2); top=((dif>38)&(cv2.GaussianBlur(hp,(0,0),3)>13)).astype(np.uint8); z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.int32(np.array([(225,270),(420,270),(430,420),(345,420),(325,490),(290,490),(285,400),(200,400)])*k)],1); top&=z; top=cv2.morphologyEx(top,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8)); pan=np.zeros((H,W),np.uint8); cv2.fillPoly(pan,[np.int32(np.array([(296,292),(326,280),(357,296),(350,330),(340,372),(330,420),(312,470),(300,430),(290,390),(287,350),(289,318)])*k)],1); top|=pan; cn,l,s,_=cv2.connectedComponentsWithStats(top); keep=np.isin(l,[i for i in range(1,cn) if s[i,4]>900]); top=cv2.GaussianBlur(cv2.dilate(keep.astype(np.float32),np.ones((3,3))),(0,0),1.3)[...,None]
new=new*(1-top)+D*top; cv2.imwrite('/home/claude/booty/raw/work/F.png',np.clip(new+.5,0,255).astype(np.uint8)); print(n,'feathers')
s=lambda a:cv2.resize(a,(612,816),interpolation=cv2.INTER_AREA); cv2.imwrite('/tmp/cmp/feathered.jpg',np.hstack([s(D),s(np.clip(new,0,255).astype(np.uint8))]),[1,90])
