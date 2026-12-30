import { NextResponse } from "next/server";
import { HttpError, assertSameOrigin, fail, readJson } from "@/lib/api";
import { conferirPedido, criarCodigo, voltar } from "@/lib/ligacao";
import { emissorDe, recursoDe } from "@/lib/ligacaoRotas";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

/** O "Permitir" de /ligar-claude. Só chega aqui quem já entrou no site (proxy.ts). */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const { pedido } = await readJson(req, 16 * 1024);
    if (typeof pedido !== "string") throw new HttpError(400, "O pedido chegou incompleto.");
    const emissor = emissorDe(req);
    const recurso = recursoDe(emissor);
    // Confere de novo aqui: o que vale é este pedido, não o que a página mostrou.
    const p = conferirPedido(Object.fromEntries(new URLSearchParams(pedido)), recurso);
    if ("erro" in p) throw new HttpError(400, `${p.erro} Comece de novo no Claude.`);
    const code = await criarCodigo(await getStore(), p.desafio, recurso);
    return NextResponse.json({ url: voltar(p, emissor, { code }) });
  } catch (e) {
    return fail(e);
  }
}
