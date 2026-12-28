import bpy,sys,math,time,os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np
bpy.ops.wm.open_mainfile(filepath='loft.blend'); S=bpy.context.scene; C=bpy.context; OUT='assado/'; os.makedirs(OUT,exist_ok=True)
ids=[]; 
def nid(n):
    if n not in ids: ids.append(n)
    return ids.index(n)
static={'A':[],'B':[]}; outros=[]
for o in list(bpy.data.objects):
    if o.type!='MESH': continue
    if o.get('kind') in('tela','emis'): outros.append(o); o.hide_render=True; continue
    me=o.data
    if 'fi' not in me.attributes:
        a=me.attributes.new('fi','INT','FACE'); a.data.foreach_set('value',[nid(o['id'])]*len(me.polygons))
        g=me.attributes.new('gl','FLOAT','FACE'); gl=[m.get('gloss',.1) for m in me.materials]; g.data.foreach_set('value',[gl[p.material_index] for p in me.polygons])
        a=me.attributes.new('dup','INT','FACE'); a.data.foreach_set('value',[int(o.get('duplo',0) or (o['id'].startswith('quadro') and o['id']!='quadro_estante') or o.get('kind')=='arte')]*len(me.polygons))
    static[o['atlas']].append(o)
def cams():
    T=Vector((3.1,2.7,1.1)); r=[]
    for az in range(-82,-9,9):
        for el in (6,16,28,42):
            for d in (8,12): a,e=math.radians(az),math.radians(el); r.append(T+d*Vector((math.cos(e)*math.cos(a),math.cos(e)*math.sin(a),math.sin(e))))
    for p in ((3.87,3.7,1.3),(3.6,3.9,1.25),(2.8,2.35,1.6),(1.7,4.2,1.9),(4.6,1.9,1.2),(5.0,1.6,1.3),(4.7,.3,1.0),(4.9,.6,.8),(1.5,.7,1.2),(1.6,1.1,1.1),(5.2,4.2,1.1),(4.3,3.9,1.4),(1.6,.8,1.95),(2.08,4.2,1.8),(3.3,.2,1.5),(1.0,2.2,1.4),(1.0,3.6,2.3),(1.0,3.4,.5)): r.append(Vector(p))
    return r
CAM=cams(); FAT={'base':1.0,'pc':1.7,'notebook':1.7,'ovelha':1.9,'porco':2.2,'robo':2.0,'gato':1.7,'tv':.7,'lampada':1.0,'quadro_estante':1.6}
J={}
for A,objs in static.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True); o.data=o.data.copy() if o.data.users>1 else o.data
    C.view_layer.objects.active=objs[0]; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.ops.object.join(); J[A]=C.view_layer.objects.active; J[A].name='sala_'+A
dg=C.evaluated_depsgraph_get(); trees=[BVHTree.FromObject(j,dg) for j in J.values()]
def visivel(p,n,dup):
    for c in CAM:
        d=c-p; L=d.length; 
        if not dup and d.dot(n)<=0: continue
        d/=L; q=p+(n if d.dot(n)>0 else -n)*.0015
        if all(t.ray_cast(q,d,L-.01)[0] is None for t in trees): return True
    return False
t0=time.time()
for A,j in J.items():
    me=j.data; fi=me.attributes['fi'].data; dup=me.attributes['dup'].data; vis=np.zeros(len(me.polygons),bool)
    for p in me.polygons:
        n=p.normal; c=p.center; dd=bool(dup[p.index].value); ok=visivel(c,n,dd)
        if not ok:
            for vi in p.vertices:
                if visivel(c.lerp(me.vertices[vi].co,.9),n,dd): ok=True; break
        if not ok and p.area>.02:
            vs=[me.vertices[v].co for v in p.vertices]
            for a in (.2,.4,.6,.8):
                for b in (.2,.4,.6,.8):
                    q=vs[0].lerp(vs[1],a).lerp(vs[-1].lerp(vs[-2],a),b)
                    if visivel(q,n,dd): ok=True; break
                if ok: break
        vis[p.index]=ok
    at=me.attributes.new('vis','INT','FACE'); at.data.foreach_set('value',vis.astype(np.int32)); print(A,'faces',len(vis),'visiveis',vis.sum(),round(time.time()-t0),'s',flush=True)
    uv=me.uv_layers.new(name='atlas'); me.uv_layers.active=uv; uv.active_render=True
    bpy.ops.object.select_all(action='DESELECT'); j.select_set(True); C.view_layer.objects.active=j
    me.polygons.foreach_set('select',vis); me.update()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=0,area_weight=.3,correct_aspect=False,scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    me=j.data; uvl=me.uv_layers['atlas'].data; fi=me.attributes['fi'].data; mats=[m.name for m in me.materials]
    U=np.zeros(len(uvl)*2,np.float32); uvl.foreach_get('uv',U); U=U.reshape(-1,2); vi=me.attributes['vis'].data
    for p in me.polygons:
        ls=slice(p.loop_start,p.loop_start+p.loop_total)
        if not vi[p.index].value: U[ls]=0; continue
        k=FAT.get(ids[fi[p.index].value],1.0)*({'tapete':1.35,'corte':.15,'fosco':.7,'aco':.7,'preto':.9}.get(mats[p.material_index],1.0)); U[ls]*=k
    uvl.foreach_set('uv',U.ravel()); vm=np.array([v.value for v in vi],bool); me.polygons.foreach_set('select',vm)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.0013,shape_method='CONVEX'); bpy.ops.object.mode_set(mode='OBJECT')
    me=j.data; uvl=me.uv_layers['atlas'].data; uvl.foreach_get('uv',U.ravel()); a=0
    U2=np.zeros(len(uvl)*2,np.float32); uvl.foreach_get('uv',U2); U2=U2.reshape(-1,2); inv=0
    for p in me.polygons:
        if not me.attributes['vis'].data[p.index].value:
            for l in range(p.loop_start,p.loop_start+p.loop_total): U2[l]=(-.5,-.5)
        else:
            q=U2[p.loop_start:p.loop_start+p.loop_total]; x,y=q[:,0],q[:,1]; a+=abs(np.dot(x,np.roll(y,1))-np.dot(y,np.roll(x,1)))/2
    uvl.foreach_set('uv',U2.ravel()); print(A,'aproveitamento do atlas',round(float(a),3),flush=True)
import json; json.dump(ids,open(OUT+'ids.json','w'))
bpy.ops.wm.save_as_mainfile(filepath=OUT+'atlas.blend')
