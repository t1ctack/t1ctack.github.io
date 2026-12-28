// Trilha ambiente. O arquivo (assets/trilha.mp3) só é baixado quando alguém vai ouvir.
// Ele tem 0,5 s de sobra em cada ponta e o laço roda no miolo, por isso a emenda não aparece.
const LACO = 101.052625, SOBRA = 0.5, VOL = 0.42;
let ctx = null, ganho = null, medidor = null, dados = null, buffer = null, fonte = null, ligado = false, baixo = false, escondido = false;
const avisa = new Set();

function volume(seg = 0.8) {
  if (!ctx) return; const v = ligado && !escondido ? VOL * (baixo ? 0.35 : 1) : 0, t = ctx.currentTime;
  ganho.gain.cancelScheduledValues(t); ganho.gain.setValueAtTime(ganho.gain.value, t); ganho.gain.linearRampToValueAtTime(v, t + seg);
}
async function prepara() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext; try { ctx = new A({ sampleRate: 32000 }); } catch { ctx = new A(); }
    ganho = ctx.createGain(); ganho.gain.value = 0; medidor = ctx.createAnalyser(); medidor.fftSize = 512; dados = new Uint8Array(512); ganho.connect(medidor).connect(ctx.destination);
  }
  ctx.resume(); // precisa acontecer dentro do clique
  if (!buffer) buffer = fetch('assets/trilha.mp3').then(r => { if (!r.ok) throw new Error('trilha'); return r.arrayBuffer(); }).then(b => new Promise((ok, erro) => ctx.decodeAudioData(b, ok, erro))).catch(e => { buffer = null; throw e; });
  const b = await buffer;
  if (!fonte) { fonte = ctx.createBufferSource(); fonte.buffer = b; fonte.loop = true; fonte.loopStart = SOBRA; fonte.loopEnd = SOBRA + LACO; fonte.connect(ganho); fonte.start(0, SOBRA); }
}
export const som = {
  get ligado() { return ligado; },
  aoMudar(f) { avisa.add(f); },
  async muda(v = !ligado) {
    ligado = v; avisa.forEach(f => f(ligado));
    if (!v) { volume(0.35); setTimeout(() => { if (!ligado) ctx?.suspend(); }, 450); return; }
    try { await prepara(); volume(2.2); } catch (e) { console.warn('Sem trilha:', e); ligado = false; avisa.forEach(f => f(false)); }
  },
  /** abaixa a música enquanto um painel está aberto */
  abaixa(v) { baixo = v; volume(0.6); },
  /** 0 a 1: quanto está soando agora (a luz da soundbar acompanha) */
  nivel() { if (!ligado || !fonte || !medidor) return 0; medidor.getByteTimeDomainData(dados); let m = 0; for (const d of dados) m = Math.max(m, Math.abs(d - 128)); return Math.min(1, m / 34); },
  estado: () => ({ ctx: ctx?.state, tocando: !!fonte, ganho: ganho?.gain.value, ligado }),
};
document.addEventListener('visibilitychange', () => { escondido = document.hidden; if (!ctx || !ligado) return; if (escondido) { volume(0.05); setTimeout(() => { if (escondido) ctx.suspend(); }, 120); } else { ctx.resume(); volume(0.8); } });
