import { NextResponse } from "next/server";
import { assertSameOrigin, fail } from "@/lib/api";
import { desligar, situacao } from "@/lib/ligacao";
import { emissorDe, recursoDe } from "@/lib/ligacaoRotas";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Se o Claude está ligado à Pesquisa, para a página Segurança. */
export async function GET(req: Request) {
  try {
    return NextResponse.json({ ...(await situacao(await getStore())), endereco: recursoDe(emissorDe(req)) });
  } catch (e) {
    return fail(e);
  }
}

/** Desliga na hora. */
export async function DELETE(req: Request) {
  try {
    assertSameOrigin(req);
    await desligar(await getStore());
    return NextResponse.json({ ligado: false });
  } catch (e) {
    return fail(e);
  }
}
