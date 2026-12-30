/* salvamento: dois aparelhos, banco fora do ar, banco lento, duas abas, nada disponível */
const { abre } = require('./apoio'), path = require('path'), PDF = 'Direito das Sucessões.pdf';
const kv = {}, rede = { cai: false, atraso: 0 }; let falhas = 0;
const ok = (n, c, x = '') => { if (!c) falhas++; console.log(c ? 'certo ' : 'ERRADO', n, x); };
const nuvem = async (c, p, semIdb) => {
  await c.exposeFunction('__le', async k => { await new Promise(r => setTimeout(r, rede.atraso)); if (rede.cai) throw Error('fora'); return kv[k]; });
  await c.exposeFunction('__poe', async (k, v) => { if (rede.cai) throw Error('fora'); if (v === null) delete kv[k]; else kv[k] = JSON.parse(JSON.stringify(v)); });
  await c.addInitScript(semIdb => { if (semIdb) Object.defineProperty(window, 'indexedDB', { get() { throw Error('bloqueado'); } });
    window.claude = { use: async n => ({ doc: p => ({ get: async () => { const v = await __le(p); return { exists: !!v, data: () => v }; }, set: v => __poe(p, v), delete: () => __poe(p, null) }) }) }; }, semIdb);
  await p.reload(); await p.waitForTimeout(300); };
const naNuvem = () => Object.entries(kv).filter(([k]) => /\/e-\d+$/.test(k)).flatMap(([, v]) => v.itens || []);
const poe = (p, id, pag = 0) => p.evaluate(([id, pag]) => faz([[id, null, { id, t: 'post', k: 'lisa', cor: 'rosa', p: pag, x: 50, y: 50, w: 90, h: 60, html: id, o: 1, fonte: 'arial', tam: 14 }]]), [id, pag]);
const ids = p => p.evaluate(() => [...A.m.keys()].sort().join()), reabre = async (a) => { await a.p.reload(); await a.p.waitForTimeout(500); await a.p.click('.fila [data-abre]'); await a.p.waitForTimeout(500); if (!await a.p.evaluate(() => !!A.doc)) await a.leva(PDF); await a.p.waitForTimeout(300); };
const novo = async semIdb => { const a = await abre(); await nuvem(a.c, a.p, semIdb); return a; };
(async () => {
  const [mac, fone] = await Promise.all([novo(), novo()]);
  await mac.leva(PDF); await poe(mac.p, 'm1'); await mac.p.waitForTimeout(1200);
  await fone.leva(PDF); await fone.p.waitForTimeout(300); await fone.p.waitForTimeout(700); await reabre(fone); ok('o celular recebe o que foi marcado no Mac', (await ids(fone.p)) === 'm1', await ids(fone.p));
  await Promise.all([poe(mac.p, 'm2'), poe(fone.p, 'f1')]); await mac.p.waitForTimeout(1300); await Promise.all([reabre(mac), reabre(fone)]);
  ok('os dois abertos ao mesmo tempo, nada se perde', (await ids(mac.p)) === 'f1,m1,m2' && (await ids(fone.p)) === 'f1,m1,m2', await ids(mac.p) + ' / ' + await ids(fone.p));
  await mac.p.evaluate(() => exclui('m1')); await poe(fone.p, 'f2'); await mac.p.waitForTimeout(3500); await Promise.all([reabre(mac), reabre(fone)]);
  ok('o que foi apagado não volta', (await ids(mac.p)) === 'f1,f2,m2' && (await ids(fone.p)) === 'f1,f2,m2', await ids(mac.p) + ' / ' + await ids(fone.p));
  await mac.p.evaluate(() => desfaz()); await mac.p.evaluate(() => exclui('m2')); await mac.p.evaluate(() => desfaz()); await mac.p.waitForTimeout(1200); await reabre(fone); ok('desfazer a exclusão devolve', (await ids(fone.p)).includes('m2'));
  /* colisão forçada: um aparelho passou por cima do outro */
  const kB = Object.keys(kv).find(k => k.includes('/m-') && k.endsWith('-0')), tiraB = id => { kv[kB] = { ...kv[kB], a: kv[kB].a.filter(i => i.id !== id) }; }, tem = id => kv[kB].a.some(i => i.id === id);
  tiraB('f2'); await reabre(fone); await fone.p.waitForTimeout(500); ok('colisão: ao abrir, o aparelho devolve o que faltava no banco', tem('f2'));
  await poe(mac.p, 'c1'); for (let i = 0; i < 100 && !tem('c1'); i++) await mac.p.waitForTimeout(20); tiraB('c1'); await mac.p.waitForTimeout(2200); ok('colisão: sem fechar, confere sozinho e manda de novo', tem('c1'));
  rede.cai = true; await poe(mac.p, 'm3'); await mac.p.waitForTimeout(1200); ok('banco fora do ar: guardou no aparelho', !Object.values(kv).some(v => JSON.stringify(v).includes('"m3"')) && (await mac.p.evaluate(() => Guarda.le('fila'))).length > 0); await mac.p.reload(); await mac.p.waitForTimeout(400); rede.cai = false; await mac.p.reload(); await mac.p.waitForTimeout(900);
  ok('banco voltou: a pendência foi enviada sozinha', Object.values(kv).some(v => JSON.stringify(v).includes('"m3"')));
  rede.atraso = 900; const novoAp = await abre(); await nuvem(novoAp.c, novoAp.p); await novoAp.leva('Processo gigante.pdf').catch(() => novoAp.leva(PDF)); await novoAp.p.waitForTimeout(6000); rede.atraso = 0; await novoAp.p.waitForTimeout(800);
  ok('banco lento: a estante dos outros aparelhos não some', naNuvem().some(i => i.nome === 'Direito das Sucessões'), naNuvem().length);
  await novoAp.p.waitForFunction(() => A.doc); await mac.leva(PDF).catch(() => {}); 
  /* mudar de folha entre dois blocos de 40 páginas */
  const mv = await mac.p.evaluate(async () => { const a = { id: 'mv', t: 'post', k: 'lisa', cor: 'rosa', p: 0, x: 1, y: 1, w: 9, h: 9, html: '', o: 1 }; faz([['mv', null, a]]); const z = A.m.get('mv'); A.tam[45] ||= [595, 842]; faz([['mv', z, { ...z, p: 45 }]]); await grava(); await new Promise(r => setTimeout(r, 300)); const l = await Promise.all([0, 1].map(b => Guarda.le(`m-${A.id}-${b}`))); return l.map(b => b.a.filter(x => x.id === 'mv').length).join(); });
  ok('marca que muda de folha fica só na folha nova', mv === '0,1', mv);
  const aba = await mac.c.newPage(); await aba.goto('http://localhost/'); await aba.waitForTimeout(400); await aba.click('.fila [data-abre]'); await aba.waitForFunction(() => A.doc); await Promise.all([poe(mac.p, 'aba1'), poe(aba, 'aba2')]); await aba.waitForTimeout(900);
  const l = await aba.evaluate(async () => (await Guarda.le(`m-${A.id}-0`)).a.map(x => x.id)); ok('duas abas somam', l.includes('aba1') && l.includes('aba2'), l.join());
  rede.cai = true; const nada = await novo(true); await nada.leva(PDF); await poe(nada.p, 'n1'); await nada.p.waitForTimeout(1500); ok('sem lugar nenhum para guardar, avisa', (await nada.p.textContent('#sit')).includes('Não guardou')); rede.cai = false; await nada.p.waitForTimeout(6500); ok('e grava quando volta', Object.values(kv).some(v => JSON.stringify(v).includes('"n1"')) && !(await nada.p.textContent('#sit')).includes('Não guardou'));
  const err = [mac, fone, novoAp, nada].flatMap(a => a.erros).filter(e => !/fora/.test(e)); ok('sem erro na página', !err.length, err.slice(0, 3).join(' | '));
  for (const a of [mac, fone, novoAp, nada]) await a.b.close(); console.log(falhas ? falhas + ' falha(s)' : 'tudo certo'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(String(e).slice(0, 900)); process.exit(1); });
