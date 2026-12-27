// Ben's Game no navegador: as regras e os números vêm dos arquivos GML do projeto original.
import { chao, desenha } from './sprites.js';
const W = 1024, H = 768, irand = n => Math.floor(Math.random() * (n + 1)), dir = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Jogo {
  constructor(canvas, textos, toque) {
    this.cv = canvas; this.c = canvas.getContext('2d'); canvas.width = W; canvas.height = H; this.tx = textos; this.toque = toque; this.teclas = new Set(); this.mira = { x: W / 2, y: H / 2 }; this.som = true; this.estado = 'menu';
    try { this.recorde = +localStorage.getItem('bens-game-onda') || 0; } catch { this.recorde = 0; }
    this.eventos(); this.novo(); this.estado = 'menu';
  }
  novo() {
    this.j = { x: W / 2, y: H / 2, vida: 3, inv: 0, bonus: 0, tb: 0, dano: 0, dir: 's', q: 0, energia: 0, burst: 0, bd: 0, atira: 0, spr: 'player' };
    this.balas = []; this.balasI = []; this.ini = []; this.drops = []; this.hits = []; this.onda = 1; this.fila = 5; this.vivos = 0; this.nascendo = true; this.alarme = 30; this.txt = 120; this.cad = 0; this.tique = 0; this.tremor = 0; this.estado = 'jogando';
  }
  eventos() {
    const pos = e => { const r = this.cv.getBoundingClientRect(), k = Math.min(r.width / W, r.height / H), ox = (r.width - W * k) / 2, oy = (r.height - H * k) / 2; return { x: (e.clientX - r.left - ox) / k, y: (e.clientY - r.top - oy) / k }; };
    this.kd = e => { const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault(); this.teclas.add(k); if (e.repeat) return; if (k === 'e') this.energia(); if (k === 'p') this.pausa(); if (k === 'r' && this.estado !== 'menu') this.novo(); if ((k === ' ' || k === 'enter') && this.estado !== 'jogando') this.acao(); };
    this.ku = e => this.teclas.delete(e.key.toLowerCase()); this.blur = () => { this.teclas.clear(); if (this.estado === 'jogando') this.pausa(); };
    addEventListener('keydown', this.kd); addEventListener('keyup', this.ku); addEventListener('blur', this.blur);
    this.joy = null; this.fogo = null;
    this.cv.onpointerdown = e => { e.preventDefault(); this.cv.setPointerCapture(e.pointerId); const p = pos(e); if (this.estado !== 'jogando') { this.acao(); return; } if (e.pointerType !== 'mouse') { if (p.x < W / 2) this.joy = { id: e.pointerId, x: p.x, y: p.y, dx: 0, dy: 0 }; else this.fogo = e.pointerId; if (p.x > W - 150 && p.y < 150) { this.energia(); this.fogo = null; } return; } this.mira = p; this.tiro(); };
    this.cv.onpointermove = e => { const p = pos(e); if (this.joy && e.pointerId === this.joy.id) { const a = Math.atan2(p.y - this.joy.y, p.x - this.joy.x), m = Math.min(1, Math.hypot(p.x - this.joy.x, p.y - this.joy.y) / 60); this.joy.dx = Math.cos(a) * m; this.joy.dy = Math.sin(a) * m; } else if (e.pointerType === 'mouse') this.mira = p; };
    this.cv.onpointerup = this.cv.onpointercancel = e => { if (this.joy?.id === e.pointerId) this.joy = null; if (this.fogo === e.pointerId) this.fogo = null; };
  }
  acao() { if (this.estado === 'pausa') this.estado = 'jogando'; else this.novo(); }
  pausa() { if (this.estado === 'jogando') this.estado = 'pausa'; else if (this.estado === 'pausa') this.estado = 'jogando'; }
  bip(f, d = .07, v = .05, tipo = 'square') { if (!this.som) return; try { const A = this.ac ||= new AudioContext(), o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, A.currentTime); o.frequency.exponentialRampToValueAtTime(f * .35, A.currentTime + d); g.gain.setValueAtTime(v, A.currentTime); g.gain.exponentialRampToValueAtTime(.0001, A.currentTime + d); o.connect(g).connect(A.destination); o.start(); o.stop(A.currentTime + d); } catch { /* sem áudio */ } }
  tiro() { const j = this.j; this.balas.push({ x: j.x, y: j.y, a: dir(j, this.mira), q: 0 }); j.atira = 10; const a = dir(j, this.mira); if (Math.abs(Math.cos(a)) > Math.abs(Math.sin(a))) j.dir = Math.cos(a) > 0 ? 'd' : 'a'; else j.dir = Math.sin(a) > 0 ? 's' : 'w'; this.bip(720); }
  energia() { const j = this.j; if (this.estado === 'jogando' && j.energia > 0 && !j.burst) { j.energia--; j.burst = 5; j.bd = 0; } }
  fere() { const j = this.j; if (j.inv > 0) return; j.vida--; j.dano = 10; j.inv = 60; this.tremor = 10; this.bip(180, .25, .09, 'sawtooth'); if (j.vida <= 0) { this.estado = 'fim'; if (this.onda > this.recorde) { this.recorde = this.onda; try { localStorage.setItem('bens-game-onda', this.onda); } catch { /* sem armazenamento */ } } } }
  mata(e) { e.morto = true; this.vivos--; if (e.t === 'soldado' && irand(100) < 30) { const c = irand(100); this.drops.push({ x: e.x, y: e.y, t: c < 50 ? 0 : c < 85 ? 1 : 2, v: 1800 }); } }
  passo() {
    if (this.estado !== 'jogando') return; const j = this.j; this.tique++;
    if (j.burst) { if (--j.bd <= 0) { for (let i = 0; i < 8; i++) this.balas.push({ x: j.x, y: j.y, a: i * Math.PI / 4, q: 0 }); this.bip(520); j.burst--; j.bd = 10; } }
    const T = k => this.teclas.has(k); let h = (T('d') || T('arrowright')) - (T('a') || T('arrowleft')), v = (T('s') || T('arrowdown')) - (T('w') || T('arrowup')); if (this.joy) { h = this.joy.dx; v = this.joy.dy; }
    const vel = 4 + j.bonus; j.x = Math.min(W - 32, Math.max(32, j.x + h * vel)); j.y = Math.min(H - 32, Math.max(32, j.y + v * vel)); const mov = Math.abs(h) + Math.abs(v) > .15;
    if (mov && !j.atira) { if (Math.abs(v) >= Math.abs(h)) j.dir = v > 0 ? 's' : 'w'; else j.dir = h > 0 ? 'd' : 'a'; }
    j.q += mov ? .12 : 0; if (j.atira) j.atira--; j.spr = j.burst ? 'player_wasd' : mov ? 'player_andando_' + j.dir : j.atira ? 'player_atpd_' + j.dir : { s: 'player', w: 'player_costa', d: 'player_direita', a: 'player_esquerda' }[j.dir]; if (j.burst) j.q += .3;
    if (this.fogo != null && ++this.cad % 12 === 0) { const alvo = this.ini.reduce((m, e) => !m || dist(e, j) < dist(m, j) ? e : m, null); if (alvo) { this.mira = alvo; this.tiro(); } }
    if (j.inv > 0) j.inv--; if (j.tb > 0) j.tb--; else j.bonus = 0; if (j.dano > 0) j.dano--; if (this.txt > 0) this.txt--; if (this.tremor > 0) this.tremor--;
    if (this.nascendo && --this.alarme <= 0) { if (this.fila > 0) { const l = irand(3), p = [[Math.random() * W, -20], [Math.random() * W, H + 20], [-20, Math.random() * H], [W + 20, Math.random() * H]][l]; this.ini.push({ t: irand(100) < 70 ? 'soldado' : 'atirador', x: p[0], y: p[1], tt: 100, q: 0, spr: 'enemy_s' }); this.fila--; this.vivos++; this.alarme = 20; } else this.nascendo = false; }
    if (!this.nascendo && this.vivos <= 0) { this.onda++; if (this.onda % 5 === 0) { const m = 20 + this.onda * 2; this.ini.push({ t: 'chefe', x: W / 2, y: -50, tt: 60, vida: m, max: m, v: 1, q: 0 }); this.vivos = 1; this.fila = 0; } else this.fila = 5 + this.onda * 2; this.nascendo = true; this.alarme = 60; this.txt = 120; this.bip(330, .3, .06, 'triangle'); }
    const sp = 1.2 + Math.floor(this.onda / 5) * .5, L = a => Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) > 0 ? 'd' : 'a') : Math.sin(a) > 0 ? 's' : 'w';
    for (const e of this.ini) {
      const a = dir(e, j), d = dist(e, j); e.q += .12;
      if (e.t === 'soldado') { e.x += Math.cos(a) * sp; e.y += Math.sin(a) * sp; e.spr = 'enemy_' + L(a); }
      else if (e.t === 'atirador') { if (d > 200) { e.x += Math.cos(a) * 1.5; e.y += Math.sin(a) * 1.5; e.spr = 'enemy_shooter_' + L(a); } else e.spr = 'enemy_shooter_parado_' + L(a); if (--e.tt <= 0) { this.balasI.push({ x: e.x + Math.cos(a) * 12, y: e.y + Math.sin(a) * 12, a, q: 0 }); e.tt = 100; } }
      else { e.x += Math.cos(a) * e.v; e.y += Math.sin(a) * e.v; if (!e.f2 && e.vida <= e.max / 2) { e.f2 = true; e.v = 2; } if (--e.tt <= 0) { const n = e.f2 ? 12 : 8; for (let i = 0; i < n; i++) this.balasI.push({ x: e.x, y: e.y, a: i / n * Math.PI * 2, q: 0 }); e.tt = e.f2 ? 50 : 90; } }
      if (d < (e.t === 'chefe' ? 62 : 36)) this.fere();
    }
    for (const b of this.balas) for (let s = 0; s < 2 && !b.f; s++) { b.x += Math.cos(b.a) * 10; b.y += Math.sin(b.a) * 10; b.q += .16; for (const e of this.ini) if (!e.morto && dist(b, e) < (e.t === 'chefe' ? 58 : 32)) { b.f = true; this.hits.push({ x: b.x, y: b.y, q: 0 }); if (e.t === 'chefe') { if (--e.vida <= 0) this.mata(e); } else this.mata(e); this.bip(240, .06, .04, 'triangle'); break; } if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) b.f = true; }
    for (const b of this.balasI) { b.x += Math.cos(b.a) * 12; b.y += Math.sin(b.a) * 12; if (dist(b, j) < 26) { b.f = true; this.fere(); } if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) b.f = true; }
    for (const d of this.drops) { d.v--; if (dist(d, j) < 40) { d.v = 0; if (d.t === 0) j.vida = Math.min(3, j.vida + 1); else if (d.t === 1) { j.bonus = 2; j.tb = 180; } else j.energia += 4; this.bip(880, .15, .05, 'triangle'); } }
    for (const x of this.hits) x.q += .2;
    this.ini = this.ini.filter(e => !e.morto); this.balas = this.balas.filter(b => !b.f); this.balasI = this.balasI.filter(b => !b.f); this.drops = this.drops.filter(d => d.v > 0); this.hits = this.hits.filter(h => h.q < 3);
  }
  pinta() {
    const c = this.c, j = this.j, tx = this.tx(); c.imageSmoothingEnabled = false; c.save(); if (this.tremor) c.translate((Math.random() - .5) * this.tremor, (Math.random() - .5) * this.tremor);
    if (chao.naturalWidth) c.drawImage(chao, 0, 0, W, H); else { c.fillStyle = '#20202c'; c.fillRect(0, 0, W, H); }
    const som = (x, y, rx, ry, a) => { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
    for (const d of this.drops) if (d.v > 600 || Math.floor(d.v / 8) % 2) { som(d.x, d.y + 20, 14, 5, .3); desenha(c, 'drop', 0, d.x, d.y); }
    const pers = [...this.ini, { eu: 1, x: j.x, y: j.y }].sort((a, b) => a.y - b.y);
    for (const e of pers) {
      if (e.eu) { som(j.x, j.y + 26, 16, 6, .35); c.globalAlpha = j.inv > 0 && this.estado === 'jogando' ? .5 : 1; desenha(c, j.spr, j.q, j.x, j.y); c.globalAlpha = 1; }
      else if (e.t === 'chefe') { som(e.x, e.y + 58, 44, 13, .4); desenha(c, 'boss', 0, e.x, e.y, 128); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(e.x - 52, e.y - 82, 104, 10); c.fillStyle = e.f2 ? '#ff4d3d' : '#f5a64d'; c.fillRect(e.x - 50, e.y - 80, 100 * e.vida / e.max, 6); }
      else { som(e.x, e.y + 26, 16, 6, .3); desenha(c, e.spr, e.q, e.x, e.y); }
    }
    for (const b of this.balas) desenha(c, 'bullet', b.q, b.x, b.y, 64, b.a); for (const b of this.balasI) desenha(c, 'bullet_enemy', 0, b.x, b.y, 64, b.a); for (const h of this.hits) desenha(c, 'hit', Math.min(2, h.q), h.x, h.y, 56);
    c.restore();
    const f = (t, x, y, s, cor = '#fff', al = 'left', p = 800) => { c.font = `${p} ${s}px Archivo, sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = 'rgba(0,0,0,.65)'; c.fillText(t, x + 2, y + 3); c.fillStyle = cor; c.fillText(t, x, y); };
    if (this.estado !== 'menu') { for (let i = 0; i < j.vida; i++) desenha(c, 'heart', 0, 40 + i * 46, 40, 56); f(`${tx.onda} ${this.onda}`, 20, 92, 26); if (j.energia) { desenha(c, 'energia', this.tique * .1, this.toque ? W - 80 : 34, this.toque ? 80 : 130, this.toque ? 130 : 84); f(`${j.energia}x`, this.toque ? W - 80 : 58, this.toque ? 122 : 130, 24, '#d59bff', this.toque ? 'center' : 'left'); } }
    if (this.txt > 0 && this.estado === 'jogando') { c.globalAlpha = Math.min(1, this.txt / 30); f(this.onda % 5 === 0 ? tx.chefe : `${tx.onda} ${this.onda}`, W / 2, H / 2 - 90, 64 + Math.max(0, this.txt - 105) * 3, '#fff', 'center', 900); c.globalAlpha = 1; }
    if (j.dano > 0) { c.fillStyle = 'rgba(255,30,20,.3)'; c.fillRect(0, 0, W, H); }
    if (this.joy) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(this.joy.x, this.joy.y, 60, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(this.joy.x + this.joy.dx * 60, this.joy.y + this.joy.dy * 60, 26, 0, 7); c.fill(); }
    if (this.estado !== 'jogando') {
      c.fillStyle = 'rgba(8,8,16,.72)'; c.fillRect(0, 0, W, H); const b = (t) => { c.fillStyle = '#f5a64d'; c.beginPath(); c.roundRect(W / 2 - 150, 430, 300, 72, 8); c.fill(); c.font = '800 30px Archivo, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#17120c'; c.fillText(t, W / 2, 468); };
      if (this.estado === 'menu') { desenha(c, 'player', 0, W / 2, 205, 160); f("BEN's Game", W / 2, 345, 84, '#fff', 'center', 900); b(tx.jogar); if (this.recorde) f(`${tx.recorde} ${this.recorde}`, W / 2, 545, 24, '#d9cdbb', 'center', 600); if (this.toque && innerHeight > innerWidth) f(tx.gira, W / 2, 600, 34, '#ffc37d', 'center', 700); f(this.toque ? tx.toque : tx.teclas, W / 2, 700, this.toque ? 32 : 24, '#d9cdbb', 'center', 500); }
      if (this.estado === 'pausa') { f(tx.pausa, W / 2, 330, 72, '#fff', 'center', 900); b(tx.continuar); }
      if (this.estado === 'fim') { f(tx.fim, W / 2, 290, 84, '#ff5a48', 'center', 900); f(tx.chegou(this.onda), W / 2, 368, 32, '#fff', 'center', 600); b(tx.denovo); }
    }
  }
  roda() { let ant = performance.now(), ac = 0; const q = t => { if (this.fimLaco) return; this.raf = requestAnimationFrame(q); ac += Math.min(100, t - ant); ant = t; while (ac >= 1000 / 60) { this.passo(); ac -= 1000 / 60; } this.pinta(); }; this.raf = requestAnimationFrame(q); }
  destroi() { this.fimLaco = true; cancelAnimationFrame(this.raf); removeEventListener('keydown', this.kd); removeEventListener('keyup', this.ku); removeEventListener('blur', this.blur); this.ac?.close(); }
}
