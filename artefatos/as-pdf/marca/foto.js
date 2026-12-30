const { chromium } = require('playwright'), D = process.argv[2];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 }); await p.goto('file://' + D + '/pranchas.html'); await p.waitForTimeout(300);
  const s = p.locator('section'); const n0 = +process.argv[3] || 1, q = await s.count(); for (let i = 0; i < q; i++) await s.nth(i).screenshot({ path: `${D}/logo-opcao-${i + n0}.png` }); await b.close(); })();
