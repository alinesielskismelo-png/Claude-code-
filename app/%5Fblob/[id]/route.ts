import { ASSET_ID_RE, safeContentType } from "@/lib/assets";
import { getStore } from "@/lib/store";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { runnerHost } from "@/lib/origins";

export const dynamic = "force-dynamic";

/**
 * Serve os arquivos dos artefatos na origem dos artefatos ("/_blob/<id>", como no claude.ai).
 * O id é aleatório (192 bits): só quem tem o link, guardado nos dados do artefato, consegue abrir.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!ASSET_ID_RE.test(id)) return new Response("Not found", { status: 404 });
  // No Cloudflare, o endereço dos artefatos (sielskis-run) não guarda chaves do Supabase:
  // pede a foto ao site principal pela ligação interna entre os dois Workers.
  // Só o endereço dos artefatos usa a ligação: o site principal lê direto (sem chamar a si mesmo).
  const viaApp = new URL(req.url).host === runnerHost() ? await fromAppWorker(id) : null;
  if (viaApp) return viaApp;
  const a = await (await getStore()).getAsset(id).catch(() => null);
  if (!a) return new Response("Not found", { status: 404 });
  const { type, inline } = safeContentType(a.contentType);
  return new Response(new Blob([a.data as BlobPart]), {
    headers: {
      "content-type": type,
      "content-disposition": inline ? "inline" : "attachment",
      // O arquivo nunca muda (id novo a cada envio): pode ficar guardado no navegador e na CDN.
      "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox",
      "referrer-policy": "no-referrer",
      "cross-origin-resource-policy": "cross-origin",
    },
  });
}

async function fromAppWorker(id: string): Promise<Response | null> {
  let app: { fetch: (url: string) => Promise<Response> } | undefined;
  try {
    app = (getCloudflareContext().env as unknown as Record<string, typeof app>).APP_SITE;
  } catch {
    return null; // fora do Cloudflare (Vercel, local)
  }
  if (!app) return null;
  const r = await app.fetch(`https://site/_blob/${id}`);
  return new Response(r.body, { status: r.status, headers: r.headers });
}
