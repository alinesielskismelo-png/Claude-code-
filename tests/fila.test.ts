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

/** Servidor que confere a versão, como a rota /kv. */
function comVersao() {
  const s = { kv: {} as Record<string, any>, semResposta: false, fora: false };
  const pedir = async (_u: string, init: RequestInit) => {
    if (s.fora) throw new TypeError("sem rede");
    const conflitos: unknown[] = [];
    for (const e of JSON.parse(String(init.body)).entries) {
      const v = s.kv[e.key]?._v ?? "";
      if (e.value === null) delete s.kv[e.key];
      else if (!e.se || !(e.key in s.kv) || [...e.se, e.value._v].includes(v)) s.kv[e.key] = e.value;
      else conflitos.push({ key: e.key, value: s.kv[e.key] });
    }
    if (s.semResposta) throw new TypeError("caiu depois de gravar");
    return Response.json({ ok: true, at: new Date().toISOString(), conflitos });
  };
  return { s, pedir };
}

test("dois aparelhos: o segundo recebe os dois lados e nada se perde", async () => {
  const { s, pedir } = comVersao();
  const mac = new Fila("a", aparelho().d, pedir), ap = aparelho(), fone = new Fila("a", ap.d, pedir);
  const vistos: any[] = [];
  fone.aoConflitar = (c) => vistos.push(c);
  s.fora = true;
  fone.mudar("e", { _v: "f1", l: ["fone"] }, "");
  fone.mudar("e", { _v: "f2", l: ["fone", "fone2"] }, "f1");
  await fone.tentarAgora();
  s.fora = false;
  mac.mudar("e", { _v: "m1", l: ["mac"] }, "");
  await mac.tentarAgora();
  await fone.tentarAgora();
  assert.deepEqual(s.kv.e.l, ["mac"], "a volta da internet não passa por cima");
  assert.deepEqual(vistos.map((c) => [c.meu.l, c.atual.l]), [[["fone", "fone2"], ["mac"]]]);
  assert.equal(ap.m.size, 1, "continua guardado até somar");
  assert.equal(fone.estado, "salvando");
  fone.mudar("e", { _v: "f3", l: ["mac", "fone", "fone2"] }, "m1");
  await fone.tentarAgora();
  assert.deepEqual(s.kv.e.l, ["mac", "fone", "fone2"]);
  assert.equal(fone.estado, "salvo");
});

test("a resposta se perdeu depois de gravar: não vira conflito consigo mesmo", async () => {
  const { s, pedir } = comVersao();
  const f = new Fila("a", aparelho().d, pedir);
  f.aoConflitar = () => assert.fail("conflito falso");
  s.semResposta = true;
  f.mudar("e", { _v: "1" }, "");
  await f.tentarAgora();
  f.mudar("e", { _v: "2" }, "1");
  s.semResposta = false;
  await f.tentarAgora();
  assert.equal(s.kv.e._v, "2");
});

test("página fechada em conflito: ao reabrir, os dois lados chegam de novo", async () => {
  const { s, pedir } = comVersao();
  const ap = aparelho(), f = new Fila("a", ap.d, pedir);
  s.kv.e = { _v: "m1" };
  f.mudar("e", { _v: "f1" }, "");
  await f.tentarAgora();
  const g = new Fila("a", ap.d, pedir), vistos: unknown[] = [];
  g.retomarGuardados(await g.guardados());
  await g.tentarAgora();
  g.aoConflitar = (c) => vistos.push(c);
  g.retomarConflitos();
  await g.tentarAgora();
  assert.equal(vistos.length, 1);
});
