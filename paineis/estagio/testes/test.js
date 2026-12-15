const { chromium } = require('playwright');
const path = '/home/claude/repo/paineis/estagio/estagio-pagina.html';
const EX = "07/01/2027 13:45\t\n5767318.78\nMINISTERIO PUBLICO\nROGERIO BARROS DA SILVA\nJuiz Titular\tA Realizar\t\nConcluir\n07/01/2027 14:15\t\n5709794.26\nMINISTERIO PUBLICO\nBRUNO PEREIRA FERREIRA\nJuiz Titular\tA Realizar\t\nConcluir";
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'America/Sao_Paulo', locale: 'pt-BR' });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.clock.install({ time: new Date('2026-12-15T13:10:00-03:00') });
  await p.goto('file://' + path);
  await p.waitForTimeout(300);
  // 1 parser
  const recs = await p.evaluate(t => window.__egLerProjudi(t), EX);
  ok(recs.length === 2, 'parser acha 2 audiências');
  ok(recs[0].proc === '5767318.78' && recs[0].reu === 'ROGERIO BARROS DA SILVA' && recs[0].mag === 'Juiz Titular' && recs[0].hora === '13:45' && recs[0].data === '07/01/2027' && recs[0].aut === 'MINISTERIO PUBLICO' && recs[0].sit === 'A Realizar' && recs[0].acao === 'Concluir', 'campos da 1ª: ' + JSON.stringify(recs[0]));
  ok(recs[1].proc === '5709794.26' && recs[1].reu === 'BRUNO PEREIRA FERREIRA', 'campos da 2ª');
  const one = await p.evaluate(() => window.__egLerProjudi("02/12/2026 14:45\t5431498.71\tMINISTERIO PUBLICO\tHUGO X\tJuiz Titular\tA Realizar\tConcluir"));
  ok(one.length === 1 && one[0].reu === 'HUGO X', 'parser linha única com tabs');
  // 2 colar pela caixa
  await p.click('[data-act="p-paste"]');
  await p.fill('#egPasteIn', EX);
  ok((await p.textContent('#egPasteFound')).includes('2 audiências'), 'caixa reconhece 2');
  await p.click('#egPasteOk');
  let rows = await p.$$eval('#egGBody .eg-r[data-id]', els => els.map(e => [e.querySelector('[data-f=hora]').value, e.querySelector('[data-f=proc]').value, e.querySelector('[data-f=reu]').value]));
  ok(rows.length === 5 && rows[0][1] === '5767318.78' && rows[1][1] === '5709794.26' && rows[2][1] === '', 'preencheu as 2 primeiras de 5 linhas: ' + JSON.stringify(rows.slice(0,3)));
  ok((await p.textContent('#egPTitle')).includes('07/01/2027'), 'título da pauta com a data');
  // colar de novo não duplica
  await p.click('[data-act="p-paste"]'); await p.fill('#egPasteIn', EX); await p.click('#egPasteOk');
  rows = await p.$$eval('#egGBody .eg-r[data-id]', els => els.length);
  ok(rows === 5, 'colar de novo não duplica');
  // 3 status por conferência
  const r0 = '#egGBody .eg-r[data-id]:nth-of-type(2)';
  await p.click(r0 + ' [data-k=info]');
  ok((await p.getAttribute(r0, 'class')).includes('s2'), 'uma conferência -> em andamento (amarelo)');
  await p.click(r0 + ' [data-k=degr]'); await p.click(r0 + ' [data-k=pdf]');
  ok((await p.getAttribute(r0, 'class')).includes('s3'), 'três conferências -> concluída (verde)');
  await p.waitForTimeout(400); const bg = await p.$eval(r0, e => getComputedStyle(e).backgroundColor);
  ok(bg === 'rgb(210, 236, 216)', 'verde do print: ' + bg);
  await p.click(r0 + ' [data-k=pdf]');
  ok((await p.getAttribute(r0, 'class')).includes('s2'), 'desmarcar uma volta para em andamento');
  // menu de status
  const r1 = '#egGBody .eg-r[data-id]:nth-of-type(3)';
  await p.click(r1 + ' .eg-st'); await p.click('#egMenu [data-st=nao]');
  ok((await p.getAttribute(r1, 'class')).includes('s1'), 'menu -> não iniciada (vermelho)');
  await p.waitForTimeout(400); ok(await p.$eval(r1, e => getComputedStyle(e).backgroundColor) === 'rgb(245, 210, 221)', 'vermelho do print');
  // 4 abas coexistem + colar global
  await p.click('[data-act="p-tab"][data-tab="corr"]');
  ok((await p.$$eval('#egGBody .eg-r[data-id]', e => e.filter(x => x.querySelector('[data-f=proc]').value).length)) === 0, 'Correção começa vazia');
  await p.evaluate(t => { const dt = new DataTransfer(); dt.setData('text/plain', t); document.activeElement && document.activeElement.blur(); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true })); }, EX.replace(/07\/01\/2027/g, '08/01/2027'));
  ok((await p.$$eval('#egGBody .eg-r[data-id]', e => e.filter(x => x.querySelector('[data-f=proc]').value).length)) === 2, 'colar direto na página preenche Correção');
  await p.click('[data-act="p-tab"][data-tab="retr"]');
  ok((await p.$$eval('#egGBody .eg-r[data-id]', e => e.length)) === 4, 'Retratação tem 4 linhas');
  await p.click('[data-act="p-add"]');
  ok((await p.$$eval('#egGBody .eg-r[data-id]', e => e.length)) === 5, 'adicionar linha');
  await p.click('#egGBody .eg-r[data-id]:last-of-type [data-act=p-del]');
  ok((await p.$$eval('#egGBody .eg-r[data-id]', e => e.length)) === 4, 'tirar linha');
  await p.click('#egToastBtn');
  ok((await p.$$eval('#egGBody .eg-r[data-id]', e => e.length)) === 5, 'desfazer volta a linha');
  await p.click('[data-act="p-tab"][data-tab="rasc"]');
  ok((await p.getAttribute(r0, 'class')).includes('s2') && (await p.getAttribute(r1, 'class')).includes('s1'), 'Rascunho manteve o andamento ao trocar de aba');
  // digitar observação e reload persiste
  await p.click(r0 + ' [data-act=p-obs]');
  await p.fill(r0 + ' textarea[data-f=obs]', 'Defensoria intimada');
  await p.click('#egHoje');
  // 5 tarefas
  await p.fill('#egTkIn', 'Juntar ata'); await p.press('#egTkIn', 'Enter');
  await p.fill('#egTkIn', 'Ligar para cartório'); await p.press('#egTkIn', 'Enter');
  await p.click('#egTkList li:first-child [data-act=tk-toggle]');
  ok(await p.$eval('#egTkList li:first-child .tx', e => getComputedStyle(e).textDecorationLine) === 'line-through', 'tarefa feita fica riscada');
  // 6 timer
  await p.click('[data-act=t-go]');
  await p.clock.runFor(2000); await p.waitForTimeout(1200);
  const tt = await p.title();
  ok(/^⏳ 4:59:5\d · Estágio$/.test(tt) || /^⏳ 5:00:00/.test(tt), 'título da aba conta: ' + tt);
  ok((await p.textContent('#egFEnd')) === '18:10', 'saída prevista 18:10: ' + await p.textContent('#egFEnd'));
  await p.click('[data-act=t-pause]'); await p.clock.runFor(60000 * 10); await p.waitForTimeout(1100);
  ok((await p.title()).startsWith('⏸'), 'título em pausa: ' + await p.title());
  ok((await p.textContent('#egFEnd')) === '18:20', 'pausa empurra saída para 18:20: ' + await p.textContent('#egFEnd'));
  await p.click('[data-act=t-resume]');
  // foco
  await p.click('[data-act=f-min][data-min="15"]'); await p.fill('#egFocoLbl', 'Revisar ata'); await p.click('[data-act=f-go]');
  await p.clock.runFor(3000); await p.waitForTimeout(1100);
  ok((await p.title()).startsWith('🎯 14:5'), 'título com foco: ' + await p.title());
  // reload: tudo persiste
  await p.reload(); await p.waitForTimeout(500);
  ok((await p.$$eval('#egGBody .eg-r[data-id]', e => e.filter(x => x.querySelector('[data-f=proc]').value).length)) === 2, 'pauta persiste após recarregar');
  ok((await p.inputValue(r0 + ' textarea[data-f=obs]')) === 'Defensoria intimada', 'observação persiste');
  ok((await p.$$eval('#egTkList .eg-titem', e => e.length)) === 2, 'tarefas persistem');
  ok((await p.title()).startsWith('🎯'), 'foco segue após recarregar');
  // 7 scroll: rolar até o fim e clicar em coisas
  await p.fill('#egNIn', 'Modelo de certidão'); await p.press('#egNIn', 'Enter');
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(200);
  const y0 = await p.evaluate(() => scrollY);
  const days = await p.$$('#egDays .eg-day');
  await days[20].click(); await p.fill('#egDText', 'Reunião com a supervisora'); await p.fill('#egDTime', '09:30'); await p.click('#egDSubmit');
  await p.click('#egNList .eg-nc [data-act=n-pin]');
  await p.click('[data-act=n-cor][data-cor=c2]');
  await p.click('[data-act=c-next]');
  await p.waitForTimeout(300);
  const y1 = await p.evaluate(() => scrollY);
  ok(Math.abs(y1 - y0) < 3 && y0 > 300, 'página não pulou para o topo (' + y0 + ' -> ' + y1 + ')');
  // rolagem interna da pauta preservada ao marcar
  await p.click('[data-act="p-tab"][data-tab="retr"]');
  for (let i = 0; i < 10; i++) await p.click('[data-act="p-add"]');
  await p.$eval('#egGBody', e => e.scrollTop = 300);
  const s0 = await p.$eval('#egGBody', e => e.scrollTop);
  await p.click('#egGBody .eg-r[data-id]:nth-of-type(9) [data-k=degr]');
  await p.click('#egGBody .eg-r[data-id]:nth-of-type(9) [data-act=p-del]');
  const s1 = await p.$eval('#egGBody', e => e.scrollTop);
  ok(s0 > 100 && Math.abs(s1 - s0) < 3, 'rolagem da tabela mantida (' + s0 + ' -> ' + s1 + ')');
  // 8 meia-noite: tarefas somem, timer vai para registro
  await p.clock.setSystemTime(new Date('2026-12-16T00:00:03-03:00'));
  await p.waitForTimeout(1500);
  ok((await p.$$eval('#egTkList .eg-titem', e => e.length)) === 0, 'à meia-noite as tarefas somem');
  ok((await p.$$eval('#egGBody .eg-r[data-id]', e => e.length)) > 0, 'pautas continuam depois da meia-noite');
  ok((await p.textContent('#egWeek')).includes('5h00'), 'semana registrou o turno: ' + await p.textContent('#egWeek'));
  ok(errs.length === 0, 'sem erros no console: ' + errs.join(' | '));
  await b.close();
  console.log(fails ? fails + ' FALHAS' : 'TUDO OK');
})();
