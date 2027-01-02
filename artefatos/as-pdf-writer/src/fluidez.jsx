/* o que faz o programa correr: voltar e avançar, lugar da página guardado, botão direito, setas do teclado e arrastar entre as peças */
import { useState, useEffect } from 'preact/hooks';
import { S, muda, cad, esp, pasta, nota, aviso } from './loja.js';
import { B } from './ui.jsx';

/* ---------- voltar e avançar ---------- */
const N = window.navigation;
export function Passos() {
  const [, p] = useState(0); useEffect(() => { const f = () => p(x => x + 1); N?.addEventListener?.('currententrychange', f); return () => N?.removeEventListener?.('currententrychange', f); }, []);
  return <span class="pss" data-ceu><B ic="esq" t={20} c="bi cu" dica="Voltar" disabled={N && !N.canGoBack} onClick={() => history.back()} /><B ic="dir" t={20} c="bi cu" dica="Avançar" disabled={N && !N.canGoForward} onClick={() => history.forward()} /></span>;
}
/* quem volta encontra a página onde deixou; quem abre uma página começa do topo */
const LUGAR = new Map(); let volta = 0, aqui = location.hash;
N?.addEventListener?.('navigate', e => { volta = e.navigationType === 'traverse'; });
addEventListener('scroll', e => { if (e.target.classList?.contains('corpo')) LUGAR.set(aqui, e.target.scrollTop); }, true);
export const trocou = () => { aqui = location.hash; const y = volta ? LUGAR.get(aqui) || 0 : 0; volta = 0; requestAnimationFrame(() => document.querySelector('.corpo')?.scrollTo(0, y)); };

/* ---------- botão direito: o mesmo menu dos três pontinhos, onde o cursor está ---------- */
export const ponto = { v: null };
const COM = '.cdn,.pas,.ln,.ebl,.gv,.tf,.qct,.an,.pz,.no,.ler';
function direito(e) {
  if (e.target.closest('input,textarea,[contenteditable=true]')) return; const a = e.target.closest(COM), b = a?.querySelector('[aria-haspopup=menu]'); if (!b) return;
  e.preventDefault(); document.querySelector('.pop') && dispatchEvent(new PointerEvent('pointerdown')); ponto.v = { x: e.clientX, y: e.clientY }; b.click(); ponto.v = null;
}
/* ---------- setas do teclado: passam de uma peça para a vizinha ---------- */
const ANDA = '.lna,.cab,.gva,.lea,.lec button:first-child,.lat nav a,.evl';
function setas(e) {
  const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key], a = document.activeElement; if (!d || e.metaKey || e.ctrlKey || e.altKey || !a?.matches?.(ANDA)) return;
  const q = a.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2, raiz = a.closest('.lat,.tcc,.corpo'); let m = null, v = 1e9;
  for (const x of raiz?.querySelectorAll(ANDA) || []) { if (x === a) continue; const r = x.getBoundingClientRect(); if (!r.width) continue; const dx = r.left + r.width / 2 - cx, dy = r.top + r.height / 2 - cy, f = d[0] ? dx * d[0] : dy * d[1], l = d[0] ? Math.abs(dy) : Math.abs(dx); if (f < 6 || d[0] && l > q.height / 2) continue; const k = f + l * 2; if (k < v) { v = k; m = x; } }
  if (m) { e.preventDefault(); m.focus(); m.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
export function ligaFluidez() { addEventListener('contextmenu', direito); addEventListener('keydown', setas); return () => { removeEventListener('contextmenu', direito); removeEventListener('keydown', setas); }; }

/* ---------- arrastar: caderno para espaço ou pasta, nota para caderno, caderno e espaço na ordem dela ---------- */
let mao = null;
export const pega = (k, i) => ({ draggable: true, onDragStart: e => { mao = { k, i }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); e.currentTarget.classList.add('indo'); document.body.classList.add('levando'); }, onDragEnd: e => { mao = null; e.currentTarget.classList.remove('indo'); document.body.classList.remove('levando'); document.querySelectorAll('.aqui').forEach(x => x.classList.remove('aqui')); } });
const serve = (k, i) => mao && !(mao.k === k && mao.i === i) && (mao.k === 'cad' ? k === 'esp' ? cad(mao.i).esp !== i || cad(mao.i).pasta : k === 'pas' && cad(mao.i).pasta !== i : mao.k === 'nota' ? k === 'cad' && nota(mao.i).cad !== i : mao.k === 'esp' && k === 'esp');
function leva(k, i) {
  const { k: de, i: x } = mao; if (de === 'nota') { const n = nota(x), a = n.cad; muda(() => { n.cad = i; }); return aviso(`Nota em ${cad(i).nome}`, () => muda(() => { n.cad = a; })); }
  if (de === 'cad') { const c = cad(x), a = [c.esp, c.pasta], p = k === 'pas' && pasta(i); muda(() => { c.esp = p ? p.esp : i; c.pasta = p ? i : ''; }); return aviso(`Caderno em ${(p || esp(i)).nome}`, () => muda(() => { [c.esp, c.pasta] = a; })); }
  const L = S.espacos; muda(s => { const e = esp(x), de1 = L.indexOf(e), M = L.filter(q => q !== e), p = M.findIndex(q => q.id === i); M.splice(de1 <= p ? p + 1 : p, 0, e); s.espacos = M; }); aviso('Ordem dos espaços trocada', () => muda(s => { s.espacos = L; }));
}
export const recebe = (k, i) => ({ onDragOver: e => { if (!serve(k, i)) return; e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'move'; e.currentTarget.classList.add('aqui'); }, onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.classList.remove('aqui'); }, onDrop: e => { e.currentTarget.classList.remove('aqui'); if (!serve(k, i)) return; e.preventDefault(); e.stopPropagation(); leva(k, i); } });
