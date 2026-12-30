/**
 * A ligação inteira, do jeito que o Claude faz, contra uma cópia do site: cliente MCP oficial + navegador de verdade.
 * Antes: npm run cf:build na raiz, .dev.vars com APP_PASSWORD=teste123 e APP_ORIGIN=http://localhost:8787, npx wrangler dev --port 8787.
 * Uso, nesta pasta: node scripts/site.mjs [pasta das fotos]. Só usa os dados inventados de exemplo/.
 */
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";

const { chromium, devices } = createRequire(import.meta.url)("playwright");
const B = "http://localhost:8787";
const RETORNO = "https://claude.ai/api/mcp/auth_callback";
const FOTOS = process.argv[2];
let ruins = 0;
const ok = (c, m) => { console.log((c ? "ok    " : "FALHA ") + m); if (!c) ruins++; };

const br = await chromium.launch();
const pc = await br.newContext({ viewport: { width: 1242, height: 820 }, deviceScaleFactor: 2 });
const cel = await br.newContext({ ...devices["iPhone 15"] });
for (const x of [pc, cel]) x.setDefaultTimeout(10_000);
// ENDERECO: o link que aparece nas fotos, no lugar do localhost.
for (const x of [pc, cel]) await x.route("**/api/claude/ligacao", async (r) => {
  if (!process.env.ENDERECO || r.request().method() !== "GET") return r.continue();
  const res = await r.fetch();
  return r.fulfill({ response: res, json: { ...(await res.json()), endereco: process.env.ENDERECO } });
});
const foto = async (p, n, op = {}) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/${n}.png`, ...op }); };
const entrar = async (p) => { await p.fill("#lt-senha", "teste123"); await p.click(".lt-btn"); };

function cliente() {
  const g = {};
  const provider = {
    redirectUrl: RETORNO,
    clientMetadata: { client_name: "Claude", redirect_uris: [RETORNO], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none" },
    state: () => "estado-de-teste",
    clientInformation: () => g.info, saveClientInformation: (x) => { g.info = x; },
    tokens: () => g.tokens, saveTokens: (x) => { g.tokens = x; },
    redirectToAuthorization: (u) => { g.url = u; },
    saveCodeVerifier: (v) => { g.v = v; }, codeVerifier: () => g.v,
    saveDiscoveryState: (x) => { g.d = x; }, discoveryState: () => g.d,
    invalidateCredentials: (q) => { if (q !== "client") delete g.tokens; },
  };
  const novo = () => new StreamableHTTPClientTransport(new URL(B + "/mcp"), { authProvider: provider });
  return { g, novo };
}
/** Abre a página de confirmação e devolve o endereço de volta ao Claude, sem sair para a internet. */
async function volta(p, clicar) {
  let url;
  await p.route("https://claude.ai/**", (r) => { url = r.request().url(); return r.fulfill({ body: "voltou" }); });
  await p.click(clicar);
  await p.waitForURL("https://claude.ai/**");
  return new URL(url);
}

const p = await pc.newPage();
await p.goto(B + "/login?next=/seguranca");
await entrar(p);
await p.waitForSelector(".sg-passos");
const pasta = ".wrangler/state/v3/d1/miniflare-D1DatabaseObject/";
const raiz = new URL("../../../", import.meta.url).pathname + pasta;
const db = new DatabaseSync(raiz + readdirSync(raiz).find((f) => f.endsWith(".sqlite") && f !== "metadata.sqlite"));
db.exec("pragma busy_timeout=5000; delete from app_settings where key like 'claude:%'; delete from artifact_kv where key like 'db:%'");
const cartao = p.locator(".sg-card", { has: p.getByRole("heading", { name: "Claude", exact: true }) });
ok(/Desligado/.test(await cartao.innerText()), "Segurança mostra desligado e os passos");
await foto(cartao, "seguranca-desligado");

const { g, novo } = cliente();
let t = novo();
await new Client({ name: "teste", version: "1" }).connect(t).then(() => ok(false, "sem chave não entra"), () => ok(Boolean(g.url), "sem chave: o Claude é mandado para a confirmação"));

const c = await cel.newPage();
await c.goto(g.url.href);
ok(c.url().includes("/login?next="), "sem sessão, pede a senha do site antes");
await entrar(c);
await c.waitForSelector(".lc-acoes");
ok(/quer ler a sua Pesquisa/.test(await c.innerText("h1")), "depois da senha, volta para a confirmação");
ok(await c.evaluate(() => document.documentElement.scrollWidth <= screen.width), "cabe no celular");
await foto(c, "confirmar-celular", { fullPage: true });
await p.goto(g.url.href); await foto(p, "confirmar-computador");

const nao = await volta(p, ".lc-nao");
ok(nao.searchParams.get("error") === "access_denied" && !nao.searchParams.has("code"), "Agora não: nada é liberado");
const sim = await volta(c, ".lc-acoes .lt-btn");
ok(sim.searchParams.get("state") === "estado-de-teste" && sim.searchParams.get("iss") === B, "Permitir: volta ao Claude com o mesmo estado");
await t.finishAuth(sim.searchParams.get("code"), sim.searchParams.get("iss") ?? undefined);

const conectar = async () => { const k = new Client({ name: "teste", version: "1" }); await k.connect(novo()); return k; };
let k = await conectar();
ok((await k.listTools()).tools.length === 7, "sete ferramentas");
const semBase = await k.callTool({ name: "pesquisa_ver_panorama", arguments: {} });
ok(semBase.isError && /abrir a Pesquisa no Painel/.test(semBase.content[0].text), "sem a cópia da base: diz o que fazer");

const PAINEL = "83e308e8-60d2-4734-a853-4109091b4da8";
const por = db.prepare("insert or replace into artifact_kv (artifact_id, key, value, updated_at) values (?, ?, ?, ?)");
for (const n of ["base", "estado"]) por.run(PAINEL, `db:pesquisaesp/${n}`, readFileSync(new URL(`../exemplo/${n}.json`, import.meta.url), "utf8"), new Date().toISOString());
const fontes = await k.callTool({ name: "pesquisa_buscar_fontes", arguments: { formato: "json" } });
ok(!fontes.isError && fontes.structuredContent.total > 0, `lê do banco: ${fontes.structuredContent?.total} fontes`);

db.exec(`update app_settings set value = json_set(value, '$.acessoVence', 1) where key like 'claude:lig:%'`);
const antes = g.tokens.access_token;
k = await conectar();
ok(g.tokens.access_token !== antes && (await k.listTools()).tools.length === 7, "chave vencida: renova sozinho");

ok(!db.prepare("select value from app_settings where key like 'claude:%'").all().some((r) => r.value.includes(g.tokens.access_token) || r.value.includes(g.tokens.refresh_token)), "nenhuma chave legível no banco");
const semCookie = await fetch(B + "/api/artifacts", { headers: { authorization: `Bearer ${g.tokens.access_token}` } });
ok(semCookie.status === 401, "a chave do Claude não abre o resto do site");

await p.goto(B + "/seguranca");
await p.waitForSelector("text=Última leitura em");
await foto(cartao, "seguranca-ligado");
await cartao.getByRole("button", { name: "Desligar" }).click();
await cartao.getByRole("button", { name: "Desligar o Claude" }).click();
await cartao.locator("text=Desligado").waitFor();
const morta = await fetch(B + "/mcp", { method: "POST", headers: { authorization: `Bearer ${g.tokens.access_token}`, "content-type": "application/json" }, body: "{}" });
ok(morta.status === 401, "Desligar vale na hora");
const c2 = await cel.newPage(); await c2.goto(B + "/seguranca"); await c2.waitForSelector("#lt-senha"); await entrar(c2); await c2.waitForSelector(".sg-passos");
ok(await c2.evaluate(() => document.documentElement.scrollWidth <= screen.width), "Segurança cabe no celular");
await foto(c2.locator(".sg-card", { has: c2.getByRole("heading", { name: "Claude", exact: true }) }), "seguranca-celular");
await p.goto(g.url.href.replace("claude.ai%2F", "golpe.com%2F"));
ok(/Não dá para ligar/.test(await p.innerText("h1")) && !(await p.locator(".lc-acoes").count()), "endereço de volta falso: não oferece o botão");
await foto(p, "recusado");
await br.close();
console.log(ruins ? `${ruins} falhas` : "tudo certo");
process.exit(ruins ? 1 : 0);
