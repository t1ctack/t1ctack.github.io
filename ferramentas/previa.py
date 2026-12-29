import bpy,sys,math
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath='loft.blend'); S=bpy.context.scene
TINT={'cidade':(.36,.52,1),'quente':(1,.62,.32),'led':(.16,.42,1),'telas':(.6,.8,1)}; MULT={'cidade':.55,'quente':1,'led':1.1,'telas':.8}
for o in bpy.data.objects:
    if o.type=='LIGHT': o.data.color=TINT[o['luz']]; o.data.energy*=MULT[o['luz']]
    if o.get('kind') in('emis','tela'):
        g=o['id'] if o['kind']=='emis' else 'telas'; m=bpy.data.materials.new('e'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c={'quente':(1,.7,.4),'led':(.2,.5,1),'neon':(.2,.5,1),'geek':(1,.25,.3),'teclado':(.2,.5,1)}.get(g,(.05,.08,.12)); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=6 if o['kind']=='emis' else 1.5; o.data.materials.clear(); o.data.materials.append(m)
S.world.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.06,1); S.world.node_tree.nodes['Background'].inputs[1].default_value=.6
views={'geral':((10.6,-5.2,5.0),(2.95,2.75,1.05),34),'mesa':((4.6,2.6,1.75),(3.85,5,1.0),38),'centro':((5.0,-.6,1.6),(3.1,2.4,.5),36),'canto':((3.9,.6,1.7),(5.9,3.9,.9),38),'esq':((3.4,1.9,1.7),(.2,2.6,1.5),65),'gato':((5.0,4.25,1.25),(5.72,5.45,.6),42),'gato2':((6.6,4.3,.95),(5.6,5.4,.6),45),'tecl':((4.5,4.05,1.35),(4.15,4.85,.82),40),'rack':((2.2,.6,1.5),(.25,1.9,.85),50),'ovel':((4.9,.5,.95),(3.85,1.75,.35),40),'poltr':((4.2,2.0,1.3),(5.75,3.3,.55),45),'plan':((5.2,2.9,1.6),(6.7,4.9,1.0),50),'pran':((3.5,3.75,1.35),(2.98,4.72,.85),34),'torre':((4.35,3.45,.95),(3.12,4.78,.30),30),'atras':((3.9,5.55,1.25),(3.3,5.05,.75),70),'eu':((4.5,1.2,1.7),(2.62,3.7,.62),40),'rosto':((3.2,2.3,1.6),(1.93,3.76,1.17),25),'lado':((2.9,1.0,1.1),(2.7,3.7,.62),44),'chi':((3.9,3.0,1.5),(3.3,4.6,.05),34),'est2':((1.55,4.15,1.5),(1.0,5.4,1.3),62),'est3':((1.5,4.55,2.35),(1.05,5.4,2.05),50),'est4':((1.45,4.45,1.0),(1.02,5.4,.62),62),'vg':((1.25,2.75,1.02),(.2,2.95,.68),26),'rack':((2.6,2.6,1.35),(.1,2.45,.95),52),'est':((2.6,2.6,1.9),(1.1,5.4,1.55),50)}
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); S.collection.objects.link(cam); S.camera=cam
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.use_denoising=True; S.cycles.max_bounces=4; S.view_settings.view_transform='AgX'; S.view_settings.exposure=.4
for v in sys.argv[1].split(','):
    p,t,f=views[v]; cam.location=p; cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cam.data.angle=math.radians(f)
    S.render.resolution_x,S.render.resolution_y=(1280,800) if v=='geral' else (800,560); S.cycles.samples=int(sys.argv[2]); S.render.filepath=f'p_{v}.png'; S.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)
