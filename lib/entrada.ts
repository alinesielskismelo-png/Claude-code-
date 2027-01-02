import type { NextRequest, NextResponse } from "next/server";
import { registrar } from "@/lib/acessos";
import { HttpError, ipDe } from "@/lib/api";
import { SESSION_COOKIE, checkPassword, createSessaoDoApp, createSessionToken, criarComprovante, lerComprovante, randomToken, sessionCookieOptions, type SessaoDoApp } from "@/lib/auth";
import { COOKIE_APP, COOKIE_APP_PENDENTE } from "@/lib/codigoApp";
import { APARELHO_SEG, COOKIE_APARELHO, COOKIE_PENDENTE, PENDENTE_SEG, doisFatoresAtivo, idAtual, limparTentativas, podeTentar } from "@/lib/doisFatores";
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

/** Confere a senha do site, com o limite de tentativas. Lança o erro que a tela mostra. */
export async function conferirSenha(req: NextRequest, senha: unknown, noApp = false) {
  const db = await getStore();
  const ip = ipDe(req);
  // A contagem fica no banco: vale em todos os servidores do Cloudflare e não se perde quando um reinicia.
  const conhecido = await lerComprovante("conhecido", req.cookies.get(COOKIE_CONHECIDO)?.value);
  const tipo = conhecido ? "conhecido" : "entrada";
  const quem = conhecido ?? ip;
  if (!(await podeTentar(db, tipo, quem))) {
    await registrar(db, req, ip, "bloqueado", Date.now(), noApp);
    throw new HttpError(429, "Muitas tentativas. Espere 15 minutos.");
  }
  if (typeof senha !== "string" || !(await checkPassword(senha))) {
    await registrar(db, req, ip, "senha-errada", Date.now(), noApp);
    throw new HttpError(401, "Senha incorreta.");
  }
  await limparTentativas(db, quem, Date.now(), tipo);
}

/** Senha (ou Google) certa, mas ainda sem sessão: vale 10 minutos para digitar o código. */
export async function marcarPendente(res: NextResponse, quem: string) {
  res.cookies.set(COOKIE_PENDENTE, await criarComprovante("pendente", quem, PENDENTE_SEG), sessionCookieOptions(PENDENTE_SEG));
}

export async function abrirSessao(res: NextResponse, quem: string) {
  res.cookies.set(SESSION_COOKIE, await createSessionToken(quem), sessionCookieOptions());
  // Conta para a página (components/Guarda.tsx) que esta aba acabou de entrar. Não dá acesso a nada.
  res.cookies.set("art_entrou", "1", { ...sessionCookieOptions(60), httpOnly: false });
  res.cookies.set(COOKIE_PENDENTE, "", { path: "/", maxAge: 0 });
  await conhecer(res);
}

const conhecer = async (res: NextResponse) =>
  res.cookies.set(COOKIE_CONHECIDO, await criarComprovante("conhecido", randomToken(12), CONHECIDO_SEG), sessionCookieOptions(CONHECIDO_SEG));

/** No app do AS PDF: senha certa, falta o código dele. */
export async function marcarPendenteNoApp(res: NextResponse) {
  res.cookies.set(COOKIE_APP_PENDENTE, await criarComprovante("app", "senha", PENDENTE_SEG), sessionCookieOptions(PENDENTE_SEG));
}

export async function abrirSessaoDoApp(res: NextResponse, s: SessaoDoApp) {
  res.cookies.set(COOKIE_APP, await createSessaoDoApp(s), sessionCookieOptions());
  res.cookies.set(COOKIE_APP_PENDENTE, "", { path: "/", maxAge: 0 });
  await conhecer(res);
}

export async function confiarNoAparelho(res: NextResponse) {
  const id = await idAtual(await getStore());
  if (id) res.cookies.set(COOKIE_APARELHO, await criarComprovante("aparelho", id, APARELHO_SEG), sessionCookieOptions(APARELHO_SEG));
}
