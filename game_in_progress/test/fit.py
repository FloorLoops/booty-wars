# every card at three widths: does the text fit, does the name fit, is anything under 13px?
import sys; sys.path.insert(0,'/home/claude/booty/test')
from look import *
JS='''async (W)=>{const out=[];const box=document.createElement('div');box.style.cssText='position:fixed;left:0;top:0;z-index:99;--cw:'+W+'px';document.body.append(box);await document.fonts.ready;
for(const c of BW.CARDS){box.replaceChildren(BW.Card.big(c.id,{still:true}));const k=box.firstChild,b=k.querySelector('.card-body'),i=k.querySelector('.card-in').getBoundingClientRect(),n=k.querySelector('.nm'),t=k.querySelector('.card-top').getBoundingClientRect();
const fe=k.querySelector('.ft'),ft=fe.offsetParent?fe.getBoundingClientRect():{bottom:0},rl=k.querySelector('.rules').getBoundingClientRect(),br=b.getBoundingClientRect();
const over=Math.round(Math.max(b.scrollHeight-b.clientHeight,ft.bottom-i.bottom,0)),nm=n.getBoundingClientRect();
const nameOver=n.scrollWidth>n.clientWidth+1||nm.height>t.height;const hit=[...k.querySelectorAll('.stat,.kindmark')].some(s=>{const r=s.getBoundingClientRect();return [...k.querySelectorAll('.rules p,.ft')].some(p=>{const g=document.createRange();g.selectNodeContents(p);return [...g.getClientRects()].some(q=>q.left<r.right-1&&q.right>r.left+1&&q.top<r.bottom-2&&q.bottom>r.top+2)})});
const li=k.querySelector('.line');const lr=document.createRange();lr.selectNodeContents(li);const lb=lr.getBoundingClientRect();const lhit=[...k.querySelectorAll('.stat,.kindmark')].some(s=>{const r=s.getBoundingClientRect();return lb.left<r.right-1&&lb.right>r.left+1&&lb.top<r.bottom-2&&lb.bottom>r.top+2});
const share=c.r&&BW.RARITY[c.r].full?Math.round((br.height/i.height)*100):0;const small=[...k.querySelectorAll('p,b,span')].filter(e=>e.textContent.trim()&&e.children.length===0&&parseFloat(getComputedStyle(e).fontSize)<13).length;
if(over>0||nameOver||hit||lhit||small||share>46)out.push([c.id,c.n,{over,nameOver,hit,lhit,small,share}])}
box.remove();return out}'''
with sync_playwright() as pw:
    b,c,p=boot(pw,'phone'); p.goto(URL); p.wait_for_selector('.page'); p.wait_for_timeout(400)
    for W in [250,272,300,310,317,343,440]:
        r=p.evaluate(JS,W); print(W,len(r)); [print('  ',x) for x in r[:60]]
    print(p.errs[:5]); b.close()
