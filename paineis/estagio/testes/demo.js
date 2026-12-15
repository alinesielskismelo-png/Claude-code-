// Estado de demonstração (nomes e números inventados)
module.exports = function demo() {
  const T0 = new Date('2026-12-15T13:00:00-03:00').getTime();
  const NOWT = new Date('2026-12-15T15:42:00-03:00').getTime();
  let n = 0; const id = () => 'd' + (++n);
  const nome = s => s.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/ (Da|De|Do|Dos|Das|E) /g, (m, w) => ' ' + w.toLowerCase() + ' ');
  const row = (data, hora, proc, reu, st, info, degr, pdf, obs) => ({ id: id(), data, hora, proc, aut: 'Ministério Público', reu: nome(reu), mag: 'Juiz Titular', sit: 'A Realizar', acao: 'Concluir', st, info, degr, pdf, obs: obs || '' });
  const vazia = () => ({ id: id(), data: '', hora: '', proc: '', aut: '', reu: '', mag: '', sit: '', acao: '', st: '', info: false, degr: '', pdf: false, obs: '' });
  return {
    v: 2,
    jornada: { start: T0, extra: true, fimManual: null, durMin: 300, av5: false, av12: false, egesp: false },
    foco: { modo: 'cont', h: 0, m: 40, lbl: 'Revisar rascunho da AIJ das 14:15', end: NOWT + 26 * 60000 + 32000, left: null, total: 40 * 60000, cStart: null, cAcc: 0 },
    tarefas: { dia: '2026-12-15', itens: [
      { id: id(), t: 'Juntar a ata da audiência de ontem', done: true, at: 1 },
      { id: id(), t: 'Conferir mandado de condução coercitiva', done: true, at: 2 },
      { id: id(), t: 'Responder a servidora sobre a pauta de janeiro', done: false, at: 3 },
      { id: id(), t: 'Separar os laudos da Retratação', done: false, at: 4 },
      { id: id(), t: 'Atualizar a planilha de degravações', done: false, at: 5 }
    ] },
    tab: 'rasc',
    pautas: {
      rasc: { rows: [
        row('07/01/2027', '13:45', '5761234.18', 'CARLOS EDUARDO MENDES SOUZA', 'ok', true, 'sim', true),
        row('07/01/2027', '14:15', '5708812.26', 'RAFAEL AUGUSTO LIMA PRADO', 'and', true, 'sim', false, 'Laudo ainda não juntado; perguntar à Defensoria.'),
        row('07/01/2027', '14:45', '5730451.90', 'JOSÉ ROBERTO ALVES TEIXEIRA', 'and', true, 'nao', false),
        row('07/01/2027', '15:15', '5699105.44', 'LEANDRO MOURA CASTRO', 'nao', false, '', false),
        row('07/01/2027', '15:45', '5742290.03', 'DIEGO HENRIQUE ROCHA', '', false, '', false)
      ], hist: [
        { id: 'h1', data: '10/12/2026', at: 1, rows: [
          row('10/12/2026', '13:45', '5611020.11', 'ANDERSON PAIVA NUNES', 'ok', true, 'sim', true),
          row('10/12/2026', '14:15', '5620044.72', 'FÁBIO CÉSAR DUARTE', 'ok', true, 'nao', true),
          row('10/12/2026', '14:45', '5633817.50', 'MATEUS VIEIRA GOMES', 'ok', true, 'sim', true),
          row('10/12/2026', '15:15', '5640099.08', 'PAULO SÉRGIO RAMOS', 'ok', true, 'sim', true),
          row('10/12/2026', '15:45', '5651177.36', 'RENATO DIAS FREITAS', 'ok', true, 'sim', true)] },
        { id: 'h2', data: '03/12/2026', at: 0, rows: [
          row('03/12/2026', '14:00', '5590331.40', 'VINÍCIUS COSTA BRAGA', 'ok', true, 'sim', true)] }
      ] },
      corr: { rows: [
        row('17/12/2026', '13:45', '5512908.77', 'GUSTAVO HENRIQUE SALES', 'ok', true, 'sim', true),
        row('17/12/2026', '14:15', '5520173.61', 'RODRIGO FERNANDES LUZ', 'ok', true, 'sim', true),
        row('17/12/2026', '14:45', '5538846.12', 'MARCELO ANTÔNIO REIS', 'and', true, 'sim', false),
        row('17/12/2026', '15:15', '5541620.95', 'THIAGO BARBOSA PINTO', 'nao', false, '', false),
        row('17/12/2026', '15:45', '5559304.28', 'BRUNO CARVALHO MELO', 'nao', false, '', false)
      ], hist: [] },
      retr: { rows: [
        row('18/12/2026', '09:00', '5487710.33', 'ÉDSON LUIZ MARTINS', 'and', true, '', false),
        row('18/12/2026', '09:20', '5490268.57', 'FELIPE ARAÚJO CUNHA', 'nao', false, '', false),
        vazia(), vazia()
      ], hist: [] }
    },
    agenda: [
      { id: id(), dia: '2026-12-15', hora: '16:30', t: 'Reunião rápida com a supervisora', tipo: 'comp', done: false },
      { id: id(), dia: '2026-12-15', hora: '', t: 'Enviar frequência do mês', tipo: 'tare', done: true },
      { id: id(), dia: '2026-12-17', hora: '13:30', t: 'Mutirão de audiências de Correção', tipo: 'even', done: false },
      { id: id(), dia: '2026-12-18', hora: '09:00', t: 'Retratações da manhã', tipo: 'comp', done: false },
      { id: id(), dia: '2026-12-19', hora: '', t: 'Entregar relatório de estágio', tipo: 'tare', done: false },
      { id: id(), dia: '2026-12-22', hora: '18:00', t: 'Confraternização do Juizado', tipo: 'even', done: false },
      { id: id(), dia: '2026-12-08', hora: '', t: 'Prazo do relatório parcial', tipo: 'tare', done: true }
    ],
    notas: [
      { id: id(), txt: 'Art. 16 da Lei Maria da Penha: a retratação só vale em audiência própria, antes do recebimento da denúncia.', cor: 'c2', pin: true, at: NOWT - 86400000 * 3 },
      { id: id(), txt: 'Ramal da secretaria: 3216-0000\nServidora da pauta: Márcia', cor: 'c1', pin: false, at: NOWT - 3600000 * 2 },
      { id: id(), txt: 'Ler depois: Súmula 589 do STJ (princípio da insignificância).', cor: 'c3', pin: false, at: NOWT - 86400000 },
      { id: id(), txt: 'Modelo de certidão: "Certifico que, nesta data…"', cor: 'c0', pin: false, at: NOWT - 86400000 * 5 }
    ],
    ncor: 'c1'
  };
};
