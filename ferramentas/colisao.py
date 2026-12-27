import bpy,sys,re
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from collections import defaultdict
bpy.ops.wm.open_mainfile(filepath='loft.blend'); dg=bpy.context.evaluated_depsgraph_get()
L=[]
for o in bpy.data.objects:
    if o.type!='MESH': continue
    mw=o.matrix_world; vs=[mw@v.co for v in o.data.vertices]; ps=[tuple(p.vertices) for p in o.data.polygons]
    if not vs: continue
    mn=Vector([min(v[i] for v in vs) for i in range(3)]); mx=Vector([max(v[i] for v in vs) for i in range(3)]); L.append((o.name,vs,BVHTree.FromPolygons(vs,ps),mn,mx,o.get('duplo',0)))
def dentro(vs,t,mn,mx):
    d=0
    for v in vs:
        if any(v[i]<mn[i] or v[i]>mx[i] for i in range(3)): continue
        # paridade em 2 direções
        ok=True
        for dr in (Vector((.013,.021,1)).normalized(),Vector((1,.017,.031)).normalized()):
            n=0;p=v.copy()
            while n<40:
                h=t.ray_cast(p,dr)
                if h[0] is None: break
                n+=1;p=h[0]+dr*1e-5
            if n%2==0: ok=False;break
        if ok: d=max(d,t.find_nearest(v)[3])
    return d
R=defaultdict(lambda:[0,0,None])
for i,a in enumerate(L):
    for b in L[i+1:]:
        if any(a[3][k]>b[4][k]-.0008 or b[3][k]>a[4][k]-.0008 for k in range(3)): continue
        ov=a[2].overlap(b[2]); 
        d=max(dentro(a[1],b[2],b[3],b[4]) if not b[5] else 0,dentro(b[1],a[2],a[3],a[4]) if not a[5] else 0)
        if not ov and d==0: continue
        k=tuple(sorted((re.sub(r'\.\d+$','',a[0]),re.sub(r'\.\d+$','',b[0])))); r=R[k]; r[0]+=1
        if d>=r[1]: r[1]=d; r[2]=tuple(round((max(a[3][q],b[3][q])+min(a[4][q],b[4][q]))/2,2) for q in range(3))
for k,r in sorted(R.items(),key=lambda x:-x[1][1]): print(f'{k[0]:14s} {k[1]:14s} n={r[0]:3d} prof={r[1]*1000:6.1f}mm em {r[2]}')
