# open each card on the mark-up page, slap it, take a picture mid-slap: python3 test/batch.py phone|desk id id ...
import sys; sys.path.insert(0,'/home/claude/booty/test'); import review as R
from playwright.sync_api import sync_playwright
import numpy as np, cv2
kind=sys.argv[1]; ids=sys.argv[2:]; bad=[]; out=[]
with sync_playwright() as pw:
    b,c,p=R.open_(pw,kind)
    for i in ids:
        p.evaluate(f"BW.Review.go('{i}')"); 
        try: p.wait_for_function(f"()=>{{const i=document.querySelector('.rv-turn img');return i&&i.src.includes('/{i}.webp')&&i.complete&&i.naturalWidth}}",timeout=15000)
        except Exception: bad.append((i,'picture did not load')); continue
        p.wait_for_timeout(250); n=p.evaluate(f"BW.Bounce.parts('{i}').z.length"); p.evaluate("()=>{const i=document.querySelector('.rv-turn img');BW.Bounce.slap(i,i.src.split('/').pop().slice(0,-5),null)}"); p.wait_for_timeout(90)
        live=p.evaluate("()=>[...BW.Bounce.live.values()].some(m=>m.z.some(z=>!z.still))"); 
        if not live: bad.append((i,'did not move'))
        s=cv2.imdecode(np.frombuffer(p.locator('.rv-turn').screenshot(type='jpeg',quality=80),np.uint8),1); s=cv2.resize(s,(300,round(300*s.shape[0]/s.shape[1])),interpolation=cv2.INTER_AREA); out.append(s)
    if p.evaluate('document.documentElement.scrollWidth>innerWidth'): bad.append(('page','sideways scroll'))
    p.evaluate("location.hash='all'"); p.wait_for_timeout(300); print('new filter:',p.evaluate("()=>{const b=[...document.querySelectorAll('.rv-lead .tabs button')].find(x=>x.textContent.startsWith('New'));if(!b)return 'none';b.click();return b.textContent+' shows '+document.querySelectorAll('.rv-all .grid > *').length}")); 
    if p.errs: bad.append(('errors',p.errs[:4]))
    b.close()
h=max(x.shape[0] for x in out); out=[cv2.copyMakeBorder(x,0,h-x.shape[0],0,6,cv2.BORDER_CONSTANT) for x in out]; per=9; rows=[np.hstack(out[a:a+per]) for a in range(0,len(out),per)]; w=max(r.shape[1] for r in rows); cv2.imwrite(f'/tmp/cmp/batch-{kind}.jpg',np.vstack([cv2.copyMakeBorder(r,0,6,0,w-r.shape[1],cv2.BORDER_CONSTANT) for r in rows]),[1,84])
print('FAILED' if bad else f'all good: {len(ids)}',bad)
