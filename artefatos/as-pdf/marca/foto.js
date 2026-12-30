const { chromium } = require('playwright'), D = process.argv[2];
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 }); await p.goto('file://' + D + '/pranchas.html'); await p.waitForTimeout(300);
  const s = p.locator('section'); for (let i = 0; i < 3; i++) await s.nth(i).screenshot({ path: `${D}/logo-opcao-${i + 1}.png` }); await b.close(); })();
