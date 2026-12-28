import { NextResponse } from "next/server";
import { HttpError, assertSameOrigin, fail, readJson, str } from "@/lib/api";
import { GwsError } from "@/lib/gws/account";
import { abrirEnvio, enviarPedaco } from "@/lib/gws/copia";
import { sessaoValida } from "@/lib/gws/sessaoDrive";

export const dynamic = "force-dynamic";
const MAX_PEDACO = 16 * 1024 * 1024;

const responder = (e: unknown) =>
  e instanceof GwsError ? NextResponse.json({ error: e.message, codigo: e.code }, { status: e.code === "server_unavailable" ? 502 : 409 }) : fail(e);

const inteiro = (v: unknown, campo: string) => {
  const n = Number(v);
  if (!Number.isSafeInteger(n) || n < 0) throw new HttpError(400, `Campo "${campo}" inválido.`);
  return n;
};

/** {nome, tamanho} → {sessao}: começa a guardar uma cópia no Google Drive. */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const body = await readJson(req, 4096);
    return NextResponse.json({ sessao: await abrirEnvio(str(body.nome, "nome", { required: true })!, inteiro(body.tamanho, "tamanho")) });
  } catch (e) {
    return responder(e);
  }
}

/** Um pedaço da cópia (corpo cru), com x-sessao, x-de e x-total. Corpo vazio pergunta até onde chegou. */
export async function PUT(req: Request) {
  try {
    assertSameOrigin(req);
    const sessao = req.headers.get("x-sessao") || "";
    if (!sessaoValida(sessao)) throw new HttpError(400, "Envio inválido.");
    const dado = await req.arrayBuffer();
    if (dado.byteLength > MAX_PEDACO) throw new HttpError(413, "Pedaço grande demais.");
    return NextResponse.json(await enviarPedaco(sessao, dado, inteiro(req.headers.get("x-de"), "de"), inteiro(req.headers.get("x-total"), "total")));
  } catch (e) {
    return responder(e);
  }
}
