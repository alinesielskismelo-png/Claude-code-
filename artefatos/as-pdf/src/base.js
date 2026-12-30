/* AS PDF · base: utilidades, guarda dos dados e motor do PDF */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), copia = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const HEX = /^#[0-9a-f]{3,8}$/i, corOk = (c, p) => HEX.test(c || '') ? c : p;
const chao = s => { let o = ''; for (const c of s) { const n = c.length > 1 ? c : /\s/.test(c) ? ' ' : (c.normalize('NFD')[0] || c).toLowerCase(); o += n.length === c.length ? n : c; } return o; };

/* hora que nunca repete nem volta: decide qual versão é a mais nova */
let _hora = 0; const agora = () => _hora = Math.max(Date.now(), _hora + 1);
/* ---------- guarda ----------
   Neste aparelho: IndexedDB (o arquivo inteiro e as marcações).
   Com o banco da página ligado, as marcações e a estante também vão para lá.
   Duas abas ou dois aparelhos podem gravar o mesmo bloco: as listas são somadas por item, nunca trocadas inteiras.
   Vale a versão mais nova de cada item (em); o que foi apagado fica anotado em x, para não voltar. */
const LAPIDE = 180 * 864e5;
function soma(k, a, b) {
  if (!a || !b) return a || b; const novo = (b.em || 0) > (a.em || 0) ? b : a, est = k === 'estante'; if (!est && !k.startsWith('m-')) return novo;
  const c = est ? 'itens' : 'a', h = est ? i => i.aberto || 0 : i => i.em || 0, x = {}, m = new Map(), velho = Date.now() - LAPIDE;
  for (const o of [a.x, b.x]) for (const id in o || {}) if (o[id] > velho) x[id] = Math.max(x[id] || 0, o[id]);
  for (const i of [...(novo === a ? a : b)[c] || [], ...(novo === a ? b : a)[c] || []]) { const t = m.get(i.id); let v = !t || h(i) > h(t) ? i : t; if (est && t) v = { ...v, blocos: [...new Set([...t.blocos || [], ...i.blocos || []])] }; m.set(i.id, v); }
  for (const id in x) { const i = m.get(id); if (i && h(i) <= x[id]) m.delete(id); else if (i) delete x[id]; }
  return { ...novo, [c]: [...m.values()], x };
}
/* resumo de uma lista: se o do banco for diferente do somado, falta mandar alguma coisa */
const resumo = (k, v) => { const e = k === 'estante'; return !v ? '' : JSON.stringify([(v[e ? 'itens' : 'a'] || []).map(i => [i.id, (e ? i.aberto : i.em) || 0, e ? (i.blocos || []).length : 0].join(':')).sort(), Object.keys(v.x || {}).sort()]); };
const Guarda = (() => {
  let idb = null, nuvem = null, indo = null, espera = 4000, _tn; const mem = new Map(), arqs = new Map(), fila = new Set();
  const abre = new Promise(ok => { try { const r = indexedDB.open('as-pdf', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('arq'); };
    r.onsuccess = () => { idb = r.result; ok(); }; r.onerror = () => ok(); r.onblocked = () => ok(); } catch (e) { ok(); } });
  const tx = (loja, modo, f) => new Promise((ok, no) => { const t = idb.transaction(loja, modo), q = f(t.objectStore(loja)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); });
  const caminho = k => 'aspdf/' + k;
  async function liga() {
    await abre;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    try { nuvem = window.claude && claude.use ? await claude.use('db') : null; } catch (e) { nuvem = null; }
    if (nuvem) { try { if (idb) (await tx('kv', 'readonly', s => s.get('fila')) || []).forEach(k => fila.add(k)); } catch (e) {} addEventListener('online', () => envia()); envia(); }
    return !!nuvem;
  }
  async function le(k) { await abre; if (idb) try { const v = await tx('kv', 'readonly', s => s.get(k)); if (v !== undefined) return v; } catch (e) {} return copia(mem.get(k)); }
  async function leNuvem(k, certa) { if (!nuvem) return; const s = await nuvem.doc(caminho(k)).get(); if (certa && s.metadata && s.metadata.fromCache) throw new Error('sem resposta do banco'); return s.exists ? copia(s.data()) : undefined; }
  async function leMelhor(k) { const a = await le(k); let b, leu = false; try { b = await leNuvem(k, true); leu = !!nuvem; } catch (e) { try { b = await leNuvem(k); } catch (e) {} }
    const t = soma(k, a, b); if (leu && a && emLista(k) && resumo(k, t) !== resumo(k, b)) { fila.add(k); anota(); envia(); } return t; }
  const emLista = k => k === 'estante' || k.startsWith('m-');
  /* o banco não tem transação: se dois aparelhos gravarem no mesmo instante, um passa por cima do outro. Pouco depois confere e manda o que faltou */
  const _cf = new Map(); function confere(k) { if (!emLista(k)) return; clearTimeout(_cf.get(k)); _cf.set(k, setTimeout(async () => { _cf.delete(k); if (fila.has(k)) return;
    try { const v = await le(k), r = await leNuvem(k, true); if (v && resumo(k, soma(k, v, r)) !== resumo(k, r)) { fila.add(k); anota(); envia(); } } catch (e) { fila.add(k); anota(); clearTimeout(_tn); _tn = setTimeout(envia, espera); } }, 700 + Math.random() * 700)); }
  /* lê, soma e grava na mesma transação: outra aba não entra no meio */
  async function local(k, v) { mem.set(k, soma(k, v, mem.get(k))); await abre; if (!idb) return false;
    try { await tx('kv', 'readwrite', s => { const q = s.get(k); q.onsuccess = () => s.put(soma(k, v, q.result), k); }); return true; } catch (e) { return false; } }
  const anota = () => { if (idb) tx('kv', 'readwrite', s => s.put([...fila], 'fila')).catch(() => {}); };
  /* envia o que está na fila, um de cada vez; se o banco falhar, a fila fica guardada e tenta de novo */
  function envia() {
    if (!nuvem) return Promise.resolve(false); clearTimeout(_tn);
    return indo ||= (async () => { let ok = true;
      for (const k of [...fila]) { fila.delete(k); try { const v = await le(k); if (v === undefined) await nuvem.doc(caminho(k)).delete(); else { const r = await leNuvem(k, true), t = soma(k, v, r); await nuvem.doc(caminho(k)).set(copia(t)); confere(k); if (r) await local(k, t); } } catch (e) { fila.add(k); ok = false; } }
      anota(); return ok; })().finally(() => { indo = null; }).then(ok => { espera = ok ? 4000 : Math.min(espera * 2, 120000); if (fila.size) _tn = setTimeout(envia, ok ? 0 : espera); return ok; });
  }
  async function poe(k, v) { v = copia(v); const ok = await local(k, v); if (nuvem) { fila.add(k); anota(); const e = envia(); if (!ok) { await e; if (fila.has(k)) await envia(); if (fila.has(k)) throw new Error('não guardou'); return true; } }
    if (!ok) throw new Error('não guardou'); return true; }
  async function tira(k) { await abre; mem.delete(k); if (idb) try { await tx('kv', 'readwrite', s => s.delete(k)); } catch (e) {} if (nuvem) { fila.add(k); anota(); envia(); } }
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
