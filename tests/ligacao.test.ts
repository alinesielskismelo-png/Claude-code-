import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { Banco } from "../lib/doisFatores.ts";
import { barrar, ehEntrada } from "../lib/firewall.ts";
import { ACESSO_SEG, RETORNO, conferirAcesso, conferirPedido, criarCodigo, desligar, renovar, situacao, trocarCodigo, voltar } from "../lib/ligacao.ts";
import { PAINEL, lerPesquisa } from "../lib/pesquisa.ts";

const S = "https://site.exemplo";
const R = `${S}/mcp`;
const VERIF = "v".repeat(50);
const DESAFIO = createHash("sha256").update(VERIF).digest("base64url");
const HORA = 3600_000;
const invalida = { codigo: "invalid_grant" };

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
const ligar = async (db: Banco, t: number) => trocarCodigo(db, await criarCodigo(db, DESAFIO, R, t), VERIF, R, t);

const pedido = { response_type: "code", client_id: "claude", redirect_uri: RETORNO, code_challenge: DESAFIO, code_challenge_method: "S256", state: "abc", resource: R };

test("pedido: só serve com o endereço oficial do Claude e a prova S256", () => {
  assert.deepEqual(conferirPedido(pedido, R), { desafio: DESAFIO, estado: "abc" });
  assert.ok(!("erro" in conferirPedido({ ...pedido, resource: undefined }, R)));
  for (const troca of [
    { redirect_uri: "https://claude.ai.golpe.com/api/mcp/auth_callback" },
    { redirect_uri: RETORNO + "/x" },
    { redirect_uri: "http://localhost:3118/callback" },
    { client_id: "outro" },
    { response_type: "token" },
    { code_challenge_method: "plain" },
    { code_challenge: "curto" },
    { code_challenge: undefined },
    { resource: "https://outro.exemplo/mcp" },
    { redirect_uri: [RETORNO, "https://golpe.com"] },
  ]) assert.ok("erro" in conferirPedido({ ...pedido, ...troca }, R), JSON.stringify(troca));
  const u = new URL(voltar({ desafio: DESAFIO, estado: "a&b=c" }, S, { code: "x" }));
  assert.equal(u.origin + u.pathname, RETORNO);
  assert.deepEqual(Object.fromEntries(u.searchParams), { code: "x", state: "a&b=c", iss: S });
});

test("código: uma vez só, 1 minuto, com a prova certa, e nada legível no banco", async () => {
  const { db, m } = banco();
  const t = Date.now();
  const c = await criarCodigo(db, DESAFIO, R, t);
  assert.ok(![...m].flat().join().includes(c));
  const chaves = await trocarCodigo(db, c, VERIF, R, t);
  await assert.rejects(trocarCodigo(db, c, VERIF, R, t), invalida);
  assert.ok(!JSON.stringify([...m]).includes(chaves.acesso) && !JSON.stringify([...m]).includes(chaves.renova));

  const errado = await criarCodigo(db, DESAFIO, R, t);
  await assert.rejects(trocarCodigo(db, errado, "x".repeat(50), R, t), invalida);
  await assert.rejects(trocarCodigo(db, errado, VERIF, R, t), invalida, "a tentativa errada gasta o código");
  await assert.rejects(trocarCodigo(db, await criarCodigo(db, DESAFIO, R, t), VERIF, R, t + 61_000), invalida);
  await assert.rejects(trocarCodigo(db, await criarCodigo(db, DESAFIO, R, t), VERIF, "https://outro/mcp", t), invalida);
  await criarCodigo(db, DESAFIO, R, t);
  await criarCodigo(db, DESAFIO, R, t + 61_000);
  assert.equal((await db.listSettingKeys("claude:cod:")).length, 1, "códigos vencidos são limpos");
});

test("chave de leitura: vale 1 hora, só para este endereço, e não troca de papel", async () => {
  const { db } = banco();
  const t = Date.now();
  const c = await ligar(db, t);
  assert.equal(await conferirAcesso(db, c.acesso, R, t), t + ACESSO_SEG * 1000);
  assert.equal(await conferirAcesso(db, c.acesso, "https://outro/mcp", t), null);
  assert.equal(await conferirAcesso(db, c.acesso, R, t + HORA + 1), null);
  for (const falsa of ["", "pa", c.renova, c.acesso + "x", c.acesso.replace("pa.", "pr."), "pa.../x.y", `pa.${"a".repeat(16)}.b`]) {
    assert.equal(await conferirAcesso(db, falsa, R, t), null, falsa);
  }
  await assert.rejects(renovar(db, c.acesso, t), invalida);
});

test("renovação: troca as duas chaves, aceita resposta perdida e derruba chave copiada", async () => {
  const { db } = banco();
  const t = Date.now();
  const a = await ligar(db, t);
  await conferirAcesso(db, a.acesso, R, t);
  const b = await renovar(db, a.renova, t + HORA);
  assert.equal(await conferirAcesso(db, a.acesso, R, t + HORA), null, "a chave antiga para na hora");
  const c = await renovar(db, a.renova, t + HORA + 1000); // a resposta com b se perdeu
  await assert.rejects(renovar(db, b.renova, t + HORA + 2000), invalida);
  assert.ok(await conferirAcesso(db, c.acesso, R, t + HORA + 3000));
  await assert.rejects(renovar(db, a.renova, t + HORA + 4000), invalida);
  assert.equal(await conferirAcesso(db, c.acesso, R, t + HORA + 5000), null, "chave antiga depois do uso: a ligação cai");
  assert.deepEqual(await situacao(db, t + HORA + 5000), { ligado: false });
});

test("desligar vale na hora, mesmo com uma troca em andamento, e dá para ligar de novo", async () => {
  const { db, m } = banco();
  const t = Date.now();
  const a = await ligar(db, t);
  await conferirAcesso(db, a.acesso, R, t + 1000);
  assert.deepEqual(await situacao(db, t + 1000), { ligado: true, desde: new Date(t).toISOString(), uso: new Date(t + 1000).toISOString() });
  const [k, v] = [...m].find(([x]) => x.startsWith("claude:lig:"))!;
  await desligar(db, t + 2000);
  m.set(k, v); // a gravação da troca chegou depois do desligamento
  assert.equal(await conferirAcesso(db, a.acesso, R, t + 3000), null);
  await assert.rejects(renovar(db, a.renova, t + 3000), invalida);
  assert.deepEqual(await situacao(db, t + 3000), { ligado: false });
  const b = await ligar(db, t + 4000);
  assert.ok(await conferirAcesso(db, b.acesso, R, t + 5000));
});

test("ligação sem uso por 90 dias vence sozinha", async () => {
  const { db } = banco();
  const t = Date.now();
  const a = await ligar(db, t);
  await assert.rejects(renovar(db, a.renova, t + 91 * 24 * HORA), invalida);
  assert.deepEqual(await situacao(db, t + 91 * 24 * HORA), { ligado: false });
});

test("filtro: o Claude passa só nas rotas dele; as outras seguem fechadas", () => {
  const post = (c: string, h: Record<string, string> = {}) => barrar(new Request(S + c, { method: "POST", headers: h }))?.status ?? null;
  const doClaude = { origin: "https://claude.ai", "sec-fetch-site": "cross-site" };
  for (const c of ["/mcp", "/api/claude/token", "/api/claude/registro"]) {
    assert.equal(post(c), null, c);
    assert.equal(post(c, doClaude), null, c);
    assert.equal(post(c, { origin: "https://golpe.com" }), 403, c);
  }
  for (const c of ["/api/claude/permitir", "/api/claude/ligacao", "/api/login", "/mcp/x"]) assert.equal(post(c, doClaude), 403, c);
  for (const c of ["/.well-known/oauth-protected-resource/mcp", "/.well-known/oauth-authorization-server"]) assert.equal(barrar(new Request(S + c)), null);
  const e = (c: string) => ehEntrada(new Request(S + c, { method: "POST" }));
  assert.ok(e("/api/claude/token") && e("/api/claude/registro") && !e("/mcp"));
});

test("leitura: só os dois documentos da Pesquisa, e aviso claro quando a base ainda não foi copiada", async () => {
  const lidos: string[] = [];
  const db = (itens: Record<string, unknown>) => ({ getKvItem: async (id: string, k: string) => (assert.equal(id, PAINEL), lidos.push(k), itens[k] ?? null) });
  const p = await lerPesquisa(db({ "db:pesquisaesp/base": { FONTES: [{ id: "f1", e: ["ic"], t: "Fonte" }], IC: {}, CG: {}, US: {} } }));
  assert.equal(p.fontes[0].titulo, "Fonte");
  assert.deepEqual([...new Set(lidos)].sort(), ["db:pesquisaesp/base", "db:pesquisaesp/estado"]);
  await assert.rejects(lerPesquisa(db({})), /abrir a Pesquisa no Painel/);
});
