/**
 * Porta de entrada no Cloudflare: filtro (lib/firewall.ts) e limite de pedidos por endereço,
 * depois o site gerado pelo OpenNext. Serve aos dois Workers (site e artefatos).
 */
import { barrar, ehEntrada, proteger } from "./lib/firewall";
// @ts-ignore gerado na compilação
import site from "./.open-next/worker.js";

interface Freio {
  limit(o: { key: string }): Promise<{ success: boolean }>;
}
interface Env {
  FREIO_GERAL?: Freio;
  FREIO_ENTRADA?: Freio;
}

const recusar = (status: number, texto: string, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ error: texto }), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  });

/** Se o contador falhar, o site continua no ar: a senha tem o limite próprio, guardado no banco. */
const passou = async (freio: Freio | undefined, key: string) => !freio || (await freio.limit({ key }).catch(() => ({ success: true }))).success;

async function atender(req: Request, env: Env, ctx: unknown): Promise<Response> {
  const b = barrar(req);
  if (b) return recusar(b.status, b.texto);

  const ip = req.headers.get("cf-connecting-ip"); // ausente só na ligação interna entre os dois Workers
  if (ip) {
    const cheio = !(await passou(env.FREIO_GERAL, ip)) || (ehEntrada(req) && !(await passou(env.FREIO_ENTRADA, ip)));
    if (cheio) return recusar(429, "Muitos pedidos seguidos. Espere um minuto.", { "retry-after": "60" });
  }

  // A cidade do acesso vem do Cloudflare; o que o visitante mandar com esse nome é descartado.
  const cf = (req as Request & { cf?: { city?: string; country?: string } }).cf;
  const headers = new Headers(req.headers);
  headers.set("x-lugar", encodeURIComponent([cf?.city, cf?.country].filter(Boolean).join(", ")));
  return site.fetch(new Request(req, { headers }), env, ctx);
}

export default {
  async fetch(req: Request, env: Env, ctx: unknown) {
    return proteger(await atender(req, env, ctx), new URL(req.url).pathname);
  },
};
