import { NextResponse } from "next/server";
import { HttpError, assertSameOrigin, fail, readJson } from "@/lib/api";
import { permitirGoogle } from "@/lib/permissoes";
import { getStore } from "@/lib/store";

/** {permitir: true|false}: se este artefato pode usar o Google. Quem chama é a página do site, depois do clique dela. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(req);
    const { id } = await params;
    const { permitir } = await readJson(req);
    if (typeof permitir !== "boolean") throw new HttpError(400, "Escolha inválida.");
    const store = await getStore();
    if (!(await store.getArtifact(id))) throw new HttpError(404, "Artefato não encontrado.");
    await permitirGoogle(store, id, permitir);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
