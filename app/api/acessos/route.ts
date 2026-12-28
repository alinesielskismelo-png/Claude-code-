import { NextResponse, type NextRequest } from "next/server";
import { HttpError, assertSameOrigin, fail, readJson } from "@/lib/api";
import { listar } from "@/lib/acessos";
import { SESSION_COOKIE, readSession } from "@/lib/auth";
import { COOKIE_APARELHO, esquecerAparelhos } from "@/lib/doisFatores";
import { abrirSessao, aparelhoConfiavel, confiarNoAparelho } from "@/lib/entrada";
import { encerrarSessoes } from "@/lib/sessoes";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Rotas só para quem já está dentro (proxy.ts exige sessão). */
export async function GET() {
  try {
    return NextResponse.json({ acessos: await listar(await getStore()) }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return fail(e);
  }
}

/** {acao: "encerrar-outros"}: derruba todas as sessões, menos a deste aparelho. */
export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    if ((await readJson(req)).acao !== "encerrar-outros") throw new HttpError(400, "Ação inválida.");
    const quem = await readSession(req.cookies.get(SESSION_COOKIE)?.value);
    const confiavel = await aparelhoConfiavel(req.cookies.get(COOKIE_APARELHO)?.value);
    await encerrarSessoes();
    await esquecerAparelhos(await getStore()); // os outros aparelhos confiáveis também voltam a pedir o código
    const res = NextResponse.json({ ok: true });
    if (quem) await abrirSessao(res, quem);
    if (confiavel) await confiarNoAparelho(res);
    return res;
  } catch (e) {
    return fail(e);
  }
}
