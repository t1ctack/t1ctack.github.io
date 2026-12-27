# Loft do Luis: cena original, tudo modelado por código (cadeira: SheenChair, CC0).
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Euler
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=bpy.context
W,D,H=7.2,5.6,3.5

# ---------- materiais ----------
def mat(name,color,gloss=.15,build=None):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=.85
    b.inputs['Specular IOR Level'].default_value=0
    m['gloss']=gloss
    if build: build(m.node_tree,b)
    return m
def hx(h): 
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)
def N(nt,t,**k):
    n=nt.nodes.new(t)
    for a,v in k.items():
        if a.startswith('i_'): n.inputs[a[2:].replace('_',' ')].default_value=v
        else: setattr(n,a,v)
    return n
def ramp(nt,fac,stops):
    r=N(nt,'ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for el,(p,c) in zip(e,stops): el.position=p; el.color=(*c,1)
    nt.links.new(fac,r.inputs[0]); return r.outputs[0]
def mix(nt,a,b,f,mode='MIX'):
    n=N(nt,'ShaderNodeMix',data_type='RGBA',blend_type=mode)
    for s,v in ((n.inputs[0],f),(n.inputs[6],a),(n.inputs[7],b)):
        if isinstance(v,(int,float)): s.default_value=v
        elif isinstance(v,tuple): s.default_value=(*v,1)
        else: nt.links.new(v,s)
    return n.outputs[2]
def coord(nt,scale=(1,1,1),rot=(0,0,0),space='Object'):
    g=N(nt,'ShaderNodeNewGeometry') if space=='World' else N(nt,'ShaderNodeTexCoord')
    mp=N(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale; mp.inputs['Rotation'].default_value=rot
    nt.links.new(g.outputs['Position' if space=='World' else 'Object'],mp.inputs[0]); return mp.outputs[0]
def noise(nt,v,scale,detail=4,rough=.55,dist=0):
    n=N(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail
    n.inputs['Roughness'].default_value=rough; n.inputs['Distortion'].default_value=dist; nt.links.new(v,n.inputs['Vector']); return n.outputs[0]
def bump(nt,b,h,strength,dist=.01):
    n=N(nt,'ShaderNodeBump'); n.inputs['Strength'].default_value=strength; n.inputs['Distance'].default_value=dist
    nt.links.new(h,n.inputs['Height']); nt.links.new(n.outputs[0],b.inputs['Normal'])

def tijolo(nt,b):
    # parede em x=0: usa (y,z)
    v=coord(nt,(1,1,1),space='World'); sp=N(nt,'ShaderNodeSeparateXYZ'); cb=N(nt,'ShaderNodeCombineXYZ')
    nt.links.new(v,sp.inputs[0]); nt.links.new(sp.outputs[1],cb.inputs[0]); nt.links.new(sp.outputs[2],cb.inputs[1])
    br=N(nt,'ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=.235; br.inputs['Row Height'].default_value=.078
    br.inputs['Mortar Size'].default_value=.0075; br.inputs['Mortar Smooth'].default_value=.35; br.inputs['Bias'].default_value=-.1
    br.inputs['Color1'].default_value=(*hx('#a4583e'),1); br.inputs['Color2'].default_value=(*hx('#6a3226'),1); br.inputs['Mortar'].default_value=(*hx('#8d8076'),1)
    nt.links.new(cb.outputs[0],br.inputs[0])
    n1=noise(nt,v,2.2,5); n2=noise(nt,v,38,5,.65)
    c=mix(nt,br.outputs[0],ramp(nt,n1,[(.3,hx('#6e625c')),(.7,hx('#e2cbb8'))]),.38,'MULTIPLY')
    c=mix(nt,c,ramp(nt,n2,[(.3,hx('#9b9390')),(.65,(1,1,1))]),.6,'MULTIPLY')
    c=mix(nt,c,hx('#b9a899'),ramp(nt,noise(nt,v,1.3,6,.7),[(.6,(0,0,0)),(.78,(.35,.35,.35))]))
    nt.links.new(c,b.inputs[0])
    h=N(nt,'ShaderNodeMath',operation='MULTIPLY_ADD'); nt.links.new(br.outputs[1],h.inputs[0]); h.inputs[1].default_value=-1
    m2=N(nt,'ShaderNodeMath',operation='MULTIPLY'); nt.links.new(n2,m2.inputs[0]); m2.inputs[1].default_value=.55; nt.links.new(m2.outputs[0],h.inputs[2])
    bump(nt,b,h.outputs[0],.9,.012)
def concreto(nt,b):
    v=coord(nt,space='World'); a=noise(nt,v,1.1,7,.62); c=noise(nt,v,9,6,.7)
    col=ramp(nt,a,[(.3,hx('#6d6c6b')),(.7,hx('#9a9792'))]); col=mix(nt,col,ramp(nt,c,[(.35,hx('#a9a6a2')),(.6,(1,1,1))]),.55,'MULTIPLY')
    nt.links.new(col,b.inputs[0]); bump(nt,b,c,.25,.01)
def madeira(c1,c2,axis=0,sc=1):
    def f(nt,b):
        s=[9*sc]*3; s[axis]=.75*sc
        v=coord(nt,tuple(s),space='World'); n=noise(nt,v,1.6,8,.6,1.4); g=noise(nt,v,14,4,.7)
        col=ramp(nt,n,[(.28,hx(c1)),(.72,hx(c2))]); col=mix(nt,col,ramp(nt,g,[(.35,hx('#8f8680')),(.6,(1,1,1))]),.55,'MULTIPLY'); nt.links.new(col,b.inputs[0])
    return f
def piso(nt,b):
    v=coord(nt,space='World')
    br=N(nt,'ShaderNodeTexBrick',offset=.37); br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=1.9; br.inputs['Row Height'].default_value=.185
    br.inputs['Mortar Size'].default_value=.0022; br.inputs['Mortar Smooth'].default_value=.1; br.inputs['Color1'].default_value=(1,1,1,1); br.inputs['Color2'].default_value=(.42,.40,.38,1); br.inputs['Mortar'].default_value=(.1,.08,.07,1)
    nt.links.new(v,br.inputs[0])
    v2=coord(nt,(.55,7,1),space='World'); off=N(nt,'ShaderNodeVectorMath',operation='ADD'); nt.links.new(v2,off.inputs[0])
    sc=N(nt,'ShaderNodeVectorMath',operation='SCALE'); nt.links.new(br.outputs[0],sc.inputs[0]); sc.inputs['Scale'].default_value=23; nt.links.new(sc.outputs[0],off.inputs[1])
    n=noise(nt,off.outputs[0],2.0,9,.62,1.2); col=ramp(nt,n,[(.27,hx('#4a3020')),(.5,hx('#77502f')),(.75,hx('#96693f'))])
    col=mix(nt,col,br.outputs[0],.75,'MULTIPLY'); nt.links.new(col,b.inputs[0]); bump(nt,b,br.outputs[1],-.3,.004)
def tecido(c1,c2,s=160):
    def f(nt,b):
        v=coord(nt); n=noise(nt,v,s,3,.7); l=noise(nt,v,5,3)
        col=ramp(nt,n,[(.3,hx(c1)),(.7,hx(c2))]); col=mix(nt,col,ramp(nt,l,[(.3,hx('#b5b0ad')),(.7,(1,1,1))]),.5,'MULTIPLY'); nt.links.new(col,b.inputs[0]); bump(nt,b,n,.5,.004)
    return f
def tapete(nt,b):
    v=coord(nt,space='World'); v0=N(nt,'ShaderNodeVectorMath',operation='SUBTRACT'); nt.links.new(v,v0.inputs[0]); v0.inputs[1].default_value=(3.35,2.15,0); v=v0.outputs[0]
    sp=N(nt,'ShaderNodeSeparateXYZ'); nt.links.new(v,sp.inputs[0])
    def m(op,a,bv=None,c=None):
        n=N(nt,'ShaderNodeMath',operation=op)
        for i,x in enumerate((a,bv,c)):
            if x is None: continue
            if isinstance(x,(int,float)): n.inputs[i].default_value=x
            else: nt.links.new(x,n.inputs[i])
        return n.outputs[0]
    ax,ay=m('ABSOLUTE',sp.outputs[0]),m('ABSOLUTE',sp.outputs[1])
    dx=m('SUBTRACT',1.45,ax); dy=m('SUBTRACT',1.05,ay); e=m('MINIMUM',dx,dy)          # distância da borda
    faixa=m('MULTIPLY',m('GREATER_THAN',e,.10),m('LESS_THAN',e,.135)); faixa2=m('MULTIPLY',m('GREATER_THAN',e,.17),m('LESS_THAN',e,.185))
    dz=m('PINGPONG',m('ADD',m('MULTIPLY',ax,.72),ay),.17); los=m('MULTIPLY',m('LESS_THAN',dz,.014),m('GREATER_THAN',e,.2))
    dz2=m('PINGPONG',m('SUBTRACT',m('MULTIPLY',ax,.72),ay),.17); los2=m('MULTIPLY',m('LESS_THAN',dz2,.014),m('GREATER_THAN',e,.2))
    l=m('MINIMUM',m('ADD',m('ADD',faixa,faixa2),m('ADD',los,los2)),1)
    n=noise(nt,v,150,3,.7); col=mix(nt,hx('#cfc3b0'),hx('#2c3a48'),l); col=mix(nt,col,ramp(nt,n,[(.3,hx('#a7a19b')),(.7,(1,1,1))]),.65,'MULTIPLY')
    col=mix(nt,col,ramp(nt,noise(nt,v,2.4,4),[(.3,hx('#bdb7b0')),(.7,(1,1,1))]),.5,'MULTIPLY'); nt.links.new(col,b.inputs[0]); bump(nt,b,n,.8,.006)

M=dict(
 tijolo=mat('tijolo',(1,1,1),.05,tijolo), concreto=mat('concreto',(1,1,1),.12,concreto), piso=mat('piso',(1,1,1),.5,piso),
 aco=mat('aco',hx('#17181a'),.45), aco2=mat('aco2',hx('#2b2d30'),.5), preto=mat('preto',hx('#0e0f11'),.35), fosco=mat('fosco',hx('#141518'),.12),
 nogx=mat('nogx',(1,1,1),.3,madeira('#4a2c1a','#8a5a36',0)), nogy=mat('nogy',(1,1,1),.3,madeira('#4a2c1a','#8a5a36',1)), nogz=mat('nogz',(1,1,1),.3,madeira('#4a2c1a','#8a5a36',2)),
 nogesc=mat('nogesc',(1,1,1),.2,madeira('#23150d','#452b1b',2)), corte=mat('corte',hx('#101114'),0),
 tapete=mat('tapete',(1,1,1),0,tapete), prata=mat('prata',hx('#9da1a6'),.6), branco=mat('branco',hx('#e8e4dc'),.25), papel=mat('papel',hx('#efe6d2'),.03),
 couro=mat('couro',(1,1,1),.35,tecido('#7a4527','#8f5533',240)), malha=mat('malha',(1,1,1),.1,tecido('#1d2023','#33383d',220)),
 mug=mat('mug',hx('#c9502f'),.7), folha=mat('folha',(1,1,1),.35,tecido('#1f4a2a','#3f7a45',12)), folha2=mat('folha2',(1,1,1),.35,tecido('#2d5b2f','#7a9a4a',10)), vaso=mat('vaso',hx('#d9d3c8'),.3), vaso2=mat('vaso2',hx('#a65a3a'),.15), terra=mat('terra',hx('#2a1c14'),0),
 porco=mat('porco',hx('#ef8fa0'),1.0), porco2=mat('porco2',hx('#d9647b'),1.0), la=mat('la',(1,1,1),0,tecido('#d9d0c0','#fbf6ea',55)), lapreta=mat('lapreta',(1,1,1),.08,tecido('#171416','#2c272a',90)), cachecol=mat('cachecol',(1,1,1),0,tecido('#9c1226','#d0243e',120)),
 olho=mat('olho',hx('#f6f3ea'),.8), pupila=mat('pupila',hx('#050505'),1), ambar=mat('ambar',hx('#f0a63a'),1),
 rob=mat('rob',(1,1,1),0,tecido('#4f8f8b','#7fc0b6',130)), rob2=mat('rob2',(1,1,1),0,tecido('#e6d9bf','#fbf3df',130)), robv=mat('robv',(1,1,1),.25,tecido('#15181d','#23282f',130)), robl=mat('robl',(1,1,1),0,tecido('#e58a3c','#f7b066',130)),
 gato=mat('gato',(1,1,1),.12,tecido('#0b0b0d','#1e1c20',140)), vela=mat('vela',hx('#f3ead7'),.1), dourado=mat('dourado',hx('#b88a3e'),.8), capa=mat('capa',hx('#2a1712'),.3), fita=mat('fita',hx('#b3152b'),.2), gris=mat('gris',hx('#5b5f66'),.3),
)
LIV=[mat(f'liv{i}',hx(c),.12) for i,c in enumerate(['#b4442e','#2e4a62','#d8a441','#e4dccb','#3d5a47','#7a2f3b','#1f2933','#c77b4a','#6b7f8c','#8a7a5c'])]

# ---------- geometria ----------
def reg(o,atlas='B',id='base',mt=None):
    o['atlas']=atlas; o['id']=id
    if mt: o.data.materials.clear(); o.data.materials.append(M.get(mt) if isinstance(mt,str) else mt)
    return o
def obj(name,bm,smooth=False):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); S.collection.objects.link(o)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def box(name,p0,p1,mt,atlas='B',id='base',bev=0,seg=2,rot=0,piv=None):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    a,b=Vector(p0),Vector(p1); c=(a+b)/2; s=b-a
    bm.transform(Matrix.Diagonal((*s,1)))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,profile=.6,affect='EDGES')
    o=obj(name,bm,False); piv=Vector(piv) if piv else c
    o.matrix_world=Matrix.Translation(piv)@Matrix.Rotation(rot,4,'Z')@Matrix.Translation(c-piv)
    if bev and seg>1: 
        o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); o.data.set_sharp_from_angle(angle=.6)
    return reg(o,atlas,id,mt)
def cyl(name,p0,p1,r,mt,atlas='B',id='base',r2=None,seg=20,cap=True):
    a,b=Vector(p0),Vector(p1); d=b-a; bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=cap,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=d.length)
    o=obj(name,bm,True); o.data.set_sharp_from_angle(angle=.7); o.matrix_world=Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4(); return reg(o,atlas,id,mt)
def lathe(name,prof,pos,mt,atlas='B',id='base',seg=28):
    bm=bmesh.new(); rings=[]
    for r,z in prof: rings.append([bm.verts.new((r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg),z)) for i in range(seg)])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg): bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i]))
    if prof[0][0]>1e-4: bm.faces.new(rings[0][::-1])
    if prof[-1][0]>1e-4: bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    o=obj(name,bm,True); o.data.set_sharp_from_angle(angle=.7); o.location=pos; return reg(o,atlas,id,mt)
def sph(name,c,r,mt,id='base',seg=20,rot=(0,0,0)):
    r=(r,r,r) if isinstance(r,(int,float)) else r
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=max(8,seg*2//3),radius=1); bm.transform(Matrix.Diagonal((*r,1)))
    o=obj(name,bm,True); o.location=c; o.rotation_euler=rot; return reg(o,'B',id,mt)
def tube(name,pts,r,mt,atlas='B',id='base',res=6,cyclic=False,bez=False):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=2; cu.use_fill_caps=True; cu.resolution_u=res
    sp=cu.splines.new('NURBS' if bez else 'POLY'); sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts): p.co=(*q,1)
    if bez: sp.order_u=4; sp.use_endpoint_u=True
    sp.use_cyclic_u=cyclic
    o=bpy.data.objects.new(name,cu); S.collection.objects.link(o); C.view_layer.update()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); bpy.data.objects.remove(o); o=bpy.data.objects.new(name,me); S.collection.objects.link(o)
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); return reg(o,atlas,id,mt)
def join(objs,name=None):
    C.view_layer.update(); bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    C.view_layer.objects.active=objs[0]; bpy.ops.object.join(); o=C.view_layer.objects.active
    if name:o.name=name
    return o
def apply(o):
    C.view_layer.update(); o.data.transform(o.matrix_world); o.matrix_world=Matrix(); return o
def blob(objs,name,vox,mt,id,smooth=6,tris=2600):
    """une peças numa massa só (voxel remesh)"""
    o=join(objs,name); apply(o)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox
    s=o.modifiers.new('s','SMOOTH'); s.iterations=smooth; s.factor=.5
    C.view_layer.update(); n=sum(len(p.vertices)-2 for p in o.evaluated_get(C.evaluated_depsgraph_get()).to_mesh().polygons)
    d=o.modifiers.new('d','DECIMATE'); d.ratio=min(1,tris/max(n,1))
    me=bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); bpy.data.objects.remove(o); o=bpy.data.objects.new(name,me); S.collection.objects.link(o)
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); return reg(o,'B',id,mt)
def place(objs,mtx):
    C.view_layer.update()
    for o in objs: o.matrix_world=mtx@o.matrix_world
def quad(name,c,w,h,normal,kind,**k):
    """plano com UV 0..1; kind: 'tela' (não entra no atlas) ou 'arte' (entra)"""
    n=Vector(normal).normalized(); up=Vector((0,0,1)); 
    if abs(n.z)>.95: up=Vector((0,1,0))
    r=up.cross(n).normalized(); u=n.cross(r); bm=bmesh.new(); uv=bm.loops.layers.uv.new('foto')
    vs=[bm.verts.new(Vector(c)+r*(sx*w/2)+u*(sy*h/2)) for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))]; f=bm.faces.new(vs)
    for l,t in zip(f.loops,((0,0),(1,0),(1,1),(0,1))): l[uv].uv=t
    o=obj(name,bm); o['kind']=kind; o['atlas']='B'; o['id']=name
    for a,v in k.items(): o[a]=v
    o.data.materials.append(M['papel'] if kind=='arte' else M['preto']); return o
def emis(o,grp):
    o['kind']='emis'; o['id']=grp; return o

# ---------- sala ----------
T=.14
box('chao',(0,0,-.12),(W,D,0),'piso','A')
box('chao_borda1',(-T,-.03,-.16),(W+.03,0,.0),'corte','A'); box('chao_borda2',(W,0,-.16),(W+.03,D+T,.0),'corte','A')
box('parede_esq',(-T,0,-.12),(0,D+T,H),'tijolo','A'); box('topo_esq',(-T-.002,-.002,H),(0,D+T,H+.015),'corte','A')
JX0,JX1,JZ0,JZ1=2.45,6.95,.62,3.2
box('par_f1',(0,D,-.12),(JX0,D+T,H),'concreto','A'); box('par_f2',(JX1,D,-.12),(W,D+T,H),'concreto','A')
box('par_f3',(JX0,D,-.12),(JX1,D+T,JZ0),'concreto','A'); box('par_f4',(JX0,D,JZ1),(JX1,D+T,H),'concreto','A'); box('topo_f',(0,D-.002,H),(W+.002,D+T,H+.015),'corte','A')
box('peitoril',(JX0-.05,D-.27,JZ0-.05),(JX1+.05,D+.01,JZ0),'nogx','A',bev=.006)
f=.028
for i in range(7):
    x=JX0+(JX1-JX0)*i/6; g=f*1.5 if i in(0,2,4,6) else f*.8; box(f'jv{i}',(x-g/1.0,D+.01,JZ0),(x+g/1.0,D+.075,JZ1),'aco','A')
for j,z in enumerate((JZ0,JZ0+.62,JZ0+1.72,JZ1)):
    g=f*1.4 if j in(0,3) else f*.8; box(f'jh{j}',(JX0,D+.012,z-g),(JX1,D+.07,z+g),'aco','A')
# rodapé, viga e trilho de spots
box('rod1',(0,0,0),(.018,D,.11),'fosco','A'); box('rod2',(0,D-.018,0),(W,D,.11),'fosco','A')
for a,b in (((0,.06,H-.16),(.05,D,H-.145)),((0,.06,H-.03),(.13,D,H-.015)),((.0,.06,H-.145),(.012,D,H-.03)),((0,.06,H-.17),(.13,D,H-.155))): box('viga',a,b,'aco','A')
tube('cano',[(.06,.5,H-.34),(.06,5.2,H-.34),(.06,5.3,H-.34),(.06,5.3,H-.5),(.06,5.3,.42)],.018,'aco2','A'); box('cxl',(0,5.24,.3),(.075,5.36,.44),'aco2','A',bev=.004)
for zc in (.9,1.9,2.9): box('abr',(0,5.27,zc),(.082,5.33,zc+.018),'aco','A',bev=.003)
SPOTS=[(.42,.78),(.42,4.32),(.42,2.35)]
tube('trilho',[(.42,.35,3.2),(.42,4.75,3.2)],.013,'aco','A')
for y in (.6,2.5,4.5): tube('susp',[(.42,y,3.2),(.42,y,3.36),(.08,y,3.36)],.008,'aco','A')
for x,y in SPOTS:
    d=(Vector((0,y,1.95))-Vector((x,y,3.08))).normalized(); p=Vector((x,y,3.08)); cyl('spot',p-d*.07,p+d*.07,.045,'aco','A',r2=.05); cyl('spote',(x,y,3.2),(x,y,3.1),.009,'aco','A')
    emis(cyl('spotl',p+d*.0702,p+d*.072,.04,'branco'),'quente')
box('tapete',(-1.45,-1.05,0),(1.45,1.05,.016),'tapete','A',bev=.006).location=(3.35,2.15,.008)

# ---------- mesa e setup ----------
dx0,dx1,dy0,dy1=2.72,5.02,4.5,5.3; TZ=.76
box('tampo',(dx0,dy0,TZ-.045),(dx1,dy1,TZ),'nogx',bev=.006)
for x in (dx0+.12,dx1-.12):
    for a,b in (((x-.025,dy0+.06,0),(x+.025,dy0+.11,TZ-.045)),((x-.025,dy1-.11,0),(x+.025,dy1-.06,TZ-.045)),((x-.025,dy0+.06,0),(x+.025,dy1-.06,.04)),((x-.025,dy0+.06,TZ-.085),(x+.025,dy1-.06,TZ-.045))): box('pe',a,b,'aco')
box('trav',(dx0+.12,dy1-.1,.42),(dx1-.12,dy1-.07,.47),'aco')
emis(box('led_mesa',(dx0+.1,dy1-.035,TZ-.07),(dx1-.1,dy1-.02,TZ-.05),'branco'),'led')
emis(box('led_janela',(JX0+.05,D-.03,JZ1+.07),(JX1-.05,D-.012,JZ1+.085),'branco'),'led')
def monitor(name,x,y,z,w,h,rot,tela):
    os=[]
    os.append(box(name+'_c',(-w/2-.008,-.012,-h/2-.012),(w/2+.008,.02,h/2+.008),'preto',id='pc',bev=.004))
    os.append(box(name+'_t',(-w*.3,.02,-h*.28),(w*.3,.05,h*.3),'preto',id='pc',bev=.012))
    os.append(cyl(name+'_h',(0,.075,-(z-TZ)+.01),(0,.055,.02),.018,'aco2',id='pc')); os.append(box(name+'_b',(-.13,-.05,-(z-TZ)),(.13,.15,-(z-TZ)+.012),'aco2',id='pc',bev=.004))
    os.append(quad(tela,(0,-.0135,0),w,h,(0,-1,0),'tela')); place(os,Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z'))
monitor('mon1',3.87,5.02,1.155,.74,.416,0,'tela_main')
monitor('mon2',3.115,4.93,1.125,.63,.355,math.radians(24),'tela_esq')
# notebook sobre suporte
nb=[]; 
nb.append(box('nb_base',(-.185,-.13,0),(.185,.13,.014),'prata',id='notebook',bev=.004)); nb.append(box('nb_tec',(-.155,-.02,.0135),(.155,.095,.0155),'fosco',id='notebook')); nb.append(box('nb_pad',(-.055,-.115,.0135),(.055,-.035,.0148),'gris',id='notebook'))
lid=[box('nb_tampa',(-.185,0,0),(.185,.008,.245),'prata',id='notebook',bev=.003),box('nb_mold',(-.178,-.001,.006),(.178,.001,.239),'preto',id='notebook'),quad('tela_note',(0,-.0016,.125),.342,.214,(0,-1,0),'tela')]
place(lid,Matrix.Translation((0,.128,.012))@Matrix.Rotation(math.radians(-16),4,'X')); nb+=lid
place(nb,Matrix.Translation((4.62,4.9,TZ+.085))@Matrix.Rotation(math.radians(-22),4,'Z')@Matrix.Rotation(math.radians(6),4,'X')@Matrix.Scale(1.12,4))
sup=[box('sup1',(-.13,-.1,.062),(.13,.12,.068),'aco2',id='notebook',bev=.002),box('sup2',(-.03,.02,.006),(.03,.06,.064),'aco2',id='notebook'),box('sup3',(-.11,-.1,0),(.11,.12,.008),'aco2',id='notebook',bev=.002)]
place(sup,Matrix.Translation((4.62,4.9,TZ))@Matrix.Rotation(math.radians(-22),4,'Z'))
# mousepad preto, teclado com LED, mouse
box('mousepad',(3.38,4.53,TZ),(4.36,4.86,TZ+.004),'preto',id='pc',bev=.0015); 
kx,ky,kz=3.76,4.69,TZ+.004; tec=[box('kb',(-.2,-.07,0),(.2,.07,.018),'preto',id='pc',bev=.004)]
rows=[14,14,13,12,9]; glow=[]
for r,n in enumerate(rows):
    y=.054-r*.0265; wkey=.384/n
    for i in range(n): tec.append(box('k',(-.192+i*wkey+.0018,y-.0115,.02),(-.192+(i+1)*wkey-.0018,y+.0115,.029),'fosco',id='pc'))
    glow.append(emis(box('kg',(-.194,y-.0125,.0182),(.194,y+.0125,.0192),'branco'),'teclado'))
place(tec+glow,Matrix.Translation((kx,ky,kz))@Matrix.Rotation(.03,4,'Z')@Matrix.Rotation(math.radians(3),4,'X'))
ms=blob([sph('m1',(0,0,.012),(.031,.058,.026),'preto'),sph('m2',(0,-.012,.016),(.028,.04,.026),'preto')],'mouse',.004,'preto','pc',4,500); place([ms],Matrix.Translation((4.14,4.69,kz+.0115))@Matrix.Rotation(-.12,4,'Z'))
emis(box('mouse_led',(4.137,4.715,kz+.046),(4.143,4.735,kz+.0495),'branco'),'teclado')
# caneca, caderno, luminária
lathe('caneca',[(.0,.0),(.036,0),(.04,.006),(.04,.092),(.036,.092),(.036,.012),(0,.012)],(3.27,4.72,TZ),'mug'); tube('asa',[(3.232,4.72,TZ+.075),(3.2,4.72,TZ+.072),(3.195,4.72,TZ+.04),(3.21,4.72,TZ+.02),(3.232,4.72,TZ+.02)],.006,'mug',bez=True)
lathe('cafe',[(0,.08),(.036,.08)],(3.27,4.72,TZ),'terra')
# currículo na prancheta, sobre um suporte
def prancheta():
    os=[box('pr_t',(-.118,-.006,0),(.118,0,.335),'nogx',id='quadro_curriculo',bev=.003),box('pr_c',(-.045,-.016,.309),(.045,-.006,.327),'prata',id='quadro_curriculo',bev=.003),box('pr_c2',(-.028,-.02,.322),(.028,-.004,.343),'prata',id='quadro_curriculo',bev=.004)]
    os.append(quad('quadro_curriculo',(0,-.0072,.158),.21,.297,(0,-1,0),'arte')); inc=Matrix.Rotation(math.radians(-66),4,'X'); place(os,inc)
    # suporte: base, calço da frente e haste que apoia a prancheta
    os2=[box('pr_b',(-.07,-.03,0),(.07,.2,.006),'aco2',id='quadro_curriculo',bev=.002),box('pr_f',(-.07,-.03,.006),(.07,-.022,.022),'aco2',id='quadro_curriculo'),box('pr_h',(-.01,.138,.006),(.01,.146,.0765),'aco2',id='quadro_curriculo')]
    place(os,Matrix.Translation((0,0,.016))); return os+os2
place(prancheta(),Matrix.Translation((2.91,4.56,TZ))@Matrix.Rotation(math.radians(10),4,'Z')@Matrix.Scale(.86,4)); cyl('caneta',(3.075,4.57,TZ+.0045),(3.1,4.72,TZ+.0045),.0045,'dourado')
# fones pendurados no monitor lateral? -> suporte na mesa
lathe('fone_b',[(0,0),(.05,0),(.05,.01),(.008,.014),(.008,.23),(0,.23)],(4.93,5.12,TZ),'aco2')
arc=[(4.93+.085*math.cos(a),5.12,TZ+.149+.09*math.sin(a)) for a in [math.pi*i/10 for i in range(-1,12)]]; tube('fone_a',arc,.009,'preto')
for s in (-1,1): 
    o=cyl('fone_c',(4.93+s*.068,5.12,TZ+.124),(4.93+s*.1,5.12,TZ+.124),.038,'preto'); 

# cadeira de escritório, afastada
def cadeira():
    os=[]; m='malha'
    st=blob([box('a',(-.24,-.23,.46),(.24,.24,.53),m,bev=.03),sph('b',(0,-.2,.49),(.22,.07,.045),m)],'ass',.014,m,'base',6,1000); os.append(st)
    b=blob([box('e',(-.21,.0,.0),(.21,.045,.56),m,bev=.02),box('e2',(-.19,-.035,.1),(.19,.02,.24),m,bev=.02)],'enc',.014,m,'base',10,1300); place([b],Matrix.Translation((0,.25,.62))@Matrix.Rotation(math.radians(-11),4,'X')); os.append(b)
    os.append(tube('lig',[(0,.1,.45),(0,.3,.45),(0,.33,.6),(0,.33,.9)],.022,'aco',bez=True)); os.append(cyl('col',(0,0,.12),(0,0,.46),.028,'aco2')); os.append(cyl('col2',(0,0,.1),(0,0,.28),.04,'aco'))
    for i in range(5):
        a=2*math.pi*i/5+.3; e=Vector((math.cos(a)*.31,math.sin(a)*.31,.075)); os.append(cyl('per',(0,0,.12),e,.024,'aco',r2=.014)); 
        t=Vector((-math.sin(a),math.cos(a),0))*.02; os.append(cyl('rod',e-t-Vector((0,0,.04)),e+t-Vector((0,0,.04)),.034,'preto',seg=16))
    for s in (-1,1): os.append(tube('br',[(s*.2,.03,.46),(s*.29,.03,.47),(s*.295,.04,.55),(s*.295,.04,.68)],.013,'aco',bez=True)); os.append(box('brt',(s*.295-.035,-.13,.68),(s*.295+.035,.13,.705),'preto',bev=.01))
    return os
place(cadeira(),Matrix.Translation((2.62,3.72,0))@Matrix.Rotation(math.radians(118),4,'Z'))

# ---------- parede de tijolo: TV, rack, quadros ----------
ty,tz,tw,th=2.35,1.62,1.62,.911
box('tv_c',(.035,ty-tw/2-.012,tz-th/2-.014),(.075,ty+tw/2+.012,tz+th/2+.012),'preto',id='tv',bev=.004); box('tv_s',(0,ty-.3,tz-.2),(.036,ty+.3,tz+.2),'fosco',id='tv')
quad('tela_tv',(.0765,ty,tz),tw,th,(1,0,0),'tela')
for a,b in (((.022,ty-tw/2+.05,tz+th/2-.05),(.03,ty+tw/2-.05,tz+th/2-.035)),((.022,ty-tw/2+.05,tz-th/2+.035),(.03,ty+tw/2-.05,tz-th/2+.05)),((.022,ty-tw/2+.05,tz-th/2+.05),(.03,ty-tw/2+.065,tz+th/2-.05)),((.022,ty+tw/2-.065,tz-th/2+.05),(.03,ty+tw/2-.05,tz+th/2-.05))): emis(box('led_tv',a,b,'branco'),'led')
ry0,ry1=1.2,3.5
box('rack',(.03,ry0,.2),(.48,ry1,.6),'nogy',bev=.005); 
for k in range(3):
    a=ry0+.03+k*(ry1-ry0-.06)/3; b=a+(ry1-ry0-.06)/3-.012
    if k==1:
        box('nicho',(.478,a,.225),(.484,b,.575),'corte')
    else:
        n=17
        for i in range(n): y=a+(b-a)*i/n; box('ripa',(.478,y,.225),(.496,y+(b-a)/n*.62,.575),'nogz')
        box('fdrip',(.476,a,.225),(.481,b,.575),'nogesc')
for y in (ry0+.12,ry1-.12):
    for x in (.09,.42): cyl('perack',(x,y,0),(x,y,.2),.012,'aco')
box('soundbar',(.26,ty-.42,.6),(.35,ty+.42,.665),'fosco',bev=.012)
def moldura(nome,c,w,h,normal,mt='aco',borda=.022,passe=.05):
    n=Vector(normal); r=Vector((0,0,1)).cross(n); c=Vector(c); z=Vector((0,0,1)); id=nome
    def bx(a0,a1,b0,b1,d0,d1,m): 
        p=[c+r*a0+z*b0+n*d0,c+r*a1+z*b1+n*d1]; lo=Vector(map(min,*p)); hi=Vector(map(max,*p)); return box(nome+'_m',lo,hi,m,id=id)
    W2,H2=w/2+passe,h/2+passe
    bx(-W2-borda,W2+borda,H2,H2+borda,0,.032,mt); bx(-W2-borda,W2+borda,-H2-borda,-H2,0,.032,mt); bx(-W2-borda,-W2,-H2,H2,0,.032,mt); bx(W2,W2+borda,-H2,H2,0,.032,mt)
    if passe: bx(-W2,W2,-H2,H2,.0,.012,'branco')
    quad(nome,c+n*.0135,w,h,normal,'arte')
moldura('quadro_cruz',(0,4.32,1.95),.74,1.0,(1,0,0),'nogz',.03,.0)
moldura('quadro_rede',(0,.78,1.95),.62,.84,(1,0,0),'aco',.02,.05)
moldura('quadro_agentes',(2.08,D,1.42),.40,.54,(0,-1,0),'aco',.016,.035)
moldura('quadro_prompt',(2.08,D,2.12),.40,.40,(0,-1,0),'nogx',.016,.035)

# ---------- estante ----------
ex0,ex1,ey0,ey1=.32,1.62,D-.36,D-.03
for x in (ex0,ex1):
    for y in (ey0+.015,ey1-.015): box('est_p',(x-.014,y-.014,0),(x+.014,y+.014,2.2),'aco')
    for z in (.12,2.18): box('est_t',(x-.012,ey0,z-.012),(x+.012,ey1,z+.012),'aco')
PR=[.14,.64,1.14,1.64,2.12]
for z in PR: box('prat',(ex0-.03,ey0-.01,z),(ex1+.03,ey1,z+.03),'nogx',bev=.004)
def livros(x,xf,z,deita=False):
    while x<xf-.03:
        t=random.uniform(.018,.046); h=random.uniform(.2,.3); d=random.uniform(.16,.22); m=random.choice(LIV)
        o=box('liv',(x,ey0+.03,z),(x+t,ey0+.03+d,z+h),m,bev=.002); 
        if random.random()<.6: box('lom',(x+.002,ey0+.0288,z+h*.72),(x+t-.002,ey0+.031,z+h*.78),random.choice([M['dourado'],LIV[3]]))
        if random.random()<.5: box('lom',(x+.002,ey0+.0288,z+h*.18),(x+t-.002,ey0+.031,z+h*.2),random.choice([M['dourado'],LIV[3]]))
        x+=t+.0015
def pilha(x,z,n=3):
    for i in range(n):
        t=random.uniform(.025,.04); w=random.uniform(.2,.25); box('liv',(x-w/2,ey0+.04,z),(x+w/2,ey0+.22,z+t),random.choice(LIV),bev=.002,rot=random.uniform(-.1,.1)); z+=t
    return z
z=[p+.03 for p in PR]
livros(.36,.98,z[0]); zp=pilha(1.36,z[0],4); livros(1.05,1.58,z[1]); livros(.36,.72,z[2]); livros(1.22,1.58,z[3]); 
# peças da estante: xadrez (cavalo), caixa, vela, planta
def cavalo(x,y,zb,s,mt,rz=0):
    os=[lathe('cv_b',[(0,0),(.05,0),(.052,.012),(.04,.024),(.034,.034),(.03,.05),(0,.05)],(0,0,0),mt)]
    bm=bmesh.new(); pf=[(-.032,.045),(.03,.045),(.034,.066),(.02,.094),(.019,.112),(.034,.106),(.058,.112),(.066,.126),(.06,.14),(.036,.156),(.022,.174),(.014,.196),(.0,.18),(-.02,.172),(-.038,.146),(-.046,.108),(-.043,.074)]
    a=[bm.verts.new((px,-.014,pz)) for px,pz in pf]; f=bm.faces.new(a); r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,.028,0)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.005,segments=2,affect='EDGES'); os.append(reg(obj('cv',bm,True),'B','base',mt)); place(os,Matrix.Translation((x,y,zb))@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(s,4))
cavalo(.98,ey0+.15,z[2],1.3,'papel',-.15); cavalo(1.36,ey0+.15,z[2],1.3,'nogesc',math.pi+.15)
lathe('vasinho',[(0,0),(.05,0),(.065,.1),(.058,.1),(.05,.085),(0,.085)],(.55,ey0+.14,z[1]),'vaso2'); 
def folhas(c,n,comp,larg,mt,abre=1.0,seed=1,ergue=.6,id='base'):
    R=random.Random(seed); bm=bmesh.new()
    for i in range(n):
        a=2*math.pi*i/n*2.4+R.uniform(-.3,.3); L=comp*R.uniform(.7,1.1); wd=larg*R.uniform(.8,1.1); lean=abre*R.uniform(.55,1.1); prev=None; seg=6; wd=wd
        for k in range(seg+1):
            t=k/seg; ang=lean*(t**1.2)*1.5; r=L*(math.sin(ang)/1.6*t+.05*t); h=L*t*math.cos(ang*.62)*ergue*1.6
            ww=wd*math.sin(math.pi*min(1,(t*.93+.06)))**.75; p=Vector((math.cos(a)*r,math.sin(a)*r,h)); s=Vector((-math.sin(a),math.cos(a),0))*ww/2
            cur=(bm.verts.new(p-s),bm.verts.new(p-Vector((0,0,ww*.14))),bm.verts.new(p+s))
            if prev: bm.faces.new((prev[0],prev[1],cur[1],cur[0])); bm.faces.new((prev[1],prev[2],cur[2],cur[1]))
            prev=cur
    o=obj('folhas',bm,True); o.location=c; o['duplo']=1; return reg(o,'B',id,mt)
folhas((.55,ey0+.14,z[1]+.105),14,.2,.026,'folha2',1.3,3); 
lathe('vela',[(0,0),(.035,0),(.035,.09),(0,.09)],(.86,ey0+.12,z[1]),'vela')
lathe('vaso_p',[(0,0),(.06,0),(.075,.12),(.068,.12),(.06,.1),(0,.1)],(.52,ey0+.15,z[3]),'vaso')
folhas((.52,ey0+.15,z[3]+.125),16,.2,.045,'folha',1.2,9)
# jiboia caindo
R=random.Random(4); bm=bmesh.new()
for v in range(5):
    x0=.4+v*.055; p=Vector((x0,ey0+.02,z[3]+.13)); 
    for k in range(9+v%3*3):
        p=p+Vector((R.uniform(-.018,.018),-.022 if k<2 else R.uniform(-.004,.003),.004 if k<1 else -.047)); s=R.uniform(.028,.045); a=R.uniform(-.8,.8)
        d=Vector((math.sin(a),-.25,-math.cos(a)*.9)).normalized(); r=d.cross(Vector((0,-1,.2))).normalized(); q=[p,p+d*s*.5+r*s*.55,p+d*s*1.25,p+d*s*.5-r*s*.55]
        bm.faces.new([bm.verts.new(c) for c in q])
o=obj('jiboia',bm); o['duplo']=1; reg(o,'B','base','folha2')
box('cx',(.9,ey0+.03,z[3]),(1.16,ey0+.25,z[3]+.17),'couro',bev=.008); box('cx2',(.89,ey0+.02,z[3]+.13),(1.17,ey0+.26,z[3]+.185),'couro',bev=.008)
box('cx3',(.42,ey0+.03,z[4]),(.72,ey0+.28,z[4]+.2),'gris',bev=.006); pilha(1.2,z[4],3)
emis(box('led_est',(ex0+.03,ey1-.012,PR[3]-.012),(ex1-.03,ey1-.004,PR[3]-.004),'branco'),'quente'); emis(box('led_est',(ex0+.03,ey1-.012,PR[2]-.012),(ex1-.03,ey1-.004,PR[2]-.004),'branco'),'quente')
# letreiro neon
txt=bpy.data.curves.new('neon','FONT'); txt.body='t1ctack'; txt.size=.504; txt.font=bpy.data.fonts.load('neon.ttf'); txt.align_x='CENTER'; txt.extrude=.007; txt.bevel_depth=.004; txt.bevel_resolution=1; txt.resolution_u=4
t=bpy.data.objects.new('neon',txt); S.collection.objects.link(t); t.matrix_world=Matrix.Translation((1.12,D-.035,2.656))@Matrix.Rotation(math.radians(90),4,'X'); C.view_layer.update()
me=bpy.data.meshes.new_from_object(t.evaluated_get(C.evaluated_depsgraph_get())); mw=t.matrix_world.copy(); bpy.data.objects.remove(t); t=bpy.data.objects.new('neon',me); S.collection.objects.link(t); t.matrix_world=mw; reg(t,'B','base','branco'); emis(t,'neon')

# ---------- centro ----------
cx,cy=2.72,2.25
lathe('mesac',[(0,.36),(.45,.36),(.46,.372),(.46,.39),(.45,.4),(0,.4)],(cx,cy,0),'nogx',seg=48)
for i in range(3):
    a=2*math.pi*i/3+.5; tube('mcp',[(cx+.38*math.cos(a-.35),cy+.38*math.sin(a-.35),.018),(cx+.3*math.cos(a),cy+.3*math.sin(a),.355),(cx+.38*math.cos(a+.35),cy+.38*math.sin(a+.35),.018)],.009,'aco')
# livro aberto
def livro():
    os=[box('lv_c',(-.2,-.135,0),(.2,.135,.008),'capa',id='ovelha',bev=.003)]
    for s in (-1,1):
        bm=bmesh.new(); n=10; top=[];bot=[]
        for i in range(n+1):
            t=i/n; x=s*(.002+.185*t); zz=.012+.026*math.sin(math.pi*min(1,t*.62+.22))*(1-t*.45)
            top.append([bm.verts.new((x,-.125,zz)),bm.verts.new((x,.125,zz))]); bot.append([bm.verts.new((x,-.125,.008)),bm.verts.new((x,.125,.008))])
        for i in range(n): bm.faces.new((top[i][0],top[i+1][0],top[i+1][1],top[i][1])); bm.faces.new((bot[i][0],bot[i+1][0],top[i+1][0],top[i][0])); bm.faces.new((bot[i][1],bot[i+1][1],top[i+1][1],top[i][1]))
        bm.faces.new((top[n][0],bot[n][0],bot[n][1],top[n][1])); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); os.append(reg(obj('lv_p',bm,True),'B','ovelha','papel'))
        for col in range(2):
            for l in range(15):
                x0=s*(.03+.078*col); x1=s*(.03+.078*col+(.066 if (l*7+col*3)%5 else .04)); y=.105-l*.0145; pts=[]
                for q in (x0,x1): t=(abs(q)-.002)/.185; pts.append((q,.0135+.026*math.sin(math.pi*min(1,t*.62+.22))*(1-t*.45)))
                bm=bmesh.new(); vs=[bm.verts.new((pts[0][0],y,pts[0][1])),bm.verts.new((pts[1][0],y,pts[1][1])),bm.verts.new((pts[1][0],y+.005,pts[1][1])),bm.verts.new((pts[0][0],y+.005,pts[0][1]))]; f=bm.faces.new(vs); f.normal_update()
                if f.normal.z<0: f.normal_flip()
                os.append(reg(obj('ln',bm),'B','ovelha','gris'))
    os.append(box('fita',(-.006,-.19,.034),(.006,.12,.0355),'fita',id='ovelha')); return os
place(livro(),Matrix.Translation((cx+.06,cy-.08,.4))@Matrix.Rotation(math.radians(24),4,'Z')@Matrix.Scale(1.25,4))
lathe('caneca2',[(0,0),(.034,0),(.038,.006),(.038,.085),(.034,.085),(.034,.012),(0,.012)],(cx-.27,cy+.12,.4),'vaso')
# ovelha (Cem, mascote do Bereanos)
def ovelha():
    R=random.Random(2); os=[]; bl=[sph('o',(0,0,.33),(.17,.21,.155),'la')]
    for i in range(70):
        th=math.acos(1-2*(i+.5)/70); ph=math.pi*(1+5**.5)*i; d=Vector((math.sin(th)*math.cos(ph),math.sin(th)*math.sin(ph),math.cos(th))); bl.append(sph('o',Vector((0,0,.33))+Vector((d.x*.165,d.y*.205,d.z*.15)),R.uniform(.045,.058),'la',seg=10))
    os.append(blob(bl,'corpo',.011,'la','ovelha',2,5200))
    for sx in (-1,1):
        for sy in (-1,1): os.append(cyl('pt',(sx*.085,sy*.11,0),(sx*.085,sy*.11,.22),.03,'lapreta',id='ovelha',r2=.034,seg=14))
    y=-.25; zc=.485
    os.append(blob([sph('c',(0,y,zc),(.088,.085,.1),'lapreta'),sph('c',(0,y-.055,zc-.045),(.062,.06,.052),'lapreta')],'cab',.009,'lapreta','ovelha',5,1500))
    for s in (-1,1):
        e=sph('or',(s*.125,y+.02,zc+.03),(.062,.022,.032),'lapreta',id='ovelha',rot=(0,s*.45,0)); os.append(e)
        os.append(sph('ol',(s*.037,y-.076,zc+.026),(.021,.014,.026),'olho',id='ovelha',seg=14)); os.append(sph('pu',(s*.034,y-.0885,zc+.026),(.011,.007,.015),'pupila',id='ovelha',seg=12)); os.append(sph('br',(s*.034+.004,y-.0952,zc+.033),.0035,'olho',id='ovelha',seg=8))
    bl=[sph('t',(R.uniform(-.055,.055),y+.02+R.uniform(-.03,.04),zc+.095+R.uniform(-.008,.022)),R.uniform(.036,.048),'la',seg=10) for _ in range(12)]; os.append(blob(bl,'topete',.01,'la','ovelha',2,1300))
    os.append(tube('sorr',[(-.026,y-.112,zc-.052),(-.012,y-.117,zc-.062),(.012,y-.117,zc-.062),(.026,y-.112,zc-.052)],.0028,'papel',id='ovelha',bez=True))
    pts=[(.1*math.cos(a),y+.055+.085*math.sin(a),.395+.012*math.sin(a)) for a in [2*math.pi*i/18 for i in range(18)]]; os.append(tube('cac',pts,.03,'cachecol',id='ovelha',cyclic=True))
    p=box('cacp',(-.028,-.009,-.17),(.028,.009,0),'cachecol',id='ovelha',bev=.006); place([p],Matrix.Translation((.05,y-.045,.4))@Matrix.Rotation(-.18,4,'Y')@Matrix.Rotation(-.12,4,'X')); os.append(p)
    return os
place(ovelha(),Matrix.Translation((3.92,1.72,.016))@Matrix.Rotation(math.radians(28),4,'Z')@Matrix.Scale(1.12,4))

# porquinho de cerâmica no rack
def porco():
    os=[]; bl=[sph('p',(0,0,.13),(.105,.13,.1),'porco'),sph('p',(0,-.115,.135),(.05,.045,.045),'porco')]
    for sx in (-1,1):
        for sy in (-1,1): bl.append(cyl('p',(sx*.058,sy*.07,0),(sx*.05,sy*.065,.09),.026,'porco',r2=.034,seg=16))
        bl.append(cyl('p',(sx*.052,-.075,.195),(sx*.078,-.095,.255),.034,'porco',r2=.004,seg=14))
    os.append(blob(bl,'pg',.007,'porco','porco',5,3600)); os.append(cyl('foc',(0,-.158,.135),(0,-.17,.135),.04,'porco2',id='porco',r2=.036))
    for s in (-1,1): os.append(sph('nar',(s*.014,-.17,.137),(.006,.004,.011),'pupila',id='porco',seg=10)); os.append(sph('ol',(s*.045,-.118,.178),.0095,'pupila',id='porco',seg=12)); os.append(sph('olb',(s*.045+.003,-.127,.1815),.0028,'olho',id='porco',seg=8))
    os.append(box('fenda',(-.006,-.035,.229),(.006,.035,.2325),'pupila',id='porco')); os.append(tube('rabo',[(0,.125,.15),(0,.15,.16),(.02,.16,.18),(.01,.165,.195),(-.012,.165,.18),(0,.172,.165),(.012,.178,.178)],.006,'porco',id='porco',bez=True))
    mo=cyl('moeda',(0,-.002,.232),(0,.002,.232),.03,'dourado',id='porco',seg=28); os.append(mo); mo.matrix_world=Matrix.Translation((0,0,.243))@Matrix.Rotation(math.pi/2,4,'Y')
    return os
place(porco(),Matrix.Translation((.28,1.46,.603))@Matrix.Rotation(math.radians(58),4,'Z')@Matrix.Scale(1.35,4))
lathe('vasor',[(0,0),(.07,0),(.09,.16),(.08,.16),(.07,.13),(0,.13)],(.25,3.3,.6),'vaso'); folhas((.25,3.3,.765),18,.33,.045,'folha',.9,5,.75)

# ---------- canto da janela ----------
bpy.ops.object.select_all(action='DESELECT'); before=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath='SheenChair.glb'); new=[o for o in bpy.data.objects if o not in before]; C.view_layer.update(); pol=[]
for o in new:
    if o.type!='MESH' or 'label' in o.name.lower(): continue
    mw=o.matrix_world.copy(); d=o.modifiers.new('d','DECIMATE'); d.ratio=.34 if 'fabric' in o.name else .4; C.view_layer.update()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); me.transform(mw); n=bpy.data.objects.new('polt',me); S.collection.objects.link(n)
    if 'fabric' in o.name:
        me.transform(Matrix.Translation((0,0,0)))
    reg(n,'B','base','couro' if 'fabric' in o.name else 'aco' if 'metal' in o.name else 'nogesc'); pol.append(n)
for o in new: bpy.data.objects.remove(o)
AR=Matrix.Translation((5.72,3.3,0))@Matrix.Rotation(math.radians(-38),4,'Z')@Matrix.Scale(1.22,4); place(pol,AR)
# robô de pelúcia (personagem original)
def robo():
    os=[]; 
    os.append(blob([box('b',(-.1,-.075,.0),(.1,.075,.2),'rob',bev=.045,seg=4)],'rb_c',.01,'rob','robo',5,900))
    os.append(blob([box('b',(-.15,-.085,.2),(.15,.085,.375),'rob',bev=.07,seg=4)],'rb_h',.011,'rob','robo',5,1200))
    os.append(blob([box('b',(-.112,-.103,.232),(.112,-.06,.342),'rob2',bev=.03,seg=3)],'rb_v',.007,'rob2','robo',4,500))
    for s in (-1,1):
        os.append(cyl('ro',(s*.05,-.098,.296),(s*.05,-.112,.296),.021,'robv',id='robo',seg=18))
        for q in (-1,1): os.append(sph('rf',(s*.05+q*.0065,-.1122,.296),.0032,'robl',id='robo',seg=8))
        os.append(sph('boc',(s*.083,-.098,.262),(.012,.006,.008),'robl',id='robo',seg=10))
        os.append(blob([sph('b',(s*.12,-.02,.14),(.036,.036,.04),'rob'),sph('b',(s*.16,-.05,.09),(.036,.036,.042),'rob'),sph('b',(s*.14,-.035,.115),(.034,.034,.04),'rob')],'rb_a',.008,'rob','robo',5,350))
        os.append(blob([sph('b',(s*.055,-.08,.028),(.04,.05,.032),'rob'),sph('b',(s*.062,-.145,.036),(.042,.036,.046),'rob')],'rb_p',.008,'robv','robo',5,400))
        os.append(tube('rb_an',[(s*.07,0,.36),(s*.085,0,.4),(s*.115,0,.43)],.008,'robv',id='robo',bez=True)); os.append(sph('rb_ab',(s*.12,0,.44),.02,'robl',id='robo'))
    os.append(tube('rb_s',[(-.02,-.102,.268),(-.008,-.106,.26),(.008,-.106,.26),(.02,-.102,.268)],.0035,'robv',id='robo',bez=True))
    os.append(blob([sph('b',(0,-.062,.105),(.07,.022,.075),'rob2')],'rb_b',.008,'rob2','robo',3,300))
    # remendo de estrela na barriga
    bm=bmesh.new(); vs=[bm.verts.new((math.sin(k*math.pi/5)*(.034 if k%2==0 else .015),0,math.cos(k*math.pi/5)*(.034 if k%2==0 else .015))) for k in range(10)]; bm.faces.new(vs); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); r=bmesh.ops.extrude_face_region(bm,geom=bm.faces[:]); bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,.008,0)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); o=reg(obj('est',bm),'B','robo','robl'); o.location=(0,-.09,.105); os.append(o)
    return os
C.view_layer.update()
zs=max((pol[0].matrix_world@v.co).z for v in pol[0].data.vertices if (Vector(((pol[0].matrix_world@v.co).x,(pol[0].matrix_world@v.co).y))-Vector((5.69,3.24))).length<.1 and (pol[0].matrix_world@v.co).z<.75)
print('assento',[p.name for p in pol],zs)
rb=robo(); place(rb,Matrix.Translation((5.69,3.24,zs-.004))@Matrix.Rotation(math.radians(-30),4,'Z')@Matrix.Rotation(math.radians(-7),4,'X')@Matrix.Scale(1.25,4))
# luminária de piso
lx,ly=6.62,4.05
lathe('lp_b',[(0,0),(.15,0),(.15,.018),(.02,.03),(0,.03)],(lx,ly,0),'aco'); tube('lp_h',[(lx,ly,.02),(lx,ly,1.45),(lx-.02,ly-.01,1.72),(lx-.2,ly-.1,1.84),(lx-.36,ly-.18,1.76)],.011,'aco',id='lampada',bez=True)
SL=Vector((lx-.37,ly-.185,1.62))
lathe('lp_c',[(.03,.15),(.05,.14),(.17,-.02),(.172,-.02),(.165,-.022),(.045,.13),(.0,.135)],SL,'aco',id='lampada',seg=36); emis(sph('lp_l',SL+Vector((0,0,.02)),(.05,.05,.055),'branco'),'quente')
# mesa lateral + planta grande
lathe('vasog',[(0,0),(.17,0),(.22,.34),(.205,.34),(.19,.3),(0,.3)],(6.72,5.02,0),'vaso',seg=36); lathe('terrag',[(0,.302),(.19,.302)],(6.72,5.02,0),'terra')
def planta(px,py,pz):
    R=random.Random(10)
    for i in range(13):
        a=R.uniform(2.4,6.2) if i%4 else R.uniform(0,6.28); L=R.uniform(.55,1.15); lean=R.uniform(.18,.62); tip=Vector((px+math.cos(a)*L*lean,py+math.sin(a)*L*lean*.8,pz+L)); tip.x=min(tip.x,7.1); tip.y=min(tip.y,5.42)
        tube('cau',[(px+math.cos(a)*(.03+.004*i),py+math.sin(a)*(.03+.004*i),pz),(px+math.cos(a)*(.04+.004*i),py+math.sin(a)*(.04+.004*i),pz+.16),(px+(tip.x-px)*.4,py+(tip.y-py)*.4,pz+L*.62),tuple(tip)],.0065,'folha',bez=True,res=4)
        s=R.uniform(.2,.33); d=Vector((math.cos(a),math.sin(a),-.55)).normalized(); n=Vector((math.cos(a)*.5,math.sin(a)*.5,1)).normalized(); r=d.cross(n).normalized(); n=r.cross(d)
        bm=bmesh.new(); rows=[]; K=9
        for k in range(K+1):
            t=k/K; ww=s*.56*(math.sin(math.pi*(t**.62))**.8 if 0<t<1 else 0)+.004; c=tip+d*(t*s*1.15-.06*s)+n*(-.32*s*t*t+.08*s*t); cut=.84 if k%2 and 1<k<K-1 else 1
            rows.append([bm.verts.new(c+r*(q*ww*(cut if abs(q)==1 else 1))+n*(abs(q)*ww*.22)) for q in (-1,-.5,0,.5,1)])
        for A,B in zip(rows,rows[1:]):
            for q in range(4): bm.faces.new((A[q],A[q+1],B[q+1],B[q]))
        o=obj('fol',bm,True); o['duplo']=1; reg(o,'B','base','folha')
planta(6.72,5.02,.3)
# gato preto no peitoril
def gato():
    bl=[sph('g',(0,0,.085),(.17,.085,.085),'gato'),sph('g',(-.09,0,.09),(.1,.088,.088),'gato'),sph('g',(.12,-.015,.1),(.08,.07,.075),'gato'),sph('g',(.19,-.03,.165),(.062,.058,.053),'gato'),sph('g',(.215,-.065,.15),(.028,.024,.02),'gato'),sph('g',(.14,-.07,.02),(.07,.022,.02),'gato')]
    for s in (-1,1): bl.append(cyl('g',(.19+s*.032,-.025,.2),(.19+s*.042,-.028,.25),.022,'gato',r2=.003,seg=10))
    os=[blob(bl,'gt',.007,'gato','gato',3,2600)]
    os.append(tube('rab',[(-.16,-.02,.055),(-.2,-.07,.036),(-.215,-.13,.036),(-.205,-.178,.034),(-.195,-.196,.0),(-.19,-.19,-.06),(-.195,-.188,-.13),(-.175,-.19,-.19),(-.145,-.195,-.2)],.016,'gato',id='gato',bez=True,res=5))
    os.append(sph('rabp',(-.145,-.195,-.2),.0158,'gato',id='gato',seg=12))
    for s in (-1,1): os.append(sph('go',(.2+s*.022,-.077+(.004 if s<0 else 0),.176),(.0095,.006,.0085),'ambar',id='gato',seg=12)); os.append(sph('gp',(.2+s*.022,-.0825+(.004 if s<0 else 0),.176),(.0028,.003,.0075),'pupila',id='gato',seg=8))
    return os
place(gato(),Matrix.Translation((5.72,D-.13,JZ0))@Matrix.Rotation(-.1,4,'Z')@Matrix.Scale(1.2,4))

# ---------- luzes (sempre brancas; a cor entra no navegador) ----------
def area(n,loc,tgt,sx,sy,p,g,spread=180):
    l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=p; l.spread=math.radians(spread); o=bpy.data.objects.new(n,l); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o['luz']=g; return o
def ponto(n,loc,p,r,g):
    l=bpy.data.lights.new(n,'POINT'); l.energy=p; l.shadow_soft_size=r; o=bpy.data.objects.new(n,l); S.collection.objects.link(o); o.location=loc; o['luz']=g
def spot(n,loc,tgt,p,ang,g,r=.03,blend=.5):
    l=bpy.data.lights.new(n,'SPOT'); l.energy=p; l.spot_size=math.radians(ang); l.spot_blend=blend; l.shadow_soft_size=r; o=bpy.data.objects.new(n,l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o['luz']=g
area('L_jan',((JX0+JX1)/2,D+.5,2.3),((JX0+JX1)/2-.5,1.5,0),4.4,2.6,150,'cidade'); area('L_amb',(4.6,-1.5,6.5),(3,3,0),6,6,95,'cidade')
ponto('L_piso',SL+Vector((0,0,-.05)),62,.05,'quente')
for x,y in SPOTS[:2]: spot('L_sp',Vector((x,y,3.02)),(0,y,1.75),70,62,'quente')
spot('L_sp3',Vector((SPOTS[2][0],SPOTS[2][1],3.02)),(.1,2.35,.6),26,70,'quente')
area('L_e1',((ex0+ex1)/2,ey1-.03,PR[3]-.02),((ex0+ex1)/2,ey0,PR[2]),1.2,.02,5,'quente'); area('L_e2',((ex0+ex1)/2,ey1-.03,PR[2]-.02),((ex0+ex1)/2,ey0,PR[1]),1.2,.02,5,'quente')
spot('L_teto',(3.6,1.6,4.6),(3.3,2.3,0),150,75,'quente',.25,1)
area('L_led1',((dx0+dx1)/2,dy1-.03,TZ-.08),((dx0+dx1)/2,D,.2),2.0,.03,26,'led'); area('L_led2',((JX0+JX1)/2,D-.05,JZ1+.05),((JX0+JX1)/2,D-.7,0),4.3,.03,24,'led')
for a,b,s in (((.03,ty,tz+th/2),(0,ty,tz+th/2+.5),(tw,.02)),((.03,ty,tz-th/2),(0,ty,tz-th/2-.5),(tw,.02)),((.03,ty-tw/2,tz),(0,ty-tw/2-.5,tz),(.02,th)),((.03,ty+tw/2,tz),(0,ty+tw/2+.5,tz),(.02,th))):
    o=area('L_tv',a,b,.02,.02,11,'led'); o.data.size,o.data.size_y=(tw,.02)
    if s[0]<.1: o.data.size=th
area('L_neon',(1.12,D-.09,2.8),(1.12,D-1,2.6),1.3,.25,7,'led'); area('L_neon2',(1.12,D-.09,2.8),(1.12,D,2.8),1.4,.3,1.6,'led')
area('L_m1',(3.87,4.99,1.155),(3.87,3.5,1.0),.74,.41,9,'telas'); area('L_m2',(3.13,4.89,1.125),(3.6,3.5,1.0),.62,.35,7,'telas'); area('L_nb',(4.6,4.93,1.0),(4.1,3.7,1.0),.34,.2,3,'telas'); area('L_tvt',(.1,ty,tz),(3,ty,.9),tw,th,34,'telas')
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=0
C.view_layer.update()
print('objetos',len(bpy.data.objects),'tris',sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.data.objects if o.type=='MESH'))
bpy.ops.wm.save_as_mainfile(filepath='loft.blend')
