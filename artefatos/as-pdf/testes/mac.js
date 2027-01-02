/* o app no limite de um MacBook Air 11" de 2015 (tela 1366×768, 4 GB, processador lento): tempo e memória, sem internet.
   Mesmo preparo de app.js. PDFS com "Autos digitalizados.pdf" (120 folhas escaneadas a 200 dpi) e Processo gigante.pdf.
   GRUPO=mac usa /sys/fs/cgroup/{cpu,memory}/mac: metade da força do processador e o teto de memória do grupo. node testes/mac.js */
const fs = require('fs'), { execSync } = require('child_process'), { perfil, corta, abreMac, leitor, abre, prepara, fim } = require('./apoio-app.js'), G = process.env.GRUPO;
const procs = () => execSync(`pgrep -f ${perfil} || true`).toString().trim().split('\n').filter(Boolean);
/* soma do PSS: a memória de verdade, sem contar duas vezes o que os processos dividem */
const mem = () => { let s = 0; for (const x of procs()) try { s += +/^Pss:\s+(\d+)/m.exec(fs.readFileSync(`/proc/${x}/smaps_rollup`, 'utf8'))[1]; } catch {} return Math.round(s / 1024); };
const prende = () => { if (G) for (const x of procs()) for (const k of ['cpu', 'memory']) try { fs.writeFileSync(`/sys/fs/cgroup/${k}/${G}/cgroup.procs`, x); } catch {} };
const diz = (t, v, u = 'ms') => console.log(t.padEnd(46), v, u);
const nitida = (q, i) => q.waitForFunction(i => { const f = A.f.get(i); return f && f.z && Math.abs(f.z - A.z) < 1e-6; }, i, { polling: 16 });
(async () => {
  await prepara(['Autos digitalizados.pdf', 'Processo gigante.pdf']); await corta(); let c, p, q;

  const vigia = setInterval(prende, 20); let t = Date.now(); ({ c, p } = await abreMac()); q = await leitor(p); diz('abrir o app, sem internet', Date.now() - t); await p.waitForTimeout(1500); prende(); diz('memória no início', mem(), 'MB');
  for (const n of ['Autos digitalizados', 'Processo gigante']) {
    await q.evaluate(() => { casa(); vai('arqs'); }); await p.waitForTimeout(600); t = Date.now(); await abre(q, n); diz(`abrir "${n}"`, Date.now() - t); await p.waitForTimeout(1500);
    const l = []; for (let i = 0; i < 6; i++) { const a = await q.evaluate(() => A.pag); t = Date.now(); await q.evaluate(a => irPara(a + 1), a); await nitida(q, a + 1); l.push(Date.now() - t); await p.waitForTimeout(700); } diz('  passar a folha', l.join(' '));
    t = Date.now(); await q.evaluate(() => irPara(70)); await nitida(q, 70); diz('  pular para a folha 71', Date.now() - t);
    /* rolagem contínua: quadros por segundo e pior travada */
    const r = await q.evaluate(() => new Promise(ok => { const m = document.querySelector('#mesa'), f = []; let a = performance.now(); const t0 = a; (function vai(x) { const b = performance.now(); f.push(b - a); a = b; m.scrollTop += 14; if (b - t0 < 4000) requestAnimationFrame(vai); else ok([Math.round(f.length / 4), Math.round(Math.max(...f)), f.filter(x => x > 100).length]); })(); })); diz('  rolar 4 s: quadros/s, pior parada, paradas', r.join(' · '), '');
    { const m = await q.evaluate(() => { const r = document.querySelector('#mesa').getBoundingClientRect(); return [r.x + r.width / 2, r.y + 200]; }); await p.mouse.move(...m); const s = await q.evaluateHandle(() => { const f = []; let a = performance.now(), on = 1; (function v() { const b = performance.now(); f.push(b - a); a = b; if (on) requestAnimationFrame(v); })(); return { fim: () => { on = 0; return [Math.round(Math.max(...f)), f.filter(x => x > 100).length]; } }; }); await p.keyboard.down('Control'); for (let i = 0; i < 20; i++) { await p.mouse.wheel(0, i < 10 ? -12 : 12); await p.waitForTimeout(16); } await p.keyboard.up('Control'); t = Date.now(); const pg = await q.evaluate(() => A.pag); await nitida(q, pg); diz('  pinça: nítida depois de soltar', Date.now() - t); diz('  pinça: pior parada, paradas', (await s.evaluate(o => o.fim())).join(' · '), ''); await q.evaluate(() => zoom('larg')); }
    let pico = 0; for (let i = 0; i < 90; i += 3) { await q.evaluate(i => irPara(i), i); await p.waitForTimeout(220); if (i % 15 === 0) pico = Math.max(pico, mem()); } await p.waitForTimeout(1500); diz('  memória depois de percorrer 90 folhas', mem() + ' (pico ' + pico + ')', 'MB');
  }
  await q.evaluate(() => casa()); await p.waitForTimeout(2500); diz('memória de volta ao início', mem(), 'MB'); clearInterval(vigia); await c.close(); fim(); process.exit(0);
})().catch(e => { console.error(String(e.stack || e).slice(0, 900)); process.exit(1); });
