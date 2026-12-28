# stills of a touch: python3 test/film.py out.jpg "id:tap|slap|drag:zone:x,y[>dx,dy]:t,t,t"   x,y in the zone's radii from its middle; dx,dy which way the hand goes. "r" after a time lets go of a drag
import sys,io; sys.path.insert(0,'/home/claude/booty/test'); import review as R
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
out=sys.argv[1]; rows=[]
with sync_playwright() as pw:
    b,c,p=R.open_(pw,'desk',viewport={'width':1100,'height':900})
    for t in sys.argv[2:]:
        pid,what,zn,pos,ts=t.split(':'); zn=int(zn); p.evaluate(f"BW.Review.go('{pid}')"); p.wait_for_function(f"()=>{{const i=document.querySelector('.rv-turn img');return i&&i.src.includes('/{pid}.webp')&&i.complete&&i.naturalWidth}}"); p.wait_for_timeout(600)
        p.evaluate("()=>{const im=document.querySelector('.rv-turn img');BW.Bounce.stop(im);window.__bounceLog=e=>{(window.__err=window.__err||[]).push(String(e))};window.__raf=[];window.__old=window.requestAnimationFrame;window.requestAnimationFrame=f=>{window.__raf.push(f);return 1};document.querySelectorAll('.foil,.spark').forEach(x=>x.remove());window.__T=performance.now();if(!window.__seed){window.__seed=1;let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}}")
        p.wait_for_timeout(150); p.evaluate("()=>{window.__raf=[]}")
        art=p.locator('.rv-turn .card-art').bounding_box(); zs=p.evaluate(f"BW.Bounce.parts('{pid}').z.map(z=>[z.x,z.y,z.R])"); img=p.evaluate("()=>{const i=document.querySelector('.rv-turn img');return [i.naturalWidth,i.naturalHeight,i.clientWidth,i.clientHeight]}")
        sc=max(img[2]/img[0],img[3]/img[1]); full=(img[0]*sc,img[1]*sc); ox=art['x']-(full[0]-img[2])/2; oy=art['y']-(full[1]-img[3])/2; z=zs[zn]
        a,_,d=pos.partition('>'); q=[float(v) for v in a.split(',')]; x,y=ox+z[0]*full[0]+q[0]*z[2]*full[0],oy+z[1]*full[1]+q[1]*z[2]*full[0]; D=[float(v) for v in d.split(',')] if d else [0,0]
        X=[ox+(v[0]-v[2]*1.25)*full[0] for v in zs]+[ox+(v[0]+v[2]*1.25)*full[0] for v in zs]; Y=[oy+v[1]*full[1]-v[2]*1.25*full[0] for v in zs]+[oy+v[1]*full[1]+v[2]*1.25*full[0] for v in zs]
        if len(zs)>4: X=[x-z[2]*2.6*full[0],x+z[2]*2.6*full[0]]; Y=[y-z[2]*2.2*full[0],y+z[2]*2.2*full[0]]
        s=max(max(X)-min(X),max(Y)-min(Y)); cx,cy=(max(X)+min(X))/2,(max(Y)+min(Y))/2; clip={'x':max(art['x'],cx-s/2),'y':max(art['y'],cy-s/2),'width':s,'height':s}; clip['width']=min(s,art['x']+art['width']-clip['x']); clip['height']=min(s,art['y']+art['height']-clip['y'])
        shot=lambda:Image.open(io.BytesIO(p.screenshot(clip=clip))); row=[shot()]; now=0.0
        def adv(to):
            global now
            while now<to-1e-6: now+=1/60; p.evaluate("()=>{window.__T+=1000/60;const q=window.__raf;window.__raf=[];q.forEach(f=>f(window.__T))}")
        p.evaluate("([x,y,w,id,D])=>{const im=document.querySelector('.rv-turn img');if(w==='tap')BW.Bounce.tap(im,id,{x,y},{quiet:true});else if(w==='slap')BW.Bounce.slap(im,id,{x,y},{quiet:true,dx:D[0],dy:D[1]});else window.__h=BW.Bounce.press(im,id,{x,y})}",[x,y,what,pid,D])
        for k,s in enumerate(ts.split(',')):
            rel=s.endswith('r'); s=float(s.rstrip('r'))
            if what=='drag' and k==0:
                for f in range(1,9): p.evaluate("([x,y])=>window.__h.move(x,y)",[x+D[0]*z[2]*full[0]*f/8,y+D[1]*z[2]*full[0]*f/8]); adv(now+1/60)
            if rel: p.evaluate("()=>window.__h.up(true)")
            adv(s); row.append(shot())
        rows.append((pid,row)); print(t[:60],p.errs[:3],p.evaluate("window.__err||[]")); p.evaluate("()=>{window.requestAnimationFrame=window.__old}"); p.reload(); p.wait_for_selector('.rv-turn .card')
    b.close()
h=230; o=[]
for pid,r in rows:
    r=[i.convert('RGB').resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in r]; ImageDraw.Draw(r[0]).text((4,3),pid,fill='white',stroke_width=2,stroke_fill='black'); o.append(r)
W=max(sum(i.width+3 for i in r) for r in o); im=Image.new('RGB',(W,(h+3)*len(o))); yy=0
for r in o:
    x=0
    for i in r: im.paste(i,(x,yy)); x+=i.width+3
    yy+=h+3
im.save(out,quality=88); print(im.size)
