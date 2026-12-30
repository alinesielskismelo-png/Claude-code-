import { test } from "node:test";
import assert from "node:assert/strict";
import { criarComprovante, lerComprovante, readSession } from "../lib/auth.ts";
import * as df from "../lib/doisFatores.ts";
import { base32, codigoDoPasso, conferirCodigo, deBase32, passoEm } from "../lib/totp.ts";

process.env.APP_PASSWORD = "senha-de-teste";
delete process.env.SESSION_SECRET;

function banco() {
  const m = new Map<string, string>();
  const db: df.Banco = {
    getSetting: async (k) => m.get(k) ?? null,
    setSetting: async (k, v) => void (v === null ? m.delete(k) : m.set(k, v)),
    listSettingKeys: async (p) => [...m.keys()].filter((k) => k.startsWith(p)),
    deleteSettings: async (ks) => ks.forEach((k) => m.delete(k)),
  };
  return { m, db };
}
const T0 = Date.parse("2026-12-27T12:00:00Z");
async function ativado() {
  const { m, db } = banco();
  // `iniciar` marca a hora real; a confirmação usa a mesma referência
  const t = Date.now();
  const chave = await df.iniciar(db);
  const reservas = await df.confirmar(db, await codigoDoPasso(chave, passoEm(t)), t);
  assert.ok(Array.isArray(reservas));
  return { m, db, chave, reservas, t };
}

test("TOTP bate com os vetores oficiais da RFC 6238 (SHA-1)", async () => {
  const chave = base32(new TextEncoder().encode("12345678901234567890"));
  assert.equal(new TextDecoder().decode(deBase32(chave)), "12345678901234567890");
  for (const [seg, certo] of [[59, "287082"], [1111111109, "081804"], [1111111111, "050471"], [1234567890, "005924"], [2000000000, "279037"], [20000000000, "353130"]] as const) {
    assert.equal(await codigoDoPasso(chave, passoEm(seg * 1000)), certo);
  }
});

test("tolera 30 s de diferença no relógio, não mais, e não repete passo", async () => {
  const chave = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP";
  const p = passoEm(T0);
  assert.equal(await conferirCodigo(chave, await codigoDoPasso(chave, p - 1), T0), p - 1);
  assert.equal(await conferirCodigo(chave, await codigoDoPasso(chave, p + 1), T0), p + 1);
  assert.equal(await conferirCodigo(chave, await codigoDoPasso(chave, p - 2), T0), null);
  assert.equal(await conferirCodigo(chave, await codigoDoPasso(chave, p), T0, p), null);
});

test("só liga depois de confirmar um código certo", async () => {
  const { db } = banco();
  const chave = await df.iniciar(db);
  assert.equal(await df.doisFatoresAtivo(db), false);
  const certo = await codigoDoPasso(chave, passoEm(Date.now()));
  const errado = certo === "000000" ? "000001" : "000000";
  assert.equal(await df.confirmar(db, errado), "errado");
  assert.equal(await df.doisFatoresAtivo(db), false);
  assert.equal(await df.confirmar(db, certo, Date.now() + 31 * 60_000), "vencido");
});

test("a chave e os códigos de reserva não ficam legíveis no banco", async () => {
  const { m, chave, reservas } = await ativado();
  const tudo = JSON.stringify([...m]);
  assert.ok(!tudo.includes(chave));
  for (const r of reservas) assert.ok(!tudo.includes(r) && !tudo.includes(r.replace("-", "")));
});

test("código do aplicativo entra uma vez só", async () => {
  const { db, chave, t } = await ativado();
  const depois = t + 60_000;
  const c = await codigoDoPasso(chave, passoEm(depois));
  assert.equal(await df.conferir(db, c, "1.1.1.1", depois), "ok");
  assert.equal(await df.conferir(db, c, "1.1.1.1", depois), "errado");
});

test("código de reserva serve uma vez, com ou sem traço, maiúsculo ou minúsculo", async () => {
  const { db, reservas, t } = await ativado();
  assert.equal(reservas.length, 10);
  assert.equal(await df.conferir(db, reservas[0].toLowerCase().replace("-", " "), "1.1.1.1", t), "ok");
  assert.equal(await df.conferir(db, reservas[0], "1.1.1.1", t), "errado");
  assert.equal((await df.situacao(db)).reservas, 9);
});

test("limite por IP e no total, inclusive com pedidos ao mesmo tempo", async () => {
  const { db, chave } = await ativado();
  const bom = await codigoDoPasso(chave, passoEm(T0 + 90_000));
  const ruim = bom === "111111" ? "222222" : "111111";
  for (let i = 0; i < 5; i++) assert.equal(await df.conferir(db, ruim, "2.2.2.2", T0), "errado");
  assert.equal(await df.conferir(db, ruim, "2.2.2.2", T0), "limite");
  const r = await Promise.all(Array.from({ length: 60 }, (_, i) => df.conferir(db, ruim, `3.3.3.${i}`, T0)));
  assert.ok(r.filter((x) => x === "errado").length <= 5);
  // passada a janela de 15 minutos, volta a aceitar
  assert.equal(await df.conferir(db, ruim, "2.2.2.2", T0 + 16 * 60_000), "errado");
});

test("se a senha do site muda, continua exigindo: só entra com código de reserva", async () => {
  const { db, chave, reservas, t } = await ativado();
  process.env.APP_PASSWORD = "outra-senha";
  try {
    const depois = t + 60_000;
    assert.equal(await df.doisFatoresAtivo(db), true);
    assert.equal(await df.conferir(db, await codigoDoPasso(chave, passoEm(depois)), "1.1.1.1", depois), "errado");
    assert.equal(await df.conferir(db, reservas[1], "1.1.1.1", depois), "ok");
  } finally {
    process.env.APP_PASSWORD = "senha-de-teste";
  }
});

test("aparelho confiável deixa de valer ao esquecer ou religar", async () => {
  const { db } = await ativado();
  const id = await df.idAtual(db);
  await df.esquecerAparelhos(db);
  assert.notEqual(await df.idAtual(db), id);
  await df.desligar(db);
  assert.equal(await df.idAtual(db), null);
  assert.equal(await df.doisFatoresAtivo(db), false);
});

test("comprovante de senha não vale como sessão nem como aparelho confiável", async () => {
  const c = await criarComprovante("pendente", "senha", 600);
  assert.equal(await lerComprovante("pendente", c), "senha");
  assert.equal(await lerComprovante("aparelho", c), null);
  assert.equal(await lerComprovante("aparelho", c.replace("pendente", "aparelho")), null);
  assert.equal(await readSession(c), null);
  assert.equal(await readSession(c.replace("pendente", "v2")), null);
  assert.equal(await lerComprovante("pendente", await criarComprovante("pendente", "senha", -1)), null);
});
