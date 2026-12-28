"""Compõe a trilha do loft (original, feita por código): violão de bossa, piano elétrico, baixo, chocalho e garoa.
Uso: pip install numpy scipy && python3 musica.py   (precisa do ffmpeg)"""
import subprocess, pathlib, numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR=32000; BPM=76; B=60/BPM; COMP=32; N=int(round(COMP*4*B*SR)); r=np.random.default_rng(12)
mix=np.zeros((2,N)); env_=np.zeros((2,N))
def poe(dst,s,t,vol,pan=0.):
    i=int(round(t*SR))%N; g=(np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)); idx=(i+np.arange(len(s)))%N   # a cauda dá a volta: o laço não tem emenda
    for c in (0,1): np.add.at(dst[c],idx,s*vol*g[c])
f=lambda m:440*2**((m-69)/12)
def filtro(x,fc,tipo='low',o=2): return sosfilt(butter(o,fc,tipo,fs=SR,output='sos'),x)
def violao(m,dur,forca=1.):
    fr=f(m); P=SR/fr-.5; n=int(P); fr_=P-n; L=int(dur*SR+.25*SR); e=np.zeros(L); k=int(P)+1; ru=r.uniform(-1,1,k); ru=lfilter([.35],[1,-.65],ru); ru-=ru.mean(); e[:k]=ru
    pos=max(1,int(P*.18)); e2=e.copy(); e2[pos:]-=e[:-pos]; g=.9965 if m<60 else .994
    a=np.zeros(n+3); a[0]=1; h=np.array([.5*(1-fr_),.5,.5*fr_]); a[n:n+3]-=g*h; y=lfilter([1],a,e2)
    y=filtro(y,2600+1500*forca); t=np.arange(L)/SR; y*=np.where(t<dur,1,np.exp(-(t-dur)*18)); return y/ (np.abs(y).max()+1e-9)*forca
def rhodes(m,dur,forca=1.):
    L=int((dur+1.2)*SR); t=np.arange(L)/SR; fr=f(m); ind=1.1*forca*np.exp(-t*3.2); y=np.sin(2*np.pi*fr*t+ind*np.sin(2*np.pi*fr*t))+.16*np.exp(-t*9)*np.sin(2*np.pi*fr*7.01*t)*forca+.12*np.sin(2*np.pi*fr*2*t)*np.exp(-t*2)
    y*=(1-np.exp(-t*240))*np.exp(-t*(.75+m/110))*np.where(t<dur,1,np.exp(-(t-dur)*5)); return y*(1+.13*np.sin(2*np.pi*4.3*t))*forca
def baixo(m,dur):
    L=int((dur+.15)*SR); t=np.arange(L)/SR; fr=f(m); y=np.sin(2*np.pi*fr*t)+.3*np.sin(4*np.pi*fr*t)*np.exp(-t*5)+.08*np.sin(6*np.pi*fr*t)*np.exp(-t*9); return y*(1-np.exp(-t*130))*np.exp(-t*1.1)*np.where(t<dur,1,np.exp(-(t-dur)*30))
def choc(a): L=int(.09*SR); t=np.arange(L)/SR; return filtro(r.normal(0,1,L),6000,'high')*np.exp(-t*55)*(1-np.exp(-t*300))*a
def bumbo(): L=int(.3*SR); t=np.arange(L)/SR; return np.sin(2*np.pi*(46*t+16*(1-np.exp(-t*32))/32*2.2))*np.exp(-t*13)
def aro(): L=int(.07*SR); t=np.arange(L)/SR; return (np.sin(2*np.pi*1650*t)*.6+np.sin(2*np.pi*2480*t)*.3+r.normal(0,.12,L))*np.exp(-t*85)
# (baixo, quinta do baixo, vozes do violão)
H={'Dm9':(38,45,(53,57,60,64)),'G13':(43,38,(53,57,59,64)),'C9':(36,43,(52,55,59,62)),'Am9':(45,40,(55,59,60,64)),'F9':(41,36,(52,55,57,60)),'Bb':(46,41,(50,56,60,64)),'Em7':(40,47,(50,55,59,62)),'A7':(45,40,(49,55,58,61)),'Fm6':(41,36,(50,53,56,60)),'D9':(38,45,(54,57,60,64)),'E7':(40,47,(50,56,59,65)),'G7s':(43,38,(53,57,60,65))}
A1='Dm9 G13 C9 Am9 F9 Bb Em7 A7'.split(); A2='Dm9 G13 C9 Am9 F9 Fm6 C9 E7'.split(); B1='Am9 D9 F9 G7s Em7 A7 Dm9 G13'.split(); seq=A1+A2+B1+A2[:6]+['C9','A7']
sw=lambda k: k*B/2+(.035 if k%2 else 0)   # colcheias levemente atrasadas
for c,ac in enumerate(seq):
    t0=c*4*B; ba,qu,vz=H[ac]; hum=lambda s=.008: r.normal(0,s)
    for k,d,n in ((0,1.4,ba),(3,.45,ba),(4,1.3,qu),(7,.4,ba)):
        if k==7 and c%2==0: continue
        poe(mix,baixo(n if n>=36 else n+12,d*B),t0+sw(k)+abs(hum()),.095 if k in(0,4) else .058)
    pad=(0,3,5) if c%2==0 else (1,3,6)
    for k in pad:
        fo=r.uniform(.62,.9)
        for q,n in enumerate(vz): poe(mix,violao(n,(1.25 if k!=pad[-1] else 1.5)*B,fo),t0+sw(k)+q*.011+abs(hum(.005)),.115,-.32)
    if c>=8 or c%2==0:
        for q,n in enumerate(vz[1:]): poe(env_,rhodes(n+(12 if n<57 else 0),3.4*B,.5),t0+q*.03,.062,.35)
    if 4<=c<30:
        for k in range(8): poe(mix,choc(.9 if k in(2,6) else .45+.15*r.random()),t0+sw(k)+hum(.004),.10,.4)
        poe(mix,bumbo(),t0+hum(.003),.17); poe(mix,bumbo(),t0+sw(5),.09)
        if c>=8:
            for k in ((2,5) if c%2==0 else (1,4,7)): poe(env_,aro(),t0+sw(k),.07,-.1)
# melodia (compasso, tempo, nota, duração): própria, curta e com muito silêncio
M=[(8,1,76,.9),(8,2,74,.5),(8,2.5,72,1.6),(9,1.5,71,.5),(9,2,69,2),(10,1,67,.5),(10,1.5,71,.5),(10,2,74,2.2),(12,.5,72,.5),(12,1,76,1),(12,2,79,1.8),(13,1,77,.5),(13,1.5,75,.5),(13,2,72,1.8),(14,1.5,71,.5),(14,2,67,2.4),
   (16,1,79,.5),(16,1.5,81,.5),(16,2,83,1.7),(17,1.5,81,.5),(17,2,78,2),(18,1,76,.5),(18,1.5,79,.5),(18,2,81,1.6),(19,1,77,2.4),(20,1,79,.75),(20,2,78,.4),(20,2.5,79,1.3),(21,1.5,77,.5),(21,2,73,1.8),(22,1,76,.5),(22,1.5,77,.5),(22,2,81,1.7),(23,1.5,76,2.2),
   (24,1,76,.9),(24,2,74,.5),(24,2.5,72,1.6),(25,1.5,71,.5),(25,2,69,2),(26,1,67,.5),(26,1.5,71,.5),(26,2,74,2.2),(28,1,72,.5),(28,1.5,76,.5),(28,2,79,1.8),(29,1,80,.5),(29,1.5,77,.5),(29,2,72,1.8),(30,1.5,74,2.3)]
for c,b,n,d in M: poe(env_,rhodes(n,d*B,.82),(c*4+b)*B+abs(r.normal(0,.01)),.125,.12)
# sala: reverberação curta e escura, circular
L=int(1.9*SR); t=np.arange(L)/SR
for c in (0,1):
    ir=filtro(r.normal(0,1,L)*np.exp(-t*3.6),2800); ir/=np.sqrt((ir**2).sum()); s=env_[c]+.32*mix[c]; w=np.fft.irfft(np.fft.rfft(s)*np.fft.rfft(ir,N),N); mix[c]=mix[c]+env_[c]+.20*w
# garoa na janela e estalinhos de vinil, também circulares
ch=np.fft.rfftfreq(N,1/SR)
for c in (0,1):
    X=np.fft.rfft(r.normal(0,1,N)); X*=1/(1+(ch/1700)**2)*(ch/(ch+350)); g=np.fft.irfft(X,N); g/=g.std(); lento=1+.25*np.sin(2*np.pi*3*np.arange(N)/N+c); mix[c]+=g*.0046*lento
for _ in range(150):
    p=filtro(np.r_[r.uniform(.3,1),np.zeros(260)],r.uniform(1500,4500)); poe(mix,p,r.uniform(0,N/SR),.02*r.random(),r.uniform(-.8,.8))
X=np.fft.rfft(mix); X*=1/np.sqrt(1+(ch/6800)**6)*(ch**2/(ch**2+34**2)); mix=np.fft.irfft(X,N); mix=np.tanh(mix/np.abs(mix).max()*1.15)*.7
S=int(.5*SR); fora=np.concatenate([mix[:,-S:],mix,mix[:,:S]],1)      # sobra de 0,5 s de cada lado: o laço roda no miolo
O=pathlib.Path(__file__).resolve().parent.parent/'assets/trilha.mp3'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','80k',str(O)],input=(fora.T*32767).astype('<i2').tobytes(),check=True)
print('laço de',N/SR,'s')
