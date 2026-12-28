# the mark-up page, driven by real touches and clicks, with a stand-in for the artifact's database
import sys,json
from playwright.sync_api import sync_playwright
KIND=sys.argv[1] if len(sys.argv)>1 else 'phone'
PHONE=dict(viewport={'width':412,'height':790},device_scale_factor=2.5,is_mobile=True,has_touch=True)
DESK=dict(viewport={'width':1366,'height':800},device_scale_factor=1)
STORE={}
FAKE='''()=>{const snap=(id,d)=>({id,exists:!!d,data:()=>d&&Object.freeze(JSON.parse(d)),metadata:{fromCache:false,hasPendingWrites:false}});const subs=[];
const pull=async p=>{const all=JSON.parse(await window.__list(p));return {docs:all.map(([i,d])=>snap(i,d)),size:all.length,empty:!all.length,metadata:{fromCache:false}}};
const db={doc:p=>({path:p,set:async v=>{await new Promise(r=>setTimeout(r,60));await window.__put(p,JSON.stringify(v));for(const s of subs)s()},get:async()=>{const all=JSON.parse(await window.__list(p.split('/').slice(0,-1).join('/')));const f=all.find(a=>a[0]===p.split('/').pop());return snap(p.split('/').pop(),f&&f[1])}}),
collection:p=>{if(p.split('/').length%2===0)throw new TypeError('even');return {onSnapshot:(n,e)=>{const go=()=>pull(p).then(n);subs.push(go);setTimeout(go,250);return()=>{}}}}};
window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'u_test'}:null}}'''
def open_(pw,kind,url='http://127.0.0.1:8123/review.html',fake=True,**kw):
    b=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    c=b.new_context(**{**(PHONE if kind=='phone' else DESK),**kw}); 
    c.expose_function('__put',lambda p,v: STORE.__setitem__(p,v)); c.expose_function('__list',lambda p: json.dumps([[k.split('/')[-1],v] for k,v in STORE.items() if k.rsplit('/',1)[0]==p]))
    if fake: c.add_init_script('('+FAKE+')()')
    p=c.new_page(); p.errs=[]
    p.on('console',lambda m: m.type=='error' and p.errs.append(m.text)); p.on('pageerror',lambda e: p.errs.append('UNCAUGHT '+str(e))); p.on('requestfailed',lambda r: 'ERR_ABORTED' not in (r.failure or '') and p.errs.append('FAILED '+r.url))
    p.goto(url); p.wait_for_selector('.rv-turn .card'); p.wait_for_function("()=>{const i=document.querySelector('.rv-turn img');return i&&i.complete&&i.naturalWidth}"); p.wait_for_timeout(500); return b,c,p
def box(p,q): return p.locator(q).first.bounding_box()
def drag(p,kind,pts):
    if kind=='phone':
        cdp=p.context.new_cdp_session(p); cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':pts[0][0],'y':pts[0][1]}]})
        for x,y in pts[1:]: cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]})
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:
        p.mouse.move(*pts[0]); p.mouse.down(); [p.mouse.move(x,y) for x,y in pts[1:]]; p.mouse.up()
def tap(p,kind,x,y): p.touchscreen.tap(x,y) if kind=='phone' else p.mouse.click(x,y)
if __name__=='__main__':
    with sync_playwright() as pw:
        b,c,p=open_(pw,KIND); s=lambda n: p.screenshot(path=f'shots/rv-{KIND}-{n}.png')
        s('front'); print('sideways',p.evaluate('[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight]'), p.locator('.rv-saved').inner_text())
        p.get_by_role('tab',name='Back').click(); p.wait_for_timeout(900); s('back')
        r=box(p,'.rv-turn .card'); tap(p,KIND,r['x']+r['width']*.45,r['y']+r['height']*.36); p.wait_for_timeout(170); s('jig1'); p.wait_for_timeout(150); s('jig2'); p.wait_for_timeout(3000)
        print('hash',p.evaluate('location.hash'),'errors',p.errs[:5]); b.close()
