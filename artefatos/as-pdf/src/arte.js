/* céu da faixa do topo: o mesmo desenho do rodapé da página de senha do site (ceuRodape), na escala de lá; a faixa é uma janela sobre ele.
   Desvia do que está escrito, como lá. Em volta da folha o marinho é liso */
function ceuRodape(W, H, ev, corte = -9) {
  const livre = (x, y, m = 8) => !ev.some(r => x > r.l - m && x < r.r + m && y > r.t - m && y < r.b + m), mob = W < 600; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const star = (x, y, sz, c, o) => livre(x, y, 12) ? `<path opacity="${o}" transform="translate(${x - sz / 2} ${y - sz / 2}) scale(${sz / 24})" d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" fill="${c}"/>` : '';
  let st = '', ar = '', ar2 = ''; const cx = mob ? W * 1.02 : W * .97, cy = H + (mob ? 40 : 60), bx = mob ? -30 : W * .02, by = mob ? -20 : -40;
  for (let i = 0; i < (mob ? 45 : 110); i++) { const x = rnd() * W, y = rnd() * H, r = rnd() < .85 ? .9 + rnd() * .6 : 1.6 + rnd() * .6, o = (.18 + rnd() * .5).toFixed(2); if (livre(x, y) && Math.abs(y - corte) > 4) st += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o}"/>`; }
  for (let k = 0; k < (mob ? 5 : 7); k++) ar += `<circle cx="${cx}" cy="${cy}" r="${(mob ? 90 : 150) + k * (mob ? 46 : 70)}" fill="none" stroke="rgba(255,255,255,${k % 2 ? .07 : .13})" stroke-width="1.1"${k == 2 ? ' stroke-dasharray="2 8"' : ''}/>`;
  for (let k = 0; k < 4; k++) ar2 += `<circle cx="${bx}" cy="${by}" r="${(mob ? 70 : 110) + k * (mob ? 40 : 60)}" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1"/>`;
  return ar2 + ar + st + (mob ? star(W * .88, H * .05, 11, '#F7A8C8', .75) + star(W * .08, H * .6, 9, '#C9CFEA', .6) : star(W * .47, H * .16, 15, '#F7A8C8', 1) + star(W * .36, H * .11, 10, '#BFA8F0', 1) + star(W * .535, H * .25, 9, '#fff', .9) + star(W * .93, H * .2, 10, '#C9CFEA', .6) + star(W * .035, H * .62, 9, '#BFA8F0', .6) + star(W * .62, H * .9, 8, '#fff', .45));
}
function ceu() {
  const c = $('#cima'), g = $('#ceu'), H = 150, Y = 0; let ult = '';
  const des = () => { const b = c.getBoundingClientRect(), W = Math.round(b.width); if (!W) return;
    const ev = [...c.children].filter(e => e !== g && !e.classList.contains('vao')).map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => ({ l: r.left - b.left, r: r.right - b.left, t: r.top - b.top + Y, b: r.bottom - b.top + Y })), k = W + JSON.stringify(ev.map(r => [r.l | 0, r.r | 0])); if (k === ult) return; ult = k;
    g.setAttribute('viewBox', `0 ${Y} ${W} ${b.height}`); g.innerHTML = ceuRodape(W, H, ev, b.height); };
  const ro = new ResizeObserver(des); ro.observe(c); ro.observe($('#abas')); ro.observe($('.vao')); des();
}

/* três faixas para a página inicial, todas com as estrelas e os arcos da página de senha */
const _estrela = (x, y, sz, c, o = 1) => `<path opacity="${o}" transform="translate(${x - sz / 2} ${y - sz / 2}) scale(${sz / 24})" d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" fill="${c}"/>`;
function poeira(W, H, ev, n, semente = 23) { let s = semente, o = ''; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, t = r() < .85 ? .9 + r() * .6 : 1.6 + r() * .6, a = .2 + r() * .5; if (!ev.some(e => x > e.l - 8 && x < e.r + 8 && y > e.t - 8 && y < e.b + 8)) o += `<circle cx="${N(x)}" cy="${N(y)}" r="${N(t)}" fill="#fff" opacity="${N(a)}"/>`; } return o; }
const FAIXAS = {
  1: (W, H, ev) => ceuRodape(W, Math.max(150, H), ev, H),
  /* 2: a logo no centro de um sistema de órbitas */
  2: (W, H, ev, L) => { const x = L.l + (L.r - L.l) / 2, y = L.t + (L.b - L.t) / 2, p = W < 600 ? .62 : 1; let s = ''; [150, 212, 280, 354, 434, 520, 612].forEach((r, i) => s += `<ellipse cx="${N(x)}" cy="${N(y)}" rx="${N(r * p * 1.2)}" ry="${N(r * p * .5)}" fill="none" stroke="#fff" stroke-opacity="${i % 2 ? .13 : .22}" stroke-width="1.1"${i === 3 ? ' stroke-dasharray="2 8"' : ''}/>`);
    const em = (r, g) => [x + r * p * 1.2 * Math.cos(g), y + r * p * .5 * Math.sin(g)], pl = (r, g, t, c) => { const [a, b] = em(r, g); return `<circle cx="${N(a)}" cy="${N(b)}" r="${t}" fill="${c}"/>`; }, es = (r, g, t, c) => { const [a, b] = em(r, g); return _estrela(a, b, t, c); };
    return s + poeira(W, H, ev, W < 600 ? 40 : 100) + pl(212, .35, 4.5, '#F7A8C8') + es(280, Math.PI + .28, 17, '#F7A8C8') + pl(354, Math.PI - .3, 3.5, '#C9CFEA') + es(434, -.24, 14, '#EEE6DB') + es(520, Math.PI + .1, 11, '#BFA8F0') + pl(612, .12, 3, '#EEE6DB'); },
  /* 3: um rio de estrelas atravessa a faixa, com névoa rosa e lilás bem baixa por trás */
  3: (W, H, ev) => { let k = 31; const m = W < 600, r = () => (k = k * 16807 % 2147483647) / 2147483647, g = () => (r() + r() + r() + r() - 2) / 2, yc = x => H * (1.12 - 1.18 * x / W) + Math.sin(x / W * 6) * H * .16; let s = `<defs>${[['a', '#D6246E', m ? .2 : .42], ['b', '#8455C4', m ? .4 : .58], ['c', '#5C7BE0', m ? .4 : .5]].map(([i, c, o]) => `<radialGradient id="nev${i}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".55" stop-color="${c}" stop-opacity="${o * .32}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>`;
    [[.2, 'c'], [.36, 'b'], [.52, 'a'], [.68, 'b'], [.82, 'a'], [.97, 'c']].forEach(([x, i], n) => s += `<ellipse cx="${N(W * x)}" cy="${N(yc(W * x))}" rx="${N(W * (m ? .3 : .19))}" ry="${N(H * (n % 2 ? .6 : .46))}" transform="rotate(${N(-Math.atan2(H * 1.1, W) * 57)} ${N(W * x)} ${N(yc(W * x))})" fill="url(#nev${i})"/>`);
    for (let n = 0; n < (m ? 150 : 520); n++) { const x = r() * W, y = yc(x) + g() * H * .62, t = r() < .9 ? .5 + r() * .8 : 1.3 + r() * .7; if (y > 0 && y < H && !ev.some(e => x > e.l - 8 && x < e.r + 8 && y > e.t - 6 && y < e.b + 6)) s += `<circle cx="${N(x)}" cy="${N(y)}" r="${N(t)}" fill="${['#fff', '#fff', '#F7C9DC', '#D9CCF5'][n % 4]}" opacity="${N(.3 + r() * .6)}"/>`; }
    return s + poeira(W, H, ev, m ? 20 : 50) + [[.44, 15, '#F7A8C8'], [.6, 19, '#EEE6DB'], [.71, 11, '#BFA8F0']].map(([x, t, c]) => ev.some(e => W * x > e.l - 14 && W * x < e.r + 14) ? '' : _estrela(W * x, lim(yc(W * x), 16, H - 16), t, c)).join(''); }
};
function ceuCasa() {
  const c = $('#faixa'), g = $('#ceucasa'), des = () => { const b = c.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height); if (!W) return; const q = e => { const r = e.getBoundingClientRect(); return { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top }; }; g.setAttribute('viewBox', `0 0 ${W} ${H}`); g.innerHTML = FAIXAS[$('#casa').dataset.faixa](W, H, [$('#logocasa'), $('#lbusca')].map(q), q($('#logocasa'))); };
  new ResizeObserver(des).observe(c); new MutationObserver(des).observe($('#casa'), { attributeFilter: ['data-faixa'] }); des(); return des;
}
