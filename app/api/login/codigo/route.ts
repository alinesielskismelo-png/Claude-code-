import { NextResponse, type NextRequest } from "next/server";
import { HttpError, assertSameOrigin, fail, ipDe, readJson, str } from "@/lib/api";
import { lerComprovante } from "@/lib/auth";
import { COOKIE_PENDENTE, conferir } from "@/lib/doisFatores";
import { abrirSessao, confiarNoAparelho } from "@/lib/entrada";
import { getStore } from "@/lib/store";

/** Segunda etapa do login: só responde a quem já acertou a senha nos últimos 10 minutos. */
export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const quem = await lerComprovante("pendente", req.cookies.get(COOKIE_PENDENTE)?.value);
    if (!quem) return NextResponse.json({ error: "O tempo acabou. Digite a senha de novo.", recomecar: true }, { status: 401 });
    const body = await readJson(req);
    const r = await conferir(await getStore(), str(body.codigo, "codigo", { required: true, max: 40 })!, ipDe(req));
    if (r === "limite") throw new HttpError(429, "Muitas tentativas. Espere 15 minutos.");
    if (r === "errado") throw new HttpError(401, "Código incorreto ou já usado. Confira o código atual no aplicativo.");
    const res = NextResponse.json({ ok: true });
    await abrirSessao(res, quem);
    if (body.confiar === true) await confiarNoAparelho(res);
    return res;
  } catch (e) {
    return fail(e);
  }
}
