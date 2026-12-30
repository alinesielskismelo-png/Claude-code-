/* ajustar tonalidade: tudo muda junto enquanto arrasta, e quanto tempo leva */
const { abre } = require('./apoio'), { monta } = require('./cena'), S = process.env.FOTOS;
(async () => {
  const { b, p, erros, leva } = await abre({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }); await leva('Direito das Sucessões.pdf'); await monta(p); await p.click('[data-f=marca]'); await p.waitForTimeout(400); await p.screenshot({ path: S + '/tom-0.png' });
  const cor = () => p.evaluate(() => [A.pref.cores[A.pref.iCor], ...$$(`[data-cor4="${A.pref.iCor}"]`).map(b => b.style.getPropertyValue('--c')), $('.aj').style.getPropertyValue('--c')]);
  const r = await p.locator('[data-ton=h]').boundingBox(), y = r.y + r.height / 2; await p.mouse.move(r.x + r.width * .14, y); await p.mouse.down(); const q = [];
  for (const k of [3, 5, 7, 9]) { await p.mouse.move(r.x + r.width * k / 10, y, { steps: 6 }); const c = await cor(); q.push([c[0], new Set(c).size === 1]); await p.waitForTimeout(170); await p.screenshot({ path: `${S}/tom-${k}.png` }); } await p.mouse.up();
  const ms = await p.evaluate(() => { const e = $('[data-ton=s]'), t = performance.now(); for (let i = 0; i < 100; i++) { e.value = i; e.dispatchEvent(new Event('input', { bubbles: true })); } return (performance.now() - t) / 100; });
  await p.click('.q4 [data-cor4="2"]'); await p.waitForTimeout(60); const meio = await p.evaluate(() => $('[data-ton=h]').value); await p.waitForTimeout(400); const fim = await p.evaluate(() => $('[data-ton=h]').value);
  await p.click('.q4~.grade button:nth-child(20)'); await p.waitForTimeout(400); const g = await cor(); await p.focus('[data-ton=l]'); await p.keyboard.press('ArrowLeft'); const tec = await cor();
  console.log({ aoVivo: q, msPorMudanca: +ms.toFixed(2), desliza: [meio, fim], grade: g, teclado: tec[0] !== g[0] }, erros); await b.close(); })();
