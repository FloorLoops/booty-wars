import sys; sys.path.insert(0,'/home/claude/booty/test')
from look import *
kind=sys.argv[1]
with sync_playwright() as pw:
    b,c,p=boot(pw,kind); p.goto(URL); p.wait_for_selector('.page'); p.evaluate(SEED); p.wait_for_timeout(200)
    tap=(lambda q:p.tap(q)) if kind=='phone' else (lambda q:p.click(q))
    tap('#next'); p.wait_for_timeout(500); p.screenshot(path=f'shots/{kind}-brief.png')
    tap('#fight'); p.wait_for_selector('#keep'); p.wait_for_timeout(400); p.screenshot(path=f'shots/{kind}-open.png')
    p.evaluate("window.__pace=.05"); tap('#keep'); p.wait_for_function("()=>BW.Battle.S&&!BW.Battle.busy&&BW.Battle.S.cur===0",timeout=20000); p.wait_for_timeout(300); p.screenshot(path=f'shots/{kind}-t1.png')
    # let a strong player play my side for some rounds, through the engine, to fill the table
    for r in range(int(sys.argv[2]) if len(sys.argv)>2 else 5):
        for q in range(30):
            a=p.evaluate("()=>{const S=BW.Battle.S;if(!S||S.over||S.cur!==0)return null;const a=BW.choose(S,3,{},Math.random);return a}")
            if not a: break
            p.evaluate("(a)=>{BW.Battle.perform(a)}",a)
            p.wait_for_function("()=>!BW.Battle.S||BW.Battle.S.over||(!BW.Battle.busy&&BW.Battle.S.cur===0)",timeout=30000)
            if a['t']=='end': break
    p.wait_for_timeout(400); p.screenshot(path=f'shots/{kind}-mid.png')
    p.evaluate("window.__pace=1")
    h=p.query_selector_all('.hand .mini'); 
    if h: (h[len(h)//2].tap if kind=='phone' else h[len(h)//2].click)(position={'x':14,'y':46}); p.wait_for_timeout(400); p.screenshot(path=f'shots/{kind}-card.png')
    p.keyboard.press('Escape'); m=p.query_selector('.mons.me .slot.can') or p.query_selector('.mons.me .slot:not(.empty)')
    if m: (m.tap if kind=='phone' else m.click)(); p.wait_for_timeout(260); p.screenshot(path=f'shots/{kind}-mon.png')
    print(kind,p.evaluate('[document.documentElement.scrollWidth,innerWidth]'),p.errs[:6]); b.close()
