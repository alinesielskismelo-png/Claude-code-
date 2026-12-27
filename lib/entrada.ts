import type { NextResponse } from "next/server";
import { SESSION_COOKIE, createSessionToken, criarComprovante, lerComprovante, sessionCookieOptions } from "@/lib/auth";
import { APARELHO_SEG, COOKIE_APARELHO, COOKIE_PENDENTE, PENDENTE_SEG, doisFatoresAtivo, idAtual } from "@/lib/doisFatores";
import { getStore } from "@/lib/store";

/** Falta o código do aplicativo? Não falta se a etapa está desligada ou se o aparelho é confiável. */
export async function faltaCodigo(cookieAparelho: string | undefined): Promise<boolean> {
  const db = await getStore();
  if (!(await doisFatoresAtivo(db))) return false;
  const id = await lerComprovante("aparelho", cookieAparelho);
  return !id || id !== (await idAtual(db));
}

/** Senha (ou Google) certa, mas ainda sem sessão: vale 10 minutos para digitar o código. */
export async function marcarPendente(res: NextResponse, quem: string) {
  res.cookies.set(COOKIE_PENDENTE, await criarComprovante("pendente", quem, PENDENTE_SEG), sessionCookieOptions(PENDENTE_SEG));
}

export async function abrirSessao(res: NextResponse, quem: string) {
  const { value, maxAge } = await createSessionToken(quem);
  res.cookies.set(SESSION_COOKIE, value, sessionCookieOptions(maxAge));
  res.cookies.set(COOKIE_PENDENTE, "", { path: "/", maxAge: 0 });
}

export async function confiarNoAparelho(res: NextResponse) {
  const id = await idAtual(await getStore());
  if (id) res.cookies.set(COOKIE_APARELHO, await criarComprovante("aparelho", id, APARELHO_SEG), sessionCookieOptions(APARELHO_SEG));
}
