# slow-motion strip of one touch: python3 test/strip.py out.jpg id kind(slap|tap|pull) piece [dx dy f] ... frames at fixed times, stepped by hand so it is exact
import sys; sys.path.insert(0,'/home/claude/booty/test'); import review as R, json, base64
from playwright.sync_api import sync_playwright
import numpy as np, cv2
out=sys.argv[1]; jobs=[a.split(':') for a in sys.argv[2:]]; TIMES=[0,.03,.06,.1,.15,.21,.28,.38,.55,.8]
def strip(p,j,H=520,zoom=True):
    i,kind,n=j[0],j[1],int(j[2]); dx,dy,f=(float(j[3]),float(j[4]),float(j[5])) if len(j)>5 else (.75,-.65,1)
    p.evaluate(f"BW.Review.go('{i if i!='sx01b' else 'sx01'}')"); p.wait_for_function(f"()=>{{const i=document.querySelector('.rv-turn img');return i&&i.src.includes('/{i if i!='sx01b' else 'sx01'}.webp')&&i.complete&&i.naturalWidth}}",timeout=15000)
    fr=p.evaluate("""async([id,kind,n,dx,dy,f,T])=>{const im=new Image();im.src='art/'+id+'.webp';await im.decode();const host=document.createElement('div');host.style.cssText='position:fixed;left:0;top:0;width:'+Math.min(im.naturalWidth,innerWidth)+'px;z-index:99999;background:#000';im.style.cssText='width:100%;display:block';host.append(im);document.body.append(host);
      const cut=BW.Bounce._.cutout(id);if(!cut.complete)await new Promise(r=>{cut.addEventListener('load',r);cut.addEventListener('error',r)});const m=BW.Bounce._.begin(im,id),F=BW.Bounce.parts(id),z=F.z[n],q=im.getBoundingClientRect();m.last=1e15;const at={x:q.left+z.x*q.width,y:q.top+z.y*q.height},res=[];
      if(kind==='slap')BW.Bounce.slap(im,id,at,{dx,dy,force:f,quiet:true});else BW.Bounce.tap(im,id,at,{force:f,quiet:true});m.slow=0;m.last=1e15;let t=0;for(const w of T){while(t<w-1e-4){const d=Math.min(1/120,w-t);BW.Bounce._.advance(m,d);t+=d;m.last=1e15}const ok=BW.Bounce._.paint(m);res.push([ok,m.over.toDataURL('image/jpeg',.92)])}
      const box=[m.B.x0,m.B.y0/m.tall,m.B.g*m.B.nx,m.B.g*m.B.ny/m.tall];BW.Bounce.stop(im);host.remove();return {res,box,webgl:BW.Bounce.webgl()}}""",[i,kind,n,dx,dy,f,TIMES])
    ims=[cv2.imdecode(np.frombuffer(base64.b64decode(r[1].split(',')[1]),np.uint8),1) for r in fr['res']]; x,y,w,h=fr['box']; hh,ww=ims[0].shape[:2]
    if zoom: x0,x1=max(0,int((x-.03)*ww)),min(ww,int((x+w+.03)*ww)); y0,y1=max(0,int((y-.03)*hh)),min(hh,int((y+h+.03)*hh)); ims=[m[y0:y1,x0:x1] for m in ims]
    ims=[cv2.resize(m,(round(H*m.shape[1]/m.shape[0]),H),interpolation=cv2.INTER_AREA) for m in ims]
    for m,t in zip(ims,TIMES): cv2.putText(m,f'{t:.2f}',(6,22),0,.6,(0,0,0),4); cv2.putText(m,f'{t:.2f}',(6,22),0,.6,(255,255,255),1)
    print(i,kind,n,'drawn' if all(r[0] for r in fr['res']) else 'NOT DRAWN','webgl2',fr['webgl']); return np.hstack(ims)
with sync_playwright() as pw:
    b,c,p=R.open_(pw,'desk'); p.evaluate("()=>{window.__bounceLog=(e)=>{console.error('BOUNCE '+(e&&e.message||e))}}"); rows=[strip(p,j) for j in jobs]; print('errors',p.errs[:6]); b.close()
W=max(r.shape[1] for r in rows); cv2.imwrite(out,np.vstack([cv2.copyMakeBorder(r,0,4,0,W-r.shape[1],cv2.BORDER_CONSTANT) for r in rows]),[1,85])
