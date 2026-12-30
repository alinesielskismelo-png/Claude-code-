/* página inicial povoada: sobe os arquivos pela caixa e organiza com pastas, etiquetas, corações e datas */
const fs = require('fs'), path = require('path');
exports.povoa = async (p, dir) => {
  const fs1 = fs.readdirSync(dir).map(f => path.join(dir, f)); await p.setInputFiles('#arq', fs1); await p.waitForSelector('#janela.jup'); await p.waitForFunction(n => document.querySelectorAll('.mc img').length === n, fs1.length, { timeout: 20000 }); await p.click('#janela [value=subir]');
  await p.waitForFunction(n => A.itens.length === n, fs1.length, { timeout: 15000 });
  await p.evaluate(() => {
    const P = (nome, cor) => { const x = { id: 'p' + A.pastas.length, nome, cor, mod: agora() }; A.pastas.push(x); return x.id; }, E = (nome, cor, pai) => { const x = { id: 'e' + A.etq.length, nome, cor, mod: agora(), ...(pai && { pai }) }; A.etq.push(x); return x.id; };
    const c = P('Civil', 'rosa'), pr = P('Processo', 'azul'), pe = P('Penal', 'laranja'), co = P('Constitucional', 'menta'), ar = P('Artigos e pesquisa', 'lilas'); P('Concursos', 'amarelo'); P('Provas antigas', 'vermelho');
    const s = E('Quinto semestre', '#D6246E'), pv = E('Prova', '#8455C4', s), rs = E('Resumo', '#2583BF', s); E('Primeira chamada', '#0F7C80', pv); const le = E('Lei seca', '#C2560F'); E('Ler com calma', '#2E8259');
    const i = n => A.itens.find(x => x.nome.startsWith(n)), H = 36e5, T = Date.now(), u = (n, h, o = {}) => Object.assign(i(n), { aberto: h == null ? 0 : T - h * H, mod: agora(), ...o });
    u('Direito das S', .2, { tags: [pv, le], fav: true }); u('Resumo', 2, { tags: [rs], fav: true }); u('Aula 9', 5, { tags: [s] }); u('Constituição', 27, { pasta: co, tags: [le], fav: true }); u('Manual', 50, { pasta: pr }); u('Caderno', 75, { pasta: pe, tags: [pv, rs, s] }); u('Direito das F', 98, { pasta: c, tags: [rs] }); u('Questões', 140, { pasta: c, tags: [pv] }); u('Artigo', 200, { pasta: ar }); u('Edital', null); u('Roteiro', null); u('Foto', 30);
    i('Direito das S').mk = { n: [['n1', 1, 'amarelo', 'Herdeiro necessário: descendente, ascendente e cônjuge.', 9], ['n2', 2, 'rosa', 'Rever antes da prova.', 7]] }; i('Constituição').mk = { n: [['n3', 11, 'azul', 'Garantido no art. 5º, inciso XXX.', 6]] }; i('Manual').mk = { n: [['n4', 40, 'amarelo', 'Comparar com o caderno.', 5]] };
    i('Direito das S').pares = { [i('Resumo').id]: T }; i('Constituição').pares = { [i('Artigo').id]: T - 9e6 }; i('Manual').pares = { [i('Caderno').id]: T - 2e7 };
    agenda('estante'); agenda('pastas'); agenda('etiquetas'); sala();
  }); await p.waitForTimeout(500);
};
