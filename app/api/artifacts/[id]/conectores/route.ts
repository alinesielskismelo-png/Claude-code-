import { NextResponse } from "next/server";
import { HttpError, assertSameOrigin, fail } from "@/lib/api";
import { permitirGoogle } from "@/lib/permissoes";
import { getStore } from "@/lib/store";

/** Permite que este artefato use o Google. Quem chama é a página do site, depois do clique em "Permitir". */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(req);
    const { id } = await params;
    const store = await getStore();
    if (!(await store.getArtifact(id))) throw new HttpError(404, "Artefato não encontrado.");
    await permitirGoogle(store, id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
