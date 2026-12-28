"""Desenha os rótulos da estante (lombadas, capas, teclas, pôster). Tudo inventado para este site.
Uso: pip install cairocffi pillow numpy && python3 estante.py"""
import math, pathlib, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R=pathlib.Path(__file__).resolve().parent.parent; T=2048; im=Image.new('RGB',(T,T),(30,30,34)); d=ImageDraw.Draw(im); REG={}
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as I
for n,w,l in (('exb',900,125),('cond',850,62),('sem',650,100)):
    f=I(TTFont(R/'fontes/archivo.woff2'),{'wght':w,'wdth':l}); f.flavor=None; f.save(f'/tmp/est_{n}.ttf')
F=lambda n,s: ImageFont.truetype(f'/tmp/est_{n}.ttf',s); rnd=random.Random(4)
mono=TTFont(R/'fontes/jetbrains-mono.woff2'); mono.flavor=None; mono.save('/tmp/est_mono.ttf')
def reg(n,x,y,w,h): REG[n]=(x/T,1-(y+h)/T,(x+w)/T,1-y/T)
def vert(txt,w,h,fundo,cor,fn='exb',s=62,topo=None,barra=None):
    t=Image.new('RGB',(h,w),fundo); q=ImageDraw.Draw(t)
    if barra: q.rectangle((0,0,26,w),fill=barra); q.rectangle((h-26,0,h,w),fill=barra)
    f=F(fn,s)
    while q.textlength(txt,font=f)>h-150: s-=2; f=F(fn,s)
    q.text((56,w/2),txt,font=f,fill=cor,anchor='lm')
    if topo: q.text((h-44,w/2),topo,font=F('exb',44),fill=cor,anchor='rm')
    return t.rotate(-90,expand=True)
# livros de programação (texto comum, sem logo)
for i,(t,a,b,c) in enumerate((('C#',(58,44,110),(240,235,250),(140,110,230)),('.NET',(24,28,38),(230,232,240),(90,120,230)),('SQL',(180,92,40),(255,244,230),(60,34,20)),('ANGULAR',(140,30,42),(255,235,235),(40,14,20)),('JAVASCRIPT',(226,186,60),(30,26,18),(30,26,18)),('PYTHON',(34,74,112),(250,226,140),(230,190,80)),('GIT',(38,40,44),(240,120,80),(240,120,80)),('LINUX',(232,228,218),(28,28,30),(200,150,50)))):
    im.paste(vert(t,120,800,a,b,s=66,barra=c),(i*122,0)); reg(f'cod{i}',i*122,0,120,800)
# mangás fictícios
S=(('DEPLOY NINJA',(244,240,230),(30,34,66),(232,150,52),7),('MAGA DO TERMINAL',(28,96,100),(248,240,224),(240,120,80),5),('CAÇADOR DE BUGS',(196,44,48),(255,246,236),(24,20,24),5)); x=0
for s,(t,a,b,c,n) in enumerate(S):
    for v in range(n): im.paste(vert(t,92,640,a,b,'cond',56,str(v+1),c),(x,820)); reg(f'mg{s}_{v}',x,820,92,640); x+=94
# livros deitados
for i,(t,a,b) in enumerate((('CLEAN CODE',(30,34,40),(238,232,220)),('DESIGN PATTERNS',(52,66,92),(238,232,220)),('ESTRUTURA DE DADOS',(120,58,40),(250,236,216)))):
    q=Image.new('RGB',(880,130),a); e=ImageDraw.Draw(q); e.rectangle((0,0,22,130),fill=(245,166,77)); f=F('sem',68); e.text((60,65),t,font=f,fill=b,anchor='lm'); im.paste(q,(1000,i*134)); reg(f'pil{i}',1000,i*134,880,130)
# teclas gigantes
for i,(t,a,b) in enumerate((('C#',(92,70,170),(255,255,255)),('.NET',(238,232,220),(30,32,40)),('SQL',(232,140,50),(34,22,12)),('JS',(40,44,52),(246,206,90)))):
    q=Image.new('RGB',(256,256),a); e=ImageDraw.Draw(q); s=112
    while e.textlength(t,font=F('exb',s))>206: s-=4
    e.text((128,128),t,font=F('exb',s),fill=b,anchor='mm'); im.paste(q,(1000+i*260,420)); reg(f'tec{i}',1000+i*260,420,256,256)
# capa do mangá e pôster (ninja original: capuz índigo, cachecol âmbar)
def ninja(q,cx,cy,k,cor,cach):
    q.ellipse((cx-60*k,cy-150*k,cx+60*k,cy-35*k),fill=cor); q.polygon([(cx-40*k,cy-45*k),(cx+40*k,cy-45*k),(cx+88*k,cy+130*k),(cx-88*k,cy+130*k)],fill=cor)
    q.polygon([(cx-88*k,cy+128*k),(cx-20*k,cy+128*k),(cx-40*k,cy+250*k),(cx-104*k,cy+250*k)],fill=cor); q.polygon([(cx+20*k,cy+128*k),(cx+88*k,cy+128*k),(cx+118*k,cy+250*k),(cx+58*k,cy+250*k)],fill=cor)
    q.line((cx+30*k,cy+60*k,cx+150*k,cy-150*k),fill=cor,width=int(13*k)); q.line((cx+92*k,cy-72*k,cx+134*k,cy-46*k),fill=cor,width=int(11*k))
    pts=[(cx-52*k,cy-62*k),(cx+52*k,cy-62*k),(cx+56*k,cy-24*k),(cx-52*k,cy-24*k)]; q.polygon(pts,fill=cach)
    a=[(cx-40*k,cy-52*k)]+[(cx-40*k-i*20*k,cy-52*k+math.sin(i*.8)*22*k) for i in range(1,11)]; q.line(a,fill=cach,width=int(26*k),joint='curve')
q=Image.new('RGB',(400,600),(232,150,52)); e=ImageDraw.Draw(q)
for i in range(26): t=2*math.pi*i/26; e.polygon([(200,330),(200+700*math.cos(t),330+700*math.sin(t)),(200+700*math.cos(t+.11),330+700*math.sin(t+.11))],fill=(246,190,96))
ninja(e,205,330,.95,(30,34,66),(244,240,230)); e.rectangle((0,0,400,116),fill=(30,34,66)); e.text((200,36),'DEPLOY',font=F('exb',62),fill=(244,240,230),anchor='mm'); e.text((200,86),'NINJA',font=F('exb',50),fill=(246,190,96),anchor='mm'); e.text((372,574),'1',font=F('exb',64),fill=(30,34,66),anchor='rs')
im.paste(q,(1610,820)); reg('capa',1610,820,400,600)
W,H=440,570; q=Image.new('RGB',(W,H)); e=ImageDraw.Draw(q)
for y in range(H): k=y/H; e.line((0,y,W,y),fill=(int(24+190*k),int(28+70*k),int(66+30*k)))
e.ellipse((205,70,385,250),fill=(250,226,176)); xx=0
while xx<W: w=rnd.randint(34,70); h=rnd.randint(90,230); e.rectangle((xx,H-h,xx+w,H),fill=(22,22,40)); [e.rectangle((xx+6+i*11,H-h+10+j*16,xx+11+i*11,H-h+17+j*16),fill=(250,196,110)) for i in range(int((w-10)/11)) for j in range(int(h/16)-1) if rnd.random()<.3]; xx+=w
ninja(e,235,300,.68,(14,14,24),(196,44,48)); im.paste(q,(0,1470)); reg('poster',0,1470,W,H)
q=Image.new('RGB',(256,256),(24,26,32)); ImageDraw.Draw(q).text((128,124),'{ }',font=F('exb',150),fill=(245,166,77),anchor='mm'); im.paste(q,(460,1480)); reg('caneca',460,1480,256,256)
q=Image.new('RGB',(640,300),(14,17,22)); e=ImageDraw.Draw(q); m=ImageFont.truetype('/tmp/est_mono.ttf',46)
for i,(t,c) in enumerate((('while (vivo) {',(240,138,107)),('  aprender();',(127,196,214)),('  codar();',(168,201,127)),('}  // sem break',(150,160,170)))): e.text((36,34+i*60),t,font=m,fill=c)
im.paste(q,(740,1480)); reg('placa',740,1480,640,300)
im.save(R/'assets/quadro-estante.webp',quality=88,method=6); im.resize((1024,1024),1).save(R/'assets/quadro-estante-p.webp',quality=84,method=6)
import json; json.dump(REG,open(R/'ferramentas/estante.json','w'),indent=0); im.resize((1000,1000),1).save('/tmp/est.png')
