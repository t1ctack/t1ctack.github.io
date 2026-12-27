import bpy,sys,time,numpy as np
D='assado/'; bpy.ops.wm.open_mainfile(filepath=D+'atlas.blend'); S=bpy.context.scene; C=bpy.context
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.render.threads_mode='AUTO'; S.cycles.max_bounces=5; S.cycles.diffuse_bounces=4; S.cycles.sample_clamp_indirect=8; S.cycles.use_denoising=False
bpy.context.preferences.edit.use_global_undo=False
lights=[o for o in bpy.data.objects if o.type=='LIGHT']; bg=S.world.node_tree.nodes['Background']; W={'cidade':.05,'quente':0,'led':0,'telas':0}
def bake(A,tipo,res,spp,name,g=None):
    j=bpy.data.objects['sala_'+A]; im=bpy.data.images.new(name,res,res,float_buffer=True,is_data=True); im.colorspace_settings.name='Non-Color'
    for m in j.data.materials:
        nt=m.node_tree; n=nt.nodes.get('_alvo') or nt.nodes.new('ShaderNodeTexImage'); n.name='_alvo'; n.image=im
        for x in nt.nodes: x.select=False
        n.select=True; nt.nodes.active=n; nt.update_tag()
    C.view_layer.update()
    for l in lights: l.hide_render=(g is None or l['luz']!=g)
    bg.inputs[1].default_value=W[g] if g else 0
    bpy.ops.object.select_all(action='DESELECT'); j.select_set(True); C.view_layer.objects.active=j; j.data.uv_layers.active=j.data.uv_layers['atlas']
    S.cycles.samples=spp; t=time.time()
    if tipo=='EMIT': bpy.ops.object.bake(type='EMIT',margin=6,margin_type='EXTEND',use_clear=True)
    else: bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6,margin_type='EXTEND',use_clear=True)
    a=np.zeros(res*res*4,np.float32); im.pixels.foreach_get(a); np.save(D+name+'.npy',a.reshape(res,res,4)[...,:3].astype(np.float16)); bpy.data.images.remove(im); print(name,round(time.time()-t),'s',flush=True)
if 'cor' in sys.argv:
    sv={}
    for m in set(m for A in 'AB' for m in bpy.data.objects['sala_'+A].data.materials):
        nt=m.node_tree; b=nt.nodes['Principled BSDF']; out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; e=nt.nodes.new('ShaderNodeEmission'); s=b.inputs['Base Color']
        if s.is_linked: nt.links.new(s.links[0].from_socket,e.inputs[0])
        else: e.inputs[0].default_value=s.default_value
        nt.links.new(e.outputs[0],out.inputs['Surface'])
    for A in 'AB': bake(A,'EMIT',4096,6,'cor_'+A)
else:
    for A in (sys.argv[2] if len(sys.argv)>2 else 'AB'):
        for g,res,spp in (('quente',2048,40),('cidade',2048,28),('led',1024,72),('telas',1024,40)): bake(A,'DIFFUSE',res,spp,f'luz_{A}_{g}',g)
