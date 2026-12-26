import bpy,math,mathutils,json,sys
from mathutils import Vector as V
def reset(w,h,s):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=s;sc.cycles.use_denoising=True;sc.cycles.adaptive_threshold=.04
    sc.cycles.max_bounces=6;sc.render.film_transparent=True;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.use_persistent_data=True
    sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
    wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(1,.93,.9,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.55
    return sc
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in(int(h[i:i+2],16)/255 for i in(0,2,4)))+(1,)
def mat(n,c,r=.28,tex=None,metal=0,coat=.6):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if tex:
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(tex);m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
    return m
def light(loc,to,size,e,c=(1,1,1),sy=None):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=size;l.color=c
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,to,lens):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o;return o
def rpts(w,h,r,n=14):
    p=[]
    for cx,cz,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n);p.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    return p
def slab(w,h,d,r,b,m,loc=(0,0,0),parent=None,rot=(0,0,0)):
    """rounded slab in XZ facing -Y"""
    c=bpy.data.curves.new('s','CURVE');c.dimensions='2D';c.fill_mode='BOTH';s=c.splines.new('POLY');p=rpts(w-2*b,h-2*b,max(r-b,.01));s.points.add(len(p)-1)
    for i,(x,z) in enumerate(p):s.points[i].co=(x,z,0,1)
    s.use_cyclic_u=True;c.extrude=max(d/2-b,0);c.bevel_depth=b;c.bevel_resolution=6;c.materials.append(m)
    o=bpy.data.objects.new('s',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2+rot[0],rot[1],rot[2])
    if parent:o.parent=parent
    return o
def quad(w,h,r,m,loc,parent=None):
    me=bpy.data.meshes.new('q');p=rpts(w,h,r);me.from_pydata([(x,0,z) for x,z in p],[],[list(range(len(p)))]);u=me.uv_layers.new()
    for l in me.loops:
        x,z=p[l.vertex_index];u.data[l.index].uv=(x/w+.5,z/h+.5)
    me.materials.append(m);o=bpy.data.objects.new('q',me);bpy.context.collection.objects.link(o);o.location=loc
    if parent:o.parent=parent
    return o
def empty(loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
def ball(r,m,loc,parent=None,scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=loc);o=bpy.context.object;o.scale=scale;o.data.materials.append(m);smooth(o)
    if parent:o.parent=parent
    return o
def floor(z=0):
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,z));o=bpy.context.object;o.is_shadow_catcher=True;return o
def coin(r,m,m2):
    e=empty();slab(2*r,2*r,.26*r+.05,r-.001,.035,m,parent=e)
    f=-(.13*r+.025)
    bpy.ops.mesh.primitive_torus_add(major_radius=r*.88,minor_radius=r*.06,major_segments=80,location=(0,f,0),rotation=(math.pi/2,0,0));t=bpy.context.object;t.data.materials.append(m);smooth(t);t.parent=e
    n=44
    for i in range(n):
        a=2*math.pi*i/n;o=slab(.035*r,.3*r,.05*r,.015*r,.008*r,m2,(r*1.0*math.cos(a),0,r*1.0*math.sin(a)),e,(math.pi/2,0,0));o.rotation_euler=(0,-a+math.pi/2,0)
    c=bpy.data.curves.new('t','FONT');c.body='$';c.font=bpy.data.fonts.load('/home/claude/r3/anyb.ttf');c.size=r*1.5;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.035*r;c.bevel_depth=.012*r;c.bevel_resolution=3;c.materials.append(m2)
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);o.location=(0,f-.01,-.02*r);o.rotation_euler=(math.pi/2,0,0);o.parent=e
    return e
def shot(p):
    bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)
