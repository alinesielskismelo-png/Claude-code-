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

/* faixa da página inicial: o mesmo céu da página de senha */
function ceuCasa() {
  const c = $('#faixa'), g = $('#ceucasa'), des = () => { const b = c.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height); if (!W) return; const q = e => { const r = e.getBoundingClientRect(); return { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top }; }; g.setAttribute('viewBox', `0 0 ${W} ${H}`); g.innerHTML = ceuRodape(W, Math.max(150, H), [$('#logocasa'), $('#lbusca')].map(q), H); };
  new ResizeObserver(des).observe(c); des(); return des;
}
