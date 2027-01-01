import { NextResponse } from "next/server";
import { HttpError, assertSameOrigin, fail } from "@/lib/api";
import { ASSET_ID_RE, MAX_ASSET_BYTES, newAssetId, safeContentType } from "@/lib/assets";
import { ARQUIVO, anotarArquivo, doLeitor, umKv } from "@/lib/arquivos";
import { getStore } from "@/lib/store";

/**
 * Recebe um arquivo do artefato (corpo cru) e devolve {id, url}.
 * O app do AS PDF guarda arquivos sem internet e já escolhe o id (x-id, 192 bits ao acaso): repetir o envio do mesmo
 * arquivo não duplica nada, e um id que já pertence a outro arquivo é recusado.
 */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const len = Number(req.headers.get("content-length") || 0);
    if (len > MAX_ASSET_BYTES) throw new HttpError(413, "Arquivo grande demais (máx. 4 MB).");
    const buf = new Uint8Array(await req.arrayBuffer());
    if (!buf.length) throw new HttpError(400, "Arquivo vazio.");
    if (buf.length > MAX_ASSET_BYTES) throw new HttpError(413, "Arquivo grande demais (máx. 4 MB).");
    const { type } = safeContentType(req.headers.get("content-type"));
    const store = await getStore();
    const pedido = req.headers.get("x-id");
    const artefato = req.headers.get("x-artefato");
    if (pedido !== null) {
      if (!ASSET_ID_RE.test(pedido) || !(await doLeitor(store, artefato))) throw new HttpError(400, "Envio inválido.");
      // Só vale para arquivo que o próprio leitor anotou como dele: assim um id da Fototeca nunca vira "do leitor".
      const meu = (await umKv(store, artefato!, ARQUIVO + pedido)) !== undefined;
      const ja = await store.getAsset(pedido);
      if (ja) {
        if (!meu || !mesmosBytes(ja.data, buf)) throw new HttpError(409, "Este código já é de outro arquivo.");
        return NextResponse.json({ id: pedido, url: `/_blob/${pedido}`, size: buf.length, contentType: type });
      }
      if (!meu) await anotarArquivo(store, artefato, pedido); // antes de gravar: se o envio cair no meio, repetir termina
    }
    const id = pedido ?? newAssetId();
    await store.putAsset(id, buf, type);
    if (pedido === null) await anotarArquivo(store, artefato, id);
    return NextResponse.json({ id, url: `/_blob/${id}`, size: buf.length, contentType: type }, { status: 201 });
  } catch (e) {
    return fail(e);
  }
}

function mesmosBytes(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}
