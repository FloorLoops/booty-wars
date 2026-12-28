"""Pack a film for the page: python3 paint/film_pack.py <id> [kilobits a second]
site/art/film/<id>.mp4      the film
raw/film/<id>.json          where every spot of the painting is in each frame, squeezed to a handful of slow waves (game/films.js is built from these by films_js.py)"""
import numpy as np,cv2,json,subprocess,sys,os
R='/home/claude/booty/'; i=sys.argv[1]; crf=sys.argv[2] if len(sys.argv)>2 else '5200'; z=np.load(R+f'raw/film/{i}.npz'); D=z['d'].astype(np.float64); n,gh,gw,_=D.shape
M=cv2.imread(R+f'site/art/m/{i}.webp'); fl=np.maximum(M[...,0],M[...,2]).astype(np.float32)/255; bx=json.load(open(R+'raw/faces/boxes.json')).get(i); S=cv2.imread(R+f'raw/combo/{i}.png').shape
k=fl.copy()
if bx: h,w=fl.shape; x,y,s=[q/S[1]*w for q in bx]; k[int(y+s*.1):int(y+s*.95),int(x+s*.1):int(x+s*.9)]=1
k=cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61))); k=cv2.resize(k,(gw,gh),interpolation=cv2.INTER_AREA); u=cv2.resize(z['use'],(gw,gh),interpolation=cv2.INTER_AREA)
# trust the drift where the painting itself is on show and nothing jumps; fill the rest of her from its neighbours
jump=np.abs(D).max((0,3)); t=(u**2)*(jump<.02)*(k>.2); t=np.maximum(t,1e-4*(k>.2)*(jump<.02)).astype(np.float32); W=cv2.GaussianBlur(t,(0,0),1.6)+1e-6; E=np.zeros_like(D)
for f in range(n):
    for c in (0,1): E[f,...,c]=cv2.GaussianBlur((D[f,...,c]*t).astype(np.float32),(0,0),1.6)/W
own=np.clip(t*1.6,0,1)[None,...,None]; E=D*own+E*(1-own); soft=cv2.GaussianBlur(cv2.dilate((k>.2).astype(np.float32),np.ones((3,3))),(0,0),1.3); E*=soft[None,...,None]; print('drift of her body: across %.4f down %.4f'%(np.abs(E[...,0]).max(),np.abs(E[...,1]).max()))
X=E[:n-1].reshape(n-1,-1); U,s,V=np.linalg.svd(X,full_matrices=False); r=7; A=U[:,:r]*s[:r]; B=V[:r]; m=np.abs(B).max(1); A=A*m; B=B/m[:,None]; err=np.abs(A@B-X); print('waves kept',r,'worst miss %.5f'%err.max(),'typical %.5f'%np.sqrt((err**2).mean()))
q=np.abs(A).max(); json.dump({'n':n-1,'fps':24,'g':[gw,gh],'q':round(q/127,8),'a':[[int(round(v/q*127)) for v in A[:,j]] for j in range(r)],'b':[[int(round(v*99)) for v in B[j]] for j in range(r)]},open(R+f'raw/film/{i}.json','w'),separators=(',',':'))
os.makedirs(R+'site/art/film',exist_ok=True); out=R+f'site/art/film/{i}.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-framerate','24','-i',R+f'raw/film/{i}/%04d.jpg','-frames:v',str(n-1),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-profile:v','high','-b:v',crf+'k','-maxrate','9000k','-bufsize','12000k','-g','48','-bf','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-an',out],check=True); print(os.path.getsize(out)//1024,'KB',os.path.getsize(R+f'raw/film/{i}.json')//1024,'KB of drift')
