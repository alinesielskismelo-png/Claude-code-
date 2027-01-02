/* arquivos do espaço: PDF e imagem ficam guardados no aparelho e abrem aqui dentro */
import { useState, useRef, useEffect } from 'preact/hooks';
import PDFS from 'virtual:pdfs';
import fonte, { obreiro } from 'virtual:pdfjs';
import { useS, S, muda, id, img, arq, esp, pasta, vai, aviso, avisa, guardaFoto, poe, le, janela, trilha } from './loja.js';
import { Ic, B, Ceu, Vazio, Logo } from './ui.jsx';

let lib; const motor = () => lib ||= (async () => { const u = t => URL.createObjectURL(new Blob([t], { type: 'text/javascript' })), m = await import(u(fonte)); m.GlobalWorkerOptions.workerSrc = u(obreiro); return m; })();
const abrePdf = async b => (await motor()).getDocument({ data: new Uint8Array(await b.arrayBuffer()), isEvalSupported: false }).promise;
const bytes = async a => { const b = await le('p:' + a.id); if (b) return b; if (PDFS[a.k]) { const s = atob(PDFS[a.k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type: 'application/pdf' }); } return null; };
async function pinta(d, n, k) { const p = await d.getPage(n), v = p.getViewport({ scale: k }), c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); await p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; return c; }
const LIM = 200e6;
export async function enviaArqs(e, pa, L) {
  if (!L) { L = await new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = 'application/pdf,image/*'; i.onchange = () => ok([...i.files]); i.oncancel = () => ok([]); i.click(); }); }
  let n = 0; for (const f of L) {
    const pdf = f.type === 'application/pdf', im = f.type.startsWith('image/'); if (!pdf && !im) { aviso('Por enquanto entram aqui PDF e imagem.'); continue; } if (f.size > LIM) { aviso('Este arquivo passa de 200 MB.'); continue; }
    try { const i = id('q'); let capa; if (pdf) { const d = await abrePdf(f), c = await pinta(d, 1, 420 / (await d.getPage(1)).getViewport({ scale: 1 }).width), b = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); capa = (await guardaFoto(b, 900)).f; d.destroy(); } else { const q = await guardaFoto(f, 900); if (!q) continue; capa = q.f; }
      await poe('p:' + i, f); muda(s => s.arquivos.unshift({ id: i, nome: f.name.replace(/\.[^.]+$/, ''), tipo: pdf ? 'pdf' : 'img', capa, esp: e, pasta: pa || '', fixo: 0, criado: Date.now() })); n++;
    } catch (x) { aviso(/password/i.test(x?.name) ? 'Este PDF tem senha. Tire a senha antes de enviar.' : 'Não consegui abrir este arquivo.'); } }
  if (n) aviso(n > 1 ? 'Arquivos enviados' : 'Arquivo enviado');
}
function Pag({ d, n, w, pr }) { const r = useRef(); useEffect(() => { const e = r.current; let vivo = 1, ok = 0; const o = new IntersectionObserver(async ([x]) => { if (!x.isIntersecting || ok) return; ok = 1; const p = await d.getPage(n), k = w / p.getViewport({ scale: 1 }).width, c = await pinta(d, n, k * Math.min(2, devicePixelRatio || 1)); vivo && e.replaceChildren(c); }, { rootMargin: '600px' }); o.observe(e); return () => { vivo = 0; o.disconnect(); }; }, [d, w]); return <div class="apg" ref={r} style={{ width: w, height: w * pr }} />; }
export function Arquivo({ i }) {
  useS(); const a = arq(i), [d, sd] = useState(null), [er, ser] = useState(0), [z, sz] = useState(1), [pr, spr] = useState(1.414), m = useRef(), url = useRef('');
  useEffect(() => { let D; (async () => { try { const b = await bytes(a); if (!b) return ser(1); url.current = URL.createObjectURL(b); if (a.tipo === 'img') return sd('img'); D = await abrePdf(b); const v = (await D.getPage(1)).getViewport({ scale: 1 }); spr(v.height / v.width); sd(D); } catch { ser(1); } })(); return () => { D?.destroy?.(); URL.revokeObjectURL(url.current); }; }, [i]);
  if (!a) return <div class="pgv"><p>Este arquivo não está mais aqui.</p><B c="mg" onClick={() => vai('inicio')}>Voltar ao início</B></div>;
  const W = Math.round(Math.min(innerWidth - 40, 860) * z), volta = a.pasta ? 'pasta/' + a.pasta : 'espaco/' + a.esp, baixa = () => { const l = document.createElement('a'); l.href = url.current; l.download = a.nome + (a.tipo === 'pdf' ? '.pdf' : ''); l.click(); };
  return <div class="ed edl"><header class="ecu"><Ceu y={60} /><span data-ceu><Logo /></span><button type="button" class="b cu" data-ceu onClick={() => vai(volta)}><Ic n="ante" t={18} /><span>{a.nome}</span></button><span class="vao" /><div class="cap" data-ceu><B ic="menos" c="bi" aria-label="Diminuir" onClick={() => sz(Math.max(.5, z - .15))} /><b>{Math.round(z * 100)}%</b><B ic="mais" c="bi" aria-label="Aumentar" onClick={() => sz(Math.min(2.5, z + .15))} /></div><B ic="baixa" c="cu bi" data-ceu dica="Baixar" onClick={baixa} /></header><main class="emesa ame" ref={m}>{er ? <Vazio ic="arq" t="Não encontrei este arquivo neste aparelho" /> : !d ? <div class="apg" style={{ width: W, height: W * pr }} /> : d === 'img' ? <img src={url.current} alt={a.nome} style={{ width: W }} /> : Array.from({ length: d.numPages }, (_, k) => <Pag key={k} d={d} n={k + 1} w={W} pr={pr} />)}</main></div>;
}
