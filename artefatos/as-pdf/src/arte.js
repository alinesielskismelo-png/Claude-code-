/* CÉU ESTELAR: cópia fiel do topo da página de senha do site (app/login/ceu.ts, fundoTopo): mesmos arcos, órbita, planetas, brilhos,
   estrelinhas, cores, espessuras e sorteio. Pedido da dona: não reinventar nem alterar. Só o marinho do fundo é o tom que ela escolheu aqui.
   yb = altura da faixa de lá; abaixo dela (lateral) seguem as mesmas estrelinhas. Só some o ponto que cairia em cima de um texto */
function ceuLogin(W, yb, H, ev = [], mais = 0) {
  const mob = W < 600, livre = (x, y, m = 7) => !ev.some(r => x > r.l - m && x < r.r + m && y > r.t - m && y < r.b + m); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const star = (x, y, sz, c) => livre(x, y, sz / 2) ? `<path transform="translate(${x - sz / 2} ${y - sz / 2}) scale(${sz / 24})" d="M12 2c.6 4.8 2.2 6.9 7 7.6v.8c-4.8.7-6.4 2.8-7 7.6h-.8c-.6-4.8-2.2-6.9-7-7.6v-.8c4.8-.7 6.4-2.8 7-7.6Z" fill="${c}"/>` : '', bola = (x, y, r, c) => livre(x, y, r) ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>` : '';
  let st = '', ar = '', ar2 = ''; const n = mob ? 50 : 120, campo = (n, y0, h) => { for (let i = 0; i < n; i++) { const x = rnd() * W, y = y0 + rnd() * h, r = rnd() < .85 ? .9 + rnd() * .6 : 1.6 + rnd() * .6, o = (.18 + rnd() * .5).toFixed(2); if (livre(x, y)) st += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o}"/>`; } };
  campo(n, 0, yb * .95); if (H > yb) campo(Math.round(n * (H - yb) / (yb * .95)), yb * .95, H - yb * .95);
  /* 30/12: ela pediu o Início "um tiquinho mais estreladinho": as de sempre ficam onde estão e entram mais algumas iguais, só no alto */
  let br = ''; if (mais) { seed = 23; campo(mob ? 22 : 64, 0, yb * 1.02); br = mob ? star(W * .9, yb * .3, 9, '#F7A8C8') + star(W * .42, yb * .2, 8, '#C9CFEA') : star(W * .4, yb * .13, 13, '#F7A8C8') + star(W * .53, yb * .38, 10, '#C9CFEA') + star(W * .7, yb * .1, 9, '#BFA8F0') + star(W * .46, yb * .5, 9, '#fff') + star(W * .985, yb * .4, 10, '#F7A8C8'); }
  const cxA = W * (mob ? .9 : .84), cyA = mob ? -30 : -60, cxB = W * (mob ? .05 : .09), cyB = yb;
  for (let k = 0; k < (mob ? 6 : 8); k++) ar += `<circle cx="${cxA}" cy="${cyA}" r="${(mob ? 80 : 130) + k * (mob ? 44 : 64)}" fill="none" stroke="rgba(255,255,255,${k % 2 ? .07 : .13})" stroke-width="1.2"${k == 3 ? ' stroke-dasharray="2 8"' : ''}/>`;
  for (let k = 0; k < 5; k++) ar2 += `<circle cx="${cxB}" cy="${cyB}" r="${(mob ? 60 : 90) + k * (mob ? 38 : 58)}" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="1.1"/>`;
  const ox = W / 2, oy = yb * (mob ? .62 : .55), orx = W * (mob ? .62 : .4), ory = yb * (mob ? .5 : .62), a1 = mob ? -2.05 : -2.5, a2 = -.55, id = 'go' + (ceuLogin.n = (ceuLogin.n || 0) + 1);
  return `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#F7A8C8" stop-opacity=".1"/><stop offset=".35" stop-color="#F7A8C8"/><stop offset=".7" stop-color="#C9B6F0"/><stop offset="1" stop-color="#9DB8EE" stop-opacity=".15"/></linearGradient></defs>${ar}${ar2}${st}<ellipse cx="${ox}" cy="${oy}" rx="${orx}" ry="${ory}" fill="none" stroke="url(#${id})" stroke-width="1.3" opacity=".75"/>` + bola(ox + orx * Math.cos(a1), oy + ory * Math.sin(a1), mob ? 4 : 5, '#F29BC0') + bola(ox + orx * Math.cos(a2), oy + ory * Math.sin(a2), mob ? 3 : 4, '#BFA8F0')
    + (mob ? star(W * .2, yb * .3, 18, '#F7A8C8') + star(W * .8, yb * .78, 13, '#C9CFEA') + star(W * .55, yb * .14, 10, '#fff') : star(W * .17, yb * .3, 24, '#F7A8C8') + star(W * .87, yb * .74, 17, '#C9CFEA') + star(W * .63, yb * .16, 12, '#fff') + star(W * .3, yb * .78, 11, '#BFA8F0') + star(W * .74, yb * .36, 9, '#F7A8C8')) + br;
}
function ceu() {
  const c = $('#cima'), g = $('#ceu'), Y = 60; let ult = '';
  const des = () => { const b = c.getBoundingClientRect(), W = Math.round(b.width); if (!W) return;
    const ev = [...c.children].filter(e => e !== g && !e.classList.contains('vao')).map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => ({ l: r.left - b.left, r: r.right - b.left, t: r.top - b.top + Y, b: r.bottom - b.top + Y })), k = W + JSON.stringify(ev.map(r => [r.l | 0, r.r | 0])); if (k === ult) return; ult = k;
    g.setAttribute('viewBox', `0 ${Y} ${W} ${b.height}`); g.innerHTML = ceuLogin(W, 430, 0, ev); };
  const ro = new ResizeObserver(des); ro.observe(c); ro.observe($('#abas')); ro.observe($('.vao')); des();
}

/* céu da biblioteca: o mesmo desenho, cobrindo a faixa, a lateral e o alto do Início, sem emenda */
function ceuCasa() {
  const c = $('#casa'), g = $('#ceucasa'); let ult = ''; const des = () => { const b = c.getBoundingClientRect(), W = Math.round(b.width), H = Math.round(b.height); if (!W) return; const ev = [$('#logocasa'), $('#lbusca'), $('#nav').firstChild && !celular() ? { getBoundingClientRect: () => { const a = $('#nav .nv').getBoundingClientRect(), z = $('#nav .nv:last-child').getBoundingClientRect(); return { left: a.left, right: a.right, top: a.top, bottom: z.bottom }; } } : null, $('.ola'), $('.ceu1 h3')].filter(Boolean).map(e => { const r = e.getBoundingClientRect(); return { l: r.left - b.left, r: r.right - b.left, t: r.top - b.top, b: r.bottom - b.top }; }), k = JSON.stringify([W, H, !!$('.ola')]);
    /* na escala do computador: o planeta não encosta na logo nem some por causa do respiro da saudação */
    if (esc1() < 1) { ev[0].b += 14; const o = $('.ola') && ev.find(r => r.t === $('.ola').getBoundingClientRect().top - b.top); if (o) o.t += 12; }
    if (k === ult) return; ult = k; g.setAttribute('viewBox', `0 0 ${W} ${H}`); g.innerHTML = ceuLogin(W, W < 600 ? 372 : 430, H, ev, !!$('.ola')); };
  new ResizeObserver(des).observe(c); des(); return des;
}
