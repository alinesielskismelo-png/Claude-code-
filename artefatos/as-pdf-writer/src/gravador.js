/* gravação pelo microfone: o som fica guardado no aparelho */
import { muda, id, poe, avisa, aviso, hoje, nota, cad } from './loja.js';
export const gravando = { v: null };
export async function comeca(o = {}) {
  if (gravando.v) return aviso('Já existe uma gravação em andamento.');
  let f; try { f = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { return aviso(e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libere no cadeado, ao lado do endereço.' : 'Não encontrei um microfone neste aparelho.'); }
  const m = new MediaRecorder(f), cx = new AudioContext(), a = cx.createAnalyser(); a.fftSize = 512; cx.createMediaStreamSource(f).connect(a); const b = new Uint8Array(a.fftSize), g = { ...o, m, pedacos: [], picos: [], marcas: [], ms: 0, t0: performance.now(), pausa: false, nome: o.nota ? nota(o.nota)?.titulo || 'Gravação' : 'Gravação' };
  m.ondataavailable = e => e.data.size && g.pedacos.push(e.data); m.start(1000); gravando.v = g;
  g.rel = setInterval(() => { if (g.pausa) return; a.getByteTimeDomainData(b); let p = 0; for (const x of b) p = Math.max(p, Math.abs(x - 128)); g.picos.push(Math.min(1, p / 90)); g.ms = g.ac = (g.base || 0) + performance.now() - g.t0; avisa(); }, 100);
  g.fecha = () => { clearInterval(g.rel); f.getTracks().forEach(t => t.stop()); cx.close(); }; avisa();
}
export function pausa() { const g = gravando.v; if (!g) return; if (g.pausa) { g.m.resume(); g.t0 = performance.now(); g.pausa = false; } else { g.m.pause(); g.base = g.ms; g.pausa = true; } avisa(); }
export function encerra() {
  const g = gravando.v; if (!g) return; return new Promise(ok => { g.m.onstop = async () => { g.fecha(); const k = id('a'), bl = new Blob(g.pedacos, { type: g.m.mimeType }), n = 72, P = Array.from({ length: n }, (_, i) => +Math.max(.04, ...g.picos.slice(i * g.picos.length / n | 0, Math.max(1, (i + 1) * g.picos.length / n | 0))).toFixed(2)); gravando.v = null; try { await poe('a:' + k, bl); muda(s => s.gravs.unshift({ id: k, nome: g.nome, dia: hoje(), seg: Math.round(g.ms / 1000), picos: P, nota: g.nota || '', cad: g.cad || '', criado: Date.now() })); aviso('Gravação guardada'); } catch { aviso('Não consegui guardar a gravação. Falta espaço neste aparelho.'); avisa(); } ok(k); }; g.m.stop(); });
}
export const tempo = s => { s = Math.floor(s); const h = s / 3600 | 0, m = (s / 60 | 0) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
