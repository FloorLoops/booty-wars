# grid sheets for measuring: grid.py out.jpg cols cellw id...   lines every 10%, labels every 20%
import sys,json,os
from PIL import Image,ImageDraw,ImageFont
out,cols,cw=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ids=sys.argv[4:]
P=json.load(open('/home/claude/booty/paint/cheeks.json')) if os.path.exists('/home/claude/booty/paint/cheeks.json') and os.environ.get('MARK') else {}
ims=[(i,Image.open(f'/home/claude/booty/raw/{i}.png').convert('RGB')) for i in ids]
ch=max(int(cw*im.height/im.width) for _,im in ims); rows=-(-len(ims)//cols)
S=Image.new('RGB',(cols*cw,rows*(ch+18)),(20,20,20)); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14); g=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',10)
for n,(i,im) in enumerate(ims):
    x,y=n%cols*cw,n//cols*(ch+18)+18; w,h=cw-4,int((cw-4)*im.height/im.width); im=im.resize((w,h),Image.LANCZOS)
    o=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(o)
    if not os.environ.get('MARK'):
        for k in range(1,10):
            a=150 if k==5 else 80
            d.line([(w*k/10,0),(w*k/10,h)],fill=(255,255,255,a)); d.line([(0,h*k/10),(w,h*k/10)],fill=(255,255,255,a))
            if k%2==0: d.text((w*k/10+1,1),str(k*10),fill=(255,255,0,255),font=g); d.text((1,h*k/10+1),str(k*10),fill=(255,255,0,255),font=g)
    for q,c in enumerate(P.get(i,[])):
        r=c[2]*w; d.ellipse([c[0]*w-r,c[1]*h-r,c[0]*w+r,c[1]*h+r],outline=[(0,255,255,255),(255,60,255,255),(255,255,0,255),(0,255,0,255)][q%4],width=2)
    im=im.convert('RGBA'); im.alpha_composite(o); S.paste(im.convert('RGB'),(x,y)); ImageDraw.Draw(S).text((x+3,y-17),i,fill=(255,230,120),font=f)
S.save(out,quality=88)
