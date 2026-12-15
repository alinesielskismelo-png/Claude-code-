// Ponte do site: título da aba + avisos (notify) passando pelo shim real, como no iframe do Workspace.
import { buildDocument } from '/home/claude/repo/lib/runner/build.ts';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve('playwright', { paths: [process.env.NODE_PATH || '/usr/lib/node_modules'] }));
const code = fs.readFileSync('/home/claude/repo/paineis/estagio/estagio-pagina.html', 'utf8');
const doc = buildDocument(code, 'html');
const b = await chromium.launch(); const p = await b.newPage();
const titles = []; const rpcs = []; const logs = [];
await p.exposeFunction('rec', (m) => { if (m.type === 'title') titles.push(m.title); if (m.type === 'rpc') rpcs.push(m); if (m.type === 'log') logs.push(m.message); });
await p.setContent('<html><body></body></html>');
await p.evaluate((doc) => {
  const ch = new MessageChannel();
  // finge o Runner: responde notify:state = granted e notify = true
  ch.port1.onmessage = (e) => { const m = e.data; window.rec(m); if (m.type === 'rpc') ch.port1.postMessage({ type: 'rpc:result', id: m.id, result: m.method === 'notify:state' ? 'granted' : m.method === 'notify:ask' ? 'granted' : true }); };
  window.__ART_BOOT = { kv: {}, port: ch.port2 };
  document.open(); document.write(doc); document.close();
}, doc);
await p.waitForTimeout(800);
await p.fill('#egFH', '0'); await p.fill('#egFM', '0');
await p.evaluate(() => { document.getElementById('egFM').value = '0'; });
await p.click('[data-act=j-go]');
await p.waitForTimeout(2300);
const bell = await p.textContent('#egBell');
console.log('titles:', titles.slice(-2), '| sino:', bell.trim(), '| rpcs:', rpcs.map(r => r.method));
let f = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) f++; };
ok(titles.some(t => /^⏳ \d:\d\d:\d\d · Jornada$/.test(t)), 'ponte do título');
ok(rpcs.some(r => r.method === 'notify:state') && /Avisos ativos/.test(bell), 'ponte dos avisos: estado lido pelo site');
// dispara um aviso real pelo caminho da página
await p.evaluate(() => window.claude.use('notify').then(n => n.send('Seu timer de foco finalizou. Parabéns!', '', { tag: 'foco' })));
await p.waitForTimeout(200);
const n = rpcs.find(r => r.method === 'notify');
ok(n && n.args[0] === 'Seu timer de foco finalizou. Parabéns!' && n.args[2] === 'foco', 'aviso chega ao site: ' + JSON.stringify(n && n.args));
console.log(f ? f + ' FALHAS' : 'PONTE OK', logs.length ? logs : '');
await b.close();
