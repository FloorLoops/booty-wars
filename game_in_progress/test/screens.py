# every screen at five sizes: sideways scroll, small text, small touch targets, text cut off, overlapping controls
import sys; sys.path.insert(0,'/home/claude/booty/test')
from look import *
JS='''()=>{const W=document.documentElement.clientWidth,out={};const vis=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return null;const s=getComputedStyle(e);if(s.visibility==='hidden'||s.opacity==='0')return null;return r};
if(document.documentElement.scrollWidth>W||document.body.scrollWidth>W)out.side=[document.documentElement.scrollWidth,W];
const wide=[...document.querySelectorAll('body *')].filter(e=>{const r=vis(e);return r&&(r.right>W+1||r.left<-1)&&!e.closest('.hand,.fx,.pull,.hero,.start-pic,.pack,.toast')}).slice(0,4).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().left)+'..'+Math.round(e.getBoundingClientRect().right));if(wide.length)out.wide=wide;
const small={};for(const e of document.querySelectorAll('body *')){if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;if(!vis(e)||e.closest('[aria-hidden=true] i'))continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f<13)small[e.tagName+'.'+e.className+'|'+f.toFixed(1)]=e.textContent.slice(0,20)}if(Object.keys(small).length)out.small=small;
const tiny={};for(const e of document.querySelectorAll('button,select,input,a,[role=button]')){const r=vis(e);if(!r)continue;let q=e.matches('input[type=checkbox]')?e.closest('label').getBoundingClientRect():r;if(q.width<43.5||q.height<43.5)tiny[e.tagName+'.'+e.className+(e.id?'#'+e.id:'')]=Math.round(q.width)+'x'+Math.round(q.height)}if(Object.keys(tiny).length)out.tiny=tiny;
const cut=[];for(const e of document.querySelectorAll('button,h1,h2,h3,.btn,small,b,dd,.nm,.mn')){if(!vis(e))continue;if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&e.clientWidth>0&&!e.closest('.card')&&!e.matches('.mini,.pull'))cut.push(e.tagName+'.'+e.className+':'+e.textContent.slice(0,26)+' '+e.scrollWidth+'>'+e.clientWidth)}if(cut.length)out.cut=[...new Set(cut)].slice(0,8);
return out}'''
SIZES={'360':(360,640,1),'390':(390,760,1),'430':(430,840,1),'768':(768,1000,1),'1024':(1024,700,0),'1366':(1366,800,0),'1920':(1920,1000,0),'land':(800,370,1)}
SHEETS={'brief':"BW.Screens.brief(BW.CAMPAIGN[9])",'boss':"BW.Screens.brief(BW.CAMPAIGN[24])",'cardlook':"BW.Card.show('st17',{list:['st17','pe01']})",'novalook':"BW.Card.show('pe16',{list:['st17','pe16']})",'auto':"(BW.go('deck'),setTimeout(()=>document.querySelector('#auto').click(),120))"}
with sync_playwright() as pw:
    for k,(w,h_,touch) in SIZES.items():
        b,c,p=boot(pw,'phone' if touch else 'desk',viewport={'width':w,'height':h_}); p.goto(URL); p.wait_for_selector('.page'); p.wait_for_timeout(300)
        r=p.evaluate(JS); 
        if r: print(k,'start',json.dumps(r))
        p.evaluate(SEED); p.wait_for_timeout(200)
        for n in ['home','campaign','versus','packs','cards','decks','deck','options','rules']:
            p.evaluate(f"BW.go('{n}')"); p.wait_for_timeout(250); r=p.evaluate(JS)
            if r: print(k,n,json.dumps(r)[:900])
            if n=='deck':
                t=p.query_selector('.tabs button[data-t=add]'); 
                if t and t.is_visible(): t.click(); p.wait_for_timeout(150); r=p.evaluate(JS); r and print(k,'deck-add',json.dumps(r)[:700])
        for n,js in SHEETS.items():
            p.evaluate("()=>{BW.UI.closeAll();BW.go('home')}"); p.wait_for_timeout(120); p.evaluate("()=>{"+js+"}"); p.wait_for_timeout(300); r=p.evaluate(JS)
            if r: print(k,n,json.dumps(r)[:900])
        if p.errs: print(k,'ERRORS',p.errs[:5])
        b.close()
print('done')
