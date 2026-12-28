# contact sheets: python3 sheet.py out.jpg cols cellw id id ...
import sys
from PIL import Image,ImageDraw,ImageFont
out,cols,cw=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ids=sys.argv[4:]
ims=[(i,Image.open(f'/home/claude/booty/raw/{i}.png').convert('RGB')) for i in ids]
ch=max(int(cw*im.height/im.width) for _,im in ims); rows=-(-len(ims)//cols)
S=Image.new('RGB',(cols*cw,rows*(ch+22)),(20,20,20)); d=ImageDraw.Draw(S); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
for n,(i,im) in enumerate(ims):
    x,y=n%cols*cw,n//cols*(ch+22); im=im.resize((cw,int(cw*im.height/im.width)),Image.LANCZOS); S.paste(im,(x,y+22)); d.text((x+4,y+2),i,fill=(255,230,120),font=f)
S.save(out,quality=85)
