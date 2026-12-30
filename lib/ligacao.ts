/**
 * Ligação do Claude com a Pesquisa: a entrada própria do conector (OAuth 2.1), separada da senha do site.
 *
 * O Claude abre /ligar-claude, ela confirma já dentro do site, e ele recebe uma chave que só lê a Pesquisa.
 * Só o endereço oficial do Claude recebe o código, e a chave deixa de valer na hora em que ela desliga em /seguranca.
 *
 * Em app_settings (sempre o resumo SHA-256, nunca a chave):
 *   claude:cod:<resumo>  código de uso único, vale 1 minuto
 *   claude:lig:<id>      uma ligação, com as chaves atuais
 *   claude:uso:<id>      último uso. Fica à parte: gravar o uso nunca pode atropelar a troca de chaves
 *   claude:desligado     momento do último desligamento; ligações de antes não valem mais
 */
import { randomToken } from "./auth.ts";
import type { Banco } from "./doisFatores.ts";

export const CLIENTE = "claude";
export const PERMISSAO = "pesquisa:ler";
export const RETORNO = "https://claude.ai/api/mcp/auth_callback";

const CODIGO_SEG = 60;
export const ACESSO_SEG = 60 * 60;
/** Sem nenhum uso por este tempo, a ligação vence sozinha. */
const PARADA_SEG = 90 * 24 * 3600;
const COD = "claude:cod:";
const LIG = "claude:lig:";
const USO = "claude:uso:";
const DESLIGADO = "claude:desligado";

interface Codigo {
  desafio: string;
  recurso: string;
  vence: number;
}
interface Ligacao {
  desde: number;
  recurso: string;
  acesso: string;
  acessoVence: number;
  renova: string;
  /** Vale só enquanto as chaves novas não forem usadas: cobre a resposta que se perdeu no caminho. */
  anterior?: string;
  trocadaEm: number;
}
export interface Chaves {
  acesso: string;
  renova: string;
}

/** Erro no formato que o OAuth pede (RFC 6749, 5.2). */
export class ErroOAuth extends Error {
  codigo: string;
  constructor(codigo: string, texto: string) {
    super(texto);
    this.codigo = codigo;
  }
}

async function resumo(s: string): Promise<string> {
  const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function ler<T>(db: Banco, chave: string): Promise<T | null> {
  const v = await db.getSetting(chave);
  return v ? (JSON.parse(v) as T) : null;
}

const sem = (u: string) => u.replace(/\/$/, "");

export interface PedidoDeLigacao {
  desafio: string;
  estado: string;
}

/**
 * Confere o pedido que abre a página de confirmação. Devolve o motivo quando não serve; nesse caso a página
 * mostra o erro e não manda ninguém para lugar nenhum, porque o endereço de volta também pode ser falso.
 */
export function conferirPedido(q: Record<string, string | string[] | undefined>, recurso: string): PedidoDeLigacao | { erro: string } {
  const um = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  if (um("client_id") !== CLIENTE || um("redirect_uri") !== RETORNO) return { erro: "Este pedido não veio do endereço oficial do Claude." };
  if (um("response_type") !== "code" || um("code_challenge_method") !== "S256" || !/^[\w-]{43}$/.test(um("code_challenge"))) {
    return { erro: "O pedido chegou incompleto." };
  }
  if (um("resource") && sem(um("resource")) !== recurso) return { erro: "O pedido é para outro endereço." };
  if (um("state").length > 4000) return { erro: "O pedido chegou incompleto." };
  return { desafio: um("code_challenge"), estado: um("state") };
}

/** Endereço de volta ao Claude, com o código ou com o aviso de que ela não quis. */
export function voltar(p: PedidoDeLigacao, emissor: string, resposta: { code: string } | { error: string }): string {
  const u = new URL(RETORNO);
  for (const [k, v] of Object.entries(resposta)) u.searchParams.set(k, v);
  if (p.estado) u.searchParams.set("state", p.estado);
  u.searchParams.set("iss", emissor);
  return u.href;
}

export async function criarCodigo(db: Banco, desafio: string, recurso: string, agora = Date.now()): Promise<string> {
  // Limpa códigos que ninguém usou, para não acumular.
  const velhos = await Promise.all((await db.listSettingKeys(COD)).map(async (k) => ((await ler<Codigo>(db, k))?.vence ?? 0) < agora && k));
  const vencidos = velhos.filter((k): k is string => Boolean(k));
  if (vencidos.length) await db.deleteSettings(vencidos);
  const code = randomToken(32);
  await db.setSetting(COD + (await resumo(code)), JSON.stringify({ desafio, recurso, vence: agora + CODIGO_SEG * 1000 } satisfies Codigo));
  return code;
}

async function novas(id: string): Promise<Chaves & { h: Pick<Ligacao, "acesso" | "renova"> }> {
  const acesso = `pa.${id}.${randomToken(32)}`;
  const renova = `pr.${id}.${randomToken(32)}`;
  return { acesso, renova, h: { acesso: await resumo(acesso), renova: await resumo(renova) } };
}

export async function trocarCodigo(db: Banco, code: string, verificador: string, recurso: string, agora = Date.now()): Promise<Chaves> {
  const chave = COD + (await resumo(code));
  const c = await ler<Codigo>(db, chave);
  if (c) await db.setSetting(chave, null); // uma tentativa só, certa ou errada
  if (!c || c.vence < agora || c.recurso !== recurso || c.desafio !== (await resumo(verificador))) {
    throw new ErroOAuth("invalid_grant", "O código venceu ou já foi usado. Ligue de novo no Claude.");
  }
  const id = randomToken(12);
  const { h, ...chaves } = await novas(id);
  const l: Ligacao = { desde: agora, recurso, ...h, acessoVence: agora + ACESSO_SEG * 1000, trocadaEm: agora };
  await db.setSetting(LIG + id, JSON.stringify(l));
  return chaves;
}

/** A ligação dona da chave, se ainda existe e não foi desligada. */
async function achar(db: Banco, chave: string, tipo: "pa" | "pr", agora: number) {
  const p = chave.split(".");
  if (p.length !== 3 || p[0] !== tipo || !/^[\w-]{16}$/.test(p[1])) return null;
  const id = p[1];
  const [l, uso, desligado] = await Promise.all([ler<Ligacao>(db, LIG + id), db.getSetting(USO + id), db.getSetting(DESLIGADO)]);
  if (!l || l.desde <= Number(desligado)) return null;
  const visto = Math.max(l.trocadaEm, Number(uso));
  if (visto + PARADA_SEG * 1000 < agora) return null;
  return { id, l, uso: Number(uso), h: await resumo(chave) };
}

export async function renovar(db: Banco, renova: string, agora = Date.now()): Promise<Chaves> {
  const invalida = new ErroOAuth("invalid_grant", "Esta ligação foi desligada ou venceu. Ligue de novo no Claude.");
  const a = await achar(db, renova, "pr", agora);
  if (!a) throw invalida;
  const atual = a.h === a.l.renova;
  // Resposta perdida: o Claude repete com a chave anterior antes de ter usado a nova.
  const repetida = a.h === a.l.anterior && a.uso < a.l.trocadaEm;
  if (!atual && !repetida) {
    // Chave antiga usada depois da troca é sinal de cópia: a ligação inteira cai.
    if (a.h === a.l.anterior) await db.deleteSettings([LIG + a.id, USO + a.id]);
    throw invalida;
  }
  const { h, ...chaves } = await novas(a.id);
  const l: Ligacao = { ...a.l, ...h, anterior: a.h, acessoVence: agora + ACESSO_SEG * 1000, trocadaEm: agora };
  await db.setSetting(LIG + a.id, JSON.stringify(l));
  return chaves;
}

/** Confere a chave de um pedido de leitura. Devolve quando ela vence (ms), ou null se não vale. */
export async function conferirAcesso(db: Banco, acesso: string, recurso: string, agora = Date.now()): Promise<number | null> {
  const a = await achar(db, acesso, "pa", agora);
  if (!a || a.h !== a.l.acesso || a.l.acessoVence < agora || a.l.recurso !== recurso) return null;
  // Grava no primeiro uso depois de cada troca e, daí em diante, no máximo a cada 5 minutos.
  if (a.uso < a.l.trocadaEm || agora - a.uso > 5 * 60_000) await db.setSetting(USO + a.id, String(agora));
  return a.l.acessoVence;
}

export interface Situacao {
  ligado: boolean;
  desde?: string;
  /** Ausente quando o Claude ainda não leu nada. */
  uso?: string;
}

export async function situacao(db: Banco, agora = Date.now()): Promise<Situacao> {
  const desligado = Number(await db.getSetting(DESLIGADO));
  const todas = await Promise.all((await db.listSettingKeys(LIG)).map(async (k) => {
    const [l, uso] = await Promise.all([ler<Ligacao>(db, k), db.getSetting(USO + k.slice(LIG.length))]);
    return l && l.desde > desligado && Math.max(l.trocadaEm, Number(uso)) + PARADA_SEG * 1000 >= agora ? { desde: l.desde, uso: Number(uso) } : null;
  }));
  const vivas = todas.filter((x) => x !== null);
  if (!vivas.length) return { ligado: false };
  const uso = Math.max(...vivas.map((x) => x.uso));
  return { ligado: true, desde: new Date(Math.min(...vivas.map((x) => x.desde))).toISOString(), ...(uso ? { uso: new Date(uso).toISOString() } : {}) };
}

/** Desliga tudo na hora. O momento guardado impede que uma troca de chaves em andamento traga a ligação de volta. */
export async function desligar(db: Banco, agora = Date.now()): Promise<void> {
  await db.setSetting(DESLIGADO, String(agora));
  const chaves = (await Promise.all([COD, LIG, USO].map((p) => db.listSettingKeys(p)))).flat();
  if (chaves.length) await db.deleteSettings(chaves);
}
