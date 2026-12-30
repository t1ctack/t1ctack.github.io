// A home do videogame da TV: escolhe o jogo com mouse, toque, teclado ou um controle de verdade.
import { UI, CONSOLE, PROJETOS } from './conteudo.js';

// Só jogos: os apps moram nos objetos da sala. Jogo novo entra aqui e em PROJETOS, com uma arte 16:9 em assets/.
const FUNDO = { rushbug: 'assets/console-rushbug.webp', xeque: 'assets/console-xeque.webp', bensgame: 'assets/console-ben.webp' };
const itens = Object.keys(FUNDO).map(id => PROJETOS.find(p => p.id === id));
const fora = 'target="_blank" rel="noopener"';
let atual = 0; // o console lembra em que jogo você parou

export function htmlConsole(lang, botoes) {
  const t = CONSOLE[lang];
  return `<h2 class="so-leitor" id="painel-titulo">${UI[lang].jogos}</h2>
  <div class="cs-fundo" aria-hidden="true">${itens.map(p => `<div data-id="${p.id}"><img src="${FUNDO[p.id]}" alt=""></div>`).join('')}</div>
  <header class="cs-topo"><img src="assets/luis-avatar.webp" alt="" width="46" height="46"><p><strong>t1ctack</strong><span>${t.conta}</span></p><time></time>${botoes}</header>
  <section class="cs-info" aria-live="polite"></section>
  <div class="cs-fichas" role="group" aria-label="${UI[lang].jogos}">${itens.map((p, i) => `<button type="button" class="ficha" data-i="${i}" data-id="${p.id}"><img src="${FUNDO[p.id]}" alt=""><b>${p.nome}</b></button>`).join('')}</div>
  <p class="cs-dica">${t.dica}</p>`;
}

export function ligaConsole(p, { lang, parado, abre, fecha }) {
  const t = CONSOLE[lang], $ = s => p.querySelector(s), $$ = s => [...p.querySelectorAll(s)], fichas = $$('.ficha'); let saindo = false, soMostra = false;
  const infoHtml = q => `<p class="cs-tipo">${q[lang].status}</p><h3>${q.nome}</h3><p class="cs-resumo">${q[lang].resumo}</p><p class="cs-tec">${q.tec.join(', ')}</p><div class="botoes"><button type="button" class="bt cheio" data-lanca>${t.jogar}</button>${q.link ? `<a class="bt" href="${q.link}" ${fora}>${UI[lang].site}</a>` : ''}<a class="bt" href="${q.codigo}" ${fora}>${UI[lang].codigo}</a></div>`;
  const escolhe = (i, forca) => {
    if (saindo || (i === atual && !forca)) return; atual = i;
    fichas.forEach((f, j) => f.classList.toggle('sel', j === i)); $$('.cs-fundo > div').forEach((d, j) => d.classList.toggle('sel', j === i));
    const s = $('.cs-info'); s.innerHTML = infoHtml(itens[i]); if (!parado) { s.classList.remove('entra'); void s.offsetWidth; s.classList.add('entra'); }
    const l = $('.cs-fichas'), f = fichas[i]; if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: f.offsetLeft - l.offsetLeft - 20, behavior: parado || forca ? 'auto' : 'smooth' });
  };
  const lanca = () => { if (saindo) return; saindo = true; p.classList.add('abrindo'); setTimeout(() => abre(itens[atual].painel), parado ? 0 : 340); };
  fichas.forEach((f, i) => {
    f.onpointerenter = e => { if (e.pointerType === 'mouse') escolhe(i); };
    // no toque, o primeiro toque mostra o jogo e o segundo abre
    f.onpointerdown = e => { soMostra = e.pointerType !== 'mouse' && i !== atual; };
    f.onfocus = () => escolhe(i);
    f.onclick = () => { if (soMostra) { soMostra = false; escolhe(i); return; } escolhe(i); lanca(); };
  });
  $('.cs-info').onclick = e => { if (e.target.closest('[data-lanca]')) lanca(); };
  // setas e controle andam por fileiras: topo, botões e jogos
  const fileiras = () => [$$('.cs-topo button'), $$('.cs-info .bt'), fichas].map(l => l.filter(x => x.offsetParent)).filter(l => l.length);
  const anda = (dx, dy) => {
    const L = fileiras(), a = document.activeElement; let y = L.findIndex(l => l.includes(a)); if (y < 0) return fichas[atual].focus();
    if (dx) { const l = L[y], x = l.indexOf(a) + dx; l[Math.max(0, Math.min(l.length - 1, x))].focus(); return; }
    y = Math.max(0, Math.min(L.length - 1, y + dy)); const l = L[y]; if (l.includes(a)) return; if (l === L.find(k => k.includes(fichas[0]))) return fichas[atual].focus();
    const cx = a.getBoundingClientRect(), m = cx.left + cx.width / 2; l.reduce((r, e) => { const b = e.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - m); return d < r[0] ? [d, e] : r; }, [1e9, l[0]])[1].focus();
  };
  const tecla = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); anda(...d); } };
  p.addEventListener('keydown', tecla);
  const relogio = () => { const h = new Date(); $('time').textContent = h.toLocaleTimeString(lang === 'pt' ? 'pt-BR' : 'en-US', { hour: '2-digit', minute: '2-digit' }); }; relogio(); const tic = setInterval(relogio, 5000);
  let quadro = 0, antes = '', rep = 0, armado = false;
  const controle = agora => {
    quadro = requestAnimationFrame(controle); const c = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!c) return;
    const b = i => c.buttons[i]?.pressed, x = c.axes[0] || 0, y = c.axes[1] || 0, k = b(0) ? 'A' : b(1) ? 'B' : b(14) || x < -.6 ? 'e' : b(15) || x > .6 ? 'd' : b(12) || y < -.6 ? 'c' : b(13) || y > .6 ? 'b' : '';
    if (!armado) { if (!k) armado = true; return; } // solta tudo antes de valer, para não repetir o botão que abriu a tela
    if (k === antes && !(k && 'edcb'.includes(k) && agora > rep)) return; rep = agora + (k === antes ? 150 : 420); antes = k;
    if (k === 'A') document.activeElement?.click?.(); else if (k === 'B') fecha(); else if (k) anda(...{ e: [-1, 0], d: [1, 0], c: [0, -1], b: [0, 1] }[k]);
  };
  quadro = requestAnimationFrame(controle); escolhe(atual, true); fichas[atual].focus({ preventScroll: true });
  return () => { saindo = true; clearInterval(tic); cancelAnimationFrame(quadro); p.removeEventListener('keydown', tecla); };
}
