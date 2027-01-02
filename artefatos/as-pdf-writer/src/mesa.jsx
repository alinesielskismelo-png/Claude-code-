/* medidas e divisórias: a barra, o caderno e a nota ficam lado a lado e cada parte abre, fecha e muda de largura */
import { useState, useLayoutEffect, useRef } from 'preact/hooks';
import { S, muda } from './loja.js';
export const entre = (a, v, b) => Math.max(a, Math.min(b, v));
/* largura real de uma peça, e não da janela: é ela que decide como a peça se arruma */
export function usaLarg(r, dep) { const [w, sw] = useState(0); useLayoutEffect(() => { const e = r.current; if (!e) return; let q = 0; const f = () => { q = 0; sw(e.clientWidth); }, o = new ResizeObserver(() => { q ||= requestAnimationFrame(f); }); f(); o.observe(e); return () => { o.disconnect(); cancelAnimationFrame(q); }; }, [dep]); return w; }
export const usaJanela = () => { const [w, sw] = useState(innerWidth); useLayoutEffect(() => { const f = () => sw(innerWidth); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []); return w; };
export const LAT = [200, 340], CADM = 290, NOTAM = 430;
/* quem cabe onde: a nota nunca fica menor que o mínimo; primeiro cede o caderno, depois a barra */
export function medidas(W, lat, cad) { const U = S.ui; let l = lat ? entre(LAT[0], U.wl || 236, LAT[1]) : 0, c = cad ? Math.max(CADM, U.wc || Math.round(Math.min(360, W * .29))) : 0, s = W - l - c - NOTAM; if (s < 0 && c) { const d = Math.min(-s, c - CADM); c -= d; s += d; } if (s < 0 && l) l = Math.max(LAT[0], l + s); return { l, c }; }
/* arrastar regula; passar do limite fecha; dois cliques voltam ao tamanho de fábrica */
export function Divisor({ rot, v, min, max, muda: poe, fim, volta, fecha, c = '' }) {
  const r = useRef(), pega = e => { if (e.button) return; e.preventDefault(); const x0 = e.clientX, el = r.current; let n = v, some = ''; el.setPointerCapture(e.pointerId); document.body.classList.add('arr'); el.classList.add('on');
    const m = q => { const x = v + q.clientX - x0; some = x < min - 90 ? 'antes' : x > max + 130 ? 'depois' : ''; n = entre(min, x, max); el.dataset.some = fecha?.(some) === undefined && some ? some : ''; poe(n); }, u = () => { el.removeEventListener('pointermove', m); el.removeEventListener('pointerup', u); el.removeEventListener('pointercancel', u); document.body.classList.remove('arr'); el.classList.remove('on'); delete el.dataset.some; fim(n, some); }; el.addEventListener('pointermove', m); el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); };
  return <div ref={r} class={'dvs ' + c} role="separator" tabIndex={0} aria-orientation="vertical" aria-label={rot} aria-valuenow={Math.round(v)} aria-valuemin={min} aria-valuemax={Math.round(max)} onPointerDown={pega} onDblClick={volta} onKeyDown={e => { const d = { ArrowLeft: -24, ArrowRight: 24 }[e.key]; if (d) { e.preventDefault(); fim(entre(min, v + d, max), ''); } }}><i /></div>;
}
export const poeUI = x => muda(s => { Object.assign(s.ui, x); });
