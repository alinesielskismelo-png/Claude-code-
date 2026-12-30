import { test } from "node:test";
import assert from "node:assert/strict";
import { ARQUIVO, anotarArquivo, excluirArquivo } from "../lib/arquivos.ts";
import type { Store } from "../lib/store/types.ts";

const A = "a".repeat(32), B = "b".repeat(32);

function loja() {
  const kv: Record<string, Record<string, unknown>> = { leitor: {}, painel: {} };
  const arquivos = new Set([A, B]);
  const s = {
    getArtifact: async (id: string) => (id === "leitor" ? { id, title: "AS PDF" } : id === "painel" ? { id, title: "Painel" } : null),
    getKv: async (id: string) => kv[id],
    setKv: async (id: string, k: string, v: unknown) => void (v === null ? delete kv[id][k] : (kv[id][k] = v)),
    deleteAsset: async (id: string) => void arquivos.delete(id),
  } as unknown as Store;
  return { s, kv, arquivos };
}

test("excluir de vez apaga o arquivo que o leitor enviou, e só ele", async () => {
  const { s, kv, arquivos } = loja();
  await anotarArquivo(s, "leitor", A);
  await anotarArquivo(s, "painel", B);
  await anotarArquivo(s, null, B);
  assert.deepEqual(kv, { leitor: { [ARQUIVO + A]: 1 }, painel: {} });
  assert.equal(await excluirArquivo(s, "leitor", ARQUIVO + B), false, "foto do Painel não é do leitor");
  assert.equal(await excluirArquivo(s, "painel", ARQUIVO + A), false);
  assert.equal(await excluirArquivo(s, "leitor", ARQUIVO + "../x"), false);
  assert.equal(await excluirArquivo(s, "leitor", ARQUIVO + A), true);
  assert.equal(await excluirArquivo(s, "leitor", ARQUIVO + A), false, "repetir não dá erro");
  assert.deepEqual([...arquivos], [B]);
  assert.deepEqual(kv.leitor, {});
});

test("se o arquivo não sair, a anotação fica para tentar de novo", async () => {
  const { s, kv } = loja();
  await anotarArquivo(s, "leitor", A);
  s.deleteAsset = async () => { throw new Error("banco fora"); };
  await assert.rejects(excluirArquivo(s, "leitor", ARQUIVO + A));
  assert.ok(ARQUIVO + A in kv.leitor);
});
