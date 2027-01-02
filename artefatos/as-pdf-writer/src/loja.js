/* AS Writer · onde tudo fica guardado.
   Um estado só, guardado no aparelho (IndexedDB) a cada mudança. Fotos, arquivos e gravações ficam em registros próprios:
   f: imagem, a: gravação, p: arquivo. Espaço guarda pastas, arquivos, cadernos, lembretes, post-its e rascunho; caderno guarda notas. */
import { useState, useLayoutEffect } from 'preact/hooks';
import IMG from 'virtual:imagens';
import { exemplo } from './exemplo.js';

export const S = { pronto: false };
const ouv = new Set(); let fila = 0, erroSalvar = null;
export const avisa = () => ouv.forEach(f => f());
export function useS() { const [, p] = useState(0); useLayoutEffect(() => { const f = () => p(x => x + 1); ouv.add(f); return () => ouv.delete(f); }, []); return S; }
export function muda(f) { f(S); avisa(); guarda(); }
export const id = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* banco do aparelho */
let bd; const abre = () => bd ||= new Promise((ok, no) => { const r = indexedDB.open('as-pdf-writer-3', 1); r.onupgradeneeded = () => r.result.createObjectStore('t'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const tx = async (m, f) => { const d = await abre(); return new Promise((ok, no) => { const t = d.transaction('t', m), q = f(t.objectStore('t')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); };
export const le = k => tx('readonly', s => s.get(k)), poe = (k, v) => tx('readwrite', s => s.put(v, k)), tira = k => tx('readwrite', s => s.delete(k));
const CAMPOS = ['perfil', 'espacos', 'pastas', 'arquivos', 'cadernos', 'notas', 'etiquetas', 'lembretes', 'eventos', 'agendas', 'postits', 'rascunhos', 'links', 'gravs', 'inicio', 'ui'];
export async function salvaJa() { clearTimeout(fila); fila = 0; try { await poe('estado', JSON.parse(JSON.stringify(Object.fromEntries(CAMPOS.map(k => [k, S[k]]))))); erroSalvar = null; } catch (e) { if (!erroSalvar) { erroSalvar = e; aviso('Não consegui guardar neste aparelho. Libere espaço e tente de novo.'); } } }
export function guarda() { if (!fila) fila = setTimeout(salvaJa, 250); }
addEventListener('pagehide', () => fila && salvaJa()); document.addEventListener('visibilitychange', () => document.hidden && fila && salvaJa());

/* imagens da casa viram endereços curtos: a página não repete megabytes de texto */
for (const k in IMG) { const [c, d] = IMG[k].split(','), b = atob(d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); IMG[k] = URL.createObjectURL(new Blob([u], { type: c.slice(5, -7) })); }
export const fotos = {};
export async function inicia() {
  let e; try { e = await le('estado'); const d = await abre(); await new Promise(ok => { const c = d.transaction('t').objectStore('t').openCursor(IDBKeyRange.bound('f:', 'f:\uffff')); c.onsuccess = () => { const q = c.result; if (!q) return ok(); fotos[q.key.slice(2)] = q.value; q.continue(); }; c.onerror = ok; }); } catch { aviso('O navegador bloqueou o armazenamento. O que você escrever agora não ficará guardado.'); }
  Object.assign(S, exemplo(), e || {}); S.pronto = true;
  const lim = Date.now() - 30 * 864e5, vive = n => !n.lixo || n.lixo > lim; S.arquivos.filter(a => !vive(a)).forEach(a => tira('p:' + a.id)); for (const k of ['notas', 'cadernos', 'arquivos']) S[k] = S[k].filter(vive); avisa();
}
/* fotos: reduzidas ao tamanho de uso, guardadas à parte */
export async function guardaFoto(arq, mx = 1600) {
  const u = URL.createObjectURL(arq); try { const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, mx / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const f = id('f'), d = c.toDataURL(arq.type === 'image/png' ? 'image/png' : 'image/jpeg', .88); fotos[f] = d; await poe('f:' + f, d); return { f, w: c.width, h: c.height }; } catch { aviso('Este arquivo não é uma imagem que eu consiga abrir.'); return null; } finally { URL.revokeObjectURL(u); }
}
export const img = k => !k ? '' : IMG[k] || fotos[k] || (/^(https?:|data:)/.test(k) ? k : '');
export const imgsDaCasa = () => Object.keys(IMG);
export function escolheFoto(mx) { return new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => ok(i.files[0] ? await guardaFoto(i.files[0], mx) : null); i.oncancel = () => ok(null); i.click(); }); }

/* colar: pega a imagem que estiver na área de transferência */
export async function colaFoto(mx) { try { for (const i of await navigator.clipboard.read()) { const t = i.types.find(t => t.startsWith('image/')); if (t) return await guardaFoto(await i.getType(t), mx); } aviso('Não há imagem copiada. Copie uma e tente de novo.'); } catch { aviso('Com a janela aberta, use o comando de colar do teclado.'); } return null; }

/* avisos com desfazer */
export const av = { v: null }; let avt;
export function aviso(t, des) { av.v = { t, des, k: Date.now() }; clearTimeout(avt); avt = setTimeout(() => { av.v = null; avisa(); }, des ? 7000 : 4200); avisa(); }

/* janelas */
export const jan = { v: null };
export const janela = (n, p = {}) => { jan.v = { n, p }; avisa(); }, fecha = () => { jan.v = null; avisa(); };

/* endereço: #inicio, #nota/id … */
export const rota = () => { const [a, ...r] = decodeURIComponent(location.hash.slice(1) || 'inicio').split('/'); return { a, r }; };
export const vai = h => { location.hash = h; };

/* datas: sempre AAAA-MM-DD, no fuso de quem usa */
const p2 = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, D = s => new Date(s + 'T12:00:00'), hoje = () => iso(new Date());
export const soma = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const f = o => s => D(s).toLocaleDateString('pt-BR', o), M = t => t[0].toUpperCase() + t.slice(1);
export const longa = s => M(f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })(s)), semAno = s => M(f({ weekday: 'long', day: 'numeric', month: 'long' })(s)), mesAno = s => M(f({ month: 'long', year: 'numeric' })(s)).replace(' de ', ' '), diaSem = s => f({ weekday: 'short' })(s).replace('.', ''), curta = s => f({ day: '2-digit', month: '2-digit', year: '2-digit' })(s);
export const perto = s => { const h = hoje(); return s === h ? 'Hoje' : s === soma(h, -1) ? 'Ontem' : s === soma(h, 1) ? 'Amanhã' : curta(s); };
export const segunda = s => soma(s, -((D(s).getDay() + 6) % 7));
export const hora = h => { const [a, b] = h.split(':'); return +a + 'h' + (b === '00' ? '' : b); };

/* consultas */
export const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const puro = h => { const d = new DOMParser().parseFromString(String(h || '').replace(/<\/(p|li|h\d|div)>|<br>/g, ' $&'), 'text/html'); return d.body.textContent.replace(/\s+/g, ' ').trim(); };
export const cad = i => S.cadernos.find(c => c.id === i), esp = i => S.espacos.find(c => c.id === i), etq = i => S.etiquetas.find(c => c.id === i), nota = i => S.notas.find(c => c.id === i);
export const pasta = i => S.pastas.find(c => c.id === i), arq = i => S.arquivos.find(c => c.id === i), arquivos = () => S.arquivos.filter(a => !a.lixo);
export const cadernos = () => S.cadernos.filter(c => !c.lixo), notas = () => S.notas.filter(n => !n.lixo && !cad(n.cad)?.lixo);
export const doCad = i => notas().filter(n => n.cad === i).sort((a, b) => a.dia.localeCompare(b.dia) || a.criado - b.criado);
export const recentes = () => notas().sort((a, b) => b.alt - a.alt);
export const filhos = (L, p) => L.filter(e => (e.pai || null) === (p || null));
export const ramo = (L, i) => [i, ...L.filter(e => e.pai === i).flatMap(e => ramo(L, e.id))];
export const trilha = (L, i) => { const r = []; let e = L.find(x => x.id === i); while (e && r.length < 9) { r.unshift(e); e = L.find(x => x.id === e.pai); } return r; };
export const ultimoUso = c => Math.max(c.criado, ...S.notas.filter(n => n.cad === c.id && !n.lixo).map(n => n.alt));

/* ações que aparecem em mais de um lugar */
export function novaNota(o) { const n = { id: id('n'), titulo: '', html: '', obs: [], tags: [], salvas: [], header: { t: 'cor', cor: '#0C1650' }, criado: Date.now(), alt: Date.now(), ...o }; muda(s => s.notas.push(n)); vai('nota/' + n.id); return n; }
export function lixoNota(i) { muda(() => { nota(i).lixo = Date.now(); }); aviso('Anotação no lixo', () => muda(() => { delete nota(i).lixo; })); }
export function lixoCad(i) { muda(() => { cad(i).lixo = Date.now(); }); aviso('Caderno no lixo', () => muda(() => { delete cad(i).lixo; })); }
export function lixoArq(i) { muda(() => { arq(i).lixo = Date.now(); }); aviso('Arquivo no lixo', () => muda(() => { delete arq(i).lixo; })); }
export function some(lista, i, t) { const a = S[lista], p = a.findIndex(x => x.id === i), x = a[p]; if (p < 0) return; muda(() => a.splice(p, 1)); aviso(t, () => muda(() => S[lista].splice(Math.min(p, S[lista].length), 0, x))); }
export const paraHtml = t => t.split('\n').map(l => `<p>${l.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</p>`).join('');
