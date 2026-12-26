from PIL import Image,ImageDraw,ImageFont
import random,math
from fontTools.ttLib import TTFont
f=TTFont('../fonts/fontsource-variable-anybody-6.0.0/package/files/anybody-latin-standard-normal.woff2');f.flavor=None;f.save('any.ttf')
from fontTools.varLib.instancer import instantiateVariableFont as iv
g=iv(TTFont('any.ttf'),{'wght':900,'wdth':100});g.save('anyb.ttf')
F=lambda s:ImageFont.truetype('anyb.ttf',s)
W,H=700,2214;im=Image.new('RGB',(W,H),'#a9efc8');d=ImageDraw.Draw(im);k='#0d6b45'
import numpy as np
# fine engraved lines like a real printed note, original pattern
for k0 in range(0,34):
  pts=[(x,60+k0*64+26*math.sin(x/54+k0*.55)) for x in range(60,W-58,6)]
  d.line(pts,fill='#8fe0b4',width=4)
d.rectangle((0,0,W,58),fill='#a9efc8');d.rectangle((0,H-58,W,H),fill='#a9efc8')
d.rounded_rectangle((34,34,W-34,H-34),46,outline=k,width=12)
d.rounded_rectangle((60,60,W-60,H-60),30,outline=k,width=4)
c=(W//2,H//2)
d.ellipse((c[0]-232,c[1]-232,c[0]+232,c[1]+232),fill='#a9efc8',outline=k,width=8)
d.ellipse((c[0]-204,c[1]-204,c[0]+204,c[1]+204),fill=k)
d.text(c,'$',font=F(300),fill='#a9efc8',anchor='mm')
for y in(210,H-210):
  d.ellipse((W/2-108,y-108,W/2+108,y+108),fill='#a9efc8',outline=k,width=6)
  d.text((W//2,y),'$',font=F(150),fill=k,anchor='mm')
im.save('note.png')
random.seed(4);W,H=900,1900;im=Image.new('RGB',(W,H),'#2a0a30');d=ImageDraw.Draw(im);o=(640,520)
rs=[]
for i in range(15):
  a=i*2*math.pi/15+random.uniform(-.15,.15);p=o;pts=[p]
  for j in range(12):
    a+=random.uniform(-.22,.22);p=(p[0]+math.cos(a)*120,p[1]+math.sin(a)*120);pts.append(p)
  rs.append(pts);d.line(pts,fill='#ffffff',width=random.choice([4,6,8]))
for j in(1,2,3,5):
  for i in range(15):
    if random.random()<.7:d.line((rs[i][j],rs[(i+1)%15][j]),fill='#e9d5ee',width=4)
d.ellipse((o[0]-26,o[1]-26,o[0]+26,o[1]+26),fill='#fff');im.save('crack.png')

# wallpaper: soft bands, used on device screens
import cv2
def wall(n,w,h,cols,ang):
  y,x=np.mgrid[0:h,0:w].astype('f4');t=(x/w*math.cos(ang)+y/h*math.sin(ang));t=(t-t.min())/(t.max()-t.min());t=t+.07*np.sin(x/w*5+y/h*3)
  t=np.clip(t,0,.9999)*(len(cols)-1);i=t.astype(int);f=(t-i)[...,None];f=f*f*(3-2*f);C=np.array([[int(c[q:q+2],16) for q in(1,3,5)] for c in cols],'f4')
  return Image.fromarray((C[i]*(1-f)+C[np.minimum(i+1,len(cols)-1)]*f).astype('u1'))
w=wall('t',1100,1450,['#2a0a30','#7a1f5c','#ff4a1c','#ffc928'],1.1);w.save('w_tab.png')
w=wall('l',1500,940,['#2a0a30','#4b1a6b','#ff6fa5','#ffc928'],.6);w.save('w_lap.png')
