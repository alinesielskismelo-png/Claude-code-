/**
 * Segunda etapa do login: código do Google Authenticator (ou outro aplicativo TOTP) e códigos de reserva.
 *
 * Tudo fica em app_settings:
 *   2fa           chave do aplicativo, cifrada (a existência desta linha é o que liga a segunda etapa)
 *   2fa-pendente  chave ainda não confirmada, durante a ativação
 *   2fa-reservas  códigos de reserva embaralhados (SHA-256 com sal); cada um serve uma vez
 *   2fa-passo     último código usado, para o mesmo não entrar duas vezes
 *   2fa-tent:…    uma linha por tentativa, para o limite valer em todos os servidores
 *
 * Se a chave não puder ser lida (a senha do site mudou), a etapa continua exigida: entra-se com um código
 * de reserva. Saída de emergência, só para quem administra a hospedagem: DOIS_FATORES=desligado.
 */
import { cofre } from "./cofre.ts";
import type { Store } from "./store/types";
import { conferirCodigo, novaChave } from "./totp.ts";

export const COOKIE_PENDENTE = "art_2fa";
export const COOKIE_APARELHO = "art_aparelho";
export const PENDENTE_SEG = 10 * 60;
export const APARELHO_SEG = 30 * 24 * 3600;

export type Banco = Pick<Store, "getSetting" | "setSetting" | "listSettingKeys" | "deleteSettings">;

const ATIVO = "2fa";
const PENDENTE = "2fa-pendente";
const RESERVAS = "2fa-reservas";
const PASSO = "2fa-passo";
const TENT = "2fa-tent:";
const QTD_RESERVAS = 10;
const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sem I, L, O, 0 e 1, que se confundem

const { fechar, ler } = cofre("2fa");

interface Chave {
  id: string;
  chave: string;
  em: string;
}
interface Reservas {
  sal: string;
  hashes: string[];
}

const hex = (b: ArrayBuffer | Uint8Array) => Buffer.from(b instanceof Uint8Array ? b : new Uint8Array(b)).toString("hex");
const sha = async (s: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const aleatorio = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));

async function lerChave(db: Banco, nome: string): Promise<Chave | null> {
  const texto = await ler(db, nome);
  return texto ? (JSON.parse(texto) as Chave) : null;
}
const gravarChave = async (db: Banco, nome: string, c: Chave) => db.setSetting(nome, await fechar(JSON.stringify(c)));

async function lerReservas(db: Banco): Promise<Reservas> {
  const v = await db.getSetting(RESERVAS);
  return v ? (JSON.parse(v) as Reservas) : { sal: "", hashes: [] };
}

export const emergencia = () => process.env.DOIS_FATORES === "desligado";

export async function doisFatoresAtivo(db: Banco): Promise<boolean> {
  if (emergencia()) return false;
  return (await db.getSetting(ATIVO)) !== null;
}

export async function situacao(db: Banco) {
  const ativo = (await db.getSetting(ATIVO)) !== null;
  if (!ativo) return { ativo, legivel: true, desde: null, reservas: 0 };
  const c = await lerChave(db, ATIVO);
  return { ativo, legivel: c !== null, desde: c?.em ?? null, reservas: (await lerReservas(db)).hashes.length };
}

/* ---------- ativação ---------- */
export async function iniciar(db: Banco): Promise<string> {
  const chave = novaChave();
  await gravarChave(db, PENDENTE, { id: aleatorio(12), chave, em: new Date().toISOString() });
  return chave;
}

/** Liga a segunda etapa se o código bate com a chave mostrada no QR. Devolve os códigos de reserva. */
export async function confirmar(db: Banco, codigo: string, agora = Date.now()): Promise<string[] | "errado" | "vencido"> {
  const p = await lerChave(db, PENDENTE);
  if (!p || agora - Date.parse(p.em) > 30 * 60_000) return "vencido";
  const passo = await conferirCodigo(p.chave, codigo, agora);
  if (passo === null) return "errado";
  const reservas = await novasReservas(db);
  await db.setSetting(PASSO, String(passo));
  await gravarChave(db, ATIVO, { ...p, em: new Date(agora).toISOString() });
  await db.setSetting(PENDENTE, null);
  return reservas;
}

export async function desligar(db: Banco) {
  await db.setSetting(ATIVO, null);
  await db.deleteSettings([PENDENTE, RESERVAS, PASSO]);
}

/** Gera códigos novos; os anteriores deixam de valer. */
export async function novasReservas(db: Banco): Promise<string[]> {
  const codigos: string[] = [];
  while (codigos.length < QTD_RESERVAS) {
    let c = "";
    while (c.length < 10) {
      const b = crypto.getRandomValues(new Uint8Array(1))[0];
      if (b < LETRAS.length * 8) c += LETRAS[b % LETRAS.length];
    }
    codigos.push(c);
  }
  const sal = aleatorio(16);
  await db.setSetting(RESERVAS, JSON.stringify({ sal, hashes: await Promise.all(codigos.map((c) => sha(sal + c))) }));
  return codigos.map((c) => `${c.slice(0, 5)}-${c.slice(5)}`);
}

/* ---------- conferência ---------- */
type Tipo = "codigo" | "reserva" | "senha" | "entrada" | "conhecido" | "app";
// Janela de 15 minutos por IP e no total, e total por dia. O limite total impede testar códigos trocando de IP.
const LIMITES: Record<Tipo, { ip: number; janela: number; dia: number }> = {
  codigo: { ip: 5, janela: 10, dia: 40 },
  reserva: { ip: 5, janela: 15, dia: 60 },
  senha: { ip: 5, janela: 15, dia: 60 },
  // Senha na tela de entrada. Quem erra de propósito não pode trancar a dona do site: um aparelho que já
  // entrou antes conta sozinho ("conhecido"), fora do total, e o total dos desconhecidos zera a cada 15 minutos.
  entrada: { ip: 8, janela: 40, dia: Infinity },
  conhecido: { ip: 10, janela: Infinity, dia: Infinity },
  // O código do app não muda nunca: com 30 tentativas por dia, adivinhar um entre um milhão não é viável.
  app: { ip: 5, janela: 10, dia: 30 },
};

/** Registra a tentativa ANTES de conferir, para pedidos simultâneos não furarem o limite. */
export async function podeTentar(db: Banco, tipo: Tipo, ip: string, agora = Date.now()): Promise<boolean> {
  const dia = `${TENT}${tipo}:${new Date(agora).toISOString().slice(0, 10)}:`;
  const janela = `${dia}${Math.floor(agora / 900_000)}:`;
  const meu = `${janela}${(await sha(ip)).slice(0, 16)}:`;
  const lim = LIMITES[tipo];
  const usadas = (k: string[]) => ({
    ip: k.filter((x) => x.startsWith(meu)).length,
    janela: k.filter((x) => x.startsWith(janela)).length,
    dia: k.length,
  });
  const escopo = lim.dia === Infinity ? janela : dia;
  const antes = usadas(await db.listSettingKeys(escopo));
  if (antes.ip >= lim.ip || antes.janela >= lim.janela || antes.dia >= lim.dia) return false;
  await db.setSetting(meu + aleatorio(8), "1");
  const depois = usadas(await db.listSettingKeys(escopo));
  return depois.ip <= lim.ip && depois.janela <= lim.janela && depois.dia <= lim.dia;
}

/**
 * Depois de um acerto: apaga as tentativas deste IP e as de dias anteriores. Com `tipo`, só as daquele tipo:
 * acertar a senha não pode zerar a contagem do código do aplicativo.
 */
export async function limparTentativas(db: Banco, ip: string, agora = Date.now(), tipo?: Tipo) {
  const hoje = `:${new Date(agora).toISOString().slice(0, 10)}:`;
  const meu = `:${(await sha(ip)).slice(0, 16)}:`;
  await db.deleteSettings((await db.listSettingKeys(TENT)).filter((k) => (k.includes(meu) && (!tipo || k.startsWith(`${TENT}${tipo}:`))) || !k.includes(hoje)));
}

export type Resultado = "ok" | "errado" | "limite";

/** Aceita o código de 6 dígitos do aplicativo ou um código de reserva (que é gasto). */
export async function conferir(db: Banco, entrada: string, ip: string, agora = Date.now()): Promise<Resultado> {
  const codigo = entrada.replace(/[\s-]/g, "").toUpperCase();
  const tipo: Tipo = /^\d{6}$/.test(codigo) ? "codigo" : "reserva";
  if (tipo === "reserva" && codigo.length !== 10) return "errado";
  if (!(await podeTentar(db, tipo, ip, agora))) return "limite";

  if (tipo === "codigo") {
    const c = await lerChave(db, ATIVO);
    const ultimo = Number((await db.getSetting(PASSO)) ?? -1);
    const passo = c && (await conferirCodigo(c.chave, codigo, agora, ultimo));
    if (passo === null) return "errado";
    await db.setSetting(PASSO, String(passo));
  } else {
    const r = await lerReservas(db);
    const h = await sha(r.sal + codigo);
    if (!r.hashes.includes(h)) return "errado";
    await db.setSetting(RESERVAS, JSON.stringify({ ...r, hashes: r.hashes.filter((x) => x !== h) }));
  }
  await limparTentativas(db, ip, agora);
  return "ok";
}

/* ---------- aparelhos confiáveis ---------- */
/** Identificação da ativação atual: entra no cookie do aparelho confiável. */
export async function idAtual(db: Banco): Promise<string | null> {
  return (await lerChave(db, ATIVO))?.id ?? null;
}

/** Troca a identificação: todo aparelho confiável volta a pedir o código. */
export async function esquecerAparelhos(db: Banco): Promise<boolean> {
  const c = await lerChave(db, ATIVO);
  if (!c) return false;
  await gravarChave(db, ATIVO, { ...c, id: aleatorio(12) });
  return true;
}
