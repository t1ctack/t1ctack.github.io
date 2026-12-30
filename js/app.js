import { UI, PORTFOLIO, PROJETOS, OUTROS, STACK, IA, EU, CHAT, JOGO, LINKS } from './conteudo.js';
import { CV, PDF, htmlCurriculo, nomeHab } from './curriculo.js';
import { som } from './som.js';
import { htmlConsole, ligaConsole } from './console.js';
import { criaCena, LEDS, MARCAS } from './cena.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const guarda = { le(k) { try { return localStorage.getItem(k); } catch { return null; } }, poe(k, v) { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } } };
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches, toque = matchMedia('(pointer: coarse)').matches, movel = toque && Math.min(screen.width, screen.height) < 820;
let lang = guarda.le('idioma') || (/^pt/i.test(navigator.language) ? 'pt' : 'en'), cena = null, aberto = null, limpa = null, volta = null, secao = 'sobre';
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const fora = 'target="_blank" rel="noopener"';
const NOTA = '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>';
const icoSom = on => `<svg viewBox="0 0 24 24" aria-hidden="true">${NOTA}${on ? '' : '<path d="M3 3l18 18"/>'}</svg>`;
const btSom = () => `<button class="fecha" data-som aria-pressed="${som.ligado}" aria-label="${UI[lang][som.ligado ? 'tiraSom' : 'ligaSom']}">${icoSom(som.ligado)}</button>`;
const pintaSom = () => $$('[data-som]').forEach(b => { b.setAttribute('aria-pressed', som.ligado); b.setAttribute('aria-label', UI[lang][som.ligado ? 'tiraSom' : 'ligaSom']); b.title = b.getAttribute('aria-label'); b.innerHTML = icoSom(som.ligado) + (b.id === 'som' ? `<span>${UI[lang].som}</span>` : ''); });
const fechar = () => btSom() + `<button class="fecha" data-fecha aria-label="${UI[lang].fechar}">${X}</button>`;
const nomeTec = { en: { 'HTML e CSS': 'HTML and CSS' } }, tec = l => l.map(t => nomeTec[lang]?.[t] || t).join(', ');

// ---------- painéis ----------
const secoes = {
  sobre() { const P = PORTFOLIO[lang].sobre; return `<h2 class="tit" id="painel-titulo">${P.titulo}</h2>${P.texto.map(t => `<p class="lead">${t}</p>`).join('')}<dl class="fatos">${P.fatos.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="botoes"><button class="bt cheio" data-vai="projetos">${PORTFOLIO[lang].secoes.projetos}</button><button class="bt" data-painel="curriculo">${UI[lang].curriculo}</button><button class="bt" data-vai="contato">${PORTFOLIO[lang].secoes.contato}</button></div>`; },
  experiencia() { const P = PORTFOLIO[lang].experiencia; return `<h2 class="tit" id="painel-titulo">${P.titulo}</h2><p class="cargo"><strong>${P.cargo}</strong><span>${P.area}</span><span class="estado">${P.atual}</span></p><p class="lead">${P.intro}</p><ol class="fluxo">${P.etapas.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol><dl class="pontos">${P.extras.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="negocio"><h3 class="sub">${P.negocio}</h3><p>${P.negocioTexto}</p><ul class="temas">${P.temas.map(t => `<li>${t}</li>`).join('')}</ul></div>`; },
  projetos() {
    const P = PORTFOLIO[lang].projetos, u = UI[lang];
    return `<h2 class="tit" id="painel-titulo">${P.titulo}</h2><div class="projs">${PROJETOS.map(p => `<article class="proj"><button class="capa" data-painel="${p.painel}" aria-label="${u.detalhes}: ${p.nome}"><img src="${p.capa || p.fotos[0]}" alt="" loading="lazy"></button><div><span class="estado">${p[lang].status}</span><h3>${p.nome}</h3><p>${p[lang].resumo}</p><p class="tec">${tec(p.tec)}</p><div class="botoes"><button class="bt cheio" data-painel="${p.painel}">${JOGOS.includes(p.painel) ? u.jogar : u.detalhes}</button>${p.link ? `<a class="bt" href="${p.link}" ${fora}>${JOGOS.includes(p.painel) ? u.site : u.abrir}</a>` : ''}${p.codigo ? `<a class="bt" href="${p.codigo}" ${fora}>${u.codigo}</a>` : ''}</div></div></article>`).join('')}</div><div class="negocio"><h3 class="sub">${P.mais}</h3><ul class="outros">${OUTROS.map(o => `<li>${o.url ? `<a href="${o.url}" ${fora}>` : '<div>'}<strong>${o.nome}</strong><span>${o.tec}</span><em>${o[lang]}</em>${o.url ? '</a>' : '</div>'}</li>`).join('')}</ul></div>`;
  },
  stack() { const P = PORTFOLIO[lang].stack; return `<h2 class="tit" id="painel-titulo">${P.titulo}</h2><p class="lead">${P.intro}</p><div class="stack">${STACK.map(g => `<section><h3>${g[lang]}</h3><ul>${g.itens.map(([n, o]) => `<li><strong>${lang === 'en' ? n.replace(' e ', ' and ') : n}</strong><span>${typeof o === 'string' ? o : o[lang]}</span></li>`).join('')}</ul></section>`).join('')}</div>`; },
  contato() { const P = PORTFOLIO[lang].contato; return `<h2 class="tit" id="painel-titulo">${P.titulo}</h2><p class="lead">${P.texto}</p><div class="botoes"><a class="bt cheio" href="mailto:${LINKS.email}">${lang === 'pt' ? 'Escrever e-mail' : 'Send an email'}</a><button class="bt" data-copia>${UI[lang].copiar}</button></div><ul class="canais"><li><a href="mailto:${LINKS.email}"><strong>E-mail</strong><span>${LINKS.email}</span></a></li><li><a href="${LINKS.linkedin}" ${fora}><strong>LinkedIn</strong><span>linkedin.com/in/luisfelipe2007</span></a></li><li><a href="${LINKS.github}" ${fora}><strong>GitHub</strong><span>github.com/t1ctack</span></a></li></ul>`; },
};
const projeto = (id, extra = '') => { const p = PROJETOS.find(q => q.id === id), t = p[lang], u = UI[lang]; return `<div class="cab"><span class="estado">${t.status}</span>${fechar()}</div><div class="rola"><div class="pilha"><h2 class="tit" id="painel-titulo">${p.nome}</h2><p class="lead">${t.resumo}</p><div class="botoes">${p.link ? `<a class="bt cheio" href="${p.link}" ${fora}>${u.abrir}</a>` : ''}<a class="bt" href="${p.codigo}" ${fora}>${u.codigo}</a></div></div>${extra}<div class="fotos">${p.fotos.map(f => `<img src="${f}" alt="${p.nome}" loading="lazy">`).join('')}</div><dl class="pontos">${t.pontos.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="nota">${t.nota}</p><p class="tec">${tec(p.tec)}</p></div>`; };

const JOGOS = ['rushbug', 'xadrez', 'jogo']; // painéis que ligam um jogo
const XEQUE = 'https://t1ctack.github.io/xadrez-csharp/';
const dentro = location.origin === new URL(XEQUE).origin; // fora do site (na prévia do Claude, por exemplo) o iframe é bloqueado: vira um link
const molduraFora = (capa, url, nome) => `<div class="la-fora"><img src="${capa}" alt=""><p>${UI[lang].xadrezFora}</p><a class="bt cheio" href="${url}" ${fora}>${nome}</a></div>`;
const calaTrilha = () => { const tocava = som.ligado; if (tocava) som.muda(false); return () => { if (tocava) som.muda(true); }; }; // o jogo tem a própria trilha
const PAINEIS = {
  portfolio: { tipo: 'janela', html() { const S = PORTFOLIO[lang].secoes; return `<div class="pf"><nav aria-label="${UI[lang].portfolio}"><strong>Luis Felipe</strong>${Object.entries(S).map(([k, v]) => `<button data-vai="${k}">${v}</button>`).join('')}<div class="redes"><a href="${LINKS.linkedin}" ${fora}>LinkedIn</a><a href="${LINKS.github}" ${fora}>GitHub</a><a href="mailto:${LINKS.email}">E-mail</a></div></nav><div class="corpo"><div class="cab">${fechar()}</div><div class="rola"><div class="pilha" id="secao"></div></div></div></div>`; }, liga(p) { vaiSecao(p, secao); } },
  bereanos: { tipo: 'lado', html: () => projeto('bereanos') },
  graninha: { tipo: 'lado', html: () => projeto('graninha', chatHtml()), liga: p => ligaChat(p) },
  sobremim: { tipo: 'lado', html() { const t = EU[lang]; return `<div class="cab"><span></span>${fechar()}</div><div class="rola"><div class="pilha"><h2 class="tit" id="painel-titulo">${t.titulo}</h2><p class="lead">${t.intro}</p></div><dl class="fatos">${t.fatos().map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><dl class="pontos">${t.itens.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="botoes"><button class="bt cheio" data-painel="jogos">${t.jogo}</button><button class="bt" data-painel="bereanos">${t.app}</button><button class="bt" data-painel="curriculo">${UI[lang].curriculo}</button></div></div>`; } },
  ia: { tipo: 'lado', html() { const t = IA[lang]; return `<div class="cab"><span></span>${fechar()}</div><div class="rola"><div class="pilha"><h2 class="tit" id="painel-titulo">${t.titulo}</h2><p class="lead">${t.intro}</p></div><ul class="ias">${t.itens.map(([a, b, c]) => `<li><h3>${a}<span>${b}</span></h3><p>${c}</p></li>`).join('')}</ul><div class="destaque"><h3 class="sub">${t.extraTitulo}</h3><p>${t.extra}</p><button class="bt" data-painel="graninha">${t.extraBotao}</button></div><p class="nota">${t.fim}</p></div>`; } },
  curriculo: { tipo: 'janela', html() { const u = CV[lang].ui; return `<div class="cvp"><div class="cvp-b"><div class="cvp-t"><strong>${u.titulo}</strong><a class="bt cheio" href="${PDF[lang]}" download ${fora}>${u.baixar}</a><a class="bt" href="${PDF[lang === 'pt' ? 'en' : 'pt']}" download ${fora}>${u.outro}</a>${fechar()}</div><div class="cvp-f" role="group" aria-label="${u.dica}"><button type="button" data-foco="-1" aria-pressed="true">${u.tudo}</button>${u.focos.map(([n], i) => `<button type="button" data-foco="${i}" aria-pressed="false">${nomeHab(n, lang)}</button>`).join('')}</div><p class="cvp-d" aria-live="polite">${u.dica}</p></div><div class="rola">${htmlCurriculo(lang, true)}</div></div>`; }, liga: p => ligaCurriculo(p) },
  // A TV liga o videogame. O xadrez mora no repositório xadrez-csharp e roda aqui dentro de um iframe.
  jogos: { tipo: 'console', html: () => htmlConsole(lang, fechar()), liga: p => ligaConsole(p, { lang, parado, abre: vaiPainel, fecha }) },
  xadrez: { tipo: 'janela xadrez', html() { const p = PROJETOS.find(q => q.id === 'xeque'), u = UI[lang]; return `<div class="cab"><h2 class="sub" id="painel-titulo">${p.nome}</h2><div class="acoes"><button class="bt" data-painel="jogos">${u.outroJogo}</button><a class="bt" href="${p.codigo}" ${fora}>${u.codigo}</a>${fechar()}</div></div>${dentro ? `<iframe src="${XEQUE}${lang === 'en' ? '?l=en' : ''}" title="${p.nome}" allow="autoplay; fullscreen"></iframe>` : molduraFora('assets/console-xeque.webp', XEQUE + (lang === 'en' ? '?l=en' : ''), u.abreXadrez)}`; }, liga(p) { const f = $('iframe', p); if (!f) return; const volta = calaTrilha(); f.onload = () => { f.focus(); try { const w = f.contentWindow; w.addEventListener('keydown', e => { if (e.key === 'Escape' && !w.document.querySelector('.janela')) fecha(); }); } catch { /* fora do domínio, o Esc fica com o jogo */ } }; return volta; } },
  // O Rush Bug mora em outro endereço: a página não enxerga dentro dele, então o Esc fica com o jogo e quem fecha é o botão.
  rushbug: { tipo: 'janela xadrez', html() { const p = PROJETOS.find(q => q.id === 'rushbug'), u = UI[lang]; return `<div class="cab"><h2 class="sub" id="painel-titulo">${p.nome}</h2><div class="acoes"><button class="bt" data-painel="jogos">${u.outroJogo}</button><a class="bt" href="${p.link}" ${fora}>${u.site}</a>${fechar()}</div></div>${dentro ? `<iframe src="${p.link}" title="${p.nome}" allow="autoplay; fullscreen; gamepad; screen-wake-lock"></iframe>` : molduraFora('assets/console-rushbug.webp', p.link, u.site)}`; }, liga(p) { const f = $('iframe', p); if (!f) return; f.onload = () => f.focus(); return calaTrilha(); } },
  jogo: { tipo: 'jogo', html() { const p = PROJETOS.find(q => q.id === 'bensgame'); return `<div class="cab"><h2 class="sub" id="painel-titulo">Ben's Game</h2><div class="acoes"><button class="bt" data-painel="jogos">${UI[lang].outroJogo}</button><a class="bt" href="${p.codigo}" ${fora}>${UI[lang].codigo}</a>${fechar()}</div></div><canvas tabindex="0" aria-label="Ben's Game"></canvas>`; }, liga(p) { let g, saiu = false; import('./jogo.js').then(({ Jogo }) => { if (saiu) return; const c = $('canvas', p); g = new Jogo(c, () => JOGO[lang], toque); window.__jogo = g; g.roda(); c.focus({ preventScroll: true }); }); return () => { saiu = true; g?.destroi(); }; } },
};
function vaiSecao(p, k) { secao = k; $$('nav [data-vai]', p).forEach(b => b.dataset.vai === k ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); $('#secao', p).innerHTML = secoes[k](); $('.rola', p).scrollTop = 0; $('nav [aria-current]', p)?.scrollIntoView({ block: 'nearest', inline: 'center' }); if (aberto?.nome === 'portfolio') endereco(k === 'sobre' ? 'portfolio' : k); }

function pintaPainel(nome) { const d = PAINEIS[nome], p = $('#painel'); limpa?.(); p.className = d.tipo; p.innerHTML = d.html(); limpa = d.liga?.(p) || null; }
const endereco = h => { try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch { /* prévia */ } };
function mostra(nome, objeto) {
  som.abaixa(true); const p = $('#painel'), d = PAINEIS[nome]; if (!aberto) volta = document.activeElement; aberto = { nome, objeto };
  p.hidden = false; $('#veu').hidden = d.tipo === 'lado'; pintaPainel(nome); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; $('#voltar').hidden = true;
  if (d.tipo === 'lado') { const lp = p.offsetWidth; if (lp < innerWidth * .9) cena?.desloca(lp / 2); else cena?.desloca(.6, innerHeight * .34); } else cena?.desloca(0);
  cena?.ativo(d.tipo === 'lado'); if (![...JOGOS, 'jogos'].includes(nome)) $('[data-fecha]', p)?.focus({ preventScroll: true }); if (nome !== 'portfolio') endereco(nome); document.body.classList.add('foco');
}
const OBJ = { eu: ['sobremim'], pc: ['portfolio', 'sobre'], notebook: ['portfolio', 'contato'], tv: ['jogos'], porco: ['graninha'], ovelha: ['bereanos'], robo: ['ia'], quadro_curriculo: ['curriculo'] }, DE = { sobremim: 'eu', curriculo: 'quadro_curriculo', portfolio: 'pc', jogos: 'tv', rushbug: 'tv', xadrez: 'tv', jogo: 'tv', graninha: 'porco', bereanos: 'ovelha', ia: 'robo' };
const vaiPainel = n => { if (PAINEIS[n].tipo === 'lado') cena?.vaiPara(DE[n]); mostra(n, DE[n]); };
let vez = 0;
async function abre(id) {
  if (!id || aberto) return; cena?.destaca(null);
  if (id === 'gato') { cena.pula('gato'); return fala(UI[lang].gato[vez++ % 4]); }
  if (id === 'lampada') return alternaLuz();
  if (id === 'som') { cena.pula('som'); return trocaSom(); }
  document.body.classList.add('foco'); const eu = ++vez0; $('#voltar').hidden = false;
  if (OBJ[id]) { const [n, s] = OBJ[id]; if (s) secao = s; const lado = PAINEIS[n].tipo === 'lado'; if (lado) { if (id !== 'eu') cena.pula(id); cena.vaiPara(id); if (!parado) await new Promise(r => setTimeout(r, 420)); } else await cena.vaiPara(id); if (eu === vez0) mostra(n, id); }
  else { await cena.vaiPara(id); if (eu === vez0) fala(UI[lang].legenda[id], 0); }
}
let vez0 = 0;
function fecha() {
  vez0++; if (aberto) { limpa?.(); limpa = null; $('#painel').hidden = true; $('#painel').innerHTML = ''; $('#veu').hidden = true; aberto = null; }
  som.abaixa(false); document.body.classList.remove('foco'); $('#voltar').hidden = true; calaFala(); endereco(''); if (cena) { cena.ativo(true); cena.desloca(0); cena.vaiPara(null); } else return mostra('portfolio'); volta?.focus?.({ preventScroll: true });
}
let tf; const calaFala = () => { clearTimeout(tf); $('#legenda').classList.remove('viva'); };
function fala(t, ms = 2600) { const l = $('#legenda'); l.textContent = t; l.classList.add('viva'); clearTimeout(tf); if (ms) tf = setTimeout(calaFala, ms); }
const trocaSom = v => { guarda.poe('som', (v ?? !som.ligado) ? 'sim' : 'nao'); return som.muda(v); };
function alternaLuz() { const on = cena.lampada(); $('#lampada').setAttribute('aria-pressed', on); }

// ---------- currículo: escolher uma vaga ou habilidade acende as provas ----------
function ligaCurriculo(p) {
  const u = CV[lang].ui, cv = $('.cv', p), d = $('.cvp-d', p), sel = new Set(); let foco = -1;
  const pinta = rotulo => {
    const l = $$('[data-t]', cv); let n = 0; cv.classList.toggle('filtra', sel.size > 0);
    l.forEach(e => { const ok = e.dataset.t.split('|').some(t => sel.has(t)); e.classList.toggle('prova', ok && sel.size > 0); n += ok; });
    $$('[data-hab]', cv).forEach(b => b.setAttribute('aria-pressed', sel.has(b.dataset.hab))); $$('[data-foco]', p).forEach(b => b.setAttribute('aria-pressed', +b.dataset.foco === foco)); d.textContent = sel.size ? u.conta(n, rotulo) : u.dica;
  };
  $$('[data-foco]', p).forEach(b => { b.onclick = () => { sel.clear(); foco = +b.dataset.foco; if (foco >= 0) u.focos[foco][1].forEach(s => sel.add(s)); pinta(b.textContent); if (foco >= 0) $('.prova', cv)?.scrollIntoView({ block: 'center', behavior: parado ? 'auto' : 'smooth' }); else $('.rola', p).scrollTo({ top: 0, behavior: parado ? 'auto' : 'smooth' }); }; });
  $$('[data-hab]', cv).forEach(b => { b.onclick = () => { const s = b.dataset.hab, so = sel.size === 1 && sel.has(s); sel.clear(); foco = so ? -1 : -2; if (!so) sel.add(s); pinta(nomeHab(s, lang)); if (!so) $('.prova', cv)?.scrollIntoView({ block: 'center', behavior: parado ? 'auto' : 'smooth' }); }; });
}

// ---------- chat do GranInhA (interpretador real) ----------
function chatHtml() { const t = CHAT[lang]; return `<section class="chat"><header><h3 class="sub">${t.titulo}</h3><p>${t.intro}</p></header><div class="contas" aria-label="${t.contas}"></div><div class="falas" aria-live="polite"></div><div class="ex">${t.exemplos.map(e => `<button type="button">${e}</button>`).join('')}</div><form><input aria-label="${t.campo}" placeholder="${t.campo}" maxlength="120" autocomplete="off" enterkeyhint="send"><button class="bt cheio">${t.enviar}</button></form><pre class="lido" tabindex="0"><span>${t.entendi}</span></pre></section>`; }
function ligaChat(p) {
  const contas = [{ id: 1, name: 'Porquinho da viagem', type: 'piggy', s: 1840 }, { id: 2, name: 'Conta corrente', type: 'checking', s: 1265.4 }, { id: 3, name: 'Carteira', type: 'wallet', s: 185 }], hist = []; let pend = null, mod;
  const din = v => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v), falas = $('.falas', p);
  const pintaContas = id => { $('.contas', p).innerHTML = contas.map(c => `<div class="${c.id === id ? 'mudou' : ''}">${c.name}<b>${din(c.s)}</b></div>`).join(''); };
  const diz = (t, eu) => { const e = document.createElement('p'); if (eu) e.className = 'eu'; e.textContent = t; falas.append(e); falas.scrollTop = 1e6; };
  const tiraSN = () => $('.sn', falas)?.remove();
  const decide = sim => { const t = CHAT[lang]; tiraSN(); if (!pend) return; const { c, d } = pend; pend = null; if (!sim) return diz(t.cancelado); c.s += d; hist.push({ c, d }); pintaContas(c.id); diz(t.feito(c.name, din(c.s))); };
  const responde = async texto => {
    const t = CHAT[lang]; mod ||= await Promise.all([import('./graninha-parser.js'), import('./graninha-categorias.js')]); const [{ parseCommand, findAccount, normalize }, { getCategory, CATEGORIES }] = mod;
    if (pend && /^(sim|s|confirma?|ok|yes|pode)$/.test(normalize(texto))) return decide(true); if (pend && /^(nao|n|cancela|no)$/.test(normalize(texto))) return decide(false); pend = null; tiraSN();
    const r = parseCommand(texto); $('.lido', p).innerHTML = `<span>${t.entendi}</span>\n${esc(JSON.stringify(r, null, 1).replace(/\n\s*/g, ' '))}`;
    const ach = r.accountName ? findAccount(contas, r.accountName) : { match: null, candidates: [] };
    if (r.action === 'undo') { const h = hist.pop(); if (!h) return diz(t.nadadesfazer); h.c.s -= h.d; pintaContas(h.c.id); return diz(t.desfeito); }
    if (r.action === 'categories') return diz(t.categorias + CATEGORIES.map(c => c.label).join(', ') + '.');
    if (r.action === 'balance') return ach.match ? diz(t.saldo(ach.match.name, din(ach.match.s))) : diz(t.total(din(contas.reduce((s, c) => s + c.s, 0))));
    if ((r.action === 'add' || r.action === 'deduct') && r.amount) { if (ach.multiple) return diz(t.varias(ach.candidates.map(c => c.name).join(', '))); if (!ach.match) return diz(t.qual); pend = { c: ach.match, d: r.action === 'add' ? r.amount : -r.amount }; diz(t.confirma(din(r.amount), r.action, ach.match.name, getCategory(r.category).label)); const b = document.createElement('div'); b.className = 'sn'; b.innerHTML = `<button type="button" class="bt cheio">${t.sim}</button><button type="button" class="bt">${t.nao}</button>`; b.children[0].onclick = () => decide(true); b.children[1].onclick = () => decide(false); falas.append(b); falas.scrollTop = 1e6; return; }
    diz(t.naoentendi);
  };
  const manda = t => { t = t.trim(); if (!t) return; diz(t, true); responde(t); };
  pintaContas(); diz(CHAT[lang].oi); $('form', p).onsubmit = e => { e.preventDefault(); const i = $('input', p); manda(i.value); i.value = ''; }; $$('.ex button', p).forEach(b => { b.onclick = () => manda(b.textContent); });
}

// ---------- idioma e controles ----------
function idioma(l) {
  lang = l; guarda.poe('idioma', l); document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en'; const u = UI[l]; $$('[data-ui]').forEach(e => { e.textContent = u[e.dataset.ui]; }); $('#dica').textContent = toque ? u.dicaToque : u.dica; pintaSom(); $('#idioma').textContent = l === 'pt' ? 'EN' : 'PT'; $('#idioma').setAttribute('aria-label', u.idioma); $('#idioma').lang = l === 'pt' ? 'en' : 'pt-BR'; $('#lampada').setAttribute('aria-label', u.luz); $('#leds').setAttribute('aria-label', u.led);
  $$('#marcas span').forEach(s => { $('b', s).textContent = u.rotulos[s.dataset.id]; }); $$('#leds button').forEach((b, i) => b.setAttribute('aria-label', `${u.led} ${i + 1}`)); cena?.idioma(l); if (aberto) { const r = $('.rola')?.scrollTop; pintaPainel(aberto.nome); if (r) $('.rola').scrollTop = r; }
}
$('#leds').innerHTML = LEDS.map((c, i) => `<button style="--c:${c}" aria-pressed="${!i}"></button>`).join('');
const poeLed = i => { $$('#leds button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); cena?.led(LEDS[i]); guarda.poe('led', i); };
$$('#leds button').forEach((b, i) => { b.onclick = () => poeLed(i); });
$('#lampada').onclick = () => cena && alternaLuz(); $('#idioma').onclick = () => idioma(lang === 'pt' ? 'en' : 'pt'); $('#rapido').onclick = () => { secao = 'sobre'; mostra('portfolio', null); };
document.addEventListener('click', e => { if (e.target.closest('[data-som]')) trocaSom(); }); som.aoMudar(pintaSom);
$('#voltar').onclick = fecha; $('#veu').onclick = fecha;
$$('[data-abre]').forEach(b => { b.onclick = () => cena ? abre(b.dataset.abre) : (([n, s]) => { if (s) secao = s; mostra(n); })(OBJ[b.dataset.abre]); b.onpointerenter = () => !toque && cena?.destaca(b.dataset.abre); b.onpointerleave = () => cena?.destaca(null); });
$('#painel').addEventListener('click', async e => {
  const b = e.target.closest('[data-fecha],[data-vai],[data-painel],[data-copia]'); if (!b) return;
  if ('fecha' in b.dataset) fecha(); else if (b.dataset.vai) vaiSecao($('#painel'), b.dataset.vai);
  else if (b.dataset.painel) vaiPainel(b.dataset.painel);
  else { try { await navigator.clipboard.writeText(LINKS.email); b.textContent = UI[lang].copiado; } catch { b.textContent = LINKS.email; } }
});
addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,textarea')) return void trocaSom();
  if (e.key === 'Escape' && document.body.classList.contains('foco')) { if (aberto?.nome === 'jogo' && window.__jogo?.estado === 'jogando') return window.__jogo.pausa(); return fecha(); }
  if (e.key === 'Tab' && aberto) { const f = $$('button,a[href],input,canvas,[tabindex="0"]', $('#painel')).filter(x => x.offsetParent); if (!f.length) return; const a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } else if (!$('#painel').contains(document.activeElement)) { a.focus(); e.preventDefault(); } }
});

// ---------- partida ----------
$('#marcas').innerHTML = Object.keys(MARCAS).map(id => `<span data-id="${id}"><i></i><b></b></span>`).join('');
idioma(lang);
// no toque não existe "passar o mouse": os nomes aparecem um a um até a primeira interação
let ronda = toque && !parado ? setInterval(() => { if (document.body.classList.contains('foco')) return; const l = $$('#marcas span').filter(s => +s.style.opacity); if (!l.length) return; const i = l.findIndex(s => s.classList.contains('viva')); l.forEach(s => s.classList.remove('viva')); l[(i + 1) % l.length].classList.add('viva'); }, 1700) : 0;
const paraRonda = () => { if (ronda) { clearInterval(ronda); ronda = 0; $$('#marcas .viva').forEach(s => s.classList.remove('viva')); } };
// puxar o painel para baixo fecha, como nos apps do celular
{ let y0 = null; const p = $('#painel'); p.addEventListener('touchstart', e => { const t = e.target; y0 = innerWidth <= 720 && p.classList.contains('lado') && (t.closest('.cab') || ($('.rola', p)?.scrollTop <= 0 && !t.closest('.falas,input,button,a'))) ? e.touches[0].clientY : null; }, { passive: true }); p.addEventListener('touchmove', e => { if (y0 === null) return; const d = Math.max(0, e.touches[0].clientY - y0); p.style.transform = d > 8 ? `translateY(${d}px)` : ''; }, { passive: true }); p.addEventListener('touchend', e => { if (y0 === null) return; const d = e.changedTouches[0].clientY - y0; p.style.transform = ''; y0 = null; if (d > 110) fecha(); }); }
const aoPassar = id => { $$('#marcas span').forEach(s => s.classList.toggle('viva', s.dataset.id === id)); };
const hash = location.hash.slice(1), direto = { portfolio: 'portfolio', sobre: 'portfolio', experiencia: 'portfolio', projetos: 'portfolio', stack: 'portfolio', contato: 'portfolio', bereanos: 'bereanos', graninha: 'graninha', ia: 'ia', sobremim: 'sobremim', jogos: 'jogos', rushbug: 'rushbug', xadrez: 'xadrez', jogo: 'jogo', curriculo: 'curriculo' }[hash];
try {
  cena = await criaCena($('#cena'), { movel, parado, aoPassar, nivelSom: som.nivel, aoClicar: id => { paraRonda(); abre(id); }, progresso: p => { $('#carga b').style.transform = `scaleX(${p})`; } });
  window.__cena = cena; cena.idioma(lang); const l = +guarda.le('led') || 0; if (LEDS[l]) poeLed(l);
  const ms = $$('#marcas span'); cena.aoQuadro = () => { if (document.body.classList.contains('foco')) return; for (const s of ms) { const [x, y, v] = cena.projeta(s.dataset.id); s.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; s.style.opacity = v ? 1 : 0; } };
  if (!/[?&]foto/.test(location.search)) cena.comeca();
  $('#carga').classList.add('fim'); if (direto) { if (PORTFOLIO.pt.secoes[hash]) secao = hash; if (PAINEIS[direto].tipo === 'lado') cena.vaiPara(DE[direto]); mostra(direto, DE[direto]); }
} catch (e) {
  console.error(e); $('#carga').classList.add('fim'); $('#topo').hidden = true; cena = null; if (PORTFOLIO.pt.secoes[hash]) secao = hash; mostra(direto || 'portfolio'); const n = document.createElement('p'); n.className = 'nota'; n.textContent = UI[lang].sem3d; $('.pf nav .redes')?.prepend(n);
}
document.documentElement.dataset.pronto = '1';
// O navegador só deixa tocar depois de um toque: a música entra baixinho no primeiro toque na sala.
// Quem silenciou uma vez não ouve de novo na próxima visita, e quem abre direto o portfólio ou o currículo não é surpreendido.
if (cena && guarda.le('som') !== 'nao') { const c = $('#cena'); const entra = () => { c.removeEventListener('pointerup', entra); if (!som.ligado && guarda.le('som') !== 'nao') som.muda(true); }; c.addEventListener('pointerup', entra); }
