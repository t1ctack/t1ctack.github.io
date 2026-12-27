import numpy as np, cv2, json, pyoidn, sys, os
from PIL import Image
D='assado/'; O='../assets/'; info={}
def preenche(a,m):
    niv=[(a*m[...,None],m.astype('f4'))]
    while min(niv[-1][0].shape[:2])>4:
        x,w=niv[-1]; h=(x.shape[0]//2,x.shape[1]//2); x2=cv2.resize(x,h[::-1],interpolation=cv2.INTER_AREA); w2=cv2.resize(w,h[::-1],interpolation=cv2.INTER_AREA); niv.append((x2,w2))
    c=niv[-1][0]/np.maximum(niv[-1][1],1e-6)[...,None]
    for x,w in niv[-2::-1]:
        up=cv2.resize(c,(x.shape[1],x.shape[0]),interpolation=cv2.INTER_LINEAR); t=np.clip(w,0,1)[...,None]; c=np.where(t>.999,x,(x+up*(1-t))) if True else 0
    return c
def salva(im,n,q,**k): im.save(O+n+'.webp',quality=q,method=6,**k)
for A in 'AB':
    c=np.load(D+f'cor_{A}.npy').astype('f4'); m=(c.max(2)>0).astype('f4'); c=preenche(c,m); s=np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-6)**(1/2.4)-.055); s=np.clip(s*255+.5,0,255).astype('u1')[::-1]
    im=Image.fromarray(s); salva(im,f'cor-{A}',80); salva(im.resize((2048,2048),1),f'cor-{A}-p',80)
    L={}
    for g in ('quente','cidade','led','telas'):
        f=D+f'luz_{A}_{g}.npy'
        if not os.path.exists(f): L[g]=np.full((2048,2048,3),.05,'f4'); continue
        a=np.load(f).astype('f4'); r=a.shape[0]; mm=cv2.resize(m,(r,r),interpolation=cv2.INTER_AREA)>.99; a=np.ascontiguousarray(preenche(np.minimum(a,60),mm.astype('f4')),'f4'); a=np.asarray(pyoidn.denoise(a,hdr=True,filter_type='RTLightmap'))
        if r!=2048: a=np.maximum(cv2.resize(a,(2048,2048),interpolation=cv2.INTER_CUBIC),0)
        L[g]=a; print(A,g,'med',round(float(a[a>0].mean()),3),'p99.9',round(float(np.percentile(a,99.9)),3),'max',round(float(a.max()),2))
    mx1=min(3.5,float(np.percentile(L['quente'],99.97))); mx2=[min(t,float(np.percentile(L[g].mean(2),99.97))) for g,t in (('cidade',3),('led',5),('telas',2.5))]; info[A]=dict(mx1=round(mx1,4),mx2=[round(v,4) for v in mx2])
    q=lambda x: np.clip(np.sqrt(np.clip(x,0,1))*255+.5,0,255).astype('u1')
    t1=q(L['quente']/mx1)[::-1]; t2=np.stack([q(L[g].mean(2)/v) for g,v in zip(('cidade','led','telas'),mx2)],2)[::-1]
    for t,n in ((t1,'luz1'),(t2,'luz2')): i=Image.fromarray(np.ascontiguousarray(t)); salva(i,f'{n}-{A}',90); salva(i.resize((1024,1024),1),f'{n}-{A}-p',88)
json.dump(info,open(O+'luz.json','w')); print(info)
