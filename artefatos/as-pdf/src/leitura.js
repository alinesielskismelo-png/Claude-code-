/* AS PDF · leitura: jeito de ver, cor da folha, tela cheia e ouvir em voz alta */
const PAPEIS = { branca: ['Branca', '#FFFFFF'], bege: ['Bege', '#F3E7D3'], escura: ['Escura', '#1B2340'] };
const segL = (campo, rot, at, l) => `<section><h3>${rot}</h3><div class="seg">${l.map(([k, n]) => `<button data-ler="${campo}" data-v="${k}" aria-pressed="${at === k}">${n}</button>`).join('')}</div></section>`;
function pLeitura() {
  const P = A.pref, b = (k, i, n, on) => `<button class="lb" data-ler="${k}" ${on === undefined ? '' : `aria-pressed="${!!on}"`}>${ic(i, 21)}<span>${n}</span></button>`;
  return `<div class="lbs">${b('ouvir', 'som', 'Ouvir', V.on)}${b('lado', 'lado', 'Abrir outro ao lado', !!B.id)}${A.doc.tipo === 'pdf' ? b('organiza', 'malha', 'Organizar páginas') : ''}${b('tela', 'tela', 'Tela cheia')}</div>`
    + (celular() || A.doc.n < 2 ? '' : segL('ver', 'Páginas', P.ver, [['uma', 'Uma'], ['duas', 'Duas']]))
    + segL('modo', 'Tamanho', A.modo, [['larg', 'Na largura'], ['pag', 'Folha inteira']])
    + `<section><h3>Cor da folha</h3><div class="papeis">${Object.entries(PAPEIS).map(([k, [n, c]]) => `<button data-ler="papel" data-v="${k}" aria-pressed="${P.papel === k}"><i style="--c:${c}"></i>${n}</button>`).join('')}</div></section>`;
}
function acaoLer(k, v) {
  if (k === 'ver') { const p = A.pag || 0; A.pref.ver = v; gPref(); zoom(typeof A.modo === 'string' ? A.modo : A.z); irPara(p); A.f.forEach(F => poeFolha(F)); direita(); }
  else if (k === 'modo') { zoom(v); direita(); }
  else if (k === 'papel') { A.pref.papel = v; gPref(); papel(); direita(); }
  else { if (celular()) document.body.classList.remove('gaveta'); if (k === 'ouvir') V.on ? cala() : ouve(); else if (k === 'lado') B.id ? fechaLado() : escolheLado(); else if (k === 'organiza') organiza(); else if (k === 'tela') focoTela(1); }
}
function papel() { document.body.dataset.papel = PAPEIS[A.pref.papel] ? A.pref.papel : 'branca'; if (A.doc) A.f.forEach(claroEscuro); if (B.doc) B.f.forEach(escuroLado); }

$('#bouve').onclick = () => acaoLer('ouvir'); $('#blado').onclick = () => acaoLer('lado');
const luzes = () => { $('#bouve').setAttribute('aria-pressed', V.on); $('#blado').setAttribute('aria-pressed', !!B.id); };

/* ---------- tela cheia: só a página ---------- */
function focoTela(v) {
  const c = document.body.classList; if (c.contains('foco') === !!v) return; c.toggle('foco', !!v); fechaNota();
  try { if (v) { const r = document.documentElement.requestFullscreen?.(); r?.catch?.(() => {}); } else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
}
$('#sairtela').onclick = () => focoTela(0);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) focoTela(0); });

/* ---------- ouvir ---------- */
const V = { on: false, toca: false, p: 0, l: [], i: 0, pal: null, vez: 0 }, falador = window.speechSynthesis;
/* o que se escreve de um jeito e se fala de outro; cada letra falada lembra de que letra da página veio */
const FALA = [[/\barts?\.(?=\s*\d)/gi, m => /^arts/i.test(m) ? 'artigos' : 'artigo'], [/§§/g, () => 'parágrafos'], [/§/g, () => 'parágrafo'], [/\bn[º°.](?=\s*\d)/gi, () => 'número'], [/\bincs?\.(?=\s*[IVXLC])/g, m => /s/.test(m) ? 'incisos' : 'inciso'], [/\bfls?\.(?=\s*\d)/gi, () => 'folha'], [/\bp\.(?=\s*\d)/g, () => 'página'], [/\bc\/c\b/gi, () => 'combinado com'], [/\bDr\./g, () => 'Doutor'], [/\bDra\./g, () => 'Doutora'], [/[•▪➢✓_]{1,}/g, () => ' ']];
const ABREV = /(?:^|[\s(\u0001])(?:arts?|incs?|fls?|p|pp|n|dr|dra|sr|sra|prof|profa|min|rel|ed|vol|cap|ob|cit|cf|ex|etc|par|al)\.$/i;
function frases(s) {
  const c = [], at = []; let i = 0; const linhas = s.split('\n').map(x => x.trim().length), larga = [...linhas].sort((a, b) => a - b)[Math.floor(linhas.length * .75)] || 0; let li = 0, desde = 0;
  for (; i < s.length; i++) {
    const k = s[i];
    if (k === '\n') { const ant = s[i - 1], prox = (s.slice(i + 1).match(/\S/) || [''])[0], curta = linhas[li] < larga * .72; li++;
      if (/[-\u00AD]/.test(ant || '') && /\p{Ll}/u.test(prox) && /\p{L}/u.test(s[i - 2] || '')) { c.pop(); at.pop(); continue; }
      if (curta && /[\p{Lu}\d“"(]/u.test(prox) || /\n/.test(s[i + 1] || '')) { c.push('\u0001'); at.push(i); } else { c.push(' '); at.push(i); } continue; }
    if (/\s/.test(k) && c.length && c[c.length - 1] === ' ') continue; if (k === '\u00AD') continue; c.push(/\s/.test(k) ? ' ' : k); at.push(i);
  }
  const t = c.join(''), l = []; desde = 0;
  const corta = fim => { let a = desde, b = fim; while (a < b && /[\s\u0001]/.test(t[a])) a++; while (b > a && /[\s\u0001]/.test(t[b - 1])) b--; if (b > a && /[\p{L}\p{N}]/u.test(t.slice(a, b))) l.push(monta(t.slice(a, b), at.slice(a, b))); desde = fim; };
  for (let j = 0; j < t.length; j++) { const k = t[j], n = t[j + 1], d = t.slice(j + 1).match(/^\s*(\S)/)?.[1] || '';
    if (k === '\u0001') corta(j + 1); else if (/[.!?;]/.test(k) && (n === ' ' || n === undefined) && !(k === '.' && (ABREV.test(t.slice(Math.max(0, j - 8), j + 1)) || /\p{Ll}/u.test(d) || /^[\s\u0001]*(?:art\.|§)\s*[\d.]+\s*[º°o]?(?:-[A-Z])?\.$/i.test(t.slice(desde, j + 1))))) corta(j + 1); else if (j - desde > 240 && /[,:]/.test(k) && n === ' ' || j - desde > 380 && k === ' ') corta(j + 1); }
  corta(t.length); return l;
}
function monta(t, at) {
  const tr = []; for (const [re, f] of FALA) for (const m of t.matchAll(re)) if (!tr.some(x => m.index < x[1] && m.index + m[0].length > x[0])) tr.push([m.index, m.index + m[0].length, f(m[0])]); tr.sort((a, b) => a[0] - b[0]);
  let f = '', i = 0; const mp = []; for (const [a, b, s] of tr) { for (; i < a; i++) { f += t[i]; mp.push(at[i]); } for (const c of s) { f += c; mp.push(at[a]); } i = b; } for (; i < t.length; i++) { f += t[i]; mp.push(at[i]); }
  return { a: at[0], b: at[at.length - 1] + 1, f, mp };
}
const vozes = () => falador ? falador.getVoices() : [], vozPt = () => { const l = vozes(), pt = l.filter(v => /^pt/i.test(v.lang)), br = pt.filter(v => /br/i.test(v.lang)); return (br.length ? [...br, ...pt.filter(v => !br.includes(v))] : pt).sort((a, b) => nota(b) - nota(a)); }, nota = v => (/br/i.test(v.lang) ? 4 : 0) + (/natural|premium|enhanced|aprimorad/i.test(v.name) ? 3 : 0) + (/google|luciana|francisca|antonio/i.test(v.name) ? 2 : 0);
const vozAt = () => { const l = vozPt(); return l.find(v => v.voiceURI === A.pref.voz) || l[0]; };
if (falador) { falador.getVoices(); falador.addEventListener?.('voiceschanged', () => V.on && barraVoz()); }

async function ouve(p = A.pag || 0, desde) {
  if (!A.doc) return; if (!falador || !window.SpeechSynthesisUtterance) return aviso('Este navegador não lê em voz alta. No Chrome e no Safari funciona.', 1);
  if (A.doc.tipo === 'img') return aviso('Uma imagem não tem texto para ler.', 1);
  /* o iPhone só libera a voz se a primeira fala sair do toque */
  falador.cancel(); if (!V.solta) { V.solta = 1; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; falador.speak(u); }
  const vez = ++V.vez, doc = A.doc; if (desde === undefined) { const a = ancora(), F = A.f.get(p); desde = 0; if (F && F.sp && a.p === p && a.y > 20) { const s = F.sp.find(s => !s.vazio && s.y >= a.y); if (s) desde = s.off; } }
  let q = p, l = []; for (; q < doc.n; q++) { let t; try { t = await textoDe(q); } catch (e) { continue; } if (vez !== V.vez || doc !== A.doc) return; l = frases(t.s); if (l.length) break; desde = 0; if (q - p > 60) break; }
  if (!l.length) { cala(); let so = true; for (let i = 0; so && i < Math.min(doc.n, 6); i++) so = !(await textoDe(i).catch(() => ({ s: '' }))).s.trim(); if (doc !== A.doc) return; return aviso(!so ? 'Não há mais texto para ler daqui em diante.' : 'Este arquivo é digitalizado, só imagem, então não há texto para ler.', 1); }
  Object.assign(V, { on: true, toca: true, p: q, l, i: Math.max(0, l.findIndex(f => f.b > desde)), pal: null }); $('#voz').hidden = false; barraVoz(); luzes(); if (A.ferr === 'mao' && !alvo()) direita(); fala();
}
function fala() {
  const vez = ++V.vez; falador.cancel(); const f = V.l[V.i]; if (!f) return V.p + 1 < A.doc.n ? ouve(V.p + 1, 0) : cala(); V.pal = null; mostraVoz(1); if (!V.toca) return;
  const u = V.u = new SpeechSynthesisUtterance(f.f), z = vozAt(); u.lang = z ? z.lang : 'pt-BR'; if (z) u.voice = z; u.rate = A.pref.vel || 1;
  u.onboundary = e => { if (vez !== V.vez || e.name && e.name !== 'word') return; const m = f.f.slice(e.charIndex).match(/^[\p{L}\p{N}'’-]+/u); if (!m) return; V.pal = [f.mp[e.charIndex], f.mp[e.charIndex + m[0].length - 1] + 1]; mostraVoz(); };
  u.onend = () => { if (vez !== V.vez || !V.toca) return; V.i++; fala(); };
  u.onerror = e => { if (vez !== V.vez || /interrupted|canceled/.test(e.error)) return; V.toca = false; barraVoz(); aviso('A voz do aparelho não respondeu. Toque em continuar para tentar de novo.', 1); };
  setTimeout(() => vez === V.vez && falador.speak(u), 30);
}
function cala() { if (!V.on) return; ++V.vez; V.on = V.toca = false; V.l = []; if (falador) falador.cancel(); $('#voz').hidden = true; luzes(); A.f.forEach(vozNa); if (A.doc && A.ferr === 'mao' && !alvo()) direita(); }
/* a frase fica marcada na página, e a palavra que está sendo dita, mais forte */
function vozNa(F) {
  if (!V.on || F.i !== V.p || !F.sp || !V.l[V.i]) { if (F.voz.firstChild) F.voz.replaceChildren(); return; } const f = V.l[V.i], d = (r, c) => `<rect class="${c}" x="${N(r[0] - 1.5)}" y="${N(r[1] - 1)}" width="${N(r[2] + 3)}" height="${N(r[3] + 2)}" rx="2.500"/>`;
  F.voz.innerHTML = trecho(F, f.a, f.b).map(r => d(r, 'fr')).join('') + (V.pal ? trecho(F, ...V.pal).map(r => d(r, 'pl')).join('') : ''); caixa(F, F.voz);
}
function mostraVoz(rola) {
  const F = A.f.get(V.p); A.f.forEach(vozNa); if (!rola) return; if (!F || !F.sp) { if (!F || A.pag !== parDe(V.p)) irPara(V.p); const vez = V.vez; setTimeout(() => vez === V.vez && V.on && mostraVoz(A.f.get(V.p)?.sp ? 1 : 0), 350); return; }
  const r = trecho(F, V.l[V.i].a, V.l[V.i].b); if (!r.length) return; const y = A.topo[V.p] + r[0][1] * A.z, u = r[r.length - 1], b = A.topo[V.p] + (u[1] + u[3]) * A.z, t = mesa.scrollTop, h = mesa.clientHeight;
  if (y < t + 40 || b > t + h - 110) mesa.scrollTo({ top: Math.max(0, y - h * .3), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
const VELS = [.7, .85, 1, 1.15, 1.3, 1.5, 1.75, 2], vel = v => String(v).replace('.', ',') + '×';
function barraVoz() {
  $('#voz').innerHTML = `<button data-z="-1" title="Frase anterior" aria-label="Frase anterior">${ic('frant', 20)}</button><button class="pr" data-z="p" aria-label="${V.toca ? 'Pausar' : 'Continuar'}" title="${V.toca ? 'Pausar' : 'Continuar'}">${ic(V.toca ? 'pausa' : 'toca', 22)}</button><button data-z="1" title="Próxima frase" aria-label="Próxima frase">${ic('frdep', 20)}</button><hr><button class="tx1" data-z="v" title="Velocidade" aria-label="Velocidade ${vel(A.pref.vel || 1)}">${vel(A.pref.vel || 1)}</button>${vozPt().length > 1 ? '<button class="tx1" data-z="z" title="Trocar a voz">Voz</button>' : ''}<hr><button data-z="x" title="Parar de ouvir" aria-label="Parar de ouvir">${ic('x', 20)}</button>`;
}
$('#voz').onclick = e => {
  const b = e.target.closest('[data-z]'); if (!b) return; const z = b.dataset.z; if (b.dataset.ja) return;
  if (z === 'x') cala(); else if (z === 'p') { V.toca = !V.toca; barraVoz(); $('.pr', $('#voz')).focus({ preventScroll: true }); if (V.toca) fala(); else { ++V.vez; falador.cancel(); } }
  else if (z === 'v') menu(b, VELS.map(v => ({ i: v === (A.pref.vel || 1) ? 'visto' : 'nulo', n: vel(v), on: v === (A.pref.vel || 1), f: () => { A.pref.vel = v; gPref(); barraVoz(); fala(); } })));
  else if (z === 'z') menu(b, vozPt().map(v => ({ i: v === vozAt() ? 'visto' : 'nulo', n: v.name.replace(/^Microsoft |\s*\(.*\)$/g, ''), on: v === vozAt(), f: () => { A.pref.voz = v.voiceURI; gPref(); fala(); } })));
  else if (+z < 0 && !V.i && V.p) { const p = V.p - 1; ouve(p, 0); } else { V.i = Math.max(0, V.i + +z); fala(); }
};
/* enquanto ouve, um toque no texto leva a leitura para aquela frase */
mesa.addEventListener('click', e => { if (!V.on || A.ferr !== 'mao' || !getSelection().isCollapsed || e.target.closest('.ob,.barrinha,.cnota,.sel')) return; const q = ponto(e.clientX, e.clientY); if (!q || !q.F || !q.F.sp || !q.F.sp.length || marcaEm(q.p, q.x, q.y)) return; const c = letraEm(q.F, q.x, q.y); if (!c || c.d > 30) return; const o = q.F.sp[c.k].off + c.o; if (q.p === V.p) { const i = V.l.findIndex(f => f.b > o); if (i >= 0) { V.i = i; V.toca = true; barraVoz(); fala(); } } else ouve(q.p, o); });
