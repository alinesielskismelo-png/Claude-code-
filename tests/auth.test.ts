// Rode com: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSessionToken, isAllowedEmail, readSession, sessionExpiry } from "../lib/auth.ts";
import { safeNext } from "../lib/google.ts";

process.env.SESSION_SECRET = "teste-segredo";
process.env.ALLOWED_EMAILS = "Aline@Exemplo.com, outra@exemplo.com";
process.env.GOOGLE_CLIENT_ID = "id";
process.env.GOOGLE_CLIENT_SECRET = "segredo";

test("sessão vale 1h30", async () => {
  const ha = (min: number) => createSessionToken("aline@exemplo.com", new Date(Date.now() - min * 60_000));
  assert.equal(await readSession(await ha(89)), "aline@exemplo.com");
  assert.equal(await readSession(await ha(91)), null);
  const agora = Date.now();
  assert.ok(Math.abs(sessionExpiry(await ha(0))! - agora - 90 * 60_000) < 2000);
  assert.equal(sessionExpiry(undefined), null);
});

test("só e-mails da lista são aceitos, sem diferenciar maiúsculas", () => {
  assert.equal(isAllowedEmail("aline@exemplo.com"), true);
  assert.equal(isAllowedEmail(" OUTRA@exemplo.com "), true);
  assert.equal(isAllowedEmail("intruso@exemplo.com"), false);
  assert.equal(isAllowedEmail(""), false);
});

test("cookie de sessão: válido, adulterado e e-mail removido da lista", async () => {
  const value = await createSessionToken("aline@exemplo.com");
  assert.equal(await readSession(value), "aline@exemplo.com");
  const parts = value.split(".");
  const com = (i: number, v: string) => parts.map((p, k) => (k === i ? v : p)).join(".");
  assert.equal(await readSession(com(4, parts[4].slice(0, -2) + (parts[4].at(-2) === "x" ? "y" : "x") + parts[4].at(-1))), null);
  assert.equal(await readSession(com(1, String(Number(parts[1]) + 999999))), null);
  process.env.ALLOWED_EMAILS = "outra@exemplo.com";
  assert.equal(await readSession(value), null);
  process.env.ALLOWED_EMAILS = "aline@exemplo.com";
});

test("cookie vencido não vale", async () => {
  const value = await createSessionToken("aline@exemplo.com", new Date("2020-01-01T12:00:00Z"));
  assert.equal(await readSession(value), null);
});

test("destino depois do login fica dentro do site", () => {
  assert.equal(safeNext("/artifacts/1"), "/artifacts/1");
  assert.equal(safeNext("//malicioso.com"), "/");
  assert.equal(safeNext("/\\malicioso.com"), "/");
  assert.equal(safeNext("https://malicioso.com"), "/");
  assert.equal(safeNext(null), "/");
});
