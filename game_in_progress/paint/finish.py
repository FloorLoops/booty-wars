"""raw/combo/<id>.png -> the master, the page's big and small copies, and a whole-picture cell for tracing. Then a ruler sheet: python3 paint/finish.py <ids>"""
import cv2,sys,json,numpy as np
R='/home/claude/booty/'
def ruler(i,h=760,src=None):
    im=src if src is not None else cv2.imread(R+f'site/art/{i}.webp'); H,W=im.shape[:2]; s=h/H; c=cv2.resize(im,(round(W*s),h),interpolation=cv2.INTER_AREA); u=max(W,H)/322*s; o=c.copy(); n=0
    while n*u<max(c.shape[:2]):
        q=round(n*u)
        if n%20==0: cv2.line(o,(q,0),(q,h),(255,255,255),1); cv2.line(o,(0,q),(c.shape[1],q),(255,255,255),1)
        n+=1
    c=cv2.addWeighted(o,.38,c,.62,0)
    for n in range(0,322,20):
        q=round(n*u)
        for p,ok in (((q+1,10),q<c.shape[1]),((1,q+10),q<h and n)):
            if ok: cv2.putText(c,str(n),p,0,.36,(0,0,0),3); cv2.putText(c,str(n),p,0,.36,(0,255,255),1)
    cv2.putText(c,i,(6,h-8),0,.7,(0,0,0),5); cv2.putText(c,i,(6,h-8),0,.7,(255,255,255),2); return c
def sheet(ids,out,h=760,per=4):
    rows=[]; 
    for a in range(0,len(ids),per):
        r=[ruler(i,h) for i in ids[a:a+per]]; rows.append(np.hstack(r))
    w=max(r.shape[1] for r in rows); cv2.imwrite(out,np.vstack([cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],cv2.BORDER_CONSTANT) for r in rows]),[1,86])
if __name__=='__main__':
    ids=[a for a in sys.argv[1:] if not a.startswith('-')]; cells=json.load(open(R+'paint/cells.json'))
    for i in ids:
        m=cv2.imread(R+f'raw/combo/{i}.png'); tall=m.shape[0]>m.shape[1]; w,h=(1536,2048) if tall else (2080,1664); o=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA); cv2.imwrite(R+f'raw/hi/{i}.png',o)
        cv2.imwrite(R+f'site/art/{i}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,84 if i[:2]=='sx' else 82]); cv2.imwrite(R+f'site/art/s/{i}.webp',cv2.resize(o,(400,round(400*h/w)),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78]); cells[i]=[0,0,max(w,h),w,h]
    json.dump(cells,open(R+'paint/cells.json','w')); sheet(ids,'/tmp/cmp/ruler.jpg')
