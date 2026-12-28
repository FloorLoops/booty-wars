# does a finger do what it should? tap, double tap, flick, pull, slap tool, a flick that starts outside: python3 test/touch.py phone|desk
import sys; sys.path.insert(0,'/home/claude/booty/test'); import review as R
from playwright.sync_api import sync_playwright
kind=sys.argv[1]; bad=[]
def ok(n,v,e=''): print(('ok   ' if v else 'FAIL ')+n,e); (not v) and bad.append(n)
with sync_playwright() as pw:
    b,c,p=R.open_(pw,kind)
    p.evaluate("""()=>{window.__log=[];for(const k of ['tap','slap']){}
      const s=BW.sound;BW.sound=(n,x)=>{if(n==='poke'||n==='slap')window.__log.push(n+':'+(x&&x.m));return s(n,x)}}""")
    log=lambda: p.evaluate("()=>{const l=window.__log;window.__log=[];return l}")
    def at(pid,zn,qx=0,qy=0):
        art=p.locator('.rv-turn .card-art').bounding_box(); z=p.evaluate(f"(()=>{{const z=BW.Bounce.parts('{pid}').z[{zn}];return [z.x,z.y,z.R]}})()"); im=p.evaluate("()=>{const i=document.querySelector('.rv-turn img');return [i.naturalWidth,i.naturalHeight,i.clientWidth,i.clientHeight]}"); r=p.locator('.rv-turn img').bounding_box(); k=r['width']/im[2]
        sc=max(im[2]/im[0],im[3]/im[1])*k; W,H=im[0]*sc,im[1]*sc; return (r['x']-(W-r['width'])/2+z[0]*W+qx*z[2]*W, r['y']-(H-r['height'])/2+z[1]*H+qy*z[2]*W, z[2]*W)
    def go(pid): p.evaluate(f"BW.Review.go('{pid}')"); p.wait_for_function(f"()=>{{const i=document.querySelector('.rv-turn img');return i&&i.src.includes('/{pid}.webp')&&i.complete&&i.naturalWidth}}"); p.wait_for_timeout(500); log()
    moving=lambda: p.evaluate("()=>{const m=[...BW.Bounce.live.values()][0];return m?m.z.map(z=>!z.still):[]}")
    def flick(a,b,ms=90):
        n=3 if kind=='phone' else 6; pts=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)]
        if kind=='phone':
            cdp=p.context.new_cdp_session(p); T=lambda ty,q: cdp.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[{'x':q[0],'y':q[1]}] if q else []}); T('touchStart',pts[0]); [T('touchMove',q) for q in pts[1:]]; T('touchEnd',None)
        else: p.mouse.move(*pts[0]); p.mouse.down(); [p.mouse.move(*q) for q in pts[1:]]; p.mouse.up()
    go('gr03'); x,y,r=at('gr03',1); R.tap(p,kind,x,y); p.wait_for_timeout(120); m=moving(); ok('a tap jiggles the cheek it lands on, not the other',log()==['poke:skin'] and m[1] and not m[0],m)
    p.wait_for_timeout(700); R.tap(p,kind,x,y); p.wait_for_timeout(110); R.tap(p,kind,x,y); p.wait_for_timeout(100); ok('a second tap slaps',log()==['poke:skin','slap:skin'])
    p.wait_for_timeout(1200); flick((x-r*.6,y),(x+r*.7,y-r*.2)); p.wait_for_timeout(120); l=log(); ok('a flick slaps',l==['slap:skin'],l)
    p.wait_for_timeout(6500); x0,y0,r0=at('gr03',2); R.tap(p,kind,x0,y0); p.wait_for_timeout(120); m=moving(); ok('a thigh moves on its own',m[2] and not m[1] and not m[0],m); log()
    p.wait_for_timeout(1200); pts=[(x,y+k*r*.12) for k in range(9)]; R.drag(p,kind,pts); p.wait_for_timeout(60); l=log(); print('     drag gave',l)
    p.wait_for_timeout(900); ox=x+r*2.1; flick((ox,y),(x-r*.2,y)); p.wait_for_timeout(100); l=log(); ok('a flick that starts beside it still lands',l==['slap:skin'],l)
    p.locator('[data-tool=slap]').click(); p.wait_for_timeout(800); log(); R.tap(p,kind,x,y); p.wait_for_timeout(100); l=log(); ok('the slap tool: one tap, one slap',l==['slap:skin'],l)
    p.wait_for_timeout(500); p.screenshot(path=f'shots/touch-{kind}.png'); ok('tools fit on one line',p.evaluate("(()=>{const b=[...document.querySelectorAll('.rv-t')].map(x=>x.getBoundingClientRect());return b.every(q=>Math.abs(q.top-b[0].top)<2&&q.right<=innerWidth)&&[...document.querySelectorAll('.rv-t')].every(x=>x.scrollWidth<=x.clientWidth+1)})()")); ok('no sideways scroll',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    go('st17'); x,y,r=at('st17',0); R.tap(p,kind,x,y); p.wait_for_timeout(150); l=log(); m=moving(); ok('one plate rattles, the other does not',l==['slap:plate'] and m[0] and not m[1],(l,m))
    p.locator('[data-tool=wobble]').click()
    for pid in ['pe14','bu27','st22','sx01','sx01b','st13','ma09']:
        go(pid); n=p.evaluate(f"BW.Bounce.parts('{pid}').z.length")
        for zn in range(n):
            x,y,r=at(pid,zn); R.tap(p,kind,x,y); p.wait_for_timeout(60)
        p.evaluate("()=>{const i=document.querySelector('.rv-turn img');for(let k=0;k<6;k++)BW.Bounce.slap(i,i.src.split('/').pop().slice(0,-5),null)}"); p.wait_for_timeout(500)
    ok('no errors',not p.errs,p.errs[:4]); b.close()
print('FAILED' if bad else 'all good',bad)
