/* três cores para a seleção e o contraste de todo texto à vista, medido na tela */
const { abre } = require('./apoio'), { monta } = require('./cena'), S = process.env.FOTOS;
const contraste = p => p.evaluate(() => {
  const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), L = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, ruim = [];
  $$('#cima *,#barra *,#esq *,#dir *').forEach(e => {
    const t = [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()), svg = e.matches('.ic'), r = e.getBoundingClientRect(); if (!(t || svg) || !r.width || e.closest(':disabled')) return;
    let f = e, bg; while (f && (!(bg = rgb(getComputedStyle(f).backgroundColor)).length || bg[3] === 0)) f = f.parentElement;
    const a = L(rgb(getComputedStyle(e).color).slice(0, 3)), b = L((bg || [255, 255, 255]).slice(0, 3)), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < (svg ? 3 : 4.5)) ruim.push([e.textContent.trim().slice(0, 20) || 'ícone', +k.toFixed(2)]);
  }); return ruim; });
const um = async (cor, n) => {
  const { b, p, erros, leva } = await abre({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }); await leva('Processo gigante.pdf'); await leva('Direito das Sucessões.pdf'); await monta(p); await p.evaluate(c => { document.body.dataset.cor = c; }, cor);
  await p.click('[data-f=marca]'); await p.waitForTimeout(700); await p.screenshot({ path: `${S}/${n}.png` }); const r = await contraste(p);
  await p.click('[data-esq=mar]'); await p.click('[data-f=adesivo]'); await p.waitForTimeout(300); r.push(...await contraste(p)); await p.click('[data-f=texto]'); await p.waitForTimeout(200); r.push(...await contraste(p));
  console.log(n, JSON.stringify(r), erros); await b.close(); };
Promise.all([um('', 'cor-A-vinho'), um('rosa', 'cor-B-rosa-antigo'), um('petroleo', 'cor-C-petroleo')]);
