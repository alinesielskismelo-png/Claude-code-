/* AS PDF · marcações: destacar, sublinhar, riscar, texto, traço, figuras, post-its, elementos e comentários */
A.feito = []; A.refeito = [];
const FONTES = {
  arial:   { nome: 'Arial', v: { sans: ['Sem serifa', 'Arial,"Liberation Sans",Helvetica,sans-serif'], slab: ['Slab', 'Rockwell,"Roboto Slab",serif'] } },
  times:   { nome: 'Times', v: { serif: ['Com serifa', '"Times New Roman",Times,"Liberation Serif",serif'] } },
  georgia: { nome: 'Georgia', v: { serif: ['Com serifa', 'Georgia,Gelasio,serif'] } },
  apple:   { nome: 'Apple', v: { sans: ['Sem serifa', '-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,sans-serif'], serif: ['Com serifa', 'ui-serif,"New York","Source Serif 4",serif'], slab: ['Slab', '"American Typewriter","Roboto Slab",serif'] } }
};
const fonteDe = a => { const f = FONTES[a.fonte] || FONTES.arial; return (f.v[a.serifa] || Object.values(f.v)[0])[1]; };
const passoDe = a => Math.round((a.tam || 14) * 1.5), pastel = a => PASTEL[a.cor] || PASTEL.rosa;

/* ---------- mudar, desfazer, refazer ---------- */
function aplica(id, v) { const antes = A.m.get(id); if (!antes && !v) return; const p = (v || antes).p, b = p / 40 | 0, h = agora(), o = antes ? antes.p / 40 | 0 : b;
  if (antes && (!v || o !== b)) { (A.x[o] ||= {})[id] = h; if (o !== b) agenda('b' + o); }
  if (v) { if (v.t === 'foto' && !v.nuv && _ftNuv.get(v.k)) v.nuv = _ftNuv.get(v.k); v.em = agora(); A.m.set(id, v); if (A.x[b]) delete A.x[b][id]; } else A.m.delete(id); agenda('b' + b); const it = item(A.id); if (it) { it.q = A.m.size; if (!(it.blocos ||= []).includes(b)) { it.blocos.push(b); A.sujos.add('estante'); } } redesenha(p, id); }
function faz(l) { l = l.filter(([, a, d]) => JSON.stringify(a) !== JSON.stringify(d)).map(x => copia(x).length ? [x[0], copia(x[1]), copia(x[2])] : x); if (!l.length) return; A.feito.push(l); if (A.feito.length > 200) A.feito.shift(); A.refeito = []; l.forEach(([id, , d]) => aplica(id, copia(d))); refazBt(); listaViva(); nums(); }
function desfaz(volta) { sairEdicao(); mini(); const de = volta ? A.refeito : A.feito, l = de.pop(); if (!l) return; (volta ? A.feito : A.refeito).push(l); l.forEach(([id, a, d]) => aplica(id, copia(volta ? d : a))); if (A.sel && !A.m.has(A.sel)) A.sel = null; if (A.nota && !A.m.has(A.nota)) fechaNota(); if (!A.f.has(l[0][1]?.p ?? l[0][2]?.p)) irPara(l[0][1]?.p ?? l[0][2].p); poeSel(); direita(); refazBt(); listaViva(); nums(); }
function refazBt() { $('#bvolta').disabled = !A.feito.length; $('#brefaz').disabled = !A.refeito.length; }
let _lv; function listaViva() { ecoLado(); clearTimeout(_lv); _lv = setTimeout(() => { if (A.doc && A.pref.esq && !A.busca && A.pref.abaEsq === 'mar') { const c = $('#esqc'), s = c.scrollTop; listaMarcas(c); c.scrollTop = s; } }, 150); }
const muda = (id, m) => { const a = A.m.get(id); if (a) faz([[id, a, { ...a, ...m }]]); };
function exclui(id) { const a = A.m.get(id); if (!a) return; if (A.edita === id) A.edita = null; if (A.sel === id) A.sel = null; if (A.nota === id) fechaNota(); mini(); faz([[id, a, null]]); poeSel(); direita(); }
function duplica(a0) { if (!a0 || !solto(a0)) return; const a = copia(a0), p = a.p = A.pag, [W, H] = A.tam[p]; a.id = novoId(); a.o = Date.now(); if (a.t === 'traco') { a.x1 += 14; a.x2 += 14; a.y1 += 14; a.y2 += 14; } else { a.x = lim(a.x + 14, 0, W - 10); a.y = lim(a.y + 14, 0, H - 10); } faz([[a.id, null, a]]); seleciona(a.id); }

const solto = a => !a.r && a.t !== 'salvo';
/* ---------- desenho na folha ---------- */
function redesenha(p, id) { const F = A.f.get(p); if (!F) return; const a = A.m.get(id); if (a && a.t === 'salvo') return; if (!a || a.r) desenhaMarcas(F); if (!a || !a.r) { const v = $(`[data-id="${id}"]`, F.obs); if (a) { if (v && a.t === 'foto' && v.dataset.k === a.k) { v.style.cssText = estFt(a); return; } const n = objeto(a); v ? v.replaceWith(n) : F.obs.append(n); } else if (v) v.remove(); } }
function desenhaMarcas(F) {
  let d = '', l = ''; for (const a of A.m.values()) { if (a.p !== F.i || !a.r) continue; const c = corOk(a.cor, '#FFE45E'), on = a.id === A.mini ? ' class="on"' : '';
    if (a.t === 'marca') d += a.r.map(r => `<rect${on} x="${N(r[0] - 1)}" y="${N(r[1] - .5)}" width="${N(r[2] + 2)}" height="${N(r[3] + 1)}" rx="1.800" fill="${c}"/>`).join('');
    else l += a.r.map(r => { const y = a.t === 'sub' ? r[1] + r[3] + .4 + a.esp / 2 : r[1] + r[3] * .56; return `<path${on} d="M${N(r[0])} ${N(y)}h${N(r[2])}" stroke="${c}" stroke-width="${a.esp}"/>`; }).join(''); }
  /* em slide escuro o trecho vira claro antes de receber a cor: letra escura sobre a cor de verdade, como no papel */
  const e = F.el.classList.contains('escura') && d ? [...A.m.values()].flatMap(a => a.p === F.i && a.t === 'marca' ? a.r : []).map(r => `M${N(r[0] - 1)} ${N(r[1] - .5)}h${N(r[2] + 2)}v${N(r[3] + 1)}h${N(-r[2] - 2)}z`).join('') : '';
  F.mar.innerHTML = (e && `<path class="cinza" d="${e}"/><path class="vira" d="${e}"/><path class="abre" d="${e}"/>`) + d + l; caixa(F, F.mar);
}
function desenhaObs(F) { F.obs.replaceChildren(...[...A.m.values()].filter(a => a.p === F.i && solto(a)).sort((a, b) => (a.o || 0) - (b.o || 0)).map(objeto)); }
/* só entram negrito, itálico, sublinhado, riscado e quebra de linha */
const MARC = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's' };
function limpa(no) { let s = ''; for (const n of no.childNodes) { if (n.nodeType === 3) s += esc(n.data.replace(/\u00AD/g, '')).replace(/\n/g, '<br>'); else if (n.nodeName === 'BR') s += '<br>'; else if (n.nodeType === 1) { const t = MARC[n.nodeName], d = limpa(n); if (/^(DIV|P)$/.test(n.nodeName)) s += (s && !s.endsWith('<br>') ? '<br>' : '') + (d === '<br>' ? '<br>' : d); else s += t && d ? `<${t}>${d}</${t}>` : d; } } return s; }
const seguro = h => limpa(new DOMParser().parseFromString(String(h || ''), 'text/html').body);
/* texto justificado sem buracos: as palavras longas ganham pontos de divisão por sílaba, só na hora de mostrar (nunca vão para o que fica guardado) */
const VOG = 'aeiouáâãàéêíóôõúü';
const silabas = w => w.length < 4 ? w : w.replace(new RegExp(`([${VOG}])([^${VOG}\\u00AD]+)(?=[${VOG}])`, 'gi'), (x, v, c, i) => { const k = /([bcdfgkptv][lr]|[cln]h|[qg]u)$/i.test(c) ? c.length - 2 : c.length - 1, j = i + 1 + k; return j < 2 || w.length - j < 2 ? x : v + c.slice(0, k) + '\u00AD' + c.slice(k); });
const divide = t => esc(t.replace(/\p{L}+/gu, silabas));
const mostra = h => seguro(h).replace(/<[^>]*>|&[a-z#0-9]+;|\p{L}+/giu, w => /^[<&]/.test(w) ? w : silabas(w));
const estTexto = a => `font-family:${fonteDe(a).replace(/"/g, "'")};font-size:${+a.tam || 14}px;font-weight:${a.neg ? 700 : 400};font-style:${a.ita ? 'italic' : 'normal'};text-decoration:${[a.sub && 'underline', a.ris && 'line-through'].filter(Boolean).join(' ') || 'none'};text-align:${/^(left|center|right|justify)$/.test(a.al) ? a.al : 'justify'};color:${corOk(a.corT || (a.t === 'texto' ? a.cor : ''), '#1E2B4D')};`;
function objeto(a) {
  const e = document.createElement('div'); e.className = 'ob ob-' + a.t + (/^(texto|traco|fig)$/.test(a.t) && !a.fundo ? ' vaz' : ''); e.dataset.id = a.id; let h = ''; const s = e.style;
  if (a.t === 'traco') {
    const m = 14 + a.esp * 3, x = Math.min(a.x1, a.x2) - m, y = Math.min(a.y1, a.y2) - m, w = Math.abs(a.x1 - a.x2) + 2 * m, k = Math.abs(a.y1 - a.y2) + 2 * m; s.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${k}px`;
    h = `<svg width="${w}" height="${k}"><path class="pega" d="M${a.x1 - x} ${a.y1 - y}L${a.x2 - x} ${a.y2 - y}" stroke="transparent" stroke-width="${a.esp + 14}"/>${tracoSVG({ ...a, cor: corOk(a.cor, '#E0202B') }, x, y)}</svg>`;
  } else {
    s.cssText = `left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.t === 'texto' ? 'auto' : a.h + 'px'};${a.r0 ? `transform:rotate(${a.r0}deg);` : ''}`;
    if (a.t === 'texto') { s.minHeight = a.h + 'px'; h = `<div class="tx" style="${estTexto(a)}line-height:${Math.round(a.tam * 1.35)}px;min-height:${a.h}px;${a.fundo ? `background:${corOk(a.fundo, 'none')};` : ''}">${mostra(a.html)}</div>`; }
    else if (a.t === 'post') { const P = PECAS[a.k] || PECAS.fitas, i = P.t(a.w, a.h), k = passoDe(a); h = `<svg width="${a.w}" height="${a.h}" overflow="visible">${P.d(a.w, a.h, pastel(a), k, a.id)}</svg><div class="tx" style="${estTexto(a)}line-height:${P.pauta ? k : Math.round((a.tam || 12) * 1.35)}px;left:${i[0]}px;top:${i[1]}px;right:${i[2]}px;bottom:${i[3]}px">${mostra(a.html)}</div>`; }
    else if (a.t === 'fig') h = `<svg width="${a.w}" height="${a.h}" overflow="visible">${figuraSVG({ ...a, cor: corOk(a.cor, '#E0202B'), fundo: a.fundo ? corOk(a.fundo, '') : '' })}</svg>`;
    else if (a.t === 'foto') { e.dataset.k = a.k; h = miolo(a); if (!h) e.classList.add('espera'); }
    else if (a.t === 'elem') h = ELEMENTOS[a.k] ? elementoSVG(a.k, a.w, a.h) : '';
    else if (a.t === 'nota') { h = `<svg width="${a.w}" height="${a.h}" viewBox="0 0 26 26" overflow="visible">${(NOTAS[a.k] || NOTAS.balao)[1](corOk(a.cor, '#FFD257'))}</svg>`; e.title = a.titulo || 'Comentário sem título'; }
  }
  e.innerHTML = h; return e;
}
const noDe = id => { const a = A.m.get(id), F = a && A.f.get(a.p); return F && $(`[data-id="${id}"]`, F.obs); };

/* ---------- selecionar: caixa, X vermelho, alças de largura e altura, canto que gira e escala ---------- */
function seleciona(id) { if (A.sel === id) return; sairEdicao(); A.sel = id; mini(); poeSel(); direita(); }
function poeSel() {
  $$('.sel').forEach(e => e.remove()); const a = A.m.get(A.sel), F = a && A.f.get(a.p); if (!F) return; const z = A.z, s = document.createElement('div'); s.className = 'sel sel-' + a.t;
  if (a.t === 'traco') { s.innerHTML = `<b class="al pt" data-h="p1" style="left:${a.x1 * z}px;top:${a.y1 * z}px"></b><b class="al pt" data-h="p2" style="left:${a.x2 * z}px;top:${a.y2 * z}px"></b><button class="al ex" data-h="x" aria-label="Excluir" style="left:${(a.x1 + a.x2) / 2 * z}px;top:${(a.y1 + a.y2) / 2 * z - 28}px">${ic('x', 14)}</button>`; }
  else { const n = noDe(a.id), h = a.t === 'texto' && n ? n.offsetHeight : a.h, m = a.t === 'nota' ? 5 : 0; s.style.cssText = `left:${a.x * z - m}px;top:${a.y * z - m}px;width:${a.w * z + 2 * m}px;height:${h * z + 2 * m}px;transform:rotate(${a.r0 || 0}deg)`;
    const peq = Math.min(a.w, h) * z < 46; s.innerHTML = `<i></i><button class="al ex" data-h="x" aria-label="Excluir">${ic('x', 14)}</button>` + (a.t === 'nota' ? '' : `${peq || a.t === 'foto' ? '' : `<b class="al pv" data-h="v">${ic('vert', 14)}</b><b class="al ph" data-h="h">${ic('hori', 14)}</b>`}<b class="al pc" data-h="c" title="${a.t === 'texto' ? 'Tamanho da caixa' : 'Tamanho e giro'}">${a.t === 'texto' ? ic('hori', 14) : ic('gira', 14)}</b>`); if (a.t === 'texto') s.classList.add('cx'); }
  F.sob.append(s);
}

/* ---------- escrever dentro ---------- */
function editar(id, tudo) {
  const a = A.m.get(id); if (!a || (a.t !== 'texto' && a.t !== 'post')) return; if (A.edita === id) return; sairEdicao(); if (A.sel !== id) seleciona(id); const n = noDe(id); if (!n) return; A.edita = id; A.antes = copia(a); const t = $('.tx', n); n.classList.add('ed'); t.innerHTML = seguro(a.html); t.contentEditable = 'true'; t.spellcheck = true; t.focus({ preventScroll: true });
  const s = getSelection(); s.selectAllChildren(t); if (!tudo) s.collapseToEnd(); t.oninput = () => cresce(id); t.onpaste = e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); };
}
function cresce(id) { const a = A.m.get(id), n = noDe(id); if (!n) return; const t = $('.tx', n); a.html = limpa(t); if (a.t === 'post') { const f = t.scrollHeight - t.clientHeight; if (f > 1) { a.h = Math.min(A.tam[a.p][1], a.h + f); n.style.height = a.h + 'px'; const P = PECAS[a.k], v = $('svg', n); v.setAttribute('height', a.h); v.innerHTML = P.d(a.w, a.h, pastel(a), passoDe(a), a.id); } } poeSel(); agenda('b' + (a.p / 40 | 0)); }
function sairEdicao() {
  const id = A.edita; if (!id) return; A.edita = null; const a = A.m.get(id), n = noDe(id); if (!a) return; if (n) { a.html = limpa($('.tx', n)).replace(/(<br>)+$/, ''); if (document.activeElement) document.activeElement.blur(); }
  const antes = A.antes, novo = A.criado === id; A.criado = null; if (a.t === 'texto' && !puro(a.html)) { if (A.sel === id) A.sel = null; if (novo) { A.feito = A.feito.filter(l => l[0][0] !== id); aplica(id, null); refazBt(); } else { A.m.set(id, antes); faz([[id, antes, null]]); } poeSel(); return; }
  const dep = copia(a); A.m.set(id, antes); if (novo) { const l = A.feito[A.feito.length - 1]; if (l && l[0][0] === id) { l[0][2] = dep; aplica(id, copia(dep)); listaViva(); return; } } faz([[id, antes, dep]]); if (JSON.stringify(antes) === JSON.stringify(dep)) redesenha(a.p, id);
}

/* ---------- letra por letra: a marca encosta no texto e não pula de lugar ---------- */
const _r = document.createRange();
function pedaco(F, s, a, b) {
  if (a >= b) return null; const t = s.no.data; while (a < b && /\s/.test(t[a])) a++; while (b > a && /\s/.test(t[b - 1])) b--; if (a >= b) return null; if (a === 0 && b === s.n) return [s.x, s.y, s.w, s.h];
  _r.setStart(s.no, a); _r.setEnd(s.no, b); const q = _r.getBoundingClientRect(), f = F.el.getBoundingClientRect(); let x = (q.left - f.left) / A.z, y = x + q.width / A.z;
  if (a > 0 && /\s/.test(t[a - 1])) x = tinta(F, s, a, x, 0); if (b < s.n && /\s/.test(t[b])) y = tinta(F, s, b, y, 1); return [x, s.y, Math.max(1, y - x), s.h];
}
/* texto justificado estica os espaços: confere na folha desenhada onde a palavra começa ou acaba de verdade */
function tinta(F, s, i, x, fim) {
  const c = $('canvas', F.tela), m = s.tin ||= {}, ch = i + (fim ? 'f' : 'i'); if (ch in m) return m[ch] ?? x; if (!c || !c.width) return x; let v = null;
  try { const k = c.width / A.tam[F.i][0], g = s.h * .62, x0 = Math.max(0, Math.round((x - g) * k)), w = Math.min(c.width - x0, Math.round(2 * g * k)), y0 = Math.max(0, Math.round(s.y * k)), h = Math.max(2, Math.min(c.height - y0, Math.round(s.h * k))), d = c.getContext('2d').getImageData(x0, y0, w, h).data, l = new Array(w).fill(255); let cl = 0;
    for (let r = 0; r < h; r++) for (let j = 0; j < w; j++) { const o = (r * w + j) * 4, u = d[o] * .3 + d[o + 1] * .6 + d[o + 2] * .1; if (u < l[j]) l[j] = u; if (u > cl) cl = u; }
    let a = -1, melhor = 1e9; const alvo = (fim ? x + s.h * .13 : x - s.h * .13) * k - x0; for (let j = 0; j <= w; j++) { const vazio = j < w && l[j] > cl - 70; if (vazio && a < 0) a = j; if (!vazio && a >= 0) { if (j - a >= s.h * .13 * k) { const e = Math.abs((a + j) / 2 - alvo); if (e < melhor && (fim ? a > 0 : j < w)) { melhor = e; v = (x0 + (fim ? a : j)) / k; } } a = -1; } }
  } catch (e) {} m[ch] = v; return v ?? x;
}
function junta(rs) { const o = []; for (const r of rs) { const u = o[o.length - 1]; if (u) { const c = Math.min(u[1] + u[3], r[1] + r[3]) - Math.max(u[1], r[1]), v = r[0] - (u[0] + u[2]); if (c > .55 * Math.min(u[3], r[3]) && v < 3.2 * r[3] && v > -r[3]) { const x = Math.min(u[0], r[0]), y = Math.min(u[1], r[1]); u[2] = Math.max(u[0] + u[2], r[0] + r[2]) - x; u[3] = Math.max(u[1] + u[3], r[1] + r[3]) - y; u[0] = x; u[1] = y; continue; } } o.push([...r]); } return o.map(r => r.map(N)); }
function letraEm(F, x, y) {
  let m = null, md = 1e9, k = -1; F.sp.forEach((s, i) => { if (s.vazio) return; const dx = Math.max(s.x - x, x - s.x - s.w, 0), dy = Math.max(s.y - y, y - s.y - s.h, 0), d = dy * 5 + dx; if (d < md) { md = d; m = s; k = i; } }); if (!m) return null;
  const alvo = x * A.z + F.el.getBoundingClientRect().left; let a = 0, b = m.n; while (a < b) { const c = (a + b) >> 1; _r.setStart(m.no, c); _r.setEnd(m.no, c + 1); const q = _r.getBoundingClientRect(); if (q.left + q.width / 2 < alvo) a = c + 1; else b = c; } return { k, o: a, d: md };
}
function entre(F, i, f) {
  if (i.k > f.k || (i.k === f.k && i.o > f.o)) [i, f] = [f, i]; const pal = c => c !== undefined && /[\p{L}\p{N}]/u.test(c); let a = i.o, b = f.o; const S = F.sp[i.k], E = F.sp[f.k];
  if (S === E && a === b) return { r: [], t: '' }; while (a > 0 && pal(S.no.data[a - 1]) && pal(S.no.data[a])) a--; while (b < E.n && b > 0 && pal(E.no.data[b]) && pal(E.no.data[b - 1])) b++;
  const rs = []; let t = ''; for (let k = i.k; k <= f.k; k++) { const s = F.sp[k], x = k === i.k ? a : 0, y = k === f.k ? b : s.n, ant = F.sp[k - 1]; if (k > i.k && s.off > ant.off + ant.n) t += ' '; t += s.no.data.slice(x, y); if (!s.vazio) { const r = pedaco(F, s, x, y); if (r) rs.push(r); } } return { r: junta(rs), t: t.replace(/\s+/g, ' ').trim() };
}
/* um destaque novo toma o lugar do antigo onde os dois se cruzam, em vez de somar as cores */
function recorta(nova) {
  const l = []; if (nova.t !== 'marca') return l; for (const a of A.m.values()) { if (a.p !== nova.p || a.t !== 'marca') continue; let mexeu = false; const o = []; for (const r of a.r) { let pt = [[r[0], r[0] + r[2]]]; for (const n of nova.r) { const c = Math.min(n[1] + n[3], r[1] + r[3]) - Math.max(n[1], r[1]); if (c < .5 * Math.min(n[3], r[3])) continue; pt = pt.flatMap(([x, y]) => { if (n[0] >= y || n[0] + n[2] <= x) return [[x, y]]; mexeu = true; return [[x, n[0] - 1], [n[0] + n[2] + 1, y]].filter(q => q[1] - q[0] > 2.5); }); } pt.forEach(([x, y]) => o.push([N(x), r[1], N(y - x), r[3]])); } if (mexeu) l.push([a.id, a, o.length ? { ...a, r: o } : null]); } return l;
}
function novaMarca(t, p, r, txt, cor) { const a = { id: novoId(), t, p, r, txt: (txt || '').slice(0, 1500), em: Date.now(), cor: cor || (t === 'marca' ? A.pref.cores[A.pref.iCor] : A.pref[t].cor) }; if (t !== 'marca') a.esp = A.pref[t].esp; faz([...recorta(a), [a.id, null, a]]); return a; }
const marcaEm = (p, x, y) => [...A.m.values()].reverse().find(a => a.p === p && a.r && a.r.some(r => x >= r[0] - 2 && x <= r[0] + r[2] + 2 && y >= r[1] - 1 && y <= r[1] + r[3] + 4));

/* ---------- barrinha que aparece junto do texto ---------- */
let _pend = null;
function mini(o) {
  const v = $('.barrinha'); if (v) v.remove(); if (A.mini) { const F = A.f.get(A.m.get(A.mini)?.p); A.mini = null; if (F) desenhaMarcas(F); } if (o === undefined && _pend && !v) return; _pend = o || null; if (!o) return; const F = A.f.get(o.p); if (!F) return;
  const a = o.id && A.m.get(o.id), b = document.createElement('div'); b.className = 'barrinha'; const at = a && a.cor;
  b.innerHTML = (!a || a.t === 'marca' ? A.pref.cores.map((c, i) => `<button class="cr ${at === c ? 'on' : ''}" data-mc="${i}" aria-label="Destacar com a cor ${i + 1}"><i style="background:${corOk(c, '#fff')}"></i></button>`).join('') + '<hr>' : '') + (a ? '' : `<button data-mt="sub" title="Sublinhar" aria-label="Sublinhar">${ic('sub', 20)}</button><button data-mt="risca" title="Riscar" aria-label="Riscar">${ic('risca', 20)}</button>`) + `<button data-mt="nota" title="Comentar" aria-label="Comentar">${ic('nota', 20)}</button>${a ? '' : `<button data-mt="ouve" title="Ouvir a partir daqui" aria-label="Ouvir a partir daqui">${ic('som', 20)}</button>`}<button data-mt="copia" title="Copiar o texto" aria-label="Copiar o texto">${ic('copia', 20)}</button>` + (a ? `<button data-mt="x" title="Excluir" aria-label="Excluir" class="pg">${ic('lixo', 20)}</button>` : '');
  F.sob.append(b); if (a) { A.mini = a.id; desenhaMarcas(F); } const r = o.r[0], z = A.z, fw = A.tam[o.p][0] * z, e1 = esc1(), bw = b.offsetWidth * e1, bh = b.offsetHeight * e1; const fx = F.el.getBoundingClientRect(), mx = mesa.getBoundingClientRect(); let y = r[1] * z - bh - 8; if (fx.top + y < mx.top + 6) { const u = o.r[o.r.length - 1]; y = (u[1] + u[3]) * z + 10; }
  b.style.left = lim(r[0] * z + r[2] * z / 2 - bw / 2, Math.max(4, mx.left - fx.left + 6), Math.max(4, Math.min(fw - bw - 4, mx.right - fx.left - bw - 16))) / e1 + 'px'; b.style.top = y / e1 + 'px';
}
function daSelecao() {
  const s = getSelection(); if (!s.rangeCount || s.isCollapsed || A.edita) return null; const g = s.getRangeAt(0), l = [];
  A.f.forEach(F => { if (!F.sp || !g.intersectsNode(F.tl)) return; const rs = []; let t = ''; F.sp.forEach(k => { if (!g.intersectsNode(k.no)) return; const a = g.startContainer === k.no ? g.startOffset : 0, b = g.endContainer === k.no ? g.endOffset : k.n; if (a >= b) return; t += k.no.data.slice(a, b) + ' '; const r = k.vazio ? null : pedaco(F, k, a, b); if (r) rs.push(r); }); if (rs.length) l.push({ p: F.i, r: junta(rs), t: t.replace(/\s+/g, ' ').trim() }); });
  return l.length ? l.sort((a, b) => a.p - b.p) : null;
}
function acaoMini(e) {
  const c = e.target.closest('[data-mc]'), t = e.target.closest('[data-mt]')?.dataset.mt, o = _pend; if (!o) return; const l = o.l || [o];
  if (c) { const i = +c.dataset.mc; A.pref.iCor = i; gPref(); if (o.id) muda(o.id, { cor: A.pref.cores[i] }); else l.forEach(x => novaMarca('marca', x.p, x.r, x.t)); barra(); }
  else if (t === 'sub' || t === 'risca') l.forEach(x => novaMarca(t, x.p, x.r, x.t));
  else if (t === 'x') { exclui(o.id); return; }
  else if (t === 'ouve') { const F = A.f.get(l[0].p), r = l[0].r[0], c = F && F.sp && letraEm(F, r[0] + 1, r[1] + r[3] / 2); getSelection().removeAllRanges(); mini(null); ouve(l[0].p, c ? F.sp[c.k].off + c.o : 0); return; }
  else if (t === 'copia') { const s = o.id ? A.m.get(o.id).txt : l.map(x => x.t).join(' '); (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => aviso('Texto copiado'), () => aviso('O navegador não deixou copiar. Use Cmd+C com o texto selecionado.', 1)); return; }
  else if (t === 'nota') { const r = l[0].r[0], W = A.tam[l[0].p][0], cit = o.id ? A.m.get(o.id).txt : l[0].t; getSelection().removeAllRanges(); mini(null); poeNota(l[0].p, lim(r[0] + r[2] + 6, 4, W - 28), r[1] - 4, cit); return; }
  else return; getSelection().removeAllRanges(); mini(null);
}

/* ---------- comentários ---------- */
function poeNota(p, x, y, cita) { const n = A.pref.nota, a = { id: novoId(), t: 'nota', p, x: N(x), y: N(y), w: 24, h: 24, k: n.icone, cor: n.cor, titulo: '', html: '', em: Date.now(), o: Date.now() }; if (cita) a.cita = cita.slice(0, 300); faz([[a.id, null, a]]); seleciona(a.id); abreNota(a.id, true); }
function abreNota(id, foco) {
  const a = A.m.get(id), F = a && A.f.get(a.p); if (!F) return; if (A.nota && A.nota !== id) fechaNota(); $$('.cnota').forEach(e => e.remove()); A.nota = id; const d = document.createElement('div'); d.className = 'cnota'; d.style.setProperty('--c', corOk(a.cor, '#FFD257'));
  d.innerHTML = `<header><b>Comentário</b><span>${esc(new Date(a.em).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }))}</span></header>${a.cita ? `<blockquote>${esc(a.cita)}</blockquote>` : ''}<input id="tinota" maxlength="200" placeholder="Título" aria-label="Título do comentário" autocomplete="off"><textarea id="tnota" placeholder="Escreva aqui" aria-label="Comentário"></textarea><footer><button class="b" data-nx>${ic('lixo', 18)}Excluir</button><button class="b cheio" data-nf>Pronto</button></footer>`;
  const t = $('textarea', d), i = $('input', d); t.value = a.html; i.value = a.titulo || ''; let antes = copia(a); i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); t.focus(); } }; i.oninput = t.oninput = () => { const k = A.m.get(id); if (!k) return; k.html = t.value; k.titulo = i.value; agenda('b' + (k.p / 40 | 0)); listaViva(); }; A.gnota = () => { const k = A.m.get(id); if (!k || k.html === antes.html && (k.titulo || '') === (antes.titulo || '')) return; const dep = copia(k), v = { ...dep, html: antes.html, titulo: antes.titulo || '' }; A.m.set(id, v); faz([[id, copia(v), dep]]); antes = dep; };
  F.sob.append(d); $('[data-nx]', d).onclick = () => exclui(id); $('[data-nf]', d).onclick = () => { fechaNota(); seleciona(null); }; reposNota(); if (foco) (a.titulo ? t : i).focus({ preventScroll: true });
}
function reposNota() { const d = $('.cnota'), a = A.m.get(A.nota), F = a && A.f.get(a.p); if (!d || !F) return; const z = A.z, f = F.el.getBoundingClientRect(), m = mesa.getBoundingClientRect(), e1 = esc1(), w = d.offsetWidth * e1, h = d.offsetHeight * e1; let x = (a.x + a.w) * z + 12, y = a.y * z; if (f.left + x + w > m.right - 18) x = a.x * z - w - 12; if (f.left + x < m.left + 6) { x = m.left - f.left + 8; y = (a.y + a.h) * z + 12; } if (f.top + y + h > m.bottom - 8 && f.top + a.y * z - h > m.top) y = Math.max(m.top - f.top + 8, m.bottom - f.top - h - 12); d.style.left = x / e1 + 'px'; d.style.top = y / e1 + 'px'; }
function fechaNota() { if (!A.nota) return; if (A.gnota) A.gnota(); A.gnota = null; A.nota = null; $$('.cnota').forEach(e => e.remove()); }

/* ---------- pôr na folha ---------- */
const estiloTx = () => { const { cor, fundo, ...r } = A.pref.texto; return r; };
function peca(tipo, k) {
  const b = { id: novoId(), t: tipo, k, em: Date.now(), o: Date.now(), r0: 0 };
  if (tipo === 'post') { const [m, cor] = partePost(k), P = PECAS[m], tr = m.startsWith('t-'); k = b.k = m; return { ...b, w: P.w, h: P.h, cor, html: '', ...estiloTx(), ...(tr && !/^t-(titulo|linha|janela)$/.test(k) && { al: 'center' }), tam: tr && k !== 't-titulo' ? Math.min(14, A.pref.texto.tam) : A.pref.texto.tam }; }
  if (tipo === 'elem') return { ...b, w: 62, h: 62 };
  const f = FIGURAS[k], q = A.pref.fig; return { ...b, w: f.w, h: f.h, cor: q.cor, esp: q.esp, estilo: q.estilo, fundo: f.g === 2 ? '' : f.cheia && !q.fundo ? q.cor : q.fundo };
}
function poe(tipo, k, cx, cy) {
  if (!A.doc || !poeNa(peca(tipo, k), cx, cy)) return;
  const q = tipo + ':' + k; A.pref.recentes = [q, ...A.pref.recentes.filter(v => v !== q)].slice(0, 10); gPref();
}
/* no ponto em que soltou ou no meio do que está na tela; nunca exatamente em cima de outra peça */
function poeNa(a, cx, cy, passo1 = 0) {
  const m = mesa.getBoundingClientRect(); let p, x, y;
  if (cx !== undefined) { const q = ponto(cx, cy); if (!q) return false; ({ p, x, y } = q); } else { const c = ancora(mesa.clientHeight / 2); p = c.p; y = c.y; if (duas() && p + 1 < A.doc.n && mesa.scrollLeft + mesa.clientWidth / 2 - A.larg / 2 >= A.esqx[p + 1]) p++; x = lim((mesa.scrollLeft + mesa.clientWidth / 2 - A.larg / 2 - A.esqx[p]) / A.z, 0, A.tam[p][0]); if (y > A.tam[p][1]) y = A.tam[p][1]; }
  const [W, H] = A.tam[p], esc1 = Math.min(1, W * .8 / a.w, H * .8 / a.h); a.w *= esc1; a.h *= esc1; a.p = p; a.x = N(lim(x - a.w / 2, 0, W - a.w)); a.y = N(lim(y - a.h / 2, 0, H - a.h)); if (passo1 && cx === undefined) { a.x = N(lim(a.x + passo1 * 22, 0, W - a.w)); a.y = N(lim(a.y + passo1 * 22, 0, H - a.h)); } if (cx === undefined) while ([...A.m.values()].some(b => b.p === p && !b.r && Math.abs(b.x - a.x) < 3 && Math.abs(b.y - a.y) < 3)) { a.x += 16; a.y += 16; }
  faz([[a.id, null, a]]); seleciona(a.id); if (celular()) document.body.classList.remove('gaveta'); return true;
}
function ponto(cx, cy) { const e = document.elementsFromPoint(cx, cy).find(e => e.classList.contains('folha')); if (!e) return null; const r = e.getBoundingClientRect(); return { F: A.f.get(+e.dataset.p), p: +e.dataset.p, x: (cx - r.left) / A.z, y: (cy - r.top) / A.z }; }

/* ---------- ponteiro na mesa ---------- */
const MARCA = { marca: 1, sub: 1, risca: 1 };
mesa.addEventListener('pointerdown', e => {
  if (!A.doc || e.button || A.pinca) return; const al = e.target;
  if (al.closest('.barrinha,.cnota')) return; if (al.closest('.tx[contenteditable=true]')) return; const h = al.closest('[data-h]'); if (h) { e.preventDefault(); if (h.dataset.h === 'x') { if (h.closest('.sel')) exclui(A.sel); return; } sairEdicao(); return puxa(e, h.dataset.h); }
  const q = ponto(e.clientX, e.clientY), ob = al.closest('.ob'), f = A.ferr;
  if (MARCA[f]) { sairEdicao(); if (A.sel) seleciona(null); fechaNota(); mini(null); if (!q) return; e.preventDefault(); return risco(e, q, f); }
  if (ob && f !== 'traco') { if (ob.dataset.id !== A.edita) { e.preventDefault(); getSelection().removeAllRanges(); arrasta(e, ob.dataset.id); } return; }
  const tinha = A.sel || A.nota || A.edita || _pend; if (!q) { fechaNota(); mini(null); seleciona(null); return; }
  if (f === 'traco') { e.preventDefault(); seleciona(null); return tracar(e, q); }
  if (f === 'texto') { e.preventDefault(); if (A.edita) { sairEdicao(); seleciona(null); return; } fechaNota(); return caixaNova(e, q); }
  if (f === 'nota') { e.preventDefault(); fechaNota(); poeNota(q.p, lim(q.x - 12, 0, A.tam[q.p][0] - 24), lim(q.y - 12, 0, A.tam[q.p][1] - 24)); if (!e.shiftKey) ferramenta('mao', true); return; }
  if (tinha) { fechaNota(); mini(null); seleciona(null); }
});
/* acompanha o dedo ou o mouse até soltar */
function segue(e, move, fim) { const id = e.pointerId, m = v => { if (v.pointerId === id) { if (A.pinca) return s(v, true); move(v); } }, s = (v, cancela) => { if (v.pointerId !== undefined && v.pointerId !== id) return; removeEventListener('pointermove', m); removeEventListener('pointerup', u); removeEventListener('pointercancel', c); A.arr = null; $$('.guia').forEach(g => g.remove()); fim(v, cancela === true); }, u = v => s(v), c = v => s(v, true); addEventListener('pointermove', m); addEventListener('pointerup', u); addEventListener('pointercancel', c); }
const noPt = (F, e) => { const r = F.el.getBoundingClientRect(); return [(e.clientX - r.left) / A.z, (e.clientY - r.top) / A.z]; };

function risco(e, q, t) {
  const F = q.F, livre = F.sp && !F.sp.some(s => !s.vazio); if (!F.sp) { aviso('A página ainda está carregando. Tente de novo em um segundo.'); return; } let res = null, i0 = livre ? null : letraEm(F, q.x, q.y), [x0, y0] = [q.x, q.y], X = e.clientX, Y = e.clientY; A.arr = { p: F.i };
  const pv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); pv.classList.add('previa'); F.el.insertBefore(pv, F.tl); caixa(F, pv); const cor = t === 'marca' ? A.pref.cores[A.pref.iCor] : A.pref[t].cor, esp = t === 'marca' ? 0 : A.pref[t].esp;
  const faz1 = v => { const [W, H] = A.tam[F.i], [x, y] = noPt(F, v).map((n, k) => lim(n, 0, k ? H : W));
    if (livre) { const l = Math.abs(x - x0); res = t === 'marca' ? { r: [[N(Math.min(x, x0)), N(Math.min(y, y0)), N(l), N(Math.max(Math.abs(y - y0), 9))]], t: '' } : { r: [[N(Math.min(x, x0)), N(y0 - 10), N(l), 10]], t: '' }; if (l < 3) res = null; }
    else res = entre(F, i0, letraEm(F, x, y));
    pv.innerHTML = !res ? '' : res.r.map(r => t === 'marca' ? `<rect x="${r[0] - 1}" y="${r[1] - .5}" width="${r[2] + 2}" height="${r[3] + 1}" rx="1.800" fill="${cor}"/>` : `<path d="M${r[0]} ${t === 'sub' ? r[1] + r[3] + .4 + esp / 2 : r[1] + r[3] * .56}h${r[2]}" stroke="${cor}" stroke-width="${esp}"/>`).join(''); };
  segue(e, v => { if (Math.hypot(v.clientX - X, v.clientY - Y) > 3) { X = Y = -1e4; faz1(v); } }, (v, c) => { pv.remove(); if (c) return; if (X > -1e4) { const a = marcaEm(F.i, x0, y0); if (a) mini({ p: F.i, r: a.r, id: a.id }); return; } if (res && res.r.length) novaMarca(t, F.i, res.r, res.t); });
}
/* traço: sempre reto; perto da horizontal, da vertical ou de 45° ele encaixa sozinho */
function encaixa(x0, y0, x, y, firme) { const d = Math.hypot(x - x0, y - y0), g = Math.atan2(y - y0, x - x0), p = Math.PI / 4, k = Math.round(g / p) * p; return firme || Math.abs(g - k) < .06 ? [N(x0 + Math.cos(k) * d), N(y0 + Math.sin(k) * d)] : [N(x), N(y)]; }
function tracar(e, q) { const F = q.F, id = novoId(), b = { id, t: 'traco', p: q.p, x1: N(q.x), y1: N(q.y), em: Date.now(), o: Date.now(), ...A.pref.traco }; let a = null; A.arr = { p: q.p }; segue(e, v => { const [x, y] = encaixa(b.x1, b.y1, ...noPt(F, v), v.shiftKey); if (!a && Math.hypot(x - b.x1, y - b.y1) < 5) return; a = { ...b, x2: x, y2: y }; const n = objeto(a), o = $(`[data-id="${id}"]`, F.obs); o ? o.replaceWith(n) : F.obs.append(n); }, (v, c) => { if (!a) return; if (c) return desenhaObs(F); faz([[id, null, a]]); seleciona(id); }); }
function caixaNova(e, q) { const F = q.F, W = A.tam[q.p][0], d = document.createElement('div'); d.className = 'desenha'; F.sob.append(d); let w = 0, h = 0; segue(e, v => { const [x, y] = noPt(F, v); w = lim(x, 0, W) - q.x; h = y - q.y; d.style.cssText = `left:${Math.min(q.x, q.x + w) * A.z}px;top:${Math.min(q.y, q.y + h) * A.z}px;width:${Math.abs(w) * A.z}px;height:${Math.abs(h) * A.z}px`; }, (v, c) => { d.remove(); if (c) return; const g = Math.abs(w) > 24, t = A.pref.texto, a = { id: novoId(), t: 'texto', p: q.p, x: N(g ? Math.min(q.x, q.x + w) : q.x), y: N(g ? Math.min(q.y, q.y + h) : q.y - t.tam * .7), w: N(g ? Math.abs(w) : Math.min(190, W - q.x - 6)), h: N(g ? Math.max(Math.abs(h), t.tam * 1.7) : t.tam * 1.7), html: '', em: Date.now(), o: Date.now(), r0: 0, ...copia(t) }; if (a.w < 50) { a.w = 120; a.x = Math.max(0, W - 126); } faz([[a.id, null, a]]); ferramenta('mao', true); A.criado = a.id; editar(a.id); direita(); }); }

function arrasta(e, id) {
  const a0 = copia(A.m.get(id)), F = A.f.get(a0.p), ja = A.sel === id, X = e.clientX, Y = e.clientY, [W, H] = A.tam[a0.p]; let foi = false; sairEdicao(); if (!ja) { fechaNota(); seleciona(id); } A.arr = { p: a0.p };
  const n0 = noDe(id), h0 = a0.t === 'texto' && n0 ? n0.offsetHeight : a0.h, outros = [...A.m.values()].filter(b => b.p === a0.p && b.id !== id && solto(b) && b.t !== 'traco' && !b.r0);
  segue(e, v => {
    let dx = (v.clientX - X) / A.z, dy = (v.clientY - Y) / A.z; if (!foi && Math.hypot(dx, dy) * A.z < 4) return; if (!foi) { foi = true; $$('.cnota').forEach(c => c.style.visibility = 'hidden'); } const a = A.m.get(id);
    if (a0.t === 'traco') { a.x1 = N(a0.x1 + dx); a.x2 = N(a0.x2 + dx); a.y1 = N(a0.y1 + dy); a.y2 = N(a0.y2 + dy); }
    else { let x = lim(a0.x + dx, 12 - a0.w, W - 12), y = lim(a0.y + dy, 12 - h0, H - 12); const t = 5 / A.z, g = []; if (!v.altKey && a0.t !== 'nota') { const cx = [[W / 2, .5]], cy = [[H / 2, .5]]; outros.forEach(b => { for (const k of [0, .5, 1]) { cx.push([b.x + b.w * k, k]); cy.push([b.y + b.h * k, k]); } }); const im = (v0, l, c) => { let m = null; for (const [p, k] of c) { const d = p - l * k - v0; if (Math.abs(d) < t && (!m || Math.abs(d) < Math.abs(m[0]))) m = [d, p]; } return m; }; const mx = im(x, a0.w, cx), my = im(y, h0, cy); if (mx) { x += mx[0]; g.push(`left:${mx[1] * A.z}px;top:0;bottom:0;width:1px`); } if (my) { y += my[0]; g.push(`top:${my[1] * A.z}px;left:0;right:0;height:1px`); } } a.x = N(x); a.y = N(y); $$('.guia').forEach(q => q.remove()); g.forEach(c => { const l = document.createElement('div'); l.className = 'guia'; l.style.cssText = c; F.sob.append(l); }); }
    redesenha(a.p, id); poeSel();
  }, (v, c) => { const a = A.m.get(id); if (!a) return; if (foi) { let dep = copia(a); A.m.set(id, a0); if (c) { redesenha(a0.p, id); poeSel(); return; } const q = a0.t !== 'traco' && ponto(v.clientX, v.clientY); if (q && q.p !== a0.p) { const r = F.el.getBoundingClientRect(), s = q.F.el.getBoundingClientRect(), [w1, h1] = A.tam[q.p]; dep = { ...dep, p: q.p, x: N(lim(a.x + (r.left - s.left) / A.z, 0, Math.max(0, w1 - dep.w))), y: N(lim(a.y + (r.top - s.top) / A.z, 0, Math.max(0, h1 - dep.h))) }; const o = noDe(id); if (o) o.remove(); } faz([[id, a0, dep]]); poeSel(); if (A.nota === id) abreNota(id); }
    else if (a0.t === 'nota') abreNota(id, true); else if (ja && !c) editar(id); });
}
function puxa(e, h) {
  const id = A.sel, a0 = copia(A.m.get(id)); if (!a0) return; const F = A.f.get(a0.p); A.arr = { p: a0.p }; const n0 = noDe(id); if (a0.t === 'texto' && n0) a0.h = n0.offsetHeight; const g0 = (a0.r0 || 0) * Math.PI / 180, cx = a0.x + a0.w / 2, cy = a0.y + a0.h / 2, [sx, sy] = noPt(F, e), d0 = Math.hypot(sx - cx, sy - cy), t0 = Math.atan2(sy - cy, sx - cx), so = $('.sel');
  if (so) so.classList.add('ag');
  segue(e, v => { const [x, y] = noPt(F, v), a = A.m.get(id); if (!a) return;
    if (h === 'p1' || h === 'p2') { const k = h[1], o = k === '1' ? '2' : '1', [nx, ny] = encaixa(a0['x' + o], a0['y' + o], x, y, v.shiftKey); if (Math.hypot(nx - a0['x' + o], ny - a0['y' + o]) > 5) { a['x' + k] = nx; a['y' + k] = ny; } }
    else { const dx = x - sx, dy = y - sy, lx = dx * Math.cos(g0) + dy * Math.sin(g0), ly = -dx * Math.sin(g0) + dy * Math.cos(g0), mn = a0.t === 'post' ? 24 : a0.t === 'texto' ? 30 : 10;
      if (h === 'h' || h === 'v' || a0.t === 'texto') { let w = a0.w, k = a0.h, oy = 0; if (h !== 'v') w = Math.max(mn, a0.w + lx); if (h === 'v') { k = Math.max(a0.t === 'texto' ? 18 : mn, a0.h - ly); oy = a0.h - k; } else if (h === 'c') k = Math.max(18, a0.h + ly); const ddx = (w - a0.w) / 2, ddy = h === 'v' ? oy / 2 : (k - a0.h) / 2, mx = ddx * Math.cos(g0) - ddy * Math.sin(g0), my = ddx * Math.sin(g0) + ddy * Math.cos(g0); a.w = N(w); a.h = N(k); a.x = N(cx + mx - w / 2); a.y = N(cy + my - k / 2); }
      else { const f = Math.max(mn / Math.min(a0.w, a0.h), Math.hypot(x - cx, y - cy) / d0); let g = (a0.r0 || 0) + (Math.atan2(y - cy, x - cx) - t0) * 180 / Math.PI; g = ((g + 180) % 360 + 360) % 360 - 180; const q = Math.round(g / 45) * 45; if (Math.abs(g - q) < 7) g = q; a.r0 = N(g); a.w = N(a0.w * f); a.h = N(a0.h * f); a.x = N(cx - a.w / 2); a.y = N(cy - a.h / 2); } }
    redesenha(a.p, id); poeSel(); }, (v, c) => { const a = copia(A.m.get(id)); if (!a) return; A.m.set(id, a0); if (c) redesenha(a0.p, id); else faz([[id, a0, a]]); poeSel(); });
}
mesa.addEventListener('click', e => { if (e.target.closest('.barrinha')) acaoMini(e); });
mesa.addEventListener('dblclick', e => { const o = e.target.closest('.ob'); if (o && !MARCA[A.ferr]) editar(o.dataset.id); });
/* com a seta: soltou uma seleção de texto, aparece a barrinha; clicou numa marca, também */
document.addEventListener('pointerup', e => { if (!A.doc || A.ferr !== 'mao' || !mesa.contains(e.target) || e.target.closest('.barrinha,.cnota,.sel,.ob')) return; setTimeout(() => { const l = daSelecao(); if (l) return mini({ ...l[0], l }); const q = ponto(e.clientX, e.clientY), a = q && marcaEm(q.p, q.x, q.y); if (a) mini({ p: a.p, r: a.r, id: a.id }); }, 10); });
let _ts; document.addEventListener('selectionchange', () => { if (matchMedia('(pointer:coarse)').matches) { clearTimeout(_ts); _ts = setTimeout(() => { if (!A.doc || A.ferr !== 'mao' || A.edita) return; const l = daSelecao(); if (l) mini({ ...l[0], l }); }, 350); } });

/* ---------- dois dedos: zoom e rolagem; Ctrl/Cmd + roda: zoom ---------- */
mesa.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(lim(A.z * Math.exp(-lim(e.deltaY, -40, 40) * .01), .2, 6), e.clientX, e.clientY); }, { passive: false });
{ let d0, z0, m0; const par = t => [Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
  mesa.addEventListener('touchstart', e => { if (e.touches.length === 2) { e.preventDefault(); A.pinca = 1; const [d, x, y] = par(e.touches); d0 = d; z0 = A.z; m0 = [x, y]; } }, { passive: false });
  mesa.addEventListener('touchmove', e => { if (A.pinca && e.touches.length === 2) { e.preventDefault(); const [d, x, y] = par(e.touches); mesa.scrollLeft -= x - m0[0]; mesa.scrollTop -= y - m0[1]; m0 = [x, y]; if (Math.abs(d / d0 - 1) > .04) zoom(lim(z0 * d / d0, .2, 6), x, y); } }, { passive: false });
  const fim = e => { if (!e.touches.length) A.pinca = 0; }; mesa.addEventListener('touchend', fim); mesa.addEventListener('touchcancel', fim); }
