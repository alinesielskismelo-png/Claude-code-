// Testes da v2 (Playwright, relógio controlado, fuso de Goiânia/Brasília)
const { chromium } = require('playwright');
const path = '/home/claude/repo/paineis/estagio/estagio-pagina.html';
const EX = "07/01/2027 13:45\t\n5767318.78\nMINISTERIO PUBLICO\nROGERIO BARROS DA SILVA\nJuiz Titular\tA Realizar\t\nConcluir\n07/01/2027 14:15\t\n5709794.26\nMINISTERIO PUBLICO\nBRUNO PEREIRA FERREIRA\nJuiz Titular\tA Realizar\t\nConcluir";
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1242, height: 760 }, timezoneId: 'America/Sao_Paulo', locale: 'pt-BR' });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  // registra notificações (sem permissão real no headless): finge que foram liberadas
  await p.addInitScript(() => {
    window.__notifs = [];
    function N(t, o) { window.__notifs.push({ t, b: o && o.body, urg: !!(o && o.requireInteraction) }); }
    N.permission = 'granted'; N.requestPermission = () => Promise.resolve('granted');
    window.Notification = N;
  });
  await p.clock.install({ time: new Date('2026-12-15T13:10:00-03:00') });
  await p.goto('file://' + path);
  await p.waitForTimeout(300);
  const blur = () => p.click('.eg-top h1');
  const rowsSel = '#egGBody .eg-r[data-id]';

  // 1 leitor do Projudi
  const recs = await p.evaluate(t => window.__egLerProjudi(t), EX);
  ok(recs.length === 2, 'leitor acha 2 audiências');
  ok(recs[0].proc === '5767318.78' && recs[0].reu === 'Rogerio Barros da Silva' && recs[0].aut === 'Ministério Público' && recs[0].mag === 'Juiz Titular' && recs[0].hora === '13:45' && recs[0].data === '07/01/2027', 'campos da 1ª com nomes em maiúsc./minúsc.: ' + JSON.stringify(recs[0]));
  const one = await p.evaluate(() => window.__egLerProjudi("02/12/2026 14:45\t5431498.71\tMINISTERIO PUBLICO\tHUGO X\tJuiz Titular\tA Realizar\tConcluir"));
  ok(one.length === 1 && one[0].reu === 'Hugo X', 'leitor linha única com tabs');

  // 2 colar pela caixa
  await p.click('[data-act="p-paste"]');
  await p.fill('#egPasteIn', EX);
  ok((await p.textContent('#egPasteFound')).includes('2 audiências'), 'caixa reconhece 2');
  await p.click('#egPasteOk');
  let rows = await p.$$eval(rowsSel, els => els.map(e => e.querySelector('[data-f=proc]').value));
  ok(rows.length === 5 && rows[0] === '5767318.78' && rows[1] === '5709794.26' && rows[2] === '', 'preencheu 2 de 5 linhas');
  ok((await p.textContent('#egPTitle')).includes('07/01/2027'), 'título da pauta com a data');
  await p.click('[data-act="p-paste"]'); await p.fill('#egPasteIn', EX); await p.click('#egPasteOk');
  ok((await p.$$eval(rowsSel, e => e.length)) === 5, 'colar de novo não duplica');

  // 3 colunas novas e status automático
  const head = await p.$eval('#egGBody .eg-rh', e => e.textContent);
  ok(head.includes('Checagem') && head.includes('Degravação') && head.includes('PDF') && !head.includes('Chequei'), 'colunas Checagem / Degravação / PDF');
  const r0 = rowsSel + ':nth-of-type(2)';
  await p.click(r0 + ' [data-act=p-chk][data-k=info]');
  ok((await p.getAttribute(r0, 'class')).includes('s2'), 'checagem -> em andamento (amarelo)');
  const dg = r0 + ' [data-act=p-degr]';
  ok(await p.$eval(r0, e => e.querySelectorAll('.eg-cb .eg-ok').length === 3 && !e.querySelector('.eg-dg')), 'Checagem, Degravação e PDF são três círculos iguais');
  await p.click(dg);
  ok(await p.$eval(dg, e => e.classList.contains('on')), 'degravação: 1º clique = vista (verde)');
  await p.click(dg);
  ok(await p.$eval(dg, e => e.classList.contains('na') && !e.classList.contains('on')), 'degravação: 2º clique = não há degravação');
  await p.click(dg);
  ok(await p.$eval(dg, e => !e.classList.contains('na') && !e.classList.contains('on')), 'degravação: 3º clique limpa');
  await p.click(dg);
  await p.click(r0 + ' [data-act=p-chk][data-k=pdf]');
  ok((await p.getAttribute(r0, 'class')).includes('s3'), 'checagem + degravação + PDF -> concluída (verde)');
  await p.waitForTimeout(400);
  ok(await p.$eval(r0, e => getComputedStyle(e).backgroundColor) === 'rgb(210, 236, 216)', 'verde do print');
  await p.click(r0 + ' [data-act=p-chk][data-k=pdf]');
  ok((await p.getAttribute(r0, 'class')).includes('s2'), 'desmarcar PDF volta para em andamento');
  const r1 = rowsSel + ':nth-of-type(3)';
  await p.click(r1 + ' .eg-st'); await p.click('#egMenu [data-st=nao]');
  ok((await p.getAttribute(r1, 'class')).includes('s1'), 'menu -> não iniciada (vermelho)');
  await p.waitForTimeout(400);
  ok(await p.$eval(r1, e => getComputedStyle(e).backgroundColor) === 'rgb(245, 210, 221)', 'vermelho do print');
  // abas só com x/y
  const tabTxt = await p.$eval('[data-act="p-tab"][data-tab="rasc"] .ct', e => e.textContent);
  ok(tabTxt === '0/2', 'aba mostra só 0/2: ' + tabTxt);
  ok((await p.$$('#egTabs .eg-tab i, #egTabs .eg-tab .dot')).length === 0, 'abas sem bolinhas');

  // 4 abas coexistem + colar global
  await p.click('[data-act="p-tab"][data-tab="corr"]');
  ok((await p.$$eval(rowsSel, e => e.filter(x => x.querySelector('[data-f=proc]').value).length)) === 0, 'Correção começa vazia');
  await p.evaluate(t => { const dt = new DataTransfer(); dt.setData('text/plain', t); document.activeElement && document.activeElement.blur(); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true })); }, EX.replace(/07\/01\/2027/g, '08/01/2027'));
  ok((await p.$$eval(rowsSel, e => e.filter(x => x.querySelector('[data-f=proc]').value).length)) === 2, 'Ctrl+V na página preenche Correção');
  await p.click('[data-act="p-tab"][data-tab="retr"]');
  ok((await p.$$eval(rowsSel, e => e.length)) === 4, 'Retratação tem 4 linhas');
  await p.click('[data-act="p-add"]');
  ok((await p.$$eval(rowsSel, e => e.length)) === 5, 'adicionar linha');
  await p.click(rowsSel + ':last-of-type [data-act=p-del]');
  ok((await p.$$eval(rowsSel, e => e.length)) === 4, 'tirar linha');
  await p.click('#egToastBtn');
  ok((await p.$$eval(rowsSel, e => e.length)) === 5, 'desfazer devolve a linha');
  await p.click('[data-act="p-tab"][data-tab="rasc"]');
  ok((await p.getAttribute(r0, 'class')).includes('s2') && (await p.getAttribute(r1, 'class')).includes('s1'), 'Rascunho manteve o andamento ao trocar de aba');

  // 5 observação fora da tabela
  ok(await p.$eval('#egObsBox', e => e.hidden), 'sem observações, a caixa fica escondida');
  await p.click(r0 + ' [data-act=p-obs]');
  ok(!(await p.$eval('#egObsBox', e => e.hidden)), 'clicar no ícone abre a observação fora da tabela');
  ok((await p.$$('#egGBody textarea')).length === 0, 'nenhuma observação dentro da tabela');
  await p.fill('#egOList textarea', 'Defensoria intimada');
  await blur();

  // 6 tarefas
  ok((await p.textContent('#egTDate')) === '15 de dezembro de 2026', 'data por extenso: ' + await p.textContent('#egTDate'));
  ok((await p.textContent('.eg-tasks h2')).trim() === 'Tarefas do Dia:', 'título Tarefas do Dia:');
  ok(!(await p.content()).includes('Limpar feitas'), 'sem "Limpar feitas"');
  await p.fill('#egTkIn', 'Juntar ata'); await p.press('#egTkIn', 'Enter');
  await p.fill('#egTkIn', 'Ligar para cartório'); await p.press('#egTkIn', 'Enter');
  await p.click('#egTkList li:first-child [data-act=tk-toggle]');
  ok(await p.$eval('#egTkList li:first-child .tx', e => getComputedStyle(e).textDecorationLine) === 'line-through', 'tarefa feita fica riscada');
  ok(!(await p.$eval('#egDone', e => e.classList.contains('ok'))) && (await p.textContent('#egPNum')) === '1/2', 'círculo ainda não marcado em 1/2');
  await p.click('#egTkList li:nth-child(2) [data-act=tk-toggle]');
  ok(await p.$eval('#egDone', e => e.classList.contains('ok')), 'círculo de visto em 2/2');
  await p.fill('#egTkIn', 'Mais uma'); await p.press('#egTkIn', 'Enter');
  ok(!(await p.$eval('#egDone', e => e.classList.contains('ok'))), 'tarefa nova desfaz o visto (2/3)');
  await p.click('#egTkList li:nth-child(3) [data-act=tk-toggle]');
  ok(await p.$eval('#egDone', e => e.classList.contains('ok')), 'visto volta em 3/3');
  await p.click('#egTkList li:nth-child(3) [data-act=tk-del]');
  ok((await p.$$eval('#egTkList .eg-titem', e => e.length)) === 2, 'x apaga a tarefa');

  // 7 jornada
  await p.click('[data-act=j-go]');
  await p.clock.runFor(2000); await p.waitForTimeout(1200);
  let tt = await p.title();
  ok(/^⏳ 4:59:5\d · Jornada$/.test(tt), 'título da aba conta a jornada: ' + tt);
  ok((await p.textContent('#egFEnd')) === '18:10', 'saída prevista 18:10');
  ok((await p.$$('[data-act=j-pause], [data-act=t-pause]')).length === 0, 'jornada sem botão de pausa');
  ok((await p.getAttribute('#egEgesp', 'href')) === 'https://egesp.tjgo.jus.br/' && (await p.getAttribute('#egEgesp', 'target')) === '_blank', 'botão do EGESP abre em nova aba');
  await p.click('[data-act=j-tol]');
  ok(await p.$eval('#egTol', e => e.classList.contains('on')), '+12 min ligado');
  ok((await p.textContent('#egTolSub')).includes('18:22'), 'limite do ponto 18:22: ' + await p.textContent('#egTolSub'));

  // 8 foco: contagem digitada, independente da jornada
  await p.fill('#egFH', '0'); await p.fill('#egFM', '15'); await p.fill('#egFL', 'Revisar ata');
  await p.click('[data-act=f-go]');
  await p.clock.runFor(3000); await p.waitForTimeout(1100);
  tt = await p.title();
  ok(/^🎯 14:5\d · ⏳ 4:5\d:\d\d · Jornada$/.test(tt), 'título mostra foco e jornada juntos: ' + tt);
  ok(/0:14:5\d/.test(await p.textContent('#egDig')), 'mostrador do foco com segundos: ' + await p.textContent('#egDig'));
  await p.click('[data-act=f-pause]'); await p.clock.runFor(60000); await p.waitForTimeout(1100);
  ok((await p.title()).startsWith('⏸ 14:5'), 'foco em pausa no título: ' + await p.title());
  ok(/^⏸ 14:5\d · ⏳ 4:5\d/.test(await p.title()), 'jornada segue contando com o foco pausado');
  await p.click('[data-act=f-resume]');

  // 9 recarregar: tudo persiste
  await p.reload(); await p.waitForTimeout(600);
  ok((await p.$$eval(rowsSel, e => e.filter(x => x.querySelector('[data-f=proc]').value).length)) === 2, 'pauta persiste');
  ok((await p.inputValue('#egOList textarea')) === 'Defensoria intimada', 'observação persiste');
  ok((await p.$$eval('#egTkList .eg-titem', e => e.length)) === 2, 'tarefas persistem');
  ok((await p.title()).startsWith('🎯'), 'foco segue depois de recarregar');

  // 10 fim do foco: aviso com o texto pedido
  await p.clock.runFor(15 * 60000); await p.waitForTimeout(1200);
  let ns = await p.evaluate(() => window.__notifs);
  ok(ns.some(n => n.t === 'Seu timer de foco finalizou. Parabéns!'), 'aviso do foco: ' + JSON.stringify(ns));

  // 11 cronômetro
  await p.click('[data-act=f-mode][data-mode=crono]');
  ok(await p.$eval('#egFTime', e => e.hidden), 'cronômetro não pede tempo');
  await p.click('[data-act=f-go]'); await p.clock.runFor(65000); await p.waitForTimeout(1100);
  ok(/0:01:0\d/.test(await p.textContent('#egDig')), 'cronômetro conta para cima: ' + await p.textContent('#egDig'));
  await p.click('[data-act=f-stop]');
  ok(/0:00:00/.test(await p.textContent('#egDig')), 'encerrar zera o cronômetro');
  await p.click('[data-act=f-mode][data-mode=cont]');

  // 12 rolagem: nada pula para o topo
  await p.fill('#egNIn', 'Modelo de certidão'); await p.press('#egNIn', 'Enter');
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(200);
  const y0 = await p.evaluate(() => scrollY);
  const days = await p.$$('#egDays .eg-day');
  await days[20].click();
  ok(!(await p.$eval('#egDlg', e => e.hidden)), 'clicar no dia abre a janela do dia');
  await p.fill('#egDText', 'Reunião com a supervisora'); await p.fill('#egDTime', '09:30'); await p.click('#egDSubmit');
  ok((await p.$$eval('#egDList .eg-ditem', e => e.length)) >= 1, 'evento aparece na janela');
  await p.keyboard.press('Escape');
  ok(await p.$eval('#egDlg', e => e.hidden), 'Esc fecha a janela');
  ok((await p.$$eval('#egDays .eg-ev', e => e.filter(x => x.textContent.includes('Reunião com a supervisora')).length)) === 1, 'evento escrito dentro do dia no calendário');
  await p.click('[data-act=c-novo]'); await p.click('#egDlg', { position: { x: 5, y: 5 } });
  ok(await p.$eval('#egDlg', e => e.hidden), 'clicar fora fecha a janela');
  await p.click('#egNList .eg-nc [data-act=n-pin]');
  await p.click('[data-act=c-next]'); await p.waitForTimeout(300);
  const y1 = await p.evaluate(() => scrollY);
  ok(Math.abs(y1 - y0) < 3 && y0 > 300, 'página não pulou para o topo (' + y0 + ' -> ' + y1 + ')');
  await p.click('[data-act="p-tab"][data-tab="retr"]');
  for (let i = 0; i < 10; i++) await p.click('[data-act="p-add"]');
  await p.$eval('#egGBody', e => e.scrollTop = 300);
  const s0 = await p.$eval('#egGBody', e => e.scrollTop);
  await p.click(rowsSel + ':nth-of-type(9) [data-act=p-degr]');
  await p.click(rowsSel + ':nth-of-type(9) [data-act=p-del]');
  const s1 = await p.$eval('#egGBody', e => e.scrollTop);
  ok(s0 > 100 && Math.abs(s1 - s0) < 3, 'rolagem da tabela mantida (' + s0 + ' -> ' + s1 + ')');

  // 13 fim da jornada com +12: dois avisos, o segundo em caixa alta
  const jst = await p.evaluate(() => JSON.parse(localStorage.getItem('estagio:v1')).jornada.start);
  await p.clock.setSystemTime(new Date(jst + 300 * 60000 + 1000)); await p.clock.runFor(1500); await p.waitForTimeout(1200);
  ns = await p.evaluate(() => window.__notifs);
  ok(ns.some(n => /Jornada de 5h concluída/.test(n.t)), 'aviso no fim das 5h (com +12)');
  ok((await p.title()).startsWith('⚠'), 'título avisa para bater o ponto: ' + await p.title());
  ok(await p.$eval('#egEgesp', e => e.classList.contains('alerta')), 'botão do EGESP pulsa');
  await p.clock.setSystemTime(new Date(jst + 312 * 60000 + 1000)); await p.clock.runFor(1500); await p.waitForTimeout(1200);
  ns = await p.evaluate(() => window.__notifs);
  const lim = ns.find(n => n.t === 'BATA SEU PONTO NO EGESP AGORA');
  ok(!!lim && lim.urg, 'aviso em caixa alta no limite, fica na tela até ela fechar');
  ok((await p.title()) === '✓ Jornada concluída', 'título depois do limite: ' + await p.title());

  // 14 sem +12: texto pedido
  await p.click('[data-act=j-reset]'); await p.click('[data-act=j-tol]');
  ok(!(await p.$eval('#egTol', e => e.classList.contains('on'))), '+12 desligado');
  await p.click('[data-act=j-go]');
  await p.clock.setSystemTime(new Date('2026-12-15T23:22:30-03:00')); await p.clock.runFor(1500); await p.waitForTimeout(1200);
  ns = await p.evaluate(() => window.__notifs);
  ok(ns.some(n => n.t === 'Finalizou sua jornada.' && n.b === 'Bata seu ponto no EGESP.'), 'aviso "Finalizou sua jornada. Bata seu ponto no EGESP."');

  // 15 meia-noite
  await p.clock.setSystemTime(new Date('2026-12-16T00:00:03-03:00')); await p.waitForTimeout(1500);
  ok((await p.$$eval('#egTkList .eg-titem', e => e.length)) === 0, 'à meia-noite as tarefas somem');
  ok((await p.textContent('#egTDate')) === '16 de dezembro de 2026', 'data muda à meia-noite');
  ok((await p.$$eval(rowsSel, e => e.length)) > 0, 'pautas continuam');
  ok(!(await p.content()).includes('Registro'), 'nenhum registro de horas');

  // 16 migração da v1
  const p2 = await ctx.newPage();
  await p2.addInitScript(() => localStorage.setItem('estagio:v1', JSON.stringify({ v: 1, timer: { start: 1 }, horas: { a: 1 }, foco: { min: 25 }, tarefas: { dia: 'x', itens: [] }, tab: 'rasc', pautas: { rasc: { rows: [{ id: 'a', data: '', hora: '10:00', proc: '1', aut: '', reu: 'X', mag: '', sit: '', acao: '', st: 'and', info: true, degr: true, pdf: false, obs: '' }], hist: [] } }, agenda: [], notas: [] })));
  await p2.goto('file://' + path); await p2.waitForTimeout(400);
  const mig = await p2.evaluate(() => JSON.parse(localStorage.getItem('estagio:v1') || 'null') || null);
  ok(await p2.$eval('#egGBody .eg-r[data-id] [data-act=p-degr]', e => e.classList.contains('on')), 'v1 -> v2: degravação marcada continua marcada');
  ok(!mig || (!mig.timer && !mig.horas), 'v1 -> v2: timer antigo e horas apagados');

  ok(errs.length === 0, 'sem erros no console: ' + errs.join(' | '));
  await b.close();
  console.log(fails ? fails + ' FALHAS' : 'TUDO OK');
})();
