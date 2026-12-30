import { NextResponse } from "next/server";
import { HttpError, assertSameOrigin, fail, readJson } from "@/lib/api";
import { PREFIXOS, estaGuardada, fotosDoPainel } from "@/lib/fototeca";
import { HOME_TAG } from "@/lib/links";
import { permitirFototeca, podePedirFototeca, podeVerFototeca } from "@/lib/permissoes";
import { getStore } from "@/lib/store";
import type { KvMap } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };
const negar = (code: string, message: string) => NextResponse.json({ error: { code, message } }, { status: 403 });

/** Fotos da Fototeca do Painel, para o leitor de PDF. Só leitura. */
export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const store = await getStore();
    const a = await store.getArtifact(id);
    if (!a) throw new HttpError(404, "Artefato não encontrado.");
    if (!podePedirFototeca(a)) return negar("not_granted", "Este artefato não usa a Fototeca.");
    if (!(await podeVerFototeca(store, a))) return negar("permission_required", "Falta permitir o uso da Fototeca.");
    const painel = (await store.listArtifacts({ tag: HOME_TAG }))[0];
    if (!painel) throw new HttpError(404, "Painel não encontrado.");
    const kv: KvMap = store.getKvPrefix
      ? Object.assign({}, ...(await Promise.all(PREFIXOS.map((p) => store.getKvPrefix!(painel.id, p)))))
      : await store.getKv(painel.id);
    if (estaGuardada(kv)) return negar("unavailable", "A Fototeca não está disponível agora.");
    return NextResponse.json({ fotos: fotosDoPainel(kv) }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return fail(e);
  }
}

/** {permitir: true|false}. Quem chama é a página do site, depois do clique dela. */
export async function POST(req: Request, { params }: Ctx) {
  try {
    assertSameOrigin(req);
    const { id } = await params;
    const { permitir } = await readJson(req);
    if (typeof permitir !== "boolean") throw new HttpError(400, "Escolha inválida.");
    const store = await getStore();
    const a = await store.getArtifact(id);
    if (!a) throw new HttpError(404, "Artefato não encontrado.");
    if (!podePedirFototeca(a)) return negar("not_granted", "Este artefato não usa a Fototeca.");
    await permitirFototeca(store, id, permitir);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
