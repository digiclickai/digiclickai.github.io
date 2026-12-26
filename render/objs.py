import sys;sys.path.insert(0,'/home/claude/r3')
from lib import *
Q=.55
def base(rot,look=(0,0,0),dist=11,lens=70):
    sc=reset(720,720,40);W=mat('w','#ffffff',.22);K=mat('k','#220628',.3,coat=.3);P=mat('p','#ff8fb8',.25);G=mat('g','#a4f2c6',.3);Y=mat('y','#ffc928',.2);O=mat('o','#ff4a1c',.25);D=mat('d','#2a0a30',.3)
    light((-5,-6,7),(0,0,0),4,330);light((5,-3,3),(0,0,0),2,150,(1,.86,.9),5);light((0,5,6),(0,0,0),5,260);light((-5,-4,-2),(0,0,0),2,60,(.85,1,.93),4)
    cam((0,-dist,1.6),look,lens);return empty((0,0,0),rot),W,K,P,G,Y,O,D
def go(n):shot(f'/home/claude/r3/o_{n}.png');print('O',n,flush=True)
which=sys.argv[1:] or['phones','tablets','laptops','watches','consoles','crack']
if 'phones' in which:
    # seen from the back: two lenses, a flash and a metal band
    e,W,K,P,G,Y,O,D=base((-12,14,28));M=mat('m','#f3d3df',.28,metal=.6);GL=mat('gl','#0d0212',.45,coat=0);R=mat('ring','#e8dcea',.25,metal=.7)
    slab(1.79,3.6,.3,.43,.05,M,parent=e);slab(1.72,3.53,.46,.41,.1,mat('bk','#5e2a70',.3,coat=.5),parent=e)
    slab(.98,1.02,.14,.3,.05,mat('bump','#6d3580',.25),(-.27,-.26,1.12),e)
    for x,z in((-.5,1.36),(-.04,.9)):
        slab(.46,.46,.16,.229,.03,R,(x,-.36,z),e);slab(.37,.37,.05,.184,.015,GL,(x,-.445,z),e);ball(.07,mat('gl2','#5a2a6e',.08),(x,-.44,z),e,(1,.4,1))
    slab(.15,.15,.05,.074,.015,mat('fl','#fff6d8',.3),(-.02,-.34,1.38),e)
    slab(.09,.5,.13,.04,.018,M,(.9,0,.7),e);go('phones')
if 'tablets' in which:
    e,W,K,P,G,Y,O,D=base((-14,-10,-26));M=mat('m','#dcefe4',.28,metal=.6);T=mat('t','#ffffff',.3,'/home/claude/r3/w_tab.png',coat=.35)
    slab(2.78,3.53,.26,.35,.06,M,parent=e);slab(2.6,3.35,.05,.27,.02,K,(0,-.125,0),e);quad(2.38,3.13,.17,T,(0,-.153,0),e);ball(.03,mat('cam','#4a3a55',.2),(0,-.15,1.62),e)
    slab(.16,3.0,.16,.079,.06,W,(1.82,-.05,.15),e,(0,.1,0));go('tablets')
if 'laptops' in which:
    e,W,K,P,G,Y,O,D=base((18,0,-27),(0,0,.25),12.5);M=mat('m','#f2eef4',.3,metal=.35);T=mat('t','#ffffff',.3,'/home/claude/r3/w_lap.png',coat=.35);F=(-math.pi/2,0,0)
    slab(3.7,2.5,.17,.24,.06,M,(0,-.35,-.95),e,F);slab(3.3,1.12,.05,.08,.02,mat('well','#d8cfdf',.5),(0,.02,-.872),e,F)
    for r in range(5):
        n=[13,13,12,11,7][r];ws=[1]*n
        if r==4:ws=[1,1,1.2,5.2,1.2,1,1]
        if r==3:ws=[1.8]+[1]*9+[1.8]
        if r==2:ws=[1.5]+[1]*10+[1.5]
        if r==1:ws=[1.2]+[1]*11+[1.2]
        g=.035;u=(3.18-g*(len(ws)-1))/sum(ws);x=-1.59
        for w in ws:
            slab(w*u,.17,.05,.035,.014,D,(x+w*u/2,.45-r*.215,-.845),e,F);x+=w*u+g
    slab(1.25,.72,.03,.08,.01,mat('pad','#e6dfeb',.25),(0,-1.08,-.862),e,F)
    h=empty((0,.88,-.93),(-14,0,0));h.parent=e;slab(3.7,2.45,.12,.24,.05,M,(0,0,1.25),h);slab(3.56,2.31,.03,.19,.012,K,(0,-.055,1.25),h);quad(3.4,2.12,.1,T,(0,-.075,1.27),h);slab(2.6,.14,.14,.069,.05,mat('hg','#bfb4c8',.4),(0,.02,.03),h);go('laptops')
if 'watches' in which:
    e,W,K,P,G,Y,O,D=base((-10,12,-30));M=mat('m','#efe6ee',.25,metal=.6);C=mat('cr','#fff',.3) if 0 else mat('cr','#ffffff',.3)
    for s_ in(1,-1):
        slab(1.2,1.75,.2,.3,.07,O,(0,.15,s_*1.5),e,(-s_*.3,0,0))
    for q in range(3):slab(.2,.09,.06,.044,.02,mat('hole','#a82a08',.5),(0,-.02+.075*q,-1.55-.24*q),e,(.3,0,0))
    slab(1.9,2.2,.6,.56,.16,M,parent=e);slab(1.66,1.96,.06,.46,.025,K,(0,-.3,0),e);slab(.16,.4,.34,.079,.05,M,(.99,0,.4),e);slab(.09,.42,.12,.04,.018,M,(.95,0,-.32),e)
    for i in range(12):
        a=math.radians(30*i);L=.2 if i%3==0 else .12;o=slab(.045,L,.03,.02,.008,C if i%3 else Y,((.62-L/2+.05)*math.sin(a),-.335,(.62-L/2+.05)*math.cos(a)),e);o.rotation_euler=(math.pi/2,a,0)
    for L,w,a in((.36,.085,-55),(.52,.06,60)):
        a=math.radians(a);o=slab(w,L,.035,w/2-.001,.01,C,(L/2*math.sin(a),-.36,L/2*math.cos(a)),e);o.rotation_euler=(math.pi/2,a,0)
    ball(.06,O,(0,-.38,0),e,(1,.5,1));go('watches')
if 'consoles' in which:
    e,W,K,P,G,Y,O,D=base((-20,-10,20),(0,0,-.1))
    mb=bpy.data.metaballs.new('m');mb.resolution=.05;mb.render_resolution=.045;mb.threshold=.25;o=bpy.data.objects.new('m',mb);bpy.context.collection.objects.link(o);o.parent=e;mb.materials.append(Y)
    for x,z,r in[(-.95,.35,1.0),(.95,.35,1.0),(-.4,.42,.95),(.4,.42,.95),(0,.42,.95),(-1.25,-.1,.86),(1.25,-.1,.86),(-1.38,-.45,.78),(1.38,-.45,.78),(-1.48,-.8,.68),(1.48,-.8,.68)]:
        b=mb.elements.new();b.co=(x,0,z);b.radius=r
    f=-.62
    slab(.72,.24,.2,.07,.05,K,(-1.02,f,.42),e);slab(.24,.72,.2,.07,.05,K,(-1.02,f,.42),e)
    for x,z,m in((1.02,.7,P),(1.02,.14,G),(.74,.42,W),(1.3,.42,O)):ball(.155,m,(x,f,z),e,(1,.75,1))
    for x in(-.42,.42):
        ball(.3,K,(x,f+.04,-.05),e,(1,.55,1));ball(.22,W,(x,f-.17,-.05),e,(1,.5,1))
    go('consoles')
if 'crack' in which:
    e,W,K,P,G,Y,O,D=base((-10,-12,-20))
    slab(1.88,3.63,.36,.45,.05,mat('m','#e9dfe6',.3,metal=.6),parent=e);slab(1.82,3.57,.48,.43,.1,W,parent=e);C=mat('c','#ffffff',.25,'/home/claude/r3/crack.png',coat=.4);slab(1.62,3.37,.05,.34,.02,K,(0,-.255,0),e);quad(1.6,3.35,.33,C,(0,-.285,0),e);go('crack')
