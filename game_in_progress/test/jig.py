# frames of a bounce, close up: python3 test/jig.py out.jpg id:side:times...
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
sys.path.insert(0,'/home/claude/booty/test'); import review as R
import io
out=sys.argv[1]; todo=sys.argv[2:]
rows=[]
with sync_playwright() as pw:
    b,c,p=R.open_(pw,'desk',viewport={'width':1100,'height':900})
    for t in todo:
        pid,ts=t.split(':'); p.evaluate(f"BW.Review.go('{pid}')"); p.wait_for_function(f"()=>{{const i=document.querySelector('.rv-turn img');return i&&i.src.includes('/{pid}.webp')&&i.complete&&i.naturalWidth}}"); p.wait_for_timeout(5200)
        # step the motion by hand so each frame is exact
        p.evaluate("()=>{window.__raf=[];window.requestAnimationFrame=f=>{window.__raf.push(f);return 1};document.querySelectorAll('.foil,.spark').forEach(x=>x.remove())}")
        im=p.locator('.rv-turn .card').bounding_box(); cs=p.evaluate(f"BW.PAINT['{pid}'].c"); 
        art=p.locator('.rv-turn .card-art').bounding_box(); 
        xs=[q[0] for q in cs]; ys=[q[1] for q in cs]; rr=max(q[2] for q in cs)
        W=art['width']; H=art['height']; cx=(min(xs)+max(xs))/2; cy=(min(ys)+max(ys))/2; hw=(max(xs)-min(xs))/2+rr*2.3
        clip={'x':max(0,art['x']+(cx-hw)*W),'y':max(0,art['y']+cy*H-hw*W*.9),'width':2*hw*W,'height':hw*W*1.8}
        row=[Image.open(io.BytesIO(p.screenshot(clip=clip)))]
        p.evaluate(f"()=>{{BW.Bounce.tap(document.querySelector('.rv-turn img'),'{pid}',null,{{quiet:true}})}}"); now=0.0; T=1000
        for x in ts.split(','):
            x=float(x)
            while now<x-1e-6:
                now+=1/60; T+=1000/60; p.evaluate(f"()=>{{const q=window.__raf;window.__raf=[];q.forEach(f=>f({T}))}}")
            row.append(Image.open(io.BytesIO(p.screenshot(clip=clip))))
        rows.append(row); p.reload(); p.wait_for_selector('.rv-turn .card')
    b.close()
h=230; rows=[[i.convert('RGB').resize((round(i.width*h/i.height),h)) for i in r] for r in rows]
o=Image.new('RGB',(max(sum(i.width+4 for i in r) for r in rows),(h+4)*len(rows))); y=0
for r in rows:
    x=0
    for i in r: o.paste(i,(x,y)); x+=i.width+4
    y+=h+4
o.save(out,quality=88); print(o.size)
