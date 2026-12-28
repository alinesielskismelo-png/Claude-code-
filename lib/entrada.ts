import type { NextResponse } from "next/server";
import { SESSION_COOKIE, createSessionToken, criarComprovante, lerComprovante, randomToken, sessionCookieOptions } from "@/lib/auth";
import { APARELHO_SEG, COOKIE_APARELHO, COOKIE_PENDENTE, PENDENTE_SEG, doisFatoresAtivo, idAtual } from "@/lib/doisFatores";
import { getStore } from "@/lib/store";

/** Falta o código do aplicativo? Não falta se a etapa está desligada ou se o aparelho é confiável. */
export async function faltaCodigo(cookieAparelho: string | undefined): Promise<boolean> {
  return (await doisFatoresAtivo(await getStore())) && !(await aparelhoConfiavel(cookieAparelho));
}

export async function aparelhoConfiavel(cookieAparelho: string | undefined): Promise<boolean> {
  const id = await lerComprovante("aparelho", cookieAparelho);
  return id !== null && id === (await idAtual(await getStore()));
}

/** Aparelho que já entrou alguma vez: não dispensa a senha nem o código, só separa a contagem de tentativas. */
export const COOKIE_CONHECIDO = "art_conhecido";
const CONHECIDO_SEG = 180 * 24 * 3600;

/** Senha (ou Google) certa, mas ainda sem sessão: vale 10 minutos para digitar o código. */
export async function marcarPendente(res: NextResponse, quem: string) {
  res.cookies.set(COOKIE_PENDENTE, await criarComprovante("pendente", quem, PENDENTE_SEG), sessionCookieOptions(PENDENTE_SEG));
}

export async function abrirSessao(res: NextResponse, quem: string) {
  const { value, maxAge } = await createSessionToken(quem);
  res.cookies.set(SESSION_COOKIE, value, sessionCookieOptions(maxAge));
  res.cookies.set(COOKIE_PENDENTE, "", { path: "/", maxAge: 0 });
  res.cookies.set(COOKIE_CONHECIDO, await criarComprovante("conhecido", randomToken(12), CONHECIDO_SEG), sessionCookieOptions(CONHECIDO_SEG));
}

export async function confiarNoAparelho(res: NextResponse) {
  const id = await idAtual(await getStore());
  if (id) res.cookies.set(COOKIE_APARELHO, await criarComprovante("aparelho", id, APARELHO_SEG), sessionCookieOptions(APARELHO_SEG));
}
