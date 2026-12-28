# every card's zones drawn on its painting, cropped round the action: a quick look at whether each circle sits on one cheek
import json,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
R='/home/claude/booty/'
P=json.loads(subprocess.check_output(['node','-e',"global.window={};global.BW=window.BW={};require('%ssite/game/paintings.js');console.log(JSON.stringify(window.BW.PAINT))"%R]))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
ids=[i for i in P if not i.startswith('sx')]; W,H,C,RW=172,150,10,9; n=0
for q in range(0,len(ids),C*RW):
    o=Image.new('RGB',(C*W,RW*H))
    for k,i in enumerate(ids[q:q+C*RW]):
        im=Image.open(R+'site/art/%s.webp'%i).convert('RGB'); w,h=im.size; c=P[i]['c']; d=ImageDraw.Draw(im)
        for m,(x,y,r) in enumerate(c): d.ellipse([(x-r)*w,y*h-r*w,(x+r)*w,y*h+r*w],outline=['#00ffff','#ff40ff','#ffff00','#40ff40'][m%4],width=max(3,w//220))
        x0=min((a-r)*w for a,_,r in c); x1=max((a+r)*w for a,_,r in c); y0=min(b*h-r*w for _,b,r in c); y1=max(b*h+r*w for _,b,r in c); cx,cy=(x0+x1)/2,(y0+y1)/2; s=max((x1-x0)/W,(y1-y0)/H)*1.45
        t=im.crop((round(cx-W*s/2),round(cy-H*s/2),round(cx+W*s/2),round(cy+H*s/2))).resize((W-2,H-2),Image.LANCZOS); ImageDraw.Draw(t).text((3,1),i+P[i]['j'],fill='white',font=f,stroke_width=2,stroke_fill='black'); o.paste(t,(k%C*W,k//C*H))
    o.save(R+'sheets/z%d.jpg'%n,quality=80); n+=1
print(n)
