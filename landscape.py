import numpy as np, random, math
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image,ImageDraw
from pathlib import Path
def scene(mobile,night):
 W,H=(1080,1980) if mobile else (2700,1680)
 horizon=.792
 np.random.seed(153)
 random.seed(73)
 def c(s):
  return np.array(list(bytes.fromhex(s)),dtype=np.float32)
 def mix(a,b,t):
  f=np.clip(t,0,1).astype(np.float32)
  if f.ndim==2:f=f[...,None]
  return a*(1-f)+b*f
 y,x=np.mgrid[0:H,0:W].astype(np.float32)
 x/=W;y/=H
 def noise(a,b,n=5):
  z=np.zeros_like(x)
  for i in range(n):
   z+=map_coordinates(np.random.normal(size=(b+3,a+3)).astype(np.float32),[1+y*b,1+x*a],order=1)*.54**i
   b*=2;a*=2
  return z
 sky=np.array([c(i) for i in ('071334 122858 374d90 b690bf fda59e' if night else '91c4ed c2e1fb e9edf7 ffd9bf ffaa76').split()])
 bg=np.stack([np.interp(y,[0,.21,.44,.66,.8],sky[:,i]) for i in range(3)],axis=2).astype(np.float32)
 glow=np.exp(-((x-.5)/.39)**2-((y-.505)/.37)**2)
 bg=mix(bg,c('8498ca' if night else 'fff8e9'),glow*(.12 if night else .78))
 n=noise(6,17,7)
 cloud=noise(7,32,7)+n*.55
 cloud=np.maximum(cloud-.15,0)*np.minimum(1,np.abs(x-.49)*3+.1)*np.clip(1-np.abs(.48-y)*2,0,1)
 bg=mix(bg,c('967eb2' if night else 'fffafa'),cloud*(.13 if night else .37))
 bg=mix(bg,c('ed9bba' if night else 'ffb987'),(n+.3)*np.exp(-((y-.64)/.1)**2)*.27)
 sunY=.666 if not mobile else .692
 r=np.hypot((x-.5)*W/H,y-sunY)
 if night:
  for _ in range(580):
   u,v=random.randrange(W),random.randrange(int(H*.55))
   bg[v:v+random.choice([1,2,3]),u:u+2]=random.randint(95,240)
 for b,k,col in [(.17,.45,'ffac70'),(.075,.67,'ffcb79'),(.045,.62,'ffdf87')]:
  bg=mix(bg,c('c4dcff' if night else col),k*np.exp(-(r/b)**2)*(.56 if night else 1))
 # The sun and moon are rendered as CSS circles to preserve their aspect ratio.
 # irregular peninsulas with atmospheric perspective
 layers=[
 ([.41,.48,.53,.59,.665,.74,.653,.59,.52,.55,.45],'a4afcf','685e91',.041,0),
 ([.455,.565,.57,.665,.710,.76,.691,.61,.62,.49,.465],'7c95bf','424c80',.038,0),
 ([.56,.53,.62,.693,.734,.789,.738,.70,.64,.58,.52],'547cac','293967',.037,.004),
 ([.55,.63,.68,.721,.781,.812,.774,.725,.695,.609,.56],'305880','172c56',.024,.010),
 ([.62,.686,.743,.759,.811,.854,.82,.782,.721,.657,.66],'1b3c5c','0c1b3e',.019,.020),
 ([.64,.72,.793,.812,.854,.859,.852,.821,.76,.735,.618],'0f2941','08112a',.018,.049)]
 def tree(draw,u,v,h,col):
  w=h*random.uniform(.085,.18)
  draw.line((u,v,u,v-h),fill=col,width=max(1,int(h*.022)))
  pts=[(u,v-h)]
  for side in [1,-1]:
   for t in (range(1,30) if side==1 else range(29,0,-1)):
    d=t/30
    pts.append((u+side*(.2 if t%2 else .93)*w*d**.88*random.uniform(.55,1.42),v-h+h*d*(.87 if t%2 else 1)))
  draw.polygon(pts,fill=col)
 haze=noise(8,62,5)
 for i,(points,day,dark,scale,trees) in enumerate(layers):
  xx=x[0]
  curve=np.interp(xx,np.linspace(0,1,len(points)),points)
  for f in range(10):
   num=11*2**f
   curve+=np.interp(xx,np.linspace(0,1,num),np.random.uniform(-1,1,num))*scale*(.61**f)
  if mobile:curve=curve*.61+.314
  mask=Image.new('L',(W,H))
  d=ImageDraw.Draw(mask)
  d.polygon([(0,H),*enumerate((curve*H).astype(int).tolist()),(W,H)],fill=255)
  if trees:
   for j in range(W*2):
    u=random.randrange(W)
    if curve[u]<.793:tree(d,u,curve[u]*H+1,trees*H*random.random()**2*(.5 if mobile else 1),255)
  depth=np.clip((y-curve[None,:])/.22,0,1)
  col=mix(c(dark if night else day),c('7683b4' if night else 'bed5ea'),(depth*.7+haze*.036+n*.026)*(.91-.12*i))
  col=mix(col,c('ff999a' if night else 'ffd1a4'),np.exp(-((x-.5)/(.335-i*.037))**2)*(.44 if night else .95))
  col=mix(col,c('ffe4ca' if not night else '9e9dcb'),np.exp(-((y-.76-.012*i)/(.028+i*.003))**2)*(haze*.15+.26)*(.78-i*.11))
  bg=mix(bg,col,np.asarray(mask)/255.)

 line=int(horizon*H)
 yy=y[line:]-horizon;xx=x[line:]
 waves=noise(35,590,4)[line:]
 z=np.clip(line-(yy*.82+waves*(.003+.042*yy))*H,0,H-1).astype(int)
 water=bg[z,np.arange(W)]
 water=mix(water,c('dcc7ea' if night else 'ffdfb0'),np.exp(-((xx-.5)*W/H/.091)**2)*.65)
 water=mix(water,c('273e62' if night else '7face1'),.29+waves*.048)
 spec=np.exp(-((xx-.5+waves*.008)*W/H/(.02+yy*.26))**2)
 water=mix(water,c('f0eaff' if night else 'fffad6'),spec*(waves*.53+.65))
 water=mix(water,c('071531' if night else '113759'),.12+yy*2.9)
 bg[line:]=water
 img=Image.fromarray(np.uint8(np.clip(bg,0,255)))
 d=ImageDraw.Draw(img)
 for side in [1,-1]:
  pts=[]
  col=(6,15,35) if night else (10,30,48)
  width=.238 if side==1 else .196
  if mobile:width*=.78
  for j in range(int(width*W)):
   u=j if side==1 else W-1-j
   t=j/(width*W)
   v=H*(.82+.23*t+.035*math.sin(4*t)+random.random()*.007+(.018 if side<0 else 0))
   pts.append((u,v))
   if random.random()<.23:tree(d,u,v+2,random.uniform(9,100)*(1-t)**.8+5,col)
  d.polygon([(pts[0][0],H)]+pts+[(pts[-1][0],H)],fill=col)
  for t,h in [(.01,.257),(.16,.156),(.265,.21),(.4,.122),(.56,.066)]:
   u,v=pts[int(t*len(pts))]
   tree(d,u,v+10,(h*H)*(.65 if mobile else 1)*random.uniform(.8,1.14),col)
 for i in range(7):
  u=(.82+random.random()*.12 if not mobile else .74+random.random()*.18)*W
  v=(.36+random.random()*.1 if not mobile else .56+random.random()*.05)*H
  b=random.uniform(.003,.007)*W
  m=random.uniform(-.35,.35)
  d.line([(u+j*b,v-b*(abs(j)**.55*.46-j*m)) for j in np.linspace(-1,1,12)],fill=(42,60,85) if not night else (15,24,53),width=max(2,int(b*.13)))
 img=Image.fromarray(np.uint8(np.clip(np.asarray(img)+np.random.normal(0,2,(H,W,1)),0,255)))
 img.save('public/assets/'+('mobile-' if mobile else '')+('night' if night else 'day')+'.webp',quality=91)
 if not mobile:img.resize((980,610)).save('/tmp/'+('night' if night else 'day')+'.png')
for mobile in [False,True]:
 for night in [False,True]:scene(mobile,night)
