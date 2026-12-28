import { NextResponse } from "next/server";
import { ASSET_ID_RE, MAX_ASSET_BYTES, safeContentType } from "@/lib/assets";
import { HttpError, assertSameOrigin, fail, readJson } from "@/lib/api";
import { getStore, supabaseStore } from "@/lib/store";
import { D1Store } from "@/lib/store/d1";
import type { Artifact, KvMap, VersionWithCode } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * Traz dados para o banco do Cloudflare sem trocar o que já existe nele. Só com a sessão aberta (proxy.ts).
 * - {artifacts: [...]}: o formato da cópia de segurança (/api/backup).
 * - {origem: "supabase"}: lista o que há no banco antigo; com {origem, id, versao?}, copia aquele artefato.
 * - {google: "<valor cifrado>"}: a conexão com o Google que estava no banco antigo.
 * - corpo de imagem com ?foto=<id>: guarda uma foto com o id original.
 */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const store = await getStore();
    if (!(store instanceof D1Store)) throw new HttpError(409, "Só funciona com o banco do Cloudflare.");

    const foto = new URL(req.url).searchParams.get("foto");
    if (foto !== null) {
      if (!ASSET_ID_RE.test(foto)) throw new HttpError(400, "Foto inválida.");
      const buf = new Uint8Array(await req.arrayBuffer());
      if (!buf.length || buf.length > MAX_ASSET_BYTES) throw new HttpError(413, "Arquivo vazio ou grande demais.");
      await store.putAsset(foto, buf, safeContentType(req.headers.get("content-type")).type);
      return NextResponse.json({ ok: true });
    }

    const body = await readJson(req);
    if (body.origem === "supabase") {
      const antigo = await supabaseStore();
      if (!antigo) throw new HttpError(409, "O banco antigo não está configurado.");
      if (typeof body.id !== "string") return NextResponse.json({ artifacts: await antigo.listArtifacts() });
      const a = await antigo.getArtifact(body.id);
      if (!a) throw new HttpError(404, "Artefato não encontrado.");
      const versoes = await antigo.listVersions(a.id);
      const vid = typeof body.versao === "string" ? body.versao : a.currentVersionId;
      const v = vid ? await antigo.getVersion(a.id, vid) : null;
      await store.restaurar(a, v ? [v] : [], await antigo.getKv(a.id));
      return NextResponse.json({ ok: true, versoes: versoes.map((x) => x.id) });
    }

    // A conexão com o Google vem cifrada com o segredo do site; só entra se aqui ainda não houver uma.
    if (typeof body.google === "string") {
      if (await store.getSetting("google_workspace")) return NextResponse.json({ ok: true, jaExistia: true });
      await store.setSetting("google_workspace", body.google);
      return NextResponse.json({ ok: true });
    }

    if (!Array.isArray(body.artifacts)) throw new HttpError(400, "Cópia de segurança inválida.");
    const itens = body.artifacts as { artifact: Artifact; versions?: VersionWithCode[]; data?: KvMap }[];
    for (const i of itens) await store.restaurar(i.artifact, i.versions || [], i.data || {});
    return NextResponse.json({ ok: true, artefatos: itens.length });
  } catch (e) {
    return fail(e);
  }
}
