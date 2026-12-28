# stills of the living painting: python3 test/alive.py out.jpg id t,t,t
import sys,io; sys.path.insert(0,'/home/claude/booty/test'); import review as R
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
out,pid,ts=sys.argv[1],sys.argv[2],[float(x) for x in sys.argv[3].split(',')]
with sync_playwright() as pw:
    b,c,p=R.open_(pw,'desk',viewport={'width':1100,'height':900}); p.evaluate(f"BW.Review.go('{pid}')"); p.wait_for_function(f"()=>{{const i=document.querySelector('.rv-turn img');return i&&i.src.includes('/{pid}.webp')&&i.complete&&i.naturalWidth}}"); p.wait_for_timeout(5200)
    p.evaluate("()=>{window.__raf=[];window.requestAnimationFrame=f=>{window.__raf.push(f);return 1};document.querySelectorAll('.foil,.spark').forEach(x=>x.remove())}")
    art=p.locator('.rv-turn .card-art').bounding_box(); clip={k:art[k] for k in ('x','y','width','height')}
    fr=[Image.open(io.BytesIO(p.screenshot(clip=clip))).convert('RGB')]
    p.evaluate(f"()=>BW.Bounce.alive(document.querySelector('.rv-turn img'),'{pid}')"); now=0; T=1000
    for t in ts:
        while now<t-1e-6:
            now+=1/30; T+=1000/30; p.evaluate(f"()=>{{const q=window.__raf;window.__raf=[];q.forEach(f=>f({T}))}}")
        fr.append(Image.open(io.BytesIO(p.screenshot(clip=clip))).convert('RGB'))
    print(p.errs, p.evaluate('BW.Bounce.live.size'), p.evaluate('BW.Bounce.webgl()')); b.close()
h=640; f=[i.resize((round(i.width*h/i.height),h)) for i in fr]; o=Image.new('RGB',(sum(i.width+4 for i in f),h)); x=0
for i in f: o.paste(i,(x,0)); x+=i.width+4
o.save(out,quality=88); print(o.size)
