import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { montar, type Pesquisa } from "./dados.ts";

/** Lê base.json e estado.json de uma pasta. Relê a cada pedido: o arquivo pode ter sido trocado. */
export function daPasta(pasta: string, hoje?: string): () => Promise<Pesquisa> {
  const json = async (nome: string, obrigatorio: boolean): Promise<unknown> => {
    let texto: string;
    try { texto = await readFile(join(pasta, nome), "utf8"); }
    catch (e) {
      if (!obrigatorio && (e as NodeJS.ErrnoException).code === "ENOENT") return {};
      throw new Error(`Não encontrei ${nome} na pasta da Pesquisa. Confira a variável PESQUISA_PASTA.`);
    }
    try { return JSON.parse(texto); } catch { throw new Error(`O arquivo ${nome} está incompleto ou corrompido. Exporte os dados da Pesquisa de novo.`); }
  };
  return async () => montar(await json("base.json", true), await json("estado.json", false), hoje);
}
