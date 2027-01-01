/* AS PDF · Word e PowerPoint viram folhas de verdade; pintor de folhas em imagem; PDF com as marcações */
const LIBS = {
  zip: ['https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js'],
  docx: ['https://cdn.jsdelivr.net/npm/docx-preview@0.4.1/dist/docx-preview.min.js', 'https://unpkg.com/docx-preview@0.4.1/dist/docx-preview.min.js'],
  pdf: ['https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js', 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js'],
  pptx: ['https://cdn.jsdelivr.net/npm/@aiden0z/pptx-renderer@1.4.0/dist/aiden0z-pptx-renderer.browser.es.js', 'https://unpkg.com/@aiden0z/pptx-renderer@1.4.0/dist/aiden0z-pptx-renderer.browser.es.js']
};
const _lib = {}; const SEMREDE = 'O leitor precisa de internet para abrir este tipo de arquivo pela primeira vez. Confira a conexão e tente de novo.';
const lib = k => _lib[k] ||= (async () => { for (const u of LIBS[k]) try { if (k === 'pptx') return await import(await fonte(u)); await script(u); return true; } catch (e) {} _lib[k] = null; throw new Error(SEMREDE); })();
const porTela = async u => { const m = new Image(); m.src = u; await m.decode(); const c = document.createElement('canvas'); c.width = m.naturalWidth || 800; c.height = m.naturalHeight || 600; c.getContext('2d').drawImage(m, 0, 0); return c.toDataURL('image/png'); };
const paraData = async u => { try { return await porRede(u); } catch (e) { return porTela(u); } };
const porRede = async u => { const b = await (await fetch(u)).blob(); return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); }); };
/* as imagens do slide passam a morar na própria folha */
async function imagensSoltas(c) {
  const XL = 'http://www.w3.org/1999/xlink', t = [];
  for (const m of $$('img', c)) if (/^blob:/.test(m.src)) t.push(paraData(m.src).then(v => { m.src = v; }));
  for (const e of $$('*', c)) { const u = (e.style && e.style.backgroundImage || '').match(/url\("?(blob:[^")]+)/); if (u) t.push(paraData(u[1]).then(v => { e.style.backgroundImage = `url("${v}")`; })); }
  for (const e of $$('image', c)) { const u = e.getAttribute('href') || e.getAttributeNS(XL, 'href') || ''; if (/^blob:/.test(u)) t.push(paraData(u).then(v => { e.setAttributeNS(XL, 'href', v); e.setAttribute('href', v); })); }
  await Promise.allSettled(t);
}
const quadro = () => new Promise(r => setTimeout(r, 0));

/* mesa escondida, com os estilos do documento presos dentro dela */
function oficina(css = '') { const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:-30000px;top:0;visibility:visible;pointer-events:none'; h.setAttribute('aria-hidden', 'true'); const r = h.attachShadow({ mode: 'open' }), s = document.createElement('style'), c = document.createElement('div'); s.textContent = css; r.append(s, c); document.body.append(h); return { h, r, s, c, fecha: () => h.remove() }; }
function limpaDoc(no) { $$('script,iframe,object,embed,link,meta', no).forEach(e => e.remove()); for (const e of [no, ...$$('*', no)]) for (const a of [...e.attributes || []]) if (/^on/i.test(a.name) || /href$/i.test(a.name) && !/^(https?:|#|data:image|blob:)/i.test(a.value.trim())) e.removeAttribute(a.name); }
const assenta = async no => { await Promise.all($$('img', no).map(i => i.decode ? i.decode().catch(() => {}) : 0)); if (document.fonts) await document.fonts.ready; };

async function abreDocx(f) {
  await lib('zip'); await lib('docx'); const O = oficina(), est = document.createElement('div'); O.r.prepend(est); const T = O.c;
  try { await docx.renderAsync(f, T, est, { inWrapper: false, renderAltChunks: false, useBase64URL: true, experimental: true, renderComments: false }); } catch (e) { O.fecha(); throw new Error('Este arquivo do Word está danificado ou protegido e não abriu.'); }
  await new Promise(r => setTimeout(r, 620)); limpaDoc(T); await assenta(T);
  const css = $$('style', est).map(s => s.textContent).join('\n') + '\n.docx{hyphens:manual!important}section.docx{background:#fff;margin:0!important}.nm::before{content:none!important}';
  O.s.textContent = css; est.remove(); numeros(T);
  const pags = []; for (const s of $$('section.docx', T)) for (const q of folhas(s)) pags.push(q);
  const d = guardaFolhas(pags, css); O.fecha(); return d;
}
/* os números e as bolinhas das listas são desenhados pelo estilo; viram texto para continuar certos em cada folha */
const romano = n => [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
const letra = n => { let s = ''; while (n > 0) { n--; s = String.fromCharCode(97 + n % 26) + s; n = n / 26 | 0; } return s; };
const conta = (n, e) => e === 'lower-roman' ? romano(n) : e === 'upper-roman' ? romano(n).toUpperCase() : /lower-(alpha|latin)/.test(e) ? letra(n) : /upper-(alpha|latin)/.test(e) ? letra(n).toUpperCase() : e === 'none' ? '' : e === 'decimal-leading-zero' ? String(n).padStart(2, '0') : String(n);
function numeros(T) {
  const v = {}, pares = (s, p, f) => { if (s && s !== 'none') for (const m of s.matchAll(/([\w-]+)\s+(-?\d+)/g)) f(m[1], +m[2]); }, troca = [];
  for (const e of $$('*', T)) { const c = getComputedStyle(e); pares(c.counterReset, 0, (n, k) => v[n] = k); pares(c.counterSet, 0, (n, k) => v[n] = k); pares(c.counterIncrement, 1, (n, k) => v[n] = (v[n] || 0) + k);
    const b = getComputedStyle(e, '::before'), t = b.content; if (!t || t === 'none' || t === 'normal') continue; pares(b.counterIncrement, 1, (n, k) => v[n] = (v[n] || 0) + k);
    let s = ''; for (const m of t.matchAll(/"((?:[^"\\]|\\.)*)"|counter\(([\w-]+)(?:,\s*([\w-]+))?\)/g)) s += m[1] !== undefined ? m[1].replace(/\\([0-9a-f]{1,6}) ?|\\(.)/gi, (x, h, o) => h ? String.fromCodePoint(parseInt(h, 16)) : o) : conta(v[m[2]] || 0, m[3] || 'decimal');
    if (s.trim()) troca.push([e, s, `display:${b.display === 'inline' ? 'inline-block' : b.display};font:${b.font};color:${b.color};margin-right:${b.marginRight};margin-left:${b.marginLeft};min-width:${b.minWidth};width:${b.display === 'inline' ? 'auto' : b.width};text-indent:0;text-align:${b.textAlign}`]); }
  for (const [e, s, st] of troca) { const n = document.createElement('span'); n.style.cssText = st; n.textContent = s.replace(/\uF0B7/g, '•').replace(/\uF0A7/g, '▪').replace(/\uF0D8/g, '➢').replace(/\uF0FC/g, '✓'); if (/[•▪➢✓]/.test(n.textContent)) n.style.fontFamily = 'Arial,sans-serif'; e.classList.add('nm'); e.prepend(n); }
}
/* o Word guarda o texto corrido: aqui ele é cortado na altura da folha, linha por linha */
function folhas(s) {
  const o = [s]; const cs = getComputedStyle(s), H = parseFloat(cs.minHeight) || 1123; let at = s;
  if (parseInt(getComputedStyle($('article', s) || s).columnCount) > 1) return o;
  for (let volta = 0; volta < 1500 && at.offsetHeight > H + 3; volta++) {
    const A0 = $(':scope>article', at), pe = $(':scope>footer', at), t = at.getBoundingClientRect().top, sob = pe ? Math.max(0, pe.offsetHeight + (parseFloat(getComputedStyle(pe).marginTop) || 0) + (parseFloat(getComputedStyle(pe).marginBottom) || 0)) : 0, base = t + H - parseFloat(cs.paddingBottom) - sob; if (!A0) break;
    const f = [...A0.children], k = f.findIndex(e => e.getBoundingClientRect().bottom > base + 1 && e.offsetHeight); if (k < 0) break;
    const nova = at.cloneNode(false), An = A0.cloneNode(false), leva = f.slice(k + 1), c = f[k], r = c.tagName === 'P' ? cortaP(c, base) : c.tagName === 'TABLE' ? cortaT(c, base) : null;
    if (r) leva.unshift(r); else { if (k === 0) { if (!leva.length) break; } else { leva.unshift(c); let j = k - 1; while (j > 0 && /heading|title|t[ií]tulo/i.test(f[j].className)) leva.unshift(f[j--]); } }
    An.append(...leva); for (const e of [...at.children]) nova.append(e === A0 ? An : e.cloneNode(true)); at.after(nova); at.style.height = H + 'px'; at.style.minHeight = '0'; o.push(nova); at = nova;
  }
  return o;
}
function cortaP(p, base) {
  const w = document.createTreeWalker(p, 4), g = document.createRange(), top = p.getBoundingClientRect().top; let n;
  while (n = w.nextNode()) { g.selectNodeContents(n); const q = g.getClientRects(); if (!q.length || q[q.length - 1].bottom <= base + .5) continue; let a = 0, b = n.length; while (a < b) { const m = (a + b) >> 1; g.setStart(n, m); g.setEnd(n, m + 1); const r = g.getClientRects()[0]; if (r && r.bottom > base + .5) b = m; else a = m + 1; }
    if (a >= n.length) continue; g.setStart(n, a); g.setEnd(n, a + 1); const y = g.getBoundingClientRect(), alt = parseFloat(getComputedStyle(p).lineHeight) || y.height * 1.3; if (y.top - top < alt * 1.2) return null;
    g.setStart(n, a); g.setEndAfter(p.lastChild); const r = p.cloneNode(false); r.append(g.extractContents()); r.style.textIndent = '0'; r.style.marginTop = '0'; p.style.marginBottom = '0'; if (/justify/.test(getComputedStyle(p).textAlign)) p.style.textAlignLast = 'justify'; return r; }
  return null;
}
function cortaT(t, base) { const l = [...t.rows], k = l.findIndex(r => r.getBoundingClientRect().bottom > base + 1); if (k < 1) return null; const n = t.cloneNode(false), cg = $(':scope>colgroup', t); if (cg) n.append(cg.cloneNode(true)); const b = document.createElement('tbody'); b.append(...l.slice(k)); n.append(b); return n; }

/* um por vez: o desenhista de slides não aguenta dois arquivos ao mesmo tempo */
let _filaP = Promise.resolve(); const abrePptx = f => { const r = _filaP.then(() => abrePptx1(f)); _filaP = r.catch(() => {}); return r; };
async function abrePptx1(f) {
  const M = await lib('pptx'), O = oficina(), T = O.c; T.style.width = '960px'; let v;
  try { v = await M.PptxViewer.open(await f.arrayBuffer(), T, { zipLimits: M.RECOMMENDED_ZIP_LIMITS, pdfjs: false, lazySlides: true, listOptions: { windowed: true, initialSlides: 1 } }); } catch (e) { O.fecha(); throw new Error('Este arquivo do PowerPoint está danificado ou protegido e não abriu.'); }
  const n = v.slideCount, w = v.slideWidth, h = v.slideHeight, pags = [];
  for (let i = 0; i < n; i++) { const c = document.createElement('div'); c.style.cssText = `position:relative;width:${w}px;height:${h}px;overflow:hidden;background:#fff`; T.append(c); try { const s = v.renderSlideToContainer(i, c, 1); if (s && s.ready) await s.ready; } catch (e) { console.error(e); } if ($('canvas', c)) await new Promise(r => setTimeout(r, 350)); $$('canvas', c).forEach(k => { const m = new Image(); m.src = k.toDataURL(); m.style.cssText = k.style.cssText; m.width = k.offsetWidth; m.height = k.offsetHeight; k.replaceWith(m); }); await imagensSoltas(c); limpaDoc(c); $$(':scope>*', c).forEach(e => { e.style.boxShadow = 'none'; e.style.margin = '0'; }); const cp = c.cloneNode(true); c.replaceWith(cp); pags.push(cp); if (i % 6 === 5) await quadro(); }
  await assenta(T); const d = guardaFolhas(pags, 'svg{overflow:visible}'); try { v.destroy(); } catch (e) {} O.fecha(); return d;
}
/* medidas da folha em pontos, como no PDF; o texto de cada linha com o lugar dela */
function guardaFolhas(pags, css) {
  const F = pags.map(e => { const r = e.getBoundingClientRect(), w = r.width, h = r.height; return { w: w * .75, h: h * .75, it: linhasDe(e, r), no: e }; }); F.forEach(p => p.no.remove());
  const cap = []; F.forEach((p, i) => $$('p[class*=heading],p[class*=Heading],p[class*=title],p[class*=Title]', p.no).forEach(e => { const n = (e.className.match(/heading\s*_?(\d)/i) || [])[1], t = e.textContent.trim(); if (t) cap.push({ title: t, dest: i, n: n ? +n : 0, items: [] }); }));
  const raiz = [], pil = []; for (const c of cap) { while (pil.length && pil[pil.length - 1].n >= c.n) pil.pop(); (pil.length ? pil[pil.length - 1].items : raiz).push(c); pil.push(c); }
  return { tipo: 'dom', n: F.length, F, css, sumario: async () => raiz, destino: async x => x, fecha() {} };
}
const folhaDom = (d, i) => { const h = document.createElement('div'); h.className = 'dom'; const r = h.attachShadow({ mode: 'open' }), s = document.createElement('style'); s.textContent = d.css; r.append(s, d.F[i].no.cloneNode(true)); return h; };

/* ---------- o texto, linha por linha, com posição ---------- */
const _g = document.createRange();
function pedacosDe(n) { /* [texto, retângulo] de cada trecho do nó que está numa mesma linha */
  const s = n.data, o = []; if (!s.trim()) return o; _g.selectNodeContents(n); const q = _g.getClientRects(); if (!q.length) return o; const junto = (a, b) => Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) < Math.max(3, a.height * .45);
  if ([...q].every(r => junto(r, q[0]))) { const r = _g.getBoundingClientRect(); return [[s.replace(/[\n\t]/g, ' '), r, 0]]; }
  const y = i => { _g.setStart(n, i); _g.setEnd(n, i + 1); const r = _g.getClientRects(); return r[r.length - 1]; }; let i = 0;
  while (i < s.length) { let r0 = y(i); while (!r0 && i < s.length - 1) r0 = y(++i); if (!r0) break; let a = i + 1, b = s.length; while (a < b) { const m = (a + b) >> 1; let j = m, r = y(j); while (!r && j > i) r = y(--j); if (!r || junto(r, r0)) a = m + 1; else b = m; } _g.setStart(n, i); _g.setEnd(n, a); const t = s.slice(i, a); if (t.trim()) { const l = [..._g.getClientRects()].filter(r => r.width && junto(r, r0)), L = Math.min(...l.map(r => r.left)), D = Math.max(...l.map(r => r.right)); o.push([t.replace(/[\n\t]/g, ' '), l.length ? new DOMRect(L, r0.top, D - L, r0.height) : r0, i]); } i = a; }
  return o;
}
function linhasDe(e, R) { const w = document.createTreeWalker(e, 4), o = []; let n; while (n = w.nextNode()) { if (/^(STYLE|SCRIPT)$/.test(n.parentNode.nodeName)) continue; for (const [t, r] of pedacosDe(n)) o.push({ s: t, x: (r.left - R.left) * .75, y: (r.top - R.top) * .75, w: r.width * .75, h: r.height * .75, eol: false }); }
  o.forEach((a, i) => { const b = o[i + 1]; if (!b || Math.abs(b.y + b.h / 2 - a.y - a.h / 2) > a.h * .5 || b.x < a.x) { a.eol = true; a.s = a.s.replace(/\s+$/, ''); } }); return o.filter(a => a.s); }

/* ---------- pintor: uma parte da página vira imagem, sem depender do navegador deixar ---------- */
const svgImg = async (sv, w, h, pad) => { const c = sv.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w); c.setAttribute('height', h); c.setAttribute('x', pad); c.setAttribute('y', pad); c.setAttribute('overflow', 'visible'); c.removeAttribute('style'); const cor = getComputedStyle(sv).color; const u = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${w + 2 * pad}" height="${h + 2 * pad}" color="${cor}">${new XMLSerializer().serializeToString(c)}</svg>`], { type: 'image/svg+xml' })), im = new Image(); im.src = u; try { await im.decode(); } catch (e) { return null; } finally { setTimeout(() => URL.revokeObjectURL(u), 4000); } return im; };
const visivel = c => c && c !== 'transparent' && !/, 0\)$/.test(c);
async function pinta(raiz, k, alfa) {
  const R = raiz.getBoundingClientRect(), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(R.width * k)); c.height = Math.max(1, Math.round(R.height * k)); const x = c.getContext('2d', { alpha: !!alfa }); if (!alfa) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.scale(k, k);
  const mt = new Map(); for (const e of [raiz, ...$$('*', raiz)]) { if (e.closest('svg') && e.nodeName !== 'svg') continue; const s = getComputedStyle(e); if (s.transform !== 'none') { const o = s.transformOrigin.split(' ').map(parseFloat); mt.set(e, [new DOMMatrix(s.transform), o]); } } mt.forEach((v, e) => e.style.transform = 'none');
  const R0 = raiz.getBoundingClientRect(); await no(raiz, []); mt.clear(); return c;
  async function no(e, deco) {
    const s = getComputedStyle(e); if (s.display === 'none' || +s.opacity === 0) return; const r = e.getBoundingClientRect(), X = r.left - R0.left, Y = r.top - R0.top, w = r.width, h = r.height; x.save(); x.globalAlpha *= +s.opacity; const m = mt.get(e); if (m) { x.translate(X + m[1][0], Y + m[1][1]); x.transform(m[0].a, m[0].b, m[0].c, m[0].d, m[0].e, m[0].f); x.translate(-X - m[1][0], -Y - m[1][1]); }
    if (s.visibility !== 'hidden' && s.display !== 'inline' || visivel(s.backgroundColor)) { const cam = () => { x.beginPath(); const q = parseFloat(s.borderTopLeftRadius) || 0; x.roundRect ? x.roundRect(X, Y, w, h, Math.min(q, w / 2, h / 2)) : x.rect(X, Y, w, h); }; if (visivel(s.backgroundColor)) { x.fillStyle = s.backgroundColor; cam(); x.fill(); }
      const gr = s.backgroundImage.match(/^linear-gradient\((?:(-?[\d.]+)deg, ?)?(.*)\)$/); if (gr) { const a = (gr[1] === undefined ? 180 : +gr[1]) * Math.PI / 180, l = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)), g = x.createLinearGradient(X + w / 2 - Math.sin(a) * l / 2, Y + h / 2 + Math.cos(a) * l / 2, X + w / 2 + Math.sin(a) * l / 2, Y + h / 2 - Math.cos(a) * l / 2), ps = [...gr[2].matchAll(/(rgba?\([^)]*\)|#[0-9a-f]+)\s*([\d.]+%)?/gi)]; ps.forEach((p, i) => { try { g.addColorStop(lim(p[2] ? parseFloat(p[2]) / 100 : i / Math.max(1, ps.length - 1), 0, 1), p[1]); } catch (e) {} }); x.fillStyle = g; cam(); x.fill(); }
      const bu = s.backgroundImage.match(/^url\("?((?:data:image|blob:)[^")]+)"?\)$/); if (bu) { const im = new Image(); im.src = bu[1]; try { await im.decode(); const f = s.backgroundSize === 'contain' ? Math.min(w / im.width, h / im.height) : Math.max(w / im.width, h / im.height); x.save(); cam(); x.clip(); x.drawImage(im, X + (w - im.width * f) / 2, Y + (h - im.height * f) / 2, im.width * f, im.height * f); x.restore(); } catch (e) {} }
      for (const [l, a, b, d, g] of [['Top', X, Y, X + w, Y], ['Right', X + w, Y, X + w, Y + h], ['Bottom', X, Y + h, X + w, Y + h], ['Left', X, Y, X, Y + h]]) { const t = parseFloat(s[`border${l}Width`]); if (!t || /none|hidden/.test(s[`border${l}Style`])) continue; x.strokeStyle = s[`border${l}Color`]; x.lineWidth = t; x.setLineDash(s[`border${l}Style`] === 'dashed' ? [t * 3, t * 3] : s[`border${l}Style`] === 'dotted' ? [t, t] : []); const i = t / 2, dx = l === 'Left' ? i : l === 'Right' ? -i : 0, dy = l === 'Top' ? i : l === 'Bottom' ? -i : 0; x.beginPath(); x.moveTo(a + dx, b + dy); x.lineTo(d + dx, g + dy); x.stroke(); x.setLineDash([]); } }
    if (/hidden|clip/.test(s.overflowX) && e.nodeName !== 'svg') { x.beginPath(); x.rect(X, Y, w, h); x.clip(); }
    if (e.nodeName === 'IMG' || e.nodeName === 'CANVAS') { try { x.drawImage(e, X, Y, w, h); } catch (q) {} } else if (e.nodeName === 'svg') { if (w && h) { const p = Math.ceil(Math.min(90, Math.max(w, h))), im = await svgImg(e, w, h, p); if (im) x.drawImage(im, X - p, Y - p, w + 2 * p, h + 2 * p); } }
    else { const d = s.textDecorationLine !== 'none' ? [...deco, [s.textDecorationLine, s.textDecorationColor]] : deco; for (const f of e.childNodes) { if (f.nodeType === 1) { if (!/^(STYLE|SCRIPT|BR)$/.test(f.nodeName)) await no(f, d); } else if (f.nodeType === 3 && s.visibility !== 'hidden') escreve(f, s, d); } }
    x.restore();
  }
  function escreve(n, s, deco) {
    if (!n.data.trim()) return; x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; x.fillStyle = s.color; x.textBaseline = 'alphabetic'; if ('letterSpacing' in x) x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; const M = x.measureText('Hg'), sobe = M.fontBoundingBoxAscent, alt = sobe + M.fontBoundingBoxDescent, cx = s.textTransform;
    for (const [t, r, i0] of pedacosDe(n)) { const base = r.top - R0.top + (r.height - alt) / 2 + sobe; for (const m of t.matchAll(/\S+/g)) { _g.setStart(n, i0 + m.index); _g.setEnd(n, i0 + m.index + m[0].length); const q = [..._g.getClientRects()].find(q => q.width > .5 && Math.abs((q.top + q.bottom) / 2 - (r.top + r.bottom) / 2) < Math.max(3, r.height * .45)) || r; let p = m[0].replace(/\u00AD$/, '-').replace(/\u00AD/g, ''); if (cx === 'uppercase') p = p.toUpperCase(); x.fillText(p, q.left - R0.left, base); }
      for (const [l, c] of deco) { x.save(); x.fillStyle = c; const g = Math.max(.7, parseFloat(s.fontSize) * .07); if (/underline/.test(l)) x.fillRect(r.left - R0.left, base + g * 1.4, r.width, g); if (/line-through/.test(l)) x.fillRect(r.left - R0.left, base - sobe * .3, r.width, g); x.restore(); } }
  }
}
async function pintaFolha(d, i, larg) { const O = oficina(d.css), no1 = d.F[i].no.cloneNode(true); O.c.append(no1); await assenta(no1); try { return await pinta(no1, larg / (d.F[i].w / .75)); } finally { O.fecha(); } }

/* página de fundo escuro (slide): o destaque clareia por cima em vez de sumir no escuro */
async function folhaEscura(p) { const e = A.escuro ||= new Map(); if (!e.has(p)) try { const c = await miniatura(p, 40), q = document.createElement('canvas'); q.width = q.height = 24; const x = q.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; e.set(p, s / (d.length / 4) < 95); } catch (x) { e.set(p, false); } return e.get(p); }
async function claroEscuro(F) { const d = A.doc, v = await folhaEscura(F.i) !== (A.pref.papel === 'escura'); if (d === A.doc && !F.morta && F.el.classList.contains('escura') !== v) { F.el.classList.toggle('escura', v); desenhaMarcas(F); } }

/* ---------- PDF com as marcações ---------- */
const rgbDe = c => { const n = parseInt(corOk(c, '#000000').slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => v / 255); };
async function pngDe(a) { /* um post-it, texto, figura, traço ou elemento, como aparece na tela */
  const e = objeto(a), x1 = a.t === 'traco' ? parseFloat(e.style.left) : a.x, y1 = a.t === 'traco' ? parseFloat(e.style.top) : a.y, h = document.createElement('div'); h.style.cssText = 'position:fixed;left:-30000px;top:0'; document.body.append(h); const q = document.createElement('div'); q.style.cssText = 'position:relative;overflow:visible'; q.append(e); h.append(q);
  const w = e.offsetWidth, l = e.offsetHeight, f = a.t === 'traco' ? 0 : 30 + (a.r0 ? (Math.hypot(w, l) - Math.min(w, l)) / 2 : 0); q.style.width = w + 2 * f + 'px'; q.style.height = l + 2 * f + 'px'; e.style.left = e.style.top = f + 'px';
  try { const c = await pinta(q, Math.min(4, Math.sqrt(16e6 / ((w + 2 * f) * (l + 2 * f)))), true); return { x: x1 - f, y: y1 - f, w: w + 2 * f, h: l + 2 * f, c }; } finally { h.remove(); }
}
/* cor e transparência separadas; a cor avança um ponto sobre o vazio, senão alguns leitores mostram um fio escuro na borda */
function imagemPdf(D, c) {
  const w = c.width, h = c.height, p = c.getContext('2d').getImageData(0, 0, w, h).data, cor = new Uint8Array(w * h * 3), alfa = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { alfa[i] = p[i * 4 + 3]; let j = i; if (p[i * 4 + 3] < 200) { const x = i % w; let m = p[i * 4 + 3]; for (const dy of [-w, 0, w]) for (const dx of [-1, 0, 1]) { if (x + dx < 0 || x + dx >= w) continue; const k = i + dy + dx; if (k >= 0 && k < w * h && p[k * 4 + 3] > m) { m = p[k * 4 + 3]; j = k; } } } for (let k = 0; k < 3; k++) cor[i * 3 + k] = p[j * 4 + 3] ? p[j * 4 + k] : 255; }
  const o = { Type: 'XObject', Subtype: 'Image', Width: w, Height: h, BitsPerComponent: 8 }, s = D.context.register(D.context.flateStream(alfa, { ...o, ColorSpace: 'DeviceGray' })); return D.context.register(D.context.flateStream(cor, { ...o, ColorSpace: 'DeviceRGB', SMask: s }));
}
/* o arquivo como PDF, ainda sem as marcações */
async function pdfBase(L, dc, blob, anda) {
  let D, fonte;
  if (dc.tipo === 'pdf') { try { D = await L.PDFDocument.load(await blob.arrayBuffer(), { updateMetadata: false }); } catch (e) { if (!/encrypt/i.test(String(e && e.message))) throw e; throw new Error('Este PDF é protegido por senha, então não dá para gerar uma cópia.'); } }
  else { D = await L.PDFDocument.create(); if (dc.tipo === 'img') { const [w, h] = [dc.w, dc.h], g = D.addPage([w, h]), b = new Uint8Array(await blob.arrayBuffer()), exif = b[0] === 0xFF && String.fromCharCode(...b.subarray(0, 4096)).includes('Exif\0'); let im; try { if (exif) throw 0; im = b[0] === 0xFF ? await D.embedJpg(b) : await D.embedPng(b); } catch (e) { const c = document.createElement('canvas'); c.width = dc.im.naturalWidth; c.height = dc.im.naturalHeight; c.getContext('2d').drawImage(dc.im, 0, 0); im = exif ? await D.embedJpg(c.toDataURL('image/jpeg', .93)) : await D.embedPng(c.toDataURL('image/png')); } g.drawImage(im, { x: 0, y: 0, width: w, height: h }); }
    else { fonte = await D.embedFont(L.StandardFonts.Helvetica); for (let i = 0; i < dc.n; i++) { anda && anda(i, dc.n); const F = dc.F[i], g = D.addPage([F.w, F.h]), c = await pintaFolha(dc, i, Math.min(1800, F.w * 2.6)), im = await D.embedJpg(c.toDataURL('image/jpeg', .9)); g.drawImage(im, { x: 0, y: 0, width: F.w, height: F.h }); g.pushOperators(L.setTextRenderingMode(3)); for (const t of F.it) { const s = t.s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/[^\x20-\x7e\xa0-\xff]/g, ' '), tam = t.h * .78; if (s.trim()) try { const lw = fonte.widthOfTextAtSize(s, tam); g.drawText(s, { x: t.x, y: F.h - t.y - t.h * .8, size: lim(tam * t.w / (lw || 1), 1, 400), font: fonte }); } catch (e) {} } g.pushOperators(L.setTextRenderingMode(0)); await quadro(); } } }
  return D;
}
async function pdfMarcado(anda) {
  await lib('pdf'); const L = PDFLib, dc = A.doc, its = [...A.m.values()].filter(a => a.t !== 'salvo'); let D;
  D = await pdfBase(L, dc, A.blob, anda);
  const pg = D.getPages(), por = new Map(); for (const a of its) (por.get(a.p) || por.set(a.p, []).get(a.p)).push(a); let feitas = 0, semFt = 0; const tem = new Map();
  for (const [p, l] of por) {
    const g = pg[p]; if (!g) continue; anda && anda(feitas++, por.size); const [W, H] = A.tam[p]; let m = [1, 0, 0, -1, 0, H]; if (dc.tipo === 'pdf') m = (await dc.pag(p)).getViewport({ scale: 1 }).transform; const [a, b, c, d, e, f] = m, dt = a * d - b * c, inv = [d / dt, -b / dt, -c / dt, a / dt, (c * f - d * e) / dt, (b * e - a * f) / dt];
    /* fecha o que o arquivo deixou aberto antes de desenhar por cima */
    if (dc.tipo === 'pdf') { const q1 = D.context.register(D.context.contentStream([L.pushGraphicsState()])), q2 = D.context.register(D.context.contentStream([L.popGraphicsState()])); g.node.wrapContentStreams(q1, q2); }
    const op = g.pushOperators.bind(g), mult = g.node.newExtGState('Mult', D.context.obj({ Type: 'ExtGState', BM: 'Multiply' })); op(L.pushGraphicsState(), L.concatTransformationMatrix(...inv));
    const esc = await folhaEscura(p); op(L.pushGraphicsState());
    if (esc && l.some(t => t.t === 'marca')) for (const [BM, k] of [['Saturation', .5], ['Difference', 1], ['ColorDodge', .15]]) { op(L.setGraphicsState(g.node.newExtGState(BM, D.context.obj({ Type: 'ExtGState', BM }))), L.setFillingRgbColor(k, k, k)); for (const t of l) if (t.t === 'marca') for (const q of t.r) op(L.rectangle(q[0] - 1, q[1] - .5, q[2] + 2, q[3] + 1)); op(L.fill()); }
    const nor = esc && g.node.newExtGState('Nor', D.context.obj({ Type: 'ExtGState', BM: 'Normal' })); op(L.setGraphicsState(mult)); for (const t of l) if (t.r) { const [r1, g1, b1] = rgbDe(t.cor); if (t.t === 'marca') { op(L.setFillingRgbColor(r1, g1, b1)); for (const q of t.r) op(L.rectangle(q[0] - 1, q[1] - .5, q[2] + 2, q[3] + 1), L.fill()); } else { if (esc) op(L.setGraphicsState(nor)); op(L.setStrokingRgbColor(r1, g1, b1), L.setLineWidth(t.esp)); for (const q of t.r) { const y = t.t === 'sub' ? q[1] + q[3] + .4 + t.esp / 2 : q[1] + q[3] * .56; op(L.moveTo(q[0], y), L.lineTo(q[0] + q[2], y), L.stroke()); } if (esc) op(L.setGraphicsState(mult)); } } op(L.popGraphicsState());
    for (const t of l.filter(t => !t.r && t.t !== 'nota').sort((u, v) => (u.o || 0) - (v.o || 0))) { if (t.t === 'foto') { if (!await fotoPdf(D, L, g, op, t, tem)) semFt++; continue; } const q = await pngDe(t), im = { ref: imagemPdf(D, q.c) }, n = g.node.newXObject('Obj', im.ref); op(L.pushGraphicsState(), L.concatTransformationMatrix(q.w, 0, 0, -q.h, q.x, q.y + q.h), L.drawObject(n), L.popGraphicsState()); }
    op(L.popGraphicsState());
    /* comentários entram como comentários de verdade: qualquer leitor abre título e texto */
    for (const t of l.filter(t => t.t === 'nota')) { const u = (x, y) => [inv[0] * x + inv[2] * y + inv[4], inv[1] * x + inv[3] * y + inv[5]], [xa, ya] = u(t.x, t.y), [xb, yb] = u(t.x + t.w, t.y + t.h), S = s => L.PDFHexString.fromText(s), q = await pngDe(t), im = { ref: imagemPdf(D, q.c) }, ap = D.context.register(D.context.formXObject([L.pushGraphicsState(), L.concatTransformationMatrix(q.w, 0, 0, q.h, q.x - t.x, t.y + t.h - q.y - q.h), L.drawObject('Im'), L.popGraphicsState()], { BBox: [0, 0, t.w, t.h], Resources: { XObject: { Im: im.ref } } })); g.node.addAnnot(D.context.register(D.context.obj({ Type: 'Annot', Subtype: 'Text', Rect: [Math.min(xa, xb), Math.min(ya, yb), Math.max(xa, xb), Math.max(ya, yb)], Contents: S([t.titulo, t.html].filter(Boolean).join('\n\n') || 'Comentário'), T: S(t.titulo || 'Comentário'), Name: 'Comment', C: rgbDe(t.cor), F: 4, AP: { N: ap }, Open: false }))); }
    await quadro();
  }
  if (semFt) throw new Error('Uma imagem ainda não chegou a este aparelho. Baixe o PDF no aparelho em que você colocou a imagem.');
  return new Blob([await D.save()], { type: 'application/pdf' });
}
let _bx = 0; async function baixa() {
  if (!A.doc || _bx) return; _bx = 1; sairEdicao(); fechaNota(); const b = $('#bbaixa'), it = item(A.id); b.setAttribute('aria-busy', 'true'); aviso('Preparando o PDF…');
  try { const f = await pdfMarcado(), nome = it.nome.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf'; let d = null; try { d = window.claude && claude.use ? await claude.use('downloads') : null; } catch (e) {}
    if (d) await d.save({ filename: nome, data: f }); else { const u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = nome; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } $('#aviso').className = ''; }
  catch (e) { if (e && e.code === 'declined') $('#aviso').className = ''; else { console.error(e); aviso(e instanceof Error && /[.]$/.test(e.message) ? e.message : 'Não consegui gerar o PDF. Tente de novo.', 1); } } finally { _bx = 0; b.removeAttribute('aria-busy'); }
}
