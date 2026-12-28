# the zones up close, with a ruler: python3 test/zones2.py [ids...] -> sheets/y<n>.jpg
import json,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
R='/home/claude/booty/'
P=json.loads(subprocess.check_output(['node','-e',"global.window={};global.BW=window.BW={};require('%ssite/game/paintings.js');console.log(JSON.stringify(window.BW.PAINT))"%R]))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
a=sys.argv[1:]; ids=a or [i for i in P if not i.startswith('sx')]; C,RW,W,H=(7,4,270,270) if not a else (6,3,320,320)
for q in range(0,len(ids),C*RW):
    o=Image.new('RGB',(C*W,min(RW,-(-len(ids[q:q+C*RW])//C))*H))
    for k,i in enumerate(ids[q:q+C*RW]):
        im=Image.open(R+'site/art/%s.webp'%i).convert('RGB'); w,h=im.size; c=P[i]['c']; d=ImageDraw.Draw(im); lw=max(2,round(w/520))
        x0=min((a-r)*w for a,_,r in c); x1=max((a+r)*w for a,_,r in c); y0=min(b*h-r*w for _,b,r in c); y1=max(b*h+r*w for _,b,r in c); cx,cy=(x0+x1)/2,(y0+y1)/2; s=max((x1-x0),(y1-y0))/2*1.5
        for m,(x,y,r) in enumerate(c): d.ellipse([(x-r)*w,y*h-r*w,(x+r)*w,y*h+r*w],outline=['#00ffff','#ff40ff','#ffff00','#40ff40'][m%4],width=max(1,round(s/110)))
        X0,Y0=cx-s,cy-s; t=im.crop((round(X0),round(Y0),round(cx+s),round(cy+s))).resize((W-2,H-2),Image.LANCZOS); D=ImageDraw.Draw(t)
        for g in range(0,100,5):
            X=(g/100*w-X0)/(2*s)*(W-2); Y=(g/100*h-Y0)/(2*s)*(H-2)
            if 0<X<W: D.line([(X,H-8),(X,H)],fill='yellow',width=2); D.text((X-8,H-23),'%02d'%g,fill='yellow',font=f,stroke_width=2,stroke_fill='black')
            if 0<Y<H: D.line([(0,Y),(6,Y)],fill='yellow',width=2); D.text((8,Y-7),'%02d'%g,fill='yellow',font=f,stroke_width=2,stroke_fill='black')
        D.text((W-48,2),i,fill='white',font=f,stroke_width=2,stroke_fill='black'); o.paste(t,(k%C*W,k//C*H))
    o.save(R+'sheets/y%d.jpg'%(q//(C*RW)),quality=84)
