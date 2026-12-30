/* todos os post-its lado a lado, e o céu com a folha inteira */
const { abre } = require('./apoio'), { monta } = require('./cena'), S = process.env.FOTOS;
(async () => {
  const { b, p, erros, leva } = await abre({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }); await leva('Direito das Sucessões.pdf'); await monta(p); await p.click('[data-f=adesivo]'); await p.waitForTimeout(900);
  await p.evaluate(() => zoom('pag')); await p.waitForTimeout(700); await p.screenshot({ path: S + '/ceu-folha-inteira.png' }); await p.waitForTimeout(2500);
  await p.evaluate(() => { const L = [...Object.keys(POSTITS), ...Object.keys(TARJAS).map(k => 't-' + k)], c = Object.keys(PASTEL); document.body.innerHTML = '<div id="q" style="display:flex;flex-wrap:wrap;gap:26px;align-items:center;justify-content:center;padding:34px;width:1366px;background:#FCF8EE">' + L.map((k, i) => { const P = PECAS[k]; return `<svg width="${P.w}" height="${P.h}" overflow="visible">${P.d(P.w, P.h, PASTEL[c[i % 3]], 21, 'z' + k)}</svg>`; }).join('') + '</div>'; document.body.style.cssText = 'display:block;overflow:auto;height:auto'; });
  await p.locator('#q').screenshot({ path: S + '/modelos.png' }); console.log(erros); await b.close(); })();
