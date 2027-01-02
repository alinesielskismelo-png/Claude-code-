/* AS PDF · barra de ferramentas, painel da direita, atalhos e partida */
const FERR = [['mao', 'Selecionar'], ['marca', 'Destacar'], ['sub', 'Sublinhar'], ['risca', 'Riscar'], ['texto', 'Texto'], ['traco', 'Traço'], ['fig', 'Figuras'], ['foto', 'Imagem'], ['adesivo', 'Adesivos'], ['nota', 'Comentar']];
function barra() {
  const bot = ([k, n]) => `<button class="fb" data-f="${k}" aria-label="${n}" aria-pressed="${A.ferr === k}">${ic(k, 22)}<span>${n}</span></button>` + (k === 'marca' ? `<div class="quatro" role="group" aria-label="Suas 4 cores de destaque">${A.pref.cores.map((c, i) => `<button data-cor4="${i}" class="${A.ferr === 'marca' && A.pref.iCor === i ? 'on' : ''}" style="--c:${corOk(c, '#fff')}" title="Cor ${i + 1}" aria-label="Destacar com a cor ${i + 1}"></button>`).join('')}</div>` : '');
  $('#ferr').innerHTML = [FERR.slice(0, 1), FERR.slice(1, 4), FERR.slice(4)].map(g => `<div class="gf">${g.map(bot).join('')}</div>`).join('');
}
function ferramenta(f, calma) { A.ferr = f; document.body.dataset.f = f; if (!calma) { sairEdicao(); fechaNota(); if (A.sel) { A.sel = null; poeSel(); } } mini(null); if (f !== 'mao') getSelection().removeAllRanges(); aberto = null; barra(); direita(); if (celular() && !calma) document.body.classList.toggle('gaveta', f === 'fig' || f === 'foto' || f === 'adesivo'); }

/* ---------- escolher tom ---------- */
const hsl = (h, s, l) => { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return ('#' + f(0) + f(8) + f(4)).toUpperCase(); };
const MATIZ = [[356, 'vermelho'], [336, 'rosa'], [22, 'coral'], [48, 'amarelo'], [155, 'verde'], [208, 'azul'], [265, 'lilás'], [225, 'cinza']];
const TINTA = [[82, 44], [80, 56], [70, 34], [55, 22]].map(([s, l]) => MATIZ.map(([h, n]) => hsl(h, n === 'cinza' ? 18 : n === 'amarelo' ? 92 : s, n === 'amarelo' ? l + 4 : l))), CLARO = [[100, 93], [100, 87], [96, 79], [92, 70]].map(([s, l]) => MATIZ.map(([h, n]) => hsl(h, n === 'cinza' ? 24 : s, n === 'amarelo' ? l - 6 : l)));
const RAPIDA = ['#E0202B', '#D6246E', '#1E2B4D', '#2F6FC4', '#1E7F62', '#F0AE1E', '#111111'], RFUNDO = ['#FFFDF5', '#FFF1B0', '#FFDCE8', '#D8EEFC', '#FFE0CC', '#E3E7F2', '#1E2B4D'];
let aberto = null;
/* ajustar tonalidade: a roda escolhe a cor (ângulo) e a intensidade (distância do centro); a faixa clareia e escurece */
const paraTon = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), x = Math.max(r, g, b), d = x - Math.min(r, g, b); let h = 0; if (d) h = 60 * (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4); return { h, s: x ? 100 * d / x : 0, v: x * 100 }; };
const doTon = ({ h, s, v }) => { s /= 100; v /= 100; const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }; return ('#' + f(5) + f(3) + f(1)).toUpperCase(); };
let ton = null, _ton;
const TOM0 = '#FFE45E', VMIN = 30, poeTon = () => { cancelAnimationFrame(_ton); escolhe('c' + A.pref.iCor, doTon(ton), 1); };
function ajuste(c) { ton = paraTon(corOk(c, TOM0)); return `<section class="aj"><header><h3>Ajustar tonalidade</h3><i aria-hidden="true"></i></header><div class="rodac" tabindex="0" role="slider" aria-label="Roda de cores. Setas para os lados mudam a cor, para cima e para baixo mudam a intensidade" aria-valuemin="0" aria-valuemax="360"><b></b></div><input type="range" data-ton="v" aria-label="Mais claro ou mais escuro" min="${VMIN}" max="100" step="any" value="${ton.v}"></section>`; }
function pintaTon(c) {
  const e = $('.aj'); if (!e) return; const { h, s, v } = ton, i = A.pref.iCor, a = h * Math.PI / 180, R = $('.rodac', e), r = $('[data-ton]', e), P = (n, x) => e.style.setProperty(n, x);
  P('--c', c); P('--x', N(50 + s / 2 * Math.sin(a)) + '%'); P('--y', N(50 - s / 2 * Math.cos(a)) + '%'); P('--escuro', doTon({ h, s, v: VMIN })); P('--vivo', doTon({ h, s, v: 100 })); R.setAttribute('aria-valuenow', Math.round(h)); R.setAttribute('aria-valuetext', c); if (Math.abs(r.value - v) > .6) r.value = v;
  $$(`[data-cor4="${i}"]`).forEach(b => b.style.setProperty('--c', c)); $$('.q4~.grade button').forEach(b => b.classList.toggle('on', b.dataset.c === c));
}
/* ao tocar em outra cor, a bolinha anda até ela */
function deslizaTon(de, c) { cancelAnimationFrame(_ton); const at = paraTon(c), t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 240; if (at.s < 1) at.h = de.h; const dh = ((at.h - de.h + 540) % 360) - 180; const q = t => { const k = dur ? Math.min(1, (t - t0) / dur) : 1, u = 1 - (1 - Math.max(0, k)) ** 3; ton = { h: (de.h + dh * u + 360) % 360, s: de.s + (at.s - de.s) * u, v: de.v + (at.v - de.v) * u }; pintaTon(k < 1 ? doTon(ton) : c); if (k < 1) _ton = requestAnimationFrame(q); }; q(t0); }
function naRoda(R, e) { const r = R.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; ton.s = Math.min(100, Math.hypot(x, y) / (r.width / 2) * 100); if (ton.s > 1) ton.h = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360; }
function grade(campo, at, claro) { return `<div class="grade">${(claro ? CLARO : TINTA).flat().map(c => `<button data-tom="${campo}" data-c="${c}" class="${c === (at || '').toUpperCase() ? 'on' : ''}" style="--c:${c}" aria-label="Tom ${c}"></button>`).join('')}</div>${/^c\d$/.test(campo) ? ajuste(at) : `<label class="livre"><input type="color" data-livre="${campo}" value="${/^#[0-9a-f]{6}$/i.test(at || '') ? at : '#E0202B'}"><span>Escolher qualquer tom</span></label>`}`; }
function cores(campo, rot, at, o = {}) { const l = o.claro ? RFUNDO : RAPIDA; return `<section><h3>${rot}</h3><div class="cores">${o.sem ? `<button class="sem ${at ? '' : 'on'}" data-tom="${campo}" data-c="" aria-label="${o.sem}" title="${o.sem}"></button>` : ''}${l.slice(0, o.sem ? 6 : 7).map(c => `<button data-tom="${campo}" data-c="${c}" class="${(at || '').toUpperCase() === c ? 'on' : ''}" style="--c:${c}" aria-label="Cor ${c}"></button>`).join('')}<button class="maisc ${aberto === campo ? 'on' : ''}" data-mais="${campo}" aria-expanded="${aberto === campo}" title="Mais tons" aria-label="Mais tons" style="--c:${at && !l.includes(at.toUpperCase()) ? corOk(at, '#fff') : 'transparent'}">${ic('mais', 18)}</button></div>${aberto === campo ? grade(campo, at, o.claro) : ''}</section>`; }
const faixa = (campo, rot, v, a, b, p, un = '') => `<section class="fx1"><label for="r-${campo}">${rot}</label><output>${String(v).replace('.', ',')}${un}</output><input id="r-${campo}" type="range" data-faixa="${campo}" data-un="${un}" min="${a}" max="${b}" step="${p}" value="${v}" style="--v:${(v - a) / (b - a) * 100}%"></section>`;
const seg = (campo, rot, at, l) => `<section>${rot ? `<h3>${rot}</h3>` : ''}<div class="seg">${l.map(([k, n, d]) => `<button data-seg="${campo}" data-v="${k}" aria-pressed="${String(at) === String(k)}" ${d ? 'disabled' : ''} aria-label="${esc(n.t || n)}" title="${esc(n.t || n)}">${n.h || n}</button>`).join('')}</div></section>`;
const amostra = (e, i, f, p) => `<svg width="56" height="22" viewBox="0 0 56 22">${tracoSVG({ x1: 6, y1: 11, x2: 50, y2: 11, esp: 2.2, cor: 'currentColor', estilo: e, ini: i, fim: f, ponta: p })}</svg>`;
const ESTILOS = [['sol', { t: 'Contínuo', h: amostra('sol') }], ['trac', { t: 'Tracejado', h: amostra('trac') }], ['pont', { t: 'Pontilhado', h: amostra('pont') }]];

const alvo = () => A.sel && A.m.get(A.sel), secao = () => { const a = alvo(); return a ? ({ texto: 'texto', post: 'texto', traco: 'traco', fig: 'fig', nota: 'nota' })[a.t] : A.ferr === 'adesivo' ? 'texto' : A.ferr; };
function painelTexto(t, post) {
  const f = FONTES[t.fonte] || FONTES.arial, nomes = { sans: 'Sem serifa', serif: 'Com serifa', slab: 'Slab' };
  return `<section><h3>Fonte</h3><div class="fontes">${Object.entries(FONTES).map(([k, v]) => `<button data-seg="fonte" data-v="${k}" aria-pressed="${t.fonte === k}" style="font-family:${esc(Object.values(v.v)[0][1])}">${v.nome}</button>`).join('')}</div><div class="seg solta">${Object.entries(nomes).map(([k, n]) => `<button data-seg="serifa" data-v="${k}" aria-pressed="${!!f.v[k] && (t.serifa === k || !f.v[t.serifa] && Object.keys(f.v)[0] === k)}" ${f.v[k] ? '' : `disabled title="${f.nome} não tem essa versão"`} style="font-family:${f.v[k] ? esc(f.v[k][1]) : 'inherit'}">${n}</button>`).join('')}</div></section>
  <section class="lin"><h3>Tamanho</h3><div class="passo"><button data-tam="-1" aria-label="Diminuir a letra">${ic('menos', 18)}</button><input id="tamletra" inputmode="numeric" value="${t.tam}" aria-label="Tamanho da letra"><button data-tam="1" aria-label="Aumentar a letra">${ic('mais', 18)}</button></div></section>
  <section><div class="seg"><button data-liga="neg" aria-pressed="${!!t.neg}" title="Negrito" aria-label="Negrito"><b>N</b></button><button data-liga="ita" aria-pressed="${!!t.ita}" title="Itálico" aria-label="Itálico"><i>I</i></button><button data-liga="sub" aria-pressed="${!!t.sub}" title="Sublinhado" aria-label="Sublinhado"><u>S</u></button><button data-liga="ris" aria-pressed="${!!t.ris}" title="Riscado" aria-label="Riscado"><s>R</s></button></div>
  <div class="seg">${[['left', 'ae', 'À esquerda'], ['center', 'ac', 'No centro'], ['right', 'ad', 'À direita'], ['justify', 'aj', 'Justificado']].map(([k, i, n]) => `<button data-seg="al" data-v="${k}" aria-pressed="${t.al === k}" title="${n}" aria-label="${n}">${ic(i, 20)}</button>`).join('')}</div></section>
  ${post ? cores('corT', 'Cor da letra', t.corT || '#1E2B4D') : cores('cor', 'Cor da letra', t.cor) + cores('fundo', 'Fundo da caixa', t.fundo, { sem: 'Sem fundo', claro: 1 })}`;
}
const tresCores = at => `<section class="lin"><h3>Cor do papel</h3><div class="papel">${Object.entries(PASTEL).map(([k, c]) => `<button data-papel="${k}" aria-pressed="${at === k}" style="--c:${c.m}" title="${c.nome}" aria-label="${c.nome}"></button>`).join('')}</div></section>`;
const botPeca = (t, k) => { let s, n; if (t === 'post') { const [m, cor] = partePost(k), P = PECAS[m], e = m.startsWith('t-') ? 76 / P.w : Math.min(70 / P.w, 70 / P.h); n = P.nome + ', ' + PASTEL[cor].nome.toLowerCase(); s = `<svg width="${N(P.w * e)}" height="${N(P.h * e)}" viewBox="0 0 ${P.w} ${P.h}" overflow="visible">${P.d(P.w, P.h, PASTEL[cor], 21, 'b' + m + cor)}</svg>`; } else if (t === 'elem') { n = ELEMENTOS[k][0]; s = elementoSVG(k, 46, 46); } else { const f = FIGURAS[k], e = Math.min(44 / f.w, 38 / f.h), q = A.pref.fig; n = f.nome; s = `<svg width="${N(f.w * e)}" height="${N(f.h * e)}" overflow="visible">${figuraSVG({ k, w: f.w * e, h: f.h * e, cor: q.cor, esp: 2, estilo: 'sol', fundo: f.cheia ? q.fundo || q.cor : q.fundo })}</svg>`; } return `<button class="pc" data-poe="${t}:${k}" title="${n}" aria-label="${n}">${s}</button>`; };
const camadas = `<section class="acoes"><button class="b" data-ac="dup">${ic('copia', 18)}Duplicar</button><button class="b" data-ac="frente" title="Trazer para a frente">${ic('frente', 18)}Frente</button><button class="b" data-ac="tras" title="Levar para trás">${ic('tras', 18)}Trás</button><button class="b vm" data-ac="x">${ic('lixo', 18)}Excluir</button></section>`;

const tipoPeca = s => { const i = s.indexOf(':'); return [s.slice(0, i), s.slice(i + 1)]; };
function direita() {
  document.body.classList.toggle('semDir', !A.pref.dir); $('#bdir').setAttribute('aria-pressed', !!A.pref.dir); if (!A.doc) return; const P = A.pref, a = alvo(), f = A.ferr, c = $('#dirc'), s = c.scrollTop, era = c.dataset.v; let t, h;
  if (a) {
    t = a.t === 'elem' ? ELEMENTOS[a.k]?.[0] : a.t === 'fig' ? FIGURAS[a.k]?.nome : a.t === 'post' ? PECAS[a.k]?.nome : ROT[a.t]; t = t || 'Adesivo';
    h = a.t === 'texto' ? painelTexto(a) : a.t === 'post' ? tresCores(a.cor) + painelTexto(a, 1) : a.t === 'traco' ? pTraco(a) : a.t === 'fig' ? pFig(a, FIGURAS[a.k]?.g) : a.t === 'nota' ? pNota({ icone: a.k, cor: a.cor }) : a.t === 'foto' ? painelFoto(a) : '';
    h += camadas;
  } else if (f === 'marca') { t = 'Destacar'; h = `<div class="q4">${P.cores.map((c4, i) => `<button data-cor4="${i}" aria-pressed="${P.iCor === i}" style="--c:${corOk(c4, '#fff')}" aria-label="Usar a cor ${i + 1}"></button>`).join('')}</div><h3>Trocar o tom</h3>` + grade('c' + P.iCor, P.cores[P.iCor], 1); }
  else if (f === 'sub' || f === 'risca') { t = f === 'sub' ? 'Sublinhar' : 'Riscar'; h = `<div class="amos" aria-hidden="true"><span class="${f}" style="--c:${corOk(P[f].cor, '#E0202B')};--e:${P[f].esp * 1.4}px">Direito das Sucessões</span></div>` + cores('cor', 'Cor da linha', P[f].cor) + faixa('esp', 'Espessura', P[f].esp, .6, 4, .2); }
  else if (f === 'texto') { t = 'Caixa de texto'; h = `` + painelTexto(P.texto); }
  else if (f === 'traco') { t = 'Traço e seta'; h = `` + pTraco(P.traco); }
  else if (f === 'fig') { t = 'Figuras'; const g = n => `<div class="pcs f">${Object.keys(FIGURAS).filter(k => FIGURAS[k].g === n).map(k => botPeca('fig', k)).join('')}</div>`; h = `` + g(0) + g(1) + g(2) + pFig(P.fig, 0); }
  else if (f === 'adesivo') { t = 'Adesivos'; const b = P.abaAd, tri = (l, x) => l.flatMap(k => Object.keys(PASTEL).map(c => botPeca('post', x + k + ':' + c))).join(''); h = `<div class="abas3">${[['post', 'Post-its'], ['tarja', 'Retângulos'], ['elem', 'Elementos']].map(([k, n]) => `<button data-abaad="${k}" aria-pressed="${b === k}">${n}</button>`).join('')}</div>` + (b === 'post' ? `<div class="pcs p">${tri(Object.keys(POSTITS), '')}</div>` : b === 'tarja' ? `<div class="pcs t">${tri(Object.keys(TARJAS), 't-')}</div>` : `<h3>Sinais</h3><div class="pcs e">${ORDEM_SINAIS.map(k => botPeca('elem', k)).join('')}</div><h3>Estudo e Direito</h3><div class="pcs e">${ORDEM_ESTUDO.map(k => botPeca('elem', k)).join('')}</div>`); }
  else if (f === 'foto') { t = 'Imagem'; h = painelFt(); }
  else if (f === 'nota') { t = 'Comentar'; h = `` + pNota(P.nota); }
  else { t = 'Leitura'; h = pLeitura() + (P.recentes.length ? `<h3>Usados há pouco</h3><div class="pcs e r">${P.recentes.map(tipoPeca).filter(([x, k]) => x === 'post' ? PECAS[partePost(k)[0]] : (x === 'elem' ? ELEMENTOS : FIGURAS)[k]).map(([x, k]) => botPeca(x, k)).join('')}</div>` : ''); }
  const v = a ? a.t + a.id : f + (f === 'adesivo' ? P.abaAd : ''); $('#dirt').textContent = t; c.innerHTML = h; if ($('.aj')) pintaTon(A.pref.cores[A.pref.iCor]); c.dataset.v = v; c.scrollTop = era === v ? s : 0;
}
const pTraco = t => seg('estilo', 'Linha', t.estilo, ESTILOS) + seg('pontas', 'Pontas', t.ini && t.fim ? 'dupla' : t.fim ? 'uma' : 'nada', [['nada', { t: 'Sem seta', h: amostra('sol') }], ['uma', { t: 'Seta de um lado', h: amostra('sol', 0, 1, 'cheia') }], ['dupla', { t: 'Seta dos dois lados', h: amostra('sol', 1, 1, 'cheia') }]]) + (t.ini || t.fim ? `<section><h3>Forma da ponta</h3><div class="pts">${Object.entries(PONTAS).map(([k, n]) => `<button data-seg="ponta" data-v="${k}" aria-pressed="${t.ponta === k}" title="${n}" aria-label="${n}">${amostra('sol', 0, 1, k)}</button>`).join('')}</div></section>` : '') + cores('cor', 'Cor', t.cor) + faixa('esp', 'Espessura', t.esp, .5, 10, .5);
const pFig = (t, g) => cores('cor', g === 2 ? 'Cor' : 'Cor do contorno', t.cor) + (g === 2 ? '' : cores('fundo', 'Preenchimento', t.fundo, { sem: 'Sem preenchimento', claro: 1 }) + seg('estilo', 'Contorno', t.estilo, ESTILOS) + faixa('esp', 'Espessura', t.esp, .5, 10, .5));
const pNota = t => `<section><h3>Ícone</h3><div class="pts">${Object.entries(NOTAS).map(([k, [n, d]]) => `<button data-seg="icone" data-v="${k}" aria-pressed="${t.icone === k}" title="${n}" aria-label="${n}"><svg width="30" height="30" viewBox="-1 -1 28 28">${d(corOk(t.cor, '#FFD257'))}</svg></button>`).join('')}</div></section>` + cores('cor', 'Cor', t.cor, { claro: 1 });

/* aplica a escolha no que está selecionado e guarda como padrão do próximo */
function escolhe(campo, v, leve) {
  const a = alvo(), s = secao(), P = A.pref; if (/^c\d$/.test(campo)) { P.cores[+campo[1]] = v; P.iCor = +campo[1]; gPref(); if (leve) pintaTon(v); else deslizaTon({ ...ton }, v); return; }
  const m = campo === 'pontas' ? { ini: v === 'dupla', fim: v !== 'nada' } : { [campo]: v }; if (campo === 'fonte') { const f = FONTES[v].v, at = (a || P.texto).serifa; m.serifa = f[at] ? at : Object.keys(f)[0]; }
  if (campo === 'larg') { if (!a) return; Object.assign(m, comLargura(A.lv && A.lv.id === a.id ? A.lv : a, v)); delete m.larg; }
  /* com um trecho selecionado, o estilo vale só para o trecho */
  if (a && A.edita === a.id && /^(neg|ita|sub|ris)$/.test(campo)) { const x = getSelection(); if (!x.isCollapsed && x.toString().length < noDe(a.id).textContent.length) { document.execCommand({ neg: 'bold', ita: 'italic', sub: 'underline', ris: 'strikeThrough' }[campo]); cresce(a.id); return; } }
  const p = P[s]; if (p) for (const k in m) if (!(k === 'corT') && !(a && a.t === 'post' && k === 'cor')) p[k] = m[k]; gPref();
  if (a) { const ed = A.edita === a.id;
    if (a.t === 'nota' && campo === 'icone') { m.k = v; delete m.icone; } if (ed) sairEdicao(); if (leve) { A.lv ||= copia(a); Object.assign(A.m.get(a.id), m); redesenha(a.p, a.id); poeSel(); return; }
    const b = A.m.get(a.id); if (!b) return direita(); if (A.lv && A.lv.id === a.id) { const d = { ...b, ...m }; A.m.set(a.id, A.lv); faz([[a.id, A.lv, d]]); } else muda(a.id, m); A.lv = null; if (a.t === 'post' || a.t === 'texto') { const n = noDe(a.id), t = n && $('.tx', n), k = A.m.get(a.id); if (t && k.t === 'post' && t.scrollHeight > t.clientHeight + 1) { const l = A.feito[A.feito.length - 1]; k.h = k.h + t.scrollHeight - t.clientHeight; l[l.length - 1][2] = copia(k); redesenha(k.p, k.id); } } poeSel(); if (ed) editar(a.id); } direita();
}
const dir = $('#dir');
/* mexer no painel não tira o cursor do texto que está sendo escrito */
dir.addEventListener('mousedown', e => { if (!e.target.closest('input')) e.preventDefault(); });
dir.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, a = alvo();
  if (d.tom !== undefined) { if (d.c || /fundo/.test(d.tom)) escolhe(d.tom, d.c); }
  else if (d.mais) { aberto = aberto === d.mais ? null : d.mais; direita(); }
  else if (d.ler) acaoLer(d.ler, d.v);
  else if (d.seg) escolhe(d.seg, d.v); else if (d.liga) escolhe(d.liga, !(a || A.pref.texto)[d.liga]);
  else if (d.tam) escolhe('tam', lim((+(a || A.pref.texto).tam || 14) + +d.tam, 6, 96));
  else if (d.cor4) { const de = { ...ton }; A.pref.iCor = +d.cor4; gPref(); barra(); direita(); deslizaTon(de, corOk(A.pref.cores[A.pref.iCor], '#FFE45E')); }
  else if (d.papel) { if (a) muda(a.id, { cor: d.papel }); poeSel(); direita(); }
  else if (d.abaad) { A.pref.abaAd = d.abaad; gPref(); direita(); }
  else if (d.ac === 'x') exclui(a.id); else if (d.ac === 'dup') { sairEdicao(); duplica(alvo()); } else if (d.ac && a) { sairEdicao(); const o = [...A.m.values()].filter(x => x.p === a.p && !x.r).map(x => x.o || 0); muda(a.id, { o: d.ac === 'frente' ? Math.max(...o) + 1 : Math.min(...o) - 1 }); desenhaObs(A.f.get(a.p)); poeSel(); }
  else if (d.poe && e.detail === 0) poe(...tipoPeca(d.poe));
  else if (d.dirfecha !== undefined) { if (celular()) document.body.classList.remove('gaveta'); else { A.pref.dir = false; gPref(); direita(); ajusta(); } }
});
dir.addEventListener('input', e => { const d = e.target.dataset; if (d.ton) { ton.v = +e.target.value; poeTon(); return; } if (d.faixa) { e.target.style.setProperty('--v', (e.target.value - e.target.min) / (e.target.max - e.target.min) * 100 + '%'); e.target.previousElementSibling.textContent = e.target.value.replace('.', ',') + (d.un || ''); escolhe(d.faixa, +e.target.value, 1); } else if (d.livre) escolhe(d.livre, e.target.value.toUpperCase(), 1); });
dir.addEventListener('change', e => { const d = e.target.dataset; if (d.faixa) escolhe(d.faixa, +e.target.value); else if (d.livre) escolhe(d.livre, e.target.value.toUpperCase()); else if (e.target.id === 'tamletra') { const v = parseFloat(e.target.value.replace(',', '.')); if (v) escolhe('tam', lim(v, 6, 96)); else direita(); } });
dir.addEventListener('pointerdown', e => { const R = e.target.closest('.rodac'); if (!R || e.button) return; e.preventDefault(); R.focus({ preventScroll: true }); R.classList.remove('anda'); naRoda(R, e); poeTon(); R.setPointerCapture(e.pointerId); const m = v => { R.classList.add('anda'); naRoda(R, v); poeTon(); }, f = () => { R.classList.remove('anda'); R.removeEventListener('pointermove', m); }; R.addEventListener('pointermove', m); R.addEventListener('pointerup', f, { once: true }); R.addEventListener('pointercancel', f, { once: true }); });
dir.addEventListener('keydown', e => { if (!e.target.matches('.rodac') || !/^Arrow/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); const q = e.shiftKey ? 10 : 3; if (e.key === 'ArrowRight') ton.h = (ton.h + q) % 360; else if (e.key === 'ArrowLeft') ton.h = (ton.h - q + 360) % 360; else ton.s = lim(ton.s + (e.key === 'ArrowUp' ? q : -q), 0, 100); poeTon(); });
/* adesivo: clique põe no meio da tela; arrastar leva até o lugar */
dir.addEventListener('pointerdown', e => { const b = e.target.closest('[data-poe]'); if (!b || e.button) return; const [t, k] = tipoPeca(b.dataset.poe), X = e.clientX, Y = e.clientY, dedo = e.pointerType === 'touch'; let g = null; if (!dedo) e.preventDefault();
  segue(e, v => { if (!g && Math.hypot(v.clientX - X, v.clientY - Y) > 7) { g = document.createElement('div'); g.className = 'fantasma'; g.innerHTML = b.innerHTML; document.body.append(g); } if (g) { g.style.transform = `translate(${v.clientX}px,${v.clientY}px) translate(-50%,-50%)`; } }, (v, c) => { if (g) g.remove(); if (c) return; if (!g) poe(t, k); else { const m = mesa.getBoundingClientRect(); if (v.clientX > m.left && v.clientX < m.right && v.clientY > m.top && v.clientY < m.bottom) poe(t, k, v.clientX, v.clientY); } }); });

/* ---------- barra de ferramentas, abas, busca, estante ---------- */
function ajusta() { if (!A.doc) return; if (typeof A.modo === 'string') zoom(A.modo); else refaz(); poeSel(); }
$('#ferr').addEventListener('mousedown', e => e.preventDefault());
$('#ferr').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.cor4) { A.pref.iCor = +b.dataset.cor4; gPref(); ferramenta('marca'); } else { if (!A.pref.dir && !celular() && !/^(mao|marca|sub|risca)$/.test(b.dataset.f)) { A.pref.dir = true; gPref(); direita(); ajusta(); } ferramenta(b.dataset.f); } });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.abre) abre(d.abre); else if (d.aba) { if (d.aba !== A.id) abre(d.aba); }
  else if (d.fecha) { const i = A.abas.indexOf(d.fecha); A.abas = A.abas.filter(x => x !== d.fecha); agenda('estante'); if (d.fecha === A.id) { const p = A.abas[Math.min(i, A.abas.length - 1)]; p ? abre(p) : casa(); } else topo(); }
  else if (d.esq) { A.busca = null; $('#busca').value = ''; $('#quais').textContent = ''; A.f.forEach(achadosNa); A.pref.abaEsq = d.esq; gPref(); esquerda(); }
  else if (d.p !== undefined && b.classList.contains('mini')) { irPara(+d.p); if (celular()) { document.body.classList.remove('gesq'); } }
  else if (d.sum !== undefined) A.doc.destino(A.sum[+d.sum]).then(p => { if (p != null) irPara(p); document.body.classList.remove('gesq'); }, () => aviso('Esse item do sumário não aponta para uma página.', 1));
  else if (d.salva !== undefined || b.id === 'bsalva') { document.body.classList.remove('gesq'); salvaPagina(); }
  else if (d.renomeia) renomeia(d.renomeia); else if (d.tira) exclui(d.tira);
  else if (d.vai) { const a = A.m.get(d.vai); if (!a) return; document.body.classList.remove('gesq'); if (a.t === 'salvo') return irPara(a.p, a.y); ferramenta('mao'); const y = a.r ? a.r[0][1] : a.t === 'traco' ? Math.min(a.y1, a.y2) : a.y; irPara(a.p, y, mesa.clientHeight * .3); if (a.r) mini({ p: a.p, r: a.r, id: a.id }); else { seleciona(a.id); if (a.t === 'nota') abreNota(a.id); } }
  else if (d.achado) { vaiAchado(+d.achado); document.body.classList.remove('gesq'); }
});
$$('[data-arq]').forEach(b => b.onclick = () => $('#arq').click());
$('#arq').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) recebe(f); };
$('#bcasasair').onclick = casa; $('#bbaixa').onclick = baixa; $('#bvolta').onclick = () => desfaz(); $('#brefaz').onclick = () => desfaz(1);
$('#besq').onclick = () => { if (celular()) { A.pref.esq = true; esquerda(); document.body.classList.toggle('gesq'); return; } A.pref.esq = !A.pref.esq; gPref(); esquerda(); ajusta(); };
$('#bdir').onclick = () => { if (celular()) return document.body.classList.toggle('gaveta'); A.pref.dir = !A.pref.dir; gPref(); direita(); ajusta(); };
$('#zmenos').onclick = () => passoZoom(-1); $('#zmais').onclick = () => passoZoom(1); $('#nz').onclick = () => zoom(A.modo === 'larg' ? 'pag' : 'larg');
$('#npag').onchange = e => { const n = parseInt(e.target.value, 10); e.target.blur(); if (n) irPara(n - 1); nums(); }; $('#npag').onfocus = e => e.target.select(); $('#pant').onclick = () => irPara(A.pag - passo()); $('#pprox').onclick = () => irPara(A.pag + passo());
let _tb; $('#busca').oninput = e => { clearTimeout(_tb); $('#quais').textContent = ''; _tb = setTimeout(() => busca(e.target.value), 320); }; $('#busca').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (A.busca && A.busca.i >= 0) vaiAchado(A.busca.i + (e.shiftKey ? -1 : 1)); else { clearTimeout(_tb); busca(e.target.value); } } if (e.key === 'Escape') { e.stopPropagation(); e.target.value = ''; $('#quais').textContent = ''; busca(''); e.target.blur(); } };
/* soltar arquivo em qualquer lugar */
let _dg = 0; addEventListener('dragenter', e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { _dg++; document.body.classList.add('solta'); } }); addEventListener('dragleave', () => { if (--_dg <= 0) { _dg = 0; document.body.classList.remove('solta'); } }); addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); _dg = 0; document.body.classList.remove('solta'); const f = [...(e.dataTransfer?.files || [])], q = A.ferr === 'foto' && lendo() && ponto(e.clientX, e.clientY); if (q && (f.length ? f.every(ehImg) : linkFt(e.dataTransfer))) return void recebeFt(e.dataTransfer, e.clientX, e.clientY); if (f.length) recebe(f); });

addEventListener('keydown', e => {
  if (!A.doc || $('#janela').open || $('#menu') || !$('#org').hidden || e.target.closest?.('#par')) return; const c = e.metaKey || e.ctrlKey, k = e.key.toLowerCase(), dig = e.target.closest?.('input,textarea,[contenteditable=true]');
  if (c && k === 'f') { e.preventDefault(); $('#busca').focus(); $('#busca').select(); return; }
  if (c && (k === '=' || k === '+' || k === '-' || k === '0')) { e.preventDefault(); k === '0' ? zoom('larg') : passoZoom(k === '-' ? -1 : 1); return; }
  if (k === 'escape') { if (A.edita) { const s = A.edita; sairEdicao(); A.sel = null; seleciona(s); return; } if (dig) e.target.blur(); if (document.body.classList.contains('foco')) return focoTela(0); fechaNota(); return ferramenta('mao'); }
  if (dig) return; const a = alvo();
  if (c && k === 'z') { e.preventDefault(); return desfaz(e.shiftKey); } if (c && k === 'y') { e.preventDefault(); return desfaz(1); }
  if (c && k === 'd' && a) { e.preventDefault(); return duplica(a); } if (c || e.altKey) return;
  if (k === 'delete' || k === 'backspace') { const id = A.sel || A.mini; if (id) { e.preventDefault(); exclui(id); } return; }
  if (/^[1-4]$/.test(k)) { A.pref.iCor = k - 1; gPref(); if (_pend) { const l = _pend.l || [_pend], id = _pend.id; if (id) { if (A.m.get(id).t === 'marca') muda(id, { cor: A.pref.cores[k - 1] }); } else l.forEach(x => novaMarca('marca', x.p, x.r, x.t)); getSelection().removeAllRanges(); mini(null); barra(); return; } return ferramenta('marca'); }
  if (a && /^arrow/.test(k)) { e.preventDefault(); const p = e.shiftKey ? 10 : 1, dx = k === 'arrowleft' ? -p : k === 'arrowright' ? p : 0, dy = k === 'arrowup' ? -p : k === 'arrowdown' ? p : 0; muda(a.id, a.t === 'traco' ? { x1: a.x1 + dx, x2: a.x2 + dx, y1: a.y1 + dy, y2: a.y2 + dy } : { x: a.x + dx, y: a.y + dy }); poeSel(); return; }
  if (a && k === 'enter') { e.preventDefault(); return a.t === 'nota' ? abreNota(a.id, true) : editar(a.id); }
  if (e.target.closest?.('button')) return; if (k === 'arrowright' || k === 'pagedown' && !c) { e.preventDefault(); k === 'pagedown' ? mesa.scrollBy(0, mesa.clientHeight * .9) : irPara(A.pag + passo()); } else if (k === 'arrowleft') { e.preventDefault(); irPara(A.pag - passo()); } else if (k === 'arrowdown' || k === 'arrowup') { e.preventDefault(); mesa.scrollBy(0, k === 'arrowdown' ? 60 : -60); } else if (k === ' ') { e.preventDefault(); mesa.scrollBy(0, (e.shiftKey ? -1 : 1) * mesa.clientHeight * .9); } else if (k === 'pageup') { e.preventDefault(); mesa.scrollBy(0, -mesa.clientHeight * .9); }
});
/* só o Chrome do computador muda a largura da mesa sozinho: um observador cuida de tudo */
let _lw = 0; new ResizeObserver(() => { const w = mesa.clientWidth; if (!A.doc || Math.abs(w - _lw) < 2) return; _lw = w; ajusta(); }).observe(mesa);

(async () => {
  $$('[data-ic]').forEach(e => e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic, +e.dataset.t || 22))); $('#bcasasair').innerHTML = LOGO.toda + LOGO.simbolo; $('#logocasa').innerHTML = LOGO.toda; ceu(); navega(); A.ceu = ceuCasa(); barra(); document.body.dataset.f = 'mao';
  const some = (k, a, xa, e, rem) => soma(k, { itens: a, x: xa, em: rem && a.length ? agora() : 0 }, e), velhos = (a, l) => { const v = new Map(a.map(i => [i.id, i])); return l.map(i => { const o = v.get(i.id); if (!o) return i; for (const k in o) if (!(k in i)) delete o[k]; return Object.assign(o, i); }); };
  const junta1 = async rem => { const f = rem ? Guarda.leMelhor : Guarda.le, [p, ab, ps, et, rc, ...gs] = await Promise.all(['pref', 'abas', 'pastas', 'etiquetas', 'recados', ...Array.from({ length: NG }, (_, n) => 'e-' + n)].map(f));
    if (p && p.v && !A.sujos.has('pref')) { A.pref = { ...copia(PADRAO), ...p.v }; for (const k of ['sub', 'risca', 'texto', 'traco', 'fig', 'nota']) A.pref[k] = { ...PADRAO[k], ...A.pref[k] }; if (ORDENS[A.pref.ordem]) A.ordem = A.pref.ordem; A.ordemP = A.pref.ordemP || ''; }
    if (ps) { const t = some('pastas', A.pastas, A.xp, ps, rem); A.pastas = velhos(A.pastas, t.itens); A.xp = t.x || {}; } if (et) { const t = some('etiquetas', A.etq, A.xe, et, rem); A.etq = velhos(A.etq, t.itens); A.xe = t.x || {}; }
    if (rc) { const t = some('recados', A.rec, A.xr, rc, rem); A.rec = velhos(A.rec, t.itens); A.xr = t.x || {}; }
    const at = gavetas(), it = [], x = {}; gs.forEach((g, n) => { const t = some('e-' + n, at[n].itens, at[n].x, g || { itens: [], x: {} }, rem); it.push(...t.itens); Object.assign(x, t.x); }); A.itens = velhos(A.itens, it); A.xi = x; gavetas().forEach((g, n) => { if (gs[n] && !A.sujos.has('estante')) _ult.set('e-' + n, JSON.stringify(g)); });
    if (!A.doc && !A.abas.length && ab) A.abas = (ab.v || []).filter(id => item(id) && !item(id).lixo); };
  await junta1(false); papel(); if (innerWidth < 1180 && innerWidth >= 760) A.pref.esq = false; barra(); await casa(); prontoOk();
  const sinc = async () => { const v = A.vez; await Guarda.renova(); await junta1(true); if (!A.doc && v === A.vez && document.body.dataset.tela === 'casa') { barra(); sala(); } else await atualiza(); };
  A.sinc = sinc; let ult = Date.now(), _ts; Guarda.somou(() => { clearTimeout(_ts); _ts = setTimeout(() => { if (!$('#janela').open && !$('#menu')) sinc().catch(() => {}); }, 900); }); if (await Guarda.liga()) { await sinc(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ult > 45e3 && !$('#janela').open && !$('#menu')) { ult = Date.now(); sinc().catch(() => {}); } }); } await varre(); setInterval(varre, 36e5);
})();
/* dentro do app do computador: estado da sincronização ao lado da busca; quando a internet volta, busca o que mudou nos outros aparelhos */
(async () => { let app; try { app = window.claude && claude.use ? await claude.use('app') : null; } catch (e) {} if (!app?.ouvir) return;
  const EST = { ok: ['nuvok', 'Sincronizado'], indo: ['nuvai', 'Sincronizando'], sem: ['nuvsem', 'Sem internet'], senha: ['chave', 'Entrar'] }, b = document.createElement('button'); b.id = 'bapp'; b.onclick = () => app.abrir(); $('#lbusca').before(b); document.body.classList.add('noapp');
  app.receber?.(l => recebe(l));
  addEventListener('keydown', e => { if (!(e.metaKey || e.ctrlKey) || e.altKey || $('#janela').open) return; const k = e.key.toLowerCase(), p = { '=': 1, '+': 1, '-': -1, 0: 0 }[k];
    if (p !== undefined && !A.doc) { e.preventDefault(); app.tamanho?.(p); } else if (k === 'o') { e.preventDefault(); $('#arq').click(); } else if (k === 's') e.preventDefault(); else if (k === 'f' && !A.doc) { const b = $('#lbusca input'); if (b) { e.preventDefault(); b.focus(); b.select(); } } });
  let antes = '', devo = 0; const busca1 = () => { if (!devo || !A.sinc) return; if ($('#janela').open || $('#menu')) return void setTimeout(busca1, 3000); devo = 0; A.sinc().catch(() => { devo = 1; }); };
  app.ouvir(({ estado, novas }) => { const [i, t] = EST[estado] || EST.ok; if (estado !== antes) { b.dataset.s = estado; b.innerHTML = ic(i, 21) + `<span>${t}</span>`; b.title = estado === 'senha' ? 'Entrar para sincronizar' : t; b.setAttribute('aria-label', b.title + '. Abrir os detalhes'); if (estado === 'sem' && antes) aviso('Sem internet. Suas marcações sobem quando ela voltar.'); antes = estado; } if (novas) { devo = 1; busca1(); } }); })();
/* no site, avisa que o AS PDF dispensa a faixa de cima (Biblioteca, Segurança, Editar); fora do site nada acontece */
(async () => { try { const s = window.claude && claude.use ? await claude.use('site') : null; await s?.menu?.(); } catch (e) {} })();
