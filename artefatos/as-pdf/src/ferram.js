/* AS PDF · Ferramentas do Início: juntar arquivos, separar páginas, fotos em um PDF e Word em PDF.
   Todas criam um PDF novo na biblioteca; os arquivos de origem ficam como estavam */
const ACEITA = { tudo: $('#arq').accept, pdf: 'application/pdf,.pdf', foto: 'image/jpeg,image/png,image/webp', word: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const doAparelho = (aceita, varios) => new Promise(ok => { const c = document.createElement('input'); c.type = 'file'; c.accept = aceita; c.multiple = varios; c.hidden = true; c.id = 'arqf'; $('#arqf')?.remove(); document.body.append(c); c.onchange = () => { const l = [...c.files]; c.remove(); ok(l); }; c.oncancel = () => { c.remove(); ok([]); }; c.click(); });
/* só o que serve para a ferramenta; o que não serve é dito, não some calado */
function triaF(files, tipos, pede) { const l = [], fora = []; for (const f of files) { const t = tipoDe(f); tipos.includes(t) ? l.push({ f, tipo: t, nome: (f.name || 'Documento').replace(/\.[^.]+$/, '') }) : fora.push(f.name || 'Documento'); } if (fora.length) aviso(fora.length === 1 ? `"${fora[0]}" não serve aqui. ${pede}` : `${fora.length} arquivos não servem aqui. ${pede}`, 1); return l; }
/* escolher na biblioteca ou no aparelho; com vários, o número mostra a ordem em que entram */
async function escolheF({ titulo, sim, l, varios, tipos, aceita, pede }) {
  const novos = new Map(), ordem = [], linha = (k, nome, capa) => varios ? `<label class="mk"><input type="checkbox" value="${esc(k)}"><span class="cx nn"></span><i class="mcp" ${capa ? `data-capa="${esc(k)}"` : ''}></i><span>${esc(nome)}</span></label>` : `<label><input type="radio" name="p" value="${esc(k)}"><i class="mcp" ${capa ? `data-capa="${esc(k)}"` : ''}></i><span>${esc(nome)}</span>${ic('visto', 20)}</label>`;
  const fonte = k => novos.get(k) || { id: k };
  if (!l.length) { const v = triaF(await doAparelho(aceita, varios), tipos, pede); if (!v.length) return null; if (!varios || v.length > 1) return v; v.forEach(x => novos.set('novo:0', x)); }
  return janelinha(`<div class="tcab"><h2>${titulo}</h2><button type="button" class="b" data-ap>${ic('sobe', 18)}Do aparelho</button></div><div class="dest">${l.length > 6 ? `<label class="bdest">${ic('busca', 18)}<input type="search" placeholder="Buscar" aria-label="Buscar arquivo"></label>` : ''}<div class="ldest lcap" role="${varios ? 'group' : 'radiogroup'}" aria-label="Arquivos">${[...novos].map(([k, x]) => linha(k, x.nome)).join('')}${l.map(i => linha(i.id, i.nome, 1)).join('')}<p class="vazio" hidden>Nenhum arquivo com esse nome</p></div></div>${fimJ(sim)}`, { classe: 'jfer',
    liga: j => { const c = $('.ldest', j), b = $('.cheio', j), conta = () => { if (varios) $$('input', c).forEach(x => { const n = ordem.indexOf(x.value) + 1; $('.cx', x.parentNode).textContent = n || ''; x.setAttribute('aria-description', n ? `${n}º na ordem` : ''); }); b.disabled = varios ? ordem.length < 2 : !$('input:checked', c); };
      const capaN = async (k, x) => { try { const v = await fazCapa(x.tipo, x.f), e = $$('input', c).find(n => n.value === k); if (e) { const im = new Image(); im.src = v; im.alt = ''; $('.mcp', e.parentNode).append(im); } } catch (e) {} };
      c.addEventListener('change', e => { if (varios) { const v = e.target.value, i = ordem.indexOf(v); if (e.target.checked) { if (i < 0) ordem.push(v); } else if (i >= 0) ordem.splice(i, 1); } conta(); });
      const poe = v => { const ks = v.map(x => { const k = 'novo:' + novos.size; novos.set(k, x); return k; }); c.insertAdjacentHTML('afterbegin', ks.map(k => linha(k, novos.get(k).nome)).join('')); ks.forEach(marca2); c.scrollTop = 0; }, marca2 = k => { const x = $$('input', c).find(n => n.value === k); x.checked = true; x.dispatchEvent(new Event('change', { bubbles: true })); capaN(k, novos.get(k)); };
      $('[data-ap]', j).onclick = async () => { const v = triaF(await doAparelho(aceita, varios), tipos, pede); if (v.length && j.open && c.isConnected) poe(varios ? v : v.slice(0, 1)); };
      if (!varios) c.ondblclick = () => b.disabled || $('form', j).requestSubmit(); capas(j); ligaDest(j); [...novos.keys()].forEach(marca2); conta(); },
    sim: j => varios ? ordem.map(fonte) : [fonte($('.ldest input:checked', j).value)] });
}
/* abre a fonte: páginas, marcações e nome */
async function trazF(x) {
  const it = x.id && item(x.id); let blob = x.f, tipo = x.tipo, m = new Map();
  if (it) { tipo = it.tipo; blob = await Guarda.leArq(it.id); if (!blob && it.nuv) blob = await Guarda.desceArq(it.id, it.tipo, it.nuv); if (!blob) throw new Error(`Escolha "${it.nome}" de novo no aparelho para usar aqui.`); for (const b of await Promise.all((it.blocos || []).map(b => Guarda.leMelhor(`m-${it.id}-${b}`)))) for (const a of b && b.a || []) { const t = m.get(a.id); if (!t || (t.em || 0) < (a.em || 0)) m.set(a.id, a); } }
  const nome = it ? it.nome : x.nome; let doc; try { doc = await motorDe(tipo, blob, v => pergunta({ titulo: v ? 'Senha incorreta' : 'Este PDF tem senha', texto: nome, campo: 'password', sim: 'Abrir' })); } catch (e) { throw new Error(/[.]$/.test(e.message || '') ? e.message : `Não consegui abrir "${nome}".`); }
  return { doc, blob, tipo, m, nome, pasta: it ? naPasta(it) : '' };
}
async function folhasDe(s) { const d = Org.src[s].doc, r = []; const v0 = d.tipo === 'pdf' ? await primeira(d) : null; for (let i = 0; i < d.n; i++) { let t; if (d.tipo === 'pdf') { if (d.n > 400) t = [...v0]; else { const v = (await d.pag(i)).getViewport({ scale: 1 }); t = [v.width, v.height]; } } else t = d.tipo === 'dom' ? [d.F[i].w, d.F[i].h] : [d.w, d.h]; r.push(folhaO(s, i, t)); } return r; }
/* a foto entra em pé, como aparece no celular, e em tamanho que não pesa */
async function fotoF(x) {
  const u = URL.createObjectURL(x.f); try { const im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const g = c.getContext('2d', { alpha: false }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); const f = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); c.width = 0; return { f, tipo: 'img', nome: x.nome }; } catch (e) { throw new Error(`Não consegui abrir a foto "${x.nome}".`); } finally { URL.revokeObjectURL(u); }
}
async function maisFotos(v) { const ns = []; for (let k = 0; k < v.length; k++) { if (v.length > 3) aviso(`Trazendo a foto ${k + 1} de ${v.length}`); try { const s = Org.src.push(await trazF(await fotoF(v[k]))) - 1; ns.push(...await folhasDe(s)); } catch (e) { aviso(e.message, 1); } } return ns; }
const PEDE = { tudo: 'Escolha PDF, Word, PowerPoint ou imagem.', pdf: 'Escolha um PDF.', foto: 'Escolha fotos em JPG, PNG ou WebP.', word: 'Escolha um Word em .docx.' }, FOTO = { tipos: ['img'], aceita: ACEITA.foto, pede: PEDE.foto };
let _fer = 0;
async function usaFer(k) {
  if (_fer) return; _fer = 1; let abertos = [];
  try {
    if (k === 'word') {
      const v = await escolheF({ titulo: 'Word em PDF', sim: 'Transformar', l: porUso().filter(i => i.tipo === 'docx'), tipos: ['docx'], aceita: ACEITA.word, pede: PEDE.word }); if (!v) return; aviso('Abrindo o Word…'); const s = await trazF(v[0]); abertos = [s]; $('#aviso').className = '';
      const nome = await pergunta({ titulo: 'Word em PDF', campo: 'text', rotulo: 'Título', valor: s.nome, sim: 'Criar PDF' }); if (!nome || !nome.trim()) return; aviso('Criando o PDF…'); const era = Org.src; let i; try { Org.src = [s]; const l = await folhasDe(0); i = await nasceO(await geraO(l, true), { nome: nome.trim(), pasta: s.pasta }, l.length); } finally { Org.src = era; } $('#aviso').className = ''; return abre(i.id);
    }
    if (k === 'fotos') { const v = triaF(await doAparelho(ACEITA.foto, true), FOTO.tipos, FOTO.pede); if (!v.length) return; Org.src = []; const l = await maisFotos(v); abertos = Org.src; if (!l.length) return; abertos = []; montaO('fotos', 'Fotos em um PDF', Org.src, l); $('#aviso').classList.contains('erro') || ($('#aviso').className = ''); return; }
    const junta = k === 'junta', v = await escolheF(junta ? { titulo: 'Juntar arquivos', sim: 'Continuar', l: porUso(), varios: 1, tipos: ['pdf', 'docx', 'pptx', 'img'], aceita: ACEITA.tudo, pede: PEDE.tudo } : { titulo: 'Separar páginas', sim: 'Continuar', l: porUso().filter(i => i.tipo === 'pdf'), tipos: ['pdf'], aceita: ACEITA.pdf, pede: PEDE.pdf }); if (!v) return; aviso('Trazendo as páginas…');
    for (const x of v) abertos.push(await trazF(junta && x.f && x.tipo === 'img' ? await fotoF(x) : x)); Org.src = abertos; const l = []; for (let s = 0; s < abertos.length; s++) l.push(...await folhasDe(s)); montaO(junta ? 'junta' : 'separa', junta ? 'Juntar arquivos' : 'Separar páginas', abertos, l); abertos = []; $('#aviso').className = '';
  } catch (e) { console.warn(e); aviso(/[.]$/.test(e.message || '') ? e.message : 'Não consegui criar o PDF. Tente de novo.', 1); } finally { _fer = 0; if (org.hidden) abertos.forEach(s => s.doc.fecha()); }
}
/* páginas escritas à mão: "1 a 5, 8" ou "1-5; 8" */
function lePags(t, n) { const s = new Set(); for (const m of t.matchAll(/(\d+)(?:\s*(?:-|–|a|até|ate)\s*(\d+))?/gi)) { let a = +m[1], b = +(m[2] || m[1]); if (a > b) [a, b] = [b, a]; for (let i = Math.max(1, a); i <= Math.min(n, b); i++) s.add(i - 1); } return s; }
function dizPags(l) { const o = []; for (let i = 0; i < l.length; i++) { let j = i; while (l[j + 1] === l[j] + 1) j++; o.push(j === i ? `${l[i] + 1}` : j === i + 1 ? `${l[i] + 1}, ${l[j] + 1}` : `${l[i] + 1} a ${l[j] + 1}`); i = j; } return o.join(', '); }
async function criaO() {
  const sep = Org.modo === 'separa', l = sep ? naOrdem() : [...Org.l]; if (!l.length) return; const usa = [...new Set(l.map(p => p.s))].filter(s => s >= 0).map(s => Org.src[s]), pg = sep ? dizPags(l.map(p => p.i)) : '', um = l.length === 1;
  const sug = sep ? `${usa[0].nome}, ${pg.length < 24 ? `${um ? 'página' : 'páginas'} ${pg}` : 'parte'}` : Org.modo === 'fotos' ? `Fotos de ${new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}` : usa.length === 2 ? `${usa[0].nome} e ${usa[1].nome}` : `${usa[0]?.nome || 'Documento'}${usa.length > 2 ? ' e outros' : ''}`;
  const nome = await pergunta({ titulo: 'Criar PDF', campo: 'text', rotulo: 'Título', valor: sug.slice(0, 200), sim: 'Criar PDF' }); if (!nome || !nome.trim()) return; ocupaO(true); aviso('Criando o PDF…');
  try { const ps = new Set(usa.map(s => s.pasta || '')), i = await nasceO(await geraO(l, true), { nome: nome.trim(), pasta: ps.size === 1 ? [...ps][0] : '' }, l.length); sairO(); $('#aviso').classList.contains('erro') || ($('#aviso').className = ''); await abre(i.id); } catch (e) { console.warn(e); if (!org.hidden) ocupaO(false); aviso(/[.]$/.test(e.message || '') ? e.message : 'Não consegui criar o PDF. Tente de novo.', 1); }
}
org.addEventListener('input', e => { if (e.target.id !== 'opag') return; const s = lePags(e.target.value, Org.l.length); Org.sel = new Set(Org.l.filter((p, i) => s.has(i))); poeO(); const v = naOrdem()[0]; if (v) v.el.scrollIntoView({ block: 'center' }); });
org.addEventListener('keydown', e => { if (e.target.id === 'opag') { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); if (Org.sel.size) criaO(); } } });
