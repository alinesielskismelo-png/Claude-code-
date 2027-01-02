import { NextResponse, type NextRequest } from "next/server";
import { registrar } from "@/lib/acessos";
import { assertSameOrigin, fail, ipDe, readJson } from "@/lib/api";
import { COOKIE_APARELHO } from "@/lib/doisFatores";
import { abrirSessao, conferirSenha, faltaCodigo, marcarPendente } from "@/lib/entrada";
import { getStore } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const body = await readJson(req, 4096);
    await conferirSenha(req, body.password);
    if (await faltaCodigo(req.cookies.get(COOKIE_APARELHO)?.value)) {
      const res = NextResponse.json({ ok: true, etapa: "codigo" });
      await marcarPendente(res, "senha");
      return res;
    }
    const res = NextResponse.json({ ok: true });
    await abrirSessao(res, "senha");
    await registrar(await getStore(), req, ipDe(req), "entrou");
    return res;
  } catch (e) {
    return fail(e);
  }
}
