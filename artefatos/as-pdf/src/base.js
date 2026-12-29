/* AS PDF · base: utilidades, guarda dos dados e motor do PDF */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), copia = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const HEX = /^#[0-9a-f]{3,8}$/i, corOk = (c, p) => HEX.test(c || '') ? c : p;
const chao = s => { let o = ''; for (const c of s) { const n = c.length > 1 ? c : /\s/.test(c) ? ' ' : (c.normalize('NFD')[0] || c).toLowerCase(); o += n.length === c.length ? n : c; } return o; };

/* ---------- guarda ----------
   Neste aparelho: IndexedDB (o arquivo inteiro e as marcações).
   Com o banco da página ligado (claude.ai ou o site), as marcações e a estante também vão para lá. */
const Guarda = (() => {
  let idb = null, nuvem = null; const mem = new Map(), arqs = new Map();
  const abre = new Promise(ok => { try { const r = indexedDB.open('as-pdf', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('arq'); };
    r.onsuccess = () => { idb = r.result; ok(); }; r.onerror = () => ok(); r.onblocked = () => ok(); } catch (e) { ok(); } });
  const tx = (loja, modo, f) => new Promise((ok, no) => { const t = idb.transaction(loja, modo), q = f(t.objectStore(loja)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); });
  const caminho = k => 'aspdf/' + k;
  async function liga() {
    await abre;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    try { nuvem = window.claude && claude.use ? await claude.use('db') : null; } catch (e) { nuvem = null; }
    return !!nuvem;
  }
  async function le(k) { await abre; if (idb) try { const v = await tx('kv', 'readonly', s => s.get(k)); if (v !== undefined) return v; } catch (e) {} return copia(mem.get(k)); }
  async function leNuvem(k) { if (!nuvem) return; const s = await nuvem.doc(caminho(k)).get(); return s.exists ? copia(s.data()) : undefined; }
  /* fica com a mais nova entre a do aparelho e a da nuvem */
  async function leMelhor(k) { const a = await le(k); let b; try { b = await leNuvem(k); } catch (e) {} return b && (!a || (b.em || 0) > (a.em || 0)) ? b : a; }
  async function poe(k, v) { v = copia(v); await abre; mem.set(k, v); let ok = false; if (idb) try { await tx('kv', 'readwrite', s => s.put(v, k)); ok = true; } catch (e) {}
    if (nuvem) { try { await nuvem.doc(caminho(k)).set(v); ok = true; } catch (e) { if (!ok) throw e; } } return ok; }
  async function tira(k) { await abre; mem.delete(k); if (idb) try { await tx('kv', 'readwrite', s => s.delete(k)); } catch (e) {} if (nuvem) try { await nuvem.doc(caminho(k)).delete(); } catch (e) {} }
  async function poeArq(id, blob) { arqs.set(id, blob); await abre; if (idb) try { await tx('arq', 'readwrite', s => s.put(blob, id)); return true; } catch (e) {} return false; }
  async function leArq(id) { if (arqs.has(id)) return arqs.get(id); await abre; if (idb) try { return await tx('arq', 'readonly', s => s.get(id)); } catch (e) {} }
  async function tiraArq(id) { arqs.delete(id); await abre; if (idb) try { await tx('arq', 'readwrite', s => s.delete(id)); } catch (e) {} }
  return { liga, le, leMelhor, poe, tira, poeArq, leArq, tiraArq };
})();

/* identidade do arquivo: tamanho + começo, meio e fim. Reabrir o mesmo arquivo devolve as marcações. */
async function digital(f) {
  const n = 65536, p = [0, Math.max(0, (f.size >> 1) - n / 2), Math.max(0, f.size - n)];
  let a = 0xdeadbeef ^ f.size, b = 0x41c6ce57 ^ f.size;
  for (const i of p) for (const x of new Uint8Array(await f.slice(i, i + n).arrayBuffer())) { a = Math.imul(a ^ x, 2654435761); b = Math.imul(b ^ x, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (a >>> 0).toString(36) + (b >>> 0).toString(36) + f.size.toString(36);
}

/* ---------- motor ---------- */
const PJS = ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', 'https://unpkg.com/pdfjs-dist@3.11.174/build/'];
let _pdfjs, _worker;
const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('Não carregou ' + u)); }; document.head.append(s); });
function motor() {
  return _pdfjs ||= (async () => {
    let base; for (const b of PJS) try { await script(b + 'pdf.min.js'); base = b; break; } catch (e) {}
    if (!base) { _pdfjs = null; throw new Error('O leitor precisa de internet para abrir o primeiro PDF. Confira a conexão e tente de novo.'); }
    const w = new Worker(URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(base + 'pdf.worker.min.js')})`], { type: 'text/javascript' })));
    _worker = new pdfjsLib.PDFWorker({ port: w }); return pdfjsLib;
  })();
}
/* PDF: lê só os pedaços que a tela pede, direto do arquivo. É isso que deixa abrir processo de centenas de MB. */
async function abrePDF(f, pedeSenha) {
  const L = await motor();
  class Pedacos extends L.PDFDataRangeTransport { requestDataRange(a, b) { f.slice(a, b).arrayBuffer().then(x => this.onDataRange(a, new Uint8Array(x)), () => this.abort()); } }
  const t = L.getDocument({ range: new Pedacos(f.size, null), worker: _worker, rangeChunkSize: 262144, disableAutoFetch: true, disableStream: true, isEvalSupported: false });
  t.onPassword = (manda, motivo) => pedeSenha(motivo === 2).then(s => s === null ? t.destroy() : manda(s));
  const d = await t.promise;
  return { tipo: 'pdf', n: d.numPages, pag: i => d.getPage(i + 1), sumario: () => d.getOutline(), destino: async x => { if (typeof x === 'string') x = await d.getDestination(x); if (!x) return null; return typeof x[0] === 'object' ? d.getPageIndex(x[0]) : x[0]; }, fecha: () => t.destroy() };
}
async function abreImagem(f) {
  const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode();
  const w = 595, h = Math.round(595 * im.naturalHeight / im.naturalWidth);
  return { tipo: 'img', n: 1, im, w, h, sumario: async () => null, fecha: () => URL.revokeObjectURL(u) };
}
