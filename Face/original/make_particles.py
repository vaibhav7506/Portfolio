from PIL import Image
import numpy as np
from collections import deque
from pathlib import Path

im=Image.open(r'C:\Users\vs250\Desktop\resume templates\Vaibhav Image in white.jpg').convert('RGB')
im.thumbnail((600,800))
a=np.asarray(im); h,w=a.shape[:2]
white=(a.min(axis=2)>202)&((a.max(axis=2).astype(int)-a.min(axis=2))<42)
bg=np.zeros((h,w),bool); q=deque()
for x in range(w):
    for y in (0,h-1):
        if white[y,x]: bg[y,x]=True; q.append((y,x))
for y in range(h):
    for x in (0,w-1):
        if white[y,x] and not bg[y,x]: bg[y,x]=True; q.append((y,x))
while q:
    y,x=q.popleft()
    for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
        if 0<=yy<h and 0<=xx<w and white[yy,xx] and not bg[yy,xx]:
            bg[yy,xx]=True; q.append((yy,xx))
ys,xs=np.where(~bg)
top=ys.min(); bottom=ys.max(); scale=(bottom-top)/3.7
rng=np.random.default_rng(42)
sel=rng.choice(len(xs),min(94000,len(xs)),replace=False)
x=(xs[sel]-w/2)/scale; y=(bottom-ys[sel])/scale-1.65
# A shallow volume preserves the photographed face, with gently rounded head and torso.
nx=(xs[sel]-w*.53)/(w*.22); ny=(ys[sel]-h*.35)/(h*.22)
head=np.sqrt(np.maximum(0,1-nx*nx-ny*ny))*.40
torso=np.sqrt(np.maximum(0,1-((xs[sel]-w*.5)/(w*.57))**2))*.22
z=np.maximum(head,torso)+rng.normal(0,.016,len(sel))
rgb=a[ys[sel],xs[sel]].astype(np.float32)/255
out=np.column_stack((x+rng.normal(0,.002,len(sel)),y+rng.normal(0,.002,len(sel)),z,rgb)).astype('<f4')
out.tofile(Path(__file__).parent/'dist'/'portrait.bin')
print(f'{len(out)} particles; {out.nbytes} bytes')
