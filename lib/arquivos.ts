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
  if (artifactId && (await doLeitor(store, artifactId))) await store.setKv(artifactId, ARQUIVO + id, 1);
}

export async function doLeitor(store: Store, artifactId: string | null): Promise<boolean> {
  return !!artifactId && (await store.getArtifact(artifactId))?.title.trim() === LEITOR_DE_PDF;
}

/** Apaga o arquivo e, por último, a anotação: se algo falhar no meio, o próximo envio da fila termina. */
export async function excluirArquivo(store: Store, artifactId: string, key: string): Promise<boolean> {
  const id = key.slice(ARQUIVO.length);
  if (!ASSET_ID_RE.test(id) || (await umKv(store, artifactId, key)) === undefined) return false;
  await store.deleteAsset(id);
  await store.setKv(artifactId, key, null);
  return true;
}
