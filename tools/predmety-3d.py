# 3D lekarsky kufrik (otvaranie veka po snimkach) a predmety z neho
import sys, math, os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bear.py')).read()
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
if w=='jablko':
    N,M=96,72; V=[]; F=[]
    for i in range(M+1):
        t=math.pi*i/M; rr=.86*math.sin(t)**.9*(1+.13*math.cos(t)) if 0<i<M else .0005
        z=.78*math.cos(t)-.34*math.exp(-(t/.42)**2)+.2*math.exp(-((math.pi-t)/.4)**2)
        for k in range(N):
            f=2*math.pi*k/N; q=1+.035*math.cos(5*f)*max(0,-math.cos(t)); V.append((rr*q*math.cos(f),rr*q*math.sin(f),z))
    for i in range(M):
        for k in range(N): F.append((i*N+k,(i+1)*N+k,(i+1)*N+(k+1)%N,i*N+(k+1)%N))
    me=D.meshes.new('jablko'); me.from_pydata(V,[],F); me.update(); o=D.objects.new('jablko',me); S.collection.objects.link(o)
    for pl in me.polygons: pl.use_smooth=True
    me.materials.append(RED)
    tube([(0,0,.38),(.03,0,.75),(.14,0,1.05)],.06,mat('stopka','#7A4B22',.7))
    ball((.42,-.02,.95),(.36,.09,.17),LIME); ball((-.4,-.7,.26),(.09,.04,.16),WHITE)
    group((math.radians(6),math.radians(-9),math.radians(10))); OS=2.5; CZ=.1
elif w=='telefon':
    box((0,0,0),(1.05,.2,1.95),INK,.16); box((0,-.1,.03),(.9,.06,1.68),BLUE,.08); disc((0,-.17,.2),.32,.1,WHITE,Y,.03); heart((0,-.27,.18),.2,RED,(0,0,0))
    for s,c in ((-1,RED),(1,LIME)): disc((s*.22,-.17,-.52),.15,.1,c,Y,.04)
    for r in (.42,.66): 
        import math as m; tube([(.62+r*m.cos(t),-.1,.75+r*m.sin(t)) for t in [m.radians(x) for x in (-25,0,25,50,75)]],.06,GOLD)
    group((0,math.radians(10),math.radians(-14))); OS=2.9
elif w=='kalendar':
    box((0,0,-.08),(1.75,.26,1.6),WHITE,.12); box((0,-.02,.56),(1.77,.3,.46),RED,.12)
    for s in (-1,1): tube([(s*.48,-.1,.62),(s*.48,-.18,.86),(s*.48,.02,.98),(s*.48,.14,.8)],.065,STEEL)
    C=(LIME,GOLD,BLUE)
    for r in range(3):
        for c in range(4):
            if (r,c)!=(1,2): box((-.6+c*.4,-.14,.12-r*.32),(.25,.06,.2),C[(r+c)%3],.04)
    heart((.2,-.24,-.2),.28,RED,(0,0,0)); group((0,math.radians(-7),math.radians(14))); OS=2.8
elif w=='stit':
    P=[(-.8,.75),(-.4,.8),(0,1.0),(.4,.8),(.8,.75),(.8,.05),(.62,-.45),(.3,-.8),(0,-1.0),(-.3,-.8),(-.62,-.45),(-.8,.05)]
    prism(P,.24,GREEN,(0,0,0),Y,.09); prism([(x*.8,z*.8) for x,z in P],.12,LIME,(0,-.27,.0),Y,.05)
    box((0,-.42,.03),(.27,.2,.92),WHITE,.05); box((0,-.425,.03),(.92,.2,.27),WHITE,.05); group((0,math.radians(-6),math.radians(16))); OS=2.7
elif w=='domcek':
    SKY=mat('sky','#BFEAF7',.1,coat=1); LEAF=mat('leaf','#5DB027',.75,sheen=.4,bump=.5,bscale=8); GR=mat('gr','#8ACB2F',.8,sheen=.4,bump=.4,bscale=14); WOOD=mat('wood','#9A6536',.7); PATH=mat('path','#FBE3B5',.7)
    disc((0,0,-.12),2.75,.26,GR,(0,0,0),.1); box((0,-1.75,.02),(.62,1.5,.06),PATH,.03)
    box((0,0,.85),(2.5,1.7,1.75),CASE,.09); box((0,-.02,.1),(2.62,1.82,.22),GREEN,.05)
    prism([(-1.55,0),(1.55,0),(1.1,.72),(-1.1,.72)],.86,ORANGE,(0,0,1.72),Y,.1)
    box((0,-.55,1.98),(1.15,1.05,.9),CASE,.08); prism([(-.78,0),(.78,0),(0,.62)],.52,ORANGE,(0,-.55,2.4),Y,.08)
    disc((0,-1.1,2.02),.36,.09,GREEN,Y,.03); heart((0,-1.18,2.0),.23,RED,(0,0,0))
    box((0,-.9,.62),(.66,.12,1.18),GREEN,.06); box((0,-.965,.86),(.4,.04,.42),SKY,.03); ball((.22,-.99,.52),.05,GOLD)
    for s in (-1,1):
        box((s*.82,-.88,.98),(.62,.08,.66),WHITE,.04); box((s*.82,-.92,.98),(.5,.04,.54),SKY,.02); box((s*.82,-.945,.98),(.04,.03,.54),WHITE,.01); box((s*.82,-.945,.98),(.5,.03,.04),WHITE,.01)
        box((s*.82,-.99,.58),(.7,.22,.16),ORANGE,.04); [ball((s*.82+d,-1.0,.7),.11,(RED,GOLD,BLUE)[i]) for i,d in enumerate((-.2,0,.2))]
        tube([(s*.45,-1.0,1.32),(s*.45,-1.28,1.32),(s*.45,-1.28,.0)],.035,WHITE)
    box((0,-1.15,1.36),(1.15,.5,.1),GOLD,.04)
    for (x,y,r) in ((-1.95,-.25,.52),(1.95,.1,.6)):
        disc((x,y,.32),.09,.7,WOOD,(0,0,0),.02); ball((x,y,.95),(r,r,r*1.05),LEAF); ball((x+.2,y-.2,1.25),(r*.65,)*3,LEAF); ball((x-.22,y-.1,1.15),(r*.6,)*3,LEAF)
    for (x,y) in ((-1.35,-1.35),(1.3,-1.4),(1.72,-1.05)): ball((x,y,.12),(.24,.22,.2),LEAF)
    EL=16; OS=6.0; CZ=1.55
elif w=='znacka':
    import bmesh
    ball((0,0,.5),(.62,.4,.62),RED); bpy.ops.mesh.primitive_cone_add(vertices=96,radius1=.02,radius2=.56,depth=1.1,location=(0,0,-.3)); o=fin(bpy.context.object,RED); o.scale=(1,.62,1)
    disc((0,-.34,.52),.33,.14,WHITE,Y,.04); heart((0,-.46,.5),.2,RED,(0,0,0)); group((0,0,math.radians(12)))
elif w=='mince':
    for i,(x,z,n) in enumerate(((-.5,-.8,4),(.42,-.8,7))):
        for k in range(n): disc((x+.03*math.sin(k*2),0,z+k*.19),.46,.16,GOLD if (k+i)%2 else ORANGE,(0,0,0),.04)
    disc((-.42,-.2,.42),.46,.15,GOLD,(math.radians(78),0,math.radians(18)),.05); heart((-.38,-.33,.42),.2,ORANGE,(0,0,math.radians(18))); EL=20; OS=2.7; CZ=-.05
elif w=='kniha':
    for s in (-1,1):
        box((s*.62,0,0),(1.22,.1,1.6),RED if s<0 else RED,.05,(0,0,s*math.radians(-14))); box((s*.6,-.12,.01),(1.12,.16,1.46),PAPER,.04,(0,0,s*math.radians(-14)))
        for i,z in enumerate((.42,.2,-.02,-.24)): 
            if s>0 or i>1: box((s*.6,-.215-.0,z),(.78-.14*(i%2),.03,.06),INK,.01,(0,0,s*math.radians(-14)))
    heart((-.6,-.34,.3),.3,LIME,(0,0,math.radians(14))); box((.18,-.2,-.6),(.14,.06,.8),GOLD,.02); group((math.radians(-14),math.radians(-6),math.radians(6))); OS=3.0
elif w=='clanok':
    box((0,0,0),(1.35,.08,1.7),PAPER,.05); box((0,-.06,.45),(1.05,.04,.5),BLUE,.03); heart((0,-.13,.45),.2,WHITE,(0,0,0))
    for i,z in enumerate((.05,-.14,-.33,-.52)): box((-.06*i,-.06,z),(1.05-.12*i,.03,.07),INK,.01)
    before=set(S.objects); disc((0,0,0),.13,1.25,GOLD,(0,0,0),.02); disc((0,0,.72),.135,.2,RED,(0,0,0),.05); disc((0,0,.6),.14,.08,STEEL,(0,0,0),.01); bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=.02,radius2=.13,depth=.3,location=(0,0,-.77)); fin(bpy.context.object,CASE)
    p=D.objects.new('p',None); S.collection.objects.link(p); [setattr(o,'parent',p) for o in set(S.objects)-before-{p}]; p.location=(.62,-.3,-.25); p.rotation_euler=(0,math.radians(32),0); group((0,math.radians(-8),math.radians(12))); OS=2.8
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
