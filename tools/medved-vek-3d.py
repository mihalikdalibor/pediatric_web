# 3D medvedik v troch vekoch: babatko, skolak, tinedzer
import sys, math, os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'medved-3d.py')).read()
argv=sys.argv[1:]; sys.argv=['x']; exec(src.split("cam=D.cameras.new")[0])
import argparse
ap=argparse.ArgumentParser(); ap.add_argument('--what',default='baby'); ap.add_argument('--res',type=int,default=400); ap.add_argument('--spp',type=int,default=20); ap.add_argument('--fur',type=int,default=0); ap.add_argument('--out',default='/tmp/v.png')
T=ap.parse_args(argv); A.fur=T.fur
BLUE=mat('blue','#2E8FC4',.75,sheen=.3,bump=.25,bscale=90); NAVY=mat('navy','#23466E',.8,sheen=.3,bump=.3,bscale=120); RED=mat('red','#E4472E',.4,coat=.4); CLOTH=mat('cloth','#FFFFFF',.8,sheen=.4,bump=.35,bscale=60); YEL=mat('yel','#FFC52E',.7,sheen=.3,bump=.25,bscale=90); HOOD=mat('hood','#F9660F',.8,sheen=.35,bump=.3,bscale=90)
def box(loc,dim,m,bev=.07,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=dim; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=6; return fin(o,m)
def fball(loc,r,k=.7,rot=(0,0,0)):
    o=ball(loc,r,FUR,rot); furry.append((o,FUR,k)); return o
# hlava je prevzata z doktora (bez celoveho zrkadla)
s0=src.index('    head=ball((0,0,1.55)'); s1=src.index('    # čelové zrkadlo')
hlava=compile('if True:\n'+src[s0:s1],'hlava','exec')
def paw(c,rot=0):
    x,y,z=c; fball(c,(.29,.24,.31),.6,(0,rot,0)); ball((x,y-.235,z-.03),(.14,.05,.12),PINK)
    for dx,dz in ((-.15,.14),(-.05,.2),(.06,.2),(.155,.13)): ball((x+dx,y-.215,z+dz),(.05,.04,.056),PINK)
w=T.what
if w=='baby':
    exec(hlava)
    fball((0,.08,.45),(.62,.5,.62),.8); ball((0,.02,.12),(.7,.6,.44),CLOTH,seg=96)
    for s in (-1,1):
        disc((s*.44,-.42,.26),.075,.04,LIME,(math.radians(80),0,s*.7),.015)
        fball((s*.45,-.35,-.02),(.3,.5,.27),.6,(0,0,s*.35)); fball((s*.66,-.86,.06),(.27,.17,.31),.5)
        ball((s*.66,-1.045,-.01),(.17,.06,.17),PINK); [ball((s*.66+dx,-1.03,.2+dz),(.056,.05,.058),PINK) for dx,dz in ((-.11,0),(0,.04),(.11,0))]
        fball((s*.68,-.12,.62),(.23,.24,.4),.6,(math.radians(-25),s*math.radians(-38),0)); fball((s*.84,-.3,.36),(.2,.19,.2),.5)
    disc((0,-1.07,1.25),.2,.06,LIME,(math.radians(86),0,0),.025); ball((0,-1.12,1.25),(.085,.07,.085),WHITE); torus((0,-1.15,1.12),.11,.026,GOLD,(math.radians(80),0,0))
    tube([(0,-.1,2.33),(.05,-.2,2.52),(.16,-.26,2.5)],.05,FUR,radii=[1,.8,.3])
    CZ,OS=.98,3.2
elif w=='kid':
    exec(hlava)
    ball((0,.05,.08),(.7,.54,.84),BLUE,seg=96); ball((0,.05,-.5),(.69,.54,.42),NAVY,seg=96)
    heart((0,-.52,.2),.2,RED,(math.radians(-8),0,0))
    for s in (-1,1):
        o=tube([(s*.33,.03,-.6),(s*.35,.0,-.95)],.31,NAVY); fball((s*.36,0,-1.12),(.24,.24,.3),.5)
        ball((s*.38,-.12,-1.42),(.29,.42,.19),RED); ball((s*.38,-.12,-1.52),(.3,.43,.1),WHITE)
        tube([(s*.4,.45,.72),(s*.46,.05,.86),(s*.44,-.4,.55),(s*.4,-.5,.1),(s*.5,-.3,-.15)],.07,GREEN)
    box((0,.72,.15),(1.25,.5,1.25),GREEN,.2); 
    tube([(-.55,.05,.5),(-.9,-.02,.45),(-1.12,-.12,.75)],.24,BLUE); fball((-1.2,-.16,.98),(.21,.21,.26),.5); paw((-1.28,-.22,1.28),-.2)
    tube([(.55,.05,.5),(.85,.0,.2),(.92,-.08,-.05)],.24,BLUE); fball((.95,-.12,-.25),(.2,.2,.25),.5); fball((.97,-.18,-.48),(.26,.22,.26),.6)
    CZ,OS=.5,4.35
else:
    exec(hlava); L=-.9
    ball((0,.05,-.15),(.76,.56,1.05),HOOD,seg=96); torus((0,.02,.72),.42,.15,HOOD,(math.radians(-8),0,0),(1.15,1,1))
    ball((0,.05,-.95),(.7,.53,.42),NAVY,seg=96)
    box((0,-.5,-.45),(.72,.12,.42),HOOD,.1,(math.radians(-8),0,0))
    for s in (-1,1):
        tube([(s*.12,-.44,.66),(s*.14,-.6,.4),(s*.13,-.62,.2)],.026,WHITE)
        tube([(s*.34,.03,-1.05),(s*.38,.0,-1.6),(s*.39,.0,-2.02)],.31,NAVY,radii=[1.05,.95,.9])
        ball((s*.42,-.14,-2.26),(.3,.46,.2),WHITE); ball((s*.42,-.14,-2.37),(.31,.47,.1),RED); tube([(s*.42-.14,-.42,-2.12),(s*.42+.14,-.42,-2.12)],.025,RED)
        disc((s*.96,.0,1.62),.3,.2,GREEN,(0,math.pi/2,0),.07); disc((s*1.07,0,1.62),.19,.06,LIME,(0,math.pi/2,0),.02)
    tube([(-.97,0,1.72),(-.86,.02,2.25),(-.45,.03,2.55),(0,.03,2.63),(.45,.03,2.55),(.86,.02,2.25),(.97,0,1.72)],.075,GREEN)
    # skejt vedla nohy
    b=box((1.3,-.05,-1.25),(.52,.1,2.2),LIME,.05); b.modifiers['b'].width=.05
    ball((1.3,-.05,-.15),(.26,.05,.24),LIME); 
    for z in (-.65,-1.9):
        tube([(1.12,-.17,z),(1.48,-.17,z)],.04,STEEL)
        for dx in (-.19,.19): disc((1.3+dx,-.2,z),.12,.1,ORANGE,(0,math.pi/2,0),.03)
    tube([(.62,.05,.35),(1.0,.0,.05),(1.22,-.08,-.05)],.25,HOOD); fball((1.3,-.14,.02),(.28,.25,.24),.6)
    tube([(-.62,.05,.35),(-.95,-.02,0),(-.88,-.35,-.25)],.25,HOOD); fball((-.72,-.5,-.38),(.24,.22,.22),.6)
    CZ,OS=.1,5.4
if T.fur: fur()
cam=D.cameras.new('c'); co=D.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; cam.type='ORTHO'; cam.ortho_scale=OS
el=math.radians(5); co.location=(.0,-12*math.cos(el),CZ+12*math.sin(el)); co.rotation_euler=(math.pi/2-el,0,0)
def area(loc,to,size,e,col):
    l=D.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=lin(col)[:3]; o=D.objects.new('l',l); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4.5,-5.5,5.5),(0,0,CZ),3.4,680,'#FFF6E8'); area((4.5,-5,1.5),(0,0,CZ),4,250,'#FFF6E6'); area((3.6,3.4,3.6),(0,0,CZ),2.4,420,'#FFE9B8'); area((-3.8,3.6,2.2),(0,0,CZ),2.4,380,'#FFE3A8')
W=D.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=lin('#FFF8EC'); W.node_tree.nodes['Background'].inputs[1].default_value=.5
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=T.spp; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.cycles.use_denoising=True; S.cycles.max_bounces=8; S.cycles.transparent_max_bounces=16
S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=T.res; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'; S.render.filepath=T.out
bpy.ops.render.render(write_still=True)
