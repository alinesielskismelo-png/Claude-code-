import { test } from "node:test";
import assert from "node:assert/strict";
import { createSessaoDoApp, readSessaoDoApp, readSession } from "../lib/auth.ts";
import { codigoRecusado, conferirCodigoDoApp, gravarCodigo, podeNoApp, sessaoDoApp, situacaoDoCodigo } from "../lib/codigoApp.ts";

process.env.SESSION_SECRET = "teste-segredo";
process.env.APP_PASSWORD = "senha";

function banco() {
  const m = new Map<string, string>();
  return {
    m,
    getSetting: async (k: string) => m.get(k) ?? null,
    setSetting: async (k: string, v: string | null) => void (v === null ? m.delete(k) : m.set(k, v)),
    listSettingKeys: async (p: string) => [...m.keys()].filter((k) => k.startsWith(p)),
    deleteSettings: async (ks: string[]) => ks.forEach((k) => m.delete(k)),
  };
}
const agora0 = async () => 0;

test("código fácil ou incompleto é recusado", () => {
  for (const c of ["12345", "1234567", "abcdef", "111111", "123456", "654321", "890123"]) assert.ok(codigoRecusado(c), c);
  for (const c of ["482915", "000123", "121212"]) assert.equal(codigoRecusado(c), null, c);
});

test("criar, conferir, trocar: a sessão aberta com o código antigo cai", async () => {
  const db = banco();
  assert.deepEqual(await conferirCodigoDoApp(db, "482915", "ip"), { r: "falta" });
  await gravarCodigo(db, "482915");
  assert.equal((await situacaoDoCodigo(db)).tem, true);
  assert.ok(!db.m.get("app-codigo")!.includes("482915"), "cifrado no banco");
  for (const ruim of ["482916", "", "4829150", "48291"]) assert.equal((await conferirCodigoDoApp(db, ruim, "outro" + ruim)).r, "errado");
  const { r, id } = await conferirCodigoDoApp(db, "482915", "ip");
  assert.equal(r, "ok");
  const cookie = await createSessaoDoApp({ codigo: id!, leitor: "L1" });
  assert.deepEqual(await sessaoDoApp(db, cookie, agora0), { codigo: id, leitor: "L1" });
  assert.equal(await sessaoDoApp(db, cookie, async () => Date.now() + 1000), null, "sair dos outros aparelhos");
  await gravarCodigo(db, "730264");
  assert.equal(await sessaoDoApp(db, cookie, agora0), null);
});

test("limite de tentativas: 5 por endereço e 30 por dia no total", async () => {
  const db = banco();
  await gravarCodigo(db, "482915");
  const t = Date.parse("2027-01-02T10:00:00Z");
  for (let i = 0; i < 5; i++) assert.equal((await conferirCodigoDoApp(db, "000000", "a", t)).r, "errado");
  assert.equal((await conferirCodigoDoApp(db, "482915", "a", t)).r, "limite");
  let erradas = 5;
  for (let i = 1; i < 60; i++) if ((await conferirCodigoDoApp(db, "000000", "b" + i, t + i * 900_000 / 5)).r === "errado") erradas++;
  assert.equal(erradas, 30);
});

test("a sessão do app não é sessão do site, nem o contrário", async () => {
  const c = await createSessaoDoApp({ codigo: "x", leitor: "L1" });
  assert.equal(await readSession(c), null);
  const { createSessionToken } = await import("../lib/auth.ts");
  assert.equal(await readSessaoDoApp(await createSessionToken("senha")), null);
  assert.equal(await readSessaoDoApp(c.slice(0, -3) + "abc"), null);
  assert.equal(await readSessaoDoApp(await createSessaoDoApp({ codigo: "x", leitor: "L1" }, new Date(Date.now() - 91 * 60_000))), null);
});

test("o app alcança só o leitor", () => {
  const s = { codigo: "x", leitor: "L1" };
  const sim: [string, string, string?][] = [["GET", "/as-pdf"], ["GET", "/api/artifacts/L1"], ["GET", "/api/artifacts/L1/kv"], ["PUT", "/api/artifacts/L1/kv"], ["GET", "/api/artifacts/L1/versions/v9"], ["GET", "/api/artifacts/L1/fototeca"], ["POST", "/api/assets", "L1"]];
  const nao: [string, string, string?][] = [["GET", "/"], ["GET", "/seguranca"], ["GET", "/api/artifacts"], ["GET", "/api/artifacts/L2/kv"], ["GET", "/api/artifacts/L12"], ["DELETE", "/api/artifacts/L1"], ["PATCH", "/api/artifacts/L1"], ["DELETE", "/api/artifacts/L1/kv"], ["POST", "/api/artifacts/L1/versions"], ["DELETE", "/api/artifacts/L1/versions/v9"], ["POST", "/api/app/codigo"], ["POST", "/api/assets"], ["POST", "/api/assets", "L2"], ["GET", "/api/mcp"]];
  for (const [m, p, a] of sim) assert.equal(podeNoApp(s, m, p, a ?? null), true, `${m} ${p}`);
  for (const [m, p, a] of nao) assert.equal(podeNoApp(s, m, p, a ?? null), false, `${m} ${p}`);
});
