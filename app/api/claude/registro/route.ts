import { readJson } from "@/lib/api";
import { CLIENTE, PERMISSAO, RETORNO } from "@/lib/ligacao";
import { erroOAuth, semGuardar } from "@/lib/ligacaoRotas";

export const dynamic = "force-dynamic";

/** O Claude se apresenta (RFC 7591). Só o endereço oficial dele serve, então não há nada a guardar. */
export async function POST(req: Request) {
  const corpo = await readJson(req, 16 * 1024).catch(() => null);
  if (!corpo) return erroOAuth("invalid_client_metadata", "O pedido precisa ser um JSON de até 16 KB.");
  if (!Array.isArray(corpo.redirect_uris) || !corpo.redirect_uris.includes(RETORNO)) {
    return erroOAuth("invalid_redirect_uri", `Só o Claude pode se ligar, pelo endereço ${RETORNO}.`);
  }
  return Response.json(
    {
      client_id: CLIENTE,
      client_name: "Claude",
      redirect_uris: [RETORNO],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
      scope: PERMISSAO,
    },
    { status: 201, headers: semGuardar },
  );
}
