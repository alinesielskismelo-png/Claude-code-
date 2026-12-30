import { NextResponse } from "next/server";
import { assertSameOrigin, fail, readJson, str } from "@/lib/api";
import { GwsError } from "@/lib/gws/account";
import { callTool } from "@/lib/gws/tools";
import { podeUsarGoogle } from "@/lib/permissoes";
import { getStore } from "@/lib/store";
import { MusicaError, callMusica, ehServidorDeMusica } from "@/lib/musica";

export const maxDuration = 30;

/**
 * Os artefatos chamam os conectores do Google por aqui: {server, tool, args} → {payload}.
 * `artefato` é o id de quem pede, informado pela página do site: artefato novo precisa da permissão dela.
 * "apple-music" (lookup/search) lê músicas pelo link, sem conta: ver lib/musica.ts.
 */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const body = await readJson(req);
    const server = str(body.server, "server", { required: true })!;
    const tool = str(body.tool, "tool", { required: true })!;
    const args = body.args && typeof body.args === "object" && !Array.isArray(body.args) ? (body.args as Record<string, unknown>) : {};
    const artefato = str(body.artefato, "artefato", { max: 64 });
    if (artefato !== undefined && !ehServidorDeMusica(server)) {
      const db = await getStore();
      const a = await db.getArtifact(artefato);
      if (!a || !(await podeUsarGoogle(db, a))) {
        return NextResponse.json({ error: { code: "permission_required", message: "Este artefato ainda não pode usar o seu Google." } });
      }
    }
    try {
      const payload = ehServidorDeMusica(server) ? await callMusica(tool, args) : await callTool(server, tool, args);
      return NextResponse.json({ payload });
    } catch (e) {
      if (e instanceof GwsError || e instanceof MusicaError) return NextResponse.json({ error: { code: e.code, message: e.message } }, { status: 200 });
      throw e;
    }
  } catch (e) {
    return fail(e);
  }
}
