import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { VersaoMudou } from "../lib/store/conflito.ts";
import { D1Store, cortarTexto, type D1, type D1Stmt } from "../lib/store/d1.ts";

/** D1 de mentira sobre o SQLite do Node, com o limite de 2 MB por valor do D1 de verdade. */
function banco(): D1 {
  const db = new DatabaseSync(":memory:");
  const prep = (sql: string, v: unknown[] = []): D1Stmt => ({
    bind: (...x) => prep(sql, x),
    all: async () => {
      for (const x of v) if (typeof x === "string") assert.ok(Buffer.byteLength(x) < 2_000_000, "valor acima de 2 MB");
      return { results: db.prepare(sql).all(...(v as string[])) as never };
    },
    first: async () => null,
    run: async () => {
      for (const x of v) if (typeof x === "string") assert.ok(Buffer.byteLength(x) < 2_000_000, "valor acima de 2 MB");
      return { meta: { changes: Number(db.prepare(sql).run(...(v as string[])).changes) } };
    },
  });
  return {
    prepare: (s) => prep(s),
    // Tudo no mesmo instante, sem outra gravação no meio: no D1 de verdade, o batch é uma transação.
    batch: async (l) => (await Promise.all(l.map((s) => s.run()))) as object[],
  };
}

test("código de 4,8 MB com emojis volta idêntico, com versões numeradas", async () => {
  const s = new D1Store(banco());
  const code = "a" + "💜é".repeat(900_000);
  const { artifact } = await s.createArtifact({ title: "Painel", kind: "html", code, tags: ["inicio"] });
  assert.equal((await s.getVersion(artifact.id, artifact.currentVersionId!))!.code, code);
  const v2 = await s.saveVersion(artifact.id, { code: "dois" });
  assert.equal(v2!.number, 2);
  assert.equal((await s.getArtifact(artifact.id))!.currentVersionId, v2!.id);
  assert.deepEqual((await s.listVersions(artifact.id)).map((v) => v.number), [2, 1]);
  assert.equal((await s.listTags())[0].tag, "inicio");
  assert.ok(cortarTexto(code).every((p) => !/[\ud800-\udbff]$/.test(p)));
  assert.ok(await s.deleteArtifact(artifact.id));
  assert.equal(await s.getArtifact(artifact.id), null);
});

test("dados: mais de uma página, só o que mudou, apagar", async () => {
  const s = new D1Store(banco());
  const id = crypto.randomUUID();
  for (let i = 0; i < 450; i++) await s.setKv(id, `k${i}`, { i });
  assert.equal(Object.keys(await s.getKv(id)).length, 450);
  await new Promise((r) => setTimeout(r, 5));
  const since = new Date().toISOString();
  await new Promise((r) => setTimeout(r, 5));
  await s.setKv(id, "k3", [1]);
  await s.setKv(id, "k4", null);
  const m = await s.getKvChangedSince(id, since);
  assert.deepEqual(m.changed, { k3: [1] });
  assert.equal(m.keys.length, 449);
});

test("fotos: 4 MB idênticos; foto antiga vem uma vez só do banco antigo", async () => {
  const foto = new Uint8Array(4 * 1024 * 1024).map((_, i) => (i * 7) % 251);
  let pedidos = 0;
  const s = new D1Store(banco(), async () => (pedidos++, { data: foto, contentType: "image/png" }));
  await s.getAsset("x");
  const r = await s.getAsset("x");
  assert.equal(pedidos, 1);
  assert.equal(r!.contentType, "image/png");
  assert.ok(Buffer.from(r!.data).equals(Buffer.from(foto)));
});

test("restaurar mantém ids e não troca o que já é mais novo", async () => {
  const s = new D1Store(banco());
  const id = crypto.randomUUID();
  const vid = crypto.randomUUID();
  const t = "2026-12-27T00:00:00.000Z";
  const a = { id, title: "P", description: "", tags: [], kind: "html" as const, currentVersionId: vid, versionCount: 70, createdAt: t, updatedAt: t };
  const v = { id: vid, artifactId: id, number: 70, message: "", source: "manual" as const, size: 3, createdAt: t, code: "v70" };
  await s.restaurar(a, [v], { a: 1, b: null });
  await s.setKv(id, "a", 2);
  assert.equal((await s.saveVersion(id, { code: "v71" }))!.number, 71);
  await s.restaurar(a, [v], { a: 1 });
  assert.equal((await s.getArtifact(id))!.versionCount, 71);
  assert.deepEqual(await s.getKv(id), { a: 2 });
  assert.equal((await s.getVersion(id, vid))!.code, "v70");
});

test("configurações por prefixo", async () => {
  const s = new D1Store(banco());
  await s.setSetting("2fa_t:1", "x");
  await s.setSetting("2fa_t:2", "x");
  await s.setSetting("google", "y");
  assert.equal((await s.listSettingKeys("2fa_t:")).length, 2);
  await s.deleteSettings(["2fa_t:1", "2fa_t:2"]);
  assert.deepEqual(await s.listSettingKeys(""), ["google"]);
});

test("trava de versão: recusa código que partiu de versão antiga e não deixa sobras", async () => {
  const db = banco();
  const s = new D1Store(db);
  const { artifact } = await s.createArtifact({ title: "Painel", kind: "html", code: "v1" });
  assert.equal((await s.saveVersion(artifact.id, { code: "da thread A", base: 1 }))!.number, 2);
  await assert.rejects(s.saveVersion(artifact.id, { code: "da thread B", base: 1 }), (e) => e instanceof VersaoMudou && e.atual === 2);
  const a = (await s.getArtifact(artifact.id))!;
  assert.equal(a.versionCount, 2);
  assert.equal((await s.getVersion(a.id, a.currentVersionId!))!.code, "da thread A");
});

test("trava de versão: duas gravações ao mesmo tempo, só uma vale", async () => {
  const db = banco();
  const s = new D1Store(db);
  const { artifact } = await s.createArtifact({ title: "Painel", kind: "html", code: "v1" });
  const r = await Promise.allSettled(["A", "B", "C"].map((code) => s.saveVersion(artifact.id, { code, base: 1 })));
  assert.equal(r.filter((x) => x.status === "fulfilled" && x.value).length, 1);
  assert.equal(r.filter((x) => x.status === "rejected" && x.reason instanceof VersaoMudou).length, 2);
  assert.equal((await s.listVersions(artifact.id)).length, 2);
  const donos = (await db.prepare("select distinct dono from pedacos").all()).results;
  assert.equal(donos.length, 2, "o código recusado não fica ocupando espaço");
});

test("lista de fotos para a cópia de segurança", async () => {
  const s = new D1Store(banco());
  await s.putAsset("foto1", new Uint8Array([1, 2, 3]), "image/png");
  assert.deepEqual(await s.listAssets(), [{ id: "foto1", contentType: "image/png", size: 3 }]);
});

test("dados: só um pedaço, pelo começo da chave", async () => {
  const s = new D1Store(banco());
  const id = crypto.randomUUID();
  for (let i = 0; i < 250; i++) await s.setKv(id, `db:fotos/${i}`, { i });
  for (const k of ["db:foto", "db:fotosx/1", "db:diario/1", "ls:z"]) await s.setKv(id, k, 1);
  const kv = await s.getKvPrefix(id, "db:fotos/");
  assert.equal(Object.keys(kv).length, 250);
  assert.ok(Object.keys(kv).every((k) => k.startsWith("db:fotos/")));
});

test("gravação com versão: só passa por cima da versão que o aparelho conhecia", async () => {
  const s = new D1Store(banco());
  const id = crypto.randomUUID();
  assert.ok(await s.setKvSe(id, "k", { _v: "a1" }, [""]));
  const [mac, fone] = await Promise.all([s.setKvSe(id, "k", { _v: "m1" }, ["a1"]), s.setKvSe(id, "k", { _v: "f1" }, ["a1"])]);
  assert.deepEqual([mac, fone], [true, false], "dois aparelhos sobre a mesma versão: um só entra");
  assert.ok(await s.setKvSe(id, "k", { _v: "m1" }, ["a1"]), "a mesma gravação repetida não vira conflito");
  assert.deepEqual((await s.getKv(id)).k, { _v: "m1" });
  await s.setKv(id, "velho", { x: 1 });
  assert.ok(!(await s.setKvSe(id, "velho", { _v: "z" }, ["a1"])));
  assert.ok(await s.setKvSe(id, "velho", { _v: "z" }, [""]), "dado sem versão conta como vazio");
});
