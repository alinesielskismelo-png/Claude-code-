/* Abre a página num navegador de teste. LIB = pasta com pdfjs-dist@3.11.174; PDFS = pasta com os arquivos de exemplo. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const LIB = process.env.LIB, LIBS = process.env.LIBS || path.join(process.env.S || '', 'libs/node_modules'), PDFS = process.env.PDFS, HTML = path.join(__dirname, '../as-pdf.html');
exports.PDFS = PDFS;
exports.abre = async (o = {}) => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1366, height: 660 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', ...o }), p = await c.newPage(), erros = [];
  await c.route('**/*', r => { const u = r.request().url(); if (u.startsWith('http://localhost/')) return r.fulfill({ contentType: 'text/html', body: fs.readFileSync(HTML) }); const m = u.match(/(pdf(\.worker)?\.min\.js)$/); if (m) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(LIB, 'build', m[1])) }); const l = u.match(/(jszip|docx-preview|pdf-lib|aiden0z-pptx-renderer\.browser\.es)(\.min)?\.js$/); if (l) return r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(LIBS, l[1].startsWith('aiden') ? '@aiden0z/pptx-renderer' : l[1], 'dist', l[1] + (l[2] || '') + '.js')) }); return u.startsWith('blob:') || u.startsWith('data:') ? r.continue() : r.abort(); });
  p.on('pageerror', e => erros.push(e.message + '\n' + (e.stack || '').split('\n')[1])); p.on('console', m => /error|warning/.test(m.type()) && !/ERR_FAILED/.test(m.text()) && erros.push(m.text()));
  await p.goto('http://localhost/');
  /* sobe pela caixa, como ela faria; se o arquivo já existe, ele só abre */
  const leva = async (n, o = {}) => { await p.setInputFiles('#arq', path.join(PDFS, n)); await p.waitForFunction(n => document.querySelector('#janela.jup') || A.id && A.doc && item(A.id).nome === n, n.replace(/\.[^.]+$/, ''), { timeout: 15000 }); if (await p.$('#janela.jup')) await p.click('#janela [value=abrir]'); await p.waitForFunction(n => { const f = A.f.get(A.pag || 0); return A.id && item(A.id).nome === n && f && f.sp && f.z; }, n.replace(/\.[^.]+$/, ''), { timeout: +process.env.LIM || 8000 }); };
  p.setDefaultTimeout(6000);
  /* ponto na tela de um trecho do texto da página que está à vista */
  const onde = (t, fim) => p.evaluate(([t, fim]) => { for (const F of A.f.values()) for (const s of F.sp || []) { const i = s.no.data.indexOf(t); if (i >= 0) { const r = document.createRange(); r.setStart(s.no, fim ? i + t.length - 1 : i); r.setEnd(s.no, fim ? i + t.length : i + 1); const q = r.getBoundingClientRect(); return [fim ? q.right - 1 : q.left + 1, q.top + q.height / 2]; } } throw Error('não achei ' + t); }, [t, fim]);
  const puxa = async (a, z, n = 8) => { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, { steps: n }); await p.mouse.move(...z, { steps: n }); await p.mouse.up(); };
  return { b, c, p, erros, leva, onde, puxa };
};
