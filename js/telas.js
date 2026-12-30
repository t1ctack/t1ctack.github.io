// O que aparece nas telas do cenário (monitores, notebook e TV), desenhado em canvas.
import { PORTFOLIO, UI } from './conteudo.js';
import { chao, desenha } from './sprites.js';
// trecho real do interpretador do GranInhA
const CODIGO = `// Four-stage fuzzy account lookup
export function findAccount(accounts, query) {
  if (!query || !accounts.length) return NONE

  const q = normalize(query)
  if (!q) return NONE

  const data = accounts.map(a => ({
    a,
    nameN: normalize(a.name),
    typeN: normalize(TYPE_LABELS[a.type] ?? ''),
  }))

  // Stage 1: exact
  const exact = data.filter(({ nameN, typeN }) =>
    nameN === q || typeN === q)
  if (exact.length === 1) return hit(exact[0].a)
  if (exact.length > 1) return multi(exact.map(x => x.a))

  // Stage 2: containment
  const contains = data.filter(({ nameN, typeN }) =>
    nameN.includes(q) || q.includes(nameN) ||
    (typeN && (typeN.includes(q) || q.includes(typeN)))
  )`.split('\n');
const PAL = { com: '#7d8794', kw: '#f08a6b', str: '#a8c97f', fn: '#7fc4d6', num: '#f5a64d', pad: '#e9e2d4' };
const RE = /(\/\/.*)|('[^']*')|\b(export|function|if|return|const)\b|\b([a-zA-Z]+)(?=\()|\b(\d+|NONE)\b/g;
function linhaCodigo(c, l, x, y, max) { let p = 0, u = 0; const lg = c.measureText('0').width; const t = (s, cor) => { const r = s.slice(0, Math.max(0, max - u)); if (r) { c.fillStyle = cor; c.fillText(r, x + u * lg, y); } u += s.length; }; for (const m of l.matchAll(RE)) { t(l.slice(p, m.index), PAL.pad); t(m[0], m[1] ? PAL.com : m[2] ? PAL.str : m[3] ? PAL.kw : m[4] ? PAL.fn : PAL.num); p = m.index + m[0].length; } t(l.slice(p), PAL.pad); }

const foto = n => { const i = new Image(); i.src = `assets/${n}.webp`; return i; }, FICHAS = ['rushbug', 'xeque', 'ben'].map(n => foto('console-' + n)), rosto = foto('luis-avatar');

export function criaTelas(THREE) {
  let lang = 'pt'; const lista = {};
  const nova = (n, w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; lista[n] = { cv, c: cv.getContext('2d'), tex, ult: -9 }; };
  nova('tela_main', 1280, 720); nova('tela_esq', 1024, 577); nova('tela_note', 960, 600); nova('tela_tv', 1024, 576); nova('tela_cel', 330, 700);
  const F = (c, p, s, exp) => { c.font = `${p} ${s}px Archivo, sans-serif`; c.fontStretch = exp ? 'expanded' : 'normal'; };
  const quebra = (c, t, w) => { const o = []; let l = ''; for (const p of t.split(' ')) { if (c.measureText(l + p).width > w) { o.push(l.trim()); l = ''; } l += p + ' '; } o.push(l.trim()); return o; };
  const des = {
    tela_main(c, t) {
      const P = PORTFOLIO[lang]; c.fillStyle = '#13161b'; c.fillRect(0, 0, 1280, 720); c.fillStyle = '#0d0f13'; c.fillRect(0, 0, 268, 720);
      c.textBaseline = 'alphabetic'; F(c, 800, 30, 1); c.fillStyle = '#f1ebe0'; c.fillText('Luis Felipe', 36, 74); F(c, 500, 23);
      Object.values(P.secoes).forEach((s, i) => { if (!i) { c.fillStyle = '#f5a64d'; c.fillRect(0, 130, 5, 46); } c.fillStyle = i ? '#a59f94' : '#f1ebe0'; c.fillText(s, 36, 161 + i * 54); });
      c.fillStyle = '#f1ebe0'; F(c, 900, 104, 1); const [a, b] = lang === 'pt' ? ['Da ideia', 'ao deploy'] : ['From idea', 'to deploy']; c.fillText(a, 322, 190); c.fillStyle = '#f5a64d'; c.fillText(b, 322, 298); const w = c.measureText(b).width; if (Math.floor(t * 1.6) % 2) { c.fillStyle = '#f1ebe0'; c.fillRect(322 + w + 14, 220, 12, 82); }
      F(c, 450, 27); c.fillStyle = '#cfc8bb'; quebra(c, P.sobre.texto[0], 830).slice(0, 4).forEach((l, i) => c.fillText(l, 326, 378 + i * 39));
      P.sobre.fatos.slice(0, 3).forEach(([k, v], i) => { const x = 326 + i * 300; c.fillStyle = '#2b3038'; c.fillRect(x, 566, 270, 2); F(c, 500, 19); c.fillStyle = '#928b7f'; c.fillText(k, x, 600); F(c, 650, 21); c.fillStyle = '#f1ebe0'; quebra(c, v.split(',').slice(0, 2).join(','), 262).slice(0, 3).forEach((l, j) => c.fillText(l, x, 632 + j * 27)); });
    },
    tela_esq(c, t) {
      c.fillStyle = '#11141a'; c.fillRect(0, 0, 1024, 577); c.fillStyle = '#0b0d11'; c.fillRect(0, 0, 1024, 40); c.fillStyle = '#171b22'; c.fillRect(0, 0, 208, 40); F(c, 500, 18); c.fillStyle = '#e9e2d4'; c.textBaseline = 'alphabetic'; c.fillText('chatParser.js', 24, 26);
      c.font = '19px "JetBrains Mono", monospace'; const tot = CODIGO.reduce((s, l) => s + l.length + 1, 0), n = Math.min(tot, (t * 26) % (tot + 160)); let r = n, atual = 0, col = 0; const lh = 25.5; let ate = 0; for (let i = 0; i < CODIGO.length; i++) { if (r > CODIGO[i].length) { r -= CODIGO[i].length + 1; } else { atual = i; col = Math.max(0, r); break; } ate = i; atual = i; col = CODIGO[i].length; }
      const sob = Math.max(0, atual - 19); for (let i = sob; i <= atual; i++) { const y = 72 + (i - sob) * lh; if (i === atual) { c.fillStyle = '#1a1f27'; c.fillRect(0, y - 19, 1024, lh); } c.fillStyle = '#4c5563'; c.fillText(String(i + 1).padStart(2), 16, y); linhaCodigo(c, CODIGO[i], 62, y, i === atual ? Math.floor(col) : 999); if (i === atual && Math.floor(t * 2) % 2) { c.fillStyle = '#f5a64d'; c.fillRect(62 + Math.floor(col) * c.measureText('0').width, y - 16, 10, 21); } }
    },
    tela_note(c, t) {
      c.fillStyle = '#ece5d8'; c.fillRect(0, 0, 960, 600); c.fillStyle = '#1b1814'; c.fillRect(0, 0, 960, 58); F(c, 600, 24); c.textBaseline = 'alphabetic'; c.fillStyle = '#ece5d8'; c.fillText(UI[lang].contato, 34, 38); c.fillStyle = '#1b1814'; F(c, 900, 76, 1); const T = PORTFOLIO[lang].contato.titulo.split(' '); c.fillText(T.slice(0, -1).join(' '), 60, 200); c.fillText(T.at(-1), 60, 284);
      F(c, 600, 30); c.fillStyle = '#a6262c'; c.fillText('LinkedIn', 62, 372); c.fillText('GitHub', 262, 372); c.fillText('E-mail', 432, 372); c.fillStyle = '#1b1814'; c.beginPath(); c.roundRect(60, 430, 340, 74, 8); c.fill(); c.fillStyle = '#ece5d8'; F(c, 650, 28); c.fillText(lang === 'pt' ? 'Escrever agora' : 'Write now', 118, 477);
    },
    tela_cel(c) {
      const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#26364a'); g.addColorStop(1, '#0c0f15'); c.fillStyle = g; c.fillRect(0, 0, 330, 700); const h = new Date(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#f1ebe0';
      F(c, 800, 92); c.fillText(h.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), 165, 190); F(c, 500, 25); c.fillText(h.toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-US', { day: 'numeric', month: 'long' }), 165, 232);
      c.fillStyle = 'rgba(241,235,224,.16)'; c.beginPath(); c.roundRect(24, 420, 282, 104, 20); c.fill(); c.textAlign = 'left'; c.fillStyle = '#f5a64d'; F(c, 700, 24); c.fillText(lang === 'pt' ? 'Alarme' : 'Alarm', 46, 462); c.fillStyle = '#f1ebe0'; F(c, 500, 23); c.fillText(lang === 'pt' ? 'Soneca, mais 5 min' : 'Snoozed, 5 more min', 46, 498);
    },
    // A home do videogame, trocando sozinha entre os três jogos. O clique abre a home de verdade (js/console.js).
    tela_tv(c, t) {
      const vez = Math.floor(t / 6) % 3, capa = FICHAS[vez], W = 1024, H = 576, L = 52; c.fillStyle = '#0a0c12'; c.fillRect(0, 0, W, H); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      if (vez < 2) { if (capa.naturalWidth) { const z = 1.02 + (t % 6) * .012, w = W * z, h = H * z; c.drawImage(capa, (W - w) / 2 + 60, (H - h) / 2 - 10, w, h); } }
      else { c.imageSmoothingEnabled = false; if (chao.naturalWidth) c.drawImage(chao, 0, 96, W, H, 0, 0, W, H); const x = 520 + ((t % 6) * 90); desenha(c, 'player_andando_d', t * 6, x, 210, 136); for (let i = 0; i < 2; i++) desenha(c, i ? 'enemy_shooter_d' : 'enemy_d', t * 6 + i, x - 170 - i * 120, 214 + i * 14, 128); desenha(c, 'bullet', t * 9, x - 50 - ((t * 1.6) % 1) * 110, 210, 110, Math.PI); c.imageSmoothingEnabled = true; }
      let g = c.createLinearGradient(0, 0, 720, 0); g.addColorStop(0, 'rgba(7,9,13,.86)'); g.addColorStop(1, 'rgba(7,9,13,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); g = c.createLinearGradient(0, H, 0, 190); g.addColorStop(0, 'rgba(7,9,13,.92)'); g.addColorStop(1, 'rgba(7,9,13,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (rosto.naturalWidth) { c.save(); c.beginPath(); c.arc(L + 28, 58, 28, 0, 7); c.clip(); c.drawImage(rosto, L, 30, 56, 56); c.restore(); } c.fillStyle = '#f1ebe0'; F(c, 700, 28); c.fillText('t1ctack', L + 72, 68); c.textAlign = 'right'; c.fillText(new Date().toLocaleTimeString(lang === 'pt' ? 'pt-BR' : 'en-US', { hour: '2-digit', minute: '2-digit' }), W - L, 68); c.textAlign = 'left';
      F(c, 900, 86, 1); c.fillStyle = '#fff'; [['Rush', 'Bug'], ['Xeque', 'Brutal'], ["Ben's", 'Game']][vez].forEach((l, i) => c.fillText(l, L - 4, 206 + i * 82));
      let x = L; FICHAS.forEach((im, i) => { const h = i === vez ? 178 : 140, w = h * 1.6, y = 530 - h; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 14); c.clip(); c.fillStyle = '#171b22'; c.fillRect(x, y, w, h); if (im.naturalWidth) { const k = im.naturalHeight * 1.6; c.drawImage(im, (im.naturalWidth - k) / 2, 0, k, im.naturalHeight, x, y, w, h); } c.restore(); if (i === vez) { c.strokeStyle = '#f5a64d'; c.lineWidth = 7; c.beginPath(); c.roundRect(x - 7, y - 7, w + 14, h + 14, 19); c.stroke(); } x += w + 28; });
    },
  };
  const fps = { tela_main: 1.7, tela_esq: 12, tela_note: 0, tela_tv: 14, tela_cel: .1 };
  const pinta = (n, t) => { const l = lista[n]; l.ult = t; des[n](l.c, t); l.tex.needsUpdate = true; };
  let forca = true;
  document.fonts?.ready.then(() => { forca = true; });
  return { lista, idioma(l) { lang = l; forca = true; }, passo(t) { for (const n in lista) if (forca || (fps[n] && t - lista[n].ult > 1 / fps[n])) pinta(n, t); if (forca && folhaPronta()) forca = false; } };
}
const folhaPronta = () => chao.complete && rosto.complete && FICHAS.every(f => f.complete);
