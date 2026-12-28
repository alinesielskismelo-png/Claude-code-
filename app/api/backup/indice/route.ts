import { NextResponse } from "next/server";
import { fail } from "@/lib/api";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * O que entra na cópia de segurança completa, sem o conteúdo. O navegador busca cada parte e monta o arquivo
 * (lib/client/copia.ts): com as fotos, a cópia não cabe na memória do servidor.
 */
export async function GET() {
  try {
    const store = await getStore();
    const artifacts = await store.listArtifacts();
    const itens = await Promise.all(artifacts.map(async (artifact) => ({ artifact, versions: await store.listVersions(artifact.id) })));
    return NextResponse.json({ itens, fotos: (await store.listAssets?.()) ?? [] }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return fail(e);
  }
}
