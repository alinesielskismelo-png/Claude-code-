/* AS PDF · leitor: abrir, folhas na tela, zoom, busca e painel da esquerda */
const PADRAO = {
  cores: ['#FFE45E', '#FFB8D2', '#A9D8FF', '#FFC59E'], iCor: 0,
  sub: { cor: '#E0202B', esp: 1.6 }, risca: { cor: '#E0202B', esp: 1.6 },
  texto: { fonte: 'arial', serifa: 'sans', tam: 14, neg: false, ita: false, sub: false, ris: false, al: 'justify', cor: '#1E2B4D', fundo: '' },
  traco: { cor: '#E0202B', esp: 2, estilo: 'sol', ini: false, fim: true, ponta: 'cheia' },
  fig: { cor: '#E0202B', fundo: '', esp: 2, estilo: 'sol' },
  post: 'rosa', abaAd: 'post', nota: { icone: 'balao', cor: '#FFD257' }, ver: 'uma', papel: 'branca', vel: 1, voz: '', recentes: [], esq: true, dir: true, abaEsq: 'pag'
};
const A = { itens: [], pastas: [], etq: [], rec: [], xp: {}, xe: {}, xr: {}, abas: [], id: null, doc: null, m: new Map(), ferr: 'mao', pref: copia(PADRAO), z: 1, modo: 'larg', tam: [], topo: [], f: new Map(), sel: null, texto: new Map(), sujos: new Set(), x: {}, xi: {}, vez: 0 };
const mesa = $('#mesa'), rolo = $('#rolo');
const VAO = 18, celular = () => innerWidth < 760;
/* escala da interface em vigor: o que é medido na tela vira medida de estilo dividindo por ela */
const esc1 = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--esc')) || 1;
/* celular e tablet têm um limite de tamanho de tela desenhada, também deitados: acima dele a folha sairia em branco */
const FONE = document.documentElement.classList.contains('fone');

/* ---------- avisos e janelas próprias (a página não pode usar alert) ---------- */
let _av; function aviso(t, erro) { const e = $('#aviso'); e.textContent = t; e.className = 'on' + (erro ? ' erro' : ''); clearTimeout(_av); _av = setTimeout(() => e.className = '', erro ? 7000 : 3200); }
function pergunta({ titulo, texto = '', campo, rotulo, valor = '', sim = 'Confirmar', nao = 'Cancelar', perigo }) {
  return new Promise(ok => { const j = $('#janela'); j.innerHTML = `<form><h2>${esc(titulo)}</h2>${texto ? `<p>${esc(texto)}</p>` : ''}${campo ? `${rotulo ? `<label for="jcampo">${esc(rotulo)}</label>` : ''}<input id="jcampo" type="${campo}" autocomplete="off" maxlength="200" value="${esc(valor)}" ${rotulo ? '' : `aria-label="${esc(titulo)}"`}>` : ''}<div class="fim"><button type="button" class="b" data-n>${esc(nao)}</button><button class="b ${perigo ? 'perigo' : 'cheio'}">${esc(sim)}</button></div></form>`;
    const fim = v => { j.close(); j.innerHTML = ''; ok(v); }; $('[data-n]', j).onclick = () => fim(null); j.oncancel = e => { e.preventDefault(); fim(null); };
    $('form', j).onsubmit = e => { e.preventDefault(); fim(campo ? $('#jcampo').value : true); }; j.showModal(); if (campo) { $('#jcampo').focus(); $('#jcampo').select(); } });
}

/* ---------- guardar ---------- */
let _tg, _gravando = Promise.resolve();
function situacao(t) { const s = $('#sit'); s.dataset.s = t; s.lastElementChild.textContent = t === 'erro' ? 'Não guardou' : ''; }
function agenda(o) { A.sujos.add(o); situacao('indo'); clearTimeout(_tg); _tg = setTimeout(grava, 450); }
const _falta = new Map(); /* o que ainda não foi gravado, já com o conteúdo: trocar de arquivo no meio de uma falha não perde nada */
/* os arquivos ficam em 16 gavetas: mudar a posição de um não regrava a biblioteca inteira */
const NG = 16, gavetaDe = id => { let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % NG; }, _ult = new Map();
const gavetas = () => { const g = Array.from({ length: NG }, () => ({ itens: [], x: {} })); A.itens.forEach(i => g[gavetaDe(i.id)].itens.push(i)); for (const id in A.xi) g[gavetaDe(id)].x[id] = A.xi[id]; return g; };
/* o site aceita até 1 MB por bloco de 40 páginas: se um dia passar, sai só a cópia do texto dos destaques, nunca a marcação */
const cabe = v => { if (JSON.stringify(v).length > 8e5) for (const a of v.a) if (a.r && a.txt && a.txt.length > 60) a.txt = a.txt.slice(0, 60); return v; };
function grava() {
  clearTimeout(_tg); const s = [...A.sujos], id = A.id; A.sujos.clear(); if (!s.length && !_falta.size) return _gravando;
  for (const o of s) { const em = agora();
    if (o === 'pref') _falta.set(o, copia({ v: A.pref, em })); else if (o === 'pastas') _falta.set(o, copia({ itens: A.pastas, x: A.xp, em })); else if (o === 'etiquetas') _falta.set(o, copia({ itens: A.etq, x: A.xe, em })); else if (o === 'recados') _falta.set(o, copia({ itens: A.rec, x: A.xr, em }));
    else if (o === 'estante') { _falta.set('abas', { v: [...A.abas], em }); gavetas().forEach((g, n) => { const k = 'e-' + n, j = JSON.stringify(g); if ((_ult.get(k) || '{"itens":[],"x":{}}') === j) return; _ult.set(k, j); _falta.set(k, { ...JSON.parse(j), em }); }); }
    else if (id) { const b = +o.slice(1); _falta.set(`m-${id}-${b}`, cabe(copia({ a: [...A.m.values()].filter(x => (x.p / 40 | 0) === b), x: A.x[b] || {}, em }))); } }
  return _gravando = _gravando.then(() => Promise.all([..._falta].map(([k, v]) => Guarda.poe(k, v).then(() => { if (_falta.get(k) === v) _falta.delete(k); })))).then(() => { if (!A.sujos.size && !_falta.size) situacao('ok'); }, () => { situacao('erro'); aviso('Não consegui guardar a última mudança. Vou tentar de novo em instantes.', 1); clearTimeout(_tg); _tg = setTimeout(grava, 5000); });
}
const gPref = () => agenda('pref');
addEventListener('pagehide', grava); document.addEventListener('visibilitychange', () => document.hidden && (guardaPos(), grava()));

/* ---------- abrir arquivo ---------- */
const item = id => A.itens.find(x => x.id === id);
let prontoOk; const pronto = new Promise(r => prontoOk = r);
const TIPOS = { pdf: 'pdf', docx: 'docx', pptx: 'pptx' };
const tipoDe = f => { const ext = ((f.name || '').split('.').pop() || '').toLowerCase(); return f.type === 'application/pdf' ? 'pdf' : TIPOS[ext] || (/^image\/(png|jpe?g|webp|gif)$/.test(f.type) ? 'img' : null); };
async function recebe(files) {
  await pronto; const l = [];
  for (const f of files) { const nome = f.name || 'Documento', tipo = tipoDe(f); if (!tipo) { aviso(/\.(doc|ppt)$/i.test(nome) ? `"${nome}" está no formato antigo do Office. Abra no ${/doc$/i.test(nome) ? 'Word e salve como .docx' : 'PowerPoint e salve como .pptx'}.` : `"${nome}" não abre aqui. Envie PDF, Word, PowerPoint ou imagem.`, 1); continue; } l.push({ f, tipo, id: await digital(f), nome: nome.replace(/\.[^.]+$/, '') }); }
  if (l.length) subir(l);
}
const motorDe = (tipo, blob, senha) => tipo === 'img' ? abreImagem(blob) : tipo === 'docx' ? abreDocx(blob) : tipo === 'pptx' ? abrePptx(blob) : abrePDF(blob, senha);
const primeira = async d => d.tipo === 'img' ? [d.w, d.h] : d.tipo === 'dom' ? [d.F[0].w, d.F[0].h] : (v => [v.width, v.height])((await d.pag(0)).getViewport({ scale: 1 }));
/* o arquivo que está no site; se este aparelho ainda não sabe que ele subiu, pergunta antes de desistir */
async function traz(it) {
  if (!it.nuv && A.sinc) await A.sinc().catch(() => {}); if (it.nuv) try { const b = await Guarda.desceArq(it.id, it.tipo, it.nuv); if (b) return b; } catch (e) { if (!e || e.code !== 'not_found') throw new Error(`"${it.nome}" não chegou até aqui. Confira a internet e abra de novo.`); _perdeu.add(it.id); }
  throw new Error(`Escolha "${it.nome}" de novo no aparelho. As marcações continuam lá.`);
}
function espera(it) { document.body.dataset.tela = 'ler'; $('#abrindo').hidden = false; $('#abrindo b').textContent = it.nome; topo(); }
async function abre(id) {
  const it = item(id); if (!it) return; guardaPos(); await grava();
  const vez = ++A.vez; let blob = await Guarda.leArq(id), falta = '';
  if (!blob) { fechaDoc(); espera(it); try { blob = await traz(it); } catch (e) { falta = e.message; } if (vez !== A.vez) return; }
  if (!blob) { casa(); aviso(falta, 1); return; }
  if (!it.nuv) mandaNuvem(it, blob);
  fechaDoc(); espera(it);
  try {
    const d = await motorDe(it.tipo, blob, m => pergunta({ titulo: m ? 'Senha incorreta' : 'Este PDF tem senha', texto: m ? 'Confira e digite de novo.' : 'Digite a senha para abrir. Ela não fica guardada.', campo: 'password', sim: 'Abrir' }));
    if (vez !== A.vez) return d.fecha();
    const v0 = await primeira(d);
    const bl = await Promise.all((it.blocos || []).map(b => Guarda.leMelhor(`m-${id}-${b}`)));
    if (vez !== A.vez) return d.fecha();
    A.id = id; A.doc = d; A.blob = blob; A.tam = Array.from({ length: d.n }, (_, i) => d.tipo === 'dom' ? [d.F[i].w, d.F[i].h] : [...v0]); A.certo = new Uint8Array(d.n);
    A.m = new Map(); A.x = {}; recolhe(it.blocos || [], bl); faltaSubir(); A.feito = []; A.refeito = []; A.texto = new Map(); A.sel = null;
    it.n = d.n; it.aberto = agora(); if (!A.abas.includes(id)) A.abas.push(id); if (A.abas.length > 8) A.abas.shift(); agenda('estante');
    A.modo = 'larg'; A.z = zoomDe('larg'); A.larg = 0; arruma(); irPara(it.pos ? it.pos.p : 0, it.pos ? it.pos.y : 0);
    $('#abrindo').hidden = true; topo(); esquerda(); direita(); refazBt(); medidas(vez); capa(it);
  } catch (e) { if (vez !== A.vez) return; $('#abrindo').hidden = true; casa(); const m = String(e && e.name) === 'InvalidPDFException' ? 'Este PDF está danificado e não abriu.' : /destroy|terminated/i.test(e && e.message) ? '' : 'Não consegui abrir: ' + (e && e.message || e); if (m) aviso(m, 1); }
}
/* junta à tela as marcações lidas; o mesmo item em dois blocos fica com a versão mais nova */
function recolhe(ns, bl) { const fs = new Set(); bl.forEach((b, i) => { if (!b) return; A.x[ns[i]] = { ...b.x, ...A.x[ns[i]] }; for (const a of b.a || []) { const t = A.m.get(a.id), m = A.x[a.p / 40 | 0]; if (t && (t.em || 0) >= (a.em || 0) || m && m[a.id] >= (a.em || 0)) continue; if (t) fs.add(t.p); A.m.set(a.id, a); fs.add(a.p); } }); return fs; }
/* o banco respondeu depois de um arquivo já aberto: traz o que foi marcado em outro aparelho, sem tocar no que está sendo editado */
async function atualiza() { const id = A.id, it = item(id); if (!A.doc || !it || A.edita || A.sel) return; const ns = [...it.blocos || []], bl = await Promise.all(ns.map(b => Guarda.leMelhor(`m-${id}-${b}`))); if (A.id !== id || A.edita || A.sel) return; for (const p of recolhe(ns, bl)) { const F = A.f.get(p); if (F) { desenhaMarcas(F); desenhaObs(F); } } listaViva(); nums(); }
function fechaDoc() { if (typeof sairEdicao === 'function') { sairEdicao(); fechaNota(); mini(); } A.f.forEach(tiraFolha); A.f.clear(); rolo.innerHTML = ''; if (typeof cala === 'function') cala(); if (A.doc) A.doc.fecha(); if (_io) _io.disconnect(); A.doc = null; A.escuro = null; A.id = null; A.sel = null; A.m = new Map(); A.x = {}; A.busca = null; $('#busca').value = ''; $('#quais').textContent = ''; }
/* página deitada aparece maior que a em pé: a capa dela nasce com mais definição */
async function capaCv(d) { const c = await miniatura(0, 360, d); return c.width > c.height * 1.15 ? miniatura(0, 720, d) : c; }
async function capa(it, d = A.doc) {
  if (it.capa) return; try { const c = await capaCv(d), v = c.toDataURL('image/jpeg', .8); await Guarda.poe('capa-' + it.id, { v, em: Date.now() }); it.capa = 1; agenda('estante'); return v; } catch (e) {}
}
function guardaPos() { const it = A.doc && item(A.id); if (!it) return; const a = ancora(); it.pos = { p: a.p, y: Math.round(a.y) }; it.pg = A.pag || 0; it.q = A.m.size; it.mk = resumoMk(); A.sujos.add('estante'); }
/* o que o Início mostra deste arquivo: páginas salvas e post-its escritos */
const soTexto = h => { const d = new DOMParser().parseFromString(String(h || '').replace(/<\/?(br|div|p|li|ul|ol)\b[^>]*>/gi, ' $&'), 'text/html'); return (d.body.textContent || '').replace(/[\u00ad\u200b]/g, '').replace(/\s+/g, ' ').trim(); };
function resumoMk() { const n = []; for (const a of A.m.values()) if (a.t === 'post') { const t = soTexto(a.html).slice(0, 160); if (t) n.push([a.id, a.p, a.cor, t, a.em || 0]); } return n.length ? { n: n.sort((x, y) => y[4] - x[4]).slice(0, 24) } : undefined; }

/* tamanho real de cada folha, em segundo plano, sem mexer no que está na tela */
async function medidas(vez) {
  const doc = A.doc; if (doc.tipo !== 'pdf') return; let mudou = false;
  for (let i = 0; i < doc.n; i++) {
    if (vez !== A.vez) return; if (A.certo[i]) continue;
    try { const g = await doc.pag(i); if (vez !== A.vez) return; mudou = mede(i, g) || mudou; } catch (e) {}
    if (i % 40 === 39 || i === doc.n - 1) { if (mudou && vez === A.vez) { refaz(); mudou = false; } await new Promise(r => setTimeout(r, 30)); }
  }
}
function mede(i, pg) { A.certo[i] = 1; const v = pg.getViewport({ scale: 1 }), t = A.tam[i]; if (Math.abs(t[0] - v.width) < .5 && Math.abs(t[1] - v.height) < .5) return false; A.tam[i] = [v.width, v.height]; return true; }

/* ---------- disposição e zoom ---------- */
/* duas páginas lado a lado, como livro aberto: cada par divide a mesma linha */
const duas = () => A.doc && A.doc.n > 1 && A.pref.ver === 'duas' && !celular(), parDe = p => duas() ? p - p % 2 : p, passo = () => duas() ? 2 : 1;
const linha = p => { const a = parDe(p), t = A.tam[a] || A.tam[0], u = duas() && (A.tam[a + 1] || t); return u ? [t[0] + u[0], Math.max(t[1], u[1])] : t; };
function zoomDe(m) { if (typeof m === 'number') return m; const [w, h] = linha(A.pag || 0), lw = mesa.clientWidth - (celular() ? 16 : B.id ? FOLGA : 76) - (duas() ? VAO : 0); return m === 'larg' ? lim(lw / w, .2, 1.9) : lim(Math.min(lw / w, (mesa.clientHeight - 24) / h), .2, 4); }
function arruma() {
  const lado = A.larg ? mesa.scrollLeft + (A.cw - A.larg) / 2 : 0; let y = VAO, mw = 0; const z = A.z, T = A.tam, n = T.length, k = passo(); A.topo = new Array(n); A.esqx = new Array(n);
  for (let i = 0; i < n; i += k) { const t = T[i], u = k > 1 && (T[i + 1] || t), w = u ? (t[0] + u[0]) * z + VAO : t[0] * z; A.topo[i] = y; A.esqx[i] = -w / 2; if (k > 1 && i + 1 < n) { A.topo[i + 1] = y; A.esqx[i + 1] = -w / 2 + t[0] * z + VAO; } if (w > mw) mw = w; y += Math.max(t[1], u ? u[1] : 0) * z + VAO; }
  A.larg = Math.max(mesa.clientWidth, mw + (celular() ? 16 : 24)); rolo.style.width = A.larg + 'px'; rolo.style.height = y + 'px';
  A.cw = mesa.clientWidth; mesa.scrollLeft = (A.larg - A.cw) / 2 + lado; A.f.forEach(poeFolha);
}
function poeFolha(F) { const [w, h] = A.tam[F.i], s = F.el.style; s.width = w * A.z + 'px'; s.height = h * A.z + 'px'; s.transform = `translate(${Math.round(A.larg / 2 + A.esqx[F.i])}px,${Math.round(A.topo[F.i])}px)`; s.setProperty('--z', A.z); s.setProperty('--scale-factor', A.z); }
const emY = y => { let a = 0, b = A.topo.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (A.topo[m] <= y) a = m; else b = m - 1; } return a; };
function ancora(oy = 0) { const y = mesa.scrollTop + oy, p = parDe(emY(y)); return { p, y: (y - (A.topo[p] || 0)) / A.z, oy }; }
function refaz() { const a = ancora(); arruma(); mesa.scrollTop = A.topo[a.p] + a.y * A.z; janela(); }
function zoom(m, cx, cy) {
  if (!A.doc) return; const r = mesa.getBoundingClientRect(), ox = cx === undefined ? mesa.clientWidth / 2 : cx - r.left, oy = cy === undefined ? mesa.clientHeight / 3 : cy - r.top;
  const a = ancora(oy), fx = (mesa.scrollLeft + ox - A.larg / 2) / A.z; A.modo = m; A.z = lim(zoomDe(m), .2, 6); arruma();
  mesa.scrollTop = A.topo[a.p] + a.y * A.z - oy; mesa.scrollLeft = A.larg / 2 + fx * A.z - ox; janela(); nums(); if (typeof poeSel === 'function') { poeSel(); mini(); reposNota(); }
}
const passoZoom = d => { const v = [.25, .33, .5, .67, .75, .9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5, 6]; zoom(d > 0 ? v.find(x => x > A.z + .01) || 6 : [...v].reverse().find(x => x < A.z - .01) || .25); };
function irPara(p, y = 0, folga = 0) { p = lim(p, 0, A.doc.n - 1); mesa.scrollTop = A.topo[p] + y * A.z - (y ? folga : Math.min(VAO, 12)); janela(); }

/* ---------- folhas: só existem as que estão perto da tela ---------- */
let _jr, _tr, _tp;
function janela() {
  if (!A.doc) return; const t = mesa.scrollTop, h = mesa.clientHeight, a = parDe(emY(t)), b = emY(t + h), n = A.doc.n, k = passo(); A.pag = parDe(emY(t + h * .35));
  for (let i = Math.max(0, a - k); i <= Math.min(n - 1, b + k); i++) if (!A.f.has(i)) novaFolha(i);
  A.f.forEach((F, i) => { if ((i < a - 1 - k || i > b + 1 + k) && !F.el.contains(document.activeElement) && !(A.arr && A.arr.p === i)) { tiraFolha(F); A.f.delete(i); } });
  clearTimeout(_tr); _tr = setTimeout(() => { const o = [...A.f.values()].sort((x, y) => Math.abs(x.i - A.pag) - Math.abs(y.i - A.pag)); o.forEach(desenha); }, A.f.size && [...A.f.values()].some(F => F.i === A.pag && !F.z) ? 25 : 120);
  nums();
}
mesa.addEventListener('scroll', () => { cancelAnimationFrame(_jr); _jr = requestAnimationFrame(janela); clearTimeout(_tp); _tp = setTimeout(() => { if (A.doc) { guardaPos(); agenda('estante'); } }, 900); }, { passive: true });
function novaFolha(i) {
  const el = document.createElement('div'); el.className = 'folha'; el.dataset.p = i;
  el.innerHTML = `<div class="tela"></div><svg class="achados"></svg><svg class="achados lendo"></svg><svg class="marcas"></svg><div class="textLayer"></div><div class="obs"></div><div class="sobre"></div>`;
  const F = { i, el, tela: el.children[0], ach: el.children[1], voz: el.children[2], mar: el.children[3], tl: el.children[4], obs: el.children[5], sob: el.children[6], z: 0, sp: null };
  A.f.set(i, F); rolo.append(el); poeFolha(F); desenhaMarcas(F); desenhaObs(F); if (A.sel && A.m.get(A.sel)?.p === i) poeSel(); if (A.nota && A.m.get(A.nota)?.p === i) abreNota(A.nota); return F;
}
/* solta as imagens que a biblioteca guarda de cada folha: num arquivo escaneado são uns 15 MB por página.
   Elas ainda chegam depois de a folha sair da tela, por isso a limpeza passa mais de uma vez. */
function tiraFolha(F) { if (F.tarefa) F.tarefa.cancel(); if (F.tt) F.tt.cancel(); $$('canvas', F.el).forEach(c => c.width = c.height = 0); F.morta = 1; F.el.remove(); solta(F.pg); }
const saidas = new Map(); let _soltaT = 0;
function solta(pg) { if (pg) saidas.set(pg, 4); if (saidas.size && !_soltaT) _soltaT = setTimeout(soltaJa, 1200); }
function soltaJa() { _soltaT = 0; const usa = new Set([...A.f.values(), ...B.f.values()].map(F => F.pg)); saidas.forEach((n, pg) => { if (usa.has(pg)) return saidas.delete(pg); let ok = true; try { ok = pg.cleanup() !== false; } catch (e) {} if (ok) n > 1 ? saidas.set(pg, n - 1) : saidas.delete(pg); }); solta(); }
async function desenha(F) {
  if (F.morta || F.z === A.z || F.fazendo === A.z) return; const z = F.fazendo = A.z, doc = A.doc;
  if (doc.tipo === 'dom') { if (!F.z) { F.tela.replaceChildren(folhaDom(doc, F.i)); F.el.classList.add('pronta'); letrasDom(F, doc.F[F.i].it); claroEscuro(F); } F.z = z; F.fazendo = 0; return; }
  if (doc.tipo === 'img') { if (!F.z) { const im = doc.im.cloneNode(); F.tela.replaceChildren(im); F.sp = []; claroEscuro(F); } F.z = z; F.fazendo = 0; return; }
  if (F.tarefa) F.tarefa.cancel();
  try {
    const pg = await doc.pag(F.i); if (F.morta || z !== A.z) return; F.pg = pg;
    if (mede(F.i, pg)) refaz();
    let k = Math.min(devicePixelRatio || 1, 3); const [w, h] = A.tam[F.i], teto = celular() || FONE ? 9e6 : 18e6; if (w * h * z * z * k * k > teto) k = Math.sqrt(teto / (w * h * z * z));
    const c = document.createElement('canvas'); c.width = Math.round(w * z * k); c.height = Math.round(h * z * k);
    F.tarefa = pg.render({ canvasContext: c.getContext('2d', { alpha: false }), viewport: pg.getViewport({ scale: z * k }) }); await F.tarefa.promise; F.tarefa = null;
    if (F.morta) return; const v = $('canvas', F.tela); if (v) v.width = v.height = 0; F.tela.replaceChildren(c); F.z = z; F.el.classList.add('pronta');
    if (!F.sp) { await letras(F, pg); claroEscuro(F); }
  } catch (e) { if (e && e.name !== 'RenderingCancelledException') { if (!F.morta && !F.erro) { F.erro = 1; F.el.classList.add('falhou'); console.error(e); } } }
  finally { if (F.fazendo === z) F.fazendo = 0; }
}
/* Word e PowerPoint: a camada de texto fica por cima da folha, no lugar exato de cada linha */
const _med = document.createElement('canvas').getContext('2d');
function letrasDom(F, its) {
  let off = 0; const sp = []; F.tl.replaceChildren(); _med.font = '100px Arial,sans-serif';
  for (const t of its) { const e = document.createElement('span'), fs = t.h * .82, lg = _med.measureText(t.s).width * fs / 100 || 1; e.textContent = t.s; e.style.cssText = `left:calc(var(--scale-factor)*${N(t.x)}px);top:calc(var(--scale-factor)*${N(t.y)}px);font:calc(var(--scale-factor)*${N(fs)}px)/${N(t.h / fs)} Arial,sans-serif;transform:scaleX(${(t.w / lg).toFixed(4)})`; F.tl.append(e); if (t.eol) F.tl.append(document.createElement('br'));
    sp.push({ el: e, no: e.firstChild, off, n: t.s.length, vazio: !t.s.trim(), x: t.x, y: t.y, w: t.w, h: t.h }); e.dataset.s = sp.length - 1; off += t.s.length + (t.eol ? 1 : 0); }
  F.sp = sp; achadosNa(F);
}
async function letras(F, pg) {
  const tc = await pg.getTextContent(); if (F.morta || F.sp) return; const divs = [];
  F.tl.replaceChildren(); F.tt = pdfjsLib.renderTextLayer({ textContentSource: tc, container: F.tl, viewport: pg.getViewport({ scale: A.z }), textDivs: divs }); await F.tt.promise; if (F.morta) return;
  const r = F.el.getBoundingClientRect(), z = A.z; let off = 0, k = 0; const sp = [];
  for (const it of tc.items) { if (it.str === undefined) continue; const d = divs[k++]; if (d && d.firstChild && it.str) { const q = d.getBoundingClientRect(); sp.push({ el: d, no: d.firstChild, off, n: it.str.length, vazio: !it.str.trim(), x: (q.left - r.left) / z, y: (q.top - r.top) / z, w: q.width / z, h: q.height / z }); d.dataset.s = sp.length - 1; } off += it.str.length + (it.hasEOL ? 1 : 0); }
  F.sp = sp; achadosNa(F);
}

/* ---------- barra de cima ---------- */
function topo() {
  $('#abas').innerHTML = A.abas.map(id => item(id)).filter(Boolean).map(i => `<div class="aba ${i.id === A.id ? 'on' : ''}"><button data-aba="${esc(i.id)}" title="${esc(i.nome)}">${esc(i.nome)}</button><button class="fx" data-fecha="${esc(i.id)}" aria-label="Fechar ${esc(i.nome)}">${ic('x', 16)}</button></div>`).join(''); nums();
}
function nums() { if (!A.doc) return; barraA(); const c = $('#npag'); if (document.activeElement !== c) c.value = (A.pag || 0) + 1; $('#tpag').textContent = 'de ' + A.doc.n; $('#nz').textContent = Math.round(A.z * 100) + '%'; $('#nz').title = A.modo === 'larg' ? 'Na largura' : A.modo === 'pag' ? 'Folha inteira' : 'Zoom';
  const e = $('#bsalva'), tem = [...A.m.values()].some(a => a.t === 'salvo' && a.p === A.pag); e.setAttribute('aria-pressed', tem);
  const v = $('.mini.on'); if (v && +v.dataset.p !== A.pag) { v.classList.remove('on'); } const m = $(`.mini[data-p="${A.pag}"]`); if (m && !m.classList.contains('on')) { m.classList.add('on'); const c = $('#esqc'), a = m.offsetTop, b = a + m.offsetHeight; if (a < c.scrollTop || b > c.scrollTop + c.clientHeight) c.scrollTop = a - c.clientHeight / 2 + m.offsetHeight / 2; } }

/* ---------- painel da esquerda: páginas, sumário, marcações, busca ---------- */
let _io;
async function miniatura(i, larg, d = A.doc) {
  if (d.tipo === 'dom') return pintaFolha(d, i, larg); const [w, h] = d === A.doc ? A.tam[i] : await primeira(d); const c = document.createElement('canvas'), k = larg / w; c.width = larg; c.height = Math.round(h * k); const x = c.getContext('2d', { alpha: false });
  if (d.tipo === 'img') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(d.im, 0, 0, c.width, c.height); } else { const pg = await d.pag(i); await pg.render({ canvasContext: x, viewport: pg.getViewport({ scale: larg / pg.getViewport({ scale: 1 }).width }) }).promise; solta(pg); } return c;
}
let _fila = Promise.resolve();
function esquerda() {
  document.body.classList.toggle('semEsq', !A.pref.esq); $('#besq').setAttribute('aria-pressed', !!A.pref.esq); if (!A.doc) return; const aba = A.busca ? 'busca' : A.pref.abaEsq, c = $('#esqc'); $$('#esqt button').forEach(b => b.setAttribute('aria-selected', b.dataset.esq === aba)); if (_io) _io.disconnect(); if (!A.pref.esq) return; c.dataset.v = aba;
  if (aba === 'pag') {
    c.innerHTML = A.tam.map((t, i) => `<button class="mini ${i === A.pag ? 'on' : ''}" data-p="${i}" aria-label="Página ${i + 1}"><i style="aspect-ratio:${N(t[0])}/${N(t[1])}"></i><span>${i + 1}</span></button>`).join('');
    _io = new IntersectionObserver(es => es.forEach(e => { const b = e.target, q = b.firstChild; if (!e.isIntersecting) { const v = q.firstChild; if (v) { v.width = 0; v.remove(); } b.vis = 0; return; } b.vis = 1; const vez = A.vez;
      _fila = _fila.then(async () => { if (!b.vis || !b.isConnected || q.firstChild || vez !== A.vez) return; try { const k = await miniatura(+b.dataset.p, 260); if (b.vis && b.isConnected) q.replaceChildren(k); } catch (x) {} }); }), { root: c, rootMargin: '250px' });
    $$('.mini', c).forEach(b => _io.observe(b)); nums();
  } else if (aba === 'sum') {
    c.innerHTML = '<p class="vazio">Lendo o sumário…</p>'; const vez = A.vez; A.doc.sumario().then(s => { if (vez !== A.vez || c.dataset.v !== 'sum') return; A.sum = []; const li = (l, n) => l.map(x => { const k = A.sum.push(x.dest) - 1; return `<button class="cap" data-sum="${k}" style="padding-left:${12 + n * 14}px">${esc(x.title)}</button>` + (x.items && x.items.length && n < 4 ? li(x.items, n + 1) : ''); }).join('');
      c.innerHTML = s && s.length ? li(s, 0) : '<p class="vazio">Este arquivo veio sem sumário. Use a busca ou as páginas para se localizar.</p>'; });
  } else if (aba === 'mar') listaMarcas(c); else listaBusca(c);
}
const ROT = { marca: 'Destaque', sub: 'Sublinhado', risca: 'Riscado', texto: 'Texto', nota: 'Comentário', post: 'Post-it', traco: 'Traço', fig: 'Figura', foto: 'Imagem', elem: 'Elemento' };
const puro = h => { const d = new DOMParser().parseFromString(String(h || '').replace(/<br>/g, ' '), 'text/html'); return d.body.textContent.trim(); };
/* salvos: páginas com estrela e comentários, só página e título, da primeira à última página */
function listaMarcas(c) {
  const l = [...A.m.values()].filter(a => a.t === 'salvo' || a.t === 'nota').sort((a, b) => a.p - b.p || a.y - b.y || a.em - b.em);
  c.innerHTML = `<button class="b salvar" data-salva>${ic('estrela', 18)}Salvar esta página</button>` + (l.length ? l.map(a => { const n = a.t === 'nota', t = a.titulo || (n ? 'Comentário sem título' : ''); return `<div class="sv"><button class="svv" data-vai="${esc(a.id)}">${n ? `<i class="nt" title="Comentário">${ic('nota', 18)}</i>` : `<i title="Página salva">${ic('estrela', 18)}</i>`}<span><b>Página ${a.p + 1}</b>${t ? `<span>${esc(t)}</span>` : ''}</span></button><span class="svb"><button class="ci" data-renomeia="${esc(a.id)}" title="Editar título" aria-label="Editar título">${ic('lapis', 16)}</button><button class="ci" data-tira="${esc(a.id)}" title="Excluir" aria-label="Excluir">${ic('lixo', 16)}</button></span></div>`; }).join('') : '<p class="vazio">Nada salvo ainda</p>');
}
async function salvaPagina() {
  if (!A.doc) return; const p = A.pag || 0, a = ancora(), id = A.id, t = await pergunta({ titulo: `Salvar página ${p + 1}`, campo: 'text', rotulo: 'Título', sim: 'Salvar' }); if (t === null || A.id !== id) return;
  const s = { id: novoId(), t: 'salvo', p, y: a.p === p ? Math.max(0, Math.round(a.y)) : 0, titulo: t.trim().slice(0, 200), em: Date.now() }; faz([[s.id, null, s]]); nums(); aviso(`Página ${p + 1} salva`);
}
async function renomeia(id) { const a = A.m.get(id); if (!a) return; const t = await pergunta({ titulo: 'Editar título', campo: 'text', rotulo: 'Título', valor: a.titulo || '', sim: 'Guardar' }); if (t !== null && A.m.has(id)) { fechaNota(); muda(id, { titulo: t.trim().slice(0, 200) }); } }

/* ---------- busca, sem diferenciar acento nem maiúscula ---------- */
async function textoDe(i) { if (A.texto.has(i)) return A.texto.get(i); if (A.doc.tipo === 'dom') { const s = A.doc.F[i].it.map(x => x.s + (x.eol ? '\n' : '')).join(''), v = { s, c: chao(s) }; A.texto.set(i, v); return v; } const tc = await (await A.doc.pag(i)).getTextContent(); const s = tc.items.filter(x => x.str !== undefined).map(x => x.str + (x.hasEOL ? '\n' : '')).join(''); const v = { s, c: chao(s) }; if (A.texto.size < 1500) A.texto.set(i, v); return v; }
async function busca(q) {
  q = chao(q.trim()).replace(/ +/g, ' '); if (!A.doc) return; if (q.length < 2) { A.busca = null; A.f.forEach(achadosNa); esquerda(); return; }
  const b = A.busca = { q, r: [], i: -1, lidas: 0, fim: false }, vez = A.vez; if (!A.pref.esq && !celular()) A.pref.esq = true; esquerda(); if (A.doc.tipo === 'img') { b.fim = true; return listaBusca(); }
  let com = 0; for (let i = 0; i < A.doc.n; i++) { if (A.busca !== b || vez !== A.vez) return; let t; try { t = await textoDe(i); } catch (e) { continue; } if (t.c.trim()) com++; let p = -1; while ((p = t.c.indexOf(q, p + 1)) >= 0 && b.r.length < 3000) b.r.push({ p: i, o: p, a: t.s.slice(Math.max(0, p - 34), p), m: t.s.slice(p, p + q.length), d: t.s.slice(p + q.length, p + q.length + 60) }); b.lidas = i + 1; if (i % 25 === 24) { listaBusca(); A.f.forEach(achadosNa); await new Promise(r => setTimeout(r)); } }
  b.fim = true; b.semTexto = !com; listaBusca(); A.f.forEach(achadosNa); if (b.r.length && b.i < 0) vaiAchado(Math.max(0, b.r.findIndex(x => x.p >= A.pag)));
}
function listaBusca(c = $('#esqc')) {
  const b = A.busca; if (!b || !A.pref.esq) return; const s = c.scrollTop; const n = b.r.length;
  c.innerHTML = `<div class="achou"><b>${n ? `${n} ${n === 1 ? 'resultado' : 'resultados'}` : b.fim ? 'Nada encontrado' : 'Procurando…'}</b>${b.fim ? '' : `<span>página ${b.lidas} de ${A.doc.n}</span>`}</div>` + (b.fim && !n ? `<p class="vazio">${b.semTexto || A.doc.tipo === 'img' ? 'Este arquivo é digitalizado, só imagem, então não há texto para buscar.' : 'Tente uma palavra só, ou um pedaço dela.'}</p>` : '') +
    b.r.slice(0, 400).map((x, i) => `<button class="res ${i === b.i ? 'on' : ''}" data-achado="${i}"><b>Página ${x.p + 1}</b><span>${divide(x.a.replace(/^\S*\s/, ''))}<mark>${esc(x.m)}</mark>${divide(x.d.length < 60 ? x.d : x.d.replace(/\s\S*$/, '') + '…')}</span></button>`).join(''); c.scrollTop = s;
}
function trecho(F, a, b) { const rs = []; for (const s of F.sp || []) { if (s.off >= b || s.off + s.n <= a || s.vazio) continue; const r = pedaco(F, s, Math.max(0, a - s.off), Math.min(s.n, b - s.off)); if (r) rs.push(r); } return junta(rs); }
function achadosNa(F) { if (!F.sp) return; vozNa(F); const b = A.busca; F.ach.innerHTML = !b ? '' : b.r.map((x, i) => x.p !== F.i ? '' : trecho(F, x.o, x.o + x.m.length).map(r => `<rect class="${i === b.i ? 'on' : ''}" x="${N(r[0] * 1)}" y="${N(r[1])}" width="${N(r[2])}" height="${N(r[3])}" rx="1.500"/>`).join('')).join(''); caixa(F, F.ach); if (b && b.vai === F.i) { b.vai = -1; const o = $('.on', F.ach); if (o) { const y = +o.getAttribute('y'); irPara(F.i, y, mesa.clientHeight * .35); } } }
function vaiAchado(i) { const b = A.busca; if (!b || !b.r.length) return; b.i = (i + b.r.length) % b.r.length; const x = b.r[b.i], F = A.f.get(x.p); if (F && F.sp) { b.vai = F.i; A.f.forEach(achadosNa); } else { b.vai = x.p; irPara(x.p); A.f.forEach(achadosNa); } $$('.res').forEach((e, k) => e.classList.toggle('on', k === b.i)); const e = $('.res.on'); if (e) e.scrollIntoView({ block: 'nearest' }); $('#quais').textContent = `${b.i + 1} de ${b.r.length}`; }
const caixa = (F, svg) => svg.setAttribute('viewBox', `0 0 ${A.tam[F.i][0]} ${A.tam[F.i][1]}`);

