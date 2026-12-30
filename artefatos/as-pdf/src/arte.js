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

/* céu da biblioteca: o mesmo da página de senha, inteiro. Cobre a faixa, a lateral e o alto do Início, sem emenda */
function ceuInteiro(W, H, ev) {
  const mob = W < 760, livre = (x, y, m = 9) => !ev.some(r => x > r.l - m && x < r.r + m && y > r.t - m && y < r.b + m); let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, T = Math.min(H, mob ? 460 : 620);
  const est = (x, y, sz, c, o = 1) => livre(x, y, 13) ? `<path opacity="${o}" transform="translate(${x - sz / 2} ${y - sz / 2}) scale(${sz / 24})" d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" fill="${c}"/>` : '';
  const anel = (x, y, r, o, d = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="1.1"${d && ` stroke-dasharray="${d}"`}/>`, astro = (x, y, r, c) => livre(x, y, 14) ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>` : '';
  let o = ''; const ax = mob ? 0 : 108, ay = mob ? T : H - 60, bx = W * (mob ? .9 : .84), by = mob ? 10 : 40, p = mob ? 46 : 64;
  for (let k = 1; k < (mob ? 5 : 8); k++) o += anel(ax, ay, p * k + 26, k % 2 ? .13 : .08, k === 3 ? '2 8' : ''); for (let k = 1; k < 7; k++) o += anel(bx, by, p * k + 34, k % 2 ? .13 : .08, k === 4 ? '2 8' : '');
  o += `<defs><linearGradient id="lorb" x1="0" x2="1"><stop offset="0" stop-color="#F08CB8"/><stop offset="1" stop-color="#A9B8EE"/></linearGradient></defs><ellipse cx="${W * (mob ? .5 : .6)}" cy="${T * .42}" rx="${W * (mob ? .7 : .34)}" ry="${T * .52}" fill="none" stroke="url(#lorb)" stroke-opacity=".34" stroke-width="1.2"/>`;
  for (let i = 0, n = Math.round(W * T / (mob ? 4200 : 5600)); i < n; i++) { const x = rnd() * W, y = rnd() * T, g = rnd(), a = (.28 + rnd() * .5).toFixed(2); if (livre(x, y)) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${g < .85 ? (.8 + g * .6).toFixed(2) : 1.8}" fill="#fff" opacity="${a}"/>`; }
  if (!mob) for (let i = 0; i < Math.min(30, (H - T) / 9); i++) { const x = rnd() * 216, y = T + rnd() * (H - T); if (H > T && livre(x, y)) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.1" fill="#fff" opacity="${(.3 + rnd() * .45).toFixed(2)}"/>`; }
  o += est(W * .36, 30, 15, '#F7A8C8') + est(W * .52, 62, 10, '#BFA8F0') + est(W * .6, 24, 9, '#fff', .9) + est(W * .43, 136, 11, '#C9CFEA', .8) + est(W * .66, 150, 14, '#F7A8C8') + astro(W * .47, 86, 3.6, '#F08CB8') + astro(W * .57, 128, 3, '#BFA8F0');
  if (!mob) o += est(64, H - 150, 15, '#F7A8C8') + est(168, H - 214, 10, '#BFA8F0') + est(142, H - 78, 9, '#fff', .8) + astro(108 + p * 2 + 26 > 216 ? 40 : 60, H - 236, 3.6, '#8FD6C6') + astro(178, H - 128, 3.2, '#F2A79B');
  return o;
}
function ceuCasa() {
  const c = $('#casa'), g = $('#ceucasa'); let ult = ''; const des = () => { const b = c.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height); if (!W) return; const ev = [$('#logocasa'), $('#lbusca'), $('#nav').firstChild && !celular() ? { getBoundingClientRect: () => { const a = $('#nav .nv').getBoundingClientRect(), z = $('#nav .nv:last-child').getBoundingClientRect(); return { left: a.left, right: a.right, top: a.top, bottom: z.bottom }; } } : null, $('.ola'), ].filter(Boolean).map(e => { const r = e.getBoundingClientRect(); return { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top }; }), k = JSON.stringify([W, H, !!$('.ola')]); if (k === ult) return; ult = k; g.setAttribute('viewBox', `0 0 ${W} ${H}`); g.innerHTML = ceuInteiro(W, H, ev); };
  new ResizeObserver(des).observe(c); des(); return des;
}
