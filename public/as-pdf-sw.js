/*
 * App do AS PDF: guarda no computador a página, o programa, as letras e as bibliotecas, para abrir sem internet.
 * Cuida só de /as-pdf. Os dados dela (marcações e arquivos) não passam por aqui: ficam em lib/client/aparelho.ts.
 */
const CAIXA = "as-pdf-app";
const PAGINA = "/as-pdf";
/** Uma resposta que nunca chega não pode prender a atualização: a próxima tentativa começa do que já veio. */
const PRAZO = 60_000;
/** Muda o nome do arquivo quando a biblioteca muda de versão (scripts/as-pdf-app/pecas.py). */
const PECAS = [
  "letras-1.css", "pdf-3.11.174.js", "pdf.worker-3.11.174.js", "jszip-3.10.1.js", "docx-preview-0.4.1.js",
  "pdf-lib-1.17.1.js", "pptx-renderer-1.4.0.js", "icone-256.png",
].map((n) => "/as-pdf-app/" + n);

/** Baixa a versão nova inteira e só então troca a página. Se algo falhar no meio, a versão que já estava continua valendo. */
async function atualizar() {
  const c = await caches.open(CAIXA);
  const r = await fetch(PAGINA, { cache: "no-store", credentials: "same-origin", signal: AbortSignal.timeout(PRAZO) });
  // Sem sessão o site responde com a tela de senha: isso não é o app.
  if (!r.ok || r.redirected) throw new Error("sem acesso");
  const html = await r.clone().text();
  const programa = new Set(html.replace(/\\/g, "").match(/\/_next\/static\/[^"'\s<>)]+/g) || []);
  const precisa = new Set(PECAS);
  for (const p of programa) precisa.add(p);
  for (const p of precisa) await guardar(c, p);
  // Imagens e letras que o estilo e o programa chamam (a foto da tela de senha, por exemplo).
  for (const p of programa) {
    if (!/\.(css|js)(\?|$)/.test(p)) continue;
    const t = await (await c.match(p)).text();
    for (const m of t.match(/\/_next\/static\/media\/[^"'\s<>)\\]+/g) || []) { precisa.add(m); await guardar(c, m); }
  }
  await c.put(PAGINA, r);
  for (const k of await c.keys()) {
    const u = new URL(k.url), p = u.pathname + u.search;
    if (p !== PAGINA && !precisa.has(p)) await c.delete(k);
  }
}

async function guardar(c, p) {
  if (await c.match(p)) return;
  const r = await fetch(p, { credentials: "same-origin", signal: AbortSignal.timeout(PRAZO) });
  if (!r.ok || r.redirected) throw new Error("não veio " + p);
  await c.put(p, r);
}

let vez = null;
const umaVez = () => (vez ||= atualizar().finally(() => { vez = null; }));

self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(umaVez()); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("message", (e) => {
  if (e.data !== "atualizar") return;
  const porta = e.ports[0];
  e.waitUntil(umaVez().then(() => porta && porta.postMessage(true), () => porta && porta.postMessage(false)));
});

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const pagina = e.request.mode === "navigate" && u.pathname === PAGINA;
  if (!pagina && !u.pathname.startsWith("/_next/static/") && !u.pathname.startsWith("/as-pdf-app/")) return;
  e.respondWith((async () => {
    const c = await caches.open(CAIXA);
    return (await c.match(pagina ? PAGINA : u.pathname + u.search)) || fetch(e.request);
  })());
});
