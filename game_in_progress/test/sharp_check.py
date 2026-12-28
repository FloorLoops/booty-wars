# every sharpened painting against its original: is it the same picture, are there broken tiles, which corner changed most?
import cv2, numpy as np, os, sys
R='/home/claude/booty/'; ids=[f'{t}{n:02d}' for t in ['pe','bu','pi','st','ma','gr'] for n in range(1,31)]; rows=[]; bad=[]
for i in ids:
    if i=='st16' or not os.path.exists(R+f'raw/hi/{i}.png'): continue
    a=cv2.imread(R+f'raw/{i}.png'); b=cv2.imread(R+f'raw/hi/{i}.png'); h,w=a.shape[:2]
    if b.shape[:2]!=(2*h,2*w): bad.append((i,'size',b.shape)); continue
    d=cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA); e=cv2.GaussianBlur(cv2.absdiff(a,d),(0,0),3).max(2); m=e.mean(); y,x=np.unravel_index(e.argmax(),e.shape)
    g=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY).astype(np.float32); v=np.abs(np.diff(g,axis=1)).mean(0); s=max((v[k-1]/(np.median(v[max(0,k-9):k+9])+1e-6) for k in range(512,2*w,512)),default=0); v=np.abs(np.diff(g,axis=0)).mean(1); s=max(s,max((v[k-1]/(np.median(v[max(0,k-9):k+9])+1e-6) for k in range(512,2*h,512)),default=0))
    rows.append((float(e.max()),i,round(float(m),2),(int(x),int(y)),round(float(s),2)))
rows.sort(reverse=True); print(len(rows),'checked, wrong size:',bad); print('average change (0-255):',round(np.mean([r[2] for r in rows]),2)); print('worst spots:',[(r[1],round(r[0],1),r[3]) for r in rows[:9]]); print('strongest tile edge (1 = none):',sorted([(r[4],r[1]) for r in rows],reverse=True)[:4])
c=[]
for r in rows[:9]:
    a=cv2.imread(R+f'raw/{r[1]}.png'); b=cv2.imread(R+f'raw/hi/{r[1]}.png'); h,w=a.shape[:2]; x=min(max(r[3][0]-80,0),w-160); y=min(max(r[3][1]-80,0),h-160)
    q=cv2.hconcat([cv2.resize(a[y:y+160,x:x+160],(320,320),interpolation=cv2.INTER_CUBIC),b[2*y:2*y+320,2*x:2*x+320]]); cv2.putText(q,r[1],(6,24),0,.8,(255,255,255),2); c.append(q)
while len(c)<9: c.append(np.zeros((320,640,3),np.uint8))
cv2.imwrite('/tmp/worst.jpg',cv2.vconcat([cv2.hconcat(c[k:k+3]) for k in (0,3,6)]),[1,90])
