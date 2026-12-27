import { NextResponse, type NextRequest } from "next/server";
import { assertSameOrigin, fail, ipDe, readJson } from "@/lib/api";
import { checkPassword } from "@/lib/auth";
import { COOKIE_APARELHO } from "@/lib/doisFatores";
import { abrirSessao, faltaCodigo, marcarPendente } from "@/lib/entrada";

const attempts = new Map<string, { n: number; at: number }>();

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const ip = ipDe(req);
    const a = attempts.get(ip);
    const now = Date.now();
    if (a && now - a.at < 15 * 60_000 && a.n >= 10) {
      return NextResponse.json({ error: "Muitas tentativas. Espere 15 minutos." }, { status: 429 });
    }
    const body = await readJson(req);
    const ok = typeof body.password === "string" && (await checkPassword(body.password));
    if (!ok) {
      attempts.set(ip, { n: (a && now - a.at < 15 * 60_000 ? a.n : 0) + 1, at: a?.at && now - a.at < 15 * 60_000 ? a.at : now });
      return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
    }
    attempts.delete(ip);
    if (await faltaCodigo(req.cookies.get(COOKIE_APARELHO)?.value)) {
      const res = NextResponse.json({ ok: true, etapa: "codigo" });
      await marcarPendente(res, "senha");
      return res;
    }
    const res = NextResponse.json({ ok: true });
    await abrirSessao(res, "senha");
    return res;
  } catch (e) {
    return fail(e);
  }
}
