// Cena 3D: a luz vem pronta do Blender em 4 grupos (cidade, quente, led, telas).
// Aqui o navegador só soma os grupos, então dá para acender e trocar cores ao vivo.
import * as THREE from '../vendor/three.module.min.js';
import { Reflector } from '../vendor/Reflector.js';
import { criaTelas } from './telas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const linear = h => { const c = new THREE.Color(h); return V(c.r, c.g, c.b); };
export const LEDS = ['#2f8cff', '#ff9a3d', '#22d3a5', '#ff4d5e', '#a06bff'];
const COR = { cidade: V(.36, .52, 1).multiplyScalar(.58), quente: V(1, .64, .35).multiplyScalar(1.6), telas: V(.6, .8, 1).multiplyScalar(.75) };
const FOCOS = {
  pc: { pos: [3.87, 3.95, 1.24], alvo: [3.87, 5.02, 1.15], larg: .78 },
  notebook: { pos: [4.24, 3.98, 1.36], alvo: [4.64, 4.99, .97], larg: .62 },
  tv: { pos: [2.55, 2.35, 1.66], alvo: [.07, 2.35, 1.6], larg: 1.95 },
  porco: { pos: [1.35, .72, 1.12], alvo: [.28, 1.5, .8], larg: .8 },
  eu: { pos: [4.35, 1.15, 1.7], alvo: [2.5, 3.66, .76], larg: 1.85, alt: 1.75 },
  ovelha: { pos: [5.41, .49, .95], alvo: [4.08, 2.0, .45], larg: 1.5 },
  robo: { pos: [4.55, 1.72, 1.15], alvo: [5.72, 3.3, .72], larg: 1.15 },
  gato: { pos: [6.0, 4.15, 1.12], alvo: [5.75, 5.42, .74], larg: .9 },
  lampada: null, som: null,
  quadro_curriculo: { pos: [3.02, 4.0, 1.72], alvo: [2.93, 4.68, .83], larg: .36, alt: .36 },
  quadro_cruz: { pos: [1.75, 4.2, 1.9], alvo: [0, 4.32, 1.94], larg: 1.05, alt: 1.2 },
  quadro_rede: { pos: [1.6, .72, 1.92], alvo: [0, .78, 1.94], larg: .95, alt: 1.08 },
  quadro_agentes: { pos: [2.12, 4.3, 1.45], alvo: [2.08, 5.6, 1.42], larg: .7, alt: .74 },
  quadro_estante: { pos: [.95, .6, 1.3], alvo: [.98, 5.4, 1.12], larg: 1.5, alt: 2.65 },
  quadro_prompt: { pos: [2.12, 4.4, 2.12], alvo: [2.08, 5.6, 2.12], larg: .7, alt: .62 },
};
export const MARCAS = { som: [.33, 2.35, .74], pc: [3.87, 5, 1.42], notebook: [4.68, 5, 1.2], quadro_curriculo: [2.93, 4.7, .98], tv: [.1, 2.35, 2.14], porco: [.28, 1.5, 1.03], eu: [1.91, 3.76, 1.48], ovelha: [4.44, 1.74, .86], robo: [5.68, 3.2, 1.17], quadro_cruz: [.05, 4.32, 2.52], quadro_estante: [1.52, 5.24, 2.5] };

const VERT = /* glsl */`
attribute float gl; varying vec2 vUv; varying vec3 vP, vN; varying float vG;
#ifdef ARTE
attribute vec2 uv2; varying vec2 vF;
#endif
#ifdef CHAO
uniform mat4 textureMatrix; varying vec4 vR;
#endif
#ifdef VIVO
uniform float resp;
#endif
void main(){ vUv=uv; vG=gl; vec4 w=modelMatrix*vec4(position,1.);
#ifdef VIVO
 { vec3 d=w.xyz-vec3(2.173,3.686,.84); w.xyz+=vec3(.765,-.135,.629)*resp*exp(-dot(d,d)*16.); }
#endif
 vP=w.xyz; vN=mat3(modelMatrix)*normal;
#ifdef ARTE
 vF=uv2;
#endif
#ifdef CHAO
 vR=textureMatrix*vec4(position,1.);
#endif
 gl_Position=projectionMatrix*viewMatrix*w; }`;
const LUZ = /* glsl */`
uniform sampler2D tCor,tLuz1,tLuz2,tAmb; uniform vec3 cCidade,cQuente,cLed,cTelas,mx2; uniform float mx1,realce,temAmb;
varying vec2 vUv; varying vec3 vP,vN; varying float vG;
vec3 luz(vec2 u){ vec3 a=texture2D(tLuz1,u).rgb, b=texture2D(tLuz2,u).rgb; a*=a*mx1; b*=b*mx2; return a*cQuente+b.r*cCidade+b.g*cLed+b.b*cTelas; }
vec3 amb(vec3 d,float r){ vec2 u=vec2(atan(d.x,d.y)*.15915494+.5, asin(clamp(d.z,-1.,1.))*.31830989+.5); return textureLod(tAmb,u,r).rgb; }
float ruido(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }`;
const FRAG = LUZ + /* glsl */`
#ifdef ARTE
uniform sampler2D tArte; varying vec2 vF;
#endif
#ifdef CHAO
uniform sampler2D tDiffuse; uniform vec2 px; uniform float refl; varying vec4 vR;
#endif
void main(){
#ifdef ARTE
 vec3 c=texture2D(tArte,vF).rgb;
#else
 vec3 c=texture2D(tCor,vUv).rgb;
#endif
 vec3 L=luz(vUv);
#ifdef ARTE
 L+=cQuente*.13;
#endif
 vec3 o=c*L; vec3 n=normalize(vN), v=normalize(cameraPosition-vP); if(!gl_FrontFacing) n=-n; float nv=clamp(dot(n,v),0.,1.);
#ifdef CHAO
 if(refl>0.){ vec2 u=vR.xy/vR.w; vec3 s=vec3(0.); float k=0.; float ax=px.y/px.x;
  for(int i=0;i<16;i++){ float f=float(i)+.5, r=sqrt(f/16.)*.02, a=f*2.39996; float w=1.-.5*f/16.; s+=w*min(textureLod(tDiffuse,u+vec2(cos(a)*r*ax*1.2,sin(a)*r*1.7),2.4).rgb,vec3(2.5)); k+=w; }
  float fr=.07+.75*pow(1.-nv,4.); float m=smoothstep(.02,.22,c.r); o=o*(1.-fr*.35)+s/k*fr*(.55+.45*m); }
#else
 float e=(.035+.55*pow(1.-nv,5.))*vG; vec3 r=reflect(-v,n); float lz=dot(L,vec3(.333));
 o+=temAmb*amb(r,mix(5.,1.,vG))*e*smoothstep(0.,.25,lz)*1.6;
#endif
 o+=realce*(c*.55+vec3(.05,.045,.035))*(.35+.65*pow(1.-nv,2.));
 gl_FragColor=vec4(o,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(ruido(gl_FragCoord.xy+.5)-.5)/255.;
}`;
const VIDRO = /* glsl */`
uniform sampler2D tLonge,tPerto; uniform float t; uniform vec3 cQuente; varying vec3 vP;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 gotas(vec2 u,float esc,float vel){ vec2 g=u*vec2(esc,esc*.42); float col=floor(g.x); float s=h1(vec2(col,3.)); g.y+=t*vel*(.4+s)*step(.72,s)+s*17.; vec2 id=floor(g), f=fract(g)-.5; float r=h1(id); vec2 c=vec2((h1(id+7.)-.5)*.6,(h1(id+13.)-.5)*.5); vec2 d=(f-c)*vec2(1.,2.4*.42/.42); float R=.05+.12*r*r; float m=smoothstep(R,R*.35,length(d))*step(.55,r); return vec3(d/R*m,m); }
void main(){ vec3 d=normalize(vP-cameraPosition); vec2 w=(vP.xz-vec2(4.7,.6)); vec3 g=gotas(vP.xz,9.,.05)+gotas(vP.xz+4.3,17.,.0); vec2 q=g.xy*.03;
 float k=clamp(d.x/max(d.y,.15),-3.,3.), kz=clamp(d.z/max(d.y,.15),-1.2,.8);
 vec2 uf=vec2((w.x+k*3.2)/16.+.60, (w.y+kz*.35)/5.9+.10)+q; vec2 up=vec2((w.x+k*1.7)/12.5+.585, (w.y+kz*.6)/4.7+.055)+q;
 float y=uf.y; vec3 ceu=mix(vec3(.020,.015,.026),vec3(.0022,.0045,.017),smoothstep(.12,.85,y)); float nv=sin(uf.x*21.+sin(uf.y*13.))*.5+.5; ceu+=vec3(.010,.007,.009)*nv*smoothstep(.75,.3,y)*.5;
 vec4 a=texture2D(tLonge,uf), b=texture2D(tPerto,up); vec2 cel=floor(up*vec2(210.,60.)); float pisca=.82+.18*sin(t*.6+h1(cel)*60.);
 vec3 c=mix(ceu,a.rgb*.55+vec3(.004,.004,.008),a.a); c=mix(c,b.rgb*mix(1.,pisca,smoothstep(.12,.4,b.r))*1.05,b.a); 
 vec2 as[4]; as[0]=vec2(0.3809,0.6133); as[1]=vec2(0.4175,0.5533); as[2]=vec2(0.4590,0.6533); as[3]=vec2(0.8057,0.5800); for(int i=0;i<4;i++){ vec2 e=(uf-as[i])*vec2(16.,5.9); c+=vec3(1.,.08,.04)*exp(-dot(e,e)*900.)*(.5+.5*sin(t*2.+float(i)*1.7))*3.; }
 c+=g.z*vec3(.04,.045,.055); float fr=.02+.3*pow(1.-abs(d.y),5.); c+=cQuente*fr*.12*smoothstep(3.4,.5,distance(vP.xz,vec2(6.3,1.7)));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export async function criaCena(canvas, { aoClicar, aoPassar, nivelSom, progresso, movel, parado }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.9; renderer.setClearColor(0x0a0c10, 1);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .05, 60); camera.up.set(0, 0, 1);
  let feito = 0; const total = 17, passo = p => { progresso(Math.min(1, ++feito / total)); return p; };
  const sufixo = movel ? '-p' : '';
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = (u, srgb = true, mip = true) => new Promise((ok, erro) => new THREE.TextureLoader().load('assets/' + u, t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; passo(); ok(t);
  }, undefined, erro));
  const geo = fetch('assets/loft.bin').then(r => { if (!r.ok) throw new Error('loft.bin'); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(passo);
  const [bin, info, corA, corB, l1A, l1B, l2A, l2B, ambT, longe, perto, qCruz, qRede, qAg, qPr, qEs, qCv] = await Promise.all([
    geo, fetch('assets/luz.json').then(r => r.json()), tex(`cor-A${sufixo}.webp`), tex(`cor-B${sufixo}.webp`),
    tex(`luz1-A${sufixo}.webp`, false), tex(`luz1-B${sufixo}.webp`, false), tex(`luz2-A${sufixo}.webp`, false), tex(`luz2-B${sufixo}.webp`, false),
    tex('ambiente.webp'), ...['cidade-longe', 'cidade-perto', 'quadro-cruz', 'quadro-rede', 'quadro-agentes', 'quadro-prompt', 'quadro-estante'].map(n => tex(n + sufixo + '.webp')), tex('quadro-curriculo-pt.webp')]);
  for (const t of [longe, perto, ambT]) t.wrapS = THREE.RepeatWrapping;

  // ---- uniformes compartilhados: mudar aqui muda a sala inteira
  const G = { cCidade: { value: COR.cidade }, cQuente: { value: COR.quente.clone() }, cLed: { value: linear(LEDS[0]).multiplyScalar(1.6) }, cTelas: { value: COR.telas }, tAmb: { value: ambT }, temAmb: { value: 1 }, t: { value: 0 }, resp: { value: 0 } };
  const arte = { quadro_cruz: qCruz, quadro_rede: qRede, quadro_agentes: qAg, quadro_prompt: qPr, quadro_estante: qEs, quadro_curriculo: qCv };
  const luzes = { A: { tCor: { value: corA }, tLuz1: { value: l1A }, tLuz2: { value: l2A }, mx1: { value: info.A.mx1 }, mx2: { value: V(...info.A.mx2) } }, B: { tCor: { value: corB }, tLuz1: { value: l1B }, tLuz2: { value: l2B }, mx1: { value: info.B.mx1 }, mx2: { value: V(...info.B.mx2) } } };
  const material = (A, defs = {}, extra = {}, lado = THREE.FrontSide) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: defs, side: lado, uniforms: { ...luzes[A], ...G, realce: { value: 0 }, ...extra } });

  // ---- geometria
  const n0 = new DataView(bin).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 4, n0))), o0 = 4 + n0;
  const alvos = [], partes = {}, emis = {}, telasMalha = {};
  let chao;
  const monta = p => {
    const g = new THREE.BufferGeometry();
    const pos = new Uint16Array(bin, o0 + p.pos, p.n * 4), xyz = new Float32Array(p.n * 3);
    for (let i = 0; i < p.n; i++) for (let k = 0; k < 3; k++) xyz[i * 3 + k] = cab.lo[k] + pos[i * 4 + k] / 65535 * cab.sp;
    g.setAttribute('position', new THREE.BufferAttribute(xyz, 3));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(bin, o0 + p.nor, p.n * 4), 4), 3, 0, true));
    if ('uv' in p) g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bin, o0 + p.uv, p.n * 2), 2, true));
    if ('uv2' in p) g.setAttribute('uv2', new THREE.BufferAttribute(new Uint16Array(bin, o0 + p.uv2, p.n * 2), 2, true));
    if ('gl' in p) g.setAttribute('gl', new THREE.BufferAttribute(new Uint8Array(bin, o0 + p.gl, p.n), 1, true));
    g.setIndex(new THREE.BufferAttribute(new (p.big ? Uint32Array : Uint16Array)(bin, o0 + p.idx, p.t * 3), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  };
  const marca = (m, id) => { (partes[id] ||= []).push(m); m.userData.id = id; if (id in FOCOS) alvos.push(m); };
  const telas = criaTelas(THREE);
  for (const p of cab.pecas) {
    const g = monta(p);
    if (p.mat === 'emis') { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff })); emis[p.nome] = m; cena.add(m); continue; }
    if (p.mat === 'tela') { const tl = telas.lista[p.nome]; tl.tex.anisotropy = aniso; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tl.tex, color: new THREE.Color(1.15, 1.15, 1.15) })); telasMalha[p.nome] = m; marca(m, { tela_main: 'pc', tela_esq: 'pc', tela_note: 'notebook', tela_tv: 'tv', tela_cel: 'eu' }[p.nome]); cena.add(m); continue; }
    if (p.nome === 'chao') { chao = { g, p }; continue; }
    if (p.nome.endsWith('_arte')) { const id = p.nome.slice(0, -5); const m = new THREE.Mesh(g, material(p.mat, { ARTE: 1 }, { tArte: { value: arte[id] } })); marca(m, id); cena.add(m); continue; }
    const m = new THREE.Mesh(g, material(p.mat, p.nome === 'eu' ? { VIVO: 1 } : {}, p.nome === 'eu' ? { resp: G.resp } : {}, p.nome === 'plantas' ? THREE.DoubleSide : THREE.FrontSide)); marca(m, p.nome); cena.add(m);
  }
  // ---- piso com reflexo
  const comReflexo = !movel; let refl;
  if (comReflexo) {
    refl = new Reflector(new THREE.PlaneGeometry(1, 1), { textureWidth: 1024, textureHeight: 640, clipBias: .001, multisample: 0, shader: { name: 'piso', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } }, vertexShader: VERT, fragmentShader: FRAG } });
    const m = refl.material; m.defines = { CHAO: 1 }; const pr = { tDiffuse: m.uniforms.tDiffuse, textureMatrix: m.uniforms.textureMatrix };
    m.uniforms = { ...luzes.A, ...G, realce: { value: 0 }, refl: { value: 1 }, px: { value: new THREE.Vector2(1024, 640) }, ...pr }; m.needsUpdate = true; refl.geometry = chao.g; { const rt = refl.getRenderTarget(); rt.texture.generateMipmaps = true; rt.texture.minFilter = THREE.LinearMipmapLinearFilter; } cena.add(refl);
  } else cena.add(new THREE.Mesh(chao.g, material('A')));
  // ---- vidro com a cidade
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.58), new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: VIDRO, uniforms: { tLonge: { value: longe }, tPerto: { value: perto }, t: G.t, cQuente: G.cQuente } }));
  vidro.rotation.x = Math.PI / 2; vidro.position.set(4.7, 5.655, 1.91); cena.add(vidro);
  { const m = new THREE.Mesh(new THREE.BoxGeometry(.144, .006, 3.64), new THREE.MeshBasicMaterial({ color: 0x0b0c0f })); m.position.set(-.07, -.004, 1.69); m.raycast = () => {}; cena.add(m); }
  // ---- soundbar: área de clique e luz que acompanha a música
  const luzSom = new THREE.Mesh(new THREE.BoxGeometry(.004, .5, .007), new THREE.MeshBasicMaterial({ color: 0x15171a })); luzSom.position.set(.3515, 2.35, .632); luzSom.raycast = () => {}; cena.add(luzSom);
  { const m = new THREE.Mesh(new THREE.BoxGeometry(.2, .96, .16), new THREE.MeshBasicMaterial()); m.position.set(.31, 2.35, .65); m.visible = false; marca(m, 'som'); cena.add(m); }
  { const m = new THREE.Mesh(new THREE.BoxGeometry(1.36, .3, 2.3), new THREE.MeshBasicMaterial()); m.position.set(.97, 5.42, 1.29); m.visible = false; marca(m, 'quadro_estante'); cena.add(m); } // a estante inteira é clicável, até nos vãos
  let nv = 0;
  // ---- teclas do notebook
  { const k = document.createElement('canvas'); k.width = 1024; k.height = 380; const x = k.getContext('2d'); [14, 14, 13, 12].forEach((n, r) => { const w = 1000 / n; for (let i = 0; i < n; i++) { x.fillStyle = '#2b2f36'; x.beginPath(); x.roundRect(12 + i * w + 4, 12 + r * 72, w - 8, 60, 8); x.fill(); x.fillStyle = '#4c525c'; x.fillRect(12 + i * w + w / 2 - 6, 40 + r * 72, 12, 5); } }); x.fillStyle = '#2b2f36'; for (const [a, w] of [[16, 200], [226, 480], [716, 290]]) { x.beginPath(); x.roundRect(a, 300, w, 62, 8); x.fill(); }
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; const g = new THREE.PlaneGeometry(.306, .112), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, color: 0x9aa4b4 })); g.translate(0, .0375, .0162);
    const M = new THREE.Matrix4().makeTranslation(4.62, 4.9, .845).multiply(new THREE.Matrix4().makeRotationZ(-22 * Math.PI / 180)).multiply(new THREE.Matrix4().makeRotationX(6 * Math.PI / 180)).multiply(new THREE.Matrix4().makeScale(1.12, 1.12, 1.12)); m.applyMatrix4(M); m.raycast = () => {}; cena.add(m); }
  // ---- brilhos
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 10; i++) gr.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, 2.6)})`); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128); const tHalo = new THREE.CanvasTexture(cv);
  const halo = (p, sx, sy, a, grupo) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tHalo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: a })); s.position.set(...p); s.scale.set(sx, sy, 1); s.userData = { grupo, a }; s.raycast = () => {}; cena.add(s); return s; };
  const halos = [halo([6.25, 3.86, 1.6], 1.0, 1.0, .5, 'quente'), halo([1.12, 5.5, 2.82], 2.5, 1.2, .16, 'led'), halo([.86, 5.3, 2.27], .62, .42, .2, 'led'), halo([.82, 5.3, .24], .34, .3, .22, 'geek'), ...[[.35, .72], [.35, 4.4], [.35, 2.35]].map(([x, y]) => halo([x, y, 3.0], .42, .42, .4, 'quente'))];

  // ---- "zzz" subindo de quem está cochilando
  const zs = []; { const c = document.createElement('canvas'); c.width = c.height = 128; const tz = new THREE.CanvasTexture(c); tz.colorSpace = THREE.SRGBColorSpace;
    const des = () => { const x = c.getContext('2d'); x.clearRect(0, 0, 128, 128); x.font = '900 118px Archivo, sans-serif'; x.fontStretch = 'expanded'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.lineJoin = 'round'; x.strokeStyle = 'rgba(12,13,17,.75)'; x.strokeText('z', 64, 58); x.fillStyle = '#fff3dc'; x.fillText('z', 64, 58); tz.needsUpdate = true; };
    des(); document.fonts?.load('900 118px Archivo').then(des).catch(() => {});
    for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tz, transparent: true, depthWrite: false, opacity: 0 })); s.raycast = () => {}; cena.add(s); zs.push(s); } }
  const cochilo = t => {
    const r = parado ? 0 : Math.sin(t * 1.35); G.resp.value = .009 * (r > 0 ? r : r * .6); if (telasMalha.tela_cel) { const b = telasMalha.tela_cel.geometry.boundingSphere.center, d2 = (b.x - 2.173) ** 2 + (b.y - 3.686) ** 2 + (b.z - .84) ** 2, w = G.resp.value * Math.exp(-d2 * 16); telasMalha.tela_cel.position.set(.765 * w, -.135 * w, .629 * w); }
    zs.forEach((s, i) => { const k = parado ? .2 + i * .22 : (t * .17 + i / 4) % 1, e = .11 + .17 * k; s.position.set(1.98 + .2 * k + Math.sin(k * 7 + i) * .05, 3.6, 1.44 + .95 * k); s.scale.set(e, e, 1); s.material.rotation = Math.sin(k * 5 + i * 2) * .3; s.material.opacity = Math.min(1, k * 7) * Math.min(1, (1 - k) * 3); });
  };

  // ---- estado das luzes
  const est = { quente: 1, alvoQuente: 1, led: 0, corLed: linear(LEDS[0]), corLedAlvo: linear(LEDS[0]) };
  const aplicaLuz = () => {
    G.cQuente.value.copy(COR.quente).multiplyScalar(est.quente); G.cLed.value.copy(est.corLed).multiplyScalar(1.6);
    const c = est.corLed, m = Math.max(c.x, c.y, c.z);
    const viva = f => new THREE.Color(c.x / m * f + .16 * f, c.y / m * f + .16 * f, c.z / m * f + .16 * f);
    emis.quente.material.color.setRGB(6 * est.quente + .1, 4.1 * est.quente + .09, 2.3 * est.quente + .08); emis.led.material.color.copy(viva(2.6)); emis.neon.material.color.setRGB(c.x / m * 1.5 + .22, c.y / m * 1.5 + .22, c.z / m * 1.5 + .22); emis.teclado.material.color.copy(viva(1.5)); emis.geek.material.color.setRGB(.95, .03, .07);
    for (const h of halos) { if (h.userData.grupo === 'quente') { h.material.color.setRGB(1, .66, .34); h.material.opacity = h.userData.a * est.quente; } else if (h.userData.grupo === 'geek') h.material.color.setRGB(1, .25, .3); else { h.material.color.setRGB(c.x / m, c.y / m, c.z / m); } }
  };

  // ---- câmera
  const T0 = V(3.45, 2.55, 1.12); const orb = { az: -52, el: 21, azA: -52, elA: 21, zoom: 1, zoomA: 1 };
  let foco = null, dur = 1.25, larg = 1, alt = 1, intro = parado ? 1 : 0; const rato = { x: 0, y: 0, sx: 0, sy: 0 };
  const de = { p: V(0, 0, 0), a: V(0, 0, 0) }, tmp = V(0, 0, 0);
  const distBase = () => { const asp = larg / alt, vf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); return Math.max(3.3 / vf, (asp < 1 ? 2.85 : 4.95) / (vf * asp)); };
  const poseOrb = (p, a) => {
    const i = 1 - ease(intro), az = THREE.MathUtils.degToRad(orb.az - 22 * i), el = THREE.MathUtils.degToRad(orb.el + (larg / alt < 1 ? 9 : 0) + 12 * i), d = distBase() * orb.zoom * (1 + .28 * i); a.copy(T0); if (larg / alt < 1) { const lado = THREE.MathUtils.clamp((orb.az + 46) / 32, -1, 1) * 1.55; a.x += Math.sin(-az) * lado; a.y += Math.cos(az) * lado; a.z = 1.0; }
    p.set(Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)).multiplyScalar(d).add(a);
  };
  const poseFoco = (f, p, a) => { a.set(...f.alvo); tmp.set(...f.pos).sub(a); const vf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), asp = larg / alt; const d = Math.max(f.larg / 2 / (vf * asp), (f.alt || f.larg * .62) / 2 / vf) * 1.12; tmp.normalize(); const lado = V(-tmp.y, tmp.x, 0).normalize(); p.copy(a).addScaledVector(tmp, d).addScaledVector(lado, rato.sx * d * .05); p.z += rato.sy * d * .03; };
  const P1 = V(0, 0, 0), A1 = V(0, 0, 0), P2 = V(0, 0, 0), A2 = V(0, 0, 0); let troca = 1, desl = 0, deslA = 0, deslY = 0;
  function vaiPara(id) { const f = id && FOCOS[id]; if (f === foco) return Promise.resolve(); de.p.copy(camera.position); de.a.copy(A2); foco = f || null; troca = parado ? 1 : 0; pediu = true; return new Promise(r => setTimeout(r, parado ? 60 : dur * 1000 * .82)); }

  // ---- ponteiro
  const raio = new THREE.Raycaster(), pt = new THREE.Vector2(); let arr = null, sobre = null, moveu = 0; const dedos = new Map(); let pinca = 0;
  const acha = e => { const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); raio.setFromCamera(pt, camera); const h = raio.intersectObjects(alvos.concat(partes.base), false)[0]; return h && h.object.userData.id !== 'base' ? h.object.userData.id : null; };
  const pertoDe = e => { const r = canvas.getBoundingClientRect(); let m = null, md = 34; for (const id in MARCAS) { if (id === 'som') continue; const [x, y, v] = api.projeta(id); const d = Math.hypot(x - (e.clientX - r.left), y + 12 - (e.clientY - r.top)); if (v && d < md) { md = d; m = id; } } return m; };
  const setSobre = id => { if (id === sobre) return; sobre = id; canvas.style.cursor = id ? 'pointer' : 'grab'; aoPassar(id); pediu = true; };
  canvas.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); arr = { x: e.clientX, y: e.clientY, az: orb.azA, el: orb.elA }; moveu = 0; if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pinca = Math.hypot(a[0] - b[0], a[1] - b[1]) / (1 / orb.zoomA); } });
  let ult = 0;
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); rato.x = (e.clientX - r.left) / r.width * 2 - 1; rato.y = -(e.clientY - r.top) / r.height * 2 + 1; pediu = true;
    if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { const [a, b] = [...dedos.values()]; orb.zoomA = THREE.MathUtils.clamp(pinca / Math.hypot(a[0] - b[0], a[1] - b[1]), .55, 1.15); moveu = 99; return; }
    if (arr) { const dx = e.clientX - arr.x, dy = e.clientY - arr.y; moveu = Math.max(moveu, Math.hypot(dx, dy)); if (!foco && moveu > 5) { orb.azA = THREE.MathUtils.clamp(arr.az - dx * .16, -78, -14); orb.elA = THREE.MathUtils.clamp(arr.el + dy * .12, 8, 40); setSobre(null); canvas.style.cursor = 'grabbing'; } return; }
    if (e.pointerType === 'mouse' && e.timeStamp - ult > 40) { ult = e.timeStamp; setSobre(acha(e)); }
  });
  const solta = e => { dedos.delete(e.pointerId); if (arr && moveu < 7 && e.type === 'pointerup') { const id = (e.pointerType !== 'mouse' && !foco && pertoDe(e)) || acha(e); aoClicar(id); } arr = null; canvas.style.cursor = sobre ? 'pointer' : 'grab'; };
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta); canvas.addEventListener('pointerleave', () => setSobre(null));
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (!foco) { orb.zoomA = THREE.MathUtils.clamp(orb.zoomA * Math.exp(e.deltaY * .0009), .55, 1.15); pediu = true; } }, { passive: false });
  addEventListener('keydown', e => { if (foco || e.target.closest?.('input,textarea,dialog,[role=dialog]')) return; const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 3], ArrowDown: [0, -3] }[e.key]; if (d && document.activeElement === canvas) { orb.azA = THREE.MathUtils.clamp(orb.azA + d[0], -78, -14); orb.elA = THREE.MathUtils.clamp(orb.elA + d[1], 8, 40); pediu = true; e.preventDefault(); } });

  // ---- laço
  let ativoEm = 0; for (const n of ['pointerdown', 'pointermove']) addEventListener(n, () => { ativoEm = performance.now(); }, { passive: true });
  let pediu = true, ativo = true, antes = 0, escala = Math.min(devicePixelRatio || 1, movel ? 1.6 : 2), ms = 16, lento = 0, bulindo = null; const quadros = [];
  const tam = () => { larg = innerWidth; alt = innerHeight; renderer.setPixelRatio(escala); renderer.setSize(larg, alt, false); camera.aspect = larg / alt; camera.updateProjectionMatrix(); pediu = true; };
  addEventListener('resize', tam); tam(); if (larg < alt) orb.az = orb.azA = -44;
  function passoCena(t, dt) {
    G.t.value = t; const s = 1 - Math.exp(-dt * 7);
    orb.az += (orb.azA - orb.az) * s; orb.el += (orb.elA - orb.el) * s; orb.zoom += (orb.zoomA - orb.zoom) * s; rato.sx += (rato.x - rato.sx) * s * .5; rato.sy += (rato.y - rato.sy) * s * .5;
    if (intro < 1) intro = Math.min(1, intro + dt / 2.6); if (troca < 1) troca = Math.min(1, troca + dt / dur);
    if (foco) poseFoco(foco, P2, A2); else poseOrb(P2, A2);
    if (troca < 1) { const e = ease(troca); camera.position.lerpVectors(de.p, P2, e); A2.lerpVectors(de.a, A2, e); } else camera.position.copy(P2);
    camera.lookAt(A2); desl += (deslA - desl) * (parado ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(desl) > .5) camera.setViewOffset(larg, alt, desl, deslY * desl / (deslA || desl), larg, alt); else if (camera.view?.enabled) camera.clearViewOffset(); est.quente += (est.alvoQuente - est.quente) * (1 - Math.exp(-dt * 9)); est.corLed.lerp(est.corLedAlvo, 1 - Math.exp(-dt * 6)); aplicaLuz();
    for (const id in partes) for (const m of partes[id]) { const u = m.material.uniforms?.realce; if (u) { const a = id === sobre && !foco ? 1 : 0; u.value += (a - u.value) * (1 - Math.exp(-dt * 14)); } }
    if (bulindo) { bulindo.t += dt; const z = Math.max(0, 1 - bulindo.t / .7), y = Math.abs(Math.sin(bulindo.t * 11)) * .05 * z; for (const m of partes[bulindo.id]) m.position.z = y; if (z === 0) { for (const m of partes[bulindo.id]) m.position.z = 0; bulindo = null; } }
    { const a = nivelSom?.() || 0; nv += (a - nv) * (a > nv ? .5 : .12); const c = est.corLed, m = Math.max(c.x, c.y, c.z), f = .07 + nv * 1.7; luzSom.material.color.setRGB(c.x / m * f + .02, c.y / m * f + .02, c.z / m * f + .02); luzSom.scale.y = .25 + nv * .75; }
    cochilo(t); telas.passo(t, foco);
  }
  function quadro(agora) {
    requestAnimationFrame(quadro); if (!ativo || document.hidden) { antes = agora; return; }
    if (movel && agora - ativoEm > 4000 && agora - antes < 30) return; // parado no celular: metade dos quadros, menos bateria
    const dt = Math.min(.12, (agora - antes) / 1000 || .016); 
    if (agora - antes > 0) { quadros.push(agora - antes); if (quadros.length === 45) { const m = quadros.slice().sort((a, b) => a - b)[22]; quadros.length = 0; if (m > 26 && lento < 5 && agora - ativoEm < 4000) { lento++; if (comReflexo && lento === 2) { refl.material.uniforms.refl.value = 0; refl.onBeforeRender = () => {}; } escala = Math.max(.7, escala * .82); tam(); } } }
    antes = agora; passoCena(agora / 1000, dt); renderer.render(cena, camera); api.aoQuadro?.();
  }
  const api = {
    vaiPara, partes, camera,
    desloca(x, y = 0) { deslA = x; deslY = y; },
    ativo(v) { ativo = v; quadros.length = 0; },
    led(c) { est.corLedAlvo.copy(linear(c)); }, lampada() { est.alvoQuente = est.alvoQuente ? 0 : 1; return !!est.alvoQuente; },
    pula(id) { if (!parado && partes[id]) bulindo = { id, t: 0 }; }, destaca: setSobre, idioma: l => telas.idioma(l),
    projeta(id) { tmp.set(...MARCAS[id]).project(camera); return [(tmp.x + 1) / 2 * larg, (1 - tmp.y) / 2 * alt, tmp.z < 1 && Math.abs(tmp.x) < 1.02 && Math.abs(tmp.y) < 1.02]; },
    // usado nos testes: desenha um quadro exato, sem laço
    foto(t = 1, id = null) { intro = 1; troca = 1; desl = deslA; foco = id ? FOCOS[id] : null; orb.az = orb.azA; orb.el = orb.elA; orb.zoom = orb.zoomA; est.quente = est.alvoQuente; est.corLed.copy(est.corLedAlvo); passoCena(t, .016); renderer.render(cena, camera); },
    orb, info: () => renderer.info.render, comeca() { antes = performance.now(); requestAnimationFrame(quadro); }, refl: v => { if (refl) refl.material.uniforms.refl.value = v; },
  };
  renderer.compile(cena, camera); return api;
}
