# Does anything move that should not? python3 test/still.py ids...   Steps a hard slap on every piece by hand and compares each frame with the painting, pixel by pixel.
import sys; sys.path.insert(0,'/home/claude/booty/test'); import review as R, base64, json
from playwright.sync_api import sync_playwright
import numpy as np, cv2
ids=sys.argv[1:] or None; T=[.03,.07,.12,.2,.3,.45,.7]; bad=[]
JS="""async([id,T])=>{const im=new Image();im.src='art/'+id+'.webp';await im.decode();const host=document.createElement('div');const W=Math.min(520,im.naturalWidth);host.style.cssText='position:fixed;left:0;top:0;width:'+W+'px;z-index:99999;background:#000';im.style.cssText='width:100%;display:block';host.append(im);document.body.append(host);
 const cut=BW.Bounce._.cutout(id);if(!cut.complete)await new Promise(r=>{cut.addEventListener('load',r);cut.addEventListener('error',r)});const out=[];const F=BW.Bounce.parts(id);
 const grab=(c)=>c.toDataURL('image/png');let base=null;
 for(let n=0;n<F.z.length;n++){const z=F.z[n],m=BW.Bounce._.begin(im,id);if(!m){out.push([n,'nobody']);continue}m.last=1e15;const q=im.getBoundingClientRect(),at={x:q.left+z.x*q.width,y:q.top+z.y*q.height};if(!base){BW.Bounce._.paint(m);base=grab(m.over)}
  BW.Bounce.slap(im,id,at,{dx:.75,dy:-.65,force:1.5,quiet:true});m.slow=0;m.fx.length=0;m.last=1e15;let t=0,fr=[];for(const w of T){while(t<w-1e-4){const d=Math.min(1/120,w-t);BW.Bounce._.advance(m,d);t+=d;m.last=1e15}m.fx.length=0;const ok=BW.Bounce._.paint(m);fr.push([ok!==false,grab(m.over)])}out.push([n,z.name,z.q,fr]);BW.Bounce.stop(im)}
 host.remove();return {base,out,webgl:BW.Bounce.webgl()}}"""
dec=lambda u: cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',')[1]),np.uint8),1).astype(np.int16)
with sync_playwright() as pw:
    b,c,p=R.open_(pw,'desk'); p.evaluate("()=>{window.__bounceLog=(e)=>{console.error('BOUNCE '+(e&&e.message||e))}}"); ids=ids or p.evaluate("Object.keys(BW.BODY)")
    for i in ids:
        r=p.evaluate(JS,[i,T]); base=dec(r['base']); h,w=base.shape[:2]; m=cv2.resize(cv2.imread(f'/home/claude/booty/site/art/m/{i}.webp'),(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255; hid,front,mov=m[...,0],m[...,1],m[...,2]
        near=cv2.dilate((hid>.02).astype(np.uint8),np.ones((3,3),np.uint8)); reach=max(8,int(.05*w)); zone=cv2.dilate((hid>.02).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*reach+1,2*reach+1))); outside=zone==0; infront=cv2.erode((front>.98).astype(np.uint8),np.ones((3,3),np.uint8))>0
        line=[]
        for n,name,*rest in r['out']:
            if name=='nobody': line.append(f'{n}:no body'); bad.append((i,n,'no body')); continue
            q,fr=rest; ins=0; out=0; fr_=0
            for ok,u in fr:
                if not ok: bad.append((i,n,'not drawn'))
                d=np.abs(dec(u)-base).max(2); ins=max(ins,float((d[mov>.5]>14).mean()) if (mov>.5).any() else 0); out=max(out,int(d[outside].max()) if outside.any() else 0); fr_=max(fr_,int(d[infront].max()) if infront.any() else 0)
            line.append(f'{n}{name[:5]} moves {ins*100:.0f}% out {out} front {fr_}')
            if out>3: bad.append((i,n,f'outside moved {out}'))
            if fr_>3: bad.append((i,n,f'front moved {fr_}'))
            if ins<.004 and 'stone' not in name: bad.append((i,n,'hardly moves'))
        print(i,'|',' | '.join(line),flush=True)
    print('webgl2',r['webgl'],'errors',p.errs[:4]); b.close()
print('ALL STILL' if not bad else f'{len(bad)} to look at',bad[:12])
