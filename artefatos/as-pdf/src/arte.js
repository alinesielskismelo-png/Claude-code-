/* a capa da estante: uma folha de estudo com as próprias peças do leitor */
function arteCapa() {
  const l = (x, y, w, c = '#C9D0E4') => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="${c}"/>`, e = (k, x, y, t, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g})"><svg x="${-t / 2}" y="${-t / 2}" width="${t}" height="${t}" viewBox="0 0 100 100" overflow="visible">${ELEMENTOS[k][1]}</svg></g>`;
  const post = (k, c, x, y, w, h, g) => `<g transform="translate(${x} ${y}) rotate(${g})">${PECAS[k].d(w, h, PASTEL[c], 17, 'capa' + c)}</g>`;
  return `<svg viewBox="0 0 560 300" overflow="visible"><g transform="translate(150 22)"><rect x="9" y="9" width="250" height="330" rx="4" fill="#0F1836"/><rect width="250" height="330" rx="4" fill="#FFFDF5"/>${l(28, 30, 120, '#1E2B4D')}
  <rect x="25" y="54" width="198" height="16" rx="3" fill="#FFE45E"/>${l(28, 59, 192, '#6E7796')}${l(28, 81, 194)}${l(28, 103, 176)}<rect x="25" y="120" width="126" height="16" rx="3" fill="#FFB8D2"/>${l(28, 125, 120, '#6E7796')}${l(156, 125, 64)}${l(28, 147, 190)}${l(28, 169, 150)}<path d="M28 181H178" stroke="#E0202B" stroke-width="3"/>${l(28, 197, 188)}<rect x="25" y="214" width="172" height="16" rx="3" fill="#A9D8FF"/>${l(28, 219, 166, '#6E7796')}${l(28, 241, 192)}${l(28, 263, 120)}</g>
  ${post('fitas', 'rosa', 352, 34, 126, 112, 4)}${post('pautado', 'amarelo', 40, 120, 118, 124, -5)}${post('t-washi', 'azul', 352, 196, 150, 24, -4)}${e('balanca', 416, 90, 66, 4)}${e('martelo', 498, 200, 84, 8)}${e('alfinete', 160, 44, 52, -8)}${e('estrela', 522, 78, 44, 12)}${e('lupa', 60, 74, 58, -8)}${e('marcador', 330, 262, 78, 6)}</svg>`;
}

/* céu: pontinhos, estrelas de quatro pontas e órbitas finas, parado atrás das folhas */
function ceu() {
  let n = 7; const r = () => (n = n * 16807 % 2147483647) / 2147483647, W = 460, H = 420; let s = '';
  for (let i = 0; i < 46; i++) { const g = r(); s += `<circle cx="${N(6 + r() * (W - 12))}" cy="${N(6 + r() * (H - 12))}" r="${N(g > .86 ? 1.5 : g > .5 ? 1 : .7)}" fill="${g > .78 ? '#FFC4D8' : '#E9ECF8'}" fill-opacity="${N(.3 + r() * .5)}"/>`; }
  const br = (x, y, t, c, o) => `<path d="M${x} ${y - t}Q${x + t * .12} ${y - t * .12} ${x + t} ${y}Q${x + t * .12} ${y + t * .12} ${x} ${y + t}Q${x - t * .12} ${y + t * .12} ${x - t} ${y}Q${x - t * .12} ${y - t * .12} ${x} ${y - t}Z" fill="${c}" fill-opacity="${o}"/>`;
  const u = (w, h, m, d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${m}>${d}</svg>`)}")`;
  const o = [[0, 90, [120, 230, 360]], [1440, 760, [150, 270, 410, 560]]].map(([x, y, l]) => l.map(q => `<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#AEBBEA" stroke-opacity=".2" stroke-width="1.200"/>`).join('')).join('');
  const e = document.documentElement.style, R = '#FFB8D2', B = '#FFFDF5';
  e.setProperty('--estrelas', u(W, H, '', s)); e.setProperty('--orbitas', u(1440, 860, 'preserveAspectRatio="xMidYMid slice"', o + br(330, 190, 9, R, .9) + br(1090, 300, 7, B, .85) + br(420, 640, 7, B, .85) + br(1010, 700, 10, R, .9) + br(720, 90, 6, B, .8)));
  /* brilhos no meio das margens, onde a folha não corta */
  e.setProperty('--brilhoE', u(38, 460, '', br(19, 70, 7.5, R, .95) + br(16, 236, 5, B, .9) + br(22, 372, 6, R, .85))); e.setProperty('--brilhoD', u(38, 520, '', br(20, 140, 6, B, .9) + br(18, 318, 7.5, R, .95) + br(21, 450, 4.5, B, .85))); e.setProperty('--brilhoT', u(190, 52, '', br(44, 18, 5, B, .85) + br(112, 34, 7, R, .95) + br(166, 14, 4, R, .8)));
}
