import { test } from "node:test";
import assert from "node:assert/strict";
import { listar, nomeDoAparelho, registrar } from "../lib/acessos.ts";
import { createSessionToken, criarComprovante, readSession } from "../lib/auth.ts";
import { type Banco, conferir, confirmar, iniciar, limparTentativas, podeTentar } from "../lib/doisFatores.ts";
import { barrar, ehEntrada, proteger, regrasDaPagina } from "../lib/firewall.ts";
import { safeNext } from "../lib/google.ts";
import { permitirGoogle, podeUsarGoogle } from "../lib/permissoes.ts";
import { codigoDoPasso, passoEm } from "../lib/totp.ts";

process.env.APP_PASSWORD = "senha-de-teste";
delete process.env.SESSION_SECRET;

const S = "https://site.exemplo";
const status = (caminho: string, init?: RequestInit) => barrar(new Request(S + caminho, init))?.status ?? null;

function banco() {
  const m = new Map<string, string>();
  const db: Banco = {
    getSetting: async (k) => m.get(k) ?? null,
    setSetting: async (k, v) => void (v === null ? m.delete(k) : m.set(k, v)),
    listSettingKeys: async (p) => [...m.keys()].filter((k) => k.startsWith(p)),
    deleteSettings: async (ks) => ks.forEach((k) => m.delete(k)),
  };
  return { m, db };
}

test("filtro barra varreduras, ferramentas de ataque e endereços malformados", () => {
  for (const c of ["/.env", "/.git/config", "/%2eenv", "/wp-login.php", "/xmlrpc.php", "/backup.sql", "/config.yml", "/phpmyadmin/", "/_next/image?url=https://x.com/a.png", "/cdn-cgi/image/w=1/https://x.com"]) {
    assert.equal(status(c), 404, c);
  }
  assert.equal(status("/%zz"), 400);
  assert.equal(status("/a%00b"), 400);
  assert.equal(status("/a/%2e%2e%2fb"), 400);
  assert.equal(status("/login", { headers: { "user-agent": "sqlmap/1.8" } }), 403);
  assert.equal(status("/", { method: "PROPFIND" }), 405);
  assert.equal(status("/?a=" + "x".repeat(9000)), 414);
});

test("filtro deixa passar tudo o que o site usa", () => {
  const id = "83e308e8-60d2-4734-a853-4109091b4da8";
  for (const c of ["/", "/login?next=%2Fview%2F1", "/biblioteca", `/view/${id}`, `/artifacts/${id}`, "/seguranca", "/import", `/_blob/${"a-_B".repeat(8)}`, "/run/shell?v=2&parent=https%3A%2F%2Fsite.exemplo", "/icon.svg", "/api/auth/google/callback?state=a&code=4%2F0Ab", `/api/artifacts/${id}/kv?since=2026-12-28T10:00:00.000Z`, "/copyrighted-68a846584421b5fc.html", "/.well-known/security.txt"]) {
    assert.equal(status(c), null, c);
  }
  const da = { origin: S, "sec-fetch-site": "same-origin" };
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) assert.equal(status("/api/artifacts", { method, headers: da }), null);
});

test("outro site não consegue mudar dados", () => {
  assert.equal(status("/api/login", { method: "POST", headers: { "sec-fetch-site": "cross-site" } }), 403);
  assert.equal(status("/api/login", { method: "POST", headers: { "sec-fetch-site": "same-site" } }), 403);
  assert.equal(status("/api/login", { method: "POST", headers: { origin: "https://outro.exemplo" } }), 403);
  assert.equal(status("/api/login", { method: "POST", headers: { origin: "null" } }), 403);
});

test("limite pequeno só nas rotas abertas", () => {
  const e = (c: string, method = "POST") => ehEntrada(new Request(S + c, { method }));
  assert.ok(e("/api/login") && e("/api/login/codigo") && e("/api/contato"));
  assert.ok(!e("/api/login", "GET") && !e("/api/artifacts") && !e("/login", "GET"));
});

test("cabeçalhos: protege páginas e API sem mexer nas fotos nem na página dos artefatos", () => {
  const api = proteger(new Response("{}"), "/api/artifacts").headers;
  assert.equal(api.get("x-frame-options"), "DENY");
  assert.equal(api.get("cache-control"), "no-store");
  assert.match(api.get("content-security-policy")!, /frame-ancestors 'none'/);
  const foto = proteger(new Response("x", { headers: { "cross-origin-resource-policy": "cross-origin", "cache-control": "public" } }), "/_blob/a").headers;
  assert.equal(foto.get("cross-origin-resource-policy"), "cross-origin");
  assert.equal(foto.get("cache-control"), "public");
  assert.equal(foto.get("x-frame-options"), null);
  assert.equal(proteger(new Response("x"), "/run/shell").headers.get("x-frame-options"), null);
  const csp = regrasDaPagina("abc", "https://run.exemplo/");
  assert.match(csp, /frame-src https:\/\/run\.exemplo;/);
  assert.ok(!/script-src[^;]*unsafe-inline/.test(csp));
});

test("senha: limite por endereço, total só para desconhecidos, e o aparelho dela nunca fica trancado", async () => {
  const { db } = banco();
  const t = Date.now();
  for (let i = 0; i < 8; i++) assert.ok(await podeTentar(db, "entrada", "1.1.1.1", t));
  assert.equal(await podeTentar(db, "entrada", "1.1.1.1", t), false);
  let aceitas = 8;
  for (let i = 0; i < 100; i++) if (await podeTentar(db, "entrada", `9.9.9.${i}`, t)) aceitas++;
  assert.equal(aceitas, 40);
  assert.ok(await podeTentar(db, "conhecido", "aparelho-dela", t));
  assert.ok(await podeTentar(db, "entrada", "1.1.1.1", t + 15 * 60_000));
});

test("acertar a senha não zera a contagem do código do aplicativo", async () => {
  const { db } = banco();
  const t = Date.now();
  const chave = await iniciar(db);
  await confirmar(db, await codigoDoPasso(chave, passoEm(t)), t);
  const ruim = (await codigoDoPasso(chave, passoEm(t))) === "111111" ? "222222" : "111111";
  for (let i = 0; i < 5; i++) await conferir(db, ruim, "1.1.1.1", t);
  await limparTentativas(db, "1.1.1.1", t, "entrada");
  assert.equal(await conferir(db, ruim, "1.1.1.1", t), "limite");
});

test("sair dos outros aparelhos: sessão criada antes deixa de valer, a nova vale", async () => {
  const antes = new Date(Date.now() - 1000);
  const velha = await createSessionToken("senha", antes);
  assert.equal(await readSession(velha), "senha");
  const corte = Date.now();
  assert.equal(await readSession(velha, corte), null);
  assert.equal(await readSession(await createSessionToken("senha"), corte), "senha");
  // mudar a hora de criação dentro do cookie quebra a assinatura
  const p = velha.split(".");
  p[2] = String(corte + 1);
  assert.equal(await readSession(p.join("."), corte), null);
  assert.equal(await readSession(await criarComprovante("conhecido", "x", 600)), null);
});

test("destino do login não sai do site, nem com tabulação ou barra invertida", () => {
  for (const x of ["/\t/fora.com", "/\\fora.com", "/\n/fora.com", "//fora.com", "/.//fora.com", "https://fora.com", "javascript:alert(1)"]) assert.equal(safeNext(x), "/", JSON.stringify(x));
  assert.equal(safeNext("/view/1?a=b#c"), "/view/1?a=b#c");
});

test("registro de acessos: erros não apagam as entradas certas", async () => {
  const { db } = banco();
  const req = new Request(S, { headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/143.0 Safari/537.36", "x-lugar": encodeURIComponent("Goiânia, BR") } });
  const t = Date.now();
  await registrar(db, req, "1.1.1.1", "entrou", t);
  for (let i = 1; i <= 100; i++) await registrar(db, req, "6.6.6.6", "senha-errada", t + i);
  const l = await listar(db);
  assert.equal(l.length, 2);
  assert.equal(l[0].vezes, 40);
  assert.deepEqual(l.at(-1), { em: new Date(t).toISOString(), resultado: "entrou", aparelho: "Chrome no Mac", lugar: "Goiânia, BR", ip: "1.1.1.1" });
  assert.equal(nomeDoAparelho("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Version/19.0 Mobile/15E148 Safari/604.1"), "Safari no iPhone");
  assert.equal(nomeDoAparelho("curl/8"), "Aparelho não identificado");
});

test("Google: artefatos antigos continuam, os novos precisam de permissão", async () => {
  const { db } = banco();
  assert.ok(await podeUsarGoogle(db, { id: "a", createdAt: "2026-11-25T10:00:00+00:00" }));
  const novo = { id: "b", createdAt: "2026-12-30T10:00:00.000Z" };
  assert.equal(await podeUsarGoogle(db, novo), false);
  await permitirGoogle(db, "b");
  assert.ok(await podeUsarGoogle(db, novo));
  await permitirGoogle(db, "a", false);
  assert.equal(await podeUsarGoogle(db, { id: "a", createdAt: "2026-11-25T10:00:00Z" }), false);
});

test("bloqueio aparece uma vez nos acessos a cada 15 minutos", async () => {
  const m = new Map<string, string>();
  const db: Banco = { getSetting: async (k) => m.get(k) ?? null, setSetting: async (k, v) => void m.set(k, v ?? "") } as Banco;
  const req = new Request("https://site.exemplo/api/login");
  const t = Date.now();
  for (const min of [0, 1, 14, 16]) await registrar(db, req, "6.6.6.6", "bloqueado", t + min * 60_000);
  assert.equal((await listar(db)).reduce((n, a) => n + (a.vezes ?? 1), 0), 2);
});
