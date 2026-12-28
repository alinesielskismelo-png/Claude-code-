import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { VersaoMudou } from "@/lib/store/conflito";
import { HttpError, assertSameOrigin, code, fail, readJson, source, str } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const store = await getStore();
    if (!(await store.getArtifact(id))) throw new HttpError(404, "Artefato não encontrado.");
    return NextResponse.json({ versions: await store.listVersions(id) });
  } catch (e) {
    return fail(e);
  }
}

/**
 * Salva uma nova versão: {code, base, message?, source?: "manual"|"ai"|"import"|"restore"}.
 * `base` é o número da versão de onde o código partiu. Se outra já foi salva depois dela, responde 409
 * com {atual} e não muda nada: quem chamou baixa a atual, junta a sua parte e salva de novo.
 */
export async function POST(req: Request, { params }: Ctx) {
  try {
    assertSameOrigin(req);
    const { id } = await params;
    const body = await readJson(req);
    if (!Number.isInteger(body.base) || (body.base as number) < 0) {
      throw new HttpError(428, 'Informe em "base" o número da versão de onde este código partiu.');
    }
    const version = await (await getStore()).saveVersion(id, {
      code: code(body.code),
      message: str(body.message, "message", { max: 500 }) || "",
      source: source(body.source),
      base: body.base as number,
    });
    if (!version) throw new HttpError(404, "Artefato não encontrado.");
    return NextResponse.json({ version }, { status: 201 });
  } catch (e) {
    if (e instanceof VersaoMudou) {
      return NextResponse.json(
        { error: `Outra versão foi salva antes: a atual é a v${e.atual}. Nada foi alterado. Baixe a v${e.atual}, junte a sua mudança e salve de novo.`, atual: e.atual },
        { status: 409 },
      );
    }
    return fail(e);
  }
}
