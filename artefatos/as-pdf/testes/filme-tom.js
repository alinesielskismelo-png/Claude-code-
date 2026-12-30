/* quadros do ajuste de tonalidade em movimento */
const { abre } = require('./apoio'), { monta } = require('./cena'), S = process.env.FOTOS;
(async () => {
  const { b, p, erros, leva } = await abre({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.5 }); await leva('Direito das Sucessões.pdf'); await monta(p); await p.click('[data-f=marca]'); await p.waitForTimeout(500);
  let n = 0; const foto = () => p.screenshot({ path: `${S}/filme-${String(n++).padStart(2, '0')}.png`, clip: { x: 1067, y: 118, width: 299, height: 610 } });
  const arrasta = async (k, de, ate, q) => { const r = await p.locator(`[data-ton=${k}]`).boundingBox(), y = r.y + r.height / 2, x = f => r.x + 14 + (r.width - 28) * f; await p.mouse.move(x(de), y); await p.mouse.down(); for (let i = 0; i <= q; i++) { await p.mouse.move(x(de + (ate - de) * i / q), y); await p.waitForTimeout(150); await foto(); } await p.mouse.up(); };
  await foto(); await arrasta('h', .13, .93, 16); await arrasta('l', .59, .78, 6); await arrasta('s', 1, .72, 5); await foto(); console.log(n, erros); await b.close(); })();
