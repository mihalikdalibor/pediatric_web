# 3D lekarsky kufrik (otvaranie veka po snimkach) a predmety z neho
import sys, math, os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'medved-3d.py')).read()
argv=sys.argv[1:]; sys.argv=['x']; exec(src.split("cam=D.cameras.new")[0])
import argparse
ap=argparse.ArgumentParser(); ap.add_argument('--what',default='kufor'); ap.add_argument('--res',type=int,default=360); ap.add_argument('--spp',type=int,default=20); ap.add_argument('--frames',default='0-1'); ap.add_argument('--n',type=int,default=16); ap.add_argument('--out',default='t')
T=ap.parse_args(argv)
BLUE=mat('blue','#2E8FC4',.3,coat=.6); RED=mat('red','#E4472E',.3,coat=.7); CASE=mat('case','#FFF7E6',.35,coat=.5); IN=mat('in','#2F7A12',.8,sheen=.3); PAPER=mat('paper','#FFFFFF',.7); INK=mat('ink','#23466E',.5); SCREEN=mat('screen','#BFE9C9',.2,coat=1)
def box(loc,dim,m,bev=.07,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=dim; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=6; return fin(o,m)
def group(tilt):
    e=D.objects.new('g',None); S.collection.objects.link(e)
    for o in list(S.objects):
        if o is not e and o.parent is None: o.parent=e
    e.rotation_euler=tilt; return e
Y=(math.pi/2,0,0); w=T.what; lid=None; EL=8; OS=2.7; CZ=0
if w=='kufor':
    W_,DD,H=3.0,1.5,1.15; t=.14
    box((0,0,.08),(W_,DD,.16),CASE,.06); box((0,-DD/2+t/2,H/2),(W_,t,H),CASE,.06); box((0,DD/2-t/2,H/2),(W_,t,H),CASE,.06)
    for s in (-1,1): box((s*(W_/2-t/2),0,H/2),(t,DD,H),CASE,.06)
    box((0,0,.2),(W_-.3,DD-.3,.1),IN,.02); box((0,DD/2-t-.02,.66),(W_-.32,.04,.86),IN,.01)
    for s in (-1,1): box((s*(W_/2-t-.02),0,.66),(.04,DD-.32,.86),IN,.01)
    for s in (-1,1):
        for sy in (-1,1): ball((s*(W_/2-.06),sy*(DD/2-.06),.14),.17,GREEN)
        box((s*.92,-DD/2-.05,H-.13),(.3,.12,.3),GOLD,.04)
    disc((0,-DD/2-.03,.55),.4,.08,GREEN,Y,.03); heart((0,-DD/2-.11,.53),.26,RED,(0,0,0))
    before=set(S.objects); L=.42; hy=DD/2; hz=H
    box((0,0,hz+L-.07),(W_,DD,.14),CASE,.06); box((0,-DD/2+t/2,hz+L/2),(W_,t,L),CASE,.06); box((0,DD/2-t/2,hz+L/2),(W_,t,L),CASE,.06)
    for s in (-1,1): box((s*(W_/2-t/2),0,hz+L/2),(t,DD,L),CASE,.06); box((s*.92,-DD/2-.05,hz+.1),(.3,.12,.18),GOLD,.04)
    box((0,0,hz+L-.16),(W_-.3,DD-.3,.05),IN,.01)
    tube([(-.45,0,hz+L-.02),(-.42,0,hz+L+.26),(0,0,hz+L+.33),(.42,0,hz+L+.26),(.45,0,hz+L-.02)],.075,GREEN)
    lid=D.objects.new('lid',None); S.collection.objects.link(lid); lid.location=(0,hy,hz); bpy.context.view_layer.update()
    for o in set(S.objects)-before-{lid}: o.parent=lid; o.matrix_parent_inverse=lid.matrix_world.inverted()
    EL=22; OS=4.0; CZ=1.15
elif w=='fonendoskop':
    tube([(-.62,0,1.02),(-.6,0,.75),(-.5,0,.35),(-.2,0,0),(0,0,-.12)],.065,GREEN); tube([(.62,0,1.02),(.6,0,.75),(.5,0,.35),(.2,0,0),(0,0,-.12)],.065,GREEN)
    for s in (-1,1): tube([(s*.6,0,.72),(s*.63,0,1.0),(s*.5,-.05,1.14)],.045,STEEL); ball((s*.47,-.06,1.15),.085,DARK)
    tube([(0,0,-.1),(.02,0,-.45),(.3,-.05,-.8),(.68,-.08,-.62),(.7,-.1,-.3)],.065,GREEN); r=(math.radians(80),0,.2); disc((.7,-.14,-.1),.3,.14,STEEL,r,.04); torus((.7,-.2,-.1),.27,.045,LIME,r); group((0,math.radians(-8),math.radians(8)))
elif w=='injekcia':
    disc((0,0,0),.27,1.15,WHITE,(0,0,0),.05); disc((0,-.01,-.12),.285,.6,LIME,(0,0,0),.03); disc((0,0,.6),.42,.1,ORANGE,(0,0,0),.04); disc((0,0,.85),.1,.5,WHITE,(0,0,0),.02); disc((0,0,1.12),.3,.1,ORANGE,(0,0,0),.04)
    disc((0,0,-.68),.12,.24,ORANGE,(0,0,0),.03); ball((0,0,-.86),(.1,.1,.2),GOLD)
    for z in (-.3,-.1,.1,.3): box((.1,-.275,z),(.2,.04,.035),INK,.01)
    group((math.radians(10),math.radians(38),0))
elif w=='teplomer':
    prism([(-.24,-.5),(.24,-.5),(.24,.95),(-.24,.95)],.05,BLUE,(0,0,0),Y,.12); prism([(-.1,-1.0),(.1,-1.0),(.15,-.45),(-.15,-.45)],.03,WHITE,(0,0,0),Y,.09); ball((0,0,-1.14),(.12,.12,.14),STEEL)
    box((0,-.17,.42),(.34,.06,.66),SCREEN,.03); disc((0,-.17,-.18),.12,.08,GOLD,Y,.03)
    for z in (.28,.42,.56): box((.0,-.205,z),(.2,.02,.05),INK,.008)
    group((math.radians(6),math.radians(-30),math.radians(12)))
elif w=='potvrdenie':
    prism([(-.68,-.95),(.68,-.95),(.68,.85),(-.68,.85)],.03,ORANGE,(0,0,0),Y,.09); box((0,-.12,-.08),(1.2,.03,1.5),PAPER,.01); box((0,-.17,.88),(.6,.12,.2),STEEL,.05); ball((0,-.2,1.0),.1,GOLD)
    for i,z in enumerate((.42,.18,-.06)): box((-.42,-.15,z),(.12,.03,.12),LIME,.02); box((.1,-.145,z),(.7-.12*i,.02,.06),INK,.01)
    disc((.32,-.17,-.55),.29,.06,GREEN,Y,.03); tube([(.18,-.23,-.55),(.28,-.23,-.66),(.47,-.23,-.42)],.04,WHITE); group((0,math.radians(9),math.radians(16)))
elif w=='poradna':
    p=[(.95*math.copysign(abs(math.cos(a))**.6,math.cos(a)),.68*math.copysign(abs(math.sin(a))**.6,math.sin(a))) for a in [2*math.pi*i/72 for i in range(72)]]
    prism(p,.1,BLUE,(0,0,.12),Y,.12); prism([(-.5,-.4),(.0,-.5),(-.62,-1.0)],.08,BLUE,(0,0,.12),Y,.1); heart((0,-.3,.14),.44,WHITE,(0,0,0)); group((math.radians(4),math.radians(7),math.radians(-18)))
elif w=='recept':
    disc((0,0,-.18),.56,1.25,ORANGE,(0,0,0),.08); disc((0,0,.62),.62,.36,WHITE,(0,0,0),.06); disc((0,0,-.2),.575,.72,PAPER,(0,0,0),.02); heart((0,-.6,-.2),.25,RED,(0,0,0))
    for i in range(24):
        a=2*math.pi*i/24; box((.625*math.cos(a),.625*math.sin(a),.62),(.05,.05,.26),WHITE,.02,(0,0,a))
    e=group((math.radians(6),math.radians(12),0)); 
cam=D.cameras.new('c'); co=D.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.type='ORTHO'; cam.ortho_scale=OS
el=math.radians(EL); co.location=(0,-12*math.cos(el),CZ+12*math.sin(el)); co.rotation_euler=(math.pi/2-el,0,0)
def area(loc,to,size,e,col):
    l=D.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=lin(col)[:3]; o=D.objects.new('l',l); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4,-5.5,6),(0,0,CZ),3.4,620,'#FFF8EE'); area((4.5,-5,2),(0,0,CZ),4,230,'#FFF6E6'); area((3.6,3.4,3.6),(0,0,CZ),2.4,330,'#FFFFFF'); area((-3.8,3.6,2.2),(0,0,CZ),2.4,300,'#FFE9C8')
W=D.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=lin('#FFFAF2'); W.node_tree.nodes['Background'].inputs[1].default_value=.5
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=T.spp; S.cycles.use_denoising=True; S.cycles.max_bounces=6; S.render.use_persistent_data=True
S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=T.res; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'
os.makedirs(T.out,exist_ok=True); a,b=map(int,T.frames.split('-'))
for k in range(a,b):
    if lid: lid.rotation_euler=(-math.radians(112)*k/(T.n-1),0,0)
    S.render.filepath=f'{T.out}/{w}_{k:02d}.png'; bpy.ops.render.render(write_still=True)
