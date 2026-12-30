/* quadros do ajuste de tonalidade em movimento */
const { abre } = require('./apoio'), { monta } = require('./cena'), S = process.env.FOTOS;
(async () => {
  const { b, p, erros, leva } = await abre({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.5 }); await leva('Direito das Sucessões.pdf'); await monta(p); await p.click('[data-f=marca]'); await p.waitForTimeout(500);
  let n = 0; const foto = () => p.screenshot({ path: `${S}/filme-${String(n++).padStart(2, '0')}.png`, clip: { x: 1067, y: 118, width: 299, height: 650 } });
  const r = await p.locator('.rodac').boundingBox(), vai = async (g, k) => { const a = g * Math.PI / 180, q = r.width / 2; await p.mouse.move(r.x + q + q * k * Math.sin(a), r.y + q - q * k * Math.cos(a)); await p.waitForTimeout(150); await foto(); };
  await foto(); await p.mouse.move(r.x + r.width * .74, r.y + r.height * .3); await p.mouse.down(); for (let i = 0; i <= 18; i++) await vai(50 + i * 16, .63 + .2 * Math.sin(i / 3)); for (let i = 0; i < 4; i++) await vai(338, .62 - i * .08); await p.mouse.up();
  const f = await p.locator('[data-ton]').boundingBox(), y = f.y + f.height / 2; await p.mouse.move(f.x + f.width - 15, y); await p.mouse.down(); for (const k of [.9, .8, .72, .82, .93]) { await p.mouse.move(f.x + f.width * k, y); await p.waitForTimeout(150); await foto(); } await p.mouse.up(); await foto(); console.log(n, erros); await b.close(); })();
