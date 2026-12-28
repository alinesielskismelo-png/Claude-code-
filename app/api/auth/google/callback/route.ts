import { NextResponse, type NextRequest } from "next/server";
import { registrar } from "@/lib/acessos";
import { ipDe } from "@/lib/api";
import { googleConfigured, isAllowedEmail } from "@/lib/auth";
import { COOKIE_APARELHO } from "@/lib/doisFatores";
import { abrirSessao, faltaCodigo, marcarPendente } from "@/lib/entrada";
import { STATE_COOKIE, emailFromCode, publicOrigin, safeNext } from "@/lib/google";
import { getStore } from "@/lib/store";

/** Volta do Google: confere o `state`, descobre o e-mail e só deixa entrar quem está na lista. */
export async function GET(req: NextRequest) {
  const origin = publicOrigin(req);
  const fail = (motivo: string) => {
    const res = NextResponse.redirect(`${origin}/login?erro=${motivo}`);
    res.cookies.set(STATE_COOKIE, "", { path: "/api/auth/google", maxAge: 0 });
    return res;
  };
  if (!googleConfigured()) return fail("google-desligado");

  const params = req.nextUrl.searchParams;
  const [savedState, savedNext] = (req.cookies.get(STATE_COOKIE)?.value || "").split("|");
  const state = params.get("state");
  const code = params.get("code");
  if (params.get("error")) return fail("cancelado");
  if (!savedState || !state || state !== savedState || !code) return fail("sessao-expirada");

  let email: string | null = null;
  try {
    email = await emailFromCode(req, code);
  } catch (e) {
    console.error("Falha no login com Google:", e);
  }
  if (!email) return fail("google-falhou");
  if (!isAllowedEmail(email)) return fail("email-nao-autorizado");

  const destino = safeNext(decodeURIComponent(savedNext || ""));
  const falta = await faltaCodigo(req.cookies.get(COOKIE_APARELHO)?.value);
  const res = NextResponse.redirect(falta ? `${origin}/login?next=${encodeURIComponent(destino)}` : `${origin}${destino}`);
  if (falta) await marcarPendente(res, email);
  else {
    await abrirSessao(res, email);
    await registrar(await getStore(), req, ipDe(req), "entrou");
  }
  res.cookies.set(STATE_COOKIE, "", { path: "/api/auth/google", maxAge: 0 });
  return res;
}
