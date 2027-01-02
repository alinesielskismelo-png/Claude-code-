import type { Banco } from "./doisFatores.ts";

/** Registro das entradas no site, mostrado em /seguranca. Só grava na hora de entrar, nunca a cada página. */
export type Resultado = "entrou" | "senha-errada" | "codigo-errado" | "bloqueado";
export interface Acesso {
  em: string;
  resultado: Resultado;
  aparelho: string;
  lugar: string;
  ip: string;
  /** Quantas vezes seguidas, quando se repete. */
  vezes?: number;
}

// Listas separadas: uma enxurrada de tentativas erradas não apaga o histórico das entradas certas.
const ENTRADAS = "acessos-entradas";
const RECUSAS = "acessos-recusas";
const MAX = 40;

/** "Chrome no Mac", a partir do que o navegador informa. */
export function nomeDoAparelho(ua: string): string {
  const nav = /Edg\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /SamsungBrowser/.test(ua) ? "Samsung Internet"
    : /Firefox\/|FxiOS/.test(ua) ? "Firefox"
    : /Chrome\/|CriOS/.test(ua) ? "Chrome"
    : /Safari\//.test(ua) ? "Safari"
    : "";
  const sis = /iPhone/.test(ua) ? "iPhone"
    : /iPad/.test(ua) ? "iPad"
    : /Android/.test(ua) ? "Android"
    : /Mac OS X|Macintosh/.test(ua) ? "Mac"
    : /Windows/.test(ua) ? "Windows"
    : /CrOS/.test(ua) ? "Chromebook"
    : /Linux/.test(ua) ? "Linux"
    : "";
  if (nav && sis) return `${nav} no ${sis}`;
  return nav || sis || "Aparelho não identificado";
}

function lugarDe(h: Headers): string {
  try {
    return decodeURIComponent(h.get("x-lugar") || "").slice(0, 80);
  } catch {
    return "";
  }
}

async function ler(db: Banco, chave: string): Promise<Acesso[]> {
  try {
    const v = JSON.parse((await db.getSetting(chave)) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Uma falha aqui nunca impede a entrada. */
export async function registrar(db: Banco, req: Request, ip: string, resultado: Resultado, agora = Date.now(), noApp = false): Promise<void> {
  try {
    const chave = resultado === "entrou" ? ENTRADAS : RECUSAS;
    const antes = await ler(db, chave);
    // Um bloqueio aparece uma vez por endereço a cada 15 minutos: insistir não enche a lista nem gasta gravação.
    if (resultado === "bloqueado" && antes.some((a) => a.resultado === "bloqueado" && a.ip === ip && agora - Date.parse(a.em) < 15 * 60_000)) return;
    const novo: Acesso = {
      em: new Date(agora).toISOString(),
      resultado,
      aparelho: nomeDoAparelho(req.headers.get("user-agent") || "") + (noApp ? ", app do AS PDF" : ""),
      lugar: lugarDe(req.headers),
      ip,
    };
    await db.setSetting(chave, JSON.stringify([novo, ...antes].slice(0, MAX)));
  } catch (e) {
    console.error(e);
  }
}

export async function listar(db: Banco): Promise<Acesso[]> {
  const todos = [...(await ler(db, ENTRADAS)), ...(await ler(db, RECUSAS))];
  todos.sort((a, b) => b.em.localeCompare(a.em));
  // Tentativas repetidas do mesmo lugar viram uma linha só, para não esconder uma entrada certa.
  const out: Acesso[] = [];
  for (const a of todos) {
    const u = out.at(-1);
    if (u && a.resultado !== "entrou" && u.resultado === a.resultado && u.ip === a.ip && u.aparelho === a.aparelho) u.vezes = (u.vezes ?? 1) + 1;
    else out.push({ ...a });
  }
  return out;
}
