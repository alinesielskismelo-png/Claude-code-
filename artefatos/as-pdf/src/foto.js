/* AS PDF · imagens na folha: do computador, coladas (Fotos, Google, Pinterest) e da Fototeca do site.
   A marcação guarda só o endereço da imagem (k); os bytes ficam com os arquivos, uma vez só, mesmo se ela aparecer em dez páginas */
const LADOF = 2000, PESOF = 3.4e6, _ft = new Map(), _ftNuv = new Map(), _ftIndo = new Map();
const chaveFt = k => 'foto-' + k, telaEm = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const comoBlob = (c, t, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('imagem')), t, q));
/* em pé, em tamanho que não pesa; fundo transparente continua transparente */
async function preparaFt(im) {
  let w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || !h) throw new Error('imagem vazia'); const w0 = w, k = Math.min(1, LADOF / Math.max(w, h)); w *= k; h *= k;
  let c = telaEm(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data; let vaz = false; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { vaz = true; break; }
  let b; if (vaz) { b = await comoBlob(c, 'image/png'); while (b.size > PESOF) { const n = telaEm(c.width * .8, c.height * .8); n.getContext('2d').drawImage(c, 0, 0, n.width, n.height); c = n; b = await comoBlob(c, 'image/png'); } }
  else { b = await comoBlob(c, 'image/jpeg', .9); if (b.size > PESOF) b = await comoBlob(c, 'image/jpeg', .75); }
  return { b, w: w0, h: h * w0 / w };
}
async function abreFt(b) { const u = URL.createObjectURL(b), im = new Image(); im.src = u; try { await im.decode(); return im; } finally { URL.revokeObjectURL(u); } }
const lembraFt = (k, b) => { let v = _ft.get(k); if (!v) _ft.set(k, v = { b, u: URL.createObjectURL(b) }); return v; };
/* traz os bytes: da memória, do aparelho ou da cópia que sobe junto da página */
function buscaFt(a) {
  const k = a.k; if (_ft.has(k)) return Promise.resolve(_ft.get(k)); if (_ftIndo.has(k)) return _ftIndo.get(k);
  const p = (async () => { let b = await Guarda.leArq(chaveFt(k)); if (!b && a.nuv) try { b = await Guarda.desceArq(chaveFt(k), 'img', a.nuv); } catch (e) {} return b ? lembraFt(k, b) : null; })().finally(() => _ftIndo.delete(k)); _ftIndo.set(k, p); return p;
}
const estFt = a => `left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;${a.r0 ? `transform:rotate(${+a.r0}deg);` : ''}`;
function miolo(a) { const v = _ft.get(a.k); if (v) return `<img src="${v.u}" alt="" draggable="false">`; buscaFt(a).then(async v => { const l = $$(`.ob-foto[data-k="${CSS.escape(a.k)}"]`); if (v) return l.forEach(e => { if (!$('img', e)) e.innerHTML = `<img src="${v.u}" alt="" draggable="false">`; e.classList.remove('espera'); });
    /* sem os bytes, a cópia do site ainda serve para ver */
    let u = ''; try { const s = a.nuv && window.claude && claude.use && await claude.use('assets'); u = s && s.url ? await s.url(a.nuv) : ''; } catch (e) {} l.forEach(e => { e.classList.remove('espera'); if (u) { const im = new Image(); im.alt = ''; im.draggable = false; im.src = u; e.replaceChildren(im); } else e.classList.add('falta'); }); }); return ''; }
/* cópia junto da página, para abrir no outro aparelho */
function sobeFt(k, b, dono = A.id) { if (_ftNuv.has(k)) return Promise.resolve(true); _ftNuv.set(k, ''); return _fn = _fn.then(async () => { try { const n = await Guarda.sobeArq('img', b); if (!n) { _ftNuv.delete(k); return false; } _ftNuv.set(k, n); if (A.id !== dono) await anotaFt(dono, k, n); for (const a of A.m.values()) if (a.t === 'foto' && a.k === k && !a.nuv) { a.nuv = n; a.em = agora(); agenda('b' + (a.p / 40 | 0)); } await grava(); chegou(k); return true; } catch (e) { _ftNuv.delete(k); if (/too_large|invalid|not_granted/.test(e && e.code)) return false; insiste(k, () => sobeFt(k, b, dono)); return null; } }); }
/* ela já tinha trocado de arquivo quando a imagem acabou de subir: anota o endereço na marcação do arquivo certo */
async function anotaFt(id, k, nuv) { const it = item(id); if (it) for (const b of [...it.blocos || []]) { const v = await Guarda.leMelhor(`m-${id}-${b}`), l = (v?.a || []).filter(a => a.t === 'foto' && a.k === k && !a.nuv); if (l.length) { const em = agora(); await Guarda.poe(`m-${id}-${b}`, { a: l.map(a => ({ ...a, nuv, em })), x: {}, em }); } } }
function faltaSubir() { const v = new Set(); for (const a of A.m.values()) if (a.t === 'foto') { if (a.nuv) _ftNuv.set(a.k, a.nuv); else if (_ftNuv.get(a.k)) { a.nuv = _ftNuv.get(a.k); a.em = agora(); agenda('b' + (a.p / 40 | 0)); } else if (!v.has(a.k)) { v.add(a.k); buscaFt(a).then(f => f && sobeFt(a.k, f.b)); } } }

/* ---------- pôr na folha ---------- */
const NAOABRE = 'Este navegador não abre esse formato. Use uma imagem em JPG ou PNG, ou copie e cole.';
async function poeFotos(l, cx, cy) {
  const doc = A.doc; if (!doc || !l.length) return 0; let n = 0, ruim = 0;
  for (const f of l) { try { const im = f instanceof Blob ? await abreFt(f) : f, { b, w, h } = await preparaFt(im), k = await digital(b); if (A.doc !== doc) return n; lembraFt(k, b); const la = await Guarda.poeArq(chaveFt(k), b);
      const [W, H] = A.tam[A.pag], e = Math.min(1, W * .5 / (w * .75), H * .42 / (h * .75)), z = Math.max(e, Math.min(1.5, 90 / (Math.max(w, h) * .75))), a = { id: novoId(), t: 'foto', k, em: Date.now(), o: Date.now(), r0: 0, w: w * .75 * z, h: h * .75 * z }; if (_ftNuv.get(k)) a.nuv = _ftNuv.get(k);
      if (poeNa(a, cx === undefined ? cx : cx + n * 22, cy === undefined ? cy : cy + n * 22, n)) { n++; const su = sobeFt(k, b); if (!la) semCopia(k, su, 'A imagem não subiu. Ela fica só até você fechar a página.'); } } catch (e) { ruim++; } }
  if (ruim) aviso(ruim < l.length ? `${ruim === 1 ? 'Uma imagem não abriu' : ruim + ' imagens não abriram'}. Use JPG ou PNG.` : NAOABRE, 1); return n;
}
const ehImg = f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|tiff?)$/i.test(f.name || '');
const doTouch = () => document.documentElement.classList.contains('fone');

/* ---------- colar ---------- */
/* da página da internet às vezes vem só o endereço da imagem */
function linkFt(dt) { const h = dt.getData('text/html'), t = (dt.getData('text/uri-list') || dt.getData('text/plain')).trim(); if (h) { const s = new DOMParser().parseFromString(h, 'text/html').querySelector('img')?.getAttribute('src'); if (/^(https:|data:image\/)/.test(s || '')) return s; } return /^data:image\//.test(t) || /^https:\S+\.(jpe?g|png|webp|gif)(\?\S*)?$/i.test(t) ? t : ''; }
async function deLink(u) { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = u; await Promise.race([im.decode(), new Promise((_, no) => setTimeout(() => no(new Error('demorou')), 12000))]); return im; }
const doPacote = dt => { const l = [...dt.files || []].filter(ehImg); return l.length ? l : [...dt.items || []].filter(i => i.kind === 'file' && /^image\//.test(i.type)).map(i => i.getAsFile()).filter(Boolean); };
async function recebeFt(dt, cx, cy) {
  const l = doPacote(dt), u = l.length ? '' : linkFt(dt); if (l.length) { await poeFotos(l, cx, cy); return true; } if (!u) return false;
  try { await poeFotos([await deLink(u)], cx, cy); } catch (e) { aviso('Esse site não deixou trazer a imagem assim. Clique nela com o botão direito e use Copiar imagem.', 1); } return true;
}
const lendo = () => A.doc && document.body.dataset.tela !== 'casa' && !$('#janela').open && $('#org').hidden;
document.addEventListener('paste', async e => {
  if (!lendo() || e.defaultPrevented || !e.clipboardData) return; const zona = e.target.closest?.('#colaf'), dig = !zona && e.target.closest?.('input,textarea,[contenteditable=true]'), dt = e.clipboardData;
  if (dig) { if (dt.getData('text/plain') || !doPacote(dt).length) return; e.preventDefault(); sairEdicao(); return void poeFotos(doPacote(dt)); }
  if (!zona && A.copia && dt.getData('text/plain') === MARCAC) { e.preventDefault(); return duplica(A.copia); }
  e.preventDefault(); const l = doPacote(dt); if (l.length || linkFt(dt)) return void recebeFt(dt); if (A.ferr === 'foto') aviso('Não há imagem copiada. Copie a imagem e cole de novo.', 1);
}, true);
/* copiar uma peça da folha não pode deixar a imagem antiga na frente dela na hora de colar */
const MARCAC = 'AS PDF';
document.addEventListener('copy', e => { if (!lendo() || !A.sel || A.edita || e.target.closest?.('input,textarea') || !getSelection().isCollapsed) return; const a = A.m.get(A.sel); if (!a) return; A.copia = copia(a); e.clipboardData.setData('text/plain', MARCAC); e.preventDefault(); });
/* o toque já cola onde o navegador deixa; onde não deixa, a área fica pronta para o colar normal */
async function colaToque() {
  const z = $('#colaf'); if (!z) return; z.focus({ preventScroll: true }); let l;
  try { l = await navigator.clipboard.read(); } catch (e) { $('.cola')?.classList.add('pronta'); const t = $('.cola b'); if (t) t.textContent = doTouch() ? 'Segure aqui e toque em Colar' : 'Agora aperte Cmd+V'; return; }
  const fs = []; for (const i of l) { const t = i.types.find(t => /^image\//.test(t)); if (t) fs.push(await i.getType(t)); } if (fs.length) return void poeFotos(fs);
  for (const i of l) if (i.types.includes('text/html')) { const h = await (await i.getType('text/html')).text(); if (await recebeFt({ files: [], items: [], getData: t => t === 'text/html' ? h : '' })) return; }
  aviso('Não há imagem copiada. Copie a imagem e toque aqui de novo.', 1);
}

/* ---------- Fototeca do site: só aparece quando o site abre essa porta ---------- */
let _fteca; const fototeca = () => _fteca ||= (async () => { try { const f = window.claude && claude.use ? await claude.use('fototeca') : null; return f && f.listar && f.ler ? f : null; } catch (e) { return null; } })();
async function daFototeca() {
  const F = await fototeca(); if (!F) return; let l; try { l = await F.listar(); } catch (e) { return e && e.code === 'not_granted' ? undefined : aviso('A Fototeca não respondeu. Tente de novo.', 1); } if (!l.length) return aviso('A Fototeca está vazia.');
  const ps = [...new Set(l.flatMap(f => f.pastas || []))].sort((a, b) => a.localeCompare(b, 'pt-BR')), ordem = [], rot = f => esc(f.legenda || 'Foto');
  let so = '', pst = '', tm = /^[pmg]$/.test(A.pref.ftam) ? A.pref.ftam : 'm'; const bt = (k, v, t, on, r) => `<button type="button" data-${k}="${v}" aria-pressed="${on}"${r ? ` aria-label="${r}" title="${r}"` : ''}>${t}</button>`;
  const v = await janelinha(`<header><h2>Fototeca</h2><button type="button" data-n aria-label="Fechar" title="Fechar">${ic('x', 22)}</button></header><div class="ftf"><div class="seg" role="group" aria-label="Mostrar">${bt('so', '', 'Todas', true)}${bt('so', 'fav', 'Favoritas', false)}</div>${ps.length ? `<span class="ftsel"><select aria-label="Pasta"><option value="">Todas as pastas</option>${ps.map(p => `<option>${esc(p)}</option>`).join('')}</select>${ic('baixo', 18)}</span>` : ''}<div class="seg ftam" role="group" aria-label="Tamanho das fotos">${bt('tam', 'p', 'P', tm === 'p', 'Fotos pequenas')}${bt('tam', 'm', 'M', tm === 'm', 'Fotos médias')}${bt('tam', 'g', 'G', tm === 'g', 'Fotos grandes')}</div></div><div class="gft" data-t="${tm}" role="group" aria-label="Fotos">${l.map((f, i) => `<div class="ftc" data-i="${i}"><label><input type="checkbox" value="${i}" aria-label="${rot(f)}"><img src="${esc(f.url)}" alt="" loading="lazy" decoding="async"><i>${ic('visto', 16)}</i></label><button type="button" class="fam" aria-label="Ampliar" title="Ampliar">${ic('ampliar', 18)}</button></div>`).join('')}<p class="vazio" hidden>Nenhuma foto aqui</p></div>${fimJ('Colocar')}`, { classe: 'jft',
    liga: j => { const g = $('.gft', j), b = $('.fim .cheio', j), s = $('.ftsel select', j); b.disabled = true; $('.gft', j).tabIndex = -1; g.focus();
      g.addEventListener('change', e => { const i = +e.target.value; e.target.checked ? ordem.push(i) : ordem.splice(ordem.indexOf(i), 1); b.disabled = !ordem.length; });
      const filtra = () => { let n = 0; $$('.ftc', g).forEach((x, i) => { x.hidden = !!so && !l[i].fav || !!pst && !(l[i].pastas || []).includes(pst); n += !x.hidden; }); $('.vazio', g).hidden = !!n; g.scrollTop = 0; }; if (s) s.onchange = () => { pst = s.value; filtra(); };
      const marca = (q, a) => $$(`[data-${q}]`, $('.ftf', j)).forEach(x => x.setAttribute('aria-pressed', x === a));
      $('.ftf', j).onclick = e => { const x = e.target.closest('button'); if (!x) return; if ('so' in x.dataset) { so = x.dataset.so; marca('so', x); filtra(); } else { g.dataset.t = A.pref.ftam = x.dataset.tam; marca('tam', x); gPref(); } };
      g.addEventListener('click', e => { const x = e.target.closest('.fam'); if (x) ampliaFt(j, g, x.parentNode, l); }); },
    sim: () => ordem.map(i => l[i]) });
  if (!v) return; const fs = []; for (const f of v) try { fs.push(await F.ler(f.id)); } catch (e) {} if (fs.length < v.length) aviso('Uma foto não veio da Fototeca. Tente de novo.', 1); await poeFotos(fs);
}

/* a foto inteira por cima da janela: anda pelas que estão à vista, escolhe e dá zoom */
function ampliaFt(j, g, c0, l) {
  const vis = $$('.ftc:not([hidden])', g), v = document.createElement('div'); let i = vis.indexOf(c0), z = 1, w0 = 0, h0 = 0, pega = null, pin = 0; const Z = esc1(); v.className = 'ftv'; v.setAttribute('role', 'group'); v.setAttribute('aria-label', 'Foto ampliada');
  v.innerHTML = `<div class="ftq"><div class="ftz"><img alt="" draggable="false"></div><button type="button" class="ve" aria-label="Escolher">${ic('visto', 22)}</button><button type="button" class="vx" aria-label="Fechar" title="Fechar">${ic('x', 22)}</button><button type="button" class="va" aria-label="Anterior" title="Anterior">${ic('esq', 24)}</button><button type="button" class="vd" aria-label="Próxima" title="Próxima">${ic('dir', 24)}</button><div class="vz"><button type="button" aria-label="Diminuir" title="Diminuir">${ic('menos', 20)}</button><b></b><button type="button" aria-label="Aumentar" title="Aumentar">${ic('mais', 20)}</button></div></div>`;
  const q = $('.ftq', v), r = $('.ftz', v), im = $('img', v), cx = () => $('input', vis[i]), [zm, zp] = $$('.vz button', v), esc0 = j.oncancel, fundo = j.onclick;
  const mede = () => { if (!im.naturalWidth) return; const e = Math.min((innerWidth / Z - 24) / im.naturalWidth, (innerHeight / Z - 24) / im.naturalHeight); w0 = Math.max(1, im.naturalWidth * e); h0 = Math.max(1, im.naturalHeight * e); q.style.width = Math.min(innerWidth / Z - 24, Math.max(w0, 200)) + 'px'; q.style.height = Math.min(innerHeight / Z - 24, Math.max(h0, 200)) + 'px'; poeZ(1); };
  const poeZ = (n, px = r.clientWidth / 2, py = r.clientHeight / 2) => { n = Math.min(6, Math.max(1, n)); const k = n / z, x = (r.scrollLeft + px) * k - px, y = (r.scrollTop + py) * k - py; z = n; im.style.width = w0 * z + 'px'; im.style.height = h0 * z + 'px'; r.scrollLeft = x; r.scrollTop = y; r.classList.toggle('perto', z > 1); $('.vz b', v).textContent = Math.round(z * 100) + '%'; zm.disabled = z <= 1; zp.disabled = z >= 6; };
  const escolha = () => { const e = $('.ve', v), on = cx().checked; e.setAttribute('aria-pressed', on); e.title = on ? 'Tirar' : 'Escolher'; };
  const mostra = n => { i = n; z = 1; const at = $('img', vis[i]); im.onload = mede; im.src = at.src; im.alt = $('input', vis[i]).getAttribute('aria-label'); if (im.complete) mede(); $('.va', v).hidden = i < 1; $('.vd', v).hidden = i > vis.length - 2; escolha(); };
  const tecla = e => { if (e.key === 'ArrowLeft' && i > 0) mostra(i - 1); else if (e.key === 'ArrowRight' && i < vis.length - 1) mostra(i + 1); else if (e.key === '+' || e.key === '=') poeZ(z * 1.25); else if (e.key === '-') poeZ(z / 1.25); else return; e.preventDefault(); e.stopPropagation(); };
  const sai = () => { v.remove(); removeEventListener('resize', mede); j.removeEventListener('keydown', tecla, true); $$('header,.ftf,.gft,.fim', j).forEach(x => x.inert = false); j.oncancel = esc0; j.onclick = fundo; vis[i].scrollIntoView({ block: 'nearest' }); $('.fam', vis[i]).focus({ preventScroll: true }); };
  j.oncancel = e => { e.preventDefault(); sai(); }; j.onclick = null; v.onclick = e => { if (e.target === v) sai(); };
  $('.vx', v).onclick = sai; $('.va', v).onclick = () => mostra(i - 1); $('.vd', v).onclick = () => mostra(i + 1); zm.onclick = () => poeZ(z / 1.25); zp.onclick = () => poeZ(z * 1.25); $('.ve', v).onclick = () => { cx().click(); escolha(); };
  r.ondblclick = e => { const b = r.getBoundingClientRect(); poeZ(z > 1 ? 1 : 2, (e.clientX - b.left) / Z, (e.clientY - b.top) / Z); }; r.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const b = r.getBoundingClientRect(); poeZ(z * Math.exp(-e.deltaY / 120), (e.clientX - b.left) / Z, (e.clientY - b.top) / Z); }, { passive: false });
  r.onpointerdown = e => { if (e.pointerType === 'mouse' && z > 1) { pega = [e.clientX / Z + r.scrollLeft, e.clientY / Z + r.scrollTop]; r.setPointerCapture(e.pointerId); } }; r.onpointermove = e => { if (pega) { r.scrollLeft = pega[0] - e.clientX / Z; r.scrollTop = pega[1] - e.clientY / Z; } }; r.onpointerup = r.onpointercancel = () => { pega = null; };
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); let tx = null;
  r.addEventListener('touchstart', e => { pin = e.touches.length === 2 ? dist(e.touches) / z : 0; tx = e.touches.length === 1 && z === 1 ? e.touches[0].clientX : null; }, { passive: true }); r.addEventListener('touchmove', e => { if (!pin || e.touches.length !== 2) return; e.preventDefault(); const b = r.getBoundingClientRect(), t = e.touches; poeZ(dist(t) / pin, (t[0].clientX + t[1].clientX) / 2 - b.left, (t[0].clientY + t[1].clientY) / 2 - b.top); }, { passive: false });
  r.addEventListener('touchend', e => { if (tx !== null && !e.touches.length) { const d = e.changedTouches[0].clientX - tx; if (d > 60 && i > 0) mostra(i - 1); else if (d < -60 && i < vis.length - 1) mostra(i + 1); } tx = null; if (e.touches.length < 2) pin = 0; });
  $$('header,.ftf,.gft,.fim', j).forEach(x => x.inert = true); $('form', j).append(v); addEventListener('resize', mede); j.addEventListener('keydown', tecla, true); mostra(i); $('.vx', v).focus({ preventScroll: true });
}

/* ---------- painel ---------- */
const painelFt = () => { fototeca().then(f => { const b = $('#dirc [data-ft=teca]'); if (b) b.hidden = !f; });
  return `<div class="ftb"><button class="bft" data-ft="arq">${ic('pasta', 22)}<b>${doTouch() ? 'Do aparelho' : 'Do computador'}</b></button><button class="bft" data-ft="teca" hidden>${ic('foto', 22)}<b>Da Fototeca</b></button><div class="cola"><span>${ic('cola', 26)}<b>Colar imagem</b></span><div id="colaf" contenteditable="true" inputmode="none" role="textbox" aria-label="Colar imagem" spellcheck="false"></div></div></div>`; };
const painelFoto = a => faixa('larg', 'Tamanho', Math.round(a.w / A.tam[a.p][0] * 100), 5, 100, 1, '%') + `<section class="lin"><h3>Girar</h3><div class="passo gir"><button data-gira="-90" aria-label="Girar para a esquerda" title="Girar para a esquerda">${ic('giraE', 20)}</button><button data-gira="90" aria-label="Girar para a direita" title="Girar para a direita">${ic('giraD', 20)}</button></div></section>`;
/* muda o tamanho sem sair do lugar nem mudar a proporção */
const comLargura = (a, v) => { const w = A.tam[a.p][0] * v / 100, h = a.h * w / a.w; return { w: N(w), h: N(h), x: N(a.x + (a.w - w) / 2), y: N(a.y + (a.h - h) / 2) }; };
dir.addEventListener('click', async e => { const b = e.target.closest('[data-ft],[data-gira]'); if (e.target.id === 'colaf') return colaToque(); if (!b) return; const d = b.dataset;
  if (d.gira) { const a = alvo(); if (a) { let g = ((a.r0 || 0) + +d.gira + 540) % 360 - 180; muda(a.id, { r0: N(g) }); poeSel(); } }
  else if (d.ft === 'arq') { const l = await doAparelho('image/*', true); if (l.length) poeFotos(l); } else daFototeca(); });
dir.addEventListener('mousedown', e => { if (e.target.id === 'colaf') e.stopImmediatePropagation(); }, true);
dir.addEventListener('beforeinput', e => { if (e.target.id === 'colaf') e.preventDefault(); });

/* ---------- no PDF baixado: a imagem de verdade, não um retrato da tela ---------- */
async function fotoPdf(D, L, g, op, a, tem) {
  let im = tem.get(a.k); if (!im) { const v = await buscaFt(a); if (!v) return false; const u = new Uint8Array(await v.b.arrayBuffer()); im = u[0] === 0xFF ? await D.embedJpg(u) : await D.embedPng(u); tem.set(a.k, im); }
  const t = (a.r0 || 0) * Math.PI / 180, n = g.node.newXObject('Foto', im.ref); op(L.pushGraphicsState(), L.concatTransformationMatrix(1, 0, 0, 1, a.x + a.w / 2, a.y + a.h / 2), L.concatTransformationMatrix(Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0), L.concatTransformationMatrix(a.w, 0, 0, -a.h, -a.w / 2, a.h / 2), L.drawObject(n), L.popGraphicsState()); return true;
}
/* arquivo apagado de vez: a imagem só sai se nenhum outro arquivo usa */
async function varreFt(ks) { if (!ks.size) return; for (const i of A.itens) for (const b of i.blocos || []) for (const a of (await Guarda.leMelhor(`m-${i.id}-${b}`))?.a || []) if (a.t === 'foto') ks.delete(a.k); for (const [k, nuv] of ks) { _ftNuv.delete(k); chegou(k); await Guarda.tiraArq(chaveFt(k)); if (nuv) Guarda.tiraNuv(nuv); } }
