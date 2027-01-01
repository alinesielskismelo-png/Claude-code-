/**
 * Sessão de usuária única, com cookie assinado por HMAC (Web Crypto: funciona no proxy e nas rotas).
 *
 * Duas formas de entrar, que podem coexistir:
 * - Google (recomendado online): GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET + ALLOWED_EMAILS.
 *   Só os e-mails da lista entram.
 * - Senha única: APP_PASSWORD (bom para usar no computador ou como reserva).
 *
 * A sessão vale 1h30 e termina antes se a última aba do site for fechada (components/Guarda.tsx). Sem nenhuma forma de login configurada, em desenvolvimento
 * o acesso fica aberto; em produção a plataforma se recusa a funcionar.
 */
export const SESSION_COOKIE = "art_session";

const enc = new TextEncoder();

export function googleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && allowedEmails().length);
}

export function passwordConfigured(): boolean {
  return Boolean(process.env.APP_PASSWORD);
}

export function allowedEmails(): string[] {
  return (process.env.ALLOWED_EMAILS || "")
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return allowedEmails().includes(email.trim().toLowerCase());
}

const production = () => process.env.NODE_ENV === "production";

export function authDisabled(): boolean {
  return !googleConfigured() && !passwordConfigured() && !production();
}

/** Mensagem explicando o que falta configurar, ou null se está tudo certo. */
export function authProblem(): string | null {
  if (!production()) return null;
  if (!googleConfigured() && !passwordConfigured()) {
    return "Configure o login: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET e ALLOWED_EMAILS (ou APP_PASSWORD).";
  }
  if (googleConfigured() && !process.env.SESSION_SECRET) {
    return "Defina SESSION_SECRET (um texto aleatório longo) nas variáveis de ambiente.";
  }
  return null;
}

export function authMisconfigured(): boolean {
  return authProblem() !== null;
}

/** Segredo do site (assina a sessão e cifra o token do Google). */
export function secret(): string {
  return process.env.SESSION_SECRET || `pw:${process.env.APP_PASSWORD || ""}`;
}

function b64url(buf: ArrayBuffer | Uint8Array): string {
  let s = "";
  for (const b of buf instanceof Uint8Array ? buf : new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlText(text: string): string {
  return b64url(enc.encode(text));
}

function fromB64urlText(s: string): string {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(pad);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/** A sessão vale 1h30 a partir da senha (e o cookie some quando o navegador fecha). */
export const SESSAO_SEG = 90 * 60;

/** Cria o cookie de sessão. `who` é o e-mail (Google) ou "senha". */
export async function createSessionToken(who: string, now: Date = new Date()): Promise<string> {
  const exp = Math.floor(now.getTime() / 1000) + SESSAO_SEG;
  const payload = `v3.${exp}.${now.getTime()}.${b64urlText(who)}`;
  return `${payload}.${await hmac(payload)}`;
}

/** Quando a sessão vence, em ms. Só para mostrar: quem valida é readSession. */
export function sessionExpiry(token: string | undefined): number | null {
  const exp = Number((token || "").split(".")[1]);
  return Number.isFinite(exp) && exp > 0 ? exp * 1000 : null;
}

/**
 * Devolve quem está logado, ou null se o cookie é inválido, expirou ou foi criado antes de `desde`
 * (momento em que ela usou "Sair dos outros aparelhos"; ver lib/sessoes.ts).
 */
export async function readSession(token: string | undefined, desde = 0): Promise<string | null> {
  const who = await quemAssinou(token, desde);
  if (who === null) return null;
  // Se o e-mail saiu da lista, a sessão deixa de valer na hora. A sessão do app ("app:…") também para aqui: ela não abre o site.
  if (who !== "senha" && !isAllowedEmail(who)) return null;
  if (who === "senha" && !passwordConfigured()) return null;
  return who;
}

/** Assinatura, validade e momento da sessão. Não diz o que ela pode abrir. */
async function quemAssinou(token: string | undefined, desde: number): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 5 || parts[0] !== "v3") return null;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return null;
  if (!safeEqual(parts[4], await hmac(parts.slice(0, 4).join(".")))) return null;
  if (!(Number(parts[2]) >= desde)) return null;
  try {
    return fromB64urlText(parts[3]);
  } catch {
    return null;
  }
}

/** Sessão do app do AS PDF: qual código a abriu e qual é o leitor (lib/codigoApp.ts). */
export interface SessaoDoApp {
  codigo: string;
  leitor: string;
}

export const createSessaoDoApp = (s: SessaoDoApp, now?: Date) => createSessionToken(`app:${s.codigo}:${s.leitor}`, now);

export async function readSessaoDoApp(token: string | undefined, desde = 0): Promise<SessaoDoApp | null> {
  const p = (await quemAssinou(token, desde))?.split(":");
  return p?.length === 3 && p[0] === "app" && p[1] && p[2] && passwordConfigured() ? { codigo: p[1], leitor: p[2] } : null;
}

export async function verifySessionToken(token: string | undefined, desde = 0): Promise<boolean> {
  return (await readSession(token, desde)) !== null;
}

export async function checkPassword(input: string): Promise<boolean> {
  const expected = process.env.APP_PASSWORD;
  if (!expected) return false;
  // Compara os HMACs para não vazar o tamanho/conteúdo por tempo de resposta.
  return safeEqual(await hmac(`pw.${input}`), await hmac(`pw.${expected}`));
}

/** Valor aleatório para o parâmetro `state` do OAuth. */
export function randomToken(bytes = 24): string {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return b64url(a);
}

type Comprovante = "pendente" | "aparelho" | "conhecido" | "app";

/**
 * Comprovante assinado de curta ou longa duração (não é sessão): "pendente" = senha certa, falta o código
 * do aplicativo; "aparelho" = aparelho confiável (30 dias sem código); "conhecido" = aparelho que já entrou alguma vez,
 * com contagem própria de tentativas; "app" = senha certa no app do AS PDF, falta o código dele. O tipo entra na assinatura, então um não vale pelo outro.
 */
export async function criarComprovante(tipo: Comprovante, dado: string, segundos: number): Promise<string> {
  const corpo = `${tipo}.${Math.floor(Date.now() / 1000) + segundos}.${b64urlText(dado)}`;
  return `${corpo}.${await hmac(corpo)}`;
}

/** Devolve o dado guardado no comprovante, ou null se é inválido ou venceu. */
export async function lerComprovante(tipo: Comprovante, token: string | undefined): Promise<string | null> {
  const p = (token || "").split(".");
  if (p.length !== 4 || p[0] !== tipo) return null;
  if (!safeEqual(p[3], await hmac(`${p[0]}.${p[1]}.${p[2]}`))) return null;
  if (!(Number(p[1]) > Date.now() / 1000)) return null;
  return fromB64urlText(p[2]);
}

/** Sem maxAge, o cookie some quando o navegador fecha. */
export function sessionCookieOptions(maxAge?: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: production(),
    path: "/",
    ...(maxAge === undefined ? {} : { maxAge }),
  };
}
