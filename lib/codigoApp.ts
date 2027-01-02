/**
 * Entrada do app do AS PDF (/as-pdf): a senha do site e um código fixo de 6 números que ela escolhe.
 * Como o código não muda, essa sessão é separada da do site e abre só o leitor (`podeNoApp`): quem souber
 * a senha e o código do app continua sem entrar no resto, que segue pedindo o aplicativo do celular.
 */
import { readSessaoDoApp, type SessaoDoApp } from "./auth.ts";
import { cofre } from "./cofre.ts";
import { limparTentativas, podeTentar, type Banco, type Resultado } from "./doisFatores.ts";

export const COOKIE_APP = "art_app";
export const COOKIE_APP_PENDENTE = "art_app_2";
const CHAVE = "app-codigo";
const { fechar, ler } = cofre("app");

interface Codigo {
  /** Muda a cada troca do código: as sessões abertas com o anterior deixam de valer. */
  id: string;
  codigo: string;
  em: string;
}

const lerCodigo = async (db: Banco): Promise<Codigo | null> => {
  const t = await ler(db, CHAVE);
  return t ? (JSON.parse(t) as Codigo) : null;
};

export async function situacaoDoCodigo(db: Banco): Promise<{ tem: boolean; desde: string | null }> {
  const c = await lerCodigo(db);
  return { tem: c !== null, desde: c?.em ?? null };
}

/** O que há de errado com o código escolhido, ou null. */
export function codigoRecusado(codigo: string): string | null {
  if (!/^\d{6}$/.test(codigo)) return "Use 6 números.";
  const passo = [...codigo].slice(1).map((n, i) => (Number(n) - Number(codigo[i]) + 10) % 10);
  if (passo.every((p) => p === passo[0]) && [0, 1, 9].includes(passo[0])) return "Esse é fácil de adivinhar. Escolha outro.";
  return null;
}

export async function gravarCodigo(db: Banco, codigo: string, agora = Date.now()): Promise<void> {
  const c: Codigo = { id: crypto.randomUUID(), codigo, em: new Date(agora).toISOString() };
  await db.setSetting(CHAVE, await fechar(JSON.stringify(c)));
}

/** Confere o código e devolve a identificação dele, que entra na sessão. */
export async function conferirCodigoDoApp(db: Banco, entrada: string, ip: string, agora = Date.now()): Promise<{ r: Resultado | "falta"; id?: string }> {
  const c = await lerCodigo(db);
  if (!c) return { r: "falta" };
  if (!(await podeTentar(db, "app", ip, agora))) return { r: "limite" };
  let dif = entrada.length ^ c.codigo.length;
  for (let i = 0; i < c.codigo.length; i++) dif |= (entrada.charCodeAt(i) || 0) ^ c.codigo.charCodeAt(i);
  if (dif !== 0) return { r: "errado" };
  await limparTentativas(db, ip, agora, "app");
  return { r: "ok", id: c.id };
}

/** A sessão do app deste pedido, se ainda vale. `desde`: momento do último "Sair dos outros aparelhos". */
export async function sessaoDoApp(db: Banco, cookie: string | undefined, desde: () => Promise<number>): Promise<SessaoDoApp | null> {
  // Só consulta o banco quando o cookie já passou na assinatura.
  if (!(await readSessaoDoApp(cookie))) return null;
  const s = await readSessaoDoApp(cookie, await desde());
  return s && s.codigo === (await lerCodigo(db))?.id ? s : null;
}

/** Tudo o que o app usa do site, e mais nada. */
export function podeNoApp(s: SessaoDoApp, metodo: string, caminho: string, artefatoDoEnvio: string | null): boolean {
  const leitura = metodo === "GET" || metodo === "HEAD";
  const raiz = `/api/artifacts/${s.leitor}`;
  if (caminho === "/as-pdf" || caminho === raiz) return leitura;
  if (caminho === `${raiz}/kv`) return leitura || metodo === "PUT";
  if (caminho === `${raiz}/fototeca`) return leitura || metodo === "POST";
  if (caminho.startsWith(`${raiz}/versions/`)) return leitura;
  return caminho === "/api/assets" && metodo === "POST" && artefatoDoEnvio === s.leitor;
}
