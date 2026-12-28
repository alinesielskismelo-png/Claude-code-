import assert from "node:assert/strict";
import { test } from "node:test";
import { Fila, MAX_VALOR, type Deposito, type Item } from "../lib/client/fila.ts";

function aparelho() {
  const m = new Map<string, Item>();
  const d: Deposito = {
    ler: async () => [...m.values()],
    guardar: async (_id, i) => void m.set(i.key, i),
    tirar: async (_id, k, marca) => void (m.get(k)?.marca === marca && m.delete(k)),
  };
  return { m, d };
}

function servidor() {
  const s = { kv: {} as Record<string, unknown>, modo: "ok" as "ok" | "401" | "500" | "rede", puts: 0 };
  const pedir = async (_u: string, init: RequestInit) => {
    s.puts++;
    if (s.modo === "rede") throw new TypeError("sem rede");
    if (s.modo !== "ok") return new Response("{}", { status: Number(s.modo) });
    const { entries } = JSON.parse(String(init.body)) as { entries: { key: string; value: unknown }[] };
    if (entries.some((e) => JSON.stringify(e.value).length > MAX_VALOR || e.key.length > 500)) return new Response("{}", { status: 413 });
    for (const e of entries) e.value === null ? delete s.kv[e.key] : (s.kv[e.key] = e.value);
    return Response.json({ ok: true, at: new Date().toISOString() });
  };
  return { s, pedir };
}

test("sessão vencida: guarda, avisa e envia depois de entrar", async () => {
  const { m, d } = aparelho();
  const { s, pedir } = servidor();
  const f = new Fila("a", d, pedir);
  s.modo = "401";
  f.mudar("nota", "1");
  await f.tentarAgora();
  assert.equal(f.estado, "sessao");
  assert.equal(m.size, 1);
  f.mudar("nota", "2");
  s.modo = "ok";
  await f.tentarAgora();
  assert.deepEqual(s.kv, { nota: "2" });
  assert.equal(f.estado, "salvo");
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(m.size, 0);
});

for (const modo of ["rede", "500"] as const)
  test(`falha passageira (${modo}): continua na fila`, async () => {
    const { d } = aparelho();
    const { s, pedir } = servidor();
    const f = new Fila("a", d, pedir);
    s.modo = modo;
    f.mudar("nota", "x");
    await f.tentarAgora();
    assert.equal(f.estado, "reenviando");
    s.modo = "ok";
    await f.tentarAgora();
    assert.deepEqual(s.kv, { nota: "x" });
  });

test("alteração feita durante o envio não é apagada pela confirmação da anterior", async () => {
  const { m, d } = aparelho();
  const { s, pedir } = servidor();
  let f: Fila;
  let uma = true;
  f = new Fila("a", d, async (u, i) => {
    const r = await pedir(u, i);
    if (uma) { uma = false; f.mudar("nota", "nova"); }
    return r;
  });
  f.mudar("nota", "velha");
  await f.tentarAgora();
  assert.deepEqual(s.kv, { nota: "nova" });
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(m.size, 0);
});

test("item grande ou recusado não derruba os outros", async () => {
  const { m, d } = aparelho();
  const { s, pedir } = servidor();
  const f = new Fila("a", d, pedir);
  f.mudar("grande", "x".repeat(MAX_VALOR + 1));
  f.mudar("k".repeat(501), "chave ruim");
  f.mudar("pequeno", "oi");
  await f.tentarAgora();
  assert.deepEqual(s.kv, { pequeno: "oi" });
  assert.equal(f.estado, "recusado");
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(m.size, 2, "os recusados continuam no aparelho");
  f.mudar("grande", "agora cabe");
  f.mudar("k".repeat(501), null);
  await f.tentarAgora();
  assert.deepEqual(s.kv, { pequeno: "oi", grande: "agora cabe" });
});

test("página fechada: a próxima abertura recupera; o que outra aba já enviou não volta", async () => {
  const { m, d } = aparelho();
  const { s, pedir } = servidor();
  s.modo = "401";
  const velha = new Fila("a", d, pedir);
  velha.sincronizado("2026-12-28T10:00:00.000Z");
  velha.mudar("a", "texto grande".repeat(9000));
  velha.mudar("b", "1");
  velha.mudar("apagado", null);
  await velha.tentarAgora();
  s.modo = "ok";

  const nova = new Fila("a", d, pedir);
  const g = await nova.guardados();
  assert.equal(g.length, 3);
  assert.equal(g[0].base, "2026-12-28T10:00:00.000Z");
  m.delete("b"); // outra aba enviou
  s.kv.b = "mais novo";
  nova.retomarGuardados(g);
  const visto = nova.aplicar({ apagado: "x", c: 1 });
  assert.ok(!("apagado" in visto) && visto.c === 1);
  await nova.tentarAgora();
  assert.equal(s.kv.b, "mais novo");
  assert.equal(s.kv.a, "texto grande".repeat(9000));
  assert.equal(nova.estado, "salvo");
});

test("navegador que não deixa guardar: avisa que há risco e ainda envia", async () => {
  const { s, pedir } = servidor();
  const nao = async () => { throw new Error("bloqueado"); };
  const f = new Fila("a", { ler: nao, guardar: nao, tirar: nao } as Deposito, pedir);
  f.mudar("nota", "x");
  assert.equal(f.emRisco, true);
  await f.tentarAgora();
  assert.deepEqual(s.kv, { nota: "x" });
  assert.equal(f.emRisco, false);
});
