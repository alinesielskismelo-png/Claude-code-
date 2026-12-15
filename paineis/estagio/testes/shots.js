const { chromium } = require('playwright');
const demo = require('./demo.js');
const path = 'file:///home/claude/repo/paineis/estagio/estagio-pagina.html';
const OUT = process.argv[2] || '/tmp/claude-0/eg/out';
require('fs').mkdirSync(OUT, { recursive: true });
async function open(b, opts) {
  const ctx = await b.newContext({ timezoneId: 'America/Sao_Paulo', locale: 'pt-BR', ...opts });
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date('2026-12-15T15:42:00-03:00') });
  const st = demo();
  await p.addInitScript(s => { if (!sessionStorage.getItem('x')) { localStorage.setItem('estagio:v1', s); sessionStorage.setItem('x', 1); } }, JSON.stringify(st));
  await p.goto(path); await p.waitForTimeout(600);
  await p.clock.runFor(1500); await p.waitForTimeout(300);
  return p;
}
(async () => {
  const b = await chromium.launch({ args: ['--lang=pt-BR'], env: { ...process.env, LANG: 'pt_BR.UTF-8', LANGUAGE: 'pt_BR:pt' } });
  const mode = process.argv[3] || 'all';
  if (mode === 'all' || mode === 'pc') {
    const p = await open(b, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await p.screenshot({ path: OUT + '/computador-01-visao-geral.png', fullPage: true });
    await (await p.$('.eg-row1')).screenshot({ path: OUT + '/computador-02-timer-foco-tarefas.png' });
    await (await p.$('#egPautas')).screenshot({ path: OUT + '/computador-03-pauta-rascunho-aij.png' });
    // menu de status
    await p.click('#egGBody .eg-r[data-id]:nth-of-type(6) .eg-st');
    await p.waitForTimeout(200);
    const bb = await (await p.$('#egPautas')).boundingBox();
    await p.screenshot({ path: OUT + '/computador-04-escolher-status.png', clip: { x: bb.x, y: bb.y + 120, width: bb.width, height: 520 } });
    await p.keyboard.press('Escape'); await p.click('#egHoje');
    // colar do projudi
    await p.click('[data-act="p-tab"][data-tab="retr"]');
    await p.click('[data-act=p-paste]');
    await p.fill('#egPasteIn', "18/12/2026 09:40\t\n5493377.21\nMINISTERIO PUBLICO\nWAGNER LOPES DA SILVA\nJuiz Titular\tA Realizar\t\nConcluir\n18/12/2026 10:00\t\n5499012.64\nMINISTERIO PUBLICO\nCLÉBER NASCIMENTO\nJuiz Titular\tA Realizar\t\nConcluir");
    await p.waitForTimeout(200);
    await (await p.$('#egPautas')).screenshot({ path: OUT + '/computador-05-colar-do-projudi.png' });
    await p.click('#egPasteOk'); await p.waitForTimeout(300);
    await (await p.$('#egPautas')).screenshot({ path: OUT + '/computador-06-retratacao-preenchida.png' });
    await p.waitForTimeout(7200);
    // correção
    await p.click('[data-act="p-tab"][data-tab="corr"]'); await p.waitForTimeout(250);
    await (await p.$('#egPautas')).screenshot({ path: OUT + '/computador-07-correcao-aij-outra-aba.png' });
    // observação + anteriores
    await p.click('[data-act="p-tab"][data-tab="rasc"]');
    await p.click('#egGBody .eg-r[data-id]:nth-of-type(3) [data-act=p-obs]');
    await p.click('#egHist summary');
    await p.click('#egHList li:first-child [data-act=h-ver]');
    await p.click('#egHoje'); await p.waitForTimeout(250);
    await (await p.$('#egPautas')).screenshot({ path: OUT + '/computador-08-observacao-e-pautas-anteriores.png' });
    await p.click('#egHist summary');
    await (await p.$('.eg-row3')).screenshot({ path: OUT + '/computador-09-calendario-e-anotacoes.png' });
    // editar evento
    await p.click('[data-k="2026-12-17"]'); await p.waitForTimeout(150);
    await p.click('#egDList [data-act=a-edit]'); await p.waitForTimeout(150);
    await (await p.$('.eg-row3')).screenshot({ path: OUT + '/computador-10-calendario-editar.png' });
    // timer: comecei às
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.click('[data-act=t-start-open]'); await p.waitForTimeout(150);
    await (await p.$('#egTimer')).screenshot({ path: OUT + '/computador-11-ajustar-inicio.png' });
    await p.context().close();
  }
  if (mode === 'all' || mode === 'cel') {
    const p = await open(b, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    await p.screenshot({ path: OUT + '/celular-00-pagina-inteira.png', fullPage: true });
    await p.screenshot({ path: OUT + '/celular-01-timer-e-foco.png' });
    const y = async sel => await p.$eval(sel, e => e.getBoundingClientRect().top + scrollY - 10);
    await p.evaluate(v => window.scrollTo(0, v), await y('.eg-tasks')); await p.waitForTimeout(150);
    await p.screenshot({ path: OUT + '/celular-02-tarefas.png' });
    await p.evaluate(v => window.scrollTo(0, v), await y('#egPautas')); await p.waitForTimeout(150);
    await p.screenshot({ path: OUT + '/celular-03-pautas.png' });
    await p.evaluate(v => window.scrollTo(0, v), await y('.eg-row3')); await p.waitForTimeout(150);
    await p.screenshot({ path: OUT + '/celular-04-calendario.png' });
    await p.evaluate(v => window.scrollTo(0, v), await y('.eg-notes')); await p.waitForTimeout(150);
    await p.screenshot({ path: OUT + '/celular-05-anotacoes.png' });
    await p.context().close();
  }
  await b.close();
})();
