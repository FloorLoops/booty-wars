# Redraw a painting at a higher resolution on the processor: tiles through a Real-ESRGAN network, then down to the size wanted.
import ncnn, numpy as np, cv2, sys, time
M='/tmp/up/x/models/'
def load(name, threads=2):
    n=ncnn.Net(); n.opt.use_vulkan_compute=False; n.opt.num_threads=threads; n.opt.use_fp16_arithmetic=False
    n.load_param(M+name+'.param'); n.load_model(M+name+'.bin'); return n
def up(net, bgr, scale, tile=256, pad=12):
    H,W=bgr.shape[:2]; out=np.zeros((H*scale,W*scale,3),np.uint8); rgb=cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB)
    P=cv2.copyMakeBorder(rgb,pad,pad,pad,pad,cv2.BORDER_REFLECT_101)
    for y in range(0,H,tile):
        for x in range(0,W,tile):
            h,w=min(tile,H-y),min(tile,W-x); t=np.ascontiguousarray(P[y:y+h+2*pad,x:x+w+2*pad])
            m=ncnn.Mat.from_pixels(t,ncnn.Mat.PixelType.PIXEL_RGB,t.shape[1],t.shape[0]); m.substract_mean_normalize([],[1/255.]*3)
            e=net.create_extractor(); e.input('data',m); r,o=e.extract('output'); o=np.array(o).transpose(1,2,0)
            o=np.clip(o*255+.5,0,255).astype(np.uint8); s=scale; out[y*s:(y+h)*s,x*s:(x+w)*s]=o[pad*s:(pad+h)*s,pad*s:(pad+w)*s]
    return cv2.cvtColor(out,cv2.COLOR_RGB2BGR)
if __name__=='__main__':
    name,scale,src,dst=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4]; im=cv2.imread(src); t=time.time(); o=up(load(name),im,scale); print(name,im.shape,'->',o.shape,round(time.time()-t,1),'s'); cv2.imwrite(dst,o)
