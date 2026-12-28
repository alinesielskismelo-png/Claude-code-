import { test } from "node:test";
import assert from "node:assert/strict";
import { cofre } from "../lib/cofre.ts";
import { type Banco, conferir, confirmar, iniciar, situacao } from "../lib/doisFatores.ts";
import { codigoDoPasso, passoEm } from "../lib/totp.ts";
import { ZipNovo, abrirZip, crc32 } from "../lib/zip.ts";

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
const ambiente = (senha: string, segredo?: string) => {
  process.env.APP_PASSWORD = senha;
  if (segredo) process.env.SESSION_SECRET = segredo;
  else delete process.env.SESSION_SECRET;
};

test("criar SESSION_SECRET não quebra o Authenticator; depois, trocar a senha também não", async () => {
  const { m, db } = banco();
  ambiente("senha-um");
  const t = Date.now();
  const chave = await iniciar(db);
  assert.ok(Array.isArray(await confirmar(db, await codigoDoPasso(chave, passoEm(t)), t)));
  const antes = m.get("2fa");

  ambiente("senha-um", "segredo-novo-bem-longo");
  assert.equal((await situacao(db)).legivel, true);
  assert.notEqual(m.get("2fa"), antes, "regravou com o segredo novo");

  ambiente("senha-dois", "segredo-novo-bem-longo");
  const depois = t + 30_000;
  assert.equal(await conferir(db, await codigoDoPasso(chave, passoEm(depois)), "1.1.1.1", depois), "ok");
});

test("trocar a senha antes da regravação deixa ilegível, sem apagar o que estava guardado", async () => {
  const { m, db } = banco();
  ambiente("senha-um");
  m.set("x", await cofre("gws").fechar("token"));
  const antes = m.get("x");
  ambiente("senha-dois", "segredo-novo");
  assert.equal(await cofre("gws").ler(db, "x"), null);
  assert.equal(m.get("x"), antes);
});

test("a regravação não ressuscita uma configuração apagada no meio do caminho", async () => {
  const { m, db } = banco();
  ambiente("s");
  m.set("x", await cofre("gws").fechar("token"));
  ambiente("s", "novo");
  let leituras = 0;
  const corrida = { ...db, getSetting: async (k: string) => { const v = m.get(k) ?? null; if (++leituras === 1) m.delete(k); return v; } };
  assert.equal(await cofre("gws").ler(corrida, "x"), "token");
  assert.equal(m.has("x"), false);
});

test("zip volta idêntico e acusa arquivo estragado ou cortado", async () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
  const foto = Uint8Array.from({ length: 70_000 }, (_, i) => (i * 13) % 256);
  const z = new ZipNovo();
  z.add("páginas/ação.txt", "coração 💜");
  z.add("fotos/a", foto);
  z.add("vazio", "");
  const blob = z.fim();
  const lido = await abrirZip(blob);
  assert.deepEqual([...lido.keys()], ["páginas/ação.txt", "fotos/a", "vazio"]);
  assert.equal(new TextDecoder().decode(await lido.get("páginas/ação.txt")!()), "coração 💜");
  assert.deepEqual(await lido.get("fotos/a")!(), foto);

  const b = new Uint8Array(await blob.arrayBuffer());
  b[1000] ^= 1;
  await assert.rejects((await abrirZip(new Blob([b]))).get("fotos/a")!(), /danificado/);
  await assert.rejects(abrirZip(blob.slice(0, blob.size - 10)), /incompleto/);
});
