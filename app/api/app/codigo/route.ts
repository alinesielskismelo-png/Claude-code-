import { NextResponse } from "next/server";
import { HttpError, assertSameOrigin, fail, readJson } from "@/lib/api";
import { codigoRecusado, gravarCodigo, situacaoDoCodigo } from "@/lib/codigoApp";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Código fixo do app do AS PDF. Só com a sessão do site: a do app não chega aqui (proxy.ts). */
export async function GET() {
  try {
    return NextResponse.json(await situacaoDoCodigo(await getStore()), { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return fail(e);
  }
}

/** {codigo}: cria ou troca. Quem estava no app com o código anterior precisa entrar de novo. */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const { codigo } = await readJson(req, 4096);
    const erro = typeof codigo === "string" ? codigoRecusado(codigo) : "Use 6 números.";
    if (erro) throw new HttpError(400, erro);
    await gravarCodigo(await getStore(), codigo as string);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
