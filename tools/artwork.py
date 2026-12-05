"""Generate the portfolio's original folded metal study and project plates."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
from scipy.ndimage import gaussian_filter
A=Path(__file__).resolve().parents[1]/'dist/assets'
rng=np.random.default_rng(18)
s,u=np.meshgrid(np.linspace(0,2*np.pi,520),np.linspace(0,2*np.pi,130),indexing='ij')
# A closed, tapered ribbon with a gently corrugated brushed surface.
r=1.24+.49*np.cos(3*s+.45)
C=np.stack((r*np.cos(2*s),r*np.sin(2*s),.78*np.sin(3*s+.45)),axis=-1)
T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=-1,keepdims=True)
B=np.cross(T,[0,0,1]);B/=np.linalg.norm(B,axis=-1,keepdims=True)
N=np.cross(T,B); twist=1.1*s+.45*np.sin(3*s)
a=.46*np.cos(u)*(1+.16*np.sin(4*s));b=.145*np.sin(u)+.024*np.cos(32*u)
P=C+B*(a*np.cos(twist)-b*np.sin(twist))[...,None]+N*(a*np.sin(twist)+b*np.cos(twist))[...,None]
def rot(axis,t):
 c=np.cos(t);n=np.sin(t)
 return np.roll(np.roll(np.array([[1,0,0],[0,c,-n],[0,n,c]]),axis,0),axis,1)
P=P@rot(0,.64)@rot(2,-.66)
norm=np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1));norm/=np.maximum(1e-8,np.linalg.norm(norm,axis=-1,keepdims=True))
x,y,z=norm.transpose(2,0,1)
val=21+105*np.exp(-((y+.43*x+.42)/.34)**2)+65*np.exp(-((x-.66)/.21)**2)+24*(1-np.abs(z))**3+6*np.sin(u*84)
def sculpture():
 im=Image.new('L',(1300,1450),18);d=ImageDraw.Draw(im)
 px=P[:,:,0]*307+650;py=-P[:,:,1]*345+725
 for i,j in zip(*np.unravel_index(np.argsort(P[:-1,:-1,2],axis=None),P[:-1,:-1,2].shape)):
  q=[(px[h,k],py[h,k]) for h,k in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]]
  d.polygon(q,fill=int(np.clip(val[i,j],0,255)))
 arr=np.asarray(im.filter(ImageFilter.GaussianBlur(1.35)),float)
 Image.fromarray(np.clip(arr+rng.normal(0,2.7,arr.shape)*(arr>19),0,255).astype('uint8')).save(A/'fold.webp',quality=90)
sculpture()
# Editorial project artwork: an optical scan and a physiological waveform.
W,H=1300,860
y,x=np.mgrid[-1:1:complex(H),-1.5:1.5:complex(W)]
rad=np.sqrt((x+.08)**2+(y+.04)**2);ang=np.arctan2(y+.04,x+.08)
iris=np.sin(ang*177+np.sin(ang*63+rad*14)*3+rad*18)*.5+.5
arr=19+125*np.exp(-((rad-.49)/.21)**2)*(.34+.66*iris)+99*np.exp(-((rad-.71)/.012)**2)+155*np.exp(-((rad-.29)/.009)**2)
arr+=rng.normal(0,5,arr.shape)
im=Image.fromarray(arr.clip(0,255).astype('uint8'));d=ImageDraw.Draw(im)
for cx,cy,dx,dy in [(350,110,1,1),(865,110,-1,1),(350,700,1,-1),(865,700,-1,-1)]:
 d.line((cx+32*dx,cy,cx,cy,cx,cy+32*dy),fill=180,width=2)
im.save(A/'expiry.webp',quality=88)
im=Image.new('L',(W,H),195);d=ImageDraw.Draw(im)
for i in range(170):
 t=np.linspace(-1,1,750);amp=np.exp(-((t+.19-i*.003)/.39)**2)
 yy=175+i*2.85+amp*np.sin(t*8.2+i*.018)*162
 xx=650+t*750+i*.42
 d.line(list(zip(xx,yy)),fill=int(40+i*.33),width=2)
im.save(A/'aura.webp',quality=90)
