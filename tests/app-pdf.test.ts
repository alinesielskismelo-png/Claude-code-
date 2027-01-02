import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { AppPdf } from "../lib/client/appPdf.ts";
import type { Aparelho, Meta } from "../lib/client/aparelho.ts";
import { pecaDe } from "../lib/client/bibliotecas.ts";
import type { Deposito, Item } from "../lib/client/fila.ts";
import { regrasDaPagina, regrasDoApp } from "../lib/firewall.ts";

const ID = "leitor";
/** A mesma conta de lib/client/fila.ts e do servidor: cada gravação do leitor leva um carimbo `_v`. */
const versao = (v: unknown) => String((v as { _v?: unknown } | null)?._v ?? "");
const LEITOR = (n: number) => `<html><head><title>AS PDF</title></head><body>${n}</body></html>`;
const espera = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const arquivo = (c: string) => c.repeat(32);

/** O site: dados com versão, arquivos e o código do leitor. */
function site() {
  const s = {
    kv: new Map<string, { v: unknown; em: number }>(), blobs: new Map<string, string>(), leitor: 1,
    rede: true, sessao: true, pedidos: [] as string[], relogio: Date.now(), antesDeResponderKv: null as null | (() => Promise<void>),
    por(k: string, v: unknown) { s.kv.set(k, { v, em: ++s.relogio }); },
  };
  const pedir = async (url: string, init: RequestInit = {}): Promise<Response> => {
    const metodo = init.method ?? "GET";
    s.pedidos.push(`${metodo} ${url.split("?")[0]}`);
    if (!s.rede) throw new TypeError("sem internet");
    if (url.startsWith("/_blob/")) { const b = s.blobs.get(url.slice(7)); return b === undefined ? new Response("", { status: 404 }) : new Response(b, { headers: { "content-type": "application/pdf" } }); }
    if (!s.sessao) return new Response("{}", { status: 401 });
    if (url === "/api/sessao") return Response.json({ expira: Date.now() + 1e6 });
    if (url === "/api/assets") { s.blobs.set((init.headers as Record<string, string>)["x-id"], await (init.body as Blob).text()); return Response.json({}, { status: 201 }); }
    if (url.includes("/versions/")) return new Response(LEITOR(s.leitor));
    if (url.endsWith("?code=0")) return Response.json({ artifact: { currentVersionId: `v${s.leitor}` } });
    if (metodo === "PUT") {
      const conflitos: { key: string; value: unknown }[] = [];
      for (const e of JSON.parse(String(init.body)).entries as { key: string; value: unknown; se?: string[] }[]) {
        const atual = s.kv.get(e.key)?.v ?? null;
        if (e.se && !e.se.includes(versao(atual)) && JSON.stringify(atual) !== JSON.stringify(e.value)) { conflitos.push({ key: e.key, value: atual }); continue; }
        if (e.value === null) { s.kv.delete(e.key); if (e.key.startsWith("arq:")) s.blobs.delete(e.key.slice(4)); } else s.por(e.key, e.value);
      }
      return Response.json({ ok: true, at: new Date(s.relogio).toISOString(), conflitos });
    }
    const desde = new URL(url, "http://x").searchParams.get("since");
    const todos = [...s.kv].filter(([, x]) => !desde || x.em >= Date.parse(desde)).map(([k, x]) => [k, x.v]);
    const corpo = { kv: Object.fromEntries(todos), at: new Date(s.relogio).toISOString(), ...(desde ? { partial: true, keys: [...s.kv.keys()] } : {}) };
    await s.antesDeResponderKv?.();
    return Response.json(corpo);
  };
  return { s, pedir };
}

/** O disco do computador: sobrevive a fechar e abrir o app. */
function disco() {
  const d = { kv: {} as Record<string, unknown>, meta: {} as Partial<Meta>, arq: new Map<string, Blob>(), subir: [] as string[], fila: new Map<string, Item>(), cheio: false };
  const cabe = () => { if (d.cheio) throw new Error("QuotaExceededError"); };
  const aparelho: Aparelho = {
    abrir: async () => ({ kv: structuredClone(d.kv) as never, meta: { desde: null, ...structuredClone(d.meta) }, temDados: d.meta.emDia !== undefined && !!d.meta.codigo }),
    mudar: async (kv, meta) => { cabe(); for (const [k, v] of Object.entries(kv)) { if (v === null) delete d.kv[k]; else d.kv[k] = structuredClone(v); } Object.assign(d.meta, meta); },
    guardarMeta: async (m) => void Object.assign(d.meta, m),
    arquivos: async () => new Set(d.arq.keys()),
    lerArquivo: async (id) => d.arq.get(id) ?? null,
    porArquivo: async (id, b, subir) => { cabe(); d.arq.set(id, b); if (subir) d.subir.push(id); },
    tirarArquivo: async (id) => { d.arq.delete(id); d.subir = d.subir.filter((x) => x !== id); },
    aSubir: async () => [...d.subir],
    subiu: async (id) => { d.subir = d.subir.filter((x) => x !== id); },
  };
  const deposito: Deposito = {
    ler: async () => [...d.fila.values()],
    guardar: async (_i, i) => void d.fila.set(i.key, structuredClone(i)),
    tirar: async (_i, k, m) => void (d.fila.get(k)?.marca === m && d.fila.delete(k)),
  };
  return { d, aparelho, deposito };
}

async function ligado(x: ReturnType<typeof disco>, pedir: ReturnType<typeof site>["pedir"], sobra = Infinity) {
  const a = new AppPdf(ID, x.aparelho, x.deposito, pedir, async () => sobra);
  const tinha = await a.abrir();
  const r = await a.conferir(true);
  if (r.rede === "ligado") await a.ligar(); else a.mudarRede(r.rede);
  await a.descerArquivos();
  return { a, tinha };
}
const estante = (...itens: object[]) => ({ itens, x: {} });

test("primeira abertura traz dados, leitor e arquivos; depois abre tudo sem internet", async () => {
  const { s, pedir } = site(), x = disco(), p1 = arquivo("a"), p2 = arquivo("b"), foto = arquivo("c"), lixo = arquivo("d");
  for (const [i, t] of [[p1, "1"], [p2, "2"], [foto, "f"], [lixo, "l"]]) s.blobs.set(i, t);
  s.por("db:aspdf/e-3", estante({ id: "x", nome: "Apostila", nuv: `${p1}.${p2}` }, { id: "y", nome: "Fora", nuv: lixo, lixo: 1 }));
  s.por("db:aspdf/m-x-0", { a: [{ id: "q", t: "foto", nuv: foto }] });
  const { a, tinha } = await ligado(x, pedir);
  assert.equal(tinha, false);
  assert.deepEqual([...x.d.arq.keys()].sort(), [p1, p2, foto]);
  assert.deepEqual(a.situacao.faltam, []);
  assert.ok(a.situacao.emDia);
  a.fechar();

  s.rede = false;
  const b = new AppPdf(ID, x.aparelho, x.deposito, pedir);
  assert.equal(await b.abrir(), true);
  assert.equal((await b.conferir(true)).rede, "sem-internet");
  b.mudarRede("sem-internet");
  assert.match(b.codigo!, /AS PDF/);
  assert.equal(((b.dados["db:aspdf/e-3"] as { itens: unknown[] }).itens).length, 2);
  assert.equal(await (await b.lerArquivo(p2))!.text(), "2");
  b.fechar();
});

test("sem internet: marcação e arquivo novo ficam, atravessam o fechar e sobem na ordem certa", async () => {
  const { s, pedir } = site(), x = disco();
  const { a } = await ligado(x, pedir);
  s.rede = false;
  a.mudarRede("sem-internet");
  const novo = await a.guardarArquivo(new Blob(["pdf"], { type: "application/pdf" }));
  a.mudar("db:aspdf/e-1", estante({ id: "n", nome: "Novo", nuv: novo.id }), versao(null));
  a.mudar("db:aspdf/m-n-0", { a: [{ id: "m1" }] }, versao(null));
  await espera(5);
  a.fechar();
  assert.equal(s.kv.size, 0);

  const b = new AppPdf(ID, x.aparelho, x.deposito, pedir);
  await b.abrir();
  assert.ok(b.dados["db:aspdf/m-n-0"], "a marcação reaparece ao abrir sem internet");
  assert.equal(await (await b.lerArquivo(novo.id))!.text(), "pdf");
  s.rede = true;
  s.pedidos.length = 0;
  await b.ligar();
  assert.equal(s.blobs.get(novo.id), "pdf");
  assert.deepEqual(s.kv.get("db:aspdf/m-n-0")?.v, { a: [{ id: "m1" }] });
  assert.ok(s.pedidos.indexOf("POST /api/assets") < s.pedidos.indexOf(`PUT /api/artifacts/${ID}/kv`), "o arquivo vai antes da marcação");
  assert.equal(b.situacao.enviando, false);
  assert.equal(x.d.fila.size, 0);
  assert.deepEqual(x.d.subir, []);
  b.fechar();
});

test("o que mudou no outro aparelho chega ao leitor uma vez; excluído lá sai daqui", async () => {
  const { s, pedir } = site(), x = disco(), p = arquivo("a");
  s.blobs.set(p, "1");
  s.por("db:aspdf/e-3", estante({ id: "x", nome: "A", nuv: p }));
  s.por("db:outro", 1);
  const { a } = await ligado(x, pedir);
  void a.dados;
  s.por("db:aspdf/m-x-0", { a: [1] });
  s.por("db:aspdf/e-3", estante());
  s.kv.delete("db:outro");
  await a.sincronizar();
  assert.equal(a.situacao.novas, true);
  const r = await a.renovar("db:");
  assert.deepEqual(r.kv["db:aspdf/m-x-0"], { a: [1] });
  assert.ok(!r.chaves.includes("db:outro"));
  assert.equal(a.situacao.novas, false);
  await a.descerArquivos();
  assert.equal(x.d.arq.size, 0, "arquivo que ninguém mais cita sai do computador");
  assert.deepEqual((await a.renovar("db:")).kv, {});
  a.fechar();
});

test("os dois mudaram a mesma coisa: nada é apagado, o leitor recebe os dois lados", async () => {
  const { s, pedir } = site(), x = disco(), k = "db:aspdf/m-x-0";
  s.por(k, { a: ["base"], _v: "1" });
  const { a } = await ligado(x, pedir);
  const conflitos: { meu: unknown; atual: unknown }[] = [];
  a.aoConflitar = (c) => { conflitos.push(c); a.mudar(k, { a: ["base", "iphone", "mac"], _v: "4" }, versao(c.atual)); };
  a.mudarRede("sem-internet");
  a.mudar(k, { a: ["base", "mac"], _v: "3" }, "1");
  s.por(k, { a: ["base", "iphone"], _v: "2" });
  await a.ligar();
  await a.fila.tentarAgora();
  assert.equal(conflitos.length, 1);
  assert.deepEqual(s.kv.get(k)?.v, { a: ["base", "iphone", "mac"], _v: "4" });
  a.fechar();
});

test("leitura que estava a caminho não desfaz o que foi gravado no meio", async () => {
  const { s, pedir } = site(), x = disco();
  s.por("k", "velho");
  s.por("some", 1);
  const { a } = await ligado(x, pedir);
  s.antesDeResponderKv = async () => {
    s.antesDeResponderKv = null;
    a.mudar("k", "novo");
    a.mudar("some", null);
    await a.fila.tentarAgora(); // confirmado antes de a leitura velha chegar
  };
  await a.puxar();
  assert.equal(a.dados.k, "novo");
  assert.ok(!("some" in a.dados));
  assert.equal(s.kv.get("k")?.v, "novo");
  a.fechar();
});

test("sessão vencida: continua lendo e gravando aqui, sem bater no site, e envia depois de entrar", async () => {
  const { s, pedir } = site(), x = disco();
  const { a } = await ligado(x, pedir);
  s.sessao = false;
  a.mudar("k", 1);
  await a.fila.tentarAgora();
  assert.equal(a.situacao.rede, "sem-senha");
  s.pedidos.length = 0;
  a.mudar("k", 2);
  await a.fila.tentarAgora();
  assert.deepEqual(s.pedidos, []);
  s.sessao = true;
  await a.ligar();
  assert.equal(s.kv.get("k")?.v, 2);
  a.fechar();
});

test("excluir sem internet: some daqui na hora e do site depois; o que nem subiu não sobe", async () => {
  const { s, pedir } = site(), x = disco(), p = arquivo("a");
  s.blobs.set(p, "1");
  s.por("arq:" + p, 1);
  s.por("db:aspdf/e-3", estante({ id: "x", nuv: p }));
  const { a } = await ligado(x, pedir);
  a.mudarRede("sem-internet");
  const n = await a.guardarArquivo(new Blob(["z"]));
  a.mudar("arq:" + n.id, null);
  a.mudar("arq:" + p, null);
  a.mudar("db:aspdf/e-3", estante());
  await espera(5);
  assert.equal(x.d.arq.size, 0);
  await a.ligar();
  assert.equal(s.blobs.size, 0);
  assert.ok(!s.pedidos.includes("POST /api/assets"));
  a.fechar();
});

test("queda no meio do envio: nada se perde e continua de onde parou", async () => {
  const { s, pedir } = site(), x = disco();
  let cair = true;
  const { a } = await ligado(x, async (u, i) => { if (u === "/api/assets" && cair) throw new TypeError("caiu"); return pedir(u, i); });
  const n = await a.guardarArquivo(new Blob(["z"]));
  a.mudar("db:aspdf/e-3", estante({ id: "x", nuv: n.id }));
  await espera(5);
  await a.fila.tentarAgora();
  assert.equal(a.situacao.rede, "sem-internet");
  assert.equal(s.kv.size, 0, "o outro aparelho não recebe o nome de um arquivo que não chegou");
  cair = false;
  await a.ligar();
  assert.equal(s.blobs.get(n.id), "z");
  assert.ok(s.kv.get("db:aspdf/e-3"));
  a.fechar();
});

test("pouco espaço: para de baixar sozinho, diz o que falta e ainda abre pela internet", async () => {
  const { s, pedir } = site(), x = disco(), p = arquivo("a");
  s.blobs.set(p, "1");
  s.por("db:aspdf/e-3", estante({ id: "x", nome: "Apostila", nuv: p }));
  const { a } = await ligado(x, pedir, 1000);
  assert.equal(x.d.arq.size, 0);
  assert.deepEqual(a.situacao.faltam, ["Apostila"]);
  assert.equal(a.situacao.semEspaco, true);
  assert.equal(await (await a.lerArquivo(p))!.text(), "1");
  a.fechar();
});

test("disco cheio na cópia dos dados: a próxima leitura traz tudo de novo", async () => {
  const { s, pedir } = site(), x = disco();
  const { a } = await ligado(x, pedir);
  s.por("k", 1);
  x.d.cheio = true;
  await a.sincronizar();
  a.fechar();
  x.d.cheio = false;
  assert.ok(!("k" in x.d.kv));
  const { a: b } = await ligado(x, pedir);
  assert.equal(x.d.kv.k, 1);
  b.fechar();
});

test("site com defeito: não apaga a cópia daqui nem dá o envio por perdido", async () => {
  const { s, pedir } = site(), x = disco(), p = arquivo("a");
  s.blobs.set(p, "1");
  s.por("db:aspdf/e-3", estante({ id: "x", nuv: p }));
  let erro = 0;
  const { a } = await ligado(x, async (u, i) => (erro && u === "/api/assets" ? new Response("", { status: erro }) : pedir(u, i)));
  const guardado = new Map(s.kv);
  s.kv.clear();
  await assert.rejects(a.puxar());
  await a.descerArquivos();
  assert.ok(x.d.kv["db:aspdf/e-3"]);
  assert.equal(x.d.arq.size, 1);
  for (const [k, v] of guardado) s.kv.set(k, v);
  for (erro of [403, 500, 429]) {
    a.mudarRede("ligado");
    if (!x.d.subir.length) await a.guardarArquivo(new Blob(["z"]));
    await a.subirArquivos();
    assert.equal(x.d.subir.length, 1, String(erro));
    assert.equal(a.situacao.rede, "sem-internet");
  }
  erro = 0;
  await a.ligar();
  assert.equal(x.d.subir.length, 0);
  assert.equal(s.blobs.size, 2);
  erro = 413;
  await a.guardarArquivo(new Blob(["grande"]));
  await a.subirArquivos();
  assert.equal(a.situacao.recusou, true);
  assert.equal(x.d.arq.size, 3, "o arquivo recusado continua no computador");
  a.fechar();
});

test("leitor novo no site vale na próxima abertura; resposta quebrada não troca o que funciona", async () => {
  const { s, pedir } = site(), x = disco();
  const { a } = await ligado(x, pedir);
  a.fechar();
  s.leitor = 2;
  const { a: b } = await ligado(x, pedir);
  assert.match(x.d.meta.codigo!.html, /2/);
  b.fechar();
  s.leitor = 3;
  const { a: c } = await ligado(x, async (u, i) => (u.includes("/versions/") ? new Response("<html>meio") : pedir(u, i)));
  assert.match(x.d.meta.codigo!.html, /2/);
  c.fechar();
});

test("todo endereço de biblioteca do leitor tem cópia no app, e o guardador baixa todas", () => {
  const src = "artefatos/as-pdf/src/";
  const fonte = readdirSync(src).filter((f) => f.endsWith(".js")).map((f) => readFileSync(src + f, "utf8")).join("\n");
  const urls = [...fonte.matchAll(/https:\/\/[^'"`\s]+\.js(?=['"`])/g)].map((m) => m[0]);
  for (const b of fonte.match(/https:\/\/[^'"]+\/(?:3\.11\.174\/|build\/)(?=')/g) ?? []) urls.push(b + "pdf.min.js", b + "pdf.worker.min.js");
  assert.ok(urls.length >= 10, String(urls.length));
  const sw = readFileSync("public/as-pdf-sw.js", "utf8");
  for (const u of urls) {
    const p = pecaDe(u);
    assert.ok(p, u);
    assert.ok(readFileSync("public" + p).length > 1000);
    assert.ok(sw.includes(p.split("/").pop()!), p);
  }
  assert.equal(pecaDe("https://exemplo.com/pdf.min.js"), null);
});

test("as regras mais abertas valem só em /as-pdf", () => {
  const app = regrasDoApp("n"), site = regrasDaPagina("n", "https://r.exemplo");
  assert.match(app, /worker-src 'self' blob:/);
  assert.match(app, /script-src 'self' 'nonce-n' 'strict-dynamic';/);
  assert.match(app, /connect-src 'self';/);
  assert.match(site, /worker-src 'none'/);
  assert.match(site, /frame-src https:\/\/r\.exemplo;/);
  assert.match(site, /img-src 'self' data: blob: https:\/\/static\.copyrighted\.com;/);
});
