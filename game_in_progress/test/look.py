# quick looks: python3 test/look.py <phone|desk> <steps...>   writes shots/<name>.png
import sys,json
from playwright.sync_api import sync_playwright
PHONE=dict(viewport={'width':390,'height':760},device_scale_factor=2,is_mobile=True,has_touch=True)
DESK=dict(viewport={'width':1366,'height':800},device_scale_factor=1)
URL='http://127.0.0.1:8123/index.html'
def boot(pw,kind,**kw):
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    c=b.new_context(**{**(PHONE if kind=='phone' else DESK),**kw}); p=c.new_page(); p.errs=[]
    p.on('console',lambda m: m.type=='error' and p.errs.append(m.text)); p.on('pageerror',lambda e: p.errs.append('UNCAUGHT '+str(e)))
    p.on('requestfailed',lambda r: p.errs.append('FAILED '+r.url))
    return b,c,p
SEED='''()=>{const S=BW.Save,d=S.data;BW.STARTERS[0].ids.forEach(i=>S.give(i));let n=0;for(const c of BW.CARDS){if(n++%3)S.give(c.id,2)}d.starter='pe01';d.coins=640;d.packs=3;d.decks=[{id:'d1',n:'Nectarine',ids:BW.STARTERS[0].ids.slice()},{id:'d2',n:'Everything Firm',ids:BW.autoDeck(d.own,{types:BW.FIRM})}];d.active='d1';BW.CAMPAIGN.slice(0,7).forEach(b=>d.done[b.id]=1);S.touch();BW.go('home')}'''
if __name__=='__main__':
    kind=sys.argv[1]; todo=sys.argv[2:]
    with sync_playwright() as pw:
        b,c,p=boot(pw,kind); p.goto(URL); p.wait_for_selector('.page'); p.wait_for_timeout(500)
        for t in todo:
            if t=='start': p.screenshot(path=f'shots/{kind}-start.png')
            elif t=='seed': p.evaluate(SEED); p.wait_for_timeout(300)
            else:
                name,*arg=t.split(':'); 
                if name=='card': p.evaluate(f"()=>{{BW.UI.closeAll();BW.Card.show('{arg[0]}',{{}})}}"); p.wait_for_timeout(700); p.screenshot(path=f'shots/{kind}-card-{arg[0]}.png')
                else:
                    p.evaluate(f"()=>{{BW.UI.closeAll();BW.go('{name}')}}"); p.wait_for_timeout(700); p.screenshot(path=f'shots/{kind}-{name}.png',full_page='full' in arg)
                sw=p.evaluate('[document.documentElement.scrollWidth,innerWidth]'); 
                if sw[0]>sw[1]: print('SIDEWAYS',t,sw)
        print(kind,'errors',p.errs[:8]); b.close()
