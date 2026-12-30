/* pranchas da marca: primeiro o topo real do leitor com cada logo, depois cada prancha */
const fs = require('fs'), { chromium } = require('playwright'), { abre } = require('/home/claude/Claude-code-/artefatos/as-pdf/testes/apoio'), { monta } = require('/home/claude/Claude-code-/artefatos/as-pdf/testes/cena');
(async () => {
  const T = JSON.parse(fs.readFileSync('topo.json', 'utf8')), alt = { A: 30, B: 41 };
  const { b, p, leva } = await abre({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }); await leva('Direito das Sucessões.pdf'); await monta(p); await p.waitForTimeout(500);
  for (const n in T) { await p.evaluate(([s, h]) => { const m = document.querySelector('#bcasasair'); m.innerHTML = s; m.style.cssText = 'padding:0 14px 0 6px;letter-spacing:0;display:flex;align-items:center'; const v = m.firstElementChild; v.style.height = h + 'px'; v.style.width = 'auto'; v.style.display = 'block'; }, [T[n], alt[n]]); await p.screenshot({ path: `topo-${n}.png`, clip: { x: 0, y: 0, width: 1366, height: 250 } }); }
  await b.close(); const c = await chromium.launch(), q = await c.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 }); await q.goto('file://' + process.cwd() + '/p3.html'); await q.waitForTimeout(400); const s = q.locator('section'); for (let i = 0; i < await s.count(); i++) await s.nth(i).screenshot({ path: `prancha-${'ABC'[i]}.png` }); await c.close();
})();
