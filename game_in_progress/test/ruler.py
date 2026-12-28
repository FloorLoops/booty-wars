# clean close-ups with a fine grid, for tracing cheeks and thighs by eye: python3 test/ruler.py -> sheets/r<n>.jpg
import json,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
R='/home/claude/booty/'
P=json.loads(subprocess.check_output(['node','-e',"global.window={};global.BW=window.BW={};require('%ssite/game/paintings.js');console.log(JSON.stringify(window.BW.PAINT))"%R]))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',12); fb=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',17)
a=sys.argv[1:]; ids=a or [i for i in P if not i.startswith('sx')]; C,RW,W,H=6,4,324,324
for q in range(0,len(ids),C*RW):
    o=Image.new('RGB',(C*W,min(RW,-(-len(ids[q:q+C*RW])//C))*H))
    for k,i in enumerate(ids[q:q+C*RW]):
        im=Image.open(R+'site/art/%s.webp'%i).convert('RGB'); w,h=im.size; c=P[i]['c']
        x0=min((a-r)*w for a,_,r in c); x1=max((a+r)*w for a,_,r in c); cy=sum(b for _,b,_ in c)/len(c)*h; cx=(x0+x1)/2; e=(x1-x0)/2; m=1.62 if len(c)==2 else 1.15; S=2*m*e; X0=cx-m*e; Y0=cy-S*0.36
        S=min(S,max(w,h)*1.02)
        t=im.crop((round(X0),round(Y0),round(X0+S),round(Y0+S))).resize((W-2,H-2),Image.LANCZOS).convert('RGBA'); g=Image.new('RGBA',t.size); D=ImageDraw.Draw(g); T=ImageDraw.Draw(t); step=5 if S/w<.75 else 10
        for v in range(0,101,step):
            X=(v/100*w-X0)/S*(W-2); Y=(v/100*h-Y0)/S*(H-2); hv=v%10==0
            if 0<=X<W: D.line([(X,0),(X,H)],fill=(255,255,0,95 if hv else 50),width=1); D.text((X+2,H-16),'%d'%v,fill=(255,255,120,255),font=f,stroke_width=2,stroke_fill=(0,0,0,255))
            if 0<=Y<H: D.line([(0,Y),(W,Y)],fill=(0,255,255,95 if hv else 50),width=1); D.text((1,Y+1),'%d'%v,fill=(150,255,255,255),font=f,stroke_width=2,stroke_fill=(0,0,0,255))
        D.text((W-56,1),i,fill='white',font=fb,stroke_width=3,stroke_fill='black'); t.alpha_composite(g); o.paste(t.convert('RGB'),(k%C*W,k//C*H))
    o.save(R+'sheets/r%d.jpg'%(q//(C*RW)),quality=84)
