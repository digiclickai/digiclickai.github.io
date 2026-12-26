import sys;sys.path.insert(0,'/home/claude/r3')
from lib import *
from bpy_extras.object_utils import world_to_camera_view as wcv
import time
a=sys.argv[1:];N=15;fr=[int(x) for x in a[0].split(',')] if a else range(N+1);SC=float(a[1]) if len(a)>1 else 1;S=int(a[2]) if len(a)>2 else 56
sc=reset(int(1120*SC),int(1320*SC),S)
W=mat('body','#ffffff',.22);K=mat('ink','#220628',.35,coat=.15);K2=mat('slot','#14031a',.5,coat=0);P=mat('side','#d9cbd6',.3,metal=.6);G=mat('note','#a4f2c6',.55,'/home/claude/r3/note.png',coat=0);Y=mat('coin','#ffbe1a',.24,metal=.55,coat=.3);Y2=mat('coin2','#e08a00',.28,metal=.45,coat=.2);AL=mat('al','#e9dfe6',.3,metal=.6)
root=empty((0,0,0),(-7,0,17));hw,hh,hd=2.5,4.75,.86
top=hh+.02
slab(hw,hh,hd,.55,.17,W,(0,0,hh/2+.02),root)
slab(hw-.3,hh-.3,.06,.42,.025,K,(0,-hd/2-.005,hh/2+.02),root)
slab(.52,.15,.03,.075,.012,mat('pill','#0c0210',.2),(0,-hd/2-.036,hh-.34),root)
# metal band round the body
slab(hw+.035,hh+.035,.4,.56,.05,AL,(0,.02,hh/2+.02),root)
# side buttons
slab(.09,.62,.26,.04,.03,P,(hw/2+.02,0,3.3),root)
slab(.09,.34,.26,.04,.03,P,(-hw/2-.02,0,3.75),root);slab(.09,.34,.26,.04,.03,P,(-hw/2-.02,0,3.3),root)
# slot lip lying flat on the top edge
lip=slab(1.86,.5,.1,.25,.045,P,(0,0,top-.012),root,(-math.pi/2,0,0));slt=slab(1.62,.27,.12,.13,.02,K2,(0,0,top-.005),root,(-math.pi/2,0,0))
notes=[]
spec=[(-.36,.05,-.30,.05,2.75,0),(.36,.07,.31,.03,2.65,.10),(-.14,.0,-.13,.09,3.0,.2),(.17,-.03,.15,-.01,2.9,.3),(0,-.08,.015,-.07,2.35,.42)]
for x0,y0,curl,b,ln,st in spec:
    nx,nz=8,40;me=bpy.data.meshes.new('n');L=3.1;w=.98
    fs=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(nz) for i in range(nx)]
    me.from_pydata([(0,0,0)]*((nx+1)*(nz+1)),[],fs);u=me.uv_layers.new()
    for l in me.loops:
        j,i=divmod(l.vertex_index,nx+1);u.data[l.index].uv=(i/nx,j/nz)
    me.materials.append(G);o=bpy.data.objects.new('n',me);bpy.context.collection.objects.link(o);o.parent=root;smooth(o)
    m=o.modifiers.new('s','SOLIDIFY');m.thickness=.022
    notes.append((o,x0,y0,curl,b,ln,st,nx,nz,L,w))
def ease(t):t=max(0,min(1,t));return 1-(1-t)**3
def setnotes(t):
    for o,x0,y0,curl,b,ln,st,nx,nz,L,w in notes:
        e=ln*ease((t-st)/.55);co=[]
        for j in range(nz+1):
            h=j/nz*L-L+e;hp=max(h,0);n=24;X=Z=0
            for q in range(n):
                s=(q+.5)/n*hp;X+=math.sin(curl*s)*hp/n;Z+=math.cos(curl*s)*hp/n
            th=curl*hp
            if h<0:Z=h
            for i in range(nx+1):
                c=(i/nx-.5)*w
                co+= [x0*min(1,.62+hp*.3)+X+c*math.cos(th),y0+b*hp*hp-.05*math.cos(c*2.6)*hp*.6,top+Z-c*math.sin(th)]
        o.data.vertices.foreach_set('co',co);o.data.update();o.hide_render=e<.02
coins=[]
for r,end,rot,st in[(.46,(-2.35,-.5,5.1),(20,10,34),.12),(.36,(2.3,-.4,5.9),(-15,24,-30),.25),(.56,(2.35,-.9,2.95),(12,-18,-26),.38),(.33,(-2.15,-.7,2.6),(-24,0,28),.48),(.27,(-1.55,-.2,7.55),(30,0,-20),.3)]:
    coins.append((coin(r,Y,Y2),end,rot,st))
def setcoins(t):
    for e,end,rot,st in coins:
        q=ease((t-st)/.52);vis=(t-st)>0.02
        s0=(0,.35,top+.2);z=s0[2]+(end[2]-s0[2])*q+math.sin(math.pi*q)*1.2
        e.location=(s0[0]+(end[0]-s0[0])*q,s0[1]+(end[1]-s0[1])*q,z);k=min(1,.25+q*1.2)
        e.scale=(k,)*3;e.rotation_euler=[math.radians(a+(1-q)*200*(1 if i==2 else .4)) for i,a in enumerate(rot)]
        for c in [e]+list(e.children):c.hide_render=not vis
floor()
c=cam((0,-19,7.3),(0,-.0,4.02),71)
light((-6,-7,10),(0,0,3.5),5,560);light((7,-4,6),(0,0,4),2,260,(1,.86,.9),7);light((0,6,9),(0,0,5),6,520);light((-7,-5,2),(0,0,3),2,130,(.85,1,.93),5)
bpy.context.view_layer.update()
sw,sh=hw-.3,hh-.3;Rm=root.matrix_world
pts=[wcv(sc,c,Rm@V((x,-hd/2-.036,z))) for x,z in((-sw/2,hh/2+.02+sh/2),(sw/2,hh/2+.02+sh/2),(sw/2,hh/2+.02-sh/2),(-sw/2,hh/2+.02-sh/2))]
json.dump([[p.x,1-p.y] for p in pts],open('screen.json','w'))
for f in fr:
    t0=time.time();setnotes(f/N);setcoins(f/N);bpy.context.view_layer.update();shot(f'/home/claude/r3/h{f:02d}.png' if SC==1 else f'/home/claude/r3/t{f:02d}.png');print('F',f,round(time.time()-t0,1),flush=True)
