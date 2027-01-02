import { NextResponse, type NextRequest } from "next/server";
import { registrar } from "@/lib/acessos";
import { HttpError, assertSameOrigin, fail, ipDe, readJson, str } from "@/lib/api";
import { lerComprovante, sessionExpiry } from "@/lib/auth";
import { COOKIE_APP, COOKIE_APP_PENDENTE, conferirCodigoDoApp, sessaoDoApp } from "@/lib/codigoApp";
import { abrirSessaoDoApp, conferirSenha, marcarPendenteNoApp } from "@/lib/entrada";
import { LEITOR_DE_PDF } from "@/lib/permissoes";
import { sessoesDesde } from "@/lib/sessoes";
import { getStore } from "@/lib/store";

/** Até quando vale a sessão do app. 401: falta entrar. */
export async function GET(req: NextRequest) {
  try {
    const cookie = req.cookies.get(COOKIE_APP)?.value;
    if (!cookie || !(await sessaoDoApp(await getStore(), cookie, sessoesDesde))) return NextResponse.json({ error: "Falta entrar." }, { status: 401 });
    return NextResponse.json({ expira: sessionExpiry(cookie) }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return fail(e);
  }
}

/** Primeiro {password}; depois {codigo}, aceito só de quem acertou a senha nos últimos 10 minutos. */
export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const body = await readJson(req, 4096);
    if (body.codigo === undefined) {
      await conferirSenha(req, body.password, true);
      const res = NextResponse.json({ ok: true, etapa: "codigo" });
      await marcarPendenteNoApp(res);
      return res;
    }
    if (!(await lerComprovante("app", req.cookies.get(COOKIE_APP_PENDENTE)?.value)))
      return NextResponse.json({ error: "O tempo acabou. Digite a senha de novo.", recomecar: true }, { status: 401 });
    const db = await getStore();
    const ip = ipDe(req);
    const { r, id } = await conferirCodigoDoApp(db, str(body.codigo, "codigo", { required: true, max: 20 })!, ip);
    if (r === "falta") throw new HttpError(409, "Crie o código do app na página Segurança do site.");
    if (r !== "ok") await registrar(db, req, ip, r === "limite" ? "bloqueado" : "codigo-errado", Date.now(), true);
    if (r === "limite") throw new HttpError(429, "Muitas tentativas. Espere 15 minutos.");
    if (r === "errado") throw new HttpError(401, "Código incorreto.");
    const leitor = (await db.listArtifacts()).find((a) => a.title.trim() === LEITOR_DE_PDF);
    if (!leitor) throw new HttpError(404, "O AS PDF não foi encontrado na Biblioteca do site.");
    const res = NextResponse.json({ ok: true });
    await abrirSessaoDoApp(res, { codigo: id!, leitor: leitor.id });
    await registrar(db, req, ip, "entrou", Date.now(), true);
    return res;
  } catch (e) {
    return fail(e);
  }
}

/** Sai do app. A sessão do site não muda. */
export async function DELETE(req: NextRequest) {
  try {
    assertSameOrigin(req);
  } catch (e) {
    return fail(e);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_APP, "", { path: "/", maxAge: 0 });
  return res;
}
