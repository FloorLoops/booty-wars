"""python3 paint/refs.py name id id ... -> /tmp/up2/name.jpg, a row of old cards to use as reference"""
import cv2,sys,numpy as np,os
n,ids=sys.argv[1],sys.argv[2:]; r=[]
for i in ids: im=cv2.imread(f'/home/claude/booty/raw/hi/{i}.png'); h=1200 if im.shape[0]>im.shape[1] else 900; r.append(cv2.resize(im,(round(h*im.shape[1]/im.shape[0]),h),interpolation=cv2.INTER_AREA))
f=f'/tmp/up2/{n}.jpg'; cv2.imwrite(f,np.hstack(r),[1,92]); print(n,os.path.getsize(f),np.hstack(r).shape)
