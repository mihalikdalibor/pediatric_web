# 3D medvedik a doplnky na uvodnu obrazovku (Blender ako kniznica: pip install bpy).
# python medved-3d.py --what bear --res 1500 --spp 56 --fur 90 --out medved.png   (dalej: capsule, cross, heart)
import bpy, sys, math, random
from mathutils import Vector, Matrix
import argparse
ap=argparse.ArgumentParser(); ap.add_argument('--what',default='bear'); ap.add_argument('--res',type=int,default=500); ap.add_argument('--spp',type=int,default=32); ap.add_argument('--fur',type=int,default=0); ap.add_argument('--out',default='/tmp/o.png')
A=ap.parse_args()
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; D=bpy.data
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(n,col,rough=.5,metal=0,coat=0,sss=0,sheen=0,bump=0,bscale=60):
    m=D.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.12,.06,.03); b.inputs['Subsurface Scale'].default_value=.5
    if sheen: b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.4
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=6
        co=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Object'],t.inputs['Vector'])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
        nt.links.new(t.outputs['Fac' if 'Fac' in t.outputs else 0],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
FUR=mat('fur','#B8743A',.75,sheen=.5,sss=.1); FURL=mat('furl','#F8DDB8',.85,sheen=.7,sss=.2,bump=.5,bscale=70)
COAT=mat('coat','#FBFCF6',.7,sheen=.25,bump=.25,bscale=90); SCRUB=mat('scrub','#6CC221',.75,sheen=.3,bump=.25,bscale=90)
DARK=mat('dark','#20120A',.12,coat=1); MOUTH=mat('mouth','#4A2A14',.5); PINK=mat('pink','#F48C86',.7,sss=.3)
GREEN=mat('green','#2F7A12',.32,coat=.6); LIME=mat('lime','#8ED62B',.3,coat=.7); STEEL=mat('steel','#E3E8E8',.14,metal=1)
ORANGE=mat('orange','#F9660F',.18,coat=1,sss=.1); GOLD=mat('gold','#FBBF24',.25,coat=.8); WHITE=mat('white','#FFFFFF',.25,coat=.8)
def fin(o,m,sub=0):
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    if sub:
        k=o.modifiers.new('s','SUBSURF'); k.levels=k.render_levels=sub
    return o
def ball(loc,r,m,rot=(0,0,0),seg=64):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=loc,rotation=rot); o=bpy.context.object
    o.scale=r if isinstance(r,tuple) else (r,r,r); return fin(o,m)
def tube(pts,r,m,radii=None,cyc=False,res=16):
    c=D.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=8; c.resolution_u=res; c.use_fill_caps=True
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=cyc
    for i,p in enumerate(pts):
        b=s.bezier_points[i]; b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
        if radii: b.radius=radii[i]
    o=D.objects.new('tube',c); S.collection.objects.link(o); c.materials.append(m)
    return o
def disc(loc,r,h,m,rot,bev=.02):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=h,location=loc,rotation=rot); o=bpy.context.object
    b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=5; b.limit_method='ANGLE'; return fin(o,m)
def torus(loc,R,r,m,rot=(0,0,0),sc=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_segments=128,minor_segments=24,major_radius=R,minor_radius=r,location=loc,rotation=rot); o=bpy.context.object; o.scale=sc; return fin(o,m)
def prism(poly,depth,m,loc,rot=(0,0,0),bev=.1,seg=8,sub=0):
    c=D.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=depth; c.bevel_depth=bev; c.bevel_resolution=seg
    s=c.splines.new('POLY'); s.points.add(len(poly)-1); s.use_cyclic_u=True
    for i,(x,y) in enumerate(poly): s.points[i].co=(x,y,0,1)
    o=D.objects.new('p',c); S.collection.objects.link(o); c.materials.append(m); o.location=loc; o.rotation_euler=rot; return o
def heart(loc,s,m,rot):
    # nafúknuté srdce: elipsoidný profil po obryse
    import bmesh
    bm=bmesh.new(); N=160; M=40; rows=[]
    for j in range(M+1):
        u=-math.pi/2+math.pi*j/M; k=math.cos(u)**.8 if math.cos(u)>1e-6 else 0; d=.42*math.sin(u)
        rows.append([bm.verts.new((k*16*math.sin(t)**3/16, d*(1-.15*abs(math.sin(t))), k*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)+2.5)/16)) for t in [2*math.pi*i/N for i in range(N)]])
    for j in range(M):
        for i in range(N): bm.faces.new((rows[j][i],rows[j][(i+1)%N],rows[j+1][(i+1)%N],rows[j+1][i]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=D.meshes.new('h'); bm.to_mesh(me); o=D.objects.new('h',me); S.collection.objects.link(o); o.location=loc; o.scale=(s,s,s); o.rotation_euler=rot
    rm=o.modifiers.new('rm','REMESH'); rm.mode='VOXEL'; rm.voxel_size=.025; rm.use_smooth_shade=True
    sm=o.modifiers.new('sm','SMOOTH'); sm.factor=.5; sm.iterations=30
    return fin(o,m)
furry=[]
def build_bear():
    head=ball((0,0,1.55),(.95,.82,.82),FUR,seg=96); furry.append((head,FUR,1.0))
    for s in (-1,1):
        e=ball((s*.7,.02,2.17),(.34,.2,.34),FUR,(0,s*.35,0)); furry.append((e,FUR,.8))
        i=ball((s*.7,-.165,2.17),(.215,.11,.215),FURL,(0,s*.35,0))
        ball((s*.35,-.785,1.66),(.125,.085,.15),DARK)
        ball((s*.35+.035,-.865,1.72),(.036,.016,.042),WHITE); ball((s*.35-.045,-.868,1.61),(.018,.01,.02),WHITE)
        ball((s*.61,-.665,1.38),(.15,.05,.11),PINK,(0,0,s*.75))
        tube([(s*.24,-.85,1.915),(s*.35,-.825,1.955),(s*.47,-.77,1.915)],.026,MOUTH)
    mz=ball((0,-.69,1.33),(.45,.33,.33),FURL)
    ball((0,-.985,1.48),(.165,.1,.11),DARK)
    tube([(0,-1.03,1.4),(0,-1.035,1.27)],.022,MOUTH)
    tube([(-.23,-.965,1.31),(-.12,-1.015,1.195),(0,-1.035,1.265),(.12,-1.015,1.195),(.23,-.965,1.31)],.024,MOUTH)
    # čelové zrkadlo
    torus((0,0,1.99),1,.045,GREEN,(math.radians(-6),0,0),(.80,.715,1.5))
    rot=(math.radians(68),0,math.radians(14)); c=Vector((.2,-.74,2.1)); 
    disc(c,.17,.05,STEEL,rot,.02); torus(c+Vector((.005,-.02,.01)),.165,.026,LIME,rot)
    # telo + plášť
    ball((0,.05,-.05),(.86,.66,1.0),SCRUB,seg=96)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=96,location=(0,.05,-.45)); coat=bpy.context.object; coat.scale=(.98,.77,1.45); fin(coat,COAT)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    import bmesh
    me=D.meshes.new('w'); bm=bmesh.new()
    tri=[(-.42,1.3),(.42,1.3),(.008,-.02),(.008,-2.2),(-.008,-2.2),(-.008,-.02)]
    f=[bm.verts.new((x,-1.5,z)) for x,z in tri]; g=[bm.verts.new((x,0,z)) for x,z in tri]
    bm.faces.new(f); bm.faces.new(g[::-1])
    for i in range(6): bm.faces.new((f[i],g[i],g[(i+1)%6],f[(i+1)%6]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); w=D.objects.new('w',me); S.collection.objects.link(w)
    b=coat.modifiers.new('b','BOOLEAN'); b.object=w; b.operation='DIFFERENCE'; b.solver='EXACT'; w.hide_render=True; w.hide_viewport=True
    def surf(x,z,off=0):
        k=1-(x/.98)**2-((z+.45)/1.45)**2; return (x,.05-.77*math.sqrt(max(k,0.0))-off,z)
    for s in (-1,1):
        L=[surf(s*(.012+.408*(z+.02)/1.32*1.0),z,.012) for z in (-.02,.12,.28,.44,.6,.72)]
        tube(L,.058,COAT,radii=[.5,.9,1.15,1.3,1.4,1.4])
    for z in (-.2,-.48): 
        p=surf(.12,z,.0); disc(p,.05,.05,LIME,(math.radians(84+z*20),0,math.radians(8)),.015)
    # vrecko
    P=[surf(x,z,.018) for x,z in [(-.62,-.28),(-.6,-.55),(-.34,-.6),(-.33,-.29)]]
    tube([surf(x,-.27,.012) for x in (-.62,-.52,-.42,-.32)],.03,COAT)
    tube([surf(-.42,-.4,.05),surf(-.42,-.12,.05)],.032,ORANGE)
    tube([surf(-.5,-.4,.05),surf(-.505,-.17,.05)],.03,GREEN)
    # fonendoskop
    st=[(-.12,.5,.95),(-.45,.2,.93),(-.52,-.3,.74),surf(-.44,.4,.075),surf(-.28,.12,.085),surf(-.1,-.04,.09),surf(.1,.0,.09),surf(.3,.16,.085),surf(.45,.42,.075),(.53,-.3,.74),(.45,.2,.93),(.12,.5,.95)]
    tube(st,.042,GREEN)
    q=[surf(0,-.04,.09),surf(.02,-.2,.1),surf(-.05,-.36,.1)]; tube(q,.036,GREEN)
    p=Vector(surf(-.06,-.45,.09)); r=(math.radians(82),0,math.radians(-4)); disc(p,.16,.08,STEEL,r,.025); torus(p+Vector((0,-.035,0)),.145,.022,LIME,r); 
    # ľavá strana obrazu: máva
    tube([(-.62,.05,.55),(-1.0,-.05,.42),(-1.3,-.18,.62),(-1.42,-.26,.95)],.27,COAT,radii=[1.05,1.05,1.0,1.02])
    torus((-1.425,-.262,.97),.255,.05,COAT,(math.radians(14),math.radians(-16),0))
    pw=ball((-1.5,-.33,1.27),(.31,.25,.34),FUR,(math.radians(5),math.radians(-14),0)); furry.append((pw,FUR,.7))
    ball((-1.505,-.585,1.22),(.16,.06,.14),PINK,(0,math.radians(-14),0))
    for dx,dz in ((-.17,.17),(-.055,.235),(.07,.22),(.165,.13)): ball((-1.53+dx,-.565,1.25+dz),(.058,.045,.066),PINK)
    # pravá strana: drží srdce
    tube([(.62,.05,.5),(.98,-.05,.2),(1.12,-.35,-.05),(1.0,-.68,.02)],.26,COAT,radii=[1.05,1.05,1.0,.98])
    torus((.98,-.7,.03),.245,.05,COAT,(math.radians(80),0,math.radians(20)))
    pw=ball((.9,-.88,.08),(.28,.27,.25),FUR); furry.append((pw,FUR,.7))
    heart((.98,-1.08,.5),.43,ORANGE,(math.radians(-6),math.radians(12),math.radians(-10)))
def fur():
    for o,m,k in furry:
        bpy.context.view_layer.objects.active=o
        ar=o.scale[0]*o.scale[2]*9
        ps_m=o.modifiers.new('fur','PARTICLE_SYSTEM'); st=ps_m.particle_system.settings
        st.type='HAIR'; st.count=int(1500+4200*ar/8*1.3); st.hair_length=.07*k
        st.child_type='INTERPOLATED'; st.rendered_child_count=A.fur; st.child_percent=2
        st.child_length=1; st.clump_factor=.25; st.roughness_2=.018; st.roughness_endpoint=.03; st.child_radius=.1
        st.root_radius=.9; st.tip_radius=.15; st.radius_scale=.006; st.use_hair_bspline=True; st.render_step=3; st.display_step=3
        st.normal_factor=.02; st.object_align_factor=(0,0,-.012)
        h=D.materials.get('h_'+m.name)
        if not h:
            h=D.materials.new('h_'+m.name); h.use_nodes=True; nt=h.node_tree; nt.nodes.clear()
            out=nt.nodes.new('ShaderNodeOutputMaterial'); b=nt.nodes.new('ShaderNodeBsdfHairPrincipled'); b.parametrization='COLOR'
            b.inputs['Color'].default_value=lin('#C07A3E' if m is FUR else '#FFE9C9'); b.inputs['Roughness'].default_value=.42; b.inputs['Radial Roughness'].default_value=.6
            nt.links.new(b.outputs[0],out.inputs['Surface'])
        o.data.materials.append(h); st.material=len(o.data.materials)
def area(loc,to,size,e,col):
    l=D.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=lin(col)[:3]; o=D.objects.new('l',l); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
cam=D.cameras.new('c'); co=D.objects.new('c',cam); S.collection.objects.link(co); S.camera=co
def look(loc,to,lens): co.location=loc; cam.lens=lens; co.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
rx,ry=1,1
if A.what=='bear':
    build_bear(); 
    if A.fur: fur()
    look((-.5,-9.6,1.15),(-.18,0,.94),85); rx,ry=1,1
elif A.what=='cross':
    a,b=.33,1.0; prism([(-a,b),(a,b),(a,a),(b,a),(b,-a),(a,-a),(a,-b),(-a,-b),(-a,-a),(-b,-a),(-b,a),(-a,a)],.16,LIME,(0,0,0),(math.radians(72),math.radians(14),math.radians(28)),.17); look((0,-8,0),(0,0,0),85)
elif A.what=='capsule':
    e=Matrix.Rotation(math.radians(38),4,'Y')@Matrix.Rotation(math.radians(22),4,'X')
    for s,m in ((1,ORANGE),(-1,WHITE)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.44 if s>0 else .425,depth=.72,location=(0,0,s*.36)); o=fin(bpy.context.object,m); o.matrix_world=e@o.matrix_world
        o=ball((0,0,s*.72),.44 if s>0 else .425,m); bpy.context.view_layer.update(); o.matrix_world=e@o.matrix_world
    look((0,-8,0),(0,0,0),85)
elif A.what=='heart':
    heart((0,0,-.05),1,ORANGE,(math.radians(-8),math.radians(-14),math.radians(24))); look((0,-8,0),(0,0,0),85)
area((-4.5,-5.5,5.5),(0,0,1),3.2,620,'#FFF3DF'); area((4.5,-5,1.5),(0,0,.8),4,230,'#FFF6E6')
area((3.6,3.4,3.6),(0,0,1),2.2,430,'#D4FF8A'); area((-3.8,3.6,2.2),(0,0,1),2.2,380,'#FFE3A8'); area((0,-6,-2.5),(0,0,.5),4,60,'#A8E05A')
W=D.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=lin('#F6F6EE'); W.node_tree.nodes['Background'].inputs[1].default_value=.45
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=A.spp; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03; S.cycles.use_denoising=True; S.cycles.max_bounces=8; S.cycles.transparent_max_bounces=16
S.render.film_transparent=True; S.render.resolution_x=A.res*rx; S.render.resolution_y=A.res*ry; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='Standard'; S.render.filepath=A.out; S.render.threads_mode='AUTO'
bpy.ops.render.render(write_still=True)
