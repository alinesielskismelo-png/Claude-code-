import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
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
    batch: async (l) => {
      const out = [];
      for (const s of l) out.push((await s.run()) as object);
      return out;
    },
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
