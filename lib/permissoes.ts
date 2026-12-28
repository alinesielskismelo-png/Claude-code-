import type { Artifact } from "./types.ts";
import type { Banco } from "./doisFatores.ts";

/**
 * Quais artefatos podem usar o Google da Aline (Gmail, Agenda, Drive e Planilhas).
 * Os que já existiam quando esta regra entrou continuam como estavam; os novos pedem permissão uma vez.
 */
export const REGRA_DESDE = "2026-12-29T00:00:00.000Z";
const chave = (id: string) => `conectores:${id}`;

export async function podeUsarGoogle(db: Banco, a: Pick<Artifact, "id" | "createdAt">): Promise<boolean> {
  return new Date(a.createdAt).toISOString() < REGRA_DESDE || (await db.getSetting(chave(a.id))) === "sim";
}

export const permitirGoogle = (db: Banco, id: string) => db.setSetting(chave(id), "sim");
