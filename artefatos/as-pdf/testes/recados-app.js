/* post-its do Início dentro do app do Mac: escrever sem internet, religar, ver no site, receber de outro aparelho, teclas e cada zoom.
   Mesmo preparo de app.js. SAIDA=pasta das imagens. node testes/recados-app.js */
const path = require('path'), { B, erros, liga, corta, abreMac, leitor, entra, prepara, fim } = require('./apoio-app.js');
const D = process.env.SAIDA || '.'; let falhas = 0, ultima; const ok = (t, c, x = '') => { if (!c) falhas++; console.log(c ? 'certo ' : 'ERRADO', t, c ? '' : JSON.stringify(x)?.slice(0, 600)); };
const foto = n => ultima.screenshot({ path: path.join(D, `rec-${n}.png`) }), txts = q => q.evaluate(() => A.rec.map(r => r.txt).sort().join('|'));
(async () => {
  const id = await prepara(['Inventário.pdf']); let c, p, q; const tela = { width: 1366, height: 633 };
  const kv = () => p.evaluate(id => fetch(`/api/artifacts/${id}/kv`).then(r => r.json()).then(j => Object.entries(j.kv).find(([k]) => /recados$/.test(k))), id);
  const espera = async (f, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms;) { const v = await f(); if (v) return v; await p.waitForTimeout(200); } return null; };
  /* sem internet */
  await corta(); ({ c, p } = await abreMac({ tela })); ultima = p; q = await leitor(p);
  ok('o quadro aparece sem internet, com papéis em branco', await q.locator('.mural .bco').count() === 3); ok('os outros quadros vazios também', await q.evaluate(() => [...document.querySelectorAll('#sala .tsec')].map(e => e.textContent).join()) === 'Recentes,Pastas,Favoritos,Ferramentas,Post-its,Etiquetas');
  await q.click('.mural .bco'); await p.keyboard.type('Prazo do recurso'); ok('escreve no papel', await q.evaluate(() => document.activeElement.value) === 'Prazo do recurso');
  /* as teclas do Mac com o cursor no papel */
  const tam = () => p.evaluate(() => Math.round(getComputedStyle(document.documentElement).getPropertyValue('--f') * 100));
  for (const [k, t] of [['=', 125], ['=', 150], ['-', 125], ['0', 110]]) { await p.keyboard.press('Meta+' + k); await p.waitForTimeout(150); ok(`⌘${k} muda o zoom e não perde o texto`, await tam() === t && await txts(q) === 'Prazo do recurso', [await tam(), await txts(q)]); }
  await p.keyboard.type(' amanhã'); ok('depois do zoom o cursor continua no papel', await txts(q) === 'Prazo do recurso amanhã', await txts(q));
  { const [x] = await Promise.all([p.waitForEvent('filechooser'), p.keyboard.press('Meta+o')]); ok('⌘O abre a escolha de arquivo', !!x); } await p.keyboard.press('Meta+f'); ok('⌘F vai para a busca e o papel fica escrito', await q.evaluate(() => document.activeElement.id === 'bcasa' && !document.querySelector('.rce') && !!document.querySelector('.rcd')));
  for (const t of [100, 110, 125, 150]) { await p.evaluate(t => dispatchEvent(new CustomEvent('as-pdf:tamanho', { detail: t })), t); await p.waitForTimeout(250); await q.evaluate(() => document.querySelector('.qmenta').scrollIntoView({ block: 'center' })); await p.waitForTimeout(150); ok(`${t}%: nada sai do quadro`, await q.evaluate(() => { const m = document.querySelector('.qmenta').getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.qmenta .cab *, .mural>*')].every(e => { const b = e.getBoundingClientRect(); return b.top >= m.top - 1 && b.bottom <= m.bottom + 1; }); })); await foto(t); }
  await p.keyboard.press('Meta+0'); await c.close();
  /* fechou e abriu, ainda sem internet */
  ({ c, p } = await abreMac({ tela })); ultima = p; q = await leitor(p); ok('fechou e abriu sem internet: continua lá', await txts(q) === 'Prazo do recurso amanhã', await txts(q)); await c.close();
  /* a internet volta */
  await liga(); ({ c, p } = await abreMac({ tela })); ultima = p; await p.waitForSelector('#lt-senha'); await entra(p); q = await leitor(p);
  const site = await espera(async () => { const e = await kv(); return e && JSON.stringify(e[1]).includes('amanhã') && e; }); ok('a internet voltou: a anotação está no site', !!site, await kv());
  /* outro aparelho escreve; ela está com o app aberto */
  if (site) { const [k, v] = site; v.itens.push({ id: 'doiphone1', em: Date.now(), m: Date.now(), txt: 'Escrito no iPhone', cor: 'azul' }); v.em = Date.now(); const r = await p.evaluate(([id, k, v]) => fetch(`/api/artifacts/${id}/kv`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: k, value: v }) }).then(async r => [r.status, (await r.text()).slice(0, 200)]), [id, k, v]); console.log('      gravou como outro aparelho', r.join(' '));
    await q.evaluate(() => A.sinc()); ok('o que foi escrito no iPhone chega ao app', await espera(async () => (await txts(q)).includes('iPhone')), await txts(q)); ok('e o do Mac continua', (await txts(q)).includes('amanhã')); }
  await q.click('.rcd:has-text("amanhã")'); await q.click('[data-recx]'); ok('excluído no app some do site', await espera(async () => { const e = await kv(); return e && !e[1].itens.some(i => /amanhã/.test(i.txt)) && e[1].itens.length === (site ? 1 : 0); }), await kv());
  await c.close(); fim(); ok('nenhum erro', !erros.length, [...new Set(erros)]); console.log(falhas ? falhas + ' falha(s)' : 'tudo certo'); process.exit(falhas ? 1 : 0);
})().catch(async e => { await ultima?.screenshot({ path: path.join(D, 'rec-falha.png') }).catch(() => {}); console.error(String(e.stack || e).slice(0, 1000)); process.exit(1); });
