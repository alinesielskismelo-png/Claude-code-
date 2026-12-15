// Prints da prévia v2. Uso: node shots.js <pasta> [check|pc|cel|all]
// Larguras = tela dela com zoom: Mac 11" a 110% ≈ 1242×600, a 100% ≈ 1366×660, a 125% ≈ 1093×520; Dell 23,8" a 125% ≈ 1536×780.
const { chromium } = require('playwright');
const demo = require('./demo.js');
const path = 'file:///home/claude/repo/paineis/estagio/estagio-pagina.html';
const OUT = process.argv[2] || '/tmp/eg-out';
const mode = process.argv[3] || 'all';
require('fs').mkdirSync(OUT, { recursive: true });
async function open(b, opts) {
  const ctx = await b.newContext({ timezoneId: 'America/Sao_Paulo', locale: 'pt-BR', ...opts });
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date('2026-12-15T15:42:00-03:00') });
  await p.addInitScript(s => {
    if (!sessionStorage.getItem('x')) { localStorage.setItem('estagio:v1', s); sessionStorage.setItem('x', 1); }
    const N = function () {}; N.permission = 'granted'; N.requestPermission = () => Promise.resolve('granted'); window.Notification = N;
  }, JSON.stringify(demo()));
  await p.goto(path); await p.waitForTimeout(700);
  await p.clock.runFor(1500); await p.waitForTimeout(300);
  return p;
}
const centro = async (p, sel) => { await p.$eval(sel, e => { const r = e.getBoundingClientRect(); window.scrollTo(0, Math.max(0, r.top + scrollY - Math.max(8, (innerHeight - r.height) / 2))); }); await p.waitForTimeout(200); };
(async () => {
  const b = await chromium.launch({ args: ['--lang=pt-BR'], env: { ...process.env, LANG: 'pt_BR.UTF-8', LANGUAGE: 'pt_BR:pt' } });
  if (mode === 'check') {
    for (const [w, h, nome] of [[1242, 600, 'mac110'], [1366, 660, 'mac100'], [1093, 520, 'mac125'], [1536, 780, 'dell125']]) {
      const p = await open(b, { viewport: { width: w, height: h } });
      await p.screenshot({ path: `${OUT}/${nome}-inteira.png`, fullPage: true });
      for (const [sel, n] of [['.eg-row1', 'a-topo'], ['#egPautas', 'b-pautas'], ['.eg-row3', 'c-cal']]) {
        await centro(p, sel);
        const hh = await p.$eval(sel, e => Math.round(e.getBoundingClientRect().height));
        console.log(nome, n, 'altura', hh, 'vista', h, hh > h ? 'NÃO CABE' : 'cabe');
        await p.screenshot({ path: `${OUT}/${nome}-${n}.png` });
      }
      const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      console.log(nome, over ? 'ROLAGEM HORIZONTAL!' : 'sem rolagem horizontal');
      await p.context().close();
    }
  }
  if (mode === 'all' || mode === 'pc') {
    // Mac 11" com zoom 110%: a tela principal dela
    const p = await open(b, { viewport: { width: 1242, height: 600 }, deviceScaleFactor: 2 });
    await p.screenshot({ path: OUT + '/computador-01-pagina-inteira-mac-110.png', fullPage: true });
    await centro(p, '.eg-row1');
    await p.screenshot({ path: OUT + '/computador-02-jornada-foco-tarefas.png' });
    await centro(p, '#egPautas');
    await p.screenshot({ path: OUT + '/computador-03-pauta-rascunho.png' });
    await p.click('#egGBody .eg-r[data-id]:nth-of-type(6) .eg-st'); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + '/computador-04-escolher-status.png' });
    await p.keyboard.press('Escape'); await p.click('.eg-top h1');
    await p.click('[data-act="p-tab"][data-tab="retr"]');
    await p.click('[data-act=p-paste]');
    await p.fill('#egPasteIn', "18/12/2026 09:40\t\n5493377.21\nMINISTERIO PUBLICO\nWAGNER LOPES DA SILVA\nJuiz Titular\tA Realizar\t\nConcluir\n18/12/2026 10:00\t\n5499012.64\nMINISTERIO PUBLICO\nCLÉBER NASCIMENTO\nJuiz Titular\tA Realizar\t\nConcluir");
    await p.waitForTimeout(200); await centro(p, '#egPautas');
    await p.screenshot({ path: OUT + '/computador-05-colar-do-projudi.png' });
    await p.click('#egPasteOk'); await p.waitForTimeout(7600);
    await p.click('[data-act="p-tab"][data-tab="rasc"]');
    await p.click('#egGBody .eg-r[data-id]:nth-of-type(4) [data-act=p-obs]');
    await p.click('.eg-top h1'); await p.waitForTimeout(200);
    await centro(p, '#egPautas');
    await p.screenshot({ path: OUT + '/computador-06-observacoes-fora-da-tabela.png' });
    await centro(p, '.eg-row3');
    await p.screenshot({ path: OUT + '/computador-07-calendario-e-anotacoes.png' });
    await p.click('[data-k="2026-12-17"]'); await p.waitForTimeout(150);
    await p.click('#egDList [data-act=a-edit]'); await p.waitForTimeout(150);
    await p.screenshot({ path: OUT + '/computador-08-calendario-editar.png' });
    // jornada no fim, com +12 (limite do ponto)
    await p.click('[data-act=a-cancel]').catch(() => {});
    await p.clock.setSystemTime(new Date('2026-12-15T18:05:30-03:00')); await p.clock.runFor(1500); await p.waitForTimeout(400);
    await p.clock.runFor(8000); await p.waitForTimeout(500);
    await p.evaluate(() => { window.scrollTo(0, 0); document.getElementById('egToast').classList.remove('on'); }); await p.waitForTimeout(300);
    await p.screenshot({ path: OUT + '/computador-09-doze-minutos-extras.png' });
    await p.context().close();
    // Dell 23,8" com zoom 125%
    const d = await open(b, { viewport: { width: 1536, height: 780 }, deviceScaleFactor: 2 });
    await d.screenshot({ path: OUT + '/computador-10-dell-125.png' });
    await centro(d, '#egPautas');
    await d.screenshot({ path: OUT + '/computador-11-dell-125-pautas.png' });
    await d.context().close();
  }
  if (mode === 'all' || mode === 'cel') {
    const p = await open(b, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await p.screenshot({ path: OUT + '/celular-01-jornada-e-foco.png' });
    for (const [sel, n] of [['.eg-tasks', '02-tarefas'], ['#egPautas', '03-pautas'], ['.eg-cal, .eg-calc', '04-calendario'], ['.eg-notes', '05-anotacoes']]) {
      await p.$eval(sel, e => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 10)); await p.waitForTimeout(150);
      await p.screenshot({ path: OUT + '/celular-' + n + '.png' });
    }
    await p.context().close();
  }
  await b.close();
})();
