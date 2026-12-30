/* AS PDF · desenhos: post-its, retângulos, figuras e elementos.
   Post-its e figuras são desenhados na medida (w, h), então esticar não deforma fita, furo nem linha. */
const PASTEL = {
  rosa:    { nome: 'Rosa',    b: '#FFDCE8', m: '#FFC4D8', f: '#EE7FA9', l: '#F2B3CB' },
  amarelo: { nome: 'Amarelo', b: '#FFF5C2', m: '#FFEA94', f: '#F2C230', l: '#EBD680' },
  azul:    { nome: 'Azul',    b: '#D8EEFC', m: '#BCE0F8', f: '#5FA8DC', l: '#A3CFEC' }
};
const N = v => Math.round(v * 100) / 100;

/* fita adesiva com as pontas serrilhadas, centrada em (cx, cy) */
function fita(cx, cy, comp, alt, ang, cor) {
  const n = 5, p = alt / n, d = p * .55, x0 = -comp / 2, x1 = comp / 2, y0 = -alt / 2;
  let s = `M${N(x0)} ${N(y0)}L${N(x1)} ${N(y0)}`;
  for (let i = 0; i < n; i++) s += `L${N(x1 - d)} ${N(y0 + p * (i + .5))}L${N(x1)} ${N(y0 + p * (i + 1))}`;
  s += `L${N(x0)} ${N(-y0)}`;
  for (let i = n; i > 0; i--) s += `L${N(x0 + d)} ${N(y0 + p * (i - .5))}L${N(x0)} ${N(y0 + p * (i - 1))}`;
  return `<path transform="translate(${N(cx)} ${N(cy)}) rotate(${ang})" d="${s}Z" fill="${cor}" fill-opacity=".82"/>`;
}
const ret = (x, y, w, h, r, cor, mais = '') => `<rect x="${N(x)}" y="${N(y)}" width="${N(Math.max(0, w))}" height="${N(Math.max(0, h))}" rx="${r}" fill="${cor}" ${mais}/>`;
/* linhas do papel: o passo é o mesmo da linha do texto, então a letra senta na linha */
function linhas(x0, x1, y0, y1, passo, cor, bolinha) {
  let s = '';
  for (let y = y0 + passo; y <= y1 + .5; y += passo) {
    s += `<path d="M${N(x0)} ${N(y)}H${N(x1)}" stroke="${cor}" stroke-width="1"/>`;
    if (bolinha) s += `<circle cx="${N(x0 - passo * .55)}" cy="${N(y - passo * .38)}" r="${N(passo * .23)}" fill="#FFFDF5" stroke="${bolinha}" stroke-width="1.2"/>`;
  }
  return s;
}
/* cada peça: nome, medida inicial, d(w,h,cor,passo) e a área de escrever [esq, topo, dir, base] */
const POSTITS = {
  fitas:   { nome: 'Com duas fitas', w: 150, h: 134, t: () => [18, 20, 18, 18],
    d: (w, h, c) => { const k = Math.min(1, w / 120, h / 100); return ret(6 * k, 6 * k, w - 12 * k, h - 12 * k, 0, c.b) + fita(20 * k, 17 * k, 42 * k, 12 * k, -38, c.f) + fita(w - 20 * k, h - 17 * k, 42 * k, 12 * k, -38, c.f); } },
  furinhos: { nome: 'Destacável', w: 150, h: 150, t: () => [12, 26, 12, 10],
    d: (w, h, c) => { const n = Math.max(3, Math.round((w - 16) / 15)), p = (w - 16) / n, l = Math.min(8.5, p * .6); let s = `M0 0H${N(w)}V${N(h)}H0Z`;
      for (let i = 0; i < n; i++) s += `M${N(8 + p * i + (p - l) / 2)} 9v${N(l * .85)}h${N(l)}v${N(-l * .85)}Z`; return `<path fill-rule="evenodd" d="${s}" fill="${c.m}"/>`; } },
  pautado: { nome: 'Com fita e linhas', w: 156, h: 150, t: () => [16, 26, 14, 10], pauta: 1,
    d: (w, h, c, p) => ret(0, 7, w, h - 7, 0, c.b) + linhas(12, w - 12, 26, h - 8, p, c.l) + fita(w / 2, 8, Math.min(62, w * .5), 14, 0, c.f) },
  linhas:  { nome: 'Só com linhas', w: 150, h: 150, t: () => [14, 12, 12, 8], pauta: 1,
    d: (w, h, c, p) => ret(0, 0, w, h, 2, c.b) + linhas(12, w - 12, 12, h - 6, p, c.l) },
  dobra:   { nome: 'Canto dobrado', w: 140, h: 140, t: () => [13, 12, 13, 22],
    d: (w, h, c) => { const d = Math.min(24, w * .25, h * .25); return `<path d="M0 0H${N(w)}V${N(h - d)}L${N(w - d)} ${N(h)}H0Z" fill="${c.b}"/><path d="M${N(w)} ${N(h - d)}H${N(w - d)}V${N(h)}Z" fill="${c.f}" fill-opacity=".62"/>`; } },
  lateral: { nome: 'Folha de fichário', w: 140, h: 156, t: () => [30, 12, 12, 8], pauta: 1,
    d: (w, h, c, p) => { const n = Math.max(2, Math.round((h - 12) / 17)), q = (h - 12) / n; let s = `M0 0H${N(w)}V${N(h)}H0Z`;
      for (let i = 0; i < n; i++) s += `M8 ${N(6 + q * (i + .5))}a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z`;
      return `<path fill-rule="evenodd" d="${s}" fill="${c.m}"/><path d="M23 0V${N(h)}" stroke="${c.f}" stroke-width="1"/>` + linhas(28, w - 10, 12, h - 6, p, c.f + '77'); } },
  lista:   { nome: 'Lista', w: 150, h: 156, t: () => [34, 12, 12, 8], pauta: 1,
    d: (w, h, c, p) => ret(0, 0, w, h, 6, c.b) + linhas(32, w - 12, 12, h - 6, p, c.l, c.f) },
  prancheta: { nome: 'Prancheta', w: 132, h: 160, t: () => [16, 28, 16, 14],
    d: (w, h, c) => ret(0, 8, w, h - 8, 7, c.f) + ret(7, 16, w - 14, h - 23, 2, '#FFFDF5') + ret(w / 2 - 23, 4, 46, 14, 4, '#1E2B4D') + `<circle cx="${N(w / 2)}" cy="6" r="5.5" fill="#1E2B4D"/><circle cx="${N(w / 2)}" cy="6" r="2" fill="#FFFDF5"/>` },
  moldura: { nome: 'Moldura', w: 146, h: 146, t: () => [17, 16, 17, 14],
    d: (w, h, c) => ret(0, 0, w, h, 0, c.m) + ret(9, 9, w - 18, h - 18, 0, '#FFFDF5') },
  quadros: { nome: 'Quadriculado', w: 150, h: 146, t: () => [13, 12, 13, 10],
    d: (w, h, c) => { const nx = Math.max(3, Math.round(w / 14)), ny = Math.max(3, Math.round(h / 14)); let s = ''; for (let i = 1; i < nx; i++) s += `M${N(w * i / nx)} 0V${N(h)}`; for (let i = 1; i < ny; i++) s += `M0 ${N(h * i / ny)}H${N(w)}`; return ret(0, 0, w, h, 3, c.b) + `<path d="${s}" stroke="${c.l}" stroke-opacity=".7" stroke-width="1"/>`; } },
  pontinhos: { nome: 'Pontilhado', w: 146, h: 146, t: () => [14, 13, 14, 11],
    d: (w, h, c) => { const nx = Math.max(3, Math.round(w / 13)), ny = Math.max(3, Math.round(h / 13)); let s = ''; for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) s += `M${N(w * i / nx)} ${N(h * j / ny)}v.01`; return ret(0, 0, w, h, 10, c.b) + `<path d="${s}" stroke="${c.f}" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`; } },
  alfinete: { nome: 'Com alfinete', w: 142, h: 146, t: () => [14, 30, 14, 10],
    d: (w, h, c) => ret(0, 8, w, h - 8, 3, c.m) + `<ellipse cx="${N(w / 2 + 2)}" cy="21" rx="7" ry="3" fill="#1E2B4D" fill-opacity=".16"/><circle cx="${N(w / 2)}" cy="12" r="8.500" fill="${c.f}"/><circle cx="${N(w / 2)}" cy="10.500" r="4.800" fill="${c.b}" fill-opacity=".75"/>` },
  clipe:   { nome: 'Com clipe', w: 142, h: 150, t: () => [14, 28, 14, 10],
    d: (w, h, c) => ret(0, 9, w, h - 9, 3, c.b) + `<path d="M22 30V11a6.500 6.500 0 0 1 13 0V34a4.200 4.200 0 0 1 -8.400 0V14" fill="none" stroke="${c.f}" stroke-width="2.400" stroke-linecap="round"/>` },
  pilha:   { nome: 'Bloquinho', w: 148, h: 146, t: () => [13, 12, 21, 20],
    d: (w, h, c) => ret(8, 8, w - 8, h - 8, 3, c.f, 'fill-opacity=".5"') + ret(4, 4, w - 8, h - 8, 3, c.m) + ret(0, 0, w - 8, h - 8, 3, c.b) },
  rasgado: { nome: 'Papel rasgado', w: 150, h: 140, t: () => [14, 13, 14, 20],
    d: (w, h, c) => { const n = Math.max(4, Math.round(w / 9)), a = [3, 8, 2, 6, 10, 4, 7, 1, 9, 5]; let s = `M0 0H${N(w)}V${N(h - 5)}`; for (let i = n - 1; i >= 0; i--) s += `L${N(w * i / n)} ${N(h - a[i % 10])}`; return `<path d="${s}Z" fill="${c.m}"/>`; } },
  espiral: { nome: 'Caderninho', w: 140, h: 156, t: () => [14, 26, 12, 8], pauta: 1,
    d: (w, h, c, p) => { const n = Math.max(3, Math.round((w - 14) / 14)), q = (w - 14) / n; let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${N(7 + q * (i + .5))}" cy="15" r="2.600" fill="#FFFDF5"/><path d="M${N(7 + q * (i + .5))} 15V3" stroke="${c.f}" stroke-width="2.200" stroke-linecap="round"/>`; return ret(0, 7, w, h - 7, 5, c.b) + linhas(12, w - 12, 26, h - 6, p, c.l) + s; } },
  costura: { nome: 'Costurado', w: 146, h: 132, t: () => [16, 15, 16, 13],
    d: (w, h, c) => ret(0, 0, w, h, 12, c.m) + `<rect x="6" y="6" width="${N(Math.max(1, w - 12))}" height="${N(Math.max(1, h - 12))}" rx="7" fill="none" stroke="#FFFDF5" stroke-width="2" stroke-dasharray="6 4.500" stroke-linecap="round"/>` },
  balao:   { nome: 'Balão', w: 160, h: 112, t: () => [14, 12, 14, 24],
    d: (w, h, c) => { const b = h - 14; return `<path d="M9 0H${N(w - 9)}a9 9 0 0 1 9 9V${N(b - 9)}a9 9 0 0 1 -9 9H42L24 ${N(h)}V${N(b)}H9a9 9 0 0 1 -9 -9V9a9 9 0 0 1 9 -9Z" fill="${c.m}"/>`; } }
};
const TARJAS = {
  lisa:   { nome: 'Tarja', w: 190, h: 30, t: () => [10, 5, 10, 4], d: (w, h, c) => ret(0, 0, w, h, 0, c.m) },
  pilula: { nome: 'Pílula', w: 180, h: 30, t: () => [15, 5, 15, 4], d: (w, h, c) => ret(0, 0, w, h, Math.min(w, h) / 2, c.m) },
  janela: { nome: 'Com quadrinho', w: 200, h: 32, t: (w, h) => [h + 6, 6, 10, 4], d: (w, h, c) => ret(0, 0, w, h, 2, c.m) + ret(4, 4, h - 8, h - 8, 2, '#FFFDF5') },
  campo:  { nome: 'Moldura fina', w: 200, h: 36, t: () => [13, 8, 13, 6], d: (w, h, c) => ret(0, 0, w, h, 2, c.m) + ret(5, 5, w - 10, h - 10, 1, '#FFFDF5') },
  titulo: { nome: 'Caixa com título', w: 190, h: 84, t: () => [12, 5, 12, 8], d: (w, h, c) => ret(0, 0, w, h, 4, c.m) + ret(6, 25, w - 12, h - 31, 3, '#FFFDF5') },
  washi:  { nome: 'Fita listrada', w: 190, h: 28, t: () => [14, 4, 14, 4],
    d: (w, h, c, p, id) => { const k = 'w' + id; return `<defs><pattern id="${k}" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${c.m}"/><rect width="4" height="10" fill="${c.b}"/></pattern></defs>` + fita(w / 2, h / 2, w, h, 0, `url(#${k})`).replace('.82', '1'); } },
  xadrez: { nome: 'Fita xadrez', w: 190, h: 28, t: () => [14, 4, 14, 4],
    d: (w, h, c, p, id) => { const k = 'x' + id; return `<defs><pattern id="${k}" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${c.b}"/><path d="M0 0H9M0 0V9" stroke="${c.f}" stroke-opacity=".55" stroke-width="2"/></pattern></defs>` + fita(w / 2, h / 2, w, h, 0, `url(#${k})`).replace('.82', '1'); } },
  faixa:  { nome: 'Faixa', w: 190, h: 30, t: (w, h) => [h * .5 + 6, 5, h * .5 + 6, 4], d: (w, h, c) => { const e = Math.min(h * .45, w * .2); return `<path d="M0 0H${N(w)}L${N(w - e)} ${N(h / 2)}L${N(w)} ${N(h)}H0L${N(e)} ${N(h / 2)}Z" fill="${c.m}"/>`; } },
  linha:  { nome: 'Tarja com margem', w: 190, h: 30, t: () => [15, 5, 10, 4], d: (w, h, c) => ret(0, 0, w, h, 0, c.b) + ret(0, 0, 5, h, 0, c.f) },
  ponto:  { nome: 'Tarja costurada', w: 190, h: 32, t: () => [14, 6, 14, 5], d: (w, h, c) => ret(0, 0, w, h, 6, c.m) + `<rect x="4" y="4" width="${N(Math.max(1, w - 8))}" height="${N(Math.max(1, h - 8))}" rx="3" fill="none" stroke="#FFFDF5" stroke-width="1.600" stroke-dasharray="5 4" stroke-linecap="round"/>` },
  bolas:  { nome: 'Fita de bolinhas', w: 190, h: 28, t: () => [14, 4, 14, 4],
    d: (w, h, c, p, id) => { const k = 'o' + id; return `<defs><pattern id="${k}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${c.m}"/><circle cx="3" cy="3" r="1.900" fill="#FFFDF5"/><circle cx="9" cy="9" r="1.900" fill="#FFFDF5"/></pattern></defs>` + fita(w / 2, h / 2, w, h, 0, `url(#${k})`).replace('.82', '1'); } },
  seta:   { nome: 'Etiqueta', w: 190, h: 30, t: (w, h) => [11, 5, h * .5 + 6, 4], d: (w, h, c) => { const e = Math.min(h * .5, w * .3); return `<path d="M0 0H${N(w - e)}L${N(w)} ${N(h / 2)}L${N(w - e)} ${N(h)}H0Z" fill="${c.m}"/>`; } }
};
const PECAS = { ...POSTITS, ...Object.fromEntries(Object.entries(TARJAS).map(([k, v]) => ['t-' + k, v])) };

const partePost = q => { const [k, c] = String(q).split(':'); return [k, PASTEL[c] ? c : 'rosa']; };

/* figuras: linha e preenchimento à escolha, contorno sempre na espessura pedida */
const FIGURAS = {
  quadrado:  { g: 0, nome: 'Quadrado', w: 90, h: 90 },
  retangulo: { g: 0, nome: 'Retângulo', w: 150, h: 84 },
  circulo:   { g: 0, nome: 'Círculo', w: 92, h: 92 },
  bloco:     { g: 1, nome: 'Seta', w: 104, h: 56, cheia: 1, p: 'M2 32H58V8L98 50L58 92V68H2Z' },
  bloco2:    { g: 1, nome: 'Seta dupla', w: 120, h: 56, cheia: 1, p: 'M2 50L32 8V32H68V8L98 50L68 92V68H32V92Z' },
  cauda:     { g: 1, nome: 'Seta com cauda', w: 110, h: 52, cheia: 1, p: 'M2 26H60V6L98 50L60 94V74H2L20 50Z' },
  divisa:    { g: 1, nome: 'Divisa', w: 58, h: 64, cheia: 1, p: 'M4 4H46L96 50L46 96H4L52 50Z' },
  vira:      { g: 1, nome: 'Seta que vira', w: 78, h: 82, cheia: 1, p: 'M8 96V44Q8 20 34 20H56V3L97 33L56 63V46H40Q34 46 34 53V96Z' },
  curva:     { g: 1, nome: 'Seta curva', w: 104, h: 62, cheia: 1, p: 'M3 92C6 36 34 14 70 24L74 4L98 44L56 66L62 46C40 40 24 56 22 92Z' },
  alerta:    { g: 2, nome: 'Atenção', w: 58, h: 52 },
  exclama:   { g: 2, nome: 'Exclamação', w: 20, h: 54, sinal: '<path d="M22 4H78L66 66H34Z" stroke-linejoin="round" stroke-width="8"/><ellipse cx="50" cy="87" rx="25" ry="10.5" stroke="none"/>' },
  interroga: { g: 2, nome: 'Interrogação', w: 34, h: 54, sinal: '<path fill="none" d="M19 29C19 2 82 2 82 30C82 50 50 46 50 69" stroke-width="17" stroke-linecap="round"/><ellipse cx="50" cy="91" rx="13" ry="8.4" stroke="none"/>' },
  asterisco: { g: 2, nome: 'Asterisco', w: 36, h: 36, sinal: '<path fill="none" d="M50 8V92M13.600 29L86.400 71M86.400 29L13.600 71" stroke-width="16" stroke-linecap="round"/>' },
  visto:     { g: 2, nome: 'Certo', w: 44, h: 38, sinal: '<path fill="none" d="M11 54L38 82L89 17" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' },
  xis:       { g: 2, nome: 'Xis', w: 36, h: 36, sinal: '<path fill="none" d="M14 14L86 86M86 14L14 86" stroke-width="17" stroke-linecap="round"/>' }
};
function figuraSVG(a) {
  const { w, h, cor, fundo, esp } = a, f = FIGURAS[a.k], e = esp / 2;
  const traj = a.estilo === 'trac' ? `stroke-dasharray="${esp * 3 + 3} ${esp * 2 + 3}"` : a.estilo === 'pont' ? `stroke-dasharray="0.1 ${esp * 2.4 + 1}" stroke-linecap="round"` : '';
  const at = `fill="${fundo || 'none'}" stroke="${cor}" stroke-width="${esp}" ${traj}`;
  if (f.g === 0) return a.k === 'circulo'
    ? `<ellipse cx="${N(w / 2)}" cy="${N(h / 2)}" rx="${N(Math.max(1, w / 2 - e))}" ry="${N(Math.max(1, h / 2 - e))}" ${at}/>`
    : `<rect x="${e}" y="${e}" width="${N(Math.max(1, w - esp))}" height="${N(Math.max(1, h - esp))}" ${at}/>`;
  if (f.p) return `<svg viewBox="0 0 100 100" width="${N(w)}" height="${N(h)}" preserveAspectRatio="none" overflow="visible"><path d="${f.p}" ${at} stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  if (a.k === 'alerta') return `<svg viewBox="0 0 100 90" width="${N(w)}" height="${N(h)}" preserveAspectRatio="none"><path d="M50 9L91 81H9Z" fill="${cor}" stroke="${cor}" stroke-width="15" stroke-linejoin="round"/><path d="M50 32V55" stroke="#FFFDF5" stroke-width="10" stroke-linecap="round"/><circle cx="50" cy="72" r="5.800" fill="#FFFDF5"/></svg>`;
  return `<svg viewBox="0 0 100 100" width="${N(w)}" height="${N(h)}" preserveAspectRatio="none"><g fill="${cor}" stroke="${cor}">${f.sinal}</g></svg>`;
}

/* elementos: um só traço marinho, cor lisa, luz vindo da esquerda */
const T = '#1E2B4D', C = { cr: '#FFFDF5', r1: '#FFDCE8', r2: '#F79BBE', mg: '#D6246E', vi: '#9E1F55', a1: '#D8EEFC', a2: '#8FC4EE', a3: '#3F78C2', y1: '#FFF1B0', y2: '#FFD257', y3: '#F0AE1E', vm: '#E5383B', v1: '#C9F0DF', v2: '#2FA37C', ci: '#DDE1EC' };
const g = s => `<g fill="none" stroke="${T}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const F = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, S0 = 'stroke="none"';
const O = (x, y, r, c, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${m}/>`;
const estrela = (cx, cy, R, r, n = 5) => { let s = ''; for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r : R, t = -Math.PI / 2 + i * Math.PI / n; s += (i ? 'L' : 'M') + N(cx + q * Math.cos(t)) + ' ' + N(cy + q * Math.sin(t)); } return s + 'Z'; };
const ELEMENTOS = {
  certo: ['Certo', g(F('M22 12H78Q88 12 88 22V78Q88 88 78 88H22Q12 88 12 78V22Q12 12 22 12Z', C.v2) + F('M18 26Q18 18 26 18H50', 'none', 'stroke="#FFFDF5" stroke-opacity=".5"')) + `<path d="M30 52L44 66L71 35" fill="none" stroke="#FFFDF5" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`],
  alfinete: ['Alfinete', g(F('M44 60L22 90L18 88L36 54Z', C.ci) + F('M54 12L88 46Q80 52 72 48L62 58Q66 70 56 78L22 44Q30 34 42 38L52 28Q48 20 54 12Z', C.vm) + F('M58 22L68 32', 'none', 'stroke="#FFFDF5" stroke-opacity=".7"'))],
  link: ['Link', g(`<g transform="rotate(-45 50 50)">${F('M46 36H24A14 14 0 0 0 24 64H46A14 14 0 0 0 57 58H46Q44 56 46 56H24A6 6 0 0 1 24 44H46A6 6 0 0 1 52 50H60A14 14 0 0 0 46 36Z', C.a2)}${F('M54 64H76A14 14 0 0 0 76 36H54A14 14 0 0 0 43 42H54Q56 44 54 44H76A6 6 0 0 1 76 56H54A6 6 0 0 1 48 50H40A14 14 0 0 0 54 64Z', C.a1)}</g>`)],
  local: ['Local', g(`<ellipse cx="50" cy="88" rx="20" ry="5" fill="${C.r1}"/>` + F('M50 86Q20 56 20 38A30 30 0 0 1 80 38Q80 56 50 86Z', C.mg) + O(50, 38, 11, C.cr) + F('M30 36A20 20 0 0 1 42 20', 'none', 'stroke="#FFFDF5" stroke-opacity=".6"'))],
  calendario: ['Calendário', g(F('M18 20H82Q88 20 88 26V80Q88 88 80 88H20Q12 88 12 80V26Q12 20 18 20Z', C.cr) + F('M18 20H82Q88 20 88 26V40H12V26Q12 20 18 20Z', C.mg) + F('M32 11V27M68 11V27', 'none', 'stroke-width="5"')) + [0, 1, 2, 3].map(i => [0, 1, 2].map(j => `<rect x="${23 + i * 15}" y="${48 + j * 12}" width="9" height="8" rx="2" fill="${i === 2 && j === 1 ? C.mg : C.a2}"/>`).join('')).join('')],
  barras: ['Gráfico de barras', g(F('M20 54H36V86H20Z', C.r2) + F('M42 34H58V86H42Z', C.y2) + F('M64 14H80V86H64Z', C.a2) + F('M10 86H90', 'none'))],
  sobe: ['Gráfico subindo', g(F('M14 12H86Q90 12 90 16V84Q90 88 86 88H14Q10 88 10 84V16Q10 12 14 12Z', C.cr) + F('M10 70H90M10 50H90M10 30H90M37 12V88M63 12V88', 'none', `stroke="${C.ci}" stroke-width="2"`) + F('M14 12H86Q90 12 90 16V84Q90 88 86 88H14Q10 88 10 84V16Q10 12 14 12Z', 'none')) + `<path d="M20 72L40 54L54 62L78 30M62 28H80V46" fill="none" stroke="${C.v2}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/>`],
  desce: ['Gráfico descendo', g(F('M14 12H86Q90 12 90 16V84Q90 88 86 88H14Q10 88 10 84V16Q10 12 14 12Z', C.cr) + F('M10 70H90M10 50H90M10 30H90M37 12V88M63 12V88', 'none', `stroke="${C.ci}" stroke-width="2"`) + F('M14 12H86Q90 12 90 16V84Q90 88 86 88H14Q10 88 10 84V16Q10 12 14 12Z', 'none')) + `<path d="M20 28L40 46L54 38L78 70M80 54V72H62" fill="none" stroke="${C.vm}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/>`],
  lupa: ['Lupa', g(F('M60 66L66 60L88 82Q90 88 86 90Q82 92 78 88Z', C.mg) + O(42, 42, 30, C.cr) + O(42, 42, 22, C.a1) + F('M28 40A14 14 0 0 1 40 27', 'none', 'stroke="#FFFDF5" stroke-width="5"'))],
  coracao: ['Coração', g(F('M50 86C10 58 8 40 12 28C18 10 42 10 50 28C58 10 82 10 88 28C92 40 90 58 50 86Z', C.vm) + F('M22 36Q22 24 33 22', 'none', 'stroke="#FFFDF5" stroke-width="5" stroke-opacity=".75"'))],
  davi: ['Estrela de Davi', g(F('M50 8L86 71H14Z', 'none', `stroke-width="13"`) + F('M50 92L14 29H86Z', 'none', `stroke-width="13"`)) + `<g fill="none" stroke="${C.a3}" stroke-width="7" stroke-linejoin="round"><path d="M50 8L86 71H14Z"/><path d="M50 92L14 29H86Z"/></g>`],
  sos: ['SOS', g(F('M20 18H80Q92 18 92 30V70Q92 82 80 82H20Q8 82 8 70V30Q8 18 20 18Z', C.vm)) + `<g fill="none" stroke="#FFFDF5" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"><path d="M32 40Q30 36 25 36Q18 36 18 42Q18 48 25 50Q33 52 33 58Q33 65 25 65Q18 65 17 59"/><rect x="41" y="36" width="18" height="29" rx="9"/><path d="M82 40Q80 36 75 36Q68 36 68 42Q68 48 75 50Q83 52 83 58Q83 65 75 65Q68 65 67 59"/></g>`],
  surpresa: ['Exclamação e interrogação', `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${T}" stroke-width="19"><path d="M28 18V58M28 82v.1M54 32C54 10 86 12 84 34C82 48 69 46 69 60M69 82v.1"/></g><g stroke="${C.vm}" stroke-width="12"><path d="M28 18V58M28 82v.1"/></g><g stroke="${C.y2}" stroke-width="12"><path d="M54 32C54 10 86 12 84 34C82 48 69 46 69 60M69 82v.1"/></g></g>`],
  balanca: ['Balança', g(F('M46 20H54V80H46Z', C.y2) + F('M30 80H70Q74 80 74 88H26Q26 80 30 80Z', C.y3) + F('M14 28Q32 22 50 26Q68 22 86 28', 'none', 'stroke-width="4"') + O(50, 17, 6, C.y2) + F('M20 28L8 58M20 28L32 58M80 28L68 58M80 28L92 58', 'none', 'stroke-width="2.400"') + F('M5 58H35Q34 71 20 71Q6 71 5 58Z', C.r2) + F('M65 58H95Q94 71 80 71Q66 71 65 58Z', C.r2))],
  sirene: ['Sirene', g(F('M26 70V50A24 24 0 0 1 74 50V70Z', C.vm) + F('M18 70H82Q86 70 86 76V86H14V76Q14 70 18 70Z', C.a3) + F('M36 54A14 14 0 0 1 48 38', 'none', 'stroke="#FFFDF5" stroke-width="5" stroke-opacity=".8"') + F('M50 8V16M19 20L25 27M81 20L75 27M6 46H14M86 46H94', 'none', `stroke="${C.y3}" stroke-width="5"`))],
  alvo: ['Alvo', g(O(46, 54, 36, C.vm) + O(46, 54, 25, C.cr) + O(46, 54, 14, C.vm)) + O(46, 54, 4.5, C.cr) + g(F('M46 54L76 24', 'none', 'stroke-width="4"') + F('M72 28L74 14L86 6L87 14L95 15L87 27Z', C.a2))],
  estrela: ['Estrela', g(F(estrela(50, 53, 43, 20), C.y2) + F('M38 42L46 38L50 28', 'none', 'stroke="#FFFDF5" stroke-width="4.500"'))],
  microscopio: ['Microscópio', g(F('M18 82H82V90H18Z', C.a3) + F('M58 34Q82 40 78 62Q76 76 62 82H46V74H56Q68 70 69 58Q69 46 54 44Z', C.a2) + `<g transform="rotate(-24 46 38)">${F('M37 20H55V54H37Z', C.cr) + F('M40 8H52V20H40Z', C.mg) + F('M41 54H51V63H41Z', C.y2)}</g>` + F('M28 70H60', 'none', 'stroke-width="6"'))],
  terco: ['Terço', (() => { let s = `<path d="M50 60C16 52 12 12 50 10C88 12 84 52 50 60V70" fill="none" stroke="${T}" stroke-width="2.200"/>`; const p = [[50, 10], [35, 13.500], [25, 23], [22.500, 35.500], [28, 47], [38, 55], [65, 13.500], [75, 23], [77.500, 35.500], [72, 47], [62, 55]]; s += p.map((q, i) => O(q[0], q[1], 5.6, i % 2 ? C.a2 : C.r2, `stroke="${T}" stroke-width="2.600"`)).join(''); return s + O(50, 61, 5, C.y2, `stroke="${T}" stroke-width="2.600"`) + g(F('M46.500 69H53.500V75H60V82H53.500V95H46.500V82H40V75H46.500Z', C.y2, 'stroke-width="2.600"')); })()],
  caneta: ['Caneta', g(`<g transform="rotate(45 50 50)">${F('M42 18H58V70L50 92L42 70Z', C.a1) + F('M42 70H58L50 92Z', C.cr) + F('M42 18V12Q42 6 50 6Q58 6 58 12V18Z', C.a3) + F('M58 20H65V46', 'none') + F('M42 58H58', 'none') + F('M47.500 86L50 92L52.500 86Z', T)}</g>`)],
  lapis: ['Lápis', g(`<g transform="rotate(45 50 50)">${F('M40 22H60V70H40Z', C.y2) + F('M46.500 22V70M53.500 22V70', 'none', 'stroke-width="2"') + F('M40 70H60L50 94Z', C.cr) + F('M40 22V12Q40 5 50 5Q60 5 60 12V22Z', C.r2) + F('M40 15H60V24H40Z', C.ci) + F('M46.500 85.500L50 94L53.500 85.500Z', T)}</g>`)],
  marcador: ['Marca-texto', g(`<g transform="rotate(45 50 50)">${F('M37 8H63V56H37Z', C.r2) + F('M37 56H63L58 70H42Z', T) + F('M43 70H57V80L43 88Z', C.mg) + F('M43 14V48', 'none', 'stroke="#FFFDF5" stroke-width="4.500" stroke-opacity=".8"')}</g>`)],
  maca: ['Livro e maçã', g(F('M20 62H88V88H20Q10 88 10 75Q10 62 20 62Z', C.a3) + F('M88 67H24Q17 67 17 75Q17 83 24 83H88Z', C.cr) + F('M58 83V94L63 90L68 94V83Z', C.y2) + F('M52 28C44 20 30 24 30 40C30 52 40 62 46 62Q52 59 58 62C64 62 74 52 74 40C74 24 60 20 52 28Z', C.vm) + F('M52 28Q51 18 57 12', 'none') + F('M58 18Q66 10 74 15Q68 23 58 18Z', C.v2) + F('M38 40Q38 33 44 32', 'none', 'stroke="#FFFDF5" stroke-opacity=".75"'))],
  livro: ['Livro', g(F('M26 8H82V76H26Q18 76 18 84V16Q18 8 26 8Z', C.vi) + F('M82 76V92H26Q18 92 18 84Q18 76 26 76Z', C.cr) + F('M28 8V76', 'none') + F('M42 22H70V38H42Z', C.y1) + F('M54 84V98L60 93L66 98V84Z', C.y2))],
  aberto: ['Livro aberto', g(F('M8 24V82H46Q50 88 54 82H92V24Z', C.a3) + F('M50 28Q34 14 14 18V74Q36 70 50 82Z', C.cr) + F('M50 28Q66 14 86 18V74Q64 70 50 82Z', C.cr) + F('M22 32Q34 31 42 36M22 44Q34 43 42 48M22 56Q34 55 42 60M78 32Q66 31 58 36M78 44Q66 43 58 48M78 56Q66 55 58 60', 'none', `stroke="${C.a2}"`) + F('M68 74V96L74 91L80 96V73', C.mg))],
  tarefas: ['Prancheta', g(F('M22 14H78Q84 14 84 20V88Q84 94 78 94H22Q16 94 16 88V20Q16 14 22 14Z', C.mg) + F('M25 24H75V85H25Z', C.cr) + F('M36 10H43Q44 4 50 4Q56 4 57 10H64V24H36Z', C.y2) + F('M33 40L37 44L43 36M33 57L37 61L43 53', 'none', `stroke="${C.v2}"`) + F('M50 41H67M50 58H67M34 74H67', 'none', `stroke="${C.a3}"`))],
  caderno: ['Caderno', g(F('M78 20H90V34H78ZM78 40H90V54H78Z', C.y2) + F('M78 60H90V74H78Z', C.r2) + F('M26 8H74Q80 8 80 14V86Q80 92 74 92H26Q20 92 20 86V14Q20 8 26 8Z', C.a2) + F('M42 24H68V38H42Z', C.cr) + F('M34 8V92', 'none') + F('M12 20H26M12 35H26M12 50H26M12 65H26M12 80H26', 'none', 'stroke-width="4"'))],
  analise: ['Folha com lupa', g(F('M30 6H66L80 20V72H30Z', C.a1) + F('M18 18H54L68 32V92H18Z', C.cr) + F('M54 18V32H68', C.r1) + F('M27 42H56M27 53H46M27 64H42M27 75H42', 'none', `stroke="${C.a3}"`) + F('M74 78L80 72L94 86Q95 92 90 93Z', C.mg) + O(66, 66, 15, C.y1) + F('M58 65A9 9 0 0 1 65 57', 'none', 'stroke="#FFFDF5" stroke-width="3.600"'))],
  capelo: ['Capelo', g(F('M24 46V68Q50 84 76 68V46Z', C.a3) + F('M50 18L96 40L50 62L4 40Z', C.mg) + F('M50 40L86 46V66', 'none') + F('M82 66H90L92 80H80Z', C.y2) + O(50, 40, 3.200, C.y2))],
  medalha: ['Medalha', g(F('M32 58L22 92L36 86L44 96L52 64Z', C.mg) + F('M68 58L78 92L64 86L56 96L48 64Z', C.mg) + F(estrela(50, 40, 36, 29, 12), C.y2) + O(50, 40, 21, C.vm) + F(estrela(50, 41, 13, 6), C.y1, 'stroke-width="2.400"'))],
  diploma: ['Certificado', g(F('M8 16H92V72H8Z', C.a3) + F('M16 24H84V64H16Z', C.cr) + F('M34 35H66M28 45H72M28 54H54', 'none', `stroke="${C.a2}"`) + F('M66 70L62 94L72 88L82 94L78 70Z', C.mg) + O(72, 64, 12, C.y2) + O(72, 64, 4.500, C.cr, 'stroke-width="2.400"'))],
  martelo: ['Martelo de juiz', g(F('M50 80H92V92H50Z', C.vi) + F('M55 71H87V80H55Z', C.r2) + `<g transform="rotate(-45 42 38)">${F('M37 48H47V96Q42 101 37 96Z', C.y2) + F('M20 24H64V50H20Z', C.mg) + F('M13 20H24V54H13Z', C.vi) + F('M60 20H71V54H60Z', C.vi) + F('M30 31H54', 'none', 'stroke="#FFFDF5" stroke-width="4" stroke-opacity=".7"')}</g>`)]
};
const ORDEM_SINAIS = ['certo', 'alfinete', 'link', 'local', 'calendario', 'barras', 'sobe', 'desce', 'lupa', 'coracao', 'davi', 'sos', 'surpresa', 'balanca', 'sirene', 'alvo', 'estrela', 'microscopio', 'terco'];
const ORDEM_ESTUDO = ['martelo', 'livro', 'aberto', 'maca', 'caneta', 'lapis', 'marcador', 'tarefas', 'caderno', 'analise', 'capelo', 'medalha', 'diploma'];
const elementoSVG = (k, w = 100, h = 100) => `<svg viewBox="0 0 100 100" width="${N(w)}" height="${N(h)}" preserveAspectRatio="none" overflow="visible">${ELEMENTOS[k][1]}</svg>`;

/* pontas do traço: desenhadas na direção da linha, para a seta sair sempre reta */
const PONTAS = { cheia: 'Cheia', aberta: 'Aberta', fina: 'Fina', bola: 'Bolinha', barra: 'Barra', losango: 'Losango' };
function tracoSVG(a, ox = 0, oy = 0) {
  let { x1, y1, x2, y2, esp: e, cor } = a; x1 -= ox; x2 -= ox; y1 -= oy; y2 -= oy;
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, t = Math.min(6 + e * 2.6, Math.max(4, L * .45));
  const P = (x, y, s, i, j) => `${N(x + s * (ux * i) - uy * j)} ${N(y + s * (uy * i) + ux * j)}`;
  const corte = { cheia: t * .8, aberta: e * .6, fina: t * .9, bola: t * .4, barra: 0, losango: t * .8 }[a.ponta] || 0;
  const cab = (x, y, s) => { const q = (i, j) => P(x, y, s, -i, j);
    if (a.ponta === 'aberta') return `<path d="M${q(t, t * .62)}L${q(e * .5, 0)}L${q(t, -t * .62)}" fill="none" stroke="${cor}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (a.ponta === 'fina') return `<path d="M${q(0, 0)}L${q(t * 1.35, t * .5)}L${q(t * .95, 0)}L${q(t * 1.35, -t * .5)}Z" fill="${cor}"/>`;
    if (a.ponta === 'bola') return `<circle cx="${q(t * .45, 0).split(' ')[0]}" cy="${q(t * .45, 0).split(' ')[1]}" r="${N(t * .45)}" fill="${cor}"/>`;
    if (a.ponta === 'barra') return `<path d="M${q(e / 2, t * .6)}L${q(e / 2, -t * .6)}" stroke="${cor}" stroke-width="${e}" stroke-linecap="round"/>`;
    if (a.ponta === 'losango') return `<path d="M${q(0, 0)}L${q(t * .55, t * .45)}L${q(t * 1.1, 0)}L${q(t * .55, -t * .45)}Z" fill="${cor}"/>`;
    return `<path d="M${q(0, 0)}L${q(t, t * .56)}L${q(t, -t * .56)}Z" fill="${cor}" stroke="${cor}" stroke-width="${N(e * .3)}" stroke-linejoin="round"/>`; };
  const c1 = a.ini ? corte : 0, c2 = a.fim ? corte : 0;
  const tr = a.estilo === 'trac' ? `stroke-dasharray="${N(e * 3 + 3)} ${N(e * 2 + 3)}"` : a.estilo === 'pont' ? `stroke-dasharray="0.1 ${N(e * 2.4 + 1)}"` : '';
  return `<path d="M${N(x1 + ux * c1)} ${N(y1 + uy * c1)}L${N(x2 - ux * c2)} ${N(y2 - uy * c2)}" fill="none" stroke="${cor}" stroke-width="${e}" stroke-linecap="${a.estilo === 'trac' ? 'butt' : 'round'}" ${tr}/>` + (a.ini ? cab(x1, y1, -1) : '') + (a.fim ? cab(x2, y2, 1) : '');
}
/* ícones do comentário */
const NOTAS = {
  balao: ['Balão', c => `<path d="M4 3H22Q25 3 25 6V17Q25 20 22 20H13L7 25.500V20H4Q1 20 1 17V6Q1 3 4 3Z" fill="${c}" stroke="${T}" stroke-width="1.600" stroke-linejoin="round"/><path d="M6.500 8.500H19.500M6.500 13H15.500" stroke="${T}" stroke-width="1.700" stroke-linecap="round"/>`],
  folha: ['Folhinha', c => `<path d="M2 2H24V17L17 24H2Z" fill="${c}" stroke="${T}" stroke-width="1.600" stroke-linejoin="round"/><path d="M24 17H17V24Z" fill="#FFFDF5" stroke="${T}" stroke-width="1.600" stroke-linejoin="round"/><path d="M6.500 8H19.500M6.500 12.500H16" stroke="${T}" stroke-width="1.700" stroke-linecap="round"/>`],
  bandeira: ['Bandeirinha', c => `<path d="M5 2V25" stroke="${T}" stroke-width="2.200" stroke-linecap="round"/><path d="M5 3H23L18 9.500L23 16H5Z" fill="${c}" stroke="${T}" stroke-width="1.600" stroke-linejoin="round"/>`]
};
