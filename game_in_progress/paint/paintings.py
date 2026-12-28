"""alts.json -> site/game/paintings.js, and repaint.json -> site/game/repaint.js. python3 paint/paintings.py [ids newly finished]"""
import json,re,sys,os
R='/home/claude/booty/'; A=json.load(open(R+'paint/alts.json')); p=R+'site/game/paintings.js'; s=open(p).read(); f=R+'paint/repaint.json'; N=json.load(open(f)) if os.path.exists(f) else {}
BASE={'sx01':2,'st16':2}
for i,t in A.items():
    s,n=re.subn(rf'(^    {i}: \{{ .*?alt: )".*" \}},$',lambda m:m[1]+json.dumps(t,ensure_ascii=False)+' },',s,flags=re.M); 
    if n!=1: print('no entry for',i,n)
open(p,'w').write(s)
for i in sys.argv[1:]:
    i=i[:-1] if i=='sx01b' else i; N.setdefault(i,BASE.get(i,1)+1)
json.dump(N,open(f,'w'))
open(R+'site/game/repaint.js','w').write('/* Which cards have been painted again, and how often. Marks made on an older painting are kept as earlier notes. */\nwindow.BW.ART = '+json.dumps(N)+';\n'); print(len(N),'repainted so far:',' '.join(N))
