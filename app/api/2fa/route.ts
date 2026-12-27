import { NextResponse } from "next/server";
import { renderSVG } from "uqr";
import { HttpError, assertSameOrigin, fail, ipDe, readJson, str } from "@/lib/api";
import { checkPassword, passwordConfigured } from "@/lib/auth";
import * as df from "@/lib/doisFatores";
import { getStore } from "@/lib/store";
import { enderecoOtp } from "@/lib/totp";

export const dynamic = "force-dynamic";
const SEM_CACHE = { headers: { "cache-control": "no-store" } };

/** Rota só para quem já está dentro (proxy.ts exige sessão). */
export async function GET() {
  try {
    return NextResponse.json({ ...(await df.situacao(await getStore())), senha: passwordConfigured(), emergencia: df.emergencia() }, SEM_CACHE);
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const db = await getStore();
    const body = await readJson(req);
    const ip = ipDe(req);
    const ativo = (await df.situacao(db)).ativo;

    const exigirCodigo = async () => {
      if (!ativo) throw new HttpError(409, "A segunda etapa não está ligada.");
      if (df.emergencia()) return; // só quem administra a hospedagem chega aqui: perdeu o celular e as reservas
      const r = await df.conferir(db, str(body.codigo, "codigo", { required: true, max: 40 })!, ip);
      if (r === "limite") throw new HttpError(429, "Muitas tentativas. Espere 15 minutos.");
      if (r === "errado") throw new HttpError(400, "Código incorreto ou já usado. Espere o próximo código do aplicativo.");
    };

    switch (body.acao) {
      case "iniciar": {
        if (ativo) throw new HttpError(409, "A segunda etapa já está ligada.");
        // Pede a senha de novo: uma sessão esquecida aberta não basta para trocar a forma de entrar.
        if (passwordConfigured()) {
          if (!(await df.podeTentar(db, "senha", ip))) throw new HttpError(429, "Muitas tentativas. Espere 15 minutos.");
          if (typeof body.senha !== "string" || !(await checkPassword(body.senha))) throw new HttpError(400, "Senha incorreta.");
          await df.limparTentativas(db, ip);
        }
        const chave = await df.iniciar(db);
        const uri = enderecoOtp(chave, "Aline", "Sielskis Workspace");
        // O QR é desenhado aqui mesmo: a chave não passa por nenhum serviço de fora.
        return NextResponse.json({ chave, uri, qr: renderSVG(uri, { ecc: "M", border: 0 }) }, SEM_CACHE);
      }
      case "confirmar": {
        if (ativo) throw new HttpError(409, "A segunda etapa já está ligada.");
        const r = await df.confirmar(db, (str(body.codigo, "codigo", { required: true, max: 20 }) || "").replace(/\s/g, ""));
        if (r === "vencido") throw new HttpError(410, "Este QR code venceu. Comece de novo.");
        if (r === "errado") throw new HttpError(400, "Código incorreto. Digite o que aparece agora no aplicativo.");
        return NextResponse.json({ reservas: r }, SEM_CACHE);
      }
      case "novas-reservas":
        await exigirCodigo();
        return NextResponse.json({ reservas: await df.novasReservas(db) }, SEM_CACHE);
      case "desligar":
        await exigirCodigo();
        await df.desligar(db);
        return NextResponse.json({ ok: true });
      case "esquecer-aparelhos":
        if (!(await df.esquecerAparelhos(db))) throw new HttpError(409, "Não foi possível agora. Desligue e ligue a segunda etapa de novo.");
        return NextResponse.json({ ok: true });
      default:
        throw new HttpError(400, "Ação inválida.");
    }
  } catch (e) {
    return fail(e);
  }
}
