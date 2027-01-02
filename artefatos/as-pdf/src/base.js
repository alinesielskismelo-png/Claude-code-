/* AS PDF · base: utilidades, guarda dos dados e motor do PDF */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), copia = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
/* celular e tablet usam o ajuste de tom deles */
if (matchMedia('(pointer:coarse)').matches) document.documentElement.classList.add('fone');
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
/* listas de marcações (m-…) guardam em a; as de arquivos (e-…), pastas, etiquetas e anotações do Início, em itens */
const emLista = k => /^(m-|e-|pastas$|etiquetas$|recados$)/.test(k), campo = k => k.startsWith('m-') ? 'a' : 'itens';
const versao = i => Math.max(i.em || 0, i.aberto || 0, i.mod || 0);
/* num arquivo, onde parou e o que ela organizou são duas histórias: abrir num aparelho não desfaz a pasta escolhida no outro */
const ORG = ['nome', 'pasta', 'tags', 'fav', 'lixo', 'nuv', 'mod'];
function somaArq(a, b) { const [n, v] = (b.aberto || 0) > (a.aberto || 0) ? [b, a] : [a, b], o = (v.mod || 0) > (n.mod || 0) ? v : n, r = { ...n, blocos: [...new Set([...a.blocos || [], ...b.blocos || []])] }; for (const k of ORG) if (o[k] === undefined) delete r[k]; else r[k] = o[k];
  /* quem mexeu por último pode ainda não saber que o arquivo já subiu: o endereço da cópia nunca se perde na soma */
  const nuv = r.nuv || a.nuv || b.nuv; if (nuv) r.nuv = nuv; return r; }
function soma(k, a, b) {
  if (!a || !b) return a || b; const novo = (b.em || 0) > (a.em || 0) ? b : a; if (!emLista(k)) return novo;
  const c = campo(k), arq = k.startsWith('e-'), x = {}, m = new Map(), velho = Date.now() - LAPIDE;
  for (const o of [a.x, b.x]) for (const id in o || {}) if (o[id] > velho) x[id] = Math.max(x[id] || 0, o[id]);
  for (const i of [...(novo === a ? a : b)[c] || [], ...(novo === a ? b : a)[c] || []]) { const t = m.get(i.id); m.set(i.id, !t ? i : arq ? somaArq(t, i) : versao(i) > versao(t) ? i : t); }
  for (const id in x) { const i = m.get(id); if (i && versao(i) <= x[id]) m.delete(id); else if (i) delete x[id]; }
  return { ...novo, [c]: [...m.values()], x };
}
/* resumo de uma lista: se o do banco for diferente do somado, falta mandar alguma coisa */
const resumo = (k, v) => !v ? '' : JSON.stringify([(v[campo(k)] || []).map(i => [i.id, i.em || 0, i.aberto || 0, i.mod || 0, (i.blocos || []).length, i.nuv ? 1 : 0].join(':')).sort(), Object.keys(v.x || {}).sort()]);
const Guarda = (() => {
  let idb = null, nuvem = null, indo = null, espera = 4000, _tn, aoSomar = null; const mem = new Map(), arqs = new Map(), fila = new Set();
  const abre = new Promise(ok => { try { const r = indexedDB.open('as-pdf', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('arq'); };
    r.onsuccess = () => { idb = r.result; ok(); }; r.onerror = () => ok(); r.onblocked = () => ok(); } catch (e) { ok(); } });
  const tx = (loja, modo, f) => new Promise((ok, no) => { const t = idb.transaction(loja, modo), q = f(t.objectStore(loja)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); });
  const caminho = k => 'aspdf/' + k;
  async function liga() {
    await abre;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    try { nuvem = window.claude && claude.use ? await claude.use('db') : null; } catch (e) { nuvem = null; }
    /* no site: gravar por cima do que outro aparelho mudou é recusado. Chegam os dois lados; soma e manda de novo */
    if (nuvem && nuvem.somar) nuvem.somar(caminho(''), async (c, meu, atual) => { const k = c.slice(caminho('').length); await local(k, meu); if (atual) await local(k, atual); fila.add(k); anota(); envia(); if (aoSomar) aoSomar(); });
    if (nuvem) { try { if (idb) (await tx('kv', 'readonly', s => s.get('fila')) || []).forEach(k => fila.add(k)); } catch (e) {} addEventListener('online', () => envia()); envia(); }
    return !!nuvem;
  }
  async function le(k) { await abre; if (idb) try { const v = await tx('kv', 'readonly', s => s.get(k)); if (v !== undefined) return v; } catch (e) {} return copia(mem.get(k)); }
  async function leNuvem(k, certa) { if (!nuvem) return; const s = await nuvem.doc(caminho(k)).get(); if (certa && s.metadata && s.metadata.fromCache) throw new Error('sem resposta do banco'); return s.exists ? copia(s.data()) : undefined; }
  /* no site a página trabalha sobre uma cópia: busca o que mudou nos outros aparelhos. Sem internet, segue com a que tem */
  async function renova() { if (nuvem && nuvem.renovar) try { await nuvem.renovar(caminho('')); } catch (e) {} }
  async function leMelhor(k) { const a = await le(k); let b, leu = false; try { b = await leNuvem(k, true); leu = !!nuvem; } catch (e) { try { b = await leNuvem(k); } catch (e) {} }
    const t = soma(k, a, b); if (leu && a && emLista(k) && resumo(k, t) !== resumo(k, b)) { fila.add(k); anota(); envia(); } return t; }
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
  /* cópia do arquivo junto da página, para abrir em outro aparelho. No site cada envio vai até 4 MB: o arquivo maior segue em partes, e `nuv` guarda os códigos na ordem, separados por ponto. Word e PowerPoint vão dentro de um JSON, que é um dos tipos aceitos lá */
  let _as; const caixaArq = () => _as ||= (async () => { try { return window.claude && claude.use ? await claude.use('assets') : null; } catch (e) { return null; } })();
  const TETO = 32 * 1048576, b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(f); });
  const TOTAL = 200 * 1048576, NUV = /^[\w-]{8,80}(\.[\w-]{8,80}){0,99}$/;
  async function sobeUm(c, b, t) { for (let n = 0; ; n++) try { const r = await c.upload(b, { type: t }); return r && r.id || null; } catch (e) { if (n > 1 || e && /too_large|invalid|not_granted/.test(e.code)) throw e; await new Promise(ok => setTimeout(ok, 1500 * (n + 1))); } }
  async function leUm(c, id) { if (c && c.read) { const r = await c.read(id); return r instanceof Blob ? r : r && new Blob([r.data || r.bytes || r]); } const r = await fetch('/_blob/' + id); return r.ok ? r.blob() : null; }
  async function sobeArq(tipo, f, dono) { const c = await caixaArq(); if (!c || !c.upload) return null; const P = c.maxBytes || 0; let b = f, t = f.type; if (tipo === 'pdf') t = 'application/pdf'; else if (tipo !== 'img') { if (f.size > (P ? TOTAL : TETO) * .74) return null; b = new Blob([JSON.stringify({ aspdf: 1, tipo, dados: await b64(f) })], { type: t = 'application/json' }); }
    if (b.size > (P ? TOTAL : TETO)) return null; if (!P || b.size <= P) return sobeUm(c, b, t);
    /* anota cada parte que chegou: se a internet cair ou a página fechar no meio, o envio continua de onde parou, sem deixar parte perdida no site */
    const k = 'up-' + dono, g = (await leMelhor(k))?.v, l = g && g.p === P && g.t === b.size ? [...g.l] : [];
    for (let i = l.length * P; i < b.size; i += P) { const id = await sobeUm(c, b.slice(i, i + P), 'application/octet-stream'); if (!id) return null; l.push(id); await poe(k, { v: { p: P, t: b.size, l }, em: agora() }).catch(() => {}); } return l.join('.'); }
  /* fim do envio: some a anotação; com `partes`, o arquivo foi excluído antes de acabar e o que já tinha subido sai do site */
  async function fimEnvio(dono, partes) { const k = 'up-' + dono, g = (await leMelhor(k))?.v; if (!g) return; if (partes) await tiraNuv(g.l.join('.')); await tira(k); }
  const sumiu = () => Object.assign(new Error('o arquivo não está no site'), { code: 'not_found' });
  async function desceUm(c, n) { for (let k = 0; ; k++) try { const x = await leUm(c, n); if (!x) throw sumiu(); return x; } catch (e) { if (k > 1) throw e; await new Promise(ok => setTimeout(ok, 700 * (k + 1))); } }
  /* no site nada fica no aparelho: os arquivos trazidos ficam na memória, e só os últimos, para não pesar no celular */
  const _veio = new Map(); function guardaVeio(id, b) { _veio.delete(id); _veio.set(id, b.size); let t = 0; for (const [k, n] of [..._veio].reverse()) { t += n; if (t > 128 * 1048576 && k !== id) { _veio.delete(k); arqs.delete(k); } } }
  async function desceArq(id, tipo, nuv) { if (!NUV.test(nuv || '')) return; const c = await caixaArq(), ns = nuv.split('.'), l = new Array(ns.length); let q = 0;
    const puxa = async () => { while (q < ns.length) { const k = q++; try { l[k] = await desceUm(c, ns[k]); } catch (e) { q = ns.length; throw e; } } }; await Promise.all([puxa(), puxa(), puxa()]); let b = l.length > 1 || tipo === 'pdf' ? new Blob(l, { type: tipo === 'pdf' ? 'application/pdf' : '' }) : l[0];
    if (tipo !== 'pdf' && tipo !== 'img') { const j = JSON.parse(await b.text()), s = atob(j.dados), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); b = new Blob([u]); } if (!await poeArq(id, b)) guardaVeio(id, b); return b; }
  async function tiraNuv(nuv) { try { const c = await caixaArq(); if (c && c.delete && nuv) for (const n of nuv.split('.')) await c.delete(n); } catch (e) {} }
  async function tiraArq(id) { arqs.delete(id); await abre; if (idb) try { await tx('arq', 'readwrite', s => s.delete(id)); } catch (e) {} }
  return { liga, renova, somou: f => { aoSomar = f; }, le, leMelhor, poe, tira, poeArq, leArq, tiraArq, sobeArq, fimEnvio, desceArq, tiraNuv };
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
/* no app do computador, a biblioteca vem da cópia guardada no aparelho; no site e no claude.ai, do endereço de sempre */
let _cop; const fonte = async u => { try { _cop ||= window.claude && claude.use ? Promise.race([claude.use('bibliotecas'), new Promise((_, no) => setTimeout(no, 2000))]) : Promise.reject(); return await (await _cop).url(u) || u; } catch (e) { return u; } };
const script = async u => { const src = await fonte(u); return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('Não carregou ' + u)); }; document.head.append(s); }); };
function motor() {
  return _pdfjs ||= (async () => {
    let base; for (const b of PJS) try { await script(b + 'pdf.min.js'); base = b; break; } catch (e) {}
    if (!base) { _pdfjs = null; throw new Error('O leitor precisa de internet para abrir o primeiro PDF. Confira a conexão e tente de novo.'); }
    const w = new Worker(URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(await fonte(base + 'pdf.worker.min.js'))})`], { type: 'text/javascript' })));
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
