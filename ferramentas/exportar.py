import bpy, numpy as np, json, gzip, struct
D='assado/'; bpy.ops.wm.open_mainfile(filepath=D+'atlas.blend'); ids=json.load(open(D+'ids.json'))
buf=bytearray(); pecas=[]; LO=np.array([-.4,-.4,-.4]); SP=9.0
def poe(a):
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(a.tobytes()); return o
def peca(nome,mat,P,Nn,UV,UV2,G,T):
    qp=np.round((P-LO)/SP*65535).clip(0,65535).astype('<u2'); qn=np.round(Nn*127).clip(-127,127).astype('i1')
    cols=[qp,qn]
    if UV is not None: cols.append(np.round(UV.clip(0,1)*65535).astype('<u2'))
    if UV2 is not None: cols.append(np.round(UV2.clip(0,1)*65535).astype('<u2'))
    if G is not None: cols.append(np.round(G.clip(0,1)*255).astype('u1')[:,None])
    K=np.concatenate([c.astype(np.int32) for c in cols],1); u,ix,inv=np.unique(K,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    F=inv[T]; seen=np.full(len(u),-1); order=[]; 
    for v in F.ravel():
        if seen[v]<0: seen[v]=len(order); order.append(v)
    order=np.array(order); F=seen[F]; ix=ix[order]; n=len(ix); r=dict(nome=nome,mat=mat,n=n,t=len(F))
    r['pos']=poe(np.concatenate([qp[ix],np.zeros((n,1),'<u2')],1)); r['nor']=poe(np.concatenate([qn[ix],np.zeros((n,1),'i1')],1)); k=2
    if UV is not None: r['uv']=poe(cols[k][ix]); k+=1
    if UV2 is not None: r['uv2']=poe(cols[k][ix]); k+=1
    if G is not None: r['gl']=poe(cols[k][ix][:,0])
    r['big']=n>65535; r['idx']=poe(F.astype('<u4' if n>65535 else '<u2').ravel()); pecas.append(r)
def dados(o):
    me=o.data; me.calc_loop_triangles(); mw=np.array(o.matrix_world); L=len(me.loops); V=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3)@mw[:3,:3].T+mw[:3,3]
    lv=np.zeros(L,int); me.loops.foreach_get('vertex_index',lv); cn=np.zeros(L*3); me.corner_normals.foreach_get('vector',cn); cn=cn.reshape(-1,3)@np.linalg.inv(mw[:3,:3]); cn/=np.linalg.norm(cn,axis=1,keepdims=True)+1e-9
    T=np.zeros(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('loops',T); tp=np.zeros(len(me.loop_triangles),int); me.loop_triangles.foreach_get('polygon_index',tp); uv={}
    for l in me.uv_layers: a=np.zeros(L*2,'f4'); l.data.foreach_get('uv',a); uv[l.name]=a.reshape(-1,2)
    return me,V[lv],cn,uv,T.reshape(-1,3),tp
for A in 'AB':
    me,P,Nn,uv,T,tp=dados(bpy.data.objects['sala_'+A]); np_=len(me.polygons); g=lambda n,t: (lambda a:(me.attributes[n].data.foreach_get('value',a),a)[1])(np.zeros(np_,t))
    fi,gl,vis,dup=g('fi','i4'),g('gl','f4'),g('vis','i4'),g('dup','i4'); mi=np.zeros(np_,'i4'); me.polygons.foreach_get('material_index',mi); nm=[m.name for m in me.materials]
    chave=[]
    for i in range(np_):
        k=ids[fi[i]]; m=nm[mi[i]]
        if m=='piso': k='chao'
        elif k.startswith('quadro') and m=='papel': k+='#arte'
        elif dup[i] and not k.startswith('quadro'): k='plantas'
        chave.append(k)
    chave=np.array(chave)
    for k in sorted(set(chave)):
        s=(chave==k)&(vis>0); t=T[s[tp]]
        if not len(t): continue
        c,inv=np.unique(t.ravel(),return_inverse=True); f2l=np.zeros(len(me.loops),int)
        for tipo in (0,): 
            ls=np.zeros(np_,int); me.polygons.foreach_get('loop_start',ls); lt=np.zeros(np_,int); me.polygons.foreach_get('loop_total',lt); f2l=np.repeat(np.arange(np_),lt)
        peca(k.replace('#arte','')+('_arte' if '#' in k else ''),A,P[c],Nn[c],uv['atlas'][c],uv['foto'][c] if '#' in k else None,gl[f2l[c]],inv.reshape(-1,3))
from collections import defaultdict
E=defaultdict(list)
for o in bpy.data.objects:
    if o.type=='MESH' and o.get('kind') in ('emis','tela'): E[(o['kind'],o['id'])].append(dados(o))
for (kd,i),l in E.items():
    P=np.concatenate([d[1] for d in l]); Nn=np.concatenate([d[2] for d in l]); off=np.cumsum([0]+[len(d[1]) for d in l]); T=np.concatenate([d[4]+o for d,o in zip(l,off)]); uv=np.concatenate([d[3]['foto'] for d in l]) if kd=='tela' else None
    peca(i,kd,P,Nn,uv,None,None,T)
h=json.dumps(dict(lo=LO.tolist(),sp=SP,pecas=pecas)).encode(); h+=b' '*((-len(h))%4); raw=struct.pack('<I',len(h))+h+bytes(buf); z=gzip.compress(raw,9); open('../assets/loft.bin','wb').write(z)
for p in pecas: print(p['nome'],p['mat'],p['n'],p['t'])
print('KB',len(raw)//1024,len(z)//1024)
