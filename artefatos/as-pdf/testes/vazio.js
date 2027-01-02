/* Telas sem nenhum arquivo: nada cortado, tudo alcançável pela rolagem, em janela baixa, com zoom e no celular. */
const { abre } = require('./apoio.js'), fs = require('fs'), S = process.env.SAIDA || '.';
const TELAS = [['mac100', 1366, 604], ['mac110', 1242, 546], ['mac110b', 1242, 495], ['mac125', 1093, 476], ['baixa', 1093, 380], ['ipad', 820, 1180], ['iphone', 390, 844, 1], ['iphone-safari', 390, 664, 1], ['iphone-deitado', 844, 340, 1], ['estreito', 320, 568, 1]];
(async () => {
  let ruim = 0; fs.mkdirSync(S + '/vazio', { recursive: true });
  await Promise.all(TELAS.map(async ([n, w, h, m]) => {
    const { b, p, erros } = await abre({ viewport: { width: w, height: h }, ...(m ? { hasTouch: true, isMobile: true } : {}) });
    for (const v of ['inicio', 'fav', 'arqs', 'pastas', 'tags', 'lixo']) {
      const foi = await p.evaluate(v => { const e = [...document.querySelectorAll(`#casa .nv[data-ir="${v}"]`)].find(e => e.offsetWidth) || document.querySelector(`#casa .nv[data-ir="${v}"]`); e?.click(); return !!e; }, v);
      if (!foi) { ruim++; console.log('ERRADO', n, v, 'sem botão no menu'); continue }
      await p.waitForTimeout(350);
      const r = await p.evaluate(() => {
        const s = document.querySelector('#sala'), out = [];
        for (const e of s.querySelectorAll('*')) { const c = getComputedStyle(e); if (e.closest('svg') || e.closest('.ceu1') === e || !e.offsetHeight) continue; if (/hidden|clip/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 1) out.push('corta ' + e.className + ' ' + e.scrollHeight + '>' + e.clientHeight) }
        const b0 = s.querySelector('.cartaz .b'); if (b0 && innerHeight >= 470 && b0.getBoundingClientRect().bottom > innerHeight - 12) out.push('botão só aparece rolando ' + Math.round(b0.getBoundingClientRect().bottom)); s.scrollTop = 1e6; const q = s.getBoundingClientRect(); if (q.bottom > innerHeight + 1) out.push('página passa da janela ' + Math.round(q.bottom)); const nv = document.querySelector('#nav'); nv.scrollTop = 1e6; const nz = [...nv.querySelectorAll('.nv')].pop().getBoundingClientRect(); if (nz.bottom > innerHeight + 1) out.push('menu cortado'); nv.scrollTop = 0;
        for (const e of s.querySelectorAll('button,h3,p')) { const z = e.getBoundingClientRect(); if (z.height && (z.bottom > q.bottom + 1 && !e.closest('.fila'))) out.push('fora ' + e.textContent.trim()) ; if (z.height && !e.closest('.mural') && (z.left < -1 || z.right > innerWidth + 1)) out.push('largura ' + e.textContent.trim()) }
        const bt = s.querySelector('.cartaz .b'), ca = s.querySelector('.cartaz'); let folga = null; if (bt) { folga = Math.round((ca.getBoundingClientRect().bottom - bt.getBoundingClientRect().bottom) / esc1()); if (folga < 24) out.push('respiro ' + folga) }
        const fim = s.scrollTop; s.scrollTop = 0; return { out, folga, fim };
      });
      if (r.out.length) ruim++; console.log(r.out.length ? 'ERRADO' : 'certo ', n, v, r.folga ?? '', 'rola', r.fim, r.out.join(' | '));
      await p.screenshot({ path: `${S}/vazio/${n}-${v}.png` });
    }
    if (erros.length) { ruim++; console.log('ERRO', n, erros[0]) } await b.close();
  }));
  console.log(ruim ? 'falhou ' + ruim : 'tudo certo'); process.exit(ruim ? 1 : 0);
})();
