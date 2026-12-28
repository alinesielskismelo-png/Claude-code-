import type { Artifact } from "./types.ts";
import type { Banco } from "./doisFatores.ts";

/**
 * Quais artefatos podem usar o Google da Aline (Gmail, Agenda, Drive e Planilhas).
 * Os que já existiam quando esta regra entrou continuam como estavam; os novos pedem permissão uma vez.
 * A escolha feita em /seguranca vale para todos.
 */
export const REGRA_DESDE = "2026-12-29T00:00:00.000Z";
const chave = (id: string) => `conectores:${id}`;

export async function podeUsarGoogle(db: Banco, a: Pick<Artifact, "id" | "createdAt">): Promise<boolean> {
  const escolha = await db.getSetting(chave(a.id));
  return escolha ? escolha === "sim" : new Date(a.createdAt).toISOString() < REGRA_DESDE;
}

export const permitirGoogle = (db: Banco, id: string, pode = true) => db.setSetting(chave(id), pode ? "sim" : "nao");
