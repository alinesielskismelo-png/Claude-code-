import { montar, type Pesquisa } from "../conectores/pesquisa/src/dados.ts";
import type { Store } from "./store/types";

/** O Painel. A Pesquisa mora nele, em dois documentos próprios; o resto do Painel nunca é lido aqui. */
export const PAINEL = "83e308e8-60d2-4734-a853-4109091b4da8";
const BASE = "db:pesquisaesp/base";
const ESTADO = "db:pesquisaesp/estado";

export async function lerPesquisa(db: Pick<Store, "getKvItem">): Promise<Pesquisa> {
  const [base, estado] = await Promise.all([db.getKvItem(PAINEL, BASE), db.getKvItem(PAINEL, ESTADO)]);
  if (!base) throw new Error("A Pesquisa ainda não foi preparada para leitura. Peça para abrir a Pesquisa no Painel uma vez e tente de novo.");
  return montar(base, estado);
}
