import { NextResponse, type NextRequest } from "next/server";
import { registrar } from "@/lib/acessos";
import { HttpError, assertSameOrigin, fail, ipDe, readJson } from "@/lib/api";
import { checkPassword, lerComprovante } from "@/lib/auth";
import { COOKIE_APARELHO, limparTentativas, podeTentar } from "@/lib/doisFatores";
import { COOKIE_CONHECIDO, abrirSessao, faltaCodigo, marcarPendente } from "@/lib/entrada";
import { getStore } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const body = await readJson(req, 4096);
    const db = await getStore();
    const ip = ipDe(req);
    // A contagem fica no banco: vale em todos os servidores do Cloudflare e não se perde quando um reinicia.
    const conhecido = await lerComprovante("conhecido", req.cookies.get(COOKIE_CONHECIDO)?.value);
    const tipo = conhecido ? "conhecido" : "entrada";
    const quem = conhecido ?? ip;
    if (!(await podeTentar(db, tipo, quem))) {
      await registrar(db, req, ip, "bloqueado");
      throw new HttpError(429, "Muitas tentativas. Espere 15 minutos.");
    }

    if (typeof body.password !== "string" || !(await checkPassword(body.password))) {
      await registrar(db, req, ip, "senha-errada");
      throw new HttpError(401, "Senha incorreta.");
    }
    await limparTentativas(db, quem, Date.now(), tipo);
    if (await faltaCodigo(req.cookies.get(COOKIE_APARELHO)?.value)) {
      const res = NextResponse.json({ ok: true, etapa: "codigo" });
      await marcarPendente(res, "senha");
      return res;
    }
    const res = NextResponse.json({ ok: true });
    await abrirSessao(res, "senha");
    await registrar(db, req, ip, "entrou");
    return res;
  } catch (e) {
    return fail(e);
  }
}
