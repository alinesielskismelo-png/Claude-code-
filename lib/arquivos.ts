import type { Store } from "./store/types";
import { ASSET_ID_RE } from "./assets.ts";
import { LEITOR_DE_PDF } from "./permissoes.ts";

/**
 * De quem é cada arquivo enviado pelo leitor de PDF. A chave "arq:<id>" fica nos dados do leitor, escrita só pelo site
 * no envio; sem ela, o arquivo não pode ser apagado. Assim o leitor nunca alcança as fotos do Painel.
 */
export const ARQUIVO = "arq:";

export async function umKv(store: Store, artifactId: string, key: string): Promise<unknown> {
  return (store.getKvPrefix ? await store.getKvPrefix(artifactId, key) : await store.getKv(artifactId))[key];
}

export async function anotarArquivo(store: Store, artifactId: string | null, id: string) {
  if (!artifactId) return;
  const a = await store.getArtifact(artifactId);
  if (a?.title.trim() === LEITOR_DE_PDF) await store.setKv(a.id, ARQUIVO + id, 1);
}

/** Apaga o arquivo e, por último, a anotação: se algo falhar no meio, o próximo envio da fila termina. */
export async function excluirArquivo(store: Store, artifactId: string, key: string): Promise<boolean> {
  const id = key.slice(ARQUIVO.length);
  if (!ASSET_ID_RE.test(id) || (await umKv(store, artifactId, key)) === undefined) return false;
  await store.deleteAsset(id);
  await store.setKv(artifactId, key, null);
  return true;
}
