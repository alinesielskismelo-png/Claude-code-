/* imagens da prévia: nitidez de tela retina */
const { abre } = require('./apoio'), { monta } = require('./cena'), S = process.env.FOTOS; const o = { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 };
const F = (p, n) => p.screenshot({ path: `${S}/${n}.png` });
(async () => {
  const um = async () => { const { b, p, erros, leva, onde, puxa } = await abre(o); await p.waitForTimeout(200); await leva('Processo gigante.pdf'); await p.waitForTimeout(700); await leva('Direito das Sucessões.pdf'); await monta(p); const T = f => p.click(`[data-f=${f}]`), g = () => p.waitForTimeout(900);
    await T('marca'); await g(); await F(p, '1-destacar-4-cores'); await p.click('[data-mais=c1]'); await g(); await F(p, '2-trocar-o-tom'); await p.click('[data-mais=c1]');
    await T('adesivo'); await g(); await F(p, '3-post-its'); await p.click('[data-abaad=elem]'); await g(); await F(p, '4-elementos'); await T('fig'); await g(); await F(p, '5-figuras');
    await T('mao'); await p.click('.ob-post >> nth=0'); await g(); await F(p, '6-ajustar-post-it'); await p.keyboard.press('Escape'); await p.click('.ob-nota'); await p.click('[data-esq=mar]'); await g(); await F(p, '7-comentario-e-lista'); await p.click('[data-nf]');
    await T('traco'); await p.click('[data-seg=pontas][data-v=uma]'); const w = await p.locator('.folha').first().boundingBox(); await puxa([w.x + 330, w.y + 640], [w.x + 470, w.y + 640]); await g(); await F(p, '8-traco-e-seta'); await p.keyboard.press('Meta+z'); await T('texto'); await g(); await F(p, '9-texto');
    await p.fill('#busca', 'heranca'); await p.waitForTimeout(700); await g(); await F(p, '10-busca'); await p.click('#bcasasair'); await g(); await F(p, '0-estante'); console.log(erros); await b.close(); };
  const cel = async () => { const { b, p, erros, leva } = await abre({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }); await p.waitForTimeout(200); await leva('Direito das Sucessões.pdf'); await monta(p); await p.waitForTimeout(900); await F(p, 'celular-1'); await p.tap('[data-f=adesivo]'); await p.tap('[data-abaad=elem]'); await p.waitForTimeout(300); await F(p, 'celular-2'); console.log(erros); await b.close(); };
  await Promise.all([um(), cel()]); })().catch(e => { console.error(String(e).slice(0, 500)); process.exit(1); });
