# full-size and small WebP copies of every painting. Strixa's two sides keep their full size, for zooming in.
import os,sys
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
R='/home/claude/booty/'; ALL=['sx01','sx01b']+[f'{t}{n:02d}' for t in ['pe','bu','pi','st','ma','gr'] for n in range(1,31)]
def go(i):
    im=Image.open(R+f'raw/{i}.png').convert('RGB'); w,h=im.size
    im.save(R+f'site/art/{i}.webp','WEBP',quality=84 if i[:2]=='sx' else 82,method=4)
    s=im.resize((400,round(400*h/w)),Image.LANCZOS); s.save(R+f'site/art/s/{i}.webp','WEBP',quality=76,method=4)
    return os.path.getsize(R+f'site/art/{i}.webp'),os.path.getsize(R+f'site/art/s/{i}.webp'),(w,h)
if __name__=='__main__':
    ids=sys.argv[1:] or ALL
    os.makedirs(R+'site/art/s',exist_ok=True)
    with ProcessPoolExecutor(2) as ex: r=list(ex.map(go,ids))
    print(len(ids),'paintings, full MB',round(sum(x[0] for x in r)/1e6,1),'max KB',max(x[0] for x in r)/1e3,'small MB',round(sum(x[1] for x in r)/1e6,1)); print(set(x[2] for x in r))
