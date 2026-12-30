/* leitura: duas páginas, cor da folha, tela cheia e ouvir (com uma voz de mentira) */
const { abre } = require('./apoio.js'); let ruim = 0; const ok = (n, v, x = '') => { console.log(v ? 'certo ' : 'FALHA ', n, v ? '' : x); if (!v) ruim++; };
(async () => {
  const t = await abre(), { p } = t; await p.addInitScript(() => {
    const f = window.__f = []; class U { constructor(t) { this.text = t; this.volume = 1; } } window.SpeechSynthesisUtterance = U; let vez = 0;
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ name: 'Luciana', lang: 'pt-BR', voiceURI: 'l' }, { name: 'Joana', lang: 'pt-PT', voiceURI: 'j' }, { name: 'Alex', lang: 'en-US', voiceURI: 'a' }], addEventListener() {}, cancel() { vez++; }, speak(u) { if (!u.volume) return; f.push(u.text); const v = ++vez, w = [...u.text.matchAll(/[\p{L}\p{N}]+/gu)]; let i = 0; const g = () => { if (v !== vez) return; if (window.__para) return setTimeout(g, 30); if (i >= w.length) return u.onend && u.onend({}); u.onboundary && u.onboundary({ name: 'word', charIndex: w[i++].index }); setTimeout(g, window.__passo ?? 15); }; setTimeout(g, 10); } } });
  }); await p.reload(); await t.leva('Direito das Sucessões.pdf');
  const e = f => p.evaluate(f), clica = s => p.click(s);
  await e(() => { A.pref.dir = true; direita(); ajusta(); });
  ok('sem atalhos no painel', !/atalho/i.test(await p.textContent('#dir')), await p.textContent('#dir'));
  ok('bolinhas da barra redondas', await e(() => [...document.querySelectorAll('.quatro button')].every(b => getComputedStyle(b).borderRadius === '50%')));
  await clica('[data-ler=ver][data-v=duas]'); await p.waitForTimeout(500);
  const pos = await e(() => [0, 1].map(i => A.f.get(i)?.el.getBoundingClientRect().toJSON())); ok('duas páginas lado a lado', pos[0] && pos[1] && Math.abs(pos[0].top - pos[1].top) < 2 && pos[1].left >= pos[0].right, JSON.stringify(pos));
  await clica('[data-ler=modo][data-v=pag]'); await p.waitForTimeout(400); ok('folha inteira cabe', await e(() => A.f.get(A.pag).el.offsetHeight <= mesa.clientHeight));
  await clica('[data-ler=ver][data-v=uma]'); await clica('[data-ler=modo][data-v=larg]');
  await p.waitForTimeout(500); for (const k of ['bege', 'escura']) { await clica(`[data-ler=papel][data-v=${k}]`); await p.waitForTimeout(500); ok('papel ' + k, await e(() => document.body.dataset.papel) === k); await p.screenshot({ path: process.env.SAIDA + `/papel-${k}.png` }); }
  await clica('[data-ler=papel][data-v=branca]');
  await e(() => { __para = 1; mesa.scrollTop = 0; }); await clica('[data-ler=ouvir]'); await p.waitForTimeout(500);
  ok('barra de ouvir aparece', await p.isVisible('#voz')); const f0 = await e(() => __f.slice()); ok('começa pelo texto', f0.length === 1, f0); await e(() => { __para = 0; __passo = 60; }); await p.waitForTimeout(250);
  ok('frase e palavra marcadas', await e(() => document.querySelectorAll('.lendo .fr').length > 0 && document.querySelectorAll('.lendo .pl').length > 0)); await p.screenshot({ path: process.env.SAIDA + '/ouvir.png' });
  await clica('#voz [data-z=p]'); const n = await e(() => __f.length); await p.waitForTimeout(500); ok('pausa', await e(() => __f.length) === n); await clica('#voz [data-z=p]'); await p.waitForTimeout(200); ok('continua na mesma frase', await e(() => __f.at(-1) === V.l[V.i].f));
  await clica('#voz [data-z="1"]'); await p.waitForTimeout(100); ok('próxima frase', await e(() => V.i) >= 1);
  await clica('#voz [data-z=v]'); await p.click('#menu button:has-text("1,5×")'); ok('velocidade', await e(() => A.pref.vel) === 1.5);
  await e(() => __passo = 0); await p.waitForFunction(() => V.p >= 1 && V.on, null, { timeout: 60000 }); ok('passa de página sozinho', await e(() => A.pag) >= 0);
  const pal = await e(async () => { const o = []; for (let i = 0; i < A.doc.n; i++) { const t = await textoDe(i); for (const f of frases(t.s)) { if (f.mp.length !== f.f.length || f.mp.some((v, j) => v === undefined || v < 0 || v >= t.s.length)) o.push(f.f); } } return o; }); ok('cada letra falada tem lugar na página', !pal.length, pal[0]);
  console.log((await e(() => __f)).slice(0, 14)); console.log(await e(() => ['O art. 1.829 do Código Civil trata da or-\ndem de vocação. Veja o § 1º, inc. II, p. 33.\nTÍTULO\nOutra frase aqui; e a sucessão legí-\ntima segue o nº 5.'].flatMap(s => frases(s).map(f => f.f))));
  await clica('#voz [data-z=x]'); ok('para e some', !(await p.isVisible('#voz')) && await e(() => !document.querySelector('.lendo rect')));
  await clica('[data-ler=tela]'); await p.waitForTimeout(400); ok('tela cheia esconde o resto', !(await p.isVisible('#barra')) && await p.isVisible('#sairtela')); await p.screenshot({ path: process.env.SAIDA + '/tela.png' }); await clica('#sairtela'); await p.waitForTimeout(300); ok('volta da tela cheia', await p.isVisible('#barra'));
  await t.leva('Digitalizado.pdf').catch(() => {}); await p.waitForTimeout(800); await e(() => ouve(0)); await p.waitForTimeout(500); ok('avisa que é só imagem', /digitalizado/.test(await p.textContent('#aviso')), await p.textContent('#aviso'));
  const er = t.erros.filter(x => !/readback/.test(x)); ok('sem erro na página', !er.length, er); console.log(ruim ? ruim + ' falhas' : 'tudo certo'); await t.b.close(); process.exit(ruim ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
