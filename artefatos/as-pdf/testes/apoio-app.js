/* preparo dos testes do app no computador: internet que se corta de verdade, site com o leitor, app instalado e com arquivos */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), net = require('net'), os = require('os');
const PDFS = process.env.PDFS, B = 'http://localhost:8787', HTML = fs.readFileSync(path.join(__dirname, '../as-pdf.html'), 'utf8');
let porta; const tubos = new Set();
const liga = () => new Promise(r => { porta = net.createServer(a => { const b = net.connect(8790, '127.0.0.1'); for (const x of [a, b]) { tubos.add(x); x.on('error', () => {}).on('close', () => { tubos.delete(x); a.destroy(); b.destroy(); }); } a.pipe(b).pipe(a); }).listen(8787, '127.0.0.1', r); });
const corta = () => new Promise(r => { porta.close(r); for (const t of tubos) t.destroy(); });
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'mac-'));
const erros = [];
/* antes: o que a página encontra pronto (relógio da janela, arquivos do Finder) */
const abreMac = async ({ url = '/as-pdf', tela = { width: 1366, height: 646 }, antes, ...o } = {}) => { const c = await chromium.launchPersistentContext(perfil, { channel: 'chromium', viewport: tela, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', args: ['--app=' + B + '/icon.svg'], ...o }); c.setDefaultTimeout(20000); await c.route(/gstatic|googleapis|copyrighted/, r => r.abort()); const p = c.pages()[0]; if (antes) await p.addInitScript(antes); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && erros.push(m.text())); await p.waitForLoadState().catch(() => {}); await p.goto(B + url); return { c, p }; };
const leitor = async p => { const q = await (await p.waitForSelector('.ap iframe')).contentFrame(); await q.waitForFunction(() => typeof A !== 'undefined' && document.body.dataset.tela && document.querySelector('#bapp'));
  /* o Playwright não conhece o zoom da moldura: o clique é do mouse de verdade, no lugar em que ela vê a peça */
  const fator = () => p.evaluate(() => { const i = document.querySelector('.ap iframe'); return i.getBoundingClientRect().width / i.clientWidth; });
  q.ponto = async (x, y) => { const f = await fator(); return [x * f, y * f]; };
  q.click = async s => { const l = q.locator(s).first(); await l.waitFor(); await l.scrollIntoViewIfNeeded(); let a = '', b; for (let i = 0; i < 40; i++) { b = await l.evaluate(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (a === '' + b) break; a = '' + b; await p.waitForTimeout(40); } await p.mouse.click(...await q.ponto(...b)); };
  return q; };
const entra = async p => { await p.fill('#lt-senha', 'teste123'); await p.click('.lt-btn'); await p.fill('#lt-codigo', '482915'); };
const sobe = async (q, n) => { const nome = n.replace(/\.[^.]+$/, ''); await q.setInputFiles('#arq', path.join(PDFS, n)); await q.waitForFunction(n => document.querySelector('#janela.jup') || A.id && A.doc && item(A.id).nome === n, nome); if (await q.$('#janela.jup')) await q.click('#janela [value=abrir]'); await q.waitForFunction(n => A.id && A.doc && item(A.id).nome === n && A.f.get(A.pag || 0)?.z, nome); };
const abre = async (q, n) => { await q.evaluate(() => { casa(); vai('arqs'); }); await q.click(`#sala .arq:has(b[title*="${n}"]) .cp`); await q.waitForFunction(n => A.id && A.doc && item(A.id).nome.includes(n) && A.f.get(A.pag || 0)?.z, n, { polling: 16 }); };
/* deixa o app com os arquivos dentro, tudo no site, e fecha */
async function prepara(arquivos) {
  await liga(); const { c, p } = await abreMac({ url: '/login?next=/as-pdf' }); await p.fill('#lt-senha', 'teste123'); await p.click('.lt-btn'); await p.waitForURL(u => u.pathname === '/as-pdf');
  const api = (u, m = 'GET', d) => p.evaluate(([u, m, d]) => fetch(u, { method: m, headers: d ? { 'content-type': 'application/json' } : {}, body: d ? JSON.stringify(d) : undefined }).then(r => r.json()), [u, m, d]);
  for (const a of (await api('/api/artifacts')).artifacts) await api('/api/artifacts/' + a.id, 'DELETE');
  const id = (await api('/api/artifacts', 'POST', { code: HTML, title: 'AS PDF', tags: [], filename: 'x.html' })).artifact.id; await api('/api/app/codigo', 'POST', { codigo: '482915' });
  await p.goto(B + '/as-pdf'); await p.waitForSelector('.ap-senha'); await entra(p); const q = await leitor(p); for (const n of arquivos) await sobe(q, n);
  await q.waitForFunction(() => A.itens.every(i => i.nuv)); await p.waitForFunction(() => caches.open('as-pdf-app').then(c => c.match('/as-pdf')).then(Boolean)); await p.waitForTimeout(2500); await c.close(); return id;
}
const fim = () => fs.rmSync(perfil, { recursive: true, force: true });
module.exports = { B, HTML, PDFS, perfil, erros, liga, corta, abreMac, leitor, entra, sobe, abre, prepara, fim };
