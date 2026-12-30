import { textoAte } from "@/lib/api";
import { ACESSO_SEG, CLIENTE, ErroOAuth, PERMISSAO, RETORNO, renovar, trocarCodigo } from "@/lib/ligacao";
import { emissorDe, erroOAuth, recursoDe, semGuardar } from "@/lib/ligacaoRotas";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Troca o código por chaves, e as chaves vencidas por novas. */
export async function POST(req: Request) {
  try {
    const p = new URLSearchParams(await textoAte(req, 16 * 1024));
    const campo = (k: string) => p.get(k) || "";
    const recurso = recursoDe(emissorDe(req));
    if (campo("client_id") !== CLIENTE) return erroOAuth("invalid_client", "Este acesso é só para o Claude.", 401);
    if (campo("resource") && campo("resource").replace(/\/$/, "") !== recurso) return erroOAuth("invalid_target", "O pedido é para outro endereço.");

    const db = await getStore();
    let chaves;
    if (campo("grant_type") === "authorization_code") {
      if (campo("redirect_uri") !== RETORNO) return erroOAuth("invalid_grant", "O endereço de volta não confere.");
      chaves = await trocarCodigo(db, campo("code"), campo("code_verifier"), recurso);
    } else if (campo("grant_type") === "refresh_token") {
      chaves = await renovar(db, campo("refresh_token"));
    } else {
      return erroOAuth("unsupported_grant_type", "Tipo de pedido desconhecido.");
    }
    return Response.json(
      { access_token: chaves.acesso, token_type: "Bearer", expires_in: ACESSO_SEG, refresh_token: chaves.renova, scope: PERMISSAO },
      { headers: semGuardar },
    );
  } catch (e) {
    if (e instanceof ErroOAuth) return erroOAuth(e.codigo, e.message);
    console.error(e);
    return erroOAuth("server_error", "Não foi possível agora. Tente de novo.", 500);
  }
}
