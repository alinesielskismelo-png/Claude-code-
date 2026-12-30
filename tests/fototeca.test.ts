import { test } from "node:test";
import assert from "node:assert/strict";
import { buildDocument } from "../lib/runner/build.ts";
import { estaGuardada, fotosDoPainel } from "../lib/fototeca.ts";
import { permitirFototeca, podeVerFototeca } from "../lib/permissoes.ts";
import type { Banco } from "../lib/doisFatores.ts";

const A = "a".repeat(32), B = "b".repeat(32);

test("Fototeca: só o leitor de PDF, e só depois do Permitir", async () => {
  const m = new Map<string, string>();
  const db = { getSetting: async (k: string) => m.get(k) ?? null, setSetting: async (k: string, v: string | null) => void m.set(k, v ?? "") } as Banco;
  const leitor = { id: "l", title: "AS PDF" }, outro = { id: "o", title: "Outro" };
  assert.equal(await podeVerFototeca(db, leitor), false);
  await permitirFototeca(db, "l");
  await permitirFototeca(db, "o");
  assert.equal(await podeVerFototeca(db, leitor), true);
  assert.equal(await podeVerFototeca(db, outro), false);
  await permitirFototeca(db, "l", false);
  assert.equal(await podeVerFototeca(db, leitor), false);
});

test("Fototeca: sai só o necessário, da mais nova para a mais antiga", () => {
  const fotos = fotosDoPainel({
    "db:fotos/velha": { assetId: A, data: "2026-01-02", dataSua: true, legenda: " Praia ", pasta: "p", outrasPastas: ["p", "sumiu"], recordacao: "segredo" },
    "db:fotos/nova": { assetId: B, criada: Date.parse("2026-12-01"), fav: true },
    "db:fotos/quebrada": { assetId: "../x" },
    "db:fotos/vazia": null,
    "db:ftpastas/p": { nome: "Férias" },
    "db:diario/1": { texto: "particular", assetId: A },
  });
  assert.deepEqual(fotos, [
    { id: "nova", url: `/_blob/${B}`, legenda: "", data: "", fav: true, pastas: [] },
    { id: "velha", url: `/_blob/${A}`, legenda: "Praia", data: "2026-01-02", fav: false, pastas: ["Férias"] },
  ]);
});

test("Fototeca guardada no Arquivo do Painel fica fechada", () => {
  assert.equal(estaGuardada({ "db:painel/ocultas": { abas: ["fototeca"] } }), true);
  assert.equal(estaGuardada({ "db:painel/ocultas": { abas: ["espiritualidade"] } }), false);
  assert.equal(estaGuardada({}), false);
});

test("a porta do artefato não tem como gravar na Fototeca", () => {
  const doc = buildDocument("<!doctype html><p>oi</p>", "html");
  assert.deepEqual([...doc.matchAll(/rpc\("(fototeca:\w+)"/g)].map((m) => m[1]), ["fototeca:listar", "fototeca:ler"]);
  assert.ok(doc.includes('rpc("asset:read"'));
});
