# 3D vlacik s medvedikom: 31 pohladov po 6 stupnov (180-360), kamera zhora sikmo (50 st.)
import sys, math, os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'medved-3d.py')).read()
argv=sys.argv[1:]; sys.argv=['x']
exec(src.split("cam=D.cameras.new")[0])
import argparse
ap=argparse.ArgumentParser(); ap.add_argument('--what',default='loco'); ap.add_argument('--res',type=int,default=300); ap.add_argument('--spp',type=int,default=40); ap.add_argument('--frames',default='0-36'); ap.add_argument('--out',default='/tmp/tr')
T=ap.parse_args(argv)
RED=mat('red','#E4572E',.3,coat=.7); CREAM=mat('cream','#FFF3D6',.35,coat=.5)
def box(loc,dim,m,bev=.07):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.scale=dim; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; return fin(o,m)
def cyl(loc,r,h,m,rot=(0,0,0),bev=.03): return disc(loc,r,h,m,rot,bev)
X=(0,math.pi/2,0); Y=(math.pi/2,0,0)
def wheels(xs,r):
    for x in xs:
        for s in (-1,1):
            cyl((x,s*.47,r),r,.13,GOLD,Y,.03); cyl((x,s*.545,r),r*.38,.05,RED,Y,.015)
if T.what=='loco':
    build_bear()
    e=D.objects.new('m',None); S.collection.objects.link(e)
    for o in list(S.objects):
        if o is not e and o.parent is None: o.parent=e
    e.scale=(.44,)*3; e.rotation_euler=(0,0,math.pi/2); e.location=(-.72,0,1.33)
    box((0,0,.5),(2.7,.86,.24),GREEN,.06)
    # budka: tri steny, vpredu otvorena k medvedikovi
    box((-1.27,0,.92),(.1,1.0,.68),RED); box((-.72,.47,.88),(1.16,.1,.6),RED); box((-.72,-.47,.88),(1.16,.1,.6),RED); box((-.17,0,.86),(.1,1.0,.56),RED)
    for s in (-1,1): torus((-.72,s*.525,.9),.15,.03,CREAM,Y)
    cyl((.52,0,.98),.4,1.3,LIME,X,.05); 
    for x in (.12,.62): torus((x,0,.98),.405,.035,GOLD,X)
    cyl((1.2,0,.98),.43,.16,GREEN,X,.05); cyl((1.3,0,.98),.27,.06,GOLD,X,.03)
    cyl((.92,0,1.52),.13,.42,GREEN); cyl((.92,0,1.76),.2,.13,GOLD,bev=.04); ball((.4,0,1.38),(.17,.17,.15),GOLD)
    ball((1.3,0,1.42),(.12,.12,.12),CREAM); prism([(-.42,0),(.42,0),(.3,.22),(-.3,.22)],.1,RED,(1.42,0,.2),(math.radians(70),0,math.pi/2),.04)
    wheels((-.85,0.0,.85),.3)
else:
    box((0,0,.5),(1.7,.86,.2),GREEN,.06)
    box((-.8,0,.86),(.1,.98,.6),ORANGE); box((.8,0,.86),(.1,.98,.6),ORANGE); box((0,.45,.86),(1.6,.1,.6),ORANGE); box((0,-.45,.86),(1.6,.1,.6),ORANGE)
    for s in (-1,1): box((0,s*.51,.86),(1.3,.03,.14),CREAM,.01)
    heart((.35,.02,1.38),.42,RED,(math.radians(-6),math.radians(-8),math.pi/2+.2))
    a,b=.13,.38; prism([(-a,b),(a,b),(a,a),(b,a),(b,-a),(a,-a),(a,-b),(-a,-b),(-a,-a),(-b,-a),(-b,a),(-a,a)],.07,LIME,(-.38,.1,1.32),(math.radians(80),math.radians(10),math.pi/2-.3),.06)
    ball((-.1,-.2,1.12),.24,GOLD); ball((-.5,-.22,1.08),.2,WHITE); ball((.1,.28,1.08),.2,LIME)
    cyl((.98,0,.48),.05,.34,STEEL,X,.01); wheels((-.48,.48),.28)
root=D.objects.new('root',None); S.collection.objects.link(root)
for o in list(S.objects):
    if o is not root and o.parent is None: o.parent=root
bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.is_shadow_catcher=True
EL=math.radians(50); ZC=.95
cam=D.cameras.new('c'); co=D.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.type='ORTHO'; cam.ortho_scale=4.1
co.location=(0,-12*math.cos(EL),ZC+12*math.sin(EL)); co.rotation_euler=(math.pi/2-EL,0,0)
def area(loc,to,size,e,col):
    l=D.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=lin(col)[:3]; o=D.objects.new('l',l); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-3,-4,7),(0,0,.6),3.5,620,'#FFF6E6'); area((5,-3,3.5),(0,0,.6),4,150,'#F2FBE0'); area((0,5,4),(0,0,.8),3,170,'#FFFFFF')
W=D.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=lin('#FFFFFF'); W.node_tree.nodes['Background'].inputs[1].default_value=.55
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=T.spp; S.cycles.use_denoising=True; S.cycles.max_bounces=6
S.render.use_persistent_data=True; S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=T.res; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'
os.makedirs(T.out,exist_ok=True)
a,b=map(int,T.frames.split('-'))
for k in range(a,b,1):
    root.rotation_euler=(0,0,math.radians(180+k*6)); S.render.filepath=f'{T.out}/{T.what}_{k:02d}.png'; bpy.ops.render.render(write_still=True)
