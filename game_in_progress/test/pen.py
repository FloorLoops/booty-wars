# a stylus: draws, and a resting palm beside it leaves nothing behind
import sys,json; sys.path.insert(0,'/home/claude/booty/test'); import review as R
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,c,p=R.open_(pw,'phone'); r=R.box(p,'.rv-turn .card'); p.locator('[data-tool=pencil]').click(); cdp=c.new_cdp_session(p)
    ev=lambda ty,x,y: cdp.send('Input.dispatchMouseEvent',{'type':ty,'x':x,'y':y,'button':'left','buttons':0 if ty=='mouseReleased' else 1,'clickCount':1,'pointerType':'pen','force':.6})
    p.evaluate("()=>{window.__k=[];document.querySelector('.rv-stage').addEventListener('pointerdown',e=>__k.push(e.pointerType),true)}")
    x0,y0=r['x']+r['width']*.3,r['y']+r['height']*.3; ev('mousePressed',x0,y0); [ev('mouseMoved',x0+k*6,y0+k*4) for k in range(1,10)]
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0+120,'y':y0+160,'id':5}]}); cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    [ev('mouseMoved',x0+k*6,y0+k*4) for k in range(10,16)]; ev('mouseReleased',x0+90,y0+60); p.wait_for_timeout(300)
    print(p.evaluate('__k'),'lines',p.evaluate('BW.Review.marks.sx01.a.ink'),p.errs); b.close()
