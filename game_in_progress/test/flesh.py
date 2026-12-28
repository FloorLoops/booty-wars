# stills of a touch: python3 test/flesh.py out.jpg "id:tap:x,y:t,t,t" "id:drag:x,y>dx,dy:t,t,t"   x,y in cheek radii from cheek 0; dx,dy in radii
import sys,io; sys.path.insert(0,'/home/claude/booty/test'); import review as R
from playwright.sync_api import sync_playwright
from PIL import Image
out=sys.argv[1]; rows=[]
with sync_playwright() as pw:
    b,c,p=R.open_(pw,'desk',viewport={'width':1100,'height':900})
    for t in sys.argv[2:]:
        pid,what,pos,ts=t.split(':'); p.evaluate(f"BW.Review.go('{pid}')"); p.wait_for_function(f"()=>{{const i=document.querySelector('.rv-turn img');return i&&i.src.includes('/{pid}.webp')&&i.complete&&i.naturalWidth}}"); p.wait_for_timeout(700)
        p.evaluate(f"()=>{{const im=document.querySelector('.rv-turn img');BW.Bounce.stop(im);window.__raf=[];window.__old=window.requestAnimationFrame;window.requestAnimationFrame=f=>{{window.__raf.push(f);return 1}};document.querySelectorAll('.foil,.spark').forEach(x=>x.remove());window.__T=performance.now();}}")
        p.wait_for_timeout(200); p.evaluate("()=>{window.__raf=[]}")
        art=p.locator('.rv-turn .card-art').bounding_box(); cs=p.evaluate(f"BW.PAINT['{pid}'].c"); W,H=art['width'],art['height']; img=p.evaluate("()=>{const i=document.querySelector('.rv-turn img');return [i.naturalWidth,i.naturalHeight,i.clientWidth,i.clientHeight]}")
        sc=max(img[2]/img[0],img[3]/img[1]); full=(img[0]*sc,img[1]*sc); ox=art['x']-(full[0]-img[2])/2; oy=art['y']-(full[1]-img[3])/2
        at=lambda q,c0=0:(ox+cs[c0][0]*full[0]+q[0]*cs[c0][2]*full[0], oy+cs[c0][1]*full[1]+q[1]*cs[c0][2]*full[0])
        a,_,d=pos.partition('>'); q=[float(v) for v in a.split(',')]; x,y=at(q); n=max(0,0)
        cx=ox+full[0]*(cs[0][0]+cs[1][0])/2; cy=oy+full[1]*(cs[0][1]+cs[1][1])/2; hw=full[0]*(abs(cs[1][0]-cs[0][0])/2+max(cs[0][2],cs[1][2])*1.9); clip={'x':max(art['x'],cx-hw),'y':max(art['y'],cy-hw*.85),'width':2*hw,'height':hw*1.75}
        row=[Image.open(io.BytesIO(p.screenshot(clip=clip)))]; now=0.0
        p.evaluate("([x,y,w,id])=>{const im=document.querySelector('.rv-turn img');BW.Bounce.live.forEach(m=>{m.last=0});if(w==='tap')BW.Bounce.tap(im,id,{x,y},{quiet:true});else window.__h=BW.Bounce.press(im,id,{x,y})}",[x,y,what,pid])
        def adv(to):
            global now
            while now<to-1e-6: now+=1/60; p.evaluate("()=>{window.__T+=1000/60;const q=window.__raf;window.__raf=[];q.forEach(f=>f(window.__T))}")
        for k,s in enumerate(ts.split(',')):
            rel=s.endswith('r'); s=float(s.rstrip('r'))
            if what=='drag' and k==0:
                dx,dy=[float(v)*cs[0][2]*full[0] for v in d.split(',')]
                for f in range(1,9): p.evaluate("([x,y])=>window.__h.move(x,y)",[x+dx*f/8,y+dy*f/8]); adv(now+1/60)
            if rel: p.evaluate("()=>window.__h.up()")
            adv(s); row.append(Image.open(io.BytesIO(p.screenshot(clip=clip))))
        rows.append(row); p.evaluate("()=>{window.requestAnimationFrame=window.__old}"); print(t[:40],p.errs[:3]); p.reload(); p.wait_for_selector('.rv-turn .card')
    b.close()
h=250; rows=[[i.convert('RGB').resize((round(i.width*h/i.height),h)) for i in r] for r in rows]
o=Image.new('RGB',(max(sum(i.width+4 for i in r) for r in rows),(h+4)*len(rows))); yy=0
for r in rows:
    x=0
    for i in r: o.paste(i,(x,yy)); x+=i.width+4
    yy+=h+4
o.save(out,quality=88); print(o.size)
