import { NextResponse } from "next/server";
import { fail } from "@/lib/api";
import { gwsStatus } from "@/lib/gws/account";
import { podeUsarGoogle } from "@/lib/permissoes";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Conexão com o Google e quais artefatos podem usá-la, para a página Segurança. */
export async function GET() {
  try {
    const db = await getStore();
    const artefatos = await Promise.all(
      (await db.listArtifacts()).map(async (a) => ({ id: a.id, titulo: a.title, pode: await podeUsarGoogle(db, a) })),
    );
    return NextResponse.json({ google: await gwsStatus(), artefatos });
  } catch (e) {
    return fail(e);
  }
}
