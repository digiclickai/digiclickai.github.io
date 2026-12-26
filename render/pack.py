import cv2,numpy as np,glob,os,json
H,W=1320,1120
yy,xx=np.mgrid[0:H,0:W].astype('f4')
ex=np.clip(np.minimum(xx,W-1-xx)/170,0,1);ey=np.clip((H-1-yy)/110,0,1);m=(ex*ex*(3-2*ex))*(ey*ey*(3-2*ey))
R='/home/claude/ring/img/'
for f in glob.glob('h[0-9][0-9].png'):
    a=cv2.imread(f,-1);al=a[...,3].astype('f4');dark=(a[...,:3].max(2)<40)&(al<250)   # shadow pixels only
    al=np.where(dark,al*m,al);a[...,3]=al.astype('u1');cv2.imwrite(R+f[:-3]+'webp',a,[cv2.IMWRITE_WEBP_QUALITY,84])
for n in('phones','tablets','laptops','watches','consoles','crack'):
    if os.path.exists(f'o_{n}.png'):cv2.imwrite(R+n+'.webp',cv2.imread(f'o_{n}.png',-1),[cv2.IMWRITE_WEBP_QUALITY,88])
s=json.load(open('screen.json'));p=open('/home/claude/ring/phone.js').read()
if '__SCREEN__' in p:open('/home/claude/ring/phone.js','w').write(p.replace('__SCREEN__',json.dumps([[round(v,5) for v in q] for q in s])))
